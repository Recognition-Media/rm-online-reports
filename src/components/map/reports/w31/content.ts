import type { MapContent } from '../../types'
import type { RichText } from '../../copy/rich'

// ALL COPY for the W31 report, used wherever the CMS's "Interactive Map" tab leaves a field empty.
// The CMS matches most lists (modules, ticker, stats, rows, quotes, takeaways, credit groups) BY POSITION:
// append new items at the end, don't insert or reorder, or re-run scripts/map-copy-import.ts afterwards.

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
      { label: 'Enter The Webby Awards', href: 'https://www.webbyawards.com/' },
    ],
  },
  tickerLabel: 'What Stuck on the Internet This Year?',
  ticker: [
    { text: 'Punch the monkey', color: 'var(--w31-orange)', theme: 'delight' },
    { text: "Bad Bunny's Super Bowl halftime", color: 'var(--w31-blue)', theme: 'emotion' },
    { text: 'GAP x KATSEYE', color: 'var(--w31-yellow)', theme: 'shared' },
    { text: 'Jimothy the raccoon', color: 'var(--w31-forest)', theme: 'delight' },
    // Replaces Subway Takes: remembered at the Amsterdam (Rijksmuseum) Community Talk.
    { text: 'GTA 6 gameplay special on Netflix', color: 'var(--w31-pink)', theme: 'novelty' },
    { text: 'Fat Bear Week', color: 'var(--w31-blue-light)', theme: 'delight' },
    { text: 'Mariah opening Christmas season', color: 'var(--w31-green)', theme: 'nostalgia' },
    { text: 'Las Culturistas x Nicole Kidman', color: 'var(--w31-yellow)', theme: 'stickiness' },
    { text: 'M&S store deep-dives', color: 'var(--w31-forest)', theme: 'delight' },
    { text: "Yung Lean 'Storm'", color: 'var(--w31-orange)', theme: 'craft' },
    { text: "Jacquemus x Simon's grandmother", color: 'var(--w31-blue)', theme: 'authorship' },
  ],
  gate: {
    title: 'Get By Popular Demand',
    subhead: "What people remembered from this year's Internet, why, and what Webby Judges think makes work last.",
    submit: 'See What Stuck',
    // Teaser gate (2026-12-03): the opener and Collective Memories are free; the form pops up as Section 1 begins.
    freeUntil: 'attention',
    keepReading: 'Sign up to keep reading',
  },
  // Context after sign-up, before the map. Copy from the narrative spine.
  intro: {
    question: {
      id: 'question',
      // V3 (2026-11-30, six lines since 2026-12-01), one size, centered; key words in brand colors.
      lines: [
        { text: 'On an Internet' },
        { text: 'Overwhelmed' },
        { text: 'with Content,', accent: { word: 'Content,', color: 'var(--w31-pink)' } },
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
      explainer: [
        'Each shape represents a theme that emerged from the 400+ memories people shared about the Internet. The bigger the shape, the more often that theme came up.',
        'Those themes were organized into two pillars: **Meaning**, what made the work resonate, and **Form**, how it was shaped to hold meaning.',
      ],
      // Control row above the rule (Lovie pattern): label + short instruction; `text` is the full sentence (screen readers).
      explore: [
        { text: '**Click a shape to explore the themes, memories, and case studies that stuck with Webby Judges this year.**', color: 'var(--w31-blue)' },
        // Phones only: the map is wider than the screen there and scrolls sideways.
        { text: '**Swipe the map to see both sides.**', color: 'var(--w31-orange)', phoneOnly: true },
      ],
      pill: 'Click a shape to explore the memories.',
    },
  },
  // Closing block after Takeaways. From the narrative spine (About The Webby Awards).
  about: {
    heading: 'About The Webby Awards',
    paragraphs: [
      '[The Webby Awards](https://www.webbyawards.com/) is the leading international award honoring excellence on the Internet.',
      'Established in 1996 during the Web’s infancy, The Webby Awards is presented by the International Academy of Digital Arts and Sciences (IADAS)—a 3000+ member judging body. The Academy is comprised of Executive Members—leading Web experts, business figures, luminaries, visionaries, and creative celebrities—and Associate Members who are former Webby Winners, Nominees, and other Internet professionals.',
      'If you’ve created something you’re proud to put your name on, this is your chance to **Show Your Work**. The 31st Annual Webby Awards has expanded its categories across Sports, Creators, Podcasts, AI, Social, and more.',
    ],
    deadline: 'Submit your projects before the **Final Entry Deadline on Friday, December 18.**',
    // Same link as the menu's Enter The Webby Awards; point both at the entry page when it's confirmed.
    cta: { label: 'ENTER NOW', href: 'https://www.webbyawards.com/' },
  },
  // Credits page after About, before the footer line (like the Anthem and Telly reports).
  credits: {
    heading: 'Credits',
    groups: [
      {
        label: 'Created By',
        people: [
          { name: 'Jordana Jarrett', title: 'Head of Brand Strategy, The Webby Group', url: 'https://www.linkedin.com/in/jordanajarrett/' },
          { name: 'Jesse Feister', title: 'Executive Director, The Webby Group', url: 'https://www.linkedin.com/in/jesse-feister-6552b174/' },
          { name: 'Nick Borenstein', title: 'General Manager, The Webby Awards', url: 'https://www.linkedin.com/in/nborenstein/' },
          { name: 'Nix Shizheng Ni', title: 'Senior Design Lead', url: 'https://www.linkedin.com/in/nixni/' },
          { name: 'Nidha Kattil Veettil', title: 'Group Marketing Director, The Webby Group', url: 'https://www.linkedin.com/in/nidhakattilveettil' },
          { name: 'Jani Dumapit', title: 'Social Media Manager, The Webby Group', url: 'https://www.linkedin.com/in/janielledumapit' },
          { name: 'Alice Shu', title: 'Marketing Content Associate, The Webby Group', url: 'https://www.linkedin.com/in/alice-shu' },
          { name: 'Lainey Parker', title: 'Project Intern, The Webby Group', url: 'https://www.linkedin.com/in/lainey-parker-69a35b37a' },
          { name: 'Steve Marchese', title: 'Chief Production Officer & Executive Producer', url: 'https://www.linkedin.com/in/stevemarchese' },
        ],
      },
    ],
  },
  // Closing section after the map. From the narrative spine (Takeaways).
  takeaways: {
    title: 'Memorable Work Takes Many Forms',
    lead: 'To make work that is remembered online, lead with meaning, give it a form people can hold, and measure what they do unprompted.',
    // Takeaways from Jordana (2026-12-03): a title and three points each.
    items: [
      {
        headline: 'Attention is Only the Beginning',
        color: 'var(--w31-pink)',
        points: [
          'We have become extraordinarily good at capturing and measuring attention. But getting noticed and being remembered are different creative challenges.',
          'Views, likes, and other immediate responses can tell us what broke through, but they tell us less about what will stay with people.',
          'Be deliberate about what you want to accomplish beyond capturing attention. What do you want people to remember about the work, and why?',
        ],
      },
      {
        headline: 'Optimization Yields Diminishing Returns',
        color: 'var(--w31-orange)',
        points: [
          'When everyone can see what works, successful creative approaches quickly become interchangeable and lose their impact. AI is accelerating that cycle, making proven formulas easier to replicate.',
          'When looking at successful work, seek out the underlying human insight that made it resonate. Learn from that insight rather than treating the execution as a creative brief.',
        ],
      },
      {
        headline: 'Protect Space for Original Thinking',
        color: 'var(--w31-green)',
        points: [
          'The Internet has brought audience feedback directly into the creative process, creating unlimited opportunities to experiment and improve.',
          'Original ideas also require space for reflection and the development of creative conviction.',
          'Before asking what an audience will respond to, make time to consider what you actually want to say. Draw on your unique point of view.',
        ],
      },
      {
        headline: 'Create Value Beyond the Moment',
        color: 'var(--w31-blue)',
        points: [
          'Much of the value of attention is realized after the initial encounter. What people remember influences what they seek out, what they choose, and who they return to.',
          'Look for signals beyond immediate engagement: Are people actively seeking out your work, returning to it, referencing it, or incorporating it into their lives?',
          'Consider what would give someone a reason to return to your work, or pass it on. Each meaningful encounter is an opportunity to build familiarity, trust, and a deeper relationship with your audience.',
        ],
      },
      {
        headline: 'Give Meaning a Form That Lasts',
        color: 'var(--w31-watermelon)',
        points: [
          'Memorable work brings together two things: Meaning, something worth remembering, and Form, a way to remember it.',
          'While form can make an idea more memorable, it rarely works alone: 50% of the memories contributors shared that were categorized under Form also cited a reason the work was meaningful.',
          'Meaning is where the magic of creativity lies: in what we notice about the world, what we feel, what we understand, and our ability to connect with others through those insights. Form is how we give that meaning a shape that others can experience and hold onto.',
        ],
      },
    ],
  },
  // Vertical report sections, read between the intro and the map. Same modules in every section.
  sections: [
    {
      id: 'attention',
      pill: '1 · Too Many Tabs',
      headline: 'It has never been easier to be seen, or {{harder to be remembered.}}',
      color: 'var(--w31-pink)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'It is easier than ever to grab consumers’ attention on the Internet but it is less clear what that actually gets brands in today’s ecosystem. That isn’t hyperbole; a Nielsen survey found that American adults consume about 10 hours of media per day. {{Today’s consumer has too many tabs open.}} Culture is fragmented but flat, with audience attention split across an endless amount of platforms, formats and subcultures. Entire industries have optimized around engagement, reach, and virality.',
            // Kicker = the bold lead-in paragraph ("Kicker" in the CMS style menu).
            { style: 'kicker', spans: [{ text: 'And yet, it is harder than ever to create work that is remembered by audiences in 2026 — for creators and brands alike.', marks: [] }] },
          ],
        },
        {
          type: 'stat',
          variant: 'meter',
          big: '70',
          unit: '/100',
          value: 70,
          question: 'Compared with a few years ago, how hard is it to remember specific things you’ve encountered online?',
          minLabel: 'Easier',
          maxLabel: 'Harder',
          caption: 'Webby Judges rated the difficulty of remembering things they’ve encountered online at 70 out of 100, compared with a few years ago.',
        },
        {
          type: 'video',
          quote: 'The field has mistaken attention for the relationship… If you believe that the ability to spend time with a brand is dying, you make brand associations shorter, louder and more disposable.',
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
      headline: 'Views and likes are losing their {{meaning.}}',
      color: 'var(--w31-orange)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'Real-time engagement metrics completely changed the creative industry as visible signals of what audiences responded to. Today, those metrics have become targets to optimize towards.',
            'That shift has a name: **Goodhart’s Law**. When a measure becomes a target, it stops being a good measure. The more creative work is optimized for views, {{the less those views tell us about its quality}}. Take the view count: 30 seconds was the industry benchmark, and lowered to 3 seconds in 2016. This year, the [definition of a view count](https://www.forbes.com/sites/gabrielalinzainescu/2026/08/17/youtube-changes-how-it-counts-views-handing-marketers-two-numbers-instead-of-one/) shifted again, with YouTube announcing it will count a public view from the first frame.',
            '**The industry is beginning to question that distinction.** About **57%** of Webby Judges are losing trust in the number of views or likes as proof that creative work is good.',
          ],
        },
        {
          type: 'stat',
          variant: 'rows',
          big: '57%',
          question: 'Have you stopped treating a high number of views or likes as evidence that work is good or effective?',
          caption: '57% of Webby Judges don’t consider views and likes as evidence that work is good.',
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
              text: 'Reach tells you something was served and engagement tells you it was tapped, but neither tells you it was worth the minute it cost someone… Work chasing a formula is built to be seen, and it usually is, because it borrows a structure the audience already recognizes.',
              name: 'Jared Carneson',
              link: 'https://www.linkedin.com/in/jaredcarneson',
              role: 'Global Head of Social, Creator and Partnership Marketing, Adobe',
              photo: '/map/w31/sections/jared-carneson.jpg',
            },
          ],
        },
      ],
    },
    {
      id: 'optimization',
      pill: '3 · An Era of Optimization-Maxxing',
      headline: 'When we optimize for the same numbers, work begins to {{look the same.}}',
      color: 'var(--w31-green)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            '**Audience feedback is now baked into the creative process.** The [millennial pause](https://www.tiktok.com/@cameo/video/7463577060896787754?lang=en). [Thought slop](https://www.instagram.com/reels/DZaMJ6NRGQl/). [CEOs taste-testing their own food](https://www.businessinsider.com/mcdonalds-big-arch-taste-test-launched-fast-food-ceo-faceoff-2026-3). Deliberately [mispronounced words](https://www.tiktok.com/@bran_flakezz/video/7618349142670265630). These tactics work well, that’s the point!',
            'Once tactics that spread organically become formulas, {{audience feeds begin to look and feel similar}}—even artists aren’t immune from critique. After being tapped for multiple magazine covers this year, Hungarian photographer [Szilveszter Makó faced online criticism](https://www.instagram.com/p/DfFmqVln-Qv/?vrfl=ZWVtMTB6Y2x4cm4y&img_index) as audiences called his recognizable portrait style ‘too repetitive.’',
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
              text: 'The trap is using what’s already succeeded as the brief for what comes next. Familiar visual styles, story structures and features feel like safe choices, and AI makes it easier to keep producing variations.',
              name: 'Jason Kwon',
              link: 'https://www.linkedin.com/in/jason-k-212454',
              role: 'Chief Strategy Officer, OpenAI',
              photo: '/map/w31/sections/jason-kwon.jpg',
              cta: { label: 'Read His Interview', href: 'https://www.webbyawards.com/openais-jason-kwons-take-on-future-forward-work' },
            },
            {
              text: 'The more brands copy each other, the more the algorithm builds a social manager echo chamber. We’re all talking to each other, babes.',
              name: 'Nicolle Lopez',
              link: 'https://www.linkedin.com/in/nicollelopez-social-brand-marketing',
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
      headline: 'There is still merit in audience feedback; it tells you {{what’s landing.}}',
      color: 'var(--w31-watermelon)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'The risk is letting it determine what you say next without finding your voice.',
            'Anyone who makes work for an audience wants to know what is resonating—whether you are a creator, a filmmaker, a media outlet or a brand. But {{experimenting and optimizing are different}}. Experimentation incorporates audience feedback to create something new, while optimization uses it to scale what already worked.',
            'Even among creative leaders, the pull is real: 72% of Webby Judges say they’ve made something in the past year that performed well but wasn’t their best work.',
            'Listen to your audience but be clear on what you are listening for.',
          ],
        },
        {
          type: 'stat',
          variant: 'plain',
          big: '72%',
          caption: 'of Webby Judges say they’ve made something in the past year that performed well but wasn’t their best work.',
        },
        {
          type: 'video',
          quote: 'There absolutely is that audience feedback loop that does influence things. Luckily, I’ve never put myself in the position where I make something just because I think it will do well.',
          name: 'James Gerde',
          link: 'https://www.instagram.com/gerdegotit/?hl=en',
          role: 'Artist & Filmmaker',
          length: '00:43',
          src: '/map/w31/video/04-james-gerde.mp4',
          poster: '/map/w31/sections/james-gerde.jpg',
        },
      ],
    },
    {
      id: 'signals',
      pill: '5 · Work Worth Passing On',
      headline: 'The signals worth trusting move {{beyond the view.}}',
      color: 'var(--w31-blue)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'A view count proves distribution, not memory. About 70% of Webby Judges say a high view count proves work was put in front of people. Only 9% say it proves anyone will remember it. Yet most of those who’ve stopped trusting views still have to report them.',
            'So what do they trust instead? **Creative leaders say the strongest signals go beyond exposure.** A share means someone thought the work was worth passing on. A search by name means it stayed with them long enough to seek it out. {{Both are signs that memory is starting to form.}}',
            'Being memorable is what makes attention matter, to create lasting value. Yet, it is difficult to achieve.',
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
        {
          type: 'pair',
          items: [
            {
              type: 'quote',
              quotes: [
                {
                  text: 'I pay attention to what people do after they watch… A lot of views can tell you something caught people’s attention. I want to know what stayed with them.',
                  name: 'Jordan Chiles',
                  link: 'https://www.instagram.com/jordanchiles/?hl=en',
                  role: 'Two-Time Olympian and Gold Medalist',
                  photo: '/map/w31/sections/jordan-chiles.jpg',
                  cta: { label: 'Read Her Interview', href: 'https://www.webbyawards.com/jordan-chiles-on-winning-with-sports-storytelling/' },
                },
              ],
            },
            {
              type: 'video',
              quote: 'The algorithm is people, and you have to treat them with respect and love… they will remember how you made them feel.',
              name: 'Max Zavidow',
              role: 'Creator',
              length: '00:43',
              src: '/map/w31/video/06-max-zavidow.mp4',
              poster: '/map/w31/sections/max-zavidow.jpg',
            },
          ],
        },
      ],
    },
    {
      id: 'why-memorable',
      pill: '6 · Why Being Memorable Matters',
      headline: 'Work that stays with audiences works {{long after}} our feeds move on.',
      color: 'var(--w31-forest)',
      pillInk: 'var(--w31-beige)',
      modules: [
        {
          type: 'copy',
          paragraphs: [
            'It shapes their choices, deepens relationships, and integrates into their daily lives.',
            'Memorability is valuable for everyone: in an [analysis of 4,300+ brand observations](https://tolunacorporate.com/mental-availability-brand-growth-framework/), mental availability explained 33% more variation in brand penetration than spontaneous brand awareness. On SoundCloud, superfans made up just 1.9% of the audience but [contributed 42% of income](https://www.midiaresearch.com/reports/building-a-fan-economy-with-fan-powered-royalties) for artists earning more under its Fan-Powered Royalties model, for example.',
            'So what makes work memorable? {{Our community points to the feelings and experiences people carry with them.}}',
          ],
        },
        {
          type: 'pair',
          items: [
            {
              type: 'quote',
              quotes: [
                {
                  text: 'Do they remember the idea and who it came from? Do they share it… talk about it with friends or do something differently because of it? Cultural resonance becomes visible when people carry the work beyond its original placement and make it part of their lives.',
                  name: 'Jason Kwon',
                  link: 'https://www.linkedin.com/in/jason-k-212454',
                  role: 'Chief Strategy Officer, OpenAI',
                  photo: '/map/w31/sections/jason-kwon.jpg',
                },
              ],
            },
            {
              type: 'video',
              quote: 'People who have managed to build really deep relationships with an audience… that is the content that’s gonna rise to the top.',
              name: 'Jordan Newman',
              role: 'Head of Content Partnerships, Spotify',
              length: '00:46',
              src: '/map/w31/video/06-jordan-newman.mp4',
              poster: '/map/w31/sections/jordan-newman.jpg',
            },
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

/** One MEANING / FORM drawer. `copy` and the quote take formatting (CMS: rich text). */
export interface PoleText { name: string; headline: string; definition: string; copy: RichText; listLabel: string; quote: { text: RichText; name: string } }

/** MEANING / FORM drawer copy. Definitions from w31-report-data-themes.json; the rest is placeholder. */
export const poleCopy: Record<'meaning' | 'form', PoleText> = {
  meaning: {
    name: 'Meaning',
    headline: 'Meaning: Audiences remember what moved them.',
    definition: 'The human insight, emotion or point of view that makes the work matter.',
    copy: 'This is the foundation of memorable work: the human insight, emotion or point of view that makes the work matter.',
    listLabel: 'Reasons on this side',
    // From James Gerde's interview (cleaned transcript).
    quote: { text: 'It’s about the memories and the special place it holds, whether that’s from the viewer’s point of view or all of the people who worked on it. **The longer that chain can be of recorded memory, the more special it is.**', name: 'James Gerde, Artist & Filmmaker' },
  },
  form: {
    name: 'Form',
    headline: 'Form: A shape your audience can hold onto.',
    definition: 'A shape that helps people hold on to a meaningful idea, and the execution that carries it.',
    copy: 'Form gives life to your idea. It is a shape that helps people hold on to a meaningful idea, and the execution that carries it.',
    listLabel: 'Reasons on this side',
    // Placeholder until a better quote is found. From Jordan Chiles's interview.
    quote: { text: 'I want to feel a clear point of view. Who made this, what are they trying to say, and why was this the right way to say it? … You can have an amazing message, but how you bring people into it matters.', name: 'Jordan Chiles, Two-Time Olympian and Gold Medalist' },
  },
}
