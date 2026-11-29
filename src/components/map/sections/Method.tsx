import type { MethodSection } from '../types'

export function Method({ s }: { s: MethodSection }) {
  return (
    <section id={s.id} className="map-section map-method" aria-labelledby={`${s.id}-h`}>
      <p className="map-pill">{s.title}</p>
      <h2 className="map-headline" id={`${s.id}-h`}>{s.lead}</h2>
      <dl className="map-method-stats">
        {s.stats.map((st) => (
          <div key={st.label}>
            <dt>{st.label}</dt>
            <dd>{st.value}</dd>
            {st.detail && <dd className="map-method-stat-detail">{st.detail}</dd>}
          </div>
        ))}
      </dl>
      <div className="map-method-copy">{s.copy.map((p) => <p key={p}>{p}</p>)}</div>
      {s.answers?.length ? (
        <ul className="map-method-answers">
          {s.answers.map((a) => (
            <li key={a.project}>
              <strong>{a.project}</strong>
              <span>“{a.why}”</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
