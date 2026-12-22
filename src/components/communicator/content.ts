// "Human or Tech" (Communicator Awards, Season 33) — reader-facing copy, from
// the "Human or Tech Report Website Outline" doc. Numbers come from
// surveyData.ts (generated from the jury survey), never typed in here.
// Copy marked DRAFT was not in the outline and needs Bri's final words.

export const SECTIONS = [
  { id: 'title', label: 'Human or Tech' },
  { id: 'intro', label: 'Who We Surveyed' },
  { id: 'craft', label: 'Making the Call, Craft by Craft' },
  { id: 'spotlight', label: 'Spotlight: AI Experts' },
  { id: 'forward', label: 'Looking Forward' },
  { id: 'closing', label: 'Creating Work in 2027' },
  { id: 'credits', label: 'Credits' },
] as const

export const HERO = {
  title: 'Human or Tech',
  subtitle: 'The Biggest Creative Decision of 2027',
  logline: 'Experts uncover when they make the call to use or lose AI and generative tools in their creative work.',
  cta: 'Explore the Report',
}

export const INTRO = {
  heading: 'The Big Decision',
  paragraphs: [
    'It’s no surprise that AI and generative tools are everywhere, and the Communicator Awards community keeps coming back to the same question: Where do we fit in now?',
    'So we went to the experts. We surveyed the Academy of Interactive & Visual Arts (AIVA) Jury, the industry leaders and experts across media, marketing, design and communications who evaluate the Communicator Awards. We asked them about the decision behind their work. When do they choose to use tools and tech, and when do they choose to rely on human skill?',
    'Then we asked them to look ahead at how they expect to create work in 2027 and beyond.',
    'This report is a snapshot of where creatives, marketers, filmmakers, podcasters, strategists, and communicators fit in today, and where the work is heading.',
  ],
  surveyedHeading: 'Who We Surveyed',
  surveyedBody:
    'Before digging into their work, we asked every Juror the same four questions about who they are, where they work and how they use emerging tools today.',
  questions: {
    organization: 'What type of organization do you work for?',
    industries: 'Which industries do you work in or serve?',
    industriesNote: 'Jurors selected all that applied to them.',
    toolUse: 'How would you describe your use of emerging tools (such as AI, automation and other digital tools) in your day-to-day work?',
    change: 'How has your use of emerging tools changed in the past year?',
  },
  toolUseDetail: {
    'I blend': 'Emerging tools are part of my workflow, but I make the key creative and strategic decisions.',
    "I'm selective": 'I use emerging tools for specific tasks, but most of my work is hands-on.',
    'I lean in': 'I use emerging tools wherever they can help.',
  } as Record<string, string>,
}

export const CRAFT = {
  heading: 'Making The Call, Craft by Craft',
  chartQuestion: 'How often do you use AI and generative tools in your work?',
  instruction:
    'Select a media type below to see an expanded view of how the experts responded. Select “See All” to compare all media types.',
  seeAll: 'See All',
  yAxis: '% of jurors in this media type',
}

export type Quote = { question: string; text: string; name: string; title: string; org?: string }
export type TopResponses = { question: string; intro: string; items: { label: string; detail: string }[] }

export type MediaContent = {
  id: string
  name: string
  color: string
  stageQuestion: string
  never: Quote | TopResponses
  glad: Quote | TopResponses
}

export const isQuote = (x: Quote | TopResponses): x is Quote => 'text' in x

const TOP = 'The top responses from Jurors were:'

export const MEDIA: MediaContent[] = [
  {
    id: 'film',
    name: 'Film & Video',
    color: '#E2FF23',
    stageQuestion: 'For each stage of production, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your video and film work, which part would you never hand off to a tool, and why?',
      text: 'I would never hand off editing, I like to be able to control every element of the edit. The edit is where my story comes to life.',
      name: 'Dana Wiker', title: 'Podcast Producer and Video Editor', org: 'Mother Runner Podcast',
    },
    glad: {
      question: 'In your video and film work, which part are you most glad to hand off, and why?',
      text: 'Emerging tools allow me to explore different aesthetic directions, test creative hypotheses, and visualize complex ideas much faster. Their greatest value is not simply reducing production time, but creating more time and space for creative thinking and experimentation.',
      name: 'Rafael Barbosa', title: 'Senior Creative Art Director', org: 'Publicis Brasil',
    },
  },
  {
    id: 'design',
    name: 'Design',
    color: '#FAA73E',
    stageQuestion: 'For each part of the design process, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your design work, which part would you never hand off to a tool, and why?',
      text: 'I would never hand off complete design work. It’s easy for an AI to draft a design, but it’s different when that design is meant to do something. Sure it can generate a flyer, but the content placement, design style, copy, etc. all are meant to get someone to do something and if the product doesn’t do that, it’s just a “pretty” picture.',
      name: 'Andrew Mendez-Spera', title: 'Chief Strategist', org: 'Offhand Strategy',
    },
    glad: {
      question: 'In your design work, which part are you most glad to hand off, and why?',
      text: 'Resizing and versioning, once the design direction has been approved. A campaign can need dozens of adaptations, and rebuilding each one manually takes time away from more demanding design decisions. Automation is useful here, provided someone checks the hierarchy, line breaks, cropping and legibility in each format.',
      name: 'Anna Dityakina', title: 'Producer',
    },
  },
  {
    id: 'web',
    name: 'Websites & Apps',
    color: '#6E91D6',
    stageQuestion: 'For each part of building a digital experience, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your websites and apps work, which part would you never hand off to a tool, and why?',
      text: 'Deciding what to build and for whom. Understanding my users’ real problems and the product’s core value is the judgment that matters most. AI can write the code, but it can’t decide what’s worth building, and that strategic call stays with me.',
      name: 'Rongrong Chen', title: 'Global Marketing Expert & Author', org: 'Shanghai Ziyoushi Information Technology Co., Ltd.',
    },
    glad: {
      question: 'In your websites and apps work, which part are you most glad to hand off, and why?',
      text: 'Coding all day long. It turns out that the computer is faster, more accurate and just generally better than human, and if you’re a coder I’m sorry to say this. However the best ideas are human and the tweaks and adjustment ideas are human.',
      name: 'Paul J Toth', title: 'Producer | Editor', org: 'pt3 entertainment',
    },
  },
  {
    id: 'social',
    name: 'Social Media',
    color: '#FF6FA8',
    stageQuestion: 'For each part of social media work, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your social media work, which part would you never hand off to a tool, and why?',
      text: 'Community management and replies: Because it must possess a human sensibility, sometimes even requiring a sense of humor or a knack for jesting that only humans can truly understand.',
      name: 'Dr. Nezar Al Rawi', title: 'Creative Director & Film Producer', org: 'Gutt Land Productions',
    },
    glad: {
      question: 'In your social media work, which part are you most glad to hand off, and why?',
      text: 'Analytics and reporting can be tedious, so utilizing a tool to help pull that data is helpful and efficient.',
      name: 'Jessica Stettler', title: 'Manager, Digital Engagement & Partnerships', org: 'Envoy Air',
    },
  },
  {
    id: 'podcast',
    name: 'Podcasting',
    color: '#3ED6C8',
    stageQuestion: 'For each part of producing a podcast, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your podcasting work, which part would you never hand off to a tool, and why?',
      text: 'Actual talent recording - emerging tools still look and feel robotic',
      name: 'LeNae Goolsby', title: 'Cofounder/COO & Fractional COO', org: 'Infinite Health IMC & Fraction COO Solutions',
    },
    glad: {
      question: 'In your podcasting work, which part are you most glad to hand off, and why?',
      text: 'Research, and obtaining assets (transcripts, etc.) from a finished, produced episode for promotion',
      name: 'Maurice Cherry', title: 'Founder, Creative Director', org: 'Lunch',
    },
  },
  {
    id: 'marketing',
    name: 'Marketing & Integrated Campaigns',
    color: '#E9494D',
    stageQuestion: 'For your work, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your marketing and integrated campaign work, which part would you never hand off to a tool, and why?',
      text: 'AI is only good at using the past to create something current - but it’s never the future. It doesn’t do creative leaps.',
      name: 'Chris Davies', title: 'CEO', org: 'Dog and Pony Studios Inc.',
    },
    glad: {
      question: 'In your marketing and integrated campaign work, which part are you most glad to hand off, and why?',
      text: 'Everything that can be automated. Time is money.',
      name: 'Plinio Okamoto', title: 'Partner and CCO', org: 'New Humans',
    },
  },
  {
    id: 'brand',
    name: 'Brand & Identity',
    color: '#B57BFF',
    stageQuestion: 'For each part of your work, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your brand and identity work, which part would you never hand off to a tool, and why?',
      text: 'Defining the visual identity and making final creative decisions. AI can help explore directions, but understanding a brand’s personality and building a consistent visual language require human judgment.',
      name: 'Dima Drapikovsky', title: 'Creative Lead', org: 'Pacific Creative Services',
    },
    glad: {
      question: 'In your brand and identity work, which part are you most glad to hand off, and why?',
      intro: TOP,
      items: [
        { label: 'Brand application', detail: 'adapting assets across formats, mockups and guidelines' },
        { label: 'Early ideation and research', detail: 'brainstorming, moodboards and competitive research' },
        { label: 'Copy and messaging', detail: 'long-form copy and first drafts' },
      ],
    },
  },
  {
    id: 'corpcomms',
    name: 'Corporate Communications',
    color: '#2FA8FF',
    stageQuestion: 'For each type of work, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your corporate communications and strategy work, which part would you never hand off to a tool, and why?',
      intro: TOP,
      items: [
        { label: 'Executive and leadership communications', detail: 'speeches, leadership messaging and working directly with executives' },
        { label: 'Human connection', detail: 'client workshops, stakeholder conversations and personal communications' },
        { label: 'Creative ideas and writing', detail: 'the insight, the ideas and the final words' },
        { label: 'Anything that needs accountability', detail: 'crisis communications and final review' },
      ],
    },
    glad: {
      question: 'In your corporate communications and strategy work, which part are you most glad to hand off, and why?',
      intro: TOP,
      items: [
        { label: 'Admin and “drudge work”', detail: 'meeting recaps, summaries, document processing and spellcheck' },
        { label: 'Research and analysis', detail: 'research, surveys and data analysis' },
        { label: 'A starting point for ideas', detail: 'early brainstorming before the real writing begins' },
      ],
    },
  },
  {
    id: 'events',
    name: 'Events & Experiential',
    color: '#5BE37D',
    stageQuestion: 'For each part of creating an experience, how much do you rely on emerging tools versus doing the work yourself or with your team?',
    never: {
      question: 'In your events and experiential work, which part would you never hand off to a tool, and why?',
      intro: TOP,
      items: [
        { label: 'The creative concept', detail: 'concept development, creative direction and environment design' },
        { label: 'The people', detail: 'hiring the right staff and connecting directly with guests and visitors' },
        { label: 'Calls made in the moment', detail: 'changing plans during a live event and protecting the brand’s reputation' },
      ],
    },
    glad: {
      question: 'In your events and experiential work, which part are you most glad to hand off, and why?',
      text: 'Early concept visualization, technical preparation, and repetitive content adaptation across multiple screens and formats. Automation is especially valuable in large-scale productions where hundreds of assets must remain consistent.',
      name: 'Dima Drapikovsky', title: 'Creative Lead', org: 'Pacific Creative Services',
    },
  },
]

export const SPOTLIGHT = {
  eyebrow: 'Spotlight',
  heading: 'When AI Experts Choose Not to Use AI',
  intro: 'These are the Jurors who build with AI and emerging tech every day. So we wanted to know: when do they choose to leave it out of their own work?',
  chartQuestion: 'Even in your AI and emerging technology work, how often do you deliberately choose not to use generative tools?',
  chartColor: '#E2FF23',
  stageQuestion: 'For each part of an innovation project, how much do you rely on emerging tools versus doing the work or research yourself or with your team?',
  never: {
    question: 'In your AI and generative tools work, is there any part you wouldn’t hand off to a tool, and why?',
    text: 'I wouldn’t hand off the decision about whether a particular use of AI is acceptable for a project. An output may look convincing while raising questions about consent, rights or how an audience could interpret it. A tool can help identify issues, but it cannot grant permission or accept responsibility.',
    name: 'Anna Dityakina', title: 'Producer',
  } as Quote,
  glad: {
    question: 'In your AI and generative tools work, which part are you most glad to hand off, and why?',
    text: 'Once I define the system architecture, guardrails, and user intent, AI tools let us spin up working proofs of concept and stress-test flows in days rather than quarters. Delegating that heavy setup frees our teams to focus on what truly matters in frontier tech: evaluating real-world utility, building user trust, and shaping how the technology fits into people’s lives.',
    name: 'Manthra Shriman Narayan', title: 'Senior Manager, UI/UX', org: 'Digital India Corporation',
  } as Quote,
}

export const FORWARD = {
  heading: 'Looking Forward',
  intro: 'How will the way we create work change? Jurors share how they’re planning for the year ahead and what they’ll look for in new talent.',
  planning: 'How far ahead do you or your team plan how you’ll use emerging tools?',
  confidence: 'How confident are you that your current approach to using emerging tools will still work a year from now?',
  confidenceEnds: ['Not at all confident', 'Very confident'],
  expectedUse: 'How do you expect to use emerging tools and AI over the next year?',
  hiring: 'How do you expect the way you hire or develop new talent to change over the next few years?',
  skills: 'In your opinion, which skills will matter most for new talent over the next few years?',
  skillsNote: 'Jurors ranked their top 3',
  statements: 'Agree or Disagree',
}

export const CLOSING = {
  heading: 'How Are You Creating Work in 2027?',
  paragraphs: [
    'The experts took us behind the curtain on the biggest decisions they make when they create. Every juror draws the line a little differently, and that line will keep moving as AI and generative tools evolve. What doesn’t change is the goal: creating work that stands out and makes an impact.',
    'The Communicator Awards honors the craft and people behind the best marketing, communications and creative work from every industry for any audience worldwide.',
  ],
  // Shown as: "{cta} **{ctaBold}**", then the deadline in bold on its own line.
  // "enter now" in the sentence links to the entry site.
  cta: ['If you are making the best creative decisions, ', 'enter now', ' and'] as const,
  ctaBold: 'Prove It.',
  deadline: 'The Final Entry Deadline is January 29th, 2027.',
  button: { label: 'Enter Now', url: 'https://entries.communicatorawards.com' },
  links: [
    { title: 'Explore the Categories', body: 'Find the right fit for your projects at the Communicator Awards', url: 'https://www.communicatorawards.com/about/categories/' },
    { title: 'See the Winners Gallery', body: 'Looking for more inspiration? Check out past work from Winners.', url: 'https://www.communicatorawards.com/winners/winners-gallery/' },
    { title: 'Subscribe to our Newsletter', body: 'Get announcements, invites and Inside Voices, our series on the people behind award-winning work, straight to your inbox!', url: 'https://www.communicatorawards.com/#subscribe' },
  ],
  support: {
    title: 'Any questions?',
    body: 'Cindy on our Entrant Support team can help you find the best categories for your work and answer any questions about the entry and judging process.',
    name: 'Cindy Alexander',
    photo: '/communicator/cindy-alexander.png',
    url: 'mailto:customerservice@communicatorawards.com',
  },
  aboutHeading: 'About the Communicator Awards',
  about:
    'The Communicator Awards honors the craft and people behind the best marketing, communications, and creative work from every industry for any audience worldwide. Projects are recognized across Film & Video, Design & Print, Websites & Apps, Corporate Communications & Identity, Podcasts, Integrated Campaigns, Immersive & Experiential, Branded Content, AI & Innovation, Marketing Effectiveness and more.',
}

export const CREDITS = {
  heading: 'Credits',
  featuredHeading: 'Featured Jurors',
  featured: [
    ['Dr. Nezar Al Rawi', 'Creative Director & Film Producer, Gutt Land Productions'],
    ['Rafael Barbosa', 'Senior Creative Art Director, Publicis Brasil'],
    ['Rongrong Chen', 'Global Marketing Expert & Author, Shanghai Ziyoushi Information Technology Co., Ltd.'],
    ['Maurice Cherry', 'Founder, Creative Director, Lunch'],
    ['Chris Davies', 'CEO, Dog and Pony Studios Inc.'],
    ['Anna Dityakina', 'Producer'],
    ['Dima Drapikovsky', 'Creative Lead, Pacific Creative Services'],
    ['LeNae Goolsby', 'Cofounder/COO & Fractional COO, Infinite Health IMC & Fraction COO Solutions'],
    ['Andrew Mendez-Spera', 'Chief Strategist, Offhand Strategy'],
    ['Plinio Okamoto', 'Partner and CCO, New Humans'],
    ['Manthra Shriman Narayan', 'Senior Manager, UI/UX, Digital India Corporation'],
    ['Jessica Stettler', 'Manager, Digital Engagement & Partnerships, Envoy Air'],
    ['Paul J Toth', 'Producer | Editor, pt3 entertainment'],
    ['Dana Wiker', 'Podcast Producer and Video Editor, Mother Runner Podcast'],
  ] as [string, string][],
  thanks: 'Special thank you to all of the Jurors who contributed to this report',
  teamHeading: 'The Communicator Awards Team',
  team: [
    ['Josh Campbell', 'AIVA General Manager'],
    ['Kari Gillenwater', 'AIVA Jury Producer'],
    ['Anika Bjarnadottir', 'AIVA Social Media Manager'],
    ['Bri Klaproth', 'AIVA Copywriter'],
    ['Steve Marchese', 'Chief Production Officer & Executive Producer'],
    ['Emma Larson', 'Managing Director of Production & Experience Operations'],
    ['Amy Chen', 'Senior Designer'],
    ['Cindy Alexander', 'Entrant Support'],
    ['Vanessa Azen', 'Senior Project Manager, Web & Digital'],
  ] as [string, string][],
}
