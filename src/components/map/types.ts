import type { ComponentType } from 'react'

/** Text shown in a pop-up box (e.g. "About the Report"). */
export interface InfoPanel {
  title: string
  /** One entry per paragraph. */
  body: string[]
}

/** A landing nav button (secondary style): either a link (href) or a drop-down box (panel). */
export interface NavLink {
  label: string
  href?: string
  panel?: InfoPanel
}

export interface TickerItem {
  text: string
  color: string
}

/** All copy for one map report. Moves into Sanity fields in Phase 3. */
export interface MapContent {
  /** Brand logo shown on the landing and in the field header. */
  logo: { src: string; alt: string }
  /** Same logo for dark backgrounds (the top bar over the report). */
  logoOnDark: { src: string }
  reportTitle: string
  landing: {
    /** One entry per line of the big title. */
    headline: string[]
    subtitle: string
    /** Main button: opens the sign-up gate, or scrolls into the report once signed up. */
    cta: string
    nav: NavLink[]
  }
  /** Prompt shown in a box at the start of the ticker strip. */
  tickerLabel: string
  /** Things people remembered, scrolling along the bottom of the landing. */
  ticker: TickerItem[]
  gate: {
    title: string
    subhead: string
    /** Submit button text if the Studio's "Submit Button Text" field is empty. */
    submit: string
  }
  /** The report, top to bottom, after the landing. */
  sections: ReportSection[]
  /** Sticky section rail under the top bar. */
  rail: { aria: string }
  /** Small UI labels used by the template. */
  labels: { close: string; videoSoon: string; playVideo: string; watchVideo: string; pauseVideo: string }
}

export interface CenterProps {
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export interface PanelProps {
  id: string
  onClose: () => void
  /** Open another item in the same drawer (e.g. a theme from the Meaning list). */
  onSelect: (id: string) => void
}

/** Everything report-specific the reusable map template needs. */
export interface MapReportConfig {
  /** Extra class on .map-root that scopes the report's brand.css. */
  className: string
  content: MapContent
  /** Part 2 Beat 2 on wide screens (1440×900 canvas). */
  Center: ComponentType<CenterProps>
  /** Part 2 Beat 2 on phones (under 720px): same selection, as a list. */
  CenterCompact: ComponentType<CenterProps>
  /** Part 2 Beat 3: the drawer for a selected theme or pole. */
  Panel: ComponentType<PanelProps>
  /** Beat 1 numbers, calculated from the data (0–1). */
  poleShares: { meaning: number; form: number }
}

export interface Quote {
  text: string
  name: string
  role?: string
}

export interface Video {
  speaker: string
  role?: string
  /** e.g. "03:37" */
  length?: string
  /** Embed URL (Vimeo/YouTube). Without one, a placeholder shows. */
  url?: string
  /** Optional pull quote shown under the video. */
  quote?: string
  /** A square video file to play inline at the top of the data panel (preview / self-hosted). */
  src?: string
}

export type StopVoice = { kind: 'quote'; quote: Quote } | { kind: 'video'; video: Video }

export interface SliderRevealModule {
  type: 'slider'
  /** Optional source line above the module (none shown in W31). */
  source?: string
  question: string
  minLabel: string
  maxLabel: string
  /** The real answer, 0–100. */
  value: number
  valueLabel: string
  lines: string[]
  /** No longer shown (the module is always open). */
  guessLabel?: string
}

export interface SplitStatModule {
  type: 'split'
  /** Optional source line above the module (none shown in W31). */
  source?: string
  /** Headline percent, 0–100. */
  headline: number
  headlineLabel: string
  parts: { label: string; value: number }[]
}

export interface RankedBarsModule {
  type: 'bars'
  /** Optional source line above the module (none shown in W31). */
  source?: string
  bars: { label: string; value: number }[]
}

export interface CaseStudyModule {
  type: 'case'
  title: string
  body: string
}

export interface TakeawaysModule {
  type: 'takeaways'
  title: string
  items: { headline: string; line: string }[]
}

export type StopModule = SliderRevealModule | SplitStatModule | RankedBarsModule | CaseStudyModule | TakeawaysModule

/** Data module inside a trend section. */
export type TrendModule = SliderRevealModule | SplitStatModule | RankedBarsModule | CaseStudyModule

interface SectionBase {
  /** Anchor id (also the rail link target). */
  id: string
  /** Set on sections that get a link in the rail. */
  rail?: string
}

/** The report's opening (Anthem intro layout): the question as the header, then a subheader and copy. */
export interface QuestionSection extends SectionBase {
  kind: 'question'
  /** Lead-in, GT Standard (sentence case). */
  text: string
  /** Payoff line after the lead-in, Terminal Grotesque caps. */
  payoff?: string
  subhead?: string
  /** One entry per paragraph. */
  copy?: string[]
}

/** Method section ("Made With Collective Memories" in W31): numbers, method and a wall of real answers. */
export interface MethodSection extends SectionBase {
  kind: 'method'
  title: string
  lead: string
  /** Each reads as a phrase: value + label, with an optional detail line (Love in Collaboration pattern). */
  stats: { value: string; label: string; detail?: string }[]
  /** One entry per paragraph. */
  copy: string[]
  /** Optional wall of real answers under the copy. */
  answers?: { project: string; why: string }[]
}

/** Opens Part 1 or Part 2. */
export interface PartSection extends SectionBase {
  kind: 'part'
  eyebrow: string
  title: string
  /** Optional name after the eyebrow, e.g. "Part 1 · <name>". */
  name?: string
  intro: string[]
}

/** One problem/turn section; the headline is the insight. */
export interface TrendSection extends SectionBase {
  kind: 'trend'
  /** Internal ordering note, e.g. "1" or "The turn" (not shown; trend labels show the name only). */
  eyebrow: string
  /** Spine name, e.g. "Too Many Tabs". */
  name: string
  headline: string
  color: string
  copy: string[]
  voice?: StopVoice
  module?: TrendModule
}

export interface QuoteSection extends SectionBase { kind: 'quote'; quote: Quote }

/** Part 2: Beat 1 split, Beat 2 field, Beat 3 drawers. */
export interface FieldSection extends SectionBase {
  kind: 'field'
  /** Lead-in, GT Standard. */
  headline: string
  /** Payoff word(s) after the lead-in, Terminal Grotesque caps. */
  payoff?: string
  meaning: { name: string; definition: string }
  form: { name: string; definition: string }
  /** Small line under the split (what the numbers count). */
  caption: string
  /** Tells readers the shapes open. */
  hint: string
  insights: { headline: string; line: string }[]
}

export interface TakeawaysSection extends SectionBase { kind: 'takeaways'; lead: string; module: TakeawaysModule }

export type ReportSection = QuestionSection | MethodSection | PartSection | TrendSection | QuoteSection | FieldSection | TakeawaysSection
