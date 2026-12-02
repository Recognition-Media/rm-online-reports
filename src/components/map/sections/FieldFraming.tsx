import type { FieldFraming as Framing } from '../types'
import { splitBold } from './inline'
import { EdgeGlows, useGlowReveal } from './EdgeGlow'

/** Framing before the map (Lovie pattern): headline + explainer, then a control row and a thin rule right above the map. */
export function FieldFraming({ f }: { f: Framing }) {
  // Opens Part 2: the brand-shape edges again (flipped ends), like Collective Memories, to mark the new chapter.
  const ref = useGlowReveal<HTMLDivElement>()
  return (
    <div ref={ref} className="map-framing-host map-glow-host">
      <EdgeGlows flip />
    <section className="map-framing" aria-labelledby="map-framing-h">
      <h2 id="map-framing-h" className="map-framing-headline">{f.headline}</h2>
      <div className="map-framing-copy">
        {f.explainer.map((p) => (
          <p key={p}>{splitBold(p).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}</p>
        ))}
      </div>
      <ul className="map-framing-bar">
        {f.explore.map((e) => (
          <li key={e.label ?? e.text} style={{ ['--dot' as string]: e.color }}>
            {e.label && <><strong style={{ color: e.color }}>{e.label}</strong>{' '}</>}
            <span aria-hidden={e.short ? true : undefined}>
              {e.short ?? splitBold(e.text).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}
            </span>
            {e.short && <span className="map-visually-hidden">{e.text}</span>}
          </li>
        ))}
      </ul>
    </section>
    </div>
  )
}
