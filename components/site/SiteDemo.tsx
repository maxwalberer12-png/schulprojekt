'use client'
import { useEffect, useRef, useState } from 'react'
import { ExamplePreview } from './ExamplePreview'

type Layout = 'compact' | 'spacious'
type View = 'student' | 'solution'

const layouts = { compact: 'Kompakt', spacious: 'Mehr Schreibplatz' } as const
const views = { student: 'Schülerblatt', solution: 'Lösungen' } as const

export function SiteDemo() {
  const [selection, setSelection] = useState<{ layout: Layout; view: View }>({
    layout: 'compact',
    view: 'student',
  })
  const [shown, setShown] = useState(selection)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const version = useRef(0)
  const selected = useRef(selection)

  useEffect(() => {
    for (const layout of Object.keys(layouts))
      for (const view of Object.keys(views)) {
        const img = new Image()
        img.src = `/site/demo/${layout}-${view}.png`
      }
  }, [])

  function select(patch: Partial<typeof selection>) {
    const next = { ...selected.current, ...patch }
    selected.current = next
    setSelection(next)
    setLoading(true)
    setError(false)
    const n = ++version.current
    const img = new Image()
    img.onload = () => {
      if (n === version.current) {
        setShown(next)
        setLoading(false)
      }
    }
    img.onerror = () => {
      if (n === version.current) {
        setSelection(shown)
        setLoading(false)
        setError(true)
      }
    }
    img.src = `/site/demo/${next.layout}-${next.view}.png`
  }

  const src = `/site/demo/${shown.layout}-${shown.view}`

  return (
    <div id="beispiel-demo" className="site-demo" data-site-demo>
      <div className="demo-ruler" aria-hidden="true">
        <span className="demo-ruler-zero">0 mm</span>
        <span>70</span>
        <span>140</span>
        <span>210 mm · DIN A4</span>
      </div>

      <div className="demo-heading">
        <p>Beispielvorschau · vorbereitete Originalausgaben</p>
        <span>01 / MATHE · KLASSE 1</span>
      </div>

      <div className="demo-controls">
        <div role="group" aria-label="Anordnung vergleichen">
          {(Object.keys(layouts) as Layout[]).map(layout => (
            <button
              type="button"
              key={layout}
              data-demo-layout={layout}
              aria-pressed={selection.layout === layout}
              onClick={() => select({ layout })}
            >
              {layouts[layout]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Blattansicht">
          {(Object.keys(views) as View[]).map(view => (
            <button
              type="button"
              key={view}
              data-demo-view={view}
              aria-pressed={selection.view === view}
              onClick={() => select({ view })}
            >
              {views[view]}
            </button>
          ))}
        </div>
      </div>

      <div className="demo-paper" aria-busy={loading} data-loading={loading ? 'true' : 'false'}>
        <ExamplePreview
          src={src + '.png'}
          alt={`Sechs Rechenhäuser zur Zahlzerlegung bis 10 · ${layouts[shown.layout]} · ${views[shown.view]}`}
          affordance="Ganzes Blatt ansehen ↗"
        />
      </div>

      <div className="demo-caption">
        <span>Originalausgabe aus dem Generator</span>
        <a data-demo-pdf href={src + '.pdf'} target="_blank" rel="noopener noreferrer">
          Aktuelles PDF ↗
        </a>
      </div>
      <p className="demo-explanation">
        Dieselben sechs Aufgaben: drei oder zwei pro Zeile. Zwei lassen mehr Schreibraum zwischen den Rechenhäusern.
      </p>
      <p className="demo-status" aria-live="polite" aria-atomic="true">
        {error
          ? 'Vorschau nicht geladen. Bisherige Ausgabe bleibt sichtbar.'
          : loading
            ? 'Vorschau wird geladen …'
            : `${layouts[shown.layout]} · ${views[shown.view]}`}
      </p>
      <noscript>
        <p>Die Vorschau zeigt „Kompakt · Schülerblatt“. Zum Vergleichen JavaScript aktivieren.</p>
      </noscript>
    </div>
  )
}
