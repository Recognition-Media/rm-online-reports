/** A static header between sections (no scroll effect): GT Standard header, optional Aktiv line under it. */
export function Statement({ s }: { s: { id: string; text: string; sub?: string } }) {
  return (
    <section id={s.id} className="map-statement">
      <h2>{s.text}</h2>
      {s.sub && <p>{s.sub}</p>}
    </section>
  )
}
