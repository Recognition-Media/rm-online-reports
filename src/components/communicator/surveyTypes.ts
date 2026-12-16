// Shapes of the survey counts in surveyData.ts (generated) and the helpers
// every Human or Tech chart uses to turn counts into percentages.

export type Count = { label: string; count: number }

export type Stage = {
  label: string
  /** Fully human → Fully tool-assisted, in scaleLabels order. */
  counts: number[]
  /** "Not part of my work" answers; left out of the percentages. */
  notPartOfWork: number
}

export type MediaBlock = {
  id: string
  /** Jurors who said they work in this media type. */
  respondents: number
  /** Never → Always, in frequencyLabels order. */
  frequency: number[]
  stages: Stage[]
}

export type SurveyData = {
  respondents: number
  frequencyLabels: string[]
  scaleLabels: string[]
  who: { organization: Count[]; industries: Count[]; toolUse: Count[]; change: Count[] }
  media: MediaBlock[]
  ai: MediaBlock
  forward: {
    planning: Count[]
    confidence: Count[]
    expectedUse: Count[]
    hiring: Count[]
    skills: { label: string; first: number; second: number; third: number }[]
    agreeLabels: string[]
    statements: { label: string; counts: number[] }[]
  }
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/** Whole-number percentages of `counts` that always add up to 100 (largest remainder). */
export function percents(counts: number[]): number[] {
  const total = sum(counts)
  if (!total) return counts.map(() => 0)
  const raw = counts.map((c) => (c * 100) / total)
  const floor = raw.map(Math.floor)
  let left = 100 - sum(floor)
  const order = raw.map((r, i) => [r - floor[i], i] as const).sort((a, b) => b[0] - a[0])
  for (const [, i] of order) {
    if (left <= 0) break
    floor[i]++
    left--
  }
  return floor
}

/** Rounded share of `part` in `whole`, as a whole number. */
export const pct = (part: number, whole: number) => (whole ? Math.round((part * 100) / whole) : 0)
