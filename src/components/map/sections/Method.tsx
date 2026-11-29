import type { MethodSection } from '../types'

export function Method({ s }: { s: MethodSection }) {
  return (
    <section id={s.id} className="map-section map-method" aria-labelledby={`${s.id}-h`}>
      <h2 className="map-section-title" id={`${s.id}-h`}>{s.title}</h2>
      <p className="map-method-lead">{s.lead}</p>
      <dl className="map-method-stats">
        {s.stats.map((st) => (
          <div key={st.label}>
            <dt>{st.label}</dt>
            <dd>{st.value}</dd>
          </div>
        ))}
      </dl>
      <div className="map-method-copy">{s.copy.map((p) => <p key={p}>{p}</p>)}</div>
      <ul className="map-method-answers">
        {s.answers.map((a) => (
          <li key={a.project}>
            <strong>{a.project}</strong>
            <span>“{a.why}”</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
