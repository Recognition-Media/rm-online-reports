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
      pill: '1 · Too Many Tabs',
      headline: 'It has never been easier to be seen, or harder to be remembered.',
      color: 'var(--w31-pink)',
      modules: [
        {
          type: 'copy',
          paragraphs: ['It is easier than ever to grab consumers’ attention on the Internet but it is less clear what that actually gets brands in today’s ecosystem. That isn’t hyperbole; a Nielsen survey found that American adults consume about 10 hours of media per day. Today’s consumer has too many tabs open. Culture is fragmented but flat, with audience attention split across an endless amount of platforms, formats and subcultures. Entire industries have optimized around engagement, reach, and virality.'],
        },
        { type: 'copy', emphasis: true, paragraphs: ['And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.'] },
        {
          type: 'stat',
          variant: 'meter',
          big: '70',
          unit: '/100',
          value: 70,
          question: 'Compared with a few years ago, how hard is it to remember specific things you’ve encountered online?',
          minLabel: 'Easier',
          maxLabel: 'Much harder',
          caption: 'Webby Judges rated the difficulty of remembering things they’ve encountered online at 70 out of 100, compared with a few years ago.',
        },
        {
          type: 'video',
          quote: 'Because of this cognitive overload that we’re all exposed to, humans have built sharper filters. We got better at filtering information in and out.',
          name: 'Lea Karam',
          link: 'https://uk.linkedin.com/in/lea-karam',
          role: 'Founder & CEO, Mindscope',
          length: '01:01',
          src: 'https://cdn.sanity.io/files/za6m18kc/production/d673a4de309ca27b2764f61f3bf869e1e43baa0b.mp4',
          poster: '/map/w31/sections/lea-karam.jpg',
        },
      ],
    },
    {
      id: 'metrics',
      pill: '2 · The Numbers Game',
      // Placeholder insight headline (the spine has none for Section 2 yet).
      headline: 'Views and likes are losing their meaning.',
      color: 'var(--w31-orange)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'Metrics were a gift to creative industries. Views and likes offered visible signals of what audiences responded to. Today, those signals are targets to hit, with brands driving towards them.',
            'That shift has a name: **Goodhart’s Law**. When a measure becomes a target, it stops being a good measure. The more creative work is optimized for views, the less those views tell us about its quality. Take the view count: 30 seconds was the industry benchmark, and lowered to 3 seconds in 2016. This year, the [definition of a view count](https://www.forbes.com/sites/gabrielalinzainescu/2026/08/17/youtube-changes-how-it-counts-views-handing-marketers-two-numbers-instead-of-one/) shifted again, with YouTube announcing it will count a public view from the first frame.',
            '**The industry is beginning to question that distinction.** About **57%** of Webby Judges are losing trust in the number of views or likes as proof that creative work is good.',
          ],
        },
        {
          type: 'stat',
          variant: 'rows',
          big: '57%',
          question: 'Have you stopped treating a high number of views or likes as evidence that work is good or effective?',
          caption: '57% of Webby Judges have stopped treating views and likes as evidence that work is good.',
          rows: [
            { value: '34%', label: 'Yes, but I still have to report on it', highlight: true },
            { value: '23%', label: 'Yes, and it changed how I work', highlight: true },
            { value: '29%', label: 'No, I still read it as evidence' },
            { value: '14%', label: 'I never did' },
          ],
        },
        {
          type: 'quote',
          quotes: [
            {
              text: 'There’s more to good work than views, but a high number of views is a reflection of work effectiveness. Craft and effectiveness are not two sides of the same coin anymore.',
              name: 'Matheus Faustino',
              link: 'https://www.linkedin.com/in/mfaustino/',
              role: 'Creative Director, Monks',
              photo: '/map/w31/sections/matheus-faustino.jpg',
            },
          ],
        },
      ],
    },
    {
      id: 'optimization',
      pill: '3 · The Era of Optimization-Maxxing',
      headline: 'When we optimize for the same numbers, work begins to look the same.',
      color: 'var(--w31-green)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            '**Audience feedback is now baked into the creative process.** The [millennial pause](https://www.tiktok.com/@cameo/video/7463577060896787754?lang=en). [Thought slop](https://www.instagram.com/reels/DZaMJ6NRGQl/). [CEOs taste-testing their own food](https://www.businessinsider.com/mcdonalds-big-arch-taste-test-launched-fast-food-ceo-faceoff-2026-3). Deliberately [mispronounced words](https://www.tiktok.com/@bran_flakezz/video/7618349142670265630). These tactics work well, that’s the point!',
            'Once tactics that spread organically become formulas, audience feeds begin to look like one brand or creative—even artists aren’t immune from critique. After being tapped for multiple magazine covers this year, Hungarian photographer [Szilveszter Makó faced online criticism](https://www.instagram.com/p/DfFmqVln-Qv/?vrfl=ZWVtMTB6Y2x4cm4y&img_index) as audiences called his recognizable portrait style ‘too repetitive.’',
            'AI has accelerated the cycle, with tools trained on what has performed reproducing familiar formats at scale. We are deep in the era of optimization-maxxing.',
          ],
        },
        {
          type: 'stat',
          variant: 'split',
          question: 'What is a format or tactic everyone has copied that you’re tired of seeing?',
          caption: 'AI for AI’s sake is the tactic Webby Judges are most tired of seeing online.',
          parts: [
            { value: 27, label: 'AI generated content or AI for AI’s sake', detail: 'Slop, AI aesthetics, AI features in everything', color: 'var(--w31-green)' },
            { value: 23, label: 'Formulaic voice, look or format', detail: '“Cool and sassy” brand voice, minimal look, editing styles', color: 'var(--w31-yellow)' },
            { value: 17, label: 'Influencer and celebrity-driven formulas', detail: 'Random partnerships with little strategy', color: 'var(--w31-blue)' },
            { value: 16, label: 'Trend-chasing', detail: 'Jumping on memes, hijacking cultural moments', color: 'var(--w31-pink)' },
            { value: 16, label: 'Hooks, clickbait, and pattern interrupts', detail: 'First 3-seconds, thumbnails, retention editing', color: 'var(--w31-orange)' },
          ],
        },
        {
          type: 'quote',
          quotes: [
            {
              text: 'The more brands copy each other, the more the algorithm builds a social manager echo chamber. We’re all talking to each other, babes.',
              name: 'Nicolle Lopez',
              role: 'Director of Brand Social, Amtrak',
              photo: '/map/w31/sections/nicolle-lopez.jpg',
            },
          ],
        },
      ],
    },
    {
      id: 'listening',
      pill: '4 · Still, Read the Room',
      headline: 'There is still merit in audience feedback; it tells you what’s landing.',
      color: 'var(--w31-watermelon)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'The risk is letting it determine what you say next without finding your voice.',
            'Knowing what resonates is part of the job for brands, creators, and social teams alike. But experimenting and optimizing are different. Experimentation incorporates audience feedback to create something new, while optimization uses it to scale what already worked.',
            'Even among the creative leaders, the pull is real.',
          ],
        },
        {
          type: 'stat',
          variant: 'plain',
          big: '72%',
          caption: 'of Webby Judges say they’ve made something in the past year that performed well but wasn’t their best work.',
        },
        {
          type: 'copy',
          paragraphs: ['Avoid the trap. Once something performs, creatives can feel pressure to keep making it, even when it is not the work they want to make. Listen to your audience but be clear on what you are listening for.'],
        },
        {
          type: 'video',
          quote: 'There absolutely is that audience feedback loop that does influence things. Luckily, I’ve never put myself in the position where I make something just because I think it will do well.',
          name: 'James Gerde',
          role: 'Artist & Filmmaker',
          length: '00:22',
          // Local file for now; move to the Sanity CDN (like Lea's) before launch.
          src: '/map/w31/video/04-james-gerde.mp4',
          poster: '/map/w31/sections/james-gerde.jpg',
        },
      ],
    },
    {
      id: 'signals',
      pill: '5 · If Metrics Aren’t the Signal, What Is?',
      headline: 'The signals worth trusting move beyond the view.',
      color: 'var(--w31-blue)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'A view count proves distribution, not memory. About 70% of Webby Judges say a high view count proves work was put in front of people. Only 9% say it proves anyone will remember it. Yet most of those who’ve stopped trusting views still have to report them.',
            'So what do they trust instead? The strongest signals go beyond exposure. A share means someone thought the work was worth passing on. A search by name means it stayed with them long enough to seek it out. Both are signs that memory is starting to form.',
          ],
        },
        {
          type: 'video',
          quote: 'It’s the mere exposure effect. It’s when you are encountered in several places that also can develop or have the same meaning inherently. It gets more processed in a way that encodes, because you’re able to be present in moments where they need you.',
          name: 'Lea Karam',
          link: 'https://uk.linkedin.com/in/lea-karam',
          role: 'Founder & CEO, Mindscope',
          // Clip TK: the Descript share (https://share.descript.com/view/9LWjVVnjvLE) needs exporting as an MP4.
        },
        { type: 'copy', emphasis: true, paragraphs: ['Attention creates a moment. Memory is what makes it something more.'] },
        {
          type: 'quote',
          quotes: [
            {
              text: 'A specific place and a specific person. Work that only that maker could have made in that room. Not a format — a point of view you can still feel after the metric is gone.',
              name: 'Josué González Hernández',
              role: 'Country Director, X Mexico; President, Comité Ejecutivo, IAB México',
            },
          ],
        },
        {
          type: 'stat',
          variant: 'bars',
          question: 'Of these metrics, which are the best signals of quality work? Rank your top three.',
          caption: 'Saves and shares are the signal Webby Judges trust most.',
          bars: [
            { value: 85, label: 'Saves and shares' },
            { value: 75, label: 'Completion or watch time' },
            { value: 66, label: 'People searching for it by name' },
            { value: 39, label: 'Subscribers or followers' },
            { value: 34, label: 'Comments' },
          ],
        },
      ],
    },
  ],
  // Stops around the map. ALL COPY BELOW IS PLACEHOLDER from the content outline; edit freely.
  stops: [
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
