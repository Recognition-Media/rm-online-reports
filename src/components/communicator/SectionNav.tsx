'use client'

// Bottom-centre section button: "01 / 07 · Human or Tech". Opens a menu
// upward listing every section (current one highlighted); picking one scrolls
// there. Closes on the button, the X, Escape, or a click outside.
// Phones show only "01 / 07 ▲".

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SECTIONS } from './content'

const pad = (n: number) => String(n).padStart(2, '0')

export function SectionNav({ active }: { active: boolean }) {
  const [current, setCurrent] = useState(0)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Current section = the last one whose top has passed 40% of the window.
  useEffect(() => {
    if (!active) return
    function update() {
      const line = window.innerHeight * 0.4
      let idx = 0
      SECTIONS.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) idx = i
      })
      setCurrent(idx)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [active])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!active) return null

  function go(id: string) {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const total = pad(SECTIONS.length)

  return (
    <div ref={ref} className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            aria-label="Report sections"
            className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(88vw,360px)] -translate-x-1/2 rounded-2xl border border-white/15 bg-black/90 p-2 shadow-2xl backdrop-blur"
          >
            <div className="flex items-center justify-between px-3 pb-1 pt-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/50">Sections</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
                <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8"><path d="M1 1l12 12M13 1L1 13" /></svg>
              </button>
            </div>
            <ol className="m-0 list-none p-0">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    aria-current={i === current ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors ${i === current ? 'comm-gradient text-black' : 'text-white hover:bg-white/10'}`}
                  >
                    <span className="comm-display w-7 text-[12px] opacity-70">{pad(i + 1)}</span>
                    <span className={i === current ? 'font-semibold' : ''}>{s.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </motion.nav>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Section ${current + 1} of ${SECTIONS.length}: ${SECTIONS[current].label}. Open section menu`}
        className="comm-display flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-black/85 px-5 py-3 text-[13px] text-white shadow-xl backdrop-blur transition-colors hover:border-[#E2FF23]"
      >
        <span className="text-[#E2FF23]">{pad(current + 1)}</span>
        <span className="text-white/50">/ {total}</span>
        <span className="hidden text-white/80 md:inline">· {SECTIONS[current].label}</span>
        <span aria-hidden className={`text-[10px] transition-transform ${open ? 'rotate-180' : ''}`}>▲</span>
      </button>
    </div>
  )
}
