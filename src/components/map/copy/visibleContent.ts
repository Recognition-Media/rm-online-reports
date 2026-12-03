import type { MapContent } from '../types'

/** What readers see in this build: parts marked local-only (e.g. W31's Takeaways, 2026-12-03) show in local dev and are left out of live builds. */
export function visibleContent(content: MapContent, isLocalDev: boolean): MapContent {
  if (!content.takeawaysLocalOnly || isLocalDev) return content
  return { ...content, takeaways: undefined }
}
