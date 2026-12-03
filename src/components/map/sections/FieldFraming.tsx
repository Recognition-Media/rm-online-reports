import type { FieldFraming as Framing } from '../types'
import { RichLine, RichParas } from './Rich'
import { tapWords } from '../copy/rich'
import { useTouch } from './useTouch'

/** Framing before the map (Lovie pattern): headline + explainer, then a control row and a thin rule right above the map. */
export function FieldFraming({ f }: { f: Framing }) {
  // Touch screens: "Tap a shape…" instead of "Click a shape…".
  const touch = useTouch()
  const tap = <T extends Parameters<typeof tapWords>[0]>(v: T): T => (touch ? tapWords(v) : v)
  return (
    <section id="map-intro" className="map-framing" aria-labelledby="map-framing-h">
      <h2 id="map-framing-h" className="map-framing-headline">{f.headline}</h2>
      <div className="map-framing-copy">
        <RichParas value={f.explainer} mode="underline" />
      </div>
      <ul className="map-framing-bar">
        {f.explore.map((e, i) => (
          <li key={i} style={{ ['--dot' as string]: e.color }}>
            {e.label && <><strong style={{ color: e.color }}>{e.label}</strong>{' '}</>}
            <span aria-hidden={e.short ? true : undefined}>
              {e.short ? tap(e.short) : <RichLine value={tap(e.text)} mode="underline" />}
            </span>
            {e.short && <span className="map-visually-hidden"><RichLine value={tap(e.text)} mode="underline" /></span>}
          </li>
        ))}
      </ul>
      {/* Phones only (CSS): the map is wider than the screen there. */}
      {f.swipe && <p className="map-framing-swipe">{f.swipe}</p>}
    </section>
  )
}
