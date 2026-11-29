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
