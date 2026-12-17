'use client'

// Section 3, "Making The Call, Craft by Craft": the usage chart with nine
// media-type toggles (See All by default) and the drawer for one media type.
// Desktop: the chart stays on the left and the drawer opens on the right.
// Phones: the drawer covers the screen. Closing it returns to See All.

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CRAFT, MEDIA } from './content'
import { survey } from './surveyData'
import { percents } from './surveyTypes'
import { FrequencyLines, ScaleLegend, StageBars, type Series } from './Charts'
import { Answer } from './Quotes'

export function CraftSection() {
  const [selected, setSelected] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)

  const series: Series[] = useMemo(
    () =>
      MEDIA.map((m) => {
        const block = survey.media.find((b) => b.id === m.id)!
        return { id: m.id, name: m.name, color: m.color, values: percents(block.frequency) }
      }),
    [],
  )
  const visible = useMemo(() => new Set(selected ? [selected] : MEDIA.map((m) => m.id)), [selected])
  const media = MEDIA.find((m) => m.id === selected)
  const block = survey.media.find((b) => b.id === selected)

  // Close the drawer on Escape, and when the reader scrolls out of this section.
  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null)
    document.addEventListener('keydown', onKey)
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && setSelected(null), { threshold: 0 })
    if (sectionRef.current) io.observe(sectionRef.current)
    return () => {
      document.removeEventListener('keydown', onKey)
      io.disconnect()
    }
  }, [selected])

  return (
    <section id="craft" ref={sectionRef} className="relative bg-[#0c0c0c] px-6 py-24 md:px-14 md:py-32">
      <div className={`transition-[padding] duration-300 ${selected ? 'md:pr-[min(46vw,640px)]' : ''}`}>
        <div className="mx-auto max-w-6xl">
          <p className="comm-display mb-4 text-[13px] uppercase tracking-[0.2em] text-[#E2FF23]">03</p>
          <h2 className="comm-display m-0 max-w-4xl text-[clamp(34px,5vw,72px)] uppercase leading-[0.95] text-white">{CRAFT.heading}</h2>

          <div className="mt-12 md:sticky md:top-6">
            <p className="comm-display m-0 max-w-3xl text-[clamp(18px,2vw,26px)] leading-snug text-white">{CRAFT.chartQuestion}</p>
            <div className="mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-[#E2FF23]/40 bg-[#E2FF23]/[0.08] px-4 py-3">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 animate-bounce text-[#E2FF23]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
              <p className="m-0 text-[16px] leading-snug text-white">{CRAFT.instruction}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Media type">
              {MEDIA.map((m) => {
                const on = selected === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(on ? null : m.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-medium transition-colors ${on ? 'border-transparent text-black' : 'border-white/35 bg-white/[0.07] text-white hover:border-[#E2FF23] hover:bg-white/[0.12]'}`}
                    style={on ? { background: m.color } : undefined}
                  >
                    {!on && <span className="h-3 w-3 rounded-full" style={{ background: m.color }} />}
                    {m.name}
                  </button>
                )
              })}
              <button
                type="button"
                aria-pressed={!selected}
                onClick={() => setSelected(null)}
                className={`rounded-full border px-5 py-2.5 text-[14px] font-medium transition-colors ${!selected ? 'border-white bg-white text-black' : 'border-white/35 bg-white/[0.07] text-white hover:border-[#E2FF23] hover:bg-white/[0.12]'}`}
              >
                {CRAFT.seeAll}
              </button>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
              <p className="mb-2 text-[12px] text-white/55">{CRAFT.yAxis}</p>
              <FrequencyLines series={series} labels={survey.frequencyLabels} visible={visible} yLabel={CRAFT.yAxis} />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {media && block && (
          <motion.aside
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
            aria-label={`${media.name} details`}
            className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#141414] px-6 pb-28 pt-6 md:inset-y-0 md:left-auto md:right-0 md:w-[min(46vw,640px)] md:border-l md:border-white/10 md:px-10"
          >
            <div className="sticky top-0 -mx-6 mb-6 flex items-center justify-between bg-[#141414]/95 px-6 py-3 backdrop-blur md:-mx-10 md:px-10">
              <h3 className="comm-display m-0 flex items-center gap-3 text-[22px] uppercase text-white md:text-[28px]">
                <span className="h-4 w-4 rounded-full" style={{ background: media.color }} />
                {media.name}
              </h3>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:border-white">
                <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8"><path d="M1 1l12 12M13 1L1 13" /></svg>
              </button>
            </div>

            <p className="text-[13px] text-white/55">{block.respondents} Jurors work in {media.name.toLowerCase()}</p>
            <p className="comm-display mt-3 text-[18px] leading-snug text-white">{media.stageQuestion}</p>
            <div className="mt-4"><ScaleLegend labels={survey.scaleLabels} /></div>
            <div className="mt-6"><StageBars stages={block.stages} labels={survey.scaleLabels} /></div>

            <div className="mt-12 space-y-10 border-t border-white/10 pt-10">
              <Answer block={media.never} />
              <Answer block={media.glad} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  )
}
