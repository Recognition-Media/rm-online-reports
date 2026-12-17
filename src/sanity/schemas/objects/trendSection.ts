import { defineType } from 'sanity'

export default defineType({
  name: 'trendSection',
  title: 'Trend Section',
  type: 'object',
  fieldsets: [
    { name: 'landing', title: 'Intro Page', options: { collapsible: true, collapsed: true } },
    { name: 'data', title: 'Data Module', options: { collapsible: true, collapsed: true } },
    { name: 'hubs', title: 'Inside the Hubs (Lovie)', options: { collapsible: true, collapsed: true } },
    { name: 'tips', title: 'Tips Module', options: { collapsible: true, collapsed: true } },
    { name: 'quotes', title: 'Expert Quotes', options: { collapsible: true, collapsed: true } },
    { name: 'video', title: 'Video Module', options: { collapsible: true, collapsed: true } },
    { name: 'images', title: 'Images', options: { collapsible: true, collapsed: true } },
    { name: 'winners', title: 'Winner Lists (Telly)', options: { collapsible: true, collapsed: true } },
    { name: 'judgePopup', title: 'Judge Quote Popup (Telly)', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    { name: 'enabled', title: 'Enabled', type: 'boolean', initialValue: true, description: 'Show or hide this entire trend' },
    { name: 'trendTitle', title: 'Title', type: 'string', validation: (r) => r.required(), fieldset: 'landing' },
    { name: 'railLabel', title: 'Rail Label (Telly)', type: 'string', description: 'Short label for this trend\'s group header in the left-hand StreamProgressRail — falls back to Title if left blank. Keep it short so it never wraps there (e.g. "Channel Surfing" instead of "Channel Surfing: What\'s Stopping Our Scroll").', fieldset: 'landing' },
    {
      name: 'accentColor',
      title: 'Accent Color',
      type: 'string',
      description: 'Used in the Anthem vertical layout for accent dividers and stats',
      options: {
        list: [
          { title: 'Anthem Red', value: '#8C001C' },
          { title: 'Anthem Purple', value: '#D17DD0' },
          { title: 'Anthem Blue', value: '#066DBA' },
          { title: 'Anthem Green', value: '#00B469' },
          { title: 'Anthem Moss', value: '#21261A' },
        ],
      },
      fieldset: 'landing',
    },

    // Module order — drag to reorder how modules appear in the report
    {
      name: 'moduleOrder',
      title: 'Module Order',
      type: 'array',
      description: 'Drag to reorder how modules appear in the report.',
      of: [{
        type: 'object',
        fields: [
          {
            name: 'module',
            title: 'Module',
            type: 'string',
            options: { list: [
              { title: 'Data Module', value: 'data' },
              { title: 'Tips Module', value: 'tips' },
              { title: 'Expert Quotes', value: 'quotes' },
              { title: 'Video Module', value: 'video' },
              { title: 'Project Cards (Anthem)', value: 'projects' },
            ]},
            validation: (r) => r.required(),
          },
        ],
        preview: {
          select: { module: 'module' },
          prepare({ module }) {
            const labels: Record<string, string> = { data: 'Data Module', tips: 'Tips Module', quotes: 'Expert Quotes', video: 'Video Module', projects: 'Project Cards (Anthem)' }
            return { title: labels[module] || module }
          },
        },
      }],
      initialValue: [
        { _type: 'object', module: 'data' },
        { _type: 'object', module: 'quotes' },
        { _type: 'object', module: 'video' },
      ],
    },

    // Landing Page
    { name: 'trendBody', title: 'Body', type: 'array', of: [{ type: 'block' }], fieldset: 'landing' },
    { name: 'showFeaturedProjects', title: 'Show Featured Projects', type: 'boolean', initialValue: true, fieldset: 'landing' },
    { name: 'featuredProjects', title: 'Featured Projects', type: 'array', of: [{ type: 'featuredProject' }], hidden: ({ parent }) => parent?.showFeaturedProjects === false, fieldset: 'landing' },

    // Data Module
    { name: 'showData', title: 'Show Data Module', type: 'boolean', initialValue: false, description: 'Toggle the data/stats phase', fieldset: 'data' },
    { name: 'dataEyebrow', title: 'Data Eyebrow', type: 'string', description: 'Small label above the headline (e.g. "What Judges Said")', hidden: ({ parent }) => parent?.showData === false, fieldset: 'data' },
    { name: 'dataHeadline', title: 'Data Headline', type: 'string', hidden: ({ parent }) => parent?.showData === false, fieldset: 'data' },
    { name: 'dataSubheadline', title: 'Data Subheadline', type: 'text', rows: 2, description: 'Anthem reports: wrap words in **double asterisks** to highlight them in yellow.', hidden: ({ parent }) => parent?.showData === false, fieldset: 'data' },
    { name: 'dataContext', title: 'Data Context Line (legacy)', type: 'string', hidden: () => true },
    { name: 'dataStats', title: 'Data Stats', type: 'array', of: [{ type: 'dataStat' }], description: 'Percentage bars shown in the data module', hidden: ({ parent }) => parent?.showData === false, fieldset: 'data' },

    // Inside the Hubs (Lovie) — three-column country breakdown
    { name: 'showInsideTheHubs', title: 'Show Inside the Hubs', type: 'boolean', initialValue: false, description: 'Lovie reports only. Adds a Spain / Italy / Portugal breakdown alongside this trend.', fieldset: 'hubs' },
    { name: 'insideTheHubs', title: 'Inside the Hubs', type: 'insideTheHubs', hidden: ({ parent }) => parent?.showInsideTheHubs === false, fieldset: 'hubs' },

    // Tips Module — titled numbered list. Used for "Tips for Success"
    // beats in the Shared Influence report (and any other titled
    // short-list callout).
    { name: 'showTips', title: 'Show Tips Module', type: 'boolean', initialValue: false, description: 'Toggle a titled numbered list (e.g. "Tips for Success").', fieldset: 'tips' },
    { name: 'tipsTitle', title: 'Tips Title', type: 'string', description: 'e.g. "Tips for Success", "Best Practices", "Key Takeaways"', hidden: ({ parent }) => parent?.showTips === false, fieldset: 'tips' },
    {
      name: 'tipsItems',
      title: 'Tips Items',
      type: 'array',
      of: [{ type: 'text', rows: 2 }],
      description: 'Short bullet-length statements. Rendered as a numbered list.',
      hidden: ({ parent }) => parent?.showTips === false,
      fieldset: 'tips',
    },

    // Expert Quotes
    { name: 'showQuotes', title: 'Show Expert Quotes', type: 'boolean', initialValue: true, fieldset: 'quotes' },
    { name: 'expertQuotes', title: 'Expert Quotes', type: 'array', of: [{ type: 'expertQuote' }], hidden: ({ parent }) => parent?.showQuotes === false, fieldset: 'quotes' },

    // Video Module
    { name: 'showVideo', title: 'Show Video Module', type: 'boolean', initialValue: false, fieldset: 'video' },
    { name: 'videoFeatureLabel', title: 'Feature Label', type: 'string', description: 'Optional eyebrow above the video (e.g. "Standouts from the Mediterranean")', hidden: ({ parent }) => parent?.showVideo === false, fieldset: 'video' },
    { name: 'trendVideo', title: 'Standout Media (primary)', type: 'trendVideo', hidden: ({ parent }) => parent?.showVideo === false, fieldset: 'video' },
    { name: 'secondaryStandout', title: 'Standout Media (secondary)', type: 'trendVideo', description: 'Optional second standout. Used when a trend has two standout modules (e.g. Nordics Trend 03 with Norlys + OK App).', hidden: ({ parent }) => parent?.showVideo === false, fieldset: 'video' },
    { name: 'videoType', title: 'Video Type (legacy)', type: 'string', hidden: () => true },
    { name: 'videoUrl', title: 'Video URL (legacy)', type: 'string', hidden: () => true },

    // Images
    { name: 'sectionImages', title: 'Images', type: 'array', of: [{ type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] }], fieldset: 'images' },

    // Winner Lists (Telly) — ranked lists of winning organizations/
    // creators with an optional social-proof stat. Other properties
    // leave showWinnerLists off, so this never appears in their render
    // path; Telly's ReportView branch reads it per trendSection.
    { name: 'showWinnerLists', title: 'Show Winner Lists', type: 'boolean', initialValue: false, description: 'Telly only — toggle one or more ranked winner lists for this trend/section.', fieldset: 'winners' },
    { name: 'winnerLists', title: 'Winner Lists', type: 'array', of: [{ type: 'winnerList' }], hidden: ({ parent }) => parent?.showWinnerLists === false, fieldset: 'winners' },
    {
      name: 'quoteInsertAfterListIndex',
      title: 'Quote Position Among Winner Lists',
      type: 'number',
      description: 'Telly only — where the "What Our Community Is Saying" quote block appears relative to the winner lists above. Leave blank (or 0) to show it before all lists. Set to 1 to show it after the first list, 2 after the second, etc.',
      hidden: ({ parent }) => parent?.showWinnerLists === false,
      fieldset: 'winners',
    },
    {
      name: 'showSharedVideoGuide',
      title: 'Share One Video Player Across All Winner Lists',
      type: 'boolean',
      initialValue: false,
      description: 'Telly only — instead of each winner list getting its own small preview pane, all the lists in this trend share one big sticky video player (muted autoplay preview on hover, no per-row pop-out). Used for Channel Surfing\'s four Top-5 lists.',
      hidden: ({ parent }) => parent?.showWinnerLists === false,
      fieldset: 'winners',
    },
    {
      name: 'statDisplay',
      title: 'Shared Video Guide Stat Style',
      type: 'string',
      options: {
        list: [
          { title: 'Donut bars (one question, multiple answers)', value: 'donut' },
          { title: 'Big-number highlights (several standalone stats)', value: 'highlights' },
        ],
      },
      initialValue: 'donut',
      description: 'Telly only — how the data stats module under the shared video player renders. "Donut bars" compares answers to one question (e.g. Channel Surfing\'s AI stat). "Big-number highlights" shows each Data Stat as its own large standalone percentage — use this when the stats are independent facts rather than answers to one question.',
      hidden: ({ parent }) => parent?.showSharedVideoGuide !== true || parent?.showData === false,
      fieldset: 'winners',
    },
    {
      name: 'statPersistOnceShown',
      title: 'Keep Stat Visible Once Shown',
      type: 'boolean',
      initialValue: false,
      description: 'Telly only — once the stat module scrolls into view, keep it visible for the rest of this trend\'s winner lists instead of hiding again when scrolling back up past its anchor list. Only applies when Stat Placement is "Sidebar".',
      hidden: ({ parent }) => parent?.showSharedVideoGuide !== true || parent?.statPlacement === 'inline',
      fieldset: 'winners',
    },
    {
      name: 'statPlacement',
      title: 'Stat Placement',
      type: 'string',
      options: {
        list: [
          { title: 'Sidebar (under the shared video player)', value: 'sidebar' },
          { title: 'Inline (horizontal row between winner lists)', value: 'inline' },
        ],
      },
      initialValue: 'sidebar',
      description: 'Telly only — "Sidebar" shows the stat module under the shared video player (it hides/shows as you scroll near its anchor list). "Inline" instead renders it as its own horizontal row in the main column, positioned between two winner lists via Stat Position Among Winner Lists — this keeps the sidebar short so the video player can keep tracking all the way to the end of the section.',
      hidden: ({ parent }) => parent?.showSharedVideoGuide !== true || parent?.showData === false,
      fieldset: 'winners',
    },
    {
      name: 'statInsertAfterListIndex',
      title: 'Stat Position Among Winner Lists',
      type: 'number',
      description: 'Telly only — where the inline stat row appears relative to the winner lists above (only used when Stat Placement is "Inline"). Leave blank (or 0) to show it before all lists. Set to 1 to show it after the first list, 2 after the second, etc.',
      hidden: ({ parent }) => parent?.showSharedVideoGuide !== true || parent?.statPlacement !== 'inline',
      fieldset: 'winners',
    },
    {
      name: 'sectionStatHeading',
      title: 'Section Stat Heading',
      type: 'string',
      description: 'Telly only — short line shown above the donut stat that renders right below this trend\'s sticky section bar, before its first winner list (e.g. "Microseries Are Reshaping Development"). Leave blank for no heading.',
      hidden: ({ parent }) => parent?.showWinnerLists === false,
      fieldset: 'winners',
    },
    {
      name: 'sectionStatValue',
      title: 'Section Stat Value',
      type: 'number',
      description: 'Telly only — percentage (0-100) for the donut stat below the sticky bar. Leave blank for no stat.',
      hidden: ({ parent }) => parent?.showWinnerLists === false,
      fieldset: 'winners',
    },
    {
      name: 'sectionStatCaption',
      title: 'Section Stat Caption',
      type: 'text',
      rows: 2,
      description: 'Telly only — supporting sentence beside the donut stat below the sticky bar, e.g. "believe microseries are changing how TV and online shows & series will be developed and distributed."',
      hidden: ({ parent }) => parent?.showWinnerLists === false,
      fieldset: 'winners',
    },

    // Judge Quote Popup (Telly) — an ad-break-style interstitial that
    // appears the first time a viewer scrolls into this trend section:
    // "Choose Your Telly Judge To Hear From" with 3 judges to pick from,
    // then the chosen quote displays and auto-dismisses after 5 seconds.
    { name: 'showJudgePopup', title: 'Show Judge Quote Popup', type: 'boolean', initialValue: false, description: 'Telly only — shows a "choose your judge" interstitial the first time a viewer scrolls into this section.', fieldset: 'judgePopup' },
    {
      name: 'judgePopupQuotes',
      title: 'Judge Choices (pick 3)',
      type: 'array',
      of: [{ type: 'expertQuote' }],
      description: 'Telly only — the 3 judges offered in this section\'s popup. To avoid repeats, check which judges have already been used in earlier sections before picking here.',
      hidden: ({ parent }) => parent?.showJudgePopup !== true,
      fieldset: 'judgePopup',
    },

    // Content Slabs (Shared Influence — Option C repeatable-block pattern).
    // When populated, the Shared Influence renderer prefers this field
    // over the legacy body/quotes/video fields above. Editors compose
    // each slab as a 2-column layout with any combination of blocks
    // (body, header, audience, quote, video, tips).
    {
      name: 'contentSlabs',
      title: 'Content Slabs (Shared Influence)',
      type: 'array',
      of: [{ type: 'siContentSlab' }],
      description: 'Two-column slabs composed from reusable content blocks. Used by the Shared Influence report; other templates ignore this field.',
    },
  ],
  preview: {
    select: { title: 'trendTitle', enabled: 'enabled' },
    prepare({ title, enabled }) {
      return { title: `${enabled === false ? '🚫 ' : ''}${title || 'Untitled Trend'}` }
    },
  },
})
