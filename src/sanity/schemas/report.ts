import { defineType, type FieldDefinition } from 'sanity'
import { gateStyleField, mapCopyField } from './mapCopy'

export default defineType({
  name: 'report',
  title: 'Annual Report',
  type: 'document',
  groups: [
    { name: 'core', title: 'Settings', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'intro', title: 'Intro & Hero' },
    { name: 'letter', title: 'Welcome Letter' },
    { name: 'carousel', title: 'Hero Carousel' },
    { name: 'byTheNumbers', title: 'By the Numbers', hidden: ({ document }) => document?.template === 'vertical' },
    { name: 'howWeJudge', title: 'How We Judge', hidden: ({ document }) => document?.template === 'vertical' },
    { name: 'trendIntro', title: 'Trend Intro' },
    { name: 'advice', title: 'Advice', hidden: ({ document }) => document?.property !== 'anthem' || document?.template !== 'horizontal' },
    { name: 'keyFindings', title: 'Key Findings' },
    { name: 'sectionCovers', title: 'Section Covers' },
    { name: 'trends', title: 'Trends' },
    { name: 'takeaways', title: 'Takeaways (Lovie)' },
    { name: 'thankYou', title: 'Thank You' },
    { name: 'signup', title: 'Signup Form' },
    { name: 'analytics', title: 'Analytics' },
    { name: 'credits', title: 'Credits' },
    { name: 'footer', title: 'Footer' },
    { name: 'tellyAbout', title: 'About Page (Telly)', hidden: ({ document }) => document?.property !== 'telly' },
    { name: 'tellyFacts', title: 'Facts Page (Telly)', hidden: ({ document }) => document?.property !== 'telly' },
    { name: 'tellyJudgeInsights', title: 'Judge Insights (Telly)', hidden: ({ document }) => document?.property !== 'telly' },
    // Interactive Map template only: all of the report's text (see ./mapCopy.ts).
    { name: 'interactiveMap', title: 'Interactive Map', hidden: ({ document }) => document?.template !== 'map' },
  ],
  fields: [
    // Core / Settings
    { name: 'year', title: 'Year', type: 'number', validation: (r) => r.required(), group: 'core' },
    { name: 'title', title: 'Title', type: 'string', validation: (r) => r.required(), group: 'core' },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required(), group: 'core' },
    {
      name: 'status',
      title: 'Status',
      type: 'string',
      options: { list: ['draft', 'live'] },
      initialValue: 'draft',
      group: 'core',
    },
    {
      name: 'property',
      title: 'Property (brand)',
      type: 'string',
      description: 'Drives branding (logo, palette). Independent of layout template.',
      options: {
        list: [
          { title: 'Webby', value: 'webby' },
          { title: 'Anthem', value: 'anthem' },
          { title: 'Telly', value: 'telly' },
          { title: 'Lovie', value: 'lovie' },
          { title: 'Communicator', value: 'communicator' },
        ],
      },
      initialValue: 'webby',
      group: 'core',
    },
    {
      name: 'template',
      title: 'Layout Template',
      type: 'string',
      description:
        'Picks the layout/scroll pattern. Horizontal = Webby-style snap-scroll trend slides. Vertical = Anthem-style top-to-bottom scroll. Independent of brand.',
      options: {
        list: [
          { title: 'Horizontal (Webby-style)', value: 'horizontal' },
          { title: 'Vertical (Anthem-style)', value: 'vertical' },
          { title: 'Interactive Map', value: 'map' },
        ],
      },
      initialValue: 'horizontal',
      validation: (r) => r.required(),
      group: 'core',
    },

    // SEO
    { name: 'metaTitle', title: 'Meta Title', type: 'string', group: 'seo' },
    { name: 'metaDescription', title: 'Meta Description', type: 'text', rows: 3, group: 'seo' },
    { name: 'shareImage', title: 'Share Image', type: 'image', group: 'seo' },

    // Intro & Hero
    { name: 'heroHeadline', title: 'Hero Headline', type: 'string', group: 'intro', description: 'e.g. "Webby 30: In Review" — use \\n for line break' },
    { name: 'heroSubtitle', title: 'Hero Subtitle', type: 'string', group: 'intro', description: 'e.g. "A deeper look into the 30th Annual Webby Awards"' },
    { name: 'heroButtonText', title: 'Hero Button Text', type: 'string', group: 'intro', initialValue: 'See The Report' },
    { name: 'headerImage', title: 'Header Image / Logo', type: 'image', options: { hotspot: true }, group: 'intro' },

    // Welcome Letter
    { name: 'letterBody', title: 'Welcome Letter', type: 'array', of: [{ type: 'block' }], group: 'letter' },
    { name: 'letterAuthors', title: 'Letter Authors', type: 'array', of: [{ type: 'letterAuthor' }], group: 'letter' },
    // Nordics-only: the big editorial hook shown above the Welcome
    // Letter body (e.g. "Small Markets. Global Infrastructure."). Other
    // reports ignore this field.
    { name: 'nordicsHook', title: 'Opening Hook (Nordics)', type: 'string', group: 'letter', description: 'Big editorial line shown above the Welcome Letter body on the Nordics report only.' },

    // Carousel
    { name: 'carouselImages', title: 'Image Carousel', type: 'array', of: [{ type: 'carouselImage' }], group: 'carousel' },

    // By the Numbers
    { name: 'byTheNumbersEyebrow', title: 'Section Eyebrow', type: 'string', group: 'byTheNumbers', description: 'e.g. "Webby 30: By the Numbers"' },
    { name: 'byTheNumbersStatement', title: 'Statement (Rich Text)', type: 'array', of: [{ type: 'block' }], group: 'byTheNumbers', description: 'The big headline statement. Use bold for colored highlights.' },
    { name: 'entryStats', title: 'Entry Stats', type: 'array', of: [{ type: 'heroStat' }], group: 'byTheNumbers', description: 'The 4 stat blocks (entries, countries, states, nominees)' },
    { name: 'globalStats', title: 'Global Stats (legacy)', type: 'array', of: [{ type: 'heroStat' }], group: 'byTheNumbers', hidden: () => true },
    { name: 'webbyHistory', title: 'Webby History Text (legacy)', type: 'text', rows: 5, group: 'byTheNumbers', hidden: () => true },

    // How We Judge
    { name: 'howWeJudgeHeading', title: 'Section Heading', type: 'string', group: 'howWeJudge', description: 'e.g. "All work is reviewed by the International Academy of Digital Arts & Sciences."' },
    { name: 'iadasDescription', title: 'IADAS Description', type: 'text', rows: 5, group: 'howWeJudge' },
    { name: 'iadasStats', title: 'IADAS Stats', type: 'array', of: [{ type: 'heroStat' }], group: 'howWeJudge', description: 'e.g. 3,300+ Members, 77 Countries, 1998 Founded' },
    { name: 'iadasLogo', title: 'IADAS Logo', type: 'image', group: 'howWeJudge' },
    { name: 'iadasCardTitle', title: 'IADAS Card Title', type: 'string', group: 'howWeJudge', description: 'e.g. "International Academy of Digital Arts & Sciences"' },
    { name: 'iadasCardDescription', title: 'IADAS Card Description', type: 'string', group: 'howWeJudge' },
    { name: 'iadasCardUrl', title: 'IADAS Card URL', type: 'url', group: 'howWeJudge' },
    { name: 'auditorLogo', title: 'Auditor Logo (e.g. KPMG)', type: 'image', group: 'howWeJudge' },
    { name: 'auditorCardTitle', title: 'Auditor Card Title', type: 'string', group: 'howWeJudge', description: 'e.g. "Official Tabulation Consultant"' },
    { name: 'auditorCardDescription', title: 'Auditor Card Description', type: 'string', group: 'howWeJudge' },
    { name: 'auditorCardUrl', title: 'Auditor Card URL', type: 'url', group: 'howWeJudge' },

    // Trend Intro (gateway slide before trends)
    { name: 'trendIntroEyebrow', title: 'Eyebrow', type: 'string', group: 'trendIntro', description: 'e.g. "About The Trends"' },
    { name: 'trendIntroHeadline', title: 'Headline', type: 'string', group: 'trendIntro' },
    { name: 'trendIntroBody', title: 'Body', type: 'array', of: [{ type: 'block' }], group: 'trendIntro' },
    { name: 'trendIntroStats', title: 'Stats', type: 'array', of: [{ type: 'dataStat' }], group: 'trendIntro', description: 'Percentage bars (same as trend data modules)' },
    // Anthem horizontal (6th Annual Anthem report): big headers with one-line descriptions, and a pull quote, on the trends-intro slide.
    {
      name: 'trendIntroHighlights',
      title: 'Highlights (Anthem)',
      type: 'array',
      group: 'trendIntro',
      description: 'Big headers with a one-line description each (e.g. "Measurable Impact").',
      hidden: ({ document }) => document?.property !== 'anthem',
      of: [{ type: 'object', name: 'trendIntroHighlight', fields: [{ name: 'title', title: 'Header', type: 'string' }, { name: 'description', title: 'One-line description', type: 'string' }], preview: { select: { title: 'title', subtitle: 'description' } } }],
    },
    { name: 'trendIntroQuote', title: 'Pull Quote (Anthem)', type: 'text', rows: 3, group: 'trendIntro', hidden: ({ document }) => document?.property !== 'anthem' },
    { name: 'trendIntroQuoteAttribution', title: 'Pull Quote Attribution (Anthem)', type: 'string', group: 'trendIntro', description: 'e.g. "Trovon Williams, SVP, Marketing and Communications, NAACP"', hidden: ({ document }) => document?.property !== 'anthem' },
    // Anthem horizontal: "Advice for Future Projects" slide before the closing page.
    { name: 'adviceEyebrow', title: 'Eyebrow', type: 'string', group: 'advice' },
    { name: 'adviceHeadline', title: 'Headline', type: 'string', group: 'advice' },
    { name: 'adviceIntro', title: 'Intro', type: 'text', rows: 2, group: 'advice' },
    {
      name: 'adviceItems',
      title: 'Advice Items',
      type: 'array',
      group: 'advice',
      of: [{ type: 'object', name: 'adviceItem', fields: [{ name: 'title', title: 'Lead-in (bold)', type: 'string' }, { name: 'body', title: 'Text', type: 'text', rows: 3 }], preview: { select: { title: 'title', subtitle: 'body' } } }],
    },
    { name: 'trendIntroCta', title: 'CTA Button Text', type: 'string', group: 'trendIntro', initialValue: 'SEE THE TRENDS', description: 'Button that starts the trend journey' },

    // Key Findings (Anthem vertical template — preview grid above section 01)
    { name: 'keyFindingsEyebrow', title: 'Eyebrow (Telly)', type: 'string', group: 'keyFindings', description: 'Small label above the intro paragraph, which now sits above the Heading instead of below it (Telly only) — e.g. "Inside The Report". Leave blank to hide.' },
    { name: 'keyFindingsHeading', title: 'Heading', type: 'string', group: 'keyFindings', description: 'Defaults to "Just Released" if left blank.' },
    { name: 'keyFindingsSubtitle', title: 'Subtitle', type: 'text', rows: 8, group: 'keyFindings', description: 'Telly renders this above the Heading (with the Eyebrow) rather than below it. Leave a blank line between paragraphs to split it into several. Defaults to "Fresh off the presses — four trends just added to the 2026 guide. Tap in to start." if left blank.' },
    { name: 'keyFindingsCta', title: 'Closing CTA (Telly)', type: 'array', of: [{ type: 'block' }], group: 'keyFindings', description: 'Optional short sentence appended after the Subtitle paragraph (Telly only) — e.g. an entry-deadline nudge. Select a word and use the link tool to hyperlink it.' },
    { name: 'keyFindings', title: 'Key Findings', type: 'array', of: [{ type: 'keyFinding' }], group: 'keyFindings', description: 'Top-of-report navigation grid (typically 4 items)' },

    // Section Covers — new unlimited-length list. Newer reports (e.g.
    // Anthem Shared Influence) use this list. Older reports (e.g. the
    // 2026 State of Social Impact) still read from the legacy per-slot
    // fields below.
    {
      name: 'sectionCovers',
      title: 'Section Covers',
      type: 'array',
      of: [{ type: 'sectionCover' }],
      group: 'sectionCovers',
      description: 'Reorderable list of section cover pages. Add one entry per section (typically 4–6 items).',
    },

    // Legacy per-slot section covers (Anthem vertical template — 01, 02,
    // 03, 04). Hidden in Studio when the new `sectionCovers` array has
    // entries so newer reports get a clean UI; kept in the schema so
    // published data on existing reports (2026 State of Social Impact)
    // continues to render.
    { name: 'section01Cover', title: 'Section 01 Cover (legacy)', type: 'sectionCover', group: 'sectionCovers', hidden: ({ parent }) => Array.isArray((parent as { sectionCovers?: unknown[] })?.sectionCovers) && ((parent as { sectionCovers?: unknown[] }).sectionCovers?.length ?? 0) > 0 },
    { name: 'section02Cover', title: 'Section 02 Cover (legacy)', type: 'sectionCover', group: 'sectionCovers', hidden: ({ parent }) => Array.isArray((parent as { sectionCovers?: unknown[] })?.sectionCovers) && ((parent as { sectionCovers?: unknown[] }).sectionCovers?.length ?? 0) > 0 },
    { name: 'section03Cover', title: 'Section 03 Cover (legacy)', type: 'sectionCover', group: 'sectionCovers', hidden: ({ parent }) => Array.isArray((parent as { sectionCovers?: unknown[] })?.sectionCovers) && ((parent as { sectionCovers?: unknown[] }).sectionCovers?.length ?? 0) > 0 },
    { name: 'section04Cover', title: 'Section 04 Cover (legacy)', type: 'sectionCover', group: 'sectionCovers', hidden: ({ parent }) => Array.isArray((parent as { sectionCovers?: unknown[] })?.sectionCovers) && ((parent as { sectionCovers?: unknown[] }).sectionCovers?.length ?? 0) > 0 },

    // Trends
    { name: 'trendSections', title: 'Trend Sections', type: 'array', of: [{ type: 'trendSection' }], group: 'trends' },

    // Takeaways (Lovie vertical template — 5 numbered conclusions after the final trend)
    { name: 'lovieTakeaways', title: 'Takeaways (Lovie)', type: 'array', of: [{ type: 'lovieTakeaway' }], group: 'takeaways', description: 'Numbered conclusions shown after the trends. Typically 5 items.' },

    // Thank You
    { name: 'thankYouEyebrow', title: 'Eyebrow', type: 'string', group: 'thankYou', description: 'e.g. "Thank You"' },
    { name: 'thankYouHeading', title: 'Heading', type: 'string', group: 'thankYou' },
    { name: 'thankYouBody', title: 'Body', type: 'array', of: [{ type: 'block' }], group: 'thankYou' },
    { name: 'thankYouLinkEyebrow', title: 'Link Card Eyebrow', type: 'string', group: 'thankYou', description: 'e.g. "Learn More"' },
    { name: 'thankYouLinkTitle', title: 'Link Card Title', type: 'string', group: 'thankYou' },
    { name: 'thankYouLinkDescription', title: 'Link Card Description', type: 'string', group: 'thankYou' },
    { name: 'thankYouLinkUrl', title: 'Link Card URL', type: 'url', group: 'thankYou' },
    { name: 'thankYouCtaEyebrow', title: 'CTA Card Eyebrow (Anthem)', type: 'string', group: 'thankYou', description: 'Small label above the CTA card title, e.g. "Join the Academy"', hidden: ({ document }) => document?.property !== 'anthem' },
    { name: 'thankYouCtaTitle', title: 'CTA Card Title', type: 'string', group: 'thankYou', description: 'e.g. "Get in Touch"' },
    { name: 'thankYouCtaDescription', title: 'CTA Card Description', type: 'string', group: 'thankYou' },
    { name: 'thankYouCtaUrl', title: 'CTA Card URL', type: 'url', group: 'thankYou' },

    // Signup Form
    {
      name: 'signupGateEnabled',
      title: 'Show Signup Form',
      type: 'boolean',
      description: 'When on, visitors see a signup form before viewing the report. When off, "Explore the report" takes them straight in. Applies to both Webby and Anthem report templates.',
      initialValue: true,
      group: 'signup',
    },
    // Interactive Map reports: sign up before the report, or after a free preview (see ./mapCopy.ts).
    gateStyleField as unknown as FieldDefinition,
    { name: 'signupTitle', title: 'Form Title', type: 'text', rows: 2, group: 'signup', description: 'Supports line breaks. e.g. "Welcome to the\\n30th Annual Webby Awards"' },
    { name: 'signupSubhead', title: 'Form Subhead', type: 'text', rows: 2, group: 'signup', description: 'e.g. "Please provide us with some basic info..."' },
    { name: 'formFields', title: 'Signup Form Fields', type: 'array', of: [{ type: 'formField' }], group: 'signup' },
    { name: 'submitButtonText', title: 'Submit Button Text', type: 'string', initialValue: 'Access Report', group: 'signup' },
    { name: 'successMessage', title: 'Success Message', type: 'text', group: 'signup' },
    { name: 'specifier', title: 'CIO Specifier', type: 'string', group: 'signup', description: 'e.g. "Trend Report 2026" — sent to Customer.io on signup as the `specifier` event attribute. Set manually per report.' },

    // Analytics
    { name: 'gaTrackingId', title: 'GA Tracking ID', type: 'string', group: 'analytics' },
    { name: 'facebookPixelId', title: 'Facebook Pixel ID', type: 'string', group: 'analytics' },
    { name: 'googleAdsId', title: 'Google Ads ID', type: 'string', group: 'analytics' },
    { name: 'segmentWriteKey', title: 'Segment Write Key', type: 'string', group: 'analytics', description: 'Website (Analytics.js) source write key from app.segment.com. Same key for every report under this property.' },

    // Footer
    { name: 'footerLinks', title: 'Footer Links', type: 'array', of: [{ type: 'footerLink' }], group: 'footer', hidden: ({ document }) => document?.template === 'vertical' },
    { name: 'sponsorLogos', title: 'Sponsor Logos', type: 'array', of: [{ type: 'image' }], group: 'footer', hidden: ({ document }) => document?.template === 'vertical' },
    { name: 'ceremonyDetails', title: 'Ceremony Details', type: 'array', of: [{ type: 'block' }], group: 'footer', hidden: ({ document }) => document?.template === 'vertical' },

    // Anthem footer fields (vertical template) — populated now, component refactor pending design
    { name: 'footerEyebrow', title: 'Footer Eyebrow', type: 'string', group: 'footer', description: 'e.g. "About the Anthem Awards"' },
    { name: 'footerHeadline', title: 'Footer Headline', type: 'string', group: 'footer', description: 'e.g. "Set the New Standard for Good"' },
    { name: 'footerSubhead', title: 'Footer Subhead / CTA Copy', type: 'text', rows: 2, group: 'footer', description: 'e.g. "Enter Your Work before the Early Entry Deadline on May 22nd"' },
    { name: 'footerCtaUrl', title: 'Footer CTA URL', type: 'url', group: 'footer', description: 'e.g. https://www.anthemawards.com/' },
    { name: 'footerBody', title: 'Footer Body', type: 'array', of: [{ type: 'block' }], group: 'footer', description: 'Long-form description and partner list' },

    // Credits (Anthem vertical template — closing credits page)
    { name: 'creditsCreatedBy', title: 'Created By', type: 'array', of: [{ type: 'creditPerson' }], group: 'credits', description: 'Internal team members who built the report' },
    { name: 'creditsContributors', title: 'Contributors', type: 'array', of: [{ type: 'creditPerson' }], group: 'credits', description: 'External contributors / quoted experts' },

    // About Page (Telly only) — the "About The Telly Awards" page that
    // follows the hero, before the Welcome Letter.
    { name: 'aboutEyebrow', title: 'Eyebrow', type: 'string', initialValue: 'About', group: 'tellyAbout' },
    { name: 'aboutHeading', title: 'Heading', type: 'string', initialValue: 'About The Telly Awards', group: 'tellyAbout' },
    { name: 'aboutBody', title: 'Body', type: 'array', of: [{ type: 'block' }], group: 'tellyAbout' },
    { name: 'aboutLogo', title: 'Logo', type: 'image', group: 'tellyAbout', description: 'Optional — falls back to the Telly wordmark already shipped in /public/telly.' },

    // Facts Page (Telly only)
    { name: 'factsEntryCount', title: 'Entry Count', type: 'string', description: 'e.g. "13,876"', group: 'tellyFacts' },
    { name: 'factsEntryLabel', title: 'Entry Count Label', type: 'string', initialValue: 'Entries This Season', group: 'tellyFacts' },
    { name: 'factsJudgeCount', title: 'Judge Count', type: 'string', description: 'e.g. "575"', group: 'tellyFacts' },
    { name: 'factsJudgeLabel', title: 'Judge Count Label', type: 'string', initialValue: 'Judging Council Members', group: 'tellyFacts' },
    { name: 'factsTopTitlesHeading', title: 'Top Titles Heading', type: 'string', group: 'tellyFacts' },
    { name: 'factsTopTitles', title: 'Top Titles', type: 'array', of: [{ type: 'string' }], description: 'Ranked list, e.g. the top job titles of winning entrants.', group: 'tellyFacts' },
    { name: 'factsTopCitiesNationalHeading', title: 'Top National Cities Heading', type: 'string', group: 'tellyFacts' },
    { name: 'factsTopCitiesNational', title: 'Top National Cities', type: 'array', of: [{ type: 'string' }], group: 'tellyFacts' },
    { name: 'factsTopCitiesInternationalHeading', title: 'Top International Cities Heading', type: 'string', group: 'tellyFacts' },
    { name: 'factsTopCitiesInternational', title: 'Top International Cities', type: 'array', of: [{ type: 'string' }], group: 'tellyFacts' },

    // Judge Insights (Telly only) — standalone "Insights from the Season"
    // page, independent of any single trend.
    { name: 'judgeInsightsEyebrow', title: 'Eyebrow', type: 'string', initialValue: 'Insights From The Season', group: 'tellyJudgeInsights' },
    { name: 'judgeInsightsHeading', title: 'Heading', type: 'string', group: 'tellyJudgeInsights' },
    { name: 'judgeQuotes', title: 'Judge Quotes', type: 'array', of: [{ type: 'expertQuote' }], group: 'tellyJudgeInsights' },

    // Interactive Map copy (text only; empty fields fall back to the text in code).
    // Plain object (so node tests can load it); typed here for defineType.
    mapCopyField as unknown as FieldDefinition,
  ],
  orderings: [
    { title: 'Year (Newest)', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', year: 'year', status: 'status', property: 'property' },
    prepare({ title, year, status, property }) {
      return { title: `${title} (${year})`, subtitle: `${property || 'webby'} — ${status}` }
    },
  },
})
