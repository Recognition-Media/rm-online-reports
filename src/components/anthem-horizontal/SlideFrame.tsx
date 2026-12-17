'use client'

import { assetPath } from '@/lib/assetPath'

// Cause stickers along the right edge, placed as in the designer's stickers mockup (percent of the slide).
const STICKERS = [
  { src: 'cause-health.svg', left: 73.3, top: 4.2, width: 10, rotate: -16 },
  { src: 'cause-humanitarian.svg', left: 87.4, top: 16.9, width: 10.8, rotate: 16 },
  { src: 'cause-human-rights.svg', left: 83.6, top: 57, width: 9.6, rotate: 0 }, // a little lower than the mockup, clear of the next-slide arrow
  { src: 'cause-sustainability.svg', left: 87, top: 80, width: 11.5, rotate: 0 },
]

/** Designer's slide background (2026-12-16 mockups): Anthem yellow with a big dark rounded shape, the sticker
 *  logo top-left, and the slide's content inside the dark space. `art` adds the trophy outline bottom-right or
 *  the cause stickers down the right edge. On phones it becomes a dark rounded card (anthem.css).
 *  The shape is traced from the 1920×1080 mockup and stretches with the window; content colours switch to the
 *  dark theme through the --ah-* variables set on .ah-frame (anthem.css). */
export function SlideFrame({ art = 'plain', children }: { art?: 'plain' | 'trophy' | 'stickers'; children: React.ReactNode }) {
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
      {art === 'stickers' &&
        STICKERS.map((st) => (
          // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
          <img
            key={st.src}
            className="ah-frame-sticker"
            src={assetPath(`/anthem-horizontal/${st.src}`)}
            alt=""
            aria-hidden="true"
            style={{ left: `${st.left}%`, top: `${st.top}%`, width: `${st.width}%`, transform: `rotate(${st.rotate}deg)` }}
          />
        ))}
      <div className="ah-frame-content">{children}</div>
    </div>
  )
}
