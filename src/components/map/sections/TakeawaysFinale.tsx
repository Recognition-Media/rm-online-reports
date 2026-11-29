import type { TakeawaysSection } from '../types'
import { Takeaways } from '../modules/Takeaways'

export function TakeawaysFinale({ s }: { s: TakeawaysSection }) {
  return (
    <section id={s.id} className="map-section map-takeaways">
      <div className="map-takeaways-card">
        {s.rail && <p className="map-pill">{s.rail}</p>}
        <p className="map-takeaways-lead">{s.lead}</p>
        <Takeaways m={s.module} />
      </div>
    </section>
  )
}
