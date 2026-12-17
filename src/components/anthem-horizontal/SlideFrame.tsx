'use client'

import { createContext, useContext } from 'react'
import { motion } from 'framer-motion'
import { assetPath } from '@/lib/assetPath'

/** Desktop background. 'morph' (tried 2026-12-16; text moving over a still shape felt odd): one shape stays on screen while the slides glide
 *  inside it, and it gently reshapes per slide, so no yellow gap sweeps through between slides. Alternatives kept
 *  for comparison via ?bg=: 'slides' = each slide draws its own shape; 'pinned' = still shape, no reshaping;
 *  'ribbon' = one continuous dark band whose wavy edges meet from slide to slide. */
export type BgMode = 'slides' | 'pinned' | 'morph' | 'ribbon' | 'linked'
export const BgModeContext = createContext<BgMode>('linked')

const SHAPE = 'M299 0 L1489 0 L1805 760 C1840 845 1850 960 1806 1080 L122 1080 L0 786 L0 160 C30 120 70 96 108 80 Z'

// Linked (default, 2026-12-17): the designer's shape, with its right side reaching the screen edge at the same
// height its left side starts (y 160–786), so each slide's shape joins the next one's. The shapes travel with the
// text like the Webby report; between slides only a small yellow notch shows at the top and bottom of the seam.
const LINKED = 'M299 0 L1489 0 L1920 160 L1920 786 C1880 880 1850 980 1806 1080 L122 1080 L0 786 L0 160 C30 120 70 96 108 80 Z'

// Morph variants: same commands as SHAPE so the outline can animate from one to the next.
const MORPHS = [
  SHAPE,
  'M240 0 L1540 0 L1840 690 C1878 800 1880 960 1836 1080 L80 1080 L0 840 L0 140 C40 90 120 40 200 0 Z',
  'M60 0 L1600 0 L1870 720 C1900 820 1900 980 1860 1080 L150 1080 L30 860 L0 260 C0 180 20 80 60 0 Z',
  'M360 0 L1450 0 L1770 800 C1815 890 1830 1000 1790 1080 L160 1080 L0 740 L0 130 C40 80 110 40 200 0 Z',
]

// Ribbon: every slide's band meets the next at the same height with flat edges, so the band reads as one.
const RIBBON_WAVES: [number, number][] = [[20, 1060], [95, 990], [0, 1040], [80, 1075], [35, 1000]]
function ribbonPath(i: number) {
  const [t, b] = RIBBON_WAVES[i % RIBBON_WAVES.length]
  return `M0 60 C320 60 560 ${t} 960 ${t} C1360 ${t} 1600 60 1920 60 L1920 1030 C1600 1030 1360 ${b} 960 ${b} C560 ${b} 320 1030 0 1030 Z`
}

/** The still (or morphing) shape behind the slide track, for 'pinned' and 'morph'. */
export function PinnedShape({ mode, slide }: { mode: BgMode; slide: number }) {
  if (mode !== 'pinned' && mode !== 'morph') return null
  const d = mode === 'morph' ? MORPHS[slide % MORPHS.length] : SHAPE
  return (
    <>
      <svg className="ah-pinned-shape" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <motion.path initial={false} animate={{ d }} transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }} />
      </svg>
      {/* The logo stays with the shape rather than sliding with each slide */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
      <img className="ah-frame-logo ah-pinned-logo" src={assetPath('/anthem-horizontal/sticker-yellow.svg')} alt="" aria-hidden="true" />
    </>
  )
}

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
export function SlideFrame({ art = 'plain', index = 0, children }: { art?: 'plain' | 'trophy' | 'stickers'; index?: number; children: React.ReactNode }) {
  const mode = useContext(BgModeContext)
  return (
    <div className={`ah-frame ah-frame--${art} ah-bg--${mode}`}>
      {(mode === 'slides' || mode === 'ribbon' || mode === 'linked') && (
        <svg className="ah-frame-shape" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
          <path d={mode === 'ribbon' ? ribbonPath(index) : mode === 'linked' ? LINKED : SHAPE} />
        </svg>
      )}
      {(mode === 'slides' || mode === 'ribbon' || mode === 'linked') && (
        // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
        <img className="ah-frame-logo" src={assetPath('/anthem-horizontal/sticker-yellow.svg')} alt="" aria-hidden="true" />
      )}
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
