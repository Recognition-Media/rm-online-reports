import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 700px)'

/** True on phone-width screens (the same 700px breakpoint as the phone CSS). False when rendered on the server. */
export function usePhone(): boolean {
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
