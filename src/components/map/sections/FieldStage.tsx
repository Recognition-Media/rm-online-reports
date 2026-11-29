'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

const W = 1440
const H = 900
/** The field may grow past its 1440px design size on wide screens so the shapes read well. */
const MAX_SCALE = 1.2

export function FieldStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setScale(Math.min(MAX_SCALE, el.clientWidth / W))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="map-field-stage" style={{ height: H * scale }}>
      <div className="map-field-canvas" style={{ transform: `translateX(-50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}
