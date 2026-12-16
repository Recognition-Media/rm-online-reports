'use client'

// Sections 2, 4, 5, 6 and 7 of "Human or Tech". Section 3 (the interactive
// chart) is CraftSection.tsx; the cover is HumanOrTechHero.tsx.

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { trackCtaClick } from '@/lib/analytics'
import { CLOSING, CREDITS, FORWARD, INTRO, SPOTLIGHT } from './content'
import { survey } from './surveyData'
import { pct, percents, sum } from './surveyTypes'
import { AgreeBars, BarList, Columns, RankedSkills, ScaleLegend, StageBars } from './Charts'
import { QuoteCard } from './Quotes'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

function Eyebrow({ n, children }: { n: string; children?: ReactNode }) {
  return (
    <p className="comm-display mb-4 flex items-center gap-3 text-[13px] uppercase tracking-[0.2em] text-[#E2FF23]">
      {n}
      {children && <span className="text-white/60">{children}</span>}
    </p>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="comm-display m-0 max-w-4xl text-[clamp(34px,5vw,72px)] uppercase leading-[0.95] text-white">{children}</h2>
}

function ChartCard({ question, note, children }: { question: string; note?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6 }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8"
    >
      <p className="comm-display m-0 text-[17px] leading-snug text-white md:text-[19px]">{question}</p>
      {note && <p className="mt-1 text-[13px] text-white/55">{note}</p>}
      <div className="mt-6">{children}</div>
    </motion.div>
  )
}

// ── 02 Intro + Who We Surveyed ─────────────────────────────────────────────
export function IntroSection() {
  const n = survey.respondents
  const tool = survey.who.toolUse
  const toolPct = percents(tool.map((t) => t.count))
  return (
    <section id="intro" className="bg-black px-6 py-24 md:px-14 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Eyebrow n="02" />
        <Heading>{INTRO.heading}</Heading>
        <div className="mt-10 grid gap-6 text-[18px] leading-relaxed text-white/85 md:grid-cols-2 md:gap-12 md:text-[20px]">
          {INTRO.paragraphs.map((p, i) => (
            <p key={i} className={`m-0 ${i === 0 ? 'comm-display text-[22px] leading-snug text-white md:col-span-2 md:text-[30px]' : ''}`}>{p}</p>
          ))}
        </div>

        <div className="mt-24">
          <h3 className="comm-display m-0 text-[clamp(26px,3.4vw,46px)] uppercase text-white">{INTRO.surveyedHeading}</h3>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-white/80">
            <span className="comm-display text-[#FAA73E]">{n}</span>
            {INTRO.surveyedBody.replace('{n}', '')}
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <ChartCard question={INTRO.questions.organization}>
              <BarList items={survey.who.organization} />
            </ChartCard>
            <ChartCard question={INTRO.questions.industries} note={INTRO.questions.industriesNote}>
              <BarList items={survey.who.industries.filter((i) => i.label !== 'Other')} base={n} sort color="#E9494D" />
            </ChartCard>
            <ChartCard question={INTRO.questions.toolUse}>
              <div className="grid gap-4 sm:grid-cols-3">
                {tool.map((t, i) => (
                  <div key={t.label} className="rounded-xl p-4" style={{ background: ['#FAA73E', '#E9494D', '#902666'][i] }}>
                    <span className="comm-display block text-[40px] leading-none text-black">{toolPct[i]}%</span>
                    <span className="comm-display mt-2 block text-[15px] text-black">{t.label}</span>
                    <span className="mt-1 block text-[13px] leading-snug text-black/75">{INTRO.toolUseDetail[t.label]}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
            <ChartCard question={INTRO.questions.change}>
              <BarList items={survey.who.change.filter((c) => c.count > 0)} color="#FAA73E" />
            </ChartCard>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 04 Spotlight: AI experts ───────────────────────────────────────────────
export function SpotlightSection() {
  const ai = survey.ai
  const answered = sum(ai.frequency)
  const chooseNot = pct(ai.frequency[2] + ai.frequency[3] + ai.frequency[4], answered)
  return (
    <section
      id="spotlight"
      className="comm-gradient-photo relative px-6 py-24 md:px-14 md:py-32"
      style={{ backgroundImage: `url(${base}/communicator/prove-it-gradient.jpg)` }}
    >
      <div className="mx-auto max-w-6xl">
        <p className="comm-display mb-4 text-[13px] uppercase tracking-[0.2em] text-black">04 · {SPOTLIGHT.eyebrow}</p>
        <h2 className="comm-display m-0 max-w-4xl text-[clamp(34px,5vw,72px)] uppercase leading-[0.95] text-black">{SPOTLIGHT.heading}</h2>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-black/80">{SPOTLIGHT.intro.replace('{n}', String(ai.respondents))}</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl bg-black p-6 md:p-8">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E2FF23]">AI &amp; emerging tech Jurors only</p>
            <p className="comm-display mt-2 text-[17px] leading-snug text-white md:text-[19px]">{SPOTLIGHT.chartQuestion}</p>
            <div className="mt-8">
              <Columns items={survey.frequencyLabels.map((label, i) => ({ label, count: ai.frequency[i] }))} color={SPOTLIGHT.chartColor} />
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-black p-8">
            <span className="comm-display text-[clamp(72px,9vw,128px)] leading-none text-[#E2FF23]">{SPOTLIGHT.stat.replace('{pct}', String(chooseNot))}</span>
            <span className="comm-display mt-4 text-[20px] leading-snug text-white">{SPOTLIGHT.statLabel}</span>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-black p-6 md:p-8">
          <p className="comm-display m-0 text-[17px] leading-snug text-white md:text-[19px]">{SPOTLIGHT.stageQuestion}</p>
          <div className="mt-4"><ScaleLegend labels={survey.scaleLabels} /></div>
          <div className="mt-6"><StageBars stages={ai.stages} labels={survey.scaleLabels} /></div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-black p-6 md:p-8"><QuoteCard quote={SPOTLIGHT.never} /></div>
          <div className="rounded-2xl bg-black p-6 md:p-8"><QuoteCard quote={SPOTLIGHT.glad} /></div>
        </div>
      </div>
    </section>
  )
}

// ── 05 Looking Forward ─────────────────────────────────────────────────────
export function ForwardSection() {
  const f = survey.forward
  return (
    <section id="forward" className="bg-black px-6 py-24 md:px-14 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Eyebrow n="05" />
        <Heading>{FORWARD.heading}</Heading>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-white/80">{FORWARD.intro}</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <ChartCard question={FORWARD.planning}>
            <Columns items={f.planning} color="#FAA73E" />
          </ChartCard>
          <ChartCard question={FORWARD.confidence}>
            <Columns items={f.confidence} color="#E9494D" ends={FORWARD.confidenceEnds as [string, string]} />
          </ChartCard>
          <ChartCard question={FORWARD.expectedUse}>
            <Columns items={f.expectedUse} color="#BD3460" />
          </ChartCard>
          <ChartCard question={FORWARD.hiring}>
            <BarList items={f.hiring} color="#FAA73E" />
          </ChartCard>
          <ChartCard question={FORWARD.skills} note={FORWARD.skillsNote}>
            <RankedSkills skills={f.skills} respondents={survey.respondents} />
          </ChartCard>
          <ChartCard question={FORWARD.statements}>
            <AgreeBars statements={f.statements} labels={f.agreeLabels} />
          </ChartCard>
        </div>
      </div>
    </section>
  )
}

// ── 06 Closing ─────────────────────────────────────────────────────────────
export function ClosingSection({ property, slug }: { property?: string; slug: string }) {
  return (
    <section id="closing" className="bg-[#0c0c0c] px-6 py-24 md:px-14 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Eyebrow n="06" />
          <Heading>{CLOSING.heading}</Heading>
          <div className="mt-8 space-y-5 text-[18px] leading-relaxed text-white/85">
            {CLOSING.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <a
            href={CLOSING.button.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCtaClick('closing_enter_now', CLOSING.button.url, property, slug)}
            className="comm-gradient comm-display mt-10 inline-flex items-center gap-3 rounded-full px-9 py-4 text-[15px] uppercase tracking-[0.06em] text-black transition-transform hover:scale-[1.03]"
          >
            {CLOSING.button.label}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
          </a>
        </div>

        <div className="flex flex-col gap-4 lg:pt-16">
          {CLOSING.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaClick(`closing_${l.title.toLowerCase().replace(/\W+/g, '_')}`, l.url, property, slug)}
              className="group flex items-center justify-between gap-6 rounded-2xl border border-white/15 p-6 transition-colors hover:border-[#E2FF23]"
            >
              <span>
                <span className="comm-display block text-[18px] text-white">{l.title}</span>
                <span className="mt-1 block text-[14px] leading-snug text-white/65">{l.body}</span>
              </span>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white group-hover:border-[#E2FF23] group-hover:text-[#E2FF23]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
              </span>
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-6xl border-t border-white/10 pt-12">
        <h3 className="comm-display m-0 text-[22px] uppercase text-white">{CLOSING.aboutHeading}</h3>
        <p className="mt-4 max-w-4xl text-[16px] leading-relaxed text-white/75">{CLOSING.about}</p>
      </div>
    </section>
  )
}

// ── 07 Credits ─────────────────────────────────────────────────────────────
export function CreditsSection() {
  return (
    <section id="credits" className="bg-black px-6 pb-32 pt-24 md:px-14">
      <div className="mx-auto max-w-6xl">
        <Eyebrow n="07" />
        <Heading>{CREDITS.heading}</Heading>

        <h3 className="comm-display mb-6 mt-14 text-[18px] uppercase text-[#FAA73E]">{CREDITS.featuredHeading}</h3>
        <ul className="m-0 grid list-none gap-x-10 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {CREDITS.featured.map(([name, role]) => (
            <li key={name}>
              <span className="block text-[16px] font-semibold text-white">{name}</span>
              <span className="block text-[14px] leading-snug text-white/60">{role}</span>
            </li>
          ))}
        </ul>
        <p className="comm-display mt-10 max-w-xl text-[18px] text-white">{CREDITS.thanks}</p>

        <h3 className="comm-display mb-6 mt-16 text-[18px] uppercase text-[#FAA73E]">{CREDITS.teamHeading}</h3>
        <ul className="m-0 grid list-none gap-x-10 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {CREDITS.team.map(([name, role]) => (
            <li key={name}>
              <span className="block text-[16px] font-semibold text-white">{name}</span>
              <span className="block text-[14px] leading-snug text-white/60">{role}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
