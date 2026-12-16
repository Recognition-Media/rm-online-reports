'use client'

import { assetPath } from '@/lib/assetPath'

/** Designer's slide background (2026-12-16 mockups): Anthem yellow with a big dark rounded shape, the sticker
 *  logo top-left, and the slide's content inside the dark space. `art` adds the trophy outline bottom-right.
 *  The shape is traced from the 1920×1080 mockup and stretches with the window; content colours switch to the
 *  dark theme through the --ah-* variables set on .ah-frame (anthem.css). */
export function SlideFrame({ art = 'plain', children }: { art?: 'plain' | 'trophy'; children: React.ReactNode }) {
  return (
    <div className={`ah-frame ah-frame--${art}`}>
      <svg className="ah-frame-shape" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <path d="M299 0 L1489 0 L1805 760 C1840 845 1850 960 1806 1080 L122 1080 L0 786 L0 160 C30 120 70 96 108 80 Z" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
      <img className="ah-frame-logo" src={assetPath('/anthem-horizontal/sticker-yellow.svg')} alt="" aria-hidden="true" />
      {art === 'trophy' && (
        // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
        <img className="ah-frame-trophy" src={assetPath('/anthem-horizontal/trophy-outline.webp')} alt="" aria-hidden="true" />
      )}
      <div className="ah-frame-content">{children}</div>
    </div>
  )
}
