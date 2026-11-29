import type { QuestionSection } from '../types'
import { splitBold } from './inline'

/** The report's opening: the question centered, then the copy (subhead in bold; **text** marks bold in copy). */
export function Question({ s }: { s: QuestionSection }) {
  return (
    <section id={s.id} className="map-section map-question" aria-labelledby={`${s.id}-h`}>
      <h2 id={`${s.id}-h`}>
        <span className="map-leadin">{s.text}</span>
        {s.payoff && <span className="map-payoff map-payoff-open">{s.payoff}</span>}
      </h2>
      {(s.subhead || s.copy?.length) && (
        <div className="map-question-body">
          {s.subhead && <p className="map-question-subhead">{s.subhead}</p>}
          {s.copy?.map((p) => (
            <p key={p}>{splitBold(p).map((part, i) => (part.bold ? <strong key={i}>{part.text}</strong> : part.text))}</p>
          ))}
        </div>
      )}
    </section>
  )
}
