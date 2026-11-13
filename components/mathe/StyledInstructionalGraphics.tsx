import { Children, cloneElement, isValidElement, type ReactNode, type ReactElement } from 'react'
import type { GeneratedTask } from '@/types/tools'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'
import { TaskGraphicStyleControl, useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import { RechendreieckItem } from './items/RechenformateItems'
import { SchuettelboxCard, ZwanzigerfeldCard } from './items/AnschauungItems'
import type { TaskGraphicStyle } from './ArithmeticStyleShapes'

/** Keep the original renderer's grids, prefixes and mathematical content intact. */
export function decorateTaskGraphics(tree: ReactNode, task: GeneratedTask, colorMode: 'color' | 'bw' = 'color'): ReactNode {
  let index = 0
  const visit = (node: ReactNode): ReactNode => {
    if (!isValidElement(node)) return node
    const element = node as ReactElement<{ children?: ReactNode; graphicStyle?: TaskGraphicStyle; colorMode?: 'color' | 'bw' }>
    if (element.type === RechendreieckItem || element.type === SchuettelboxCard || element.type === ZwanzigerfeldCard) {
      const i = index++, type = rowDensityTypeKey(task.type || '')
      const key = task.graphicStyleKeys?.[i] || JSON.stringify([task.documentPageId, task.sourceTopicId, task.id, i, task.items[i]])
      const label = `${type === 'rechendreiecke' ? 'Rechendreieck' : type === 'schuettelboxen' ? 'Schüttelbox' : 'Punktefeld'} ${i + 1}`
      return <StyledInstructionalItem colorMode={colorMode} key={element.key || key} styleKey={key} type={type} label={label}>{element}</StyledInstructionalItem>
    }
    return element.props.children === undefined ? element : cloneElement(element, {}, Children.map(element.props.children, visit))
  }
  return visit(tree)
}
function StyledInstructionalItem({ children, styleKey, type, label, colorMode }: { children: ReactElement<{ graphicStyle?: TaskGraphicStyle; colorMode?: 'color' | 'bw' }>; styleKey: string; type: string; label: string; colorMode: 'color' | 'bw' }) {
  const { style } = useTaskGraphicStyle(styleKey, type)
  const effectiveStyle = style === 'illustrated' ? 'classic' : style
  return <div data-graphic-style-key={styleKey} data-graphic-style-type={type} data-graphic-style={effectiveStyle} style={{ position: 'relative', minWidth: 0, width: '100%' }}>
    <TaskGraphicStyleControl type={type} styleKey={styleKey} label={label} />
    {cloneElement(children, { graphicStyle: effectiveStyle, colorMode })}
  </div>
}
