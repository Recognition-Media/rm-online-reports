import type { PartSection } from '../types'

/** Opens a part: pill, headline and intro on the left; an optional pull quote in the right column. */
export function PartOpener({ s }: { s: PartSection }) {
  return (
    <section id={s.id} className={`map-section map-part${s.quote ? ' has-quote' : ''}`} aria-labelledby={`${s.id}-h`}>
      <div className="map-part-main">
        <p className="map-pill">{s.eyebrow}{s.name ? ` · ${s.name}` : ''}</p>
        <h2 id={`${s.id}-h`}>{s.title}</h2>
        {s.intro.map((p) => <p key={p}>{p}</p>)}
      </div>
      {s.quote && (
        <figure className="map-part-quote">
          <blockquote>“{s.quote.text}”</blockquote>
          <figcaption>{s.quote.name}{s.quote.role ? `, ${s.quote.role}` : ''}</figcaption>
        </figure>
      )}
    </section>
  )
}
