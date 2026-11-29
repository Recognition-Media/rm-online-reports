'use client'

import { useCallback, useState } from 'react'
import type { InfoPanel, NavLink } from './types'
import { InfoDropdown } from './InfoDropdown'

/** The report's nav buttons (About drop-down, Enter link). Used on the landing bar and floating over the report. */
export function NavButtons({ nav, className, panelId }: { nav: NavLink[]; className: string; panelId: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const openPanel: InfoPanel | undefined = nav.find((n) => n.label === open)?.panel

  return (
    <nav className={className}>
      {nav.map((n) => {
        const cls = 'map-btn map-btn-secondary'
        if (n.panel) {
          const isOpen = open === n.label
          return (
            <button
              key={n.label}
              type="button"
              className={cls}
              aria-expanded={isOpen}
              aria-controls={isOpen ? panelId : undefined}
              onClick={() => setOpen(isOpen ? null : n.label)}
            >
              {n.label}
            </button>
          )
        }
        return (
          <a
            key={n.label}
            href={n.href}
            className={cls}
            {...(n.href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {n.label}
          </a>
        )
      })}
      {openPanel && <InfoDropdown id={panelId} panel={openPanel} onClose={close} />}
    </nav>
  )
}
