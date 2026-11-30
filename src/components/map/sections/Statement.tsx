/** A static header between sections (no scroll effect): GT Standard, centered. */
export function Statement({ s }: { s: { id: string; text: string } }) {
  return (
    <section id={s.id} className="map-statement">
      <h2>{s.text}</h2>
    </section>
  )
}
