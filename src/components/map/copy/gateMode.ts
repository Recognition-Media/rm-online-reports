import type { MapContent } from '../types'

export type GateStyle = 'upfront' | 'teaser' | 'split'

/**
 * How the sign-up form works on an Interactive Map report (Studio → Signup Form → Sign-up style, 2026-12-03):
 * "upfront" = sign up before reading (the report isn't on the page until then); "teaser" = the opening is free and the form
 * pops up as `freeUntil` begins (the code's choice, else the first section). No CMS choice → the report's code default.
 * "split" = a 50/50 test of the two: each visitor gets `variant` ("upfront" or "teaser", see ../gateSplit.ts); a visitor
 * not in the test (no variant) gets the report's code default.
 * (Show Signup Form off, or ?access=direct, skips the form entirely; that's handled by useReportAccess.)
 */
export function gateMode(
  style: GateStyle | null | undefined,
  content: MapContent,
  variant?: 'upfront' | 'teaser' | null,
): { teaser: boolean; freeUntil: string | undefined } {
  const effective = style === 'split' ? (variant ?? null) : style
  const codeDefault = content.gate.freeUntil
  const teaser = effective ? effective === 'teaser' : Boolean(codeDefault)
  return { teaser, freeUntil: teaser ? (codeDefault ?? content.sections?.[0]?.id) : undefined }
}
