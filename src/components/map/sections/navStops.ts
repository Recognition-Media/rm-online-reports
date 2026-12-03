import type { MapContent } from '../types'

export interface NavStop {
  /** "1"–"6" for report sections; empty for the map and Takeaways. */
  number: string
  label: string
  color: string
  /** Element id to scroll to. */
  target: string
}

/** The report's stops in reading order: Collective Memories, each section, then the map (its intro) and Takeaways. */
export function navStops(content: MapContent): NavStop[] {
  const sections = (content.sections ?? []).map((s) => {
    const [number, ...rest] = s.pill.split(' · ')
    return { number, label: rest.join(' · ') || s.pill, color: s.color, target: `section-${s.id}` }
  })
  const end: NavStop[] = [{ number: '', label: 'The Memory Map', color: 'var(--w31-beige)', target: 'map-intro' }]
  if (content.takeaways) end.push({ number: '', label: 'Takeaways', color: 'var(--w31-yellow)', target: 'takeaways' })
  const start: NavStop[] = [{ number: '', label: 'Collective Memories', color: 'var(--w31-beige)', target: content.intro.method.id }]
  return [...start, ...sections, ...end]
}

/** Index of the stop being read: the last whose top (page y) has passed the reading line (page y); -1 before the first. */
export function currentStop(tops: number[], line: number): number {
  let idx = -1
  tops.forEach((t, i) => {
    if (t <= line) idx = i
  })
  return idx
}
