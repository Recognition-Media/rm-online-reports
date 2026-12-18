'use client'

import { useEffect, useState } from 'react'
import { assetPath } from '@/lib/assetPath'

// Desktop background = one continuous dark "ribbon" (chosen 2026-12-17). Every slide's band meets the next at the
// same height (y 60 / 1030) with flat edges there, so as the slides move the band reads as one with no yellow gap;
// between the seams the top and bottom edges swell gently, a little differently on each slide. The swells stay
// clear of the content area (top 9%, bottom 95.5%). Earlier options (per-slide shape, pinned, morphing, linked) were
// mocked up and set aside.
const RIBBON_WAVES: [number, number][] = [[20, 1066], [70, 1036], [0, 1052], [55, 1076], [30, 1040]]
function ribbonPath(i: number) {
  const [t, b] = RIBBON_WAVES[i % RIBBON_WAVES.length]
  return `M0 60 C320 60 560 ${t} 960 ${t} C1360 ${t} 1600 60 1920 60 L1920 1030 C1600 1030 1360 ${b} 960 ${b} C560 ${b} 320 1030 0 1030 Z`
}

// Cause stickers along the right edge, placed as in the designer's stickers mockup (percent of the slide).
const STICKERS = [
  { src: 'cause-health.svg', left: 73.3, top: 4.2, width: 10, rotate: -16 },
  { src: 'cause-humanitarian.svg', left: 87.4, top: 16.9, width: 10.8, rotate: 16 },
  { src: 'cause-human-rights.svg', left: 83.6, top: 57, width: 9.6, rotate: 0 }, // a little lower than the mockup, clear of the next-slide arrow
  { src: 'cause-sustainability.svg', left: 87, top: 80, width: 11.5, rotate: 0 },
]

// Advice slide (2026-12-18): stickers floating gently in the empty space around the tips, clear of the text.
const ADVICE_STICKERS = [
  { src: 'cause-health.svg', left: 64, top: 9, width: 7.5, rotate: -12, delay: 0 },
  { src: 'cause-education.svg', left: 78, top: 15, width: 9.5, rotate: 8, delay: 1.2 },
  { src: 'cause-sustainability.svg', left: 87.5, top: 70, width: 8, rotate: 10, delay: 0.6 },
  { src: 'cause-human-rights.svg', left: 4, top: 66, width: 7, rotate: -10, delay: 1.8 },
]

// Per-step stickers on a trend slide (designer mockups 2026-12-18, Trend 1): each set shows only while its step is up.
// Step kinds come from the trend's data-step-kind (title, data, quote-1, quote-2, quote-3, video, projects).
export type StepSticker = { src: string; left: number; top?: number; bottom?: number; width: number; rotate: number }
export type StepStickers = Partial<Record<string, StepSticker[]>>
// Projects step (2026-12-18, designer mockup): the trophy standing on the bottom-right edge with seven cause stickers
// clustered around it. `names` orders the seven causes so each trend's mix differs. Stickers that would touch card
// copy on a given screen size are hidden there (anthem.css).
const CLUSTER_SPOTS = [
  { left: 77.8, top: 80.5, width: 4.2, rotate: -10 },
  { left: 81.4, top: 72, width: 3.4, rotate: 0 },
  { left: 83.4, top: 75.7, width: 3.4, rotate: 6 },
  { left: 84.8, top: 63, width: 3.4, rotate: 0 },
  { left: 92.6, top: 58.6, width: 4.2, rotate: -8 },
  { left: 95.3, top: 73.5, width: 3.4, rotate: 8 },
  { left: 94.4, top: 80.5, width: 3.3, rotate: -10 },
]
const projectsCluster = (names: string[]): StepSticker[] => [
  { src: 'trophy-outline.webp', left: 87.3, bottom: 4.2, width: 7.1, rotate: 0 }, // base sits on the ribbon's yellow edge
  ...CLUSTER_SPOTS.map((p, i) => ({ ...p, src: `cause-${names[i]}.svg` })),
]
export const TREND1_STICKERS: StepStickers = {
  'quote-1': [
    { src: 'cause-technology.svg', left: 80.6, top: 13.5, width: 11.3, rotate: -8 },
    { src: 'cause-diversity.svg', left: 77.5, top: 42, width: 9.5, rotate: 0 },
    { src: 'cause-education.svg', left: 83.5, top: 69, width: 13, rotate: 8 },
  ],
  'quote-2': [
    { src: 'cause-health.svg', left: 78.4, top: 14.8, width: 12.5, rotate: 12 },
    { src: 'cause-sustainability.svg', left: 4.6, top: 64, width: 14, rotate: 0 },
  ],
  projects: projectsCluster(['education', 'diversity', 'technology', 'human-rights', 'sustainability', 'humanitarian', 'health']),
  video: [
    { src: 'cause-sustainability.svg', left: 71, top: -0.5, width: 6, rotate: -10 },
    { src: 'cause-human-rights.svg', left: 8.8, top: 58, width: 6.2, rotate: 0 },
    { src: 'cause-diversity.svg', left: 85.5, top: 25, width: 6, rotate: 0 },
  ],
}

// Trends 2–5: the same placements as Trend 1, with a different mix of stickers in each. The video step never repeats
// the video's own cause sticker (Trend 2 education, Trend 3 diversity, Trends 4–5 health).
const L = {
  q1: [{ left: 80.6, top: 13.5, width: 11.3, rotate: -8 }, { left: 77.5, top: 42, width: 9.5, rotate: 0 }, { left: 83.5, top: 69, width: 13, rotate: 8 }],
  q2: [{ left: 78.4, top: 14.8, width: 12.5, rotate: 12 }, { left: 4.6, top: 64, width: 14, rotate: 0 }],
  q3: [{ left: 82, top: 14, width: 10, rotate: -10 }, { left: 84, top: 66, width: 11, rotate: 8 }],
  video: [{ left: 71, top: -0.5, width: 6, rotate: -10 }, { left: 8.8, top: 58, width: 6.2, rotate: 0 }, { left: 85.5, top: 25, width: 6, rotate: 0 }],
}
const place = (spots: Omit<StepSticker, 'src'>[], names: string[]): StepSticker[] => spots.map((p, i) => ({ ...p, src: `cause-${names[i]}.svg` }))
const mix = (q1: string[], q2: string[], q3: string[], video: string[], projects: string[]): StepStickers => ({
  'quote-1': place(L.q1, q1),
  'quote-2': place(L.q2, q2),
  'quote-3': place(L.q3, q3),
  video: place(L.video, video),
  projects: projectsCluster(projects),
})
export const TREND_STICKERS: StepStickers[] = [
  TREND1_STICKERS,
  mix(['health', 'human-rights', 'sustainability'], ['humanitarian', 'technology'], ['diversity', 'health'], ['health', 'sustainability', 'technology'], ['education', 'diversity', 'technology', 'human-rights', 'sustainability', 'humanitarian', 'health']),
  mix(['education', 'sustainability', 'humanitarian'], ['technology', 'health'], ['human-rights', 'education'], ['education', 'humanitarian', 'human-rights'], ['health', 'technology', 'diversity', 'sustainability', 'humanitarian', 'education', 'human-rights']),
  mix(['sustainability', 'education', 'technology'], ['diversity', 'humanitarian'], ['education', 'human-rights'], ['human-rights', 'education', 'diversity'], ['technology', 'human-rights', 'health', 'education', 'diversity', 'sustainability', 'humanitarian']),
  mix(['human-rights', 'humanitarian', 'diversity'], ['education', 'technology'], ['sustainability', 'diversity'], ['technology', 'diversity', 'humanitarian'], ['human-rights', 'sustainability', 'education', 'health', 'technology', 'diversity', 'humanitarian']),
]

/** Slide background: Anthem yellow with the dark ribbon, the sticker logo top-left, and the slide's content inside
 *  the dark space (designer's NL backgrounds, 2026-12-16). `art` adds the trophy outline bottom-right or
 *  the cause stickers down the right edge. On phones it becomes a dark rounded card (anthem.css).
 *  `index` is the slide's position, which picks its swell. Content colours switch to the dark theme through the
 *  --ah-* variables set on .ah-frame (anthem.css). */
// Trend slides: during the video step, the trophy stands at the bottom right and cause stickers sit across the
// ribbon's top and bottom yellow edges (Jordana's mockup, 2026-12-17). The edge stickers are picked at random on each
// visit, never repeating the video's own cause sticker.
const ALL_CAUSES = ['diversity', 'education', 'health', 'human-rights', 'humanitarian', 'sustainability', 'technology']

export function SlideFrame({ art = 'plain', index = 0, navId, videoDeco = false, videoCause, bottomSticker = true, stepStickers, statPhoto, children }: {
  art?: 'plain' | 'trophy' | 'stickers' | 'advice' | 'judged' | 'letter' | 'thanks'
  index?: number
  navId?: string
  /** Trend slide: show the trophy and edge stickers while its video step is up. */
  videoDeco?: boolean
  /** The video's own cause sticker, left out of the random picks. */
  videoCause?: string
  /** False drops the sticker on the bottom edge (Trend 1). */
  bottomSticker?: boolean
  /** Hand-placed stickers per step; on the video step they replace the random edge stickers. */
  stepStickers?: StepStickers
  /** Photo beside a trend's stat ("What Moved the Needle"), placed on the slide itself so it can reach past the
   *  text area to the mockup's size; shown only on that step. */
  statPhoto?: string
  children: React.ReactNode
}) {
  // Random picks happen after the page loads, so the pre-rendered page and the browser agree.
  const [picks, setPicks] = useState<string[] | null>(null)
  useEffect(() => {
    if (!videoDeco) return
    const pool = ALL_CAUSES.filter((c) => c !== videoCause).sort(() => Math.random() - 0.5)
    setPicks(pool.slice(0, 2))
  }, [videoDeco, videoCause])
  return (
    <div id={navId} className={`ah-frame ah-frame--${art}`}>
      <svg className="ah-frame-shape" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
        <path d={ribbonPath(index)} />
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
      {videoDeco && (
        <div className="ah-frame-videodeco" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img className="ah-vd-trophy" src={assetPath('/anthem-horizontal/trophy-outline.webp')} alt="" />
          {picks && !stepStickers?.video && (
            // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
            <img className="ah-vd-top" src={assetPath(`/anthem-horizontal/cause-${picks[0]}.svg`)} alt="" />
          )}
          {picks && bottomSticker && !stepStickers?.video && (
            // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
            <img className="ah-vd-bottom" src={assetPath(`/anthem-horizontal/cause-${picks[1]}.svg`)} alt="" />
          )}
        </div>
      )}
      {statPhoto && (
        // eslint-disable-next-line @next/next/no-img-element -- sized by the Sanity CDN
        <img className="ah-frame-statphoto" src={statPhoto} alt="" aria-hidden="true" />
      )}
      {stepStickers &&
        Object.entries(stepStickers).map(([kind, list]) =>
          (list || []).map((st, idx) => (
            // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
            <img
              key={kind + st.src}
              className="ah-step-sticker"
              data-for={kind}
              data-idx={idx}
              src={assetPath(`/anthem-horizontal/${st.src}`)}
              alt=""
              aria-hidden="true"
              style={{ left: `${st.left}%`, ...(st.bottom !== undefined ? { bottom: `${st.bottom}%` } : { top: `${st.top}%` }), width: `${st.width}%`, transform: `rotate(${st.rotate}deg)` }}
            />
          )),
        )}
      {art === 'advice' &&
        ADVICE_STICKERS.map((st) => (
          // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
          <img
            key={st.src}
            className="ah-frame-sticker ah-float"
            src={assetPath(`/anthem-horizontal/${st.src}`)}
            alt=""
            aria-hidden="true"
            style={{ left: `${st.left}%`, top: `${st.top}%`, width: `${st.width}%`, ['--r' as string]: `${st.rotate}deg`, animationDelay: `${st.delay}s` }}
          />
        ))}
      {art === 'letter' && (
        // Opening letter (2026-12-18): the trophy in the empty space to the right of the letter, and stickers across
        // the ribbon's top and bottom edges, as on the video steps
        <div className="ah-letter-deco" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img className="ah-letter-trophy" src={assetPath('/anthem-horizontal/trophy-outline.webp')} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img className="ah-letter-top" src={assetPath('/anthem-horizontal/cause-health.svg')} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand art from /public */}
          <img className="ah-letter-bottom" src={assetPath('/anthem-horizontal/cause-sustainability.svg')} alt="" />
        </div>
      )}
      {art === 'thanks' && (
        // Closing page (designer mockup 2026-12-18): three tilted event photos down the right side
        <>
          {[1, 2, 3].map((n) => (
            // eslint-disable-next-line @next/next/no-img-element -- static photos from /public
            <img key={n} className={`ah-thanks-photo ah-thanks-photo--${n}`} src={assetPath(`/anthem-horizontal/thanks-${n}.webp`)} alt="" aria-hidden="true" />
          ))}
        </>
      )}
      {art === 'judged' && (
        // How It's Judged (designer mockup 2026-12-18): two tilted winner photos with rounded corners down the right side
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- static photos from /public */}
          <img className="ah-judged-photo ah-judged-photo--1" src={assetPath('/anthem-horizontal/judged-1.webp')} alt="" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- static photos from /public */}
          <img className="ah-judged-photo ah-judged-photo--2" src={assetPath('/anthem-horizontal/judged-2.webp')} alt="" aria-hidden="true" />
        </>
      )}
      <div className="ah-frame-content">{children}</div>
    </div>
  )
}
