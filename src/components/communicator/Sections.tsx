'use client'

// Sections 2, 4, 5, 6 and 7 of "Human or Tech". Section 3 (the interactive
// chart) is CraftSection.tsx; the cover is HumanOrTechHero.tsx.

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { trackCtaClick } from '@/lib/analytics'
import { CLOSING, CREDITS, FORWARD, INTRO, SPOTLIGHT } from './content'
import { survey } from './surveyData'
import { percents } from './surveyTypes'
import { BarList, Columns, ScaleLegend, StageBars } from './Charts'
import { AgreeDots, ConfidenceMeter, ExpectedUseSlider, LightBars, PlanningTimeline, SkillsChart } from './ForwardCharts'
import { Headshot, QuoteCard } from './Quotes'
import { SectionStart } from './SectionStart'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

function Heading({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <h2 className={`comm-display m-0 max-w-4xl text-[clamp(30px,5vw,72px)] uppercase leading-[0.95] ${dark ? 'text-black' : 'text-white'}`}>{children}</h2>
}

function ChartCard({ question, note, light = false, className = '', children }: { question: string; note?: string; light?: boolean; className?: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6 }}
      className={`rounded-2xl p-6 md:p-8 ${light ? 'border border-black/10 bg-[#F6F4F2]' : 'border border-white/10 bg-white/[0.03]'} ${className}`}
    >
      <p className={`comm-display m-0 text-[17px] leading-snug md:text-[19px] ${light ? 'text-black' : 'text-white'}`}>{question}</p>
      {note && <p className={`mt-1 text-[13px] ${light ? 'text-black/60' : 'text-white/55'}`}>{note}</p>}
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
    <section id="intro" className="comm-section bg-black px-5 md:px-14">
      <div className="mx-auto max-w-6xl">
        <SectionStart n="02" />
        <Heading>{INTRO.heading}</Heading>
        <div className="mt-8 flex flex-col gap-5 text-[18px] leading-relaxed text-white/85 md:text-[20px]">
          {INTRO.paragraphs.map((p, i) => <p key={i} className="m-0">{p}</p>)}
        </div>

        <div className="mt-16 rounded-3xl bg-gradient-to-br from-[#FAA73E]/15 via-[#E9494D]/10 to-[#902666]/20 p-5 md:mt-20 md:p-10">
          <h3 className="comm-display m-0 inline-block bg-gradient-to-r from-[#FAA73E] via-[#E9494D] to-[#FF6FA8] bg-clip-text text-[clamp(28px,4vw,54px)] uppercase leading-none text-transparent">{INTRO.surveyedHeading}</h3>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-white/85">{INTRO.surveyedBody}</p>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <ChartCard question={INTRO.questions.organization}>
              <BarList items={survey.who.organization} />
            </ChartCard>
            <ChartCard question={INTRO.questions.industries} note={INTRO.questions.industriesNote}>
              <BarList items={survey.who.industries.filter((i) => i.label !== 'Other')} base={n} sort color="#E9494D" />
            </ChartCard>
            <ChartCard question={INTRO.questions.toolUse}>
              <div className="grid gap-4 sm:grid-cols-3">
                {tool.map((t, i) => {
                  const text = i === 2 ? 'text-white' : 'text-black'
                  return (
                    <div key={t.label} className="rounded-xl p-4" style={{ background: ['#FAA73E', '#E9494D', '#902666'][i] }}>
                      <span className={`comm-display block text-[40px] leading-none ${text}`}>{toolPct[i]}%</span>
                      <span className={`comm-display mt-2 block text-[15px] ${text}`}>{t.label}</span>
                      <span className={`mt-1 block text-[13px] leading-snug ${i === 2 ? 'text-white/85' : 'text-black/75'}`}>{INTRO.toolUseDetail[t.label]}</span>
                    </div>
                  )
                })}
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
  return (
    <section
      id="spotlight"
      className="comm-section comm-section--plain comm-gradient-photo relative px-5 md:px-14"
      style={{ backgroundImage: `url(${base}/communicator/prove-it-gradient.jpg)` }}
    >
      <div className="mx-auto max-w-6xl">
        <SectionStart n="04" label={SPOTLIGHT.eyebrow} dark />
        <Heading dark>{SPOTLIGHT.heading}</Heading>
        <p className="mt-6 max-w-3xl text-[18px] leading-relaxed text-black md:text-[20px]">{SPOTLIGHT.intro}</p>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-2xl bg-black p-6 md:p-8">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#E2FF23]">AI &amp; emerging tech Jurors only</p>
              <p className="comm-display mt-2 text-[17px] leading-snug text-white md:text-[19px]">{SPOTLIGHT.chartQuestion}</p>
              <div className="mt-8">
                <Columns items={survey.frequencyLabels.map((label, i) => ({ label, count: ai.frequency[i] }))} color={SPOTLIGHT.chartColor} />
              </div>
            </div>
            <div className="rounded-2xl bg-black p-6 md:p-8"><QuoteCard quote={SPOTLIGHT.never} /></div>
            <div className="rounded-2xl bg-black p-6 md:p-8"><QuoteCard quote={SPOTLIGHT.glad} /></div>
          </div>

          <div className="rounded-2xl bg-black p-6 md:p-8 lg:sticky lg:top-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E2FF23]">AI &amp; emerging tech Jurors only</p>
            <p className="comm-display mt-2 text-[17px] leading-snug text-white md:text-[19px]">{SPOTLIGHT.stageQuestion}</p>
            <div className="mt-4"><ScaleLegend labels={survey.scaleLabels} /></div>
            <div className="mt-6"><StageBars stages={ai.stages} labels={survey.scaleLabels} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 05 Looking Forward (on white: the turn from "now" to "next") ───────────
export function ForwardSection() {
  const f = survey.forward
  return (
    <section id="forward" className="comm-section bg-white px-5 md:px-14">
      <div className="mx-auto max-w-6xl">
        <SectionStart n="05" dark />
        <Heading dark>{FORWARD.heading}</Heading>
        <p className="mt-6 max-w-3xl text-[18px] leading-relaxed text-black/80 md:text-[20px]">{FORWARD.intro}</p>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <ChartCard light question={FORWARD.planning}>
            <PlanningTimeline items={f.planning} />
          </ChartCard>
          <ChartCard light question={FORWARD.confidence}>
            <ConfidenceMeter items={f.confidence} ends={FORWARD.confidenceEnds as [string, string]} />
          </ChartCard>
          <ChartCard light question={FORWARD.expectedUse}>
            <ExpectedUseSlider items={f.expectedUse} />
          </ChartCard>
          <ChartCard light question={FORWARD.hiring}>
            <LightBars items={f.hiring} color="#E9494D" />
          </ChartCard>
          <ChartCard light question={FORWARD.skills} note={FORWARD.skillsNote} className="lg:col-span-2">
            <SkillsChart skills={f.skills} respondents={survey.respondents} />
          </ChartCard>
          <ChartCard light question={FORWARD.statements} className="lg:col-span-2">
            <AgreeDots statements={f.statements} />
          </ChartCard>
        </div>
      </div>
    </section>
  )
}

// ── 06 Closing ─────────────────────────────────────────────────────────────
const CARD_STYLES = [
  { className: 'comm-gradient text-black', arrow: 'bg-black text-white' },
  { className: 'bg-[#E2FF23] text-black', arrow: 'bg-black text-[#E2FF23]' },
  { className: 'bg-[#902666] text-white', arrow: 'bg-white text-[#902666]' },
]

export function ClosingSection({ property, slug }: { property?: string; slug: string }) {
  return (
    <section id="closing" className="comm-section bg-[#161616] px-5 md:px-14">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <SectionStart n="06" />
          <Heading>{CLOSING.heading}</Heading>
          <div className="mt-8 flex flex-col gap-5 text-[18px] leading-relaxed text-white/85">
            {CLOSING.paragraphs.map((p, i) => <p key={i} className="m-0">{p}</p>)}
            <p className="m-0">{CLOSING.cta} <strong className="whitespace-nowrap text-white">{CLOSING.ctaBold}</strong></p>
            <p className="m-0 font-bold text-white">{CLOSING.deadline}</p>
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
          {CLOSING.links.map((l, i) => {
            const st = CARD_STYLES[i % CARD_STYLES.length]
            return (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaClick(`closing_${l.title.toLowerCase().replace(/\W+/g, '_')}`, l.url, property, slug)}
                className={`group flex items-center justify-between gap-6 rounded-2xl p-6 transition-transform hover:-translate-y-1 hover:rotate-[-0.5deg] ${st.className}`}
              >
                <span>
                  <span className="comm-display block text-[19px] uppercase leading-tight">{l.title}</span>
                  <span className="mt-2 block text-[14px] leading-snug opacity-80">{l.body}</span>
                </span>
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${st.arrow}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
                </span>
              </a>
            )
          })}
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-6xl items-center gap-8 border-t border-white/10 pt-12 md:grid-cols-[1fr_auto] md:gap-14">
        <div>
          <h3 className="comm-display m-0 text-[clamp(26px,3.6vw,46px)] uppercase leading-[1.02] text-white">{CLOSING.aboutHeading}</h3>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-white/80 md:text-[18px]">{CLOSING.about}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${base}/communicator/statuette.png`} alt="The Communicator Awards statuette" loading="lazy" className="mx-auto h-64 w-auto md:h-80" />
      </div>
    </section>
  )
}

// ── 07 Credits ─────────────────────────────────────────────────────────────
export function CreditsSection() {
  return (
    <section id="credits" className="comm-section bg-black px-5 !pb-32 md:px-14">
      <div className="mx-auto max-w-6xl">
        <SectionStart n="07" />
        <Heading>{CREDITS.heading}</Heading>

        <h3 className="comm-display mb-6 mt-12 text-[18px] uppercase text-[#FAA73E]">{CREDITS.featuredHeading}</h3>
        <ul className="m-0 grid list-none gap-x-10 gap-y-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {CREDITS.featured.map(([name, role]) => (
            <li key={name} className="flex items-center gap-4">
              <Headshot name={name} size="sm" />
              <span>
                <span className="block text-[16px] font-semibold text-white">{name}</span>
                <span className="block text-[14px] leading-snug text-white/60">{role}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="comm-display mt-12 text-[clamp(18px,2.2vw,26px)] leading-snug text-white">{CREDITS.thanks}</p>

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
