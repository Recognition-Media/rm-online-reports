'use client'

// Section 3, "Making The Call, Craft by Craft": the usage chart with nine
// media-type toggles (See All by default) and the drawer for one media type.
// Desktop: the chart stays on the left and the drawer opens on the right.
// Phones: the drawer slides up over the bottom 70% of the screen, so the top
// of the chart stays in view. Closing it returns to See All.

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CRAFT, MEDIA } from './content'
import { survey } from './surveyData'
import { percents } from './surveyTypes'
import { FrequencyLines, ScaleLegend, StageBars, type Series } from './Charts'
import { Answer } from './Quotes'
import { SectionStart } from './SectionStart'

function useIsDesktop() {
  const [desktop, setDesktop] = useState(true)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return desktop
}

export function CraftSection() {
  const [selected, setSelected] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const drawerBodyRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const desktop = useIsDesktop()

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

  // A newly picked media type always opens at the top of the drawer. On phones
  // the drawer covers the bottom 70%, so bring the chart up to the top 30%.
  useEffect(() => {
    drawerBodyRef.current?.scrollTo({ top: 0 })
    if (selected && !desktop) chartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selected, desktop])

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

  const slide = desktop
    ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }

  return (
    <section id="craft" ref={sectionRef} className="comm-section relative bg-[#161616] px-5 md:px-14">
      <div className={`transition-[padding] duration-300 ${selected ? 'md:pr-[min(46vw,640px)]' : ''}`}>
        <div className="mx-auto max-w-6xl">
          <SectionStart n="03" />
          <h2 className="comm-display m-0 max-w-4xl text-[clamp(30px,5vw,72px)] uppercase leading-[0.95] text-white">{CRAFT.heading}</h2>
          <div className="mt-6 flex max-w-3xl items-start gap-3 rounded-xl border border-[#E2FF23]/40 bg-[#E2FF23]/[0.08] px-4 py-3">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-[#E2FF23]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
            <p className="m-0 text-[15px] leading-snug text-white md:text-[16px]">{CRAFT.instruction}</p>
          </div>

          <div className="mt-8 md:sticky md:top-6">
            <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap" role="group" aria-label="Media type">
              {MEDIA.map((m) => {
                const on = selected === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(on ? null : m.id)}
                    style={{ '--mc': m.color, ...(on ? { background: m.color } : {}) } as CSSProperties}
                    className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-left md:rounded-full text-[12px] font-medium leading-tight transition-colors md:px-5 md:py-2.5 md:text-[14px] ${on ? 'border-transparent text-black' : 'border-white/35 bg-white/[0.07] text-white hover:border-[var(--mc)] hover:bg-white/[0.12]'}`}
                  >
                    {!on && <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: m.color }} />}
                    {m.name}
                  </button>
                )
              })}
              <button
                type="button"
                aria-pressed={!selected}
                onClick={() => setSelected(null)}
                className={`rounded-2xl border px-3 py-2 text-[12px] md:rounded-full font-medium transition-colors md:px-5 md:py-2.5 md:text-[14px] ${!selected ? 'border-white bg-white text-black' : 'border-white/35 bg-white/[0.07] text-white hover:border-white hover:bg-white/[0.12]'}`}
              >
                {CRAFT.seeAll}
              </button>
            </div>

            <div ref={chartRef} className="mt-6 scroll-mt-3 rounded-2xl border border-white/10 bg-black/40 p-4 md:p-6">
              <p className="comm-display m-0 text-[15px] leading-snug text-white md:text-[19px]">{CRAFT.chartQuestion}</p>
              <div className="mt-4">
                <FrequencyLines series={series} labels={survey.frequencyLabels} visible={visible} yLabel={CRAFT.yAxis} onSelect={setSelected} />
              </div>
            </div>

            <div className="mt-6 flex justify-center" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-7 w-7 animate-bounce text-[#E2FF23]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {media && block && (
          <motion.aside
            key="drawer"
            {...slide}
            transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
            aria-label={`${media.name} details`}
            className="fixed inset-x-0 bottom-0 z-50 flex h-[70svh] flex-col rounded-t-3xl border-t border-white/15 bg-[#141414] shadow-[0_-20px_60px_rgba(0,0,0,0.6)] md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[min(46vw,640px)] md:rounded-none md:border-l md:border-t-0"
          >
            {/* Title and X stay put; only the part below scrolls. */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-6 py-4 md:px-10 md:py-5">
              <h3 className="comm-display m-0 flex items-center gap-3 text-[18px] uppercase text-white md:text-[26px]">
                <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: media.color }} />
                {media.name}
              </h3>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:border-white">
                <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8"><path d="M1 1l12 12M13 1L1 13" /></svg>
              </button>
            </div>

            <div ref={drawerBodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-28 pt-6 md:px-10">
              <p className="comm-display m-0 text-[17px] leading-snug text-white md:text-[18px]">{media.stageQuestion}</p>
              <div className="mt-4"><ScaleLegend labels={survey.scaleLabels} /></div>
              <div className="mt-6"><StageBars key={media.id} stages={block.stages} labels={survey.scaleLabels} instant /></div>

              <div className="mt-12 flex flex-col gap-16 border-t border-white/10 pt-10">
                <Answer block={media.never} />
                <Answer block={media.glad} />
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  )
}
