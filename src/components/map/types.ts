import type { RichText, RichParas } from './copy/rich'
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
  /** Theme drawer this memory lives in: tapping the item opens it on the map. */
  theme?: string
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
    /** Teaser gate: readers see everything up to this section free, then a wall with this button opens the sign-up form. */
    freeUntil?: string
    keepReading?: string
  }
  /** Context after sign-up, before the map: the question, how we answered, and how to read the field. */
  intro: {
    question: QuestionSection
    method: MethodSection
    framing: FieldFraming
  }
  /** Vertical report sections between the intro and the map (Story layout), in reading order. */
  sections?: ReportSection[]
  /** Closing section after the map (grid of numbered takeaways). */
  takeaways?: Omit<TakeawaysModule, 'type'>
  /** Show Takeaways only in local dev (`npm run dev`); live and preview builds leave them out (section and nav stop). */
  takeawaysLocalOnly?: boolean
  /** Never show Takeaways on phones (section and nav stop), even when they show on desktop. */
  takeawaysDesktopOnly?: boolean
  /** Closing block after Takeaways: about the awards, the entry deadline and an Enter button. Copy supports **bold** and [link](url). */
  about?: { heading: string; paragraphs: RichParas; deadline?: RichText; cta: { label: string; href: string } }
  /** Credits page after About (Anthem/Telly pattern): labeled groups of people. A name links out when `url` is set. */
  credits?: { heading: string; groups: { label: string; people: { name: string; title: string; url?: string }[] }[] }
  /** The stops around the map, in tour order. */
  stops: MapStop[]
  /** Bottom navigation bar on the field page. */
  tour: { hint: string; prev: string; next: string; aria: string }
  /** Small UI labels used by the map template. */
  labels: { ringEyebrow: string; ringAria: string; close: string; prevStop: string; nextStop: string; videoSoon: string; playVideo: string; watchVideo: string; pauseVideo: string }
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
  Center: ComponentType<CenterProps>
  Panel: ComponentType<PanelProps>
}

export interface Quote {
  text: string
  name: string
  role?: string
  /** Profile link on the name (opens in a new tab). */
  link?: string
  /** Round headshot beside the name and role (public path). */
  photo?: string
  /** Optional button under the caption, e.g. a link to the full interview (opens in a new tab). */
  cta?: { label: string; href: string }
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
  /** One-line summary under the title. */
  lead?: string
  /** `color` (brand var) is used by the closing Takeaways section's dots. */
  /** `points` (closing Takeaways: three bullet points each) or a single `line` (older map-stop module). */
  items: { headline: string; line?: string; points?: RichParas; color?: string }[]
}

export type StopModule = SliderRevealModule | SplitStatModule | RankedBarsModule | CaseStudyModule | TakeawaysModule

/** One stop on the ring around the map. */
export interface MapStop {
  id: string
  /** "01" … */
  number: string
  title: string
  /** Insight headline in the pop-up (GT); the title goes in the pill above it. */
  headline?: string
  /** Shown on the navigation bar instead of the number, e.g. "06 Takeaways". */
  tourLabel?: string
  /** Brand color the stop turns on hover and while open (a CSS color / var). */
  color: string
  /** Pill center on the 1440×900 canvas (ring stops only). */
  position?: { x: number; y: number }
  /** One entry per paragraph. */
  copy: string[]
  voice?: StopVoice
  /** Content for the centered pop-up. Not used when `panel` is set. */
  module?: StopModule
  /** Open the report's side drawer with this id instead of the pop-up (e.g. "pole:meaning"). */
  panel?: string
  /** false = no pill on the ring (reached from the nav or the field itself). */
  ring?: boolean
}

/** A stop that shows as a pill on the ring. */
export type RingStop = MapStop & { position: { x: number; y: number } }

export const isRingStop = (s: MapStop): s is RingStop => s.ring !== false && !!s.position


/** The report's opening: the question as the header, then a subheader and copy. */
export interface QuestionSection {
  id: string
  /** The question, one entry per line (GT Standard, title case). Lines unfurl one at a time on scroll. */
  lines: { text: string; accent?: { word: string; color: string } }[]
  subhead?: string
  /** One entry per paragraph. **text** marks bold; {{text}} marks the accent color. CMS: rich blocks. */
  copy?: RichParas
  /** Color for {{accent}} text in the copy (a brand color var). */
  copyAccent?: string
}

/** "This Report Was Made With Collective Memories": headline, intro, numbers, outro. */
export interface MethodSection {
  id: string
  /** GT lines, then one Terminal Open line: `open` + the `circled` word (hand-drawn circle). */
  headline: { lines: string[]; open: string; circled: string }
  /** One entry per paragraph, before the numbers. */
  intro: RichParas
  /** Big Terminal number on a brand-color stroke (`color`), label, optional detail line, optional `list` shown in a hover/tap pop-up. */
  stats: { value: string; label: string; detail?: string; list?: string[]; color: string }[]
  /** One entry per paragraph, after the numbers. */
  outro: RichParas
  /** Remembered moments that fade in beside the headline / first paragraph (wide screens only; they take no space). */
  memories?: { src: string; alt: string; caption: string; color: string; place: 'headline' | 'copy' }[]
}

/** Framing before the map: centered headline, explainer, colored "Explore" lines, and a black pill on the map. */
export interface FieldFraming {
  headline: string
  /** One entry per paragraph; **text** marks bold. */
  explainer: RichParas
  /** Control row above the rule: dot + bold label in `color`, then `short` (full `text` for screen readers). */
  explore: { label?: string; /** Phones only (e.g. "Swipe the map…"). */ phoneOnly?: boolean; /** **text** marks bold. */ text: RichText; short?: string; color: string }[]
  /** Shown in a black pill at the bottom of the screen while the map is in view, until the reader first opens a shape or a section. */
  pill: string
}

/** A vertical report section (Story layout): pill + headline, then its modules in order. */
export interface ReportSection {
  id: string
  /** e.g. "1 · Too Many Tabs" */
  pill: string
  headline: RichText
  /** Brand color var: pill fill, meter highlight, dots. */
  color: string
  /** Pill text color when the section color is dark (e.g. beige on forest). Default ink. */
  pillInk?: string
  modules: SectionModule[]
}

/** Stat break: big Terminal number + question, then a meter, ranked rows, or nothing, then a caption. */
type StatBase = { type: 'stat'; /** The survey question, shown small in quotes. */ question?: string; caption: string }
type BigNumber = { big: string; /** Small line under the big number, e.g. "/100". */ unit?: string }
export type StatModule = StatBase &
  (
    | (BigNumber & { variant: 'meter'; value: number; minLabel: string; maxLabel: string })
    | (BigNumber & { variant: 'rows'; rows: { value: string; label: string; detail?: string; highlight?: boolean }[] })
    | (BigNumber & { variant: 'plain' })
    /** No big number: one full-width bar split into brand-color segments sized by share, each labeled underneath. */
    | { variant: 'split'; parts: { value: number; label: string; detail?: string; color: string }[] }
    /** No big number: one square bar per answer, each out of 100 (for questions where answers don't add up to one whole). #1 in the section color. */
    | { variant: 'bars'; bars: { value: number; label: string }[] }
  )

export type QuoteModule = { type: 'quote'; quotes: Quote[] }
/** Video interview: big quote on the left, square video on the right. */
export type VideoModule = { type: 'video'; quote: string; name: string; /** Profile link on the name (opens in a new tab). */ link?: string; role?: string; src?: string; poster?: string; length?: string }

/** The reusable module set for report sections. */
export type SectionModule =
  /** Body copy: paragraphs, lists and Kicker (bold lead-in) paragraphs. */
  | { type: 'copy'; paragraphs: RichParas }
  | StatModule
  /** One quote, or two side by side. */
  | QuoteModule
  | VideoModule
  /** Two modules side by side (a quote and a video interview), laid out like a quote pair. */
  | { type: 'pair'; items: [QuoteModule, QuoteModule | VideoModule] }
  /** Case study: wide video, title and a short write-up. */
  | { type: 'case'; title: string; line: string; src?: string; poster?: string }
