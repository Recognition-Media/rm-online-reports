// "Interactive Map" tab: text-only copy for map-template reports (W31 first). Empty fields fall back to the text in code.
// Fixed lists (sections, modules, themes, stats…) can't be added to, removed or reordered: the layout lives in code.
const FIXED = { disableActions: ['add', 'addBefore', 'addAfter', 'remove', 'duplicate', 'copy'], sortable: false } as const
const s = (name: string, title: string, extra: Record<string, unknown> = {}) => ({ name, title, type: 'string', ...extra })
const t = (name: string, title: string, extra: Record<string, unknown> = {}) => ({ name, title, type: 'text', rows: 3, ...extra })
const paras = (name: string, title: string) => ({ name, title, type: 'array', of: [{ type: 'string' }], description: 'One box per line.' })

// Rich text: the editor toolbar. Colors are the W31 brand colors ("Section color" = the section's own color).
const COLORS = [
  { title: 'Section color', value: 'section' }, { title: 'Pink', value: 'pink' }, { title: 'Orange', value: 'orange' },
  { title: 'Yellow', value: 'yellow' }, { title: 'Watermelon', value: 'watermelon' }, { title: 'Blue', value: 'blue' },
  { title: 'Light Blue', value: 'lightBlue' }, { title: 'Green', value: 'green' }, { title: 'Forest', value: 'forest' },
]
const MARKS = {
  decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }, { title: 'Underline', value: 'underline' }, { title: 'Strikethrough', value: 'strike-through' }],
  annotations: [
    { name: 'link', title: 'Link', type: 'object', fields: [{ name: 'href', title: 'URL', type: 'url' }] },
    { name: 'color', title: 'Color', type: 'object', fields: [{ name: 'value', title: 'Color', type: 'string', options: { list: COLORS, layout: 'radio' } }] },
  ],
}
/** A body copy box: paragraphs (Enter = new paragraph), Kicker lead-ins, lists. Underline = the report's accent underline. */
const richBody = (name: string, title: string, extra: Record<string, unknown> = {}) => ({
  name, title, type: 'array',
  description: 'Underline = the report’s accent underline in the section color (pick a Color to change it). Color without underline colors the text. Kicker = bold lead-in paragraph.',
  ...extra,
  of: [{ type: 'block', styles: [{ title: 'Paragraph', value: 'normal' }, { title: 'Kicker', value: 'kicker' }], lists: [{ title: 'Bullet', value: 'bullet' }, { title: 'Numbered', value: 'number' }], marks: MARKS }],
})
/** A one-line box (headlines, quotes, single lines): no styles or lists. In headlines, Color colors the phrase. */
const richLine = (name: string, title: string, extra: Record<string, unknown> = {}) => ({
  name, title, type: 'array', ...extra,
  of: [{ type: 'block', styles: [{ title: 'Line', value: 'normal' }], lists: [], marks: MARKS }],
})
const obj = (name: string, title: string, fields: object[], extra: Record<string, unknown> = {}) => ({ name, title, type: 'object', options: { collapsible: true, collapsed: true }, fields, ...extra })
const list = (name: string, title: string, fields: object[], previewTitle: string, fixed = true) => ({
  name, title, type: 'array', ...(fixed ? { options: FIXED } : {}),
  of: [{ type: 'object', fields, preview: { select: { title: previewTitle } } }],
})
const readOnlyKind = s('kind', 'Module', { readOnly: true })
const shown = (...kinds: string[]) => ({ hidden: ({ parent }: { parent?: { kind?: string } }) => !kinds.some((x) => parent?.kind?.startsWith(x)) })

const quoteFields = [t('text', 'Quote'), s('name', 'Name'), s('role', 'Role'), { name: 'link', title: 'Name link', type: 'url' }, { name: 'photo', title: 'Headshot', type: 'image', description: 'Empty = the headshot in code.' }, s('ctaLabel', 'Button label'), { name: 'ctaHref', title: 'Button link', type: 'url' }]
const moduleFields: object[] = [
  readOnlyKind,
  richBody('body', 'Body', shown('Copy')),
  s('big', 'Big number', shown('Stat · meter', 'Stat · rows', 'Stat · plain')),
  s('unit', 'Under the number (e.g. /100)', shown('Stat · meter', 'Stat · rows', 'Stat · plain')),
  t('question', 'Survey question', shown('Stat')),
  t('caption', 'Caption', shown('Stat')),
  s('minLabel', 'Meter left label', shown('Stat · meter')),
  s('maxLabel', 'Meter right label', shown('Stat · meter')),
  { ...list('rows', 'Rows', [s('value', 'Value'), s('label', 'Label'), s('detail', 'Detail')], 'label'), ...shown('Stat · rows') },
  { ...list('parts', 'Bar segments', [s('label', 'Label'), s('detail', 'Detail')], 'label'), ...shown('Stat · split') },
  { ...list('bars', 'Bars', [s('label', 'Label')], 'label'), ...shown('Stat · bars') },
  { ...list('quotes', 'Quotes', quoteFields, 'name'), ...shown('Quote') },
  t('quote', 'Video quote', shown('Video')),
  s('name', 'Speaker', shown('Video')),
  s('role', 'Speaker role', shown('Video')),
  { name: 'link', title: 'Speaker link', type: 'url', ...shown('Video') },
  s('length', 'Video length (e.g. 00:43)', shown('Video')),
  s('title', 'Title', shown('Case')),
  t('line', 'Line', shown('Case')),
]
// Pair = a quote module + a quote or video module side by side.
moduleFields.push({ ...list('items', 'Side by side', moduleFields.filter((f) => (f as { name: string }).name !== 'items'), 'kind'), ...shown('Quote + video') })

export const mapCopyField = {
  name: 'mapCopy',
  title: 'Interactive Map copy',
  type: 'object',
  group: 'interactiveMap',
  hidden: ({ document }: { document?: { template?: string } }) => document?.template !== 'map',
  description: 'All the text in an Interactive Map report. Leave a field empty to use the text in code.',
  fields: [
    obj('landing', 'Landing & ticker', [paras('headline', 'Title lines'), t('subtitle', 'Subtitle'), s('cta', 'Button'), list('navLabels', 'Top buttons', [s('label', 'Label')], 'label'), s('tickerLabel', 'Ticker label'), list('ticker', 'Ticker items', [s('text', 'Text')], 'text')]),
    obj('gate', 'Sign-up gate', [s('title', 'Title'), t('subhead', 'Subhead'), s('submit', 'Submit button (if the Signup Form tab’s is empty)'), s('keepReading', '“Keep reading” button (on the fade where the free preview ends)')]),
    obj('question', 'Opening question', [list('lines', 'Question lines', [s('text', 'Line'), s('accentWord', 'Colored word (must match the line)')], 'text'), t('subhead', 'Subhead'), richBody('copy', 'Copy')]),
    obj('method', 'Collective Memories', [paras('headlineLines', 'Headline lines'), s('open', 'Outline word'), s('circled', 'Circled word'), richBody('intro', 'Copy before the numbers'), richBody('outro', 'Copy after the numbers'), list('stats', 'Numbers', [s('value', 'Number'), s('label', 'Label'), s('detail', 'Detail'), { name: 'list', title: 'Pop-up list', type: 'array', of: [{ type: 'string' }] }], 'label'), list('memories', 'Images', [s('caption', 'Caption'), s('alt', 'Alt text')], 'caption')]),
    obj('framing', 'Map intro', [s('headline', 'Headline'), richBody('explainer', 'Explainer'), list('explore', 'Instruction lines', [s('label', 'Label'), richLine('text', 'Text'), s('short', 'Short text')], 'text'), s('pill', 'Black pill on the map')]),
    list('sections', 'Sections', [s('pill', 'Pill', { description: 'Keep the “N · ” prefix (the bottom navigation reads it).' }), richLine('headline', 'Headline'), list('modules', 'Modules', moduleFields, 'kind')], 'pill'),
    list('poles', 'Meaning / Form drawers', [s('name', 'Name'), t('headline', 'Headline'), richBody('copy', 'Copy'), s('listLabel', 'List label'), richLine('quoteText', 'Quote'), s('quoteName', 'Quote by')], 'name'),
    list('themes', 'Theme drawers', [s('line', 'Headline'), richBody('copy', 'Why It Works'), list('answers', 'Memories', [t('why', 'Memory'), s('project', 'Project'), s('by', 'By (name, title)'), { name: 'link', title: 'Project link', type: 'url' }], 'project'), obj('caseStudy', 'Case study', [s('title', 'Title'), s('award', 'Award'), { name: 'awardHref', title: 'Award link', type: 'url' }, t('line', 'Caption'), s('cta', 'Button label'), { name: 'href', title: 'Link (when there is no video)', type: 'url' }, s('credit', 'Credit')])], 'line'),
    obj('takeaways', 'Takeaways', [s('title', 'Title'), t('lead', 'Lead'), list('items', 'Takeaways', [s('headline', 'Title'), richBody('points', 'Points', { description: 'One paragraph per point (Enter = new point); each shows as a bullet.' }), t('line', 'Line (older single-line takeaways)')], 'headline')]),
    obj('about', 'About The Webby Awards', [s('heading', 'Heading'), richBody('paragraphs', 'Paragraphs'), richLine('deadline', 'Deadline line'), s('ctaLabel', 'Button label'), { name: 'ctaHref', title: 'Button link', type: 'url' }]),
    obj('credits', 'Credits', [s('heading', 'Heading'), list('groups', 'Groups', [s('label', 'Label'), list('people', 'People', [s('name', 'Name'), s('title', 'Title'), { name: 'url', title: 'LinkedIn', type: 'url' }], 'name', false)], 'label')]),
    obj('labels', 'Small labels', [s('close', 'Close'), s('videoSoon', 'Video coming soon'), s('playVideo', 'Play video'), s('watchVideo', 'Watch video'), s('pauseVideo', 'Pause')]),
  ],
}

/** Signup Form tab, Interactive Map reports only: when the sign-up form appears (2026-12-03). */
export const gateStyleField = {
  name: 'signupGateStyle',
  title: 'Sign-up style',
  type: 'string',
  group: 'signup',
  options: {
    list: [
      { title: 'Before the report: sign up first, no scrolling until then', value: 'upfront' },
      { title: 'After a free preview: the opening is free, the form pops up as the first section begins', value: 'teaser' },
      { title: 'Split test (50/50): half of new visitors get each of the two above; each keeps theirs for 90 days', value: 'split' },
    ],
    layout: 'radio',
  },
  description:
    'Empty = the report’s built-in default. Split test: visits, form views and sign-ups per side are counted in the A/B Tests database (view web_ab_results). Direct link with no sign-up (always works, for sharing with press or partners): add ?access=direct to the report URL, e.g. https://reports.webbyawards.com/by-popular-demand?access=direct',
  hidden: ({ document }: { document?: { template?: string; signupGateEnabled?: boolean } }) => document?.template !== 'map' || document?.signupGateEnabled === false,
}
