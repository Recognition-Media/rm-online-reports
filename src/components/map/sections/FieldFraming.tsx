import type { FieldFraming as Framing } from '../types'

/** Framing before the map, in the same system as the sections above: centered headline, then left-aligned copy. */
export function FieldFraming({ f }: { f: Framing }) {
  return (
    <section className="map-framing" aria-labelledby="map-framing-h">
      <h2 id="map-framing-h" className="map-framing-headline">{f.headline}</h2>
      <div className="map-framing-copy">
        <p>{f.explainer}</p>
        {f.explore.map((e) => (
          <p key={e.label} className="map-framing-explore">
            <strong style={{ color: e.color }}>{e.label}</strong> {e.text}
          </p>
        ))}
      </div>
    </section>
  )
}
