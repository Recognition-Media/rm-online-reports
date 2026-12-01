import { assetPath } from '@/lib/assetPath'
import type { MethodSection } from '../types'

/** "This Report Was Made With Collective Memories": static headline (GT + circled Terminal Open), copy, numbers, copy. */
export function Method({ s }: { s: MethodSection }) {
  const { headline } = s
  return (
    <section id={s.id} className="map-method" aria-labelledby={`${s.id}-h`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain img like the rest of the template */}
      <img className="map-method-shape" src={assetPath('/map/w31/shape-multi.png')} alt="" aria-hidden="true" />
      <h2 id={`${s.id}-h`} className="map-method-head">
        {headline.lines.map((l) => (
          <span key={l} className="map-method-gt">{l}</span>
        ))}
        <span className="map-method-open">
          {headline.open}{' '}
          <span className="map-circled" style={{ ['--circle' as string]: `url(${assetPath('/map/w31/circle.png')})` }}>
            {headline.circled}
          </span>
        </span>
      </h2>
      <div className="map-method-copy">{s.intro.map((p) => <p key={p}>{p}</p>)}</div>
      <ul className="map-method-stats">
        {s.stats.map((st) => (
          <li key={st.label} style={{ ['--c' as string]: st.color }}>
            <span className="map-method-num">{st.value}</span>
            <span className="map-method-lab">{st.label}</span>
            {st.detail && <span className="map-method-det">{st.detail}</span>}
          </li>
        ))}
      </ul>
      <div className="map-method-copy">{s.outro.map((p) => <p key={p}>{p}</p>)}</div>
    </section>
  )
}
