/**
 * Splits copy on its two markers: **bold** and {{accent}} (accent = the section's brand color).
 * An unclosed marker stays plain.
 */
export function splitBold(text: string): { text: string; bold: boolean; accent?: true }[] {
  const parts: { text: string; bold: boolean; accent?: true }[] = []
  const re = /\*\*(.+?)\*\*|\{\{(.+?)\}\}/g
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), bold: false })
    parts.push(m[1] !== undefined ? { text: m[1], bold: true } : { text: m[2], bold: false, accent: true })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false })
  return parts
}
