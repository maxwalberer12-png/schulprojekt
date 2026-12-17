'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { GeneratedTask } from '@/types/tools'
import { Check, Plus, Minus } from 'lucide-react'
import { generateUniversalMathArbeitsblatt } from '@/lib/generators/mathe/universalMathGenerator'
import { renderMathTask } from '@/components/mathe/MathTaskDispatcher'
import { MATHE_LABEL_TO_KEY } from '@/lib/curriculum/mathe/mathTaskLabels'
import { rowDensityChoices, taskDensityValue, rowDensityRestriction, rowDensityTypeKey } from '@/lib/taskRowDensity'
import { supportsTaskGraphicSize, TASK_GRAPHIC_SIZES, type TaskGraphicSize } from '@/lib/taskGraphicSize'
import { supportsMathTaskDemandPlan, type MathTaskDemandLevel, type MathTaskDemandPlans } from '@/lib/mathTaskDemandPlan'
import { TaskDemandControls } from './TaskDemandControls'

import { AppSelect } from '@/components/AppSelect'
import { getTopicConfig } from '@/lib/generators/mathe/universalMathGenerator'
import { maxRechenhausFloors } from '@/lib/rechenhaeuser'
import { TaskTypeGraphicStyleControl, WorksheetGraphicStylePreview, useTaskGraphicStyle } from '@/components/WorksheetGraphicStyle'
import { mathCard } from '@/lib/curriculum/mathe/mathTaskRegistry'
import { resolveMathTopicRoute } from '@/lib/curriculum/mathe/mathTopicRoutes'
import { renderTaskTypeCardIcon } from './TaskTypeCardIcons'
import './task-type-cards.css'

const titles: Record<string, string> = {
  schuettelboxen: 'Schüttelboxen', rechenhaeuser: 'Rechenhäuser', rechendreiecke: 'Rechendreiecke',
  zahlenmauern: 'Zahlenmauern', zwanzigerfeld: 'Punktefeld', kopfrechnen: 'Kopfrechnen',
  zerlegung_entdecken: 'Zerlegungen untersuchen',
}

// Measure actual ink, not the full worksheet column around a small diagram.
function TaskTypePreview({ task, cardKey }: { task: GeneratedTask | undefined; cardKey?: string }) {
  const { style } = useTaskGraphicStyle('', task?.type || '')
  const viewport = useRef<HTMLSpanElement>(null)
  const art = useRef<HTMLSpanElement>(null)
  const dedicatedIcon = cardKey ? renderTaskTypeCardIcon(cardKey) : null
  useLayoutEffect(() => {
    const frame = viewport.current, content = art.current
    if (dedicatedIcon) {
      if (content) content.dataset.fitted = 'true'
      return
    }
    if (!frame || !content || !task) return
    frame.inert = true
    const fit = () => {
      content.style.transform = 'none'
      content.style.left = '0px'
      content.style.top = '0px'
      const origin = content.getBoundingClientRect()
      const rects: DOMRect[] = []
      content.querySelectorAll('svg, input, canvas, img').forEach(node => {
        if (node.getClientRects().length) rects.push(node.getBoundingClientRect())
      })
      // Empty dashed answer boxes and work grids have no text to measure.
      content.querySelectorAll('*').forEach(node => {
        const style = getComputedStyle(node)
        if (!node.textContent?.trim() && !node.closest('svg') && parseFloat(style.borderWidth) > 0 && node.getClientRects().length) {
          rects.push(node.getBoundingClientRect())
        }
      })
      const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
      let node: Node | null
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim() || node.parentElement?.closest('svg')) continue
        const range = document.createRange(); range.selectNodeContents(node)
        rects.push(...Array.from(range.getClientRects()))
      }
      const visible = rects.filter(rect => rect.width > 0 && rect.height > 0)
      if (!visible.length) return
      const left = Math.min(...visible.map(rect => rect.left)) - origin.left
      const top = Math.min(...visible.map(rect => rect.top)) - origin.top
      const width = Math.max(...visible.map(rect => rect.right)) - origin.left - left
      const height = Math.max(...visible.map(rect => rect.bottom)) - origin.top - top
      const scale = Math.min(1, (frame.clientWidth - 12) / width, (frame.clientHeight - 12) / height)
      content.style.transform = `scale(${scale})`
      content.style.left = `${(frame.clientWidth - width * scale) / 2 - left * scale}px`
      content.style.top = `${(frame.clientHeight - height * scale) / 2 - top * scale}px`
      content.dataset.fitted = 'true'
    }
    fit()
    const observer = new ResizeObserver(fit); observer.observe(frame)
    let disposed = false
    void document.fonts.ready.then(() => { if (!disposed) fit() })
    return () => { disposed = true; observer.disconnect() }
  }, [task, style, dedicatedIcon])
  if (dedicatedIcon) {
    return (
      <span className="task-type-card-preview" aria-hidden="true" ref={viewport}>
        <span className="task-type-card-art task-type-card-art-icon" ref={art} data-fitted="true">
          {dedicatedIcon}
        </span>
      </span>
    )
  }
  return <span className="task-type-card-preview" aria-hidden="true" ref={viewport}>
    <span className="task-type-card-art" ref={art}><WorksheetGraphicStylePreview>{task ? renderMathTask(task, 'color', false, {}) : null}</WorksheetGraphicStylePreview></span>
  </span>
}

export function TaskTypeCards({ grade, topic, types, activeTypes, counts, densities, onDensity, graphicSizes = {}, onGraphicSize, houseFloors, onHouseFloors, maximum, onToggle, onAdjust, onCount, demandPlans = {}, onDemandPlan }: {
  grade: 1 | 2 | 3 | 4; topic: string
  types: string[]; activeTypes: string[]; counts: Record<string, number>
  densities: Record<string, number>; onDensity: (type: string, value: string) => void
  houseFloors?: number; onHouseFloors?: (value: string) => void
  graphicSizes?: Record<string, TaskGraphicSize>; onGraphicSize?: (type: string, value: string) => void
  maximum: (type: string) => number; onToggle: (type: string) => void
  onAdjust: (type: string, delta: number) => void; onCount: (type: string, count: number) => void
  demandPlans?: MathTaskDemandPlans; onDemandPlan?: (type: string, plan?: MathTaskDemandLevel[]) => void
}) {
  const [previews, setPreviews] = useState<Record<string, GeneratedTask | undefined>>({})
  const topicId = resolveMathTopicRoute(grade, topic)?.id
  const visibleTypes = types.filter(type => !topicId || activeTypes.includes(type) ||
    !mathCard(topicId, type)?.legacyOnly)
  const typeKey = JSON.stringify(visibleTypes)
  useEffect(() => { setPreviews(Object.fromEntries((JSON.parse(typeKey) as string[]).map(type => {
    const key = MATHE_LABEL_TO_KEY[type] || type
    const sheet = generateUniversalMathArbeitsblatt({ grade, thema: topic, selectedTaskTypes: [key], tasksPerLevel: 1, houseFloors, basicTables: key.startsWith('basic_') ? { rows: [7], factorMax: 9, order: 'ascending' } : undefined })
    return [type, sheet.tasks[0]]
  }))) }, [typeKey, grade, topic, houseFloors])

  return <div className="task-type-cards" lang="de" data-task-type-cards>
    {visibleTypes.map(type => {
      const active = activeTypes.includes(type), max = maximum(type), count = Math.min(counts[type] ?? 3, max)
      const task = previews[type], key = (topicId && mathCard(topicId, type)?.type) || MATHE_LABEL_TO_KEY[type] || type
      const demandEnabled = Boolean(onDemandPlan && supportsMathTaskDemandPlan(grade, topic, key))
      const demandPlan = demandEnabled ? demandPlans[key] : undefined
      return <div key={type} className="task-type-card" data-task-type-card={type} data-selected={active}>
        <button type="button" className="task-type-card-select" aria-label={`${type} ${active ? 'abwählen' : 'auswählen'}`} aria-pressed={active} onClick={() => onToggle(type)} title={type}>
          <TaskTypePreview task={task} cardKey={key} />
          <span className="task-type-card-heading"><span>{titles[key] || type.replace(/\s*\([^)]*\)/g, '')}</span><span className="task-type-card-check">{active ? <Check size={13} /> : <Plus size={13} />}</span></span>
        </button>
        {active ? <div className="task-type-card-count">
          {!demandPlan && <><span>Anzahl</span>
          <div className="task-type-card-stepper">
            <button type="button" aria-label={`Weniger ${type}`} title="1 Aufgabe weniger (Min: 1)" disabled={count <= 1} onClick={() => onAdjust(type, -1)}><Minus size={13}/></button>
            <input type="number" min={1} max={max} step={1} value={count} aria-label={`Anzahl ${type}`} onChange={event => { const value = Number(event.target.value); if (Number.isInteger(value) && value >= 1) onCount(type, Math.min(value, max)) }}/>
            <button type="button" aria-label={`Mehr ${type}`} title={`1 Aufgabe mehr (Max: ${max})`} disabled={count >= max} onClick={() => onAdjust(type, 1)}><Plus size={13}/></button>
          </div></>}
          {demandEnabled && onDemandPlan && <TaskDemandControls title={titles[key] || type} plan={demandPlan}
            count={count} maximum={Math.max(max, 24)} onChange={plan => onDemandPlan(key, plan)}>
            {key === 'schuettelboxen' && onGraphicSize && <label className="grid gap-1">Boxgröße für AB III
              <select aria-label="Aufgabengröße Schüttelboxen" className="rounded-md border border-slate-300 bg-white px-2 py-1"
                value={graphicSizes[rowDensityTypeKey(type)] || 'normal'} onChange={event => onGraphicSize(type, event.target.value)}>
                <option value="normal">Normal</option><option value="small">Klein</option>
              </select>
            </label>}
          </TaskDemandControls>}
          {!demandPlan && (rowDensityRestriction(type) ? <span className="task-density-restriction">{rowDensityRestriction(type)}</span> : <label style={{display: 'grid', gap: 3}}>Aufgaben pro Zeile<select aria-label={`Aufgaben pro Zeile: ${type}`} value={taskDensityValue(densities, type) ?? 'auto'} onChange={event => onDensity(type, event.target.value)}><option value="auto">Auto</option>{rowDensityChoices(type).map(cols => <option key={cols} value={cols}>{cols}</option>)}</select></label>)}
          {key === 'rechenhaeuser' && <label className="task-house-floors-control" style={{ display: 'grid', gap: 3 }}>Ebenen
            <AppSelect aria-label={`Ebenen: ${type}`} popupWidth={160} value={houseFloors ?? 'auto'} onChange={event => onHouseFloors?.(event.target.value)}>
              <option value="auto">Auto</option>
              {Array.from({ length: maxRechenhausFloors(getTopicConfig(grade, topic).maxNumber) - 2 }, (_, i) => <option key={i + 3} value={i + 3}>{i + 3} Ebenen</option>)}
            </AppSelect>
          </label>}
          <TaskTypeGraphicStyleControl type={type} />
          {supportsTaskGraphicSize(type) && <label className="task-graphic-size-control" style={{display: 'grid', gap: 3}}>Aufgabengröße
            <AppSelect aria-label={`Aufgabengröße: ${type}`} popupWidth={160} value={graphicSizes[rowDensityTypeKey(type)] || 'normal'} onChange={event => onGraphicSize?.(type, event.target.value)}>
              {TASK_GRAPHIC_SIZES.map(size => <option key={size.value} value={size.value}>{size.label}</option>)}
            </AppSelect>
          </label>}
        </div> : <div className="task-type-card-hint">Zum Blatt hinzufügen</div>}
      </div>
    })}
  </div>
}
