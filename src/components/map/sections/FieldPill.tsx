'use client'

import { useEffect, useState } from 'react'
import { tapWords } from '../copy/rich'
import { useTouch } from './useTouch'

/** How long the pill stays up once the map is in view. */
const SHOW_MS = 6000

/** Black instruction pill at the bottom of the screen while the map is in view. Fades away after a few seconds, or as soon as the reader opens a shape or a section. */
export function FieldPill({ text }: { text: string }) {
  const touch = useTouch()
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

  // Once it has been on screen for SHOW_MS, retire it (the timer pauses while the map is out of view).
  useEffect(() => {
    if (!inView || done) return
    const t = window.setTimeout(() => setDone(true), SHOW_MS)
    return () => window.clearTimeout(t)
  }, [inView, done])

  return (
    <p className={`map-field-pill${inView && !done ? ' is-shown' : ''}`} aria-hidden={!inView || done}>
      {touch ? tapWords(text) : text}
    </p>
  )
}
