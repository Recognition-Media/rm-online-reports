import type { FieldFraming as Framing } from '../types'

/** How to read the field (Lovie Winner Experience pattern): big headline left, explainer and bold action right. */
export function FieldFraming({ f }: { f: Framing }) {
  return (
    <section className="map-section map-framing" aria-labelledby="map-framing-h">
      <h2 id="map-framing-h" className="map-framing-headline">
        {f.headline.map((line) => (
          <span key={line.number} className="map-framing-line">
            <span className="map-framing-num">{line.number}</span> <span className="map-framing-words">{line.words}</span>
          </span>
        ))}
      </h2>
      <div className="map-framing-copy">
        <p>{f.explainer}</p>
        <p className="map-framing-action">{f.sections}</p>
        <p className="map-framing-action">{f.action}</p>
      </div>
    </section>
  )
}
