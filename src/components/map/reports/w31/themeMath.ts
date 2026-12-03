// Pure functions that turn theme COUNTS into everything shown on the
// Memory Field. Nothing here is typed in by hand: change a count in
// themes.ts and every percentage, size and total follows.
//
// Kept free of imports and non-erasable TypeScript so `node --test`
// can run it directly.

import type { RichText } from '../../copy/rich'

export type Pole = 'meaning' | 'form'

export interface ThemeAnswer {
  project: string
  why: string
  /** Optional link on the project name. */
  link?: string
  /** Who said it (name, title, company), when they agreed to be named. */
  by?: string
}

/** A Webby-honored project that shows the theme at work, with a playable video. */
export interface CaseStudy {
  title: string
  /** e.g. "Webby Winner, Health & Wellness" */
  award?: string
  awardHref?: string
  line?: string
  /** YouTube video id: the still shows first; clicking plays it in place. */
  youtube?: string
  /** Vimeo video id: same as youtube (still first, plays in place on click). */
  vimeo?: string
  /** No video: the image links out to this page (opens in a new tab). */
  href?: string
  /** Label on the link-out button (default "Visit"), e.g. "Listen" for a podcast. */
  cta?: string
  /** Small rights line under the case study, e.g. "Copyright © …". */
  credit?: string
  /** Video file (public path); plays in the drawer. */
  src?: string
  poster?: string
  /** Video length shown on the play button, e.g. "1:41". */
  length?: string
}

export interface Theme {
  id: string
  name: string
  pole: Pole
  /** Coded answers that LEAD with this theme. */
  count: number
  color: string
  /** Text color used on top of `color`. */
  ink: string
  /** CSS clip-path for the blob's outline. */
  shape: string
  line: string
  /** Why It Works. */
  copy?: RichText
  /** Theme family (8 families group the 18 themes). */
  family?: string
  /** Coded answers that name this theme at all (first, second or third). */
  mentions?: number
  /** Center of the blob on the 1440×900 canvas. Omit to auto-place. */
  position?: { x: number; y: number }
  answers: ThemeAnswer[]
  caseStudy?: CaseStudy
  /** Every memory filed under the theme, behind "See all" (lightly edited; credited only where people opted in). */
  allMemories?: (ThemeAnswer & { group: 'judge' | 'community' })[]
}

export interface ThemeStat extends Theme {
  share: number
  label: string
  size: number
  x: number
  y: number
}

export interface PoleStat {
  count: number
  share: number
  label: string
}

export interface ThemeSummary {
  total: number
  themes: ThemeStat[]
  poles: Record<Pole, PoleStat>
}

/** The design canvas the field is drawn on (scaled to the screen). */
// Blob sizes were 191 / 36 in the 11.23 mockup; enlarged 30% on 2026-11-24.
export const CANVAS = { width: 1440, height: 900, divider: 720, maxBlob: 248, minBlob: 47 }

export function formatShare(share: number): string {
  if (!share) return '0%'
  if (share < 0.005) return '<1%'
  return `${Math.round(share * 100)}%`
}

/** Meaning/Form labels that always add up to 100% (largest remainder). */
export function poleLabels(meaningCount: number, formCount: number): Record<Pole, string> {
  const total = meaningCount + formCount
  if (!total) return { meaning: '0%', form: '0%' }
  const m = (meaningCount / total) * 100
  let mr = Math.floor(m)
  let fr = Math.floor(100 - m)
  if (mr + fr < 100) {
    if (m - mr >= 100 - m - fr) mr += 1
    else fr += 1
  }
  return { meaning: `${mr}%`, form: `${fr}%` }
}

/** Fallback spot for a theme with no hand-set position, inside its own half. */
export function autoPosition(indexInPole: number, pole: Pole): { x: number; y: number } {
  const col = indexInPole % 3
  const row = Math.floor(indexInPole / 3) % 5
  const x0 = pole === 'meaning' ? 360 : 850
  return { x: x0 + col * 120, y: 300 + row * 110 }
}

export function validateThemes(themes: Theme[]): string[] {
  const errors: string[] = []
  const seen = new Set<string>()
  for (const t of themes) {
    if (seen.has(t.id)) errors.push(`duplicate id "${t.id}"`)
    seen.add(t.id)
    if (!Number.isInteger(t.count) || t.count < 0) {
      errors.push(`theme "${t.id}": count must be a whole number of 0 or more (got ${t.count})`)
    }
    if (t.pole !== 'meaning' && t.pole !== 'form') {
      errors.push(`theme "${t.id}": pole must be "meaning" or "form" (got "${t.pole}")`)
    }
  }
  return errors
}

/** Stops the dev server and the page build if themes.ts has a mistake. */
export function assertValidThemes(themes: Theme[]): void {
  const errors = validateThemes(themes)
  if (errors.length) throw new Error(`themes.ts has data mistakes:\n- ${errors.join('\n- ')}`)
}

export function computeThemeStats(themes: Theme[]): ThemeSummary {
  const total = themes.reduce((sum, t) => sum + t.count, 0)
  const maxCount = Math.max(0, ...themes.map((t) => t.count))
  const poleIndex: Record<Pole, number> = { meaning: 0, form: 0 }

  const stats: ThemeStat[] = themes.map((t) => {
    const share = total ? t.count / total : 0
    // Area (not width) is proportional to share, so size scales with the square root.
    const size = t.count && maxCount
      ? Math.max(CANVAS.minBlob, Math.round(CANVAS.maxBlob * Math.sqrt(t.count / maxCount)))
      : 0
    const pos = t.position ?? autoPosition(poleIndex[t.pole], t.pole)
    poleIndex[t.pole] += 1
    return { ...t, share, label: formatShare(share), size, x: pos.x, y: pos.y }
  })

  const meaningCount = themes.filter((t) => t.pole === 'meaning').reduce((s, t) => s + t.count, 0)
  const formCount = total - meaningCount
  const labels = poleLabels(meaningCount, formCount)

  return {
    total,
    themes: stats,
    poles: {
      meaning: { count: meaningCount, share: total ? meaningCount / total : 0, label: labels.meaning },
      form: { count: formCount, share: total ? formCount / total : 0, label: labels.form },
    },
  }
}

/** Collision radius as a fraction of blob size (the shapes are polygons, so a bit under half). */
export const BLOB_RADIUS = 0.42

/** Where blobs may sit on the canvas (below the MEANING / FORM labels, inside the dashed line's height). */
const FIELD = { top: 250, bottom: 790, left: 170, right: 1270 }

/**
 * Spreads each side's blobs away from that side's center by `factor`
 * (1.15 = 15% more room), then gently pushes overlapping blobs apart
 * while keeping every blob on its own side of the center line and
 * close to its spread-out spot. Deterministic: same data, same layout.
 */
export function spreadPositions(summary: ThemeSummary, factor: number): ThemeSummary {
  const center: Record<Pole, { x: number; y: number }> = { meaning: { x: 0, y: 0 }, form: { x: 0, y: 0 } }
  for (const pole of ['meaning', 'form'] as Pole[]) {
    const side = summary.themes.filter((t) => t.pole === pole)
    if (!side.length) continue
    center[pole] = {
      x: side.reduce((s, t) => s + t.x, 0) / side.length,
      y: side.reduce((s, t) => s + t.y, 0) / side.length,
    }
  }
  const targets = summary.themes.map((t) => {
    const c = center[t.pole]
    return { x: c.x + (t.x - c.x) * factor, y: c.y + (t.y - c.y) * factor }
  })
  const pos = targets.map((p) => ({ ...p }))

  const keepInBounds = (i: number) => {
    const t = summary.themes[i]
    const r = t.size * BLOB_RADIUS
    const half = t.size / 2
    const p = pos[i]
    if (t.pole === 'meaning') p.x = Math.min(Math.max(p.x, FIELD.left + r), CANVAS.divider - half)
    else p.x = Math.max(Math.min(p.x, FIELD.right - r), CANVAS.divider + half)
    p.y = Math.min(Math.max(p.y, FIELD.top + r), FIELD.bottom - r)
  }

  for (let iter = 0; iter < 400; iter++) {
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = summary.themes[i]
        const b = summary.themes[j]
        if (a.pole !== b.pole || !a.size || !b.size) continue
        const min = (a.size + b.size) * BLOB_RADIUS
        let dx = pos[j].x - pos[i].x
        let dy = pos[j].y - pos[i].y
        let d = Math.hypot(dx, dy)
        if (d >= min) continue
        if (d < 0.001) { dx = 1; dy = 0; d = 1 }
        const push = (min - d) / 2
        pos[i].x -= (dx / d) * push
        pos[i].y -= (dy / d) * push
        pos[j].x += (dx / d) * push
        pos[j].y += (dy / d) * push
      }
    }
    for (let i = 0; i < pos.length; i++) {
      // Light pull back toward the spread-out spot keeps the mockup's arrangement.
      pos[i].x += (targets[i].x - pos[i].x) * 0.01
      pos[i].y += (targets[i].y - pos[i].y) * 0.01
      keepInBounds(i)
    }
  }

  const themes = summary.themes.map((t, i) => ({ ...t, x: Math.round(pos[i].x), y: Math.round(pos[i].y) }))
  return { ...summary, themes }
}

export function rankPole(summary: ThemeSummary, pole: Pole): ThemeStat[] {
  return summary.themes
    .filter((t) => t.pole === pole)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}


// ---------- Families (field organised by lead family) ----------

export interface FamilyTheme extends Theme {
  /** Share of coded answers that name this theme at all. */
  mentionShare: number
}

export interface FamilyStat {
  name: string
  pole: Pole
  color: string
  ink: string
  /** Coded answers whose FIRST theme is in this family. */
  count: number
  share: number
  label: string
  themes: FamilyTheme[]
}

export interface PlacedFamily extends FamilyStat {
  x: number
  y: number
  r: number
}

/** Groups themes into families: a family's size = answers led by it; its themes are sized by how often they're named at all. */
export function familyStats(themes: Theme[], total: number): FamilyStat[] {
  const by = new Map<string, Theme[]>()
  for (const t of themes) {
    const k = t.family ?? t.name
    by.set(k, [...(by.get(k) ?? []), t])
  }
  return [...by.entries()]
    .map(([name, ts]) => {
      const count = ts.reduce((s, t) => s + t.count, 0)
      const share = total ? count / total : 0
      return {
        name,
        pole: ts[0].pole,
        color: ts[0].color,
        ink: ts[0].ink,
        count,
        share,
        label: formatShare(share),
        themes: ts
          .map((t) => ({ ...t, mentionShare: total ? (t.mentions ?? t.count) / total : 0 }))
          .sort((a, b) => b.mentionShare - a.mentionShare || a.name.localeCompare(b.name)),
      }
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// Field bounds widened 2026-12-02 once the ring pills came off (they used the top, bottom and side bands).
const FAMILY_FIELD = { top: 245, bottom: 860, left: 70, right: 1370 }
/** Space between a family cloud and the centre line (shapes spill a little past their cloud). */
const DIVIDER_GAP = 34
const POLE_CENTER: Record<Pole, { x: number; y: number }> = { meaning: { x: 440, y: 530 }, form: { x: 1000, y: 530 } }
/** Starting spots around each side's centre (biggest first), mirrored for Form. */
const SEEDS = [{ x: 0, y: -40 }, { x: 170, y: -150 }, { x: -170, y: 170 }, { x: 160, y: 190 }, { x: -170, y: -170 }]

/** Places family clouds (area ∝ lead share), each on its own side of the line, inside the field, without overlap. */
export function layoutFamilies(fams: FamilyStat[], maxR = 150): PlacedFamily[] {
  const maxShare = Math.max(...fams.map((f) => f.share), 0.0001)
  for (let scale = 1; scale > 0.5; scale -= 0.05) {
    const placed: PlacedFamily[] = []
    const seen: Record<Pole, number> = { meaning: 0, form: 0 }
    for (const f of fams) {
      const c = POLE_CENTER[f.pole]
      const seed = SEEDS[seen[f.pole]++ % SEEDS.length]
      const dir = f.pole === 'meaning' ? -1 : 1
      placed.push({ ...f, x: c.x + seed.x * dir, y: c.y + seed.y, r: Math.max(55, maxR * scale * Math.sqrt(f.share / maxShare)) })
    }
    const clamp = (p: PlacedFamily) => {
      if (p.pole === 'meaning') p.x = Math.min(Math.max(p.x, FAMILY_FIELD.left + p.r), CANVAS.divider - p.r - DIVIDER_GAP)
      else p.x = Math.max(Math.min(p.x, FAMILY_FIELD.right - p.r), CANVAS.divider + p.r + DIVIDER_GAP)
      p.y = Math.min(Math.max(p.y, FAMILY_FIELD.top + p.r), FAMILY_FIELD.bottom - p.r)
    }
    placed.forEach(clamp)
    for (let it = 0; it < 500; it++) {
      for (let i = 0; i < placed.length; i++)
        for (let j = i + 1; j < placed.length; j++) {
          const a = placed[i], b = placed[j]
          if (a.pole !== b.pole) continue
          const min = a.r + b.r + 6
          let dx = b.x - a.x, dy = b.y - a.y
          let d = Math.hypot(dx, dy)
          if (d >= min) continue
          if (d < 0.01) { dx = 1; dy = 0; d = 1 }
          const push = (min - d) / 2
          a.x -= (dx / d) * push; a.y -= (dy / d) * push
          b.x += (dx / d) * push; b.y += (dy / d) * push
        }
      placed.forEach(clamp)
    }
    const ok = placed.every((a, i) => placed.every((b, j) => j <= i || a.pole !== b.pole || Math.hypot(a.x - b.x, a.y - b.y) >= (a.r + b.r) * 0.99))
    if (ok) return placed.map((p) => ({ ...p, x: Math.round(p.x), y: Math.round(p.y), r: Math.round(p.r) }))
  }
  throw new Error('layoutFamilies: could not fit the family clouds without overlap')
}

/** Where each theme sits inside its cloud (offset from the cloud centre) and how big it is. */
/** `grow` scales every shape (and its cap) and spreads them with it; the family circle (and so the stop pills) stays put. */
export function placeThemesInFamily(f: PlacedFamily, k = 330, grow = 1): { theme: FamilyTheme; dx: number; dy: number; size: number }[] {
  const n = f.themes.length
  const angles: Record<number, number[]> = { 1: [0], 2: [200, 20], 3: [-90, 30, 150], 4: [225, 315, 45, 135] }
  const angs = angles[n] ?? f.themes.map((_, i) => (360 / n) * i)
  const d = n === 1 ? 0 : f.r * (n >= 4 ? 0.46 : 0.4) * Math.sqrt(grow)
  return f.themes.map((theme, i) => {
    const a = (angs[i] * Math.PI) / 180
    const size = Math.round(grow * Math.min(k * Math.sqrt(theme.mentionShare), f.r * (n === 1 ? 1.4 : n >= 4 ? 0.95 : 1.15)))
    return { theme, dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d), size: Math.max(40, size) }
  })
}
