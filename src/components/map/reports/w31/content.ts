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
      // "About the Report" removed for now (2026-11-30). Its copy is in git history (ef640e2).
      { label: 'Enter the 31st Webbys', href: 'https://www.webbyawards.com/' },
    ],
  },
  tickerLabel: 'What Stuck on the Internet This Year?',
  ticker: [
    { text: "'Punch' the Monkey", color: 'var(--w31-orange)' },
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
      // V3 (2026-11-30, six lines since 2026-12-01), one size, centered; key words in brand colors.
      lines: [
        { text: 'On an Internet' },
        { text: 'Overwhelmed' },
        { text: 'with Sameness,', accent: { word: 'Sameness,', color: 'var(--w31-pink)' } },
        { text: 'What Makes' },
        { text: 'Something' },
        { text: 'Memorable?', accent: { word: 'Memorable?', color: 'var(--w31-orange)' } },
      ],
      copy: [
        'For most of creative history, knowing what audiences would respond to was a guessing game. Today, the guesswork is gone.',
        'Brands and creators have become experts at optimizing their work for audience response, views, and reach. New tools have made it easier to replicate formats that have found success. But while it is easier than ever to capture attention, it has never been harder to be remembered online.',
        'Views, likes, and reach are signals that work was seen by an audience. Increasingly, they have become less reliable signals that it has stayed with them.',
        // {{ }} = highlighted in copyAccent.
        '{{So we turned to our community to learn what makes something stick on the Internet.}}',
      ],
      copyAccent: 'var(--w31-orange)',
    },
    method: {
      id: 'method',
      headline: { lines: ['This Report Was', 'Made With'], open: 'Collective', circled: 'Memories' },
      intro: [
        'We asked 400+ creative professionals around the world to share one thing they saw on the Internet that they still remember, and why. Participants contributed through interviews, conversations at Webby Community Talks, and survey submissions.',
        // **text** = heavier weight.
        'We analyzed their answers to find common themes behind what makes creative work stick.',
        'Those themes were organized into two pillars: **Meaning**, what made the work resonate, and **Form**, how it was shaped to hold meaning.',
        'Webby Judges also weighed in on why the industry should move beyond attention metrics, and what makes creative work last on an Internet built to capture attention.',
      ],
      stats: [
        { value: '400+', label: 'Contributors', color: 'var(--w31-orange)' },
        { value: '35', label: 'Community Talks', color: 'var(--w31-pink)' },
        // list = shown in a pop-up on hover/tap, each city with a ticker-style dot.
        { value: '9', label: 'Cities', list: ['New York', 'Chicago', 'Toronto', 'Boston', 'Los Angeles', 'San Francisco', 'Berlin', 'Amsterdam', 'London'], color: 'var(--w31-blue)' },
        { value: '160', label: 'Webby Judges surveyed', color: 'var(--w31-green)' },
      ],
      outro: [],
      memories: [
        { src: '/map/w31/memories/yung-lean-storm.jpg', alt: 'A crowd of schoolboys in Yung Lean’s ‘Storm’ music video', caption: 'Yung Lean ‘Storm’', color: 'var(--w31-pink)', place: 'headline' },
        { src: '/map/w31/memories/punch.jpg', alt: 'Punch the Monkey dragging a stuffed orange toy', caption: '‘Punch’ the Monkey', color: 'var(--w31-orange)', place: 'copy' },
      ],
    },
    framing: {
      headline: 'What Makes Something Stay With Us?',
      explainer:
        'Each shape represents a theme that emerged from the 400+ memories people shared about the Internet. The bigger the shape, the more often that theme came up.',
      // Control row above the rule (Lovie pattern): label + short instruction; `text` is the full sentence (screen readers).
      explore: [
        { label: 'Explore the report:', text: 'Click a number to read what Webby Judges say lasts beyond attention metrics.', short: 'Click a number', color: 'var(--w31-orange)' },
        { label: 'Explore the memories:', text: 'Click a shape to see the memories people shared, and themes behind them.', short: 'Click a shape', color: 'var(--w31-blue)' },
      ],
      pill: 'Click a number to read the report. Click a shape to explore memories.',
    },
  },
  // Vertical report sections, read between the intro and the map. Same modules in every section.
  sections: [
    {
      id: 'attention',
      pill: '1 · The Attention Trap',
      headline: 'It has never been easier to be seen, or harder to be remembered.',
      color: 'var(--w31-pink)',
      modules: [
        {
          type: 'copy',
          paragraphs: ['It is easier than ever to grab consumers’ attention on the Internet but it is less clear what that actually gets brands in today’s ecosystem. That isn’t hyperbole; a Nielsen survey found that American adults consume about 10 hours of media per day. Culture is fragmented but flat, with attention split across platforms, niches, formats, and fandoms. Entire industries have optimized around engagement, reach, and virality.'],
        },
        {
          type: 'stat',
          variant: 'meter',
          big: '69',
          value: 69,
          question: 'Compared with a few years ago, how hard is it to remember specific things you’ve encountered online?',
          minLabel: 'Easier',
          maxLabel: 'Much harder',
          caption: 'Webby Judges’ rating, out of 100. 79% say it is at least moderately harder; 54% say significantly harder.',
        },
        { type: 'copy', emphasis: true, paragraphs: ['And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.'] },
        {
          type: 'video',
          quote: 'Because of this cognitive overload that we’re all exposed to, humans have built sharper filters. We got better at filtering information in and out.',
          name: 'Lea Karam',
          role: 'Founder & CEO, Mindscope',
          length: '03:37',
          src: 'https://cdn.sanity.io/files/za6m18kc/production/d673a4de309ca27b2764f61f3bf869e1e43baa0b.mp4',
          poster: '/map/w31/sections/lea-karam.jpg',
        },
      ],
    },
  ],
  // Stops around the map. ALL COPY BELOW IS PLACEHOLDER from the content outline; edit freely.
  stops: [
    {
      id: 'attention',
      number: '01',
      title: 'The Attention Trap',
      headline: 'It has never been easier to be seen, or harder to be remembered.',
      position: { x: 132, y: 560 },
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
      // Placeholder insight (Jordana to confirm).
      headline: 'Views and likes are losing their meaning.',
      position: { x: 164, y: 190 },
      color: 'var(--w31-orange)',
      copy: ['View and like metrics have long been a signal that something is working well. That is less trustworthy now; metrics even keep shifting, i.e. YouTube counting views from the first frame in Aug 2026, and now, counting co-viewers in public view points.'],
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
      headline: 'Immediate audience feedback has moved into the creative process.',
      position: { x: 720, y: 110 },
      color: 'var(--w31-green)',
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
      headline: 'A view count proves distribution, not memory.',
      position: { x: 1294, y: 190 },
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
      headline: 'Attention is the entry point. Encoding memory is what makes attention matter.',
      position: { x: 1267, y: 560 },
      color: 'var(--w31-watermelon)',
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
      position: { x: 720, y: 858 },
      color: 'var(--w31-yellow)',
      copy: [],
      // From the narrative spine (Takeaways).
      module: {
        type: 'takeaways',
        title: 'How to make memorable work in an attention economy',
        lead: 'To make work that is remembered online, lead with meaning, give it a form people can hold, and measure what they do unprompted.',
        items: [
          { headline: 'Attention matters but being remembered takes more.', line: 'A view proves the work was shown, not that it stayed; only 9% of judges think it means people will remember.' },
          { headline: 'Metrics and feedback help us understand audiences.', line: "Optimizing only for attention risks sameness. Creative leaders are tired of formulaic tactics, similar brand voice, and AI for AI's sake." },
          { headline: 'Start with meaning.', line: 'Think about what is worth saying and what you want people to take away. Participants found the most meaning in Humor, Feeling, Voice and Insight.' },
          { headline: 'Give meaning a form.', line: 'Think through how people will experience that idea—a format, a character, or a ritual are examples, but form alone rarely sticks.' },
          { headline: 'Listen, learn, and refine.', line: 'Measure what your audience does unprompted to learn what sticks. Searching for it by name, sharing it, and leaving comments are signals of encoded memory.' },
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
