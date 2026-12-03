import type { MapContent } from '../types'

/** Credits page at the end of the report (Anthem/Telly pattern): big heading, then each group's label on the left rail and its people on the right. Closes with the © line. */
export function Credits({ credits }: { credits: NonNullable<MapContent['credits']> }) {
  return (
    <section id="credits" className="w31-credits" aria-labelledby="credits-h">
      <div className="w31-credits-inner">
        <h2 id="credits-h" className="w31-credits-h">{credits.heading}</h2>
        {credits.groups.map((g) => (
          <div key={g.label} className="w31-credits-group">
            <h3 className="w31-credits-label">{g.label}</h3>
            <ul className="w31-credits-people">
              {g.people.map((p) => (
                <li key={p.name}>
                  <p className="w31-credits-name">
                    {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.name}</a> : p.name}
                  </p>
                  <p className="w31-credits-title">{p.title}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="w31-credits-foot">© {new Date().getFullYear()} The Webby Awards</p>
    </section>
  )
}
