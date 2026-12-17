'use client'

import { motion } from 'framer-motion'
import type { Report } from '@/sanity/types'

/** "Advice for Future Projects" (6th Annual Anthem report): headline, short intro, then the tips as a numbered
 *  list — bold lead-in + a line or two each, two columns on desktop. All copy from the CMS (Advice tab). */
export function AdviceSection({ report }: { report: Report }) {
  const items = (report.adviceItems || []).filter((i) => i.title || i.body)
  if (!report.adviceHeadline && items.length === 0) return null

  return (
    <section id="advice" data-snap className="ah-advice px-5 md:px-[60px] py-12 md:py-0" style={{ background: 'var(--ah-slide-bg)', minHeight: '100vh', position: 'relative' }}>
      <div data-content style={{ maxWidth: 1000, width: '100%', margin: '0 auto' }}>
        {report.adviceEyebrow && <p className="ah-advice-eyebrow">{report.adviceEyebrow}</p>}
        {report.adviceHeadline && <h2 className="ah-advice-headline">{report.adviceHeadline}</h2>}
        {report.adviceIntro && <p className="ah-advice-intro">{report.adviceIntro}</p>}

        <ol className="ah-advice-list">
          {items.map((item, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
            >
              <span className="ah-advice-num ah-type-number">{String(i + 1).padStart(2, '0')}</span>
              <div>
                {item.title && <h3 className="ah-advice-title">{item.title}</h3>}
                {item.body && <p className="ah-advice-body">{item.body}</p>}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
