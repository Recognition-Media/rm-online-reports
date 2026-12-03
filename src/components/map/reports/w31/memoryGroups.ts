/** One entry per project, with each person's words under it (first-seen order), so a memory named twice isn't listed twice. */
export function groupByProject<T extends { project: string; why: string; by?: string }>(items: T[]) {
  const out: { project: string; voices: { why: string; by?: string }[] }[] = []
  for (const m of items) {
    let g = out.find((x) => x.project === m.project)
    if (!g) out.push((g = { project: m.project, voices: [] }))
    g.voices.push(m.by === undefined ? { why: m.why } : { why: m.why, by: m.by })
  }
  return out
}
