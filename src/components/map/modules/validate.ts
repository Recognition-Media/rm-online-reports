import type { ReportSection, StopModule } from '../types'

// Survey numbers are typed by hand in content.ts; this catches typos
// (690 for 69, an empty list, a duplicate id) before they ship.

const isPct = (v: number) => Number.isFinite(v) && v >= 0 && v <= 100

function moduleErrors(id: string, m: StopModule): string[] {
  const errors: string[] = []
  const where = `section "${id}"`
  if (m.type === 'slider' && !isPct(m.value)) errors.push(`${where}: slider value must be 0–100 (got ${m.value})`)
  if (m.type === 'split') {
    const bad = [m.headline, ...m.parts.map((p) => p.value)].filter((v) => !isPct(v))
    if (bad.length) errors.push(`${where}: split values must be 0–100 (got ${bad.join(', ')})`)
    if (m.parts.length < 1 || m.parts.length > 4) errors.push(`${where}: split needs 1–4 parts (got ${m.parts.length})`)
    const sum = m.parts.reduce((t, p) => t + p.value, 0)
    if (m.parts.length && Math.abs(sum - 100) > 1) errors.push(`${where}: split parts must add up to 100 (got ${sum})`)
  }
  if (m.type === 'bars') {
    if (!m.bars.length) errors.push(`${where}: bar list is empty`)
    const bad = m.bars.map((b) => b.value).filter((v) => !isPct(v))
    if (bad.length) errors.push(`${where}: bar values must be 0–100 (got ${bad.join(', ')})`)
  }
  if (m.type === 'takeaways' && !m.items.length) errors.push(`${where}: no takeaways listed`)
  return errors
}

export function validateSections(sections: ReportSection[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const s of sections) {
    if (ids.has(s.id)) errors.push(`duplicate section id "${s.id}"`)
    ids.add(s.id)
    if (s.kind === 'trend') {
      if (!s.headline.trim()) errors.push(`section "${s.id}": needs an insight headline`)
      if (s.module) errors.push(...moduleErrors(s.id, s.module))
    }
    if (s.kind === 'takeaways') errors.push(...moduleErrors(s.id, s.module))
  }
  const fields = sections.filter((s) => s.kind === 'field').length
  if (fields !== 1) errors.push(`needs exactly one field section (got ${fields})`)
  return errors
}

export function assertValidSections(sections: ReportSection[]): void {
  const errors = validateSections(sections)
  if (errors.length) throw new Error(`content.ts sections have mistakes:\n- ${errors.join('\n- ')}`)
}
