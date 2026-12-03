import { useSyncExternalStore } from 'react'

const QUERY = '(hover: none) and (pointer: coarse)'

/** True on touch screens (phones, tablets), so copy can say "Tap" instead of "Click". False when rendered on the server. */
export function useTouch(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(QUERY)
      m.addEventListener('change', onChange)
      return () => m.removeEventListener('change', onChange)
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
