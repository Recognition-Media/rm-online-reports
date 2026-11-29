/**
 * Which rail item the reader is in: the last section whose top has scrolled
 * past the probe line. At the very bottom of the page it's the last one,
 * because a short final section never reaches the line.
 */
export function activeIndex(tops: number[], probe: number, atBottom: boolean): number {
  if (!tops.length) return -1
  if (atBottom) return tops.length - 1
  let active = -1
  tops.forEach((top, i) => {
    if (top <= probe) active = i
  })
  return active
}

/**
 * Which rail item to highlight as the "group" for the active item: a trend
 * belongs to the nearest Part heading above it (so "Part 1" stays lit while
 * reading 01–03). Everything else is its own group.
 */
export function groupIndex(kinds: string[], active: number): number {
  if (active < 0 || kinds[active] !== 'trend') return active
  for (let i = active - 1; i >= 0; i--) {
    if (kinds[i] === 'part') return i
    if (kinds[i] !== 'trend') break
  }
  return active
}
