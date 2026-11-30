'use client'

import { useEffect, useState } from 'react'

/** Black instruction pill at the bottom of the screen while the map is in view; gone after the first click. */
export function FieldPill({ text, done }: { text: string; done: boolean }) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const map = document.getElementById('map')
    if (!map) return
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] })
    io.observe(map)
    return () => io.disconnect()
  }, [])

  if (done) return null
  return (
    <p className={`map-field-pill${inView ? ' is-shown' : ''}`} aria-hidden={!inView}>
      {text}
    </p>
  )
}
