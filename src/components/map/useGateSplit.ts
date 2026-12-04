'use client'

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import type { Report } from '@/sanity/types'
import {
  FORM_SHOWN_EVENT,
  formShownProps,
  recordSplitEvent,
  resolveSplit,
  splitKey,
  type SplitResult,
  type SplitStore,
} from './gateSplit'

declare global {
  interface Window {
    /** Read by the Segment middleware (src/lib/segmentMiddleware.ts) to tag every event with `gate_variant`. */
    __rmGateVariant?: string
  }
}

// Public values (the A/B Tests app's project URL and anon key ship in that app's bundle too). Unset = nothing is counted.
const rpc = {
  url: process.env.NEXT_PUBLIC_AB_SUPABASE_URL,
  anonKey: process.env.NEXT_PUBLIC_AB_SUPABASE_ANON_KEY,
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

const browserStore: SplitStore = {
  readCookie: (name) =>
    safe(() => document.cookie.split('; ').find((row) => row.startsWith(`${name}=`))?.split('=')[1] ?? null, null),
  writeCookie: (name, value, days) =>
    safe(() => {
      const expires = new Date(Date.now() + days * 864e5).toUTCString()
      const secure = window.location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax${secure}`
    }, undefined),
  readLocal: (key) => safe(() => window.localStorage.getItem(key), null),
  writeLocal: (key, value) => safe(() => window.localStorage.setItem(key, value), undefined),
}

function uuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Older browsers / non-https: RFC 4122 v4 from getRandomValues.
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

// One assignment per report per page load: useSyncExternalStore needs the same object back on every read.
const resolved = new Map<string, SplitResult>()

function resolveOnce(slug: string): SplitResult {
  if (!resolved.has(slug)) {
    const result = safe<SplitResult>(
      () =>
        resolveSplit({
          slug,
          search: window.location.search,
          hasPriorAccess: Boolean(browserStore.readCookie(`report-access-${slug}`)),
          isBot: navigator.webdriver === true,
          allowOverride: process.env.NODE_ENV !== 'production',
          store: browserStore,
          random: Math.random,
          uuid,
        }),
      null,
    )
    resolved.set(slug, result)
    if (result) window.__rmGateVariant = result.variant
  }
  return resolved.get(slug) ?? null
}

const subscribe = () => () => {}

/**
 * Sign-up style "Split test (50/50)": this visitor's variant ("upfront" / "teaser"), or null when the report isn't
 * running the test or the visitor isn't in it. Also counts the visit, the first time the form shows, and a sign-up.
 */
export function useGateSplit(report: Report) {
  const slug = report.slug.current
  const enabled = report.signupGateStyle === 'split' && report.signupGateEnabled !== false

  const split = useSyncExternalStore(
    subscribe,
    () => (enabled ? resolveOnce(slug) : null),
    // Server render (static export): unknown until the browser takes over.
    () => null,
  )

  // Every visit is sent; the database keeps one per visitor.
  useEffect(() => {
    if (split?.record) void recordSplitEvent(rpc, slug, split, 'visit')
  }, [split, slug])

  const shownThisLoad = useRef(false)
  const formShown = useCallback(() => {
    if (!split?.record || shownThisLoad.current) return
    shownThisLoad.current = true
    void recordSplitEvent(rpc, slug, split, 'form_shown')
    // Segment: once per visitor per report (the flag lives next to the assignment).
    const flag = `${splitKey(slug)}-shown`
    if (browserStore.readLocal(flag)) return
    browserStore.writeLocal(flag, '1')
    safe(() => window.analytics?.track(FORM_SHOWN_EVENT, formShownProps(split.variant)), undefined)
  }, [split, slug])

  const signedUp = useCallback(() => {
    if (split?.record) void recordSplitEvent(rpc, slug, split, 'signup')
  }, [split, slug])

  return { variant: split?.variant ?? null, formShown, signedUp }
}
