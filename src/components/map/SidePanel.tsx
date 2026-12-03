'use client'

import type { CSSProperties, ReactNode } from 'react'

export function SidePanel({
  onClose,
  closeLabel,
  children,
  className,
  style,
}: {
  onClose: () => void
  closeLabel: string
  children: ReactNode
  /** Extra classes / CSS vars on the drawer itself (e.g. a full-color background). */
  className?: string
  style?: CSSProperties
}) {
  return (
    <aside className={`map-panel${className ? ` ${className}` : ''}`} role="dialog" aria-modal="false" style={style}>
      <button type="button" className="map-panel-close" onClick={onClose}>
        {closeLabel}
      </button>
      {children}
    </aside>
  )
}
