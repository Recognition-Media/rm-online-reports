import type { MapContent } from '../types'

/** What readers see: Takeaways marked local-only show only in local dev; marked desktop-only, never on phones. */
export function visibleContent(content: MapContent, isLocalDev: boolean, isPhone = false): MapContent {
  const hide = (content.takeawaysLocalOnly && !isLocalDev) || (content.takeawaysDesktopOnly && isPhone)
  return hide ? { ...content, takeaways: undefined } : content
}
