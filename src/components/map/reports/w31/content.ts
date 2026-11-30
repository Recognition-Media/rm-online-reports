import type { MapContent } from '../../types'

// ALL COPY for the W31 report. Edit text here; components hold none.
// Moves into Sanity fields in Phase 3.

export const content: MapContent = {
  logo: { src: '/map/w31/webby-logo-black.svg', alt: 'The Webby Awards' },
  logoOnDark: { src: '/map/w31/webby-logo-beige.svg' },
  reportTitle: 'By Popular Demand',
  landing: {
    headline: ['By', 'Popular', 'Demand'],
    subtitle: 'A report on what makes work memorable on the Internet in 2026, by The Webby Awards',
    cta: 'See What Stuck',
    nav: [
      {
        label: 'About the Report',
        panel: {
          title: 'About the Report',
          body: [
            'TKTK: what the report is and why The Webby Awards made it.',
            'TKTK: who we asked (Internet Memory Project events and Webby Judges) and how the answers were read.',
            'TKTK: how to explore the report.',
            // How to read the field (moved here from the old tour intro).
            'How to read the field: each shape is one reason people gave for why something stuck. Its size shows how many answers led with that reason.',
            'Warm colors are Meaning, the human insight, feeling or point of view behind the work; cool colors are Form, the shape and execution that carry it. Shapes in the same color belong to the same family of reasons.',
          ],
        },
      },
      { label: 'Enter the 31st Webbys', href: 'https://www.webbyawards.com/' },
    ],
  },
  tickerLabel: 'What Stuck on the Internet This Year?',
  ticker: [
    { text: "'Punch' the baby monkey", color: 'var(--w31-orange)' },
    { text: "Bad Bunny's Super Bowl halftime", color: 'var(--w31-blue)' },
    { text: 'GAP x KATSEYE', color: 'var(--w31-yellow)' },
    { text: 'Jimothy the raccoon', color: 'var(--w31-forest)' },
    { text: 'Subway Takes', color: 'var(--w31-pink)' },
    { text: 'Fat Bear Week', color: 'var(--w31-blue-light)' },
    { text: 'Mariah opening Christmas season', color: 'var(--w31-green)' },
    { text: 'Las Culturistas x Nicole Kidman', color: 'var(--w31-yellow)' },
    { text: 'M&S store deep-dives', color: 'var(--w31-forest)' },
    { text: "Yung Lean 'Storm'", color: 'var(--w31-orange)' },
    { text: "Jacquemus x Simon's grandma", color: 'var(--w31-blue)' },
  ],
  gate: {
    title: 'Get By Popular Demand',
    subhead: "What people remembered from this year's Internet, why, and what Webby Judges think makes work last.",
    submit: 'See What Stuck',
  },
  // Context after sign-up, before the map. Copy from the narrative spine.
  intro: {
    question: {
      id: 'question',
      text: 'On an Internet overwhelmed with sameness,',
      payoff: 'what do we remember, and why?',
      subhead: 'Previously, knowing what audiences would respond to was a guessing game. Today, the guesswork is gone.',
      copy: [
        'Industries have become experts at optimizing creative work for engagement metrics. New tools have made it easier to recreate what already works, leaving an Internet culture that is fragmented but flat. Work on the Internet feels similar and more forgettable.',
        'The industry is now questioning what the numbers they have become experts at optimizing for really mean. So we set out to ask ourselves, and our community, **"on an Internet built to capture attention, what does it take to make work that isn\'t just seen but remembered?"**',
      ],
    },
    method: {
      id: 'method',
      title: 'Made With Collective Memories',
      lead: '400 people told us what stuck with them online this year, and why.',
      stats: [
        // 285 at Community Talks + 115 Webby Judges.
        { value: '400', label: 'Memories shared' },
        { value: '35', label: 'Community Talks' },
        // To confirm: city count (answers carry event names only).
        { value: '7', label: 'Cities' },
        // To confirm: Karam, Gerde, Lopez, Nderi, Wesnaes, Green.
        { value: '6', label: 'Expert Interviews' },
        { value: '18', label: 'Themes' },
      ],
      copy: [
        "The content of this report is the result of insights gathered during a community event tour and research done between July–November 2026. Participants contributed to 'By Popular Demand' either by being interviewed, attending one of 35 Community Talks across seven cities, or answering survey questions. 285 people and 115 Webby Judges answered one overlapping question: what is something from the Internet you still remember, and why?",
        "We then did a sentiment analysis of each answer, assigning one to three distinct themes from a set of 18, the most important first; themes sit in eight families and two groups, Meaning (what made the work matter) and Form (the shape that carried it). Percentages use each answer's first theme, so every answer counts once. This is an editorialized framework, not a measurement, so shares show direction rather than precision. The judge survey and six expert interviews supply the data and perspectives.",
      ],
    },
    framing: {
      headline: [
        { number: '400', words: 'memories.' },
        { number: '18', words: 'reasons they stuck.' },
      ],
      explainer:
        'Every shape is a theme people gave for why something stayed with them. The bigger the shape, the more often it came up. Warm-toned shapes are Meaning, what made the work matter. Cool-toned shapes are Form, the way it was made to hold meaning.',
      action: 'Click a shape to see the memories people shared.',
      sections:
        'Click a number to read the report, and explore how an Internet built to capture attention became harder to remember, and what Webby Judges say makes work last.',
      pill: 'Click a number to read the report. Click a shape to see why memories stuck.',
    },
  },
  // Stops around the map. ALL COPY BELOW IS PLACEHOLDER from the content outline; edit freely.
  stops: [
    {
      id: 'attention',
      number: '01',
      title: 'The Attention Trap',
      position: { x: 132, y: 300 },
      color: 'var(--w31-pink)',
      copy: [
        'It is easier than ever to grab consumers’ attention on the Internet but it is less clear what that actually gets brands in today’s ecosystem. That isn’t hyperbole; a Nielsen survey found that American adults consume about 10 hours of media per day. Culture is fragmented but flat, with attention split across platforms, niches, formats, and fandoms. Entire industries have optimized around engagement, reach, and virality.',
        'And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.',
      ],
      voice: {
        kind: 'video',
        video: {
          speaker: 'Lea Karam',
          role: 'Founder & CEO, Mindscope',
          length: '03:37',
          // Hosted in the reports Sanity project (uploaded via Studio: By Popular Demand → Trends → "W31 video upload (Trend 01)").
          // 480×480 web version. Swap for Vimeo/YouTube before launch if traffic warrants.
          src: 'https://cdn.sanity.io/files/za6m18kc/production/d673a4de309ca27b2764f61f3bf869e1e43baa0b.mp4',
          quote: "Because of this cognitive overload that we're all exposed to, humans have built sharper filters.",
        },
      },
      module: {
        type: 'slider',
        question: 'Compared with a few years ago, how hard is it to remember what you see online?',
        minLabel: 'Easier',
        maxLabel: 'Much harder',
        value: 69,
        valueLabel: 'Webby Judges rated it 69 out of 100.',
        lines: ['79% say it has become at least moderately harder.', '54% say significantly harder.'],
      },
    },
    {
      id: 'metrics',
      number: '02',
      title: 'When Metrics Lose Meaning',
      position: { x: 720, y: 110 },
      color: 'var(--w31-orange)',
      copy: ['Metrics were a gift to creative work. But once everyone optimizes for views, the view count says less and less. [Copy TK]'],
      voice: { kind: 'quote', quote: { text: 'Craft and effectiveness are not two sides of the same coin anymore.', name: 'Matheus Faustino', role: 'Creative Director, Monks' } },
      module: {
        type: 'split',
        headline: 57,
        headlineLabel: 'of Webby Judges have stopped treating views or likes as proof that work is good.',
        parts: [
          { label: 'Stopped, but still report on it', value: 34 },
          { label: 'Stopped, and changed how I work', value: 23 },
          { label: 'Still read it as evidence', value: 29 },
          { label: 'I never did', value: 14 },
        ],
      },
    },
    {
      id: 'optimization',
      number: '03',
      title: 'Optimization-Maxxing',
      position: { x: 1299, y: 300 },
      color: 'var(--w31-yellow)',
      copy: ['When everyone optimizes toward the same numbers, everyone arrives at the same work. [Copy TK]'],
      voice: { kind: 'quote', quote: { text: "We've gotten incredibly good at optimizing for what performs, which can also mean optimizing toward sameness.", name: 'Kaare Wesnaes', role: 'Head of Innovation, Ogilvy' } },
      module: {
        type: 'bars',
        bars: [
          { label: "AI for AI's sake", value: 27 },
          { label: 'Formulaic voice, look or format', value: 23 },
          { label: 'Influencer + celebrity formulas', value: 17 },
          { label: 'Trend-chasing', value: 16 },
        ],
      },
    },
    {
      id: 'signals',
      number: '04',
      title: 'What Are the Signals?',
      position: { x: 1295, y: 610 },
      color: 'var(--w31-blue)',
      copy: ['Judges agree a high view count proves one thing: the work was put in front of people. [Copy TK]'],
      voice: { kind: 'quote', quote: { text: 'The comment section has become one of the most valuable spaces in social.', name: 'Wangari Nderi', role: 'Group Brand, Digital & Communications Lead, Live54 Plus' } },
      module: {
        type: 'bars',
        bars: [
          { label: 'It was put in front of people', value: 69 },
          { label: 'People chose to watch it', value: 36 },
          { label: 'People stayed with it', value: 26 },
          { label: 'People got something out of it', value: 12 },
          { label: 'People will remember it', value: 9 },
        ],
      },
    },
    {
      id: 'listening',
      number: '05',
      title: 'Listening vs. Experimenting',
      position: { x: 720, y: 858 },
      color: 'var(--w31-green)',
      copy: ['Audience feedback still matters. The line to draw is between experimentation and optimization. [Copy TK]'],
      voice: {
        kind: 'video',
        video: {
          speaker: 'James Gerde',
          role: 'Artist & Filmmaker',
          quote: 'Everything I make starts from something that I like, and it always ends somewhere that I like.',
        },
      },
      module: { type: 'case', title: 'Case study: Vaseline Verified', body: '[TK] Listening to culture to build memory with an audience.' },
    },
    {
      id: 'meaning',
      number: '06',
      title: 'Meaning',
      color: 'var(--w31-orange)',
      ring: false,
      panel: 'pole:meaning',
      copy: [],
    },
    {
      id: 'form',
      number: '07',
      title: 'Form',
      color: 'var(--w31-blue)',
      ring: false,
      panel: 'pole:form',
      copy: [],
    },
    {
      id: 'takeaways',
      number: '08',
      title: 'Takeaways',
      position: { x: 91, y: 610 },
      color: 'var(--w31-watermelon)',
      copy: [],
      module: {
        type: 'takeaways',
        title: 'How to make memorable work in an attention economy',
        items: [
          { headline: 'Stop treating reach as memory.', line: 'Views prove distribution, not that anyone will remember.' },
          { headline: 'Listen for meaning, not formats.', line: "Use feedback to find what moves people, not to copy last week's winner." },
          { headline: 'Lead with a feeling.', line: "A laugh, a feeling, a new way of seeing: that's what people carry with them." },
          { headline: 'Give it a shape people can hold.', line: 'A ritual, a character, a world makes meaning easy to return to.' },
        ],
      },
    },
  ],
  tour: {
    hint: 'Click a section to explore',
    prev: 'Previous section',
    next: 'Next section',
    aria: 'Report sections',
  },
  labels: {
    ringEyebrow: 'Trend',
    ringAria: 'Report sections',
    close: 'Close',
    prevStop: 'Previous',
    nextStop: 'Next',
    videoSoon: 'Video coming soon',
    playVideo: 'Play video',
    watchVideo: 'Watch video',
    pauseVideo: 'Pause',
  },
}

/** MEANING / FORM drawer copy. Definitions from w31-report-data-themes.json; the rest is placeholder. */
export const poleCopy = {
  meaning: {
    name: 'Meaning',
    headline: 'Meaning: people remember what moved them.',
    definition: 'The human insight, emotion or point of view that makes the work matter.',
    copy: 'A laugh, a voice that felt real, a moment everyone shared. Tap any shape on the left to open it. [Copy TK]',
    listLabel: 'Reasons on this side',
    // Placeholder from the mockup. Judge answers are anonymous: confirm permission before printing a judge's name.
    quote: { text: 'What is harder to replicate is a clear understanding of people.', name: 'Vaishnavi Ramamoorthy, Webby Judge' },
  },
  form: {
    name: 'Form',
    headline: 'Form: a shape people can hold onto.',
    definition: 'A shape that helps people hold on to a meaningful idea, and the execution that carries it.',
    copy: 'Novelty, craft, things built to spread. Tap any shape on the left to open it. [Copy TK]',
    listLabel: 'Reasons on this side',
    quote: { text: "Quite often it's the thing that stops you when you are browsing, or feels like there was a decision to buck a trend.", name: 'Richard Foster, SVP Creative, Leftfield Labs' },
  },
}
