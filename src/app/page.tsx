'use client'

import { useEffect } from 'react'
import { routeForHost } from '@/lib/hostRouting'

export default function HomePage() {
  useEffect(() => {
    const target = routeForHost(window.location.hostname)
    window.location.replace(target)
  }, [])

  // Brief flash before the JS redirect fires.
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#21261A]">
      <p className="text-sm tracking-[0.2em] uppercase text-[#E3DDCA]/50">Loading…</p>
    </main>
  )
}
