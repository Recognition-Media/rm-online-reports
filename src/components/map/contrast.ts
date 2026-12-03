/** "rgb(r, g, b)" / "rgba(r, g, b, a)" → [r, g, b]; null when transparent or not an rgb color. */
export function parseRgb(color: string): [number, number, number] | null {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const [r, g, b, a] = m[1].split(',').map((v) => parseFloat(v))
  if (a !== undefined && a < 0.1) return null
  return [r, g, b]
}

/** Relative luminance below 0.4 = dark (light text/pill reads better on it). */
export function isDark([r, g, b]: [number, number, number]): boolean {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.4
}
