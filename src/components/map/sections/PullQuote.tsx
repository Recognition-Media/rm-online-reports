import type { QuoteSection } from '../types'

export function PullQuote({ s }: { s: QuoteSection }) {
  return (
    <section id={s.id} className="map-section map-pullquote">
      <figure>
        <blockquote>“{s.quote.text}”</blockquote>
        <figcaption>{s.quote.name}{s.quote.role ? `, ${s.quote.role}` : ''}</figcaption>
      </figure>
    </section>
  )
}
