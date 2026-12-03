/** Text-only copy for an Interactive Map report, as stored in Sanity (`report.mapCopy`). Every field is optional: empty → the text in code. */

/** A Sanity image value; only the asset reference is used. */
export interface CmsImage { _type?: string; asset?: { _ref?: string } }

export interface QuoteCopy { _key: string; text?: string; name?: string; role?: string; link?: string; ctaLabel?: string; ctaHref?: string; photo?: CmsImage }

/** One module's text. `kind` is a read-only label for editors (e.g. "Quote"); the page never reads it. */
export interface ModuleCopy {
  _key: string
  kind?: string
  paragraphs?: string[]
  big?: string
  unit?: string
  question?: string
  caption?: string
  minLabel?: string
  maxLabel?: string
  rows?: { _key: string; value?: string; label?: string; detail?: string }[]
  parts?: { _key: string; label?: string; detail?: string }[]
  bars?: { _key: string; label?: string }[]
  quotes?: QuoteCopy[]
  /** Video interview */
  quote?: string
  name?: string
  role?: string
  link?: string
  length?: string
  /** Case study */
  title?: string
  line?: string
  /** Pair: the two modules side by side */
  items?: ModuleCopy[]
}

export interface ThemeCopy {
  _key: string
  line?: string
  copy?: string
  answers?: { _key: string; project?: string; why?: string; by?: string; link?: string }[]
  caseStudy?: { title?: string; award?: string; awardHref?: string; line?: string; cta?: string; href?: string; credit?: string }
}

export interface PoleCopy { _key: string; name?: string; headline?: string; copy?: string; listLabel?: string; quoteText?: string; quoteName?: string }

export interface MapCopy {
  landing?: { headline?: string[]; subtitle?: string; cta?: string; navLabels?: { _key: string; label?: string }[]; tickerLabel?: string; ticker?: { _key: string; text?: string }[] }
  gate?: { title?: string; subhead?: string; submit?: string }
  question?: { lines?: { _key: string; text?: string; accentWord?: string }[]; subhead?: string; copy?: string[] }
  method?: {
    headlineLines?: string[]; open?: string; circled?: string; intro?: string[]; outro?: string[]
    stats?: { _key: string; value?: string; label?: string; detail?: string; list?: string[] }[]
    memories?: { _key: string; caption?: string; alt?: string }[]
  }
  framing?: { headline?: string; explainer?: string[]; explore?: { _key: string; label?: string; text?: string; short?: string }[]; pill?: string }
  sections?: { _key: string; pill?: string; headline?: string; modules?: ModuleCopy[] }[]
  takeaways?: { title?: string; lead?: string; items?: { _key: string; headline?: string; line?: string }[] }
  about?: { heading?: string; paragraphs?: string[]; deadline?: string; ctaLabel?: string; ctaHref?: string }
  credits?: { heading?: string; groups?: { _key: string; label?: string; people?: { _key: string; name?: string; title?: string; url?: string }[] }[] }
  labels?: { close?: string; videoSoon?: string; playVideo?: string; watchVideo?: string; pauseVideo?: string }
  /** Report-specific drawers (W31: Meaning/Form and the 18 themes), applied by the report's own components. */
  poles?: PoleCopy[]
  themes?: ThemeCopy[]
}
