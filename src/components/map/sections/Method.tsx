import { assetPath } from '@/lib/assetPath'
import type { MethodSection } from '../types'

/** Dot colors for pop-up lists: the W31 brand colors, repeating (forest is left out — too dark on the black pop-up). */
const DOTS = ['var(--w31-orange)', 'var(--w31-pink)', 'var(--w31-yellow)', 'var(--w31-blue)', 'var(--w31-green)', 'var(--w31-watermelon)']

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
          <li
            key={st.label}
            style={{ ['--c' as string]: st.color }}
            className={st.list ? 'has-list' : undefined}
            // Focusable so the pop-up also opens on tap and keyboard.
            tabIndex={st.list ? 0 : undefined}
            aria-label={st.list ? `${st.value} ${st.label}: ${st.list.join(', ')}` : undefined}
          >
            <span className="map-method-num">{st.value}</span>
            <span className="map-method-lab">{st.label}</span>
            {st.detail && <span className="map-method-det">{st.detail}</span>}
            {st.list && (
              <ul className="map-method-pop" aria-hidden="true">
                {st.list.map((item, i) => (
                  <li key={item} style={{ ['--dot' as string]: DOTS[i % DOTS.length] }}>{item}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {s.outro.length > 0 && <div className="map-method-copy">{s.outro.map((p) => <p key={p}>{p}</p>)}</div>}
    </section>
  )
}
