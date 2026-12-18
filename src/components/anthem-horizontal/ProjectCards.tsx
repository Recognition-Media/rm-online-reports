'use client'

import { useRef } from 'react'
import { motion } from 'framer-motion'
import type { FeaturedProject } from '@/sanity/types'
import { urlFor } from '@/sanity/image'
import { assetPath } from '@/lib/assetPath'

/**
 * Standout projects as image cards (2026-12-17, Telly Watchlist style): image with the award badge, title in Decoy,
 * organization and category. A card with a URL opens it in a new tab. Desktop: a row of 2–3; phones: a swipeable row.
 * All from the CMS (trend → Featured Projects).
 */
export function ProjectCards({ projects, label = 'Standout Projects', active = true }: {
  projects: FeaturedProject[]
  label?: string
  active?: boolean
}) {
  const rowRef = useRef<HTMLUListElement>(null)
  // Phones: the maroon arrow scrolls the row to the next card (swiping still works)
  const next = () => {
    const row = rowRef.current
    if (!row) return
    const card = row.children[0] as HTMLElement | undefined
    const step = card ? card.offsetWidth + 16 : row.clientWidth * 0.8
    const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4
    row.scrollTo({ left: atEnd ? 0 : row.scrollLeft + step, behavior: 'smooth' })
  }
  return (
    <div className="ah-projects">
      <p className="ah-projects-label">{label}{projects.length > 1 && (
          <button type="button" className="ah-swipe-next" onClick={next} aria-label="Next project">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        )}</p>
      <ul ref={rowRef} className={`ah-projects-row ah-projects-row--${projects.length}`}>
        {projects.map((p, i) => {
          const body = (
            <>
              <div className="ah-project-img">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element -- sized by the Sanity CDN
                  <img src={urlFor(p.image).width(900).height(600).fit('crop').auto('format').url()} alt="" loading="lazy" />
                )}
                {/* Award badge — the Anthem "A" triangle used in the winners gallery (2026-12-18) */}
                {p.award && (
                  // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
                  <img className="ah-project-badge" src={assetPath(`/anthem-horizontal/award-${p.award.toLowerCase()}.svg`)} alt={`${p.award} Winner`} />
                )}
                {p.url && (
                  // Same arrow and circle as the Thank You page links (2026-12-18)
                  <span className="ah-project-open" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
                  </span>
                )}
              </div>
              <h3 className="ah-project-title">{p.title}</h3>
              {/* The entrant credited right under the title, prominently (team feedback 2026-12-17) */}
              {p.organization && <p className="ah-entrant ah-entrant--card">by {p.organization}</p>}
              {p.category && <p className="ah-project-cat">{p.category}</p>}
            </>
          )
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, delay: active ? 0.1 + i * 0.1 : 0 }}
            >
              {p.url ? (
                <a className="ah-project" href={p.url} target="_blank" rel="noopener noreferrer">{body}</a>
              ) : (
                <div className="ah-project">{body}</div>
              )}
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
