/**
 * Splits copy on its markers: **bold**, {{accent}} (accent = the section's brand color) and [text](url) links.
 * An unclosed marker stays plain.
 */
export type InlinePart = { text: string; bold: boolean; accent?: true; href?: string }

export function splitBold(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  const re = /\*\*(.+?)\*\*|\{\{(.+?)\}\}|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), bold: false })
    if (m[1] !== undefined) parts.push({ text: m[1], bold: true })
    else if (m[2] !== undefined) parts.push({ text: m[2], bold: false, accent: true })
    else parts.push({ text: m[3], bold: false, href: m[4] })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), bold: false })
  return parts
}
