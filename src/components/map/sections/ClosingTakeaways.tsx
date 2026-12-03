import type { MapContent } from '../types'
import { RichItems } from './Rich'

/** Closing section after the map: yellow pill, big title, lead line, then the takeaways as rows (layout A, 2026-12-03):
 *  number + title on the left, the points as bullets on the right; soft dividers; stacks on phones. Older one-line takeaways still render. */
export function ClosingTakeaways({ t }: { t: NonNullable<MapContent['takeaways']> }) {
  return (
    <section id="takeaways" className="w31-take" aria-labelledby="takeaways-h">
      <div className="w31-take-head">
        <p className="w31-take-pill">Takeaways</p>
        <h2 id="takeaways-h">{t.title}</h2>
        {t.lead && <p className="w31-take-lead">{t.lead}</p>}
      </div>
      <ol className="w31-take-rows">
        {t.items.map((it, i) => (
          <li key={i} className="w31-take-row" style={{ ['--d' as string]: it.color ?? 'var(--w31-ink)' }}>
            <div className="w31-take-title">
              <span className="w31-take-n" aria-hidden="true">{i + 1}</span>
              <h3>{it.headline}</h3>
            </div>
            {it.points ? (
              <ul className="w31-take-points"><RichItems value={it.points} mode="underline" /></ul>
            ) : (
              it.line && <p className="w31-take-line">{it.line}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
