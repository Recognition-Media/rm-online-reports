/** A stat that can count up from 0: a whole number, optionally with %. "2/3" or "400+" can't. */
export function parseCount(big: string): { to: number; suffix: string } | null {
  const m = /^(\d+)(%?)$/.exec(big)
  return m ? { to: Number(m[1]), suffix: m[2] } : null
}

/** The value to show at progress t (0–1) of the count, easing out (fast start, gentle landing). */
export function countAt(to: number, t: number): number {
  const p = Math.min(Math.max(t, 0), 1)
  return Math.round(to * (1 - Math.pow(1 - p, 3)))
}

/** When (0–1 of the count) meter step k of n should light: the moment the eased count passes (k+1)/n of the value. */
export function stepDelay(k: number, n: number): number {
  return 1 - Math.cbrt(1 - (k + 1) / n)
}
