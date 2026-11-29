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
            'How to read the field: each cloud is a family of reasons people gave for why something stuck, sized by how many answers led with it. The shapes inside are the 18 themes, sized by how often they were named at all.',
            'Warm colors are Meaning, the human insight, feeling or point of view behind the work; cool colors are Form, the shape and execution that carry it.',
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
  // THE REPORT, TOP TO BOTTOM. Copy from the narrative spine (Claude Doc, rev 3849).
  // [TK] marks copy still to write. Headlines are each section's insight.
  sections: [
    {
      kind: 'question',
      id: 'question',
      text: 'On an Internet overwhelmed with similar content,',
      payoff: 'what do we remember, and why?',
      subhead: 'Previously, knowing what audiences would respond to was a guessing game. Today, the guesswork is gone.',
      copy: [
        'Industries have become experts at optimizing creative work for engagement metrics. New tools have made it easier to recreate what already works, leaving an Internet culture that is fragmented but flat. Work on the Internet feels similar and more forgettable.',
        'The industry is now questioning what the numbers they have become experts at optimizing for really mean. So we set out to ask ourselves, and our community, **"on an Internet built to capture attention, what does it take to make work that isn\'t just seen but remembered?"**',
      ],
    },
    {
      kind: 'method',
      id: 'method',
      rail: 'Made With Collective Memories',
      title: 'Made With Collective Memories',
      lead: '400 people told us what stuck with them online this year, and why.',
      stats: [
        { value: '400', label: 'People told us what stuck', detail: '285 at Community Talks and 115 Webby Judges' },
        { value: '1', label: 'Question everyone answered', detail: 'What is something from the Internet you still remember, and why?' },
        // To confirm: city count and list (answers carry event names only).
        { value: '35', label: 'Community Talks', detail: 'Across seven cities' },
        { value: '18', label: 'Themes', detail: 'Sorted into Meaning and Form' },
        // To confirm: Karam, Gerde, Lopez, Nderi, Wesnaes, Green.
        { value: '6', label: 'Expert interviews' },
        { value: '5', label: 'Months', detail: 'July–November 2026' },
      ],
      copy: [
        "The content of this report is the result of insights gathered during a community event tour and research done between July–November 2026. Participants contributed to 'By Popular Demand' either by being interviewed, attending one of 35 Community Talks across seven cities, or answering survey questions. 285 people and 115 Webby Judges answered one overlapping question: what is something from the Internet you still remember, and why?",
        "We then did a sentiment analysis of each answer, assigning one to three distinct themes from a set of 18, the most important first; themes sit in eight families and two groups, Meaning (what made the work matter) and Form (the shape that carried it). Percentages use each answer's first theme, so every answer counts once. This is an editorialized framework, not a measurement, so shares show direction rather than precision. The judge survey and six expert interviews supply the data and perspectives.",
      ],
      // Real answers from themes.ts (one per top theme). Edit freely.
      answers: [
        { project: "Jimmy Kimmel's Erewhon hose-water prank", why: 'Hilarious, smart, showed how gullible consumers can be.' },
        { project: 'GTA 6 gameplay special on Netflix', why: "I've never seen a game with it's own special on a streaming platform." },
        { project: "Yung Lean, 'Storm' music video", why: 'The swag, the quality of execution, the unapologetic nature' },
        { project: 'World Cup 2026', why: 'Camaraderie with strangers, national pride, different approach each brand took to be part of the conversation.' },
        { project: 'M&S store deep-dives', why: 'So fun to see the behind the scenes of grocery store curation.' },
        { project: 'Drake the musical', why: "Sooo catchy can't stop singing it" },
      ],
    },
    {
      kind: 'trend',
      id: 'too-many-tabs',
      rail: 'Too Many Tabs',
      eyebrow: '01',
      name: 'Too Many Tabs',
      headline: 'It has never been easier to be seen, or harder to be remembered.',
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
      kind: 'trend',
      id: 'metrics',
      rail: 'When Metrics Lose Meaning',
      eyebrow: '02',
      name: 'When Metrics Lose Meaning',
      headline: '57% of Webby Judges are losing trust in views or likes as proof that work is good.',
      color: 'var(--w31-orange)',
      copy: [
        'View and like metrics have long been a signal that something is working well. That is less trustworthy now; metrics even keep shifting, i.e. YouTube counting views from the first frame in Aug 2026, and now, counting co-viewers in public view points.',
      ],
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
      kind: 'trend',
      id: 'optimization',
      rail: 'Optimization-Maxxing',
      eyebrow: '03',
      name: 'Optimization-Maxxing',
      headline: 'Immediate audience feedback has moved into the creative process; brands and creators alike are optimization-maxxing.',
      color: 'var(--w31-yellow)',
      copy: [
        'New tools and AI-driven integrations have made it easier to recreate what has already found success. When brands optimize with similar tactics to reach the same numbers, brands make similar work. AI slop (27%) and formulaic voice and look (23%) top the list of tactics judges are tired of seeing.',
      ],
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
      kind: 'trend',
      id: 'cache-full',
      rail: 'Cache Full',
      eyebrow: 'The bridge',
      name: 'Cache Full',
      headline: 'A view count proves distribution, not memory.',
      color: 'var(--w31-blue)',
      copy: ['69% of leaders say a high view count proves the work was put in front of people. Only 9% say it proves people will remember it.'],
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
      kind: 'trend',
      id: 'core-memories',
      rail: 'Core Memories',
      eyebrow: 'The turn',
      name: 'Core Memories',
      headline: 'Attention is the entry point. Encoding memory is what makes attention matter - it shapes future choices through building a long-term relationship.',
      color: 'var(--w31-green)',
      copy: [
        // To confirm: "two-thirds" against the Q5 export.
        "If views don't signal memory, listen for what people do unprompted: two-thirds of judges put people searching for it by name in their top three signals. Create distinct work and touchpoints that encode into your audience's memories. Audience feedback is useful when it tells you what moved people, not what to recreate.",
        '[TK] Research on what memory gets you.',
      ],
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
      kind: 'quote',
      id: 'transition',
      // To confirm: outline credits Sherri Green, Sundance Institute. If it is a judge answer, naming needs permission.
      quote: { text: "Memorable work doesn't just hold my attention while I'm consuming it. I carry some part of it into my life afterward.", name: 'Sherri Green', role: 'Sundance Institute' },
    },
    {
      kind: 'part',
      id: 'part-2',
      rail: 'Part 2',
      eyebrow: 'Part 2',
      title: 'What makes something stick?',
      intro: [
        'All work that sticks requires a strong meaning and form. Meaning is the human insight, emotion, or point of view that makes work worth remembering. Form is a shape that helps people hold onto a meaningful idea, and carry it forward into their lives.',
        'We asked 400 participants what they remembered and why. Here are their answers, categorized by a few patterns kept stood out about what audiences find most meaningful, and what forms encode.',
      ],
    },
    {
      kind: 'field',
      id: 'what-sticks',
      headline: 'Two out of three memories came down to',
      payoff: 'meaning.',
      meaning: { name: 'Meaning', definition: 'The human insight, emotion, or point of view that makes work worth remembering.' },
      form: { name: 'Form', definition: 'A shape that helps people hold onto a meaningful idea, and carry it forward into their lives.' },
      caption: "Share of 376 coded answers, by each answer's first reason. Judges and the public agree: 65% and 63%.",
      hint: 'Tap any shape to see why it sticks.',
      insights: [
        { headline: 'People remember people.', line: 'The second-biggest family is Presence, a real voice or a person you can feel behind the work, at 14%.' },
        { headline: 'Form carries meaning; it rarely replaces it.', line: 'Half of Form-led answers (49%) also named a Meaning reason, versus 35% the other way round. The most common pairing is Humour + Stickiness: a joke people can repeat.' },
        { headline: 'The public and judges remember differently.', line: 'The public led with Feeling (29%). Judges led with Substance, insight and real-world stakes (20%), then Feeling (18%) and Execution, craft (17%).' },
      ],
    },
    {
      kind: 'takeaways',
      id: 'takeaways',
      rail: 'Takeaways',
      lead: 'To make work that is remembered online, lead with meaning, give it a form people can hold, and measure what they do unprompted.',
      module: {
        type: 'takeaways',
        title: 'How to make memorable work in an attention economy',
        items: [
          { headline: 'Attention matters but being remembered takes more.', line: 'A view proves the work was shown, not that it stayed; only 9% of judges think it means people will remember.' },
          { headline: 'Metrics and feedback help us understand audiences.', line: "Optimizing only for attention risks sameness. Creative leaders are tired of formulaic tactics, similar brand voice, and AI for AI's sake." },
          { headline: 'Start with meaning.', line: 'Think about what is worth saying and what you want people to take away. Participants found the most meaning in Humor, Feeling, Representation and Learning.' },
          { headline: 'Give meaning a form.', line: 'Think through how people will experience that idea—a format, a character, or a ritual are examples, but form alone rarely sticks.' },
          { headline: 'Listen, learn, and refine.', line: 'Measure what your audience does unprompted to learn what sticks. Searching for it by name, sharing it, and leaving comments are signals of encoded memory.' },
        ],
      },
    },
  ],
  rail: { aria: 'Report sections' },
  labels: {
    close: 'Close',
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
    copy: 'A laugh, a voice that felt real, a moment everyone shared. Tap any reason to open it. [Copy TK]',
    listLabel: 'Reasons on this side',
    // Placeholder from the mockup. Judge answers are anonymous: confirm permission before printing a judge's name.
    quote: { text: 'What is harder to replicate is a clear understanding of people.', name: 'Vaishnavi Ramamoorthy, Webby Judge' },
  },
  form: {
    name: 'Form',
    headline: 'Form: a shape people can hold onto.',
    copy: 'Novelty, craft, things built to spread. Tap any reason to open it. [Copy TK]',
    listLabel: 'Reasons on this side',
    quote: { text: "Quite often it's the thing that stops you when you are browsing, or feels like there was a decision to buck a trend.", name: 'Richard Foster, SVP Creative, Leftfield Labs' },
  },
}
