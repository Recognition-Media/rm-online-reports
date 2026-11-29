'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Drawer. Focus moves to its Back button when it opens or shows a new item (`label` changes). */
export function SidePanel({ onClose, closeLabel, label, children }: { onClose: () => void; closeLabel: string; label: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
  }, [label])
  return (
    <aside className="map-panel" role="dialog" aria-modal="false" aria-label={label}>
      <button type="button" className="map-panel-close" onClick={onClose} ref={closeRef}>
        {closeLabel}
      </button>
      {children}
    </aside>
  )
}
