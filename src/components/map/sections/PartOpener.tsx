import type { PartSection } from '../types'

export function PartOpener({ s }: { s: PartSection }) {
  return (
    <section id={s.id} className="map-section map-part" aria-labelledby={`${s.id}-h`}>
      <p className="map-eyebrow">{s.eyebrow}{s.name ? ` · ${s.name}` : ''}</p>
      <h2 id={`${s.id}-h`}>{s.title}</h2>
      {s.intro.map((p) => <p key={p}>{p}</p>)}
    </section>
  )
}
