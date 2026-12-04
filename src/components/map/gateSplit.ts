/**
 * Sign-up form split test (Studio → Signup Form → Sign-up style "Split test (50/50)", 2026-12-03).
 *
 * Each visitor's first eligible visit picks "upfront" or "teaser" at random, 50/50, and the pick is kept in a
 * first-party cookie and localStorage for ~90 days (keyed by report slug), so return visits get the same form.
 * Visitors who are not in the test (?access=direct, already signed up before, bots) are never assigned or counted.
 *
 * Pure logic only: the browser bits (cookies, storage, fetch) are passed in, so it runs under `node --test`.
 */

export type GateVariant = 'upfront' | 'teaser'
export type SplitEvent = 'visit' | 'form_shown' | 'signup'

export const SPLIT_VARIANTS: readonly GateVariant[] = ['upfront', 'teaser']
export const SPLIT_DAYS = 90

/** Where one visitor's assignment is stored (cookie name and localStorage key). */
export const splitKey = (slug: string) => `gate-split-${slug}`
/** The results test in Supabase: `<slug>-gate`, e.g. `by-popular-demand-gate`. */
export const splitTestKey = (slug: string) => `${slug}-gate`

export type SplitAssignment = { variant: GateVariant; visitorId: string }

export const isVariant = (v: unknown): v is GateVariant => v === 'upfront' || v === 'teaser'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Stored as `<variant>.<visitor uuid>` (cookie-safe, no encoding needed). Anything else reads as "not assigned". */
export function encodeAssignment(a: SplitAssignment): string {
  return `${a.variant}.${a.visitorId}`
}
export function decodeAssignment(raw: string | null | undefined): SplitAssignment | null {
  if (!raw) return null
  const [variant, visitorId] = raw.split('.')
  return isVariant(variant) && UUID.test(visitorId ?? '') ? { variant, visitorId } : null
}

/** The two stores, each wrapped so a blocked cookie or storage never throws. */
export type SplitStore = {
  readCookie: (name: string) => string | null
  writeCookie: (name: string, value: string, days: number) => void
  readLocal: (key: string) => string | null
  writeLocal: (key: string, value: string) => void
}

export type SplitEnv = {
  slug: string
  /** The page's query string. */
  search: string
  /** The report's access cookie from an earlier sign-up is present. */
  hasPriorAccess: boolean
  /** navigator.webdriver: headless browsers and automation. */
  isBot: boolean
  /** Dev builds only: honour ?gate_variant=upfront|teaser to force a variant (for screenshots). */
  allowOverride: boolean
  store: SplitStore
  random: () => number
  uuid: () => string
}

export type SplitResult =
  /** In the test: show this variant's form; `record` = count it in the results. */
  | { variant: GateVariant; visitorId: string; isNew: boolean; record: true }
  /** Dev override: show this variant, count nothing, store nothing. */
  | { variant: GateVariant; visitorId: null; isNew: false; record: false }
  /** Not in the test. */
  | null

/** 50/50: random() is uniform on [0, 1). */
export const pickVariant = (random: () => number): GateVariant => (random() < 0.5 ? 'upfront' : 'teaser')

export function resolveSplit(env: SplitEnv): SplitResult {
  const params = new URLSearchParams(env.search)

  if (env.allowOverride) {
    const forced = params.get('gate_variant')
    if (isVariant(forced)) return { variant: forced, visitorId: null, isNew: false, record: false }
  }

  // Never in the test: the direct-access link (press, partners, the emailed private link) and automation.
  if (params.get('access') === 'direct' || env.isBot) return null

  const key = splitKey(env.slug)
  const fromCookie = decodeAssignment(env.store.readCookie(key))
  const fromLocal = decodeAssignment(env.store.readLocal(key))
  const existing = fromCookie ?? fromLocal
  if (existing) {
    // Heal whichever store lost it (cleared cookies, or a browser that wipes localStorage).
    if (!fromCookie) env.store.writeCookie(key, encodeAssignment(existing), SPLIT_DAYS)
    if (!fromLocal) env.store.writeLocal(key, encodeAssignment(existing))
    return { ...existing, isNew: false, record: true }
  }

  // Signed up before the test began (or before this browser was assigned): never assigned, never counted.
  if (env.hasPriorAccess) return null

  const assignment: SplitAssignment = { variant: pickVariant(env.random), visitorId: env.uuid() }
  env.store.writeCookie(key, encodeAssignment(assignment), SPLIT_DAYS)
  env.store.writeLocal(key, encodeAssignment(assignment))
  return { ...assignment, isNew: true, record: true }
}

/** Body for the Supabase RPC `record_web_ab_event(p_test, p_visitor, p_variant, p_event)`. */
export function rpcBody(slug: string, a: SplitAssignment, event: SplitEvent) {
  return { p_test: splitTestKey(slug), p_visitor: a.visitorId, p_variant: a.variant, p_event: event }
}

/** Segment track for the first time the form appears for this visitor on this report. */
export const FORM_SHOWN_EVENT = 'Signup Form Shown'
export function formShownProps(variant: GateVariant) {
  return { gate_variant: variant }
}

export type RpcConfig = { url?: string; anonKey?: string; timeoutMs?: number }

/**
 * Fire-and-forget count. Never throws and never waits on the page: no config = no call; a slow or failing
 * Supabase is cut off after `timeoutMs` and ignored.
 */
export function recordSplitEvent(
  cfg: RpcConfig,
  slug: string,
  a: SplitAssignment,
  event: SplitEvent,
  doFetch: typeof fetch = (...args) => fetch(...args),
): Promise<void> {
  if (!cfg.url || !cfg.anonKey) return Promise.resolve()
  try {
    const ctrl = typeof AbortController === 'undefined' ? null : new AbortController()
    const timer = ctrl ? setTimeout(() => ctrl.abort(), cfg.timeoutMs ?? 4000) : null
    return doFetch(`${cfg.url.replace(/\/$/, '')}/rest/v1/rpc/record_web_ab_event`, {
      method: 'POST',
      // Same headers supabase-js sends with the public anon key.
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${cfg.anonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(rpcBody(slug, a, event)),
      signal: ctrl?.signal,
    })
      .then(() => undefined, () => undefined)
      .finally(() => {
        if (timer) clearTimeout(timer)
      })
  } catch {
    return Promise.resolve()
  }
}
