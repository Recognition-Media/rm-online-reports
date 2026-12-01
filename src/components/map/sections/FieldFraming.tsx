import type { FieldFraming as Framing } from '../types'

/** Framing before the map (Lovie pattern): headline + explainer, then a control row and a thin rule right above the map. */
export function FieldFraming({ f }: { f: Framing }) {
  return (
    <section className="map-framing" aria-labelledby="map-framing-h">
      <h2 id="map-framing-h" className="map-framing-headline">{f.headline}</h2>
      <div className="map-framing-copy">
        <p>{f.explainer}</p>
      </div>
      <ul className="map-framing-bar">
        {f.explore.map((e) => (
          <li key={e.label} style={{ ['--dot' as string]: e.color }}>
            <strong style={{ color: e.color }}>{e.label}</strong>{' '}
            <span aria-hidden={e.short ? true : undefined}>{e.short ?? e.text}</span>
            {e.short && <span className="map-visually-hidden">{e.text}</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
