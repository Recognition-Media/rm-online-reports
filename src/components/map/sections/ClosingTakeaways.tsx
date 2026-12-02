import type { MapContent } from '../types'

/** Closing section after the map: yellow pill, big title, lead line, then the takeaways as a grid (three over two). */
export function ClosingTakeaways({ t }: { t: NonNullable<MapContent['takeaways']> }) {
  return (
    <section id="takeaways" className="w31-take" aria-labelledby="takeaways-h">
      <div className="w31-take-head">
        <p className="w31-take-pill">Takeaways</p>
        <h2 id="takeaways-h">{t.title}</h2>
        {t.lead && <p className="w31-take-lead">{t.lead}</p>}
      </div>
      <ol className="w31-take-grid">
        {t.items.map((it, i) => (
          <li key={it.headline} style={{ ['--d' as string]: it.color ?? 'var(--w31-ink)' }}>
            <span className="w31-take-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3>{it.headline}</h3>
            <p>{it.line}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
