'use client'

import { useEffect, useState } from 'react'

/** Black instruction pill at the bottom of the screen while the map is in view; gone once the reader opens a shape or a section. */
export function FieldPill({ text }: { text: string }) {
  const [inView, setInView] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const map = document.getElementById('map')
    if (!map) return
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] })
    io.observe(map)
    // Any button in the map (a shape, a numbered pill, the tour bar) counts as "got it".
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('#map button')) setDone(true)
    }
    document.addEventListener('click', onClick)
    return () => {
      io.disconnect()
      document.removeEventListener('click', onClick)
    }
  }, [])

  if (done) return null
  return (
    <p className={`map-field-pill${inView ? ' is-shown' : ''}`} aria-hidden={!inView}>
      {text}
    </p>
  )
}
