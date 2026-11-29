import type { QuestionSection } from '../types'

export function Question({ s }: { s: QuestionSection }) {
  return (
    <section id={s.id} className="map-section map-question">
      <h2>{s.text}</h2>
    </section>
  )
}
