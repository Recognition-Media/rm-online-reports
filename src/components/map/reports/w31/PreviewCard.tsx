'use client'

import type { CSSProperties } from 'react'
import type { Theme } from './themeMath'
import { previewOf } from './drawerNav'

/** A small taste of one theme's drawer, in the theme's color, so readers see what's inside a shape before clicking. */
export function PreviewCard({ theme, onOpen, className, style }: { theme: Theme; onOpen: () => void; className?: string; style?: CSSProperties }) {
  const p = previewOf(theme)
  return (
    <div
      className={`w31-peek${className ? ` ${className}` : ''}`}
      role="region"
      aria-label={`Preview: ${theme.name}`}
      style={{ ...style, ['--peek-bg' as string]: p.color, ['--peek-ink' as string]: p.ink }}
    >
      <p className="w31-peek-pill">{p.pill}</p>
      <p className="w31-peek-headline">{p.headline}</p>
      {p.quote && (
        <figure className="w31-peek-mem">
          <blockquote>“{p.quote}”</blockquote>
          <figcaption>{p.project}</figcaption>
        </figure>
      )}
      <div className="w31-peek-foot">
        <span className="w31-peek-count">{p.count}</span>
        <button type="button" className="w31-peek-open" onClick={onOpen}>
          {p.cta} →
        </button>
      </div>
    </div>
  )
}
