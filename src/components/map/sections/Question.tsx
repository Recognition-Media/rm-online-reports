import type { QuestionSection } from '../types'

/** The report's opening, laid out like Anthem's intro: header, then subheader and copy, over the report art. */
export function Question({ s }: { s: QuestionSection }) {
  return (
    <section id={s.id} className="map-section map-question" aria-labelledby={`${s.id}-h`}>
      <h2 id={`${s.id}-h`}>{s.text}</h2>
      {(s.subhead || s.copy?.length) && (
        <div className="map-question-body">
          {s.subhead && <p className="map-question-subhead">{s.subhead}</p>}
          {s.copy?.map((p) => <p key={p}>{p}</p>)}
        </div>
      )}
    </section>
  )
}
