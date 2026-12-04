import type { ExternalResourceLink } from '@/types/domain';

export type DirectoryPriority = 'Very high' | 'High' | 'Medium';

export interface DirectoryPlaybook {
  slug: string;
  priority: DirectoryPriority;
  priorityNote: string;
  bestAudience: string;
  overview: string;
  requirements: string[];
  howToPrepare: string[];
  copyTemplates?: { title: string; body: string }[];
  timeline?: { stage: string; items: string[] }[];
  videoRecommendation?: string;
  warnings?: string[];
  officialReferences: ExternalResourceLink[];
}

export const DIRECTORY_PLAYBOOKS: Record<string, DirectoryPlaybook> = {
  'product-hunt': {
    slug: 'product-hunt',
    priority: 'Very high',
    priorityNote: 'Worth preparing a proper launch campaign.',
    bestAudience: 'Founders, makers, developers, designers, and early adopters',
    overview:
      'Product Hunt is a discovery platform where users explore newly launched products, discuss them, and give feedback. Best when you have a working product that can be understood quickly.',
    requirements: [
      'Product name, one-line descriptive tagline, short & full description, pricing model & optional launch offer',
      'Square product logo, 3+ gallery screenshots from production (dashboard, core feature, workflow, results), 45–90s demo video',
      'Maker & co-maker profiles, authentic founder story, and specific feedback questions',
    ],
    howToPrepare: [
      'Use concrete taglines (e.g. "Manage every SaaS launch task in one workspace" instead of "The future of productivity").',
      'Capture screenshots straight from your live production app and annotate clearly in Figma or Canva.',
      'Build gallery flow: (1) Main dashboard, (2) Core feature, (3) Complete workflow, (4) Real output.',
      'Explain clearly what it is, who it helps, the pain solved, capabilities, and differentiator.',
    ],
    copyTemplates: [
      {
        title: 'Tagline & Description Formula',
        body: 'Tagline: [Product] helps [audience] achieve [outcome] without [pain].\n\nDescription: "[Product] is a [category] workspace for [audience] who need a clear way to [core outcome]. It combines [feature 1], [feature 2], and [feature 3]."',
      },
      {
        title: 'Maker Comment Structure',
        body: 'Hey Product Hunt!\n\nI’m the maker behind [Product]. I built it because [real origin pain].\n\nInstead of [old messy process], [Product] lets you [core capabilities].\n\nI’d especially love feedback on [specific feature or workflow] and whether anything feels unclear for first-time users.\n\nThanks for checking it out!',
      },
    ],
    timeline: [
      {
        stage: '14 days before',
        items: [
          'Complete product page draft & maker comment',
          'Prepare logo, screenshots, and 45–90s demo video',
          'Verify core functionality, pricing, and trial access',
        ],
      },
      {
        stage: '7 days before',
        items: [
          'Share build-in-public updates with your existing audience',
          'Ask existing users for honest feedback & test signup end-to-end',
          'Ensure co-makers have active Product Hunt accounts',
        ],
      },
      {
        stage: '1 day before',
        items: [
          'Review full page, test all links & launch offer codes',
          'Prepare launch-day social announcements and clear your schedule to reply',
        ],
      },
      {
        stage: 'Launch day',
        items: [
          'Publish launch, share honestly with your audience, and reply to every comment',
          'Help any users hitting friction and log every piece of feedback',
        ],
      },
      {
        stage: '7 days after',
        items: [
          'Follow up with demo requests & signups, fix bugs, and record real customer/revenue results',
        ],
      },
    ],
    videoRecommendation:
      '45–90s real product demo: 0–5s problem -> 5–15s intro -> 15–55s top 3 features -> 55–75s outcome -> 75–90s clear CTA. Show the actual app, not abstract animations.',
    warnings: [
      'Never buy votes or ask strangers to upvote blindly — Product Hunt guidance instructs asking for feedback, not upvotes.',
    ],
    officialReferences: [
      {
        label: 'Product Hunt: Build your product page',
        url: 'https://help.producthunt.com/en/articles/17834537-4-build-your-product-page',
      },
    ],
  },
  'hacker-news': {
    slug: 'hacker-news',
    priority: 'Very high',
    priorityNote: 'Very high priority specifically for technical/developer products with a real demo.',
    bestAudience: 'Developers, engineers, and technical founders',
    overview:
      'Hacker News is an engineering-focused community interested in programming, infra, dev tools, open-source projects, and novel technical implementations — not marketing sites.',
    requirements: [
      'Working interactive product/demo users can inspect without signup barriers where possible',
      'Direct application URL + GitHub repo (if open source) & setup docs',
      'Short, factual, founder-written explanation and candid engineering trade-offs',
    ],
    howToPrepare: [
      'Verify fit: generic marketing sites or pages without a usable product perform poorly.',
      'Write the Show HN text personally — never paste AI-generated hype or marketing copy.',
      'Explain clearly what you built, why you built it, how it works technically, and what feedback you want.',
    ],
    copyTemplates: [
      {
        title: 'Show HN Title & Post Format',
        body: 'Title: Show HN: [Product] — [plain, factual explanation]\n\nText: "I built [Product] after running into [technical/workflow constraint]. It is a lightweight [category] built with [architecture detail]. The interesting engineering piece is [how it handles X].\n\nYou can try the live demo here: [URL]. Would appreciate candid feedback on both the workflow and technical trade-offs."',
      },
    ],
    timeline: [
      {
        stage: '7 days before',
        items: ['Make demo publicly accessible, prepare docs, and review Show HN guidelines'],
      },
      {
        stage: '1 day before',
        items: ['Verify live uptime, prepare real screenshots, and write the post yourself'],
      },
      {
        stage: 'Launch day',
        items: ['Submit Show HN, stay online to answer deep technical questions honestly, never ask for votes'],
      },
      {
        stage: 'After launch',
        items: ['Log technical feedback, fix reported bugs, and ship follow-up improvements'],
      },
    ],
    videoRecommendation:
      '60–120s raw technical walkthrough starting immediately in the product — zero cinematic intros, logo animations, or promo music.',
    warnings: [
      'Hacker News discourages promotional hype, vote solicitation, and AI-generated text.',
    ],
    officialReferences: [
      { label: 'Show HN Rules', url: 'https://news.ycombinator.com/showhn.html' },
      { label: 'HN Guidelines', url: 'https://news.ycombinator.com/newsguidelines.html' },
    ],
  },
  betalist: {
    slug: 'betalist',
    priority: 'High',
    priorityNote: 'High fit for early-stage startups seeking initial testers.',
    bestAudience: 'Early adopters & startup enthusiasts discovering new software',
    overview:
      'BetaList connects early-stage, pre-launch, or newly live internet startups with early adopters looking to try new products.',
    requirements: [
      'Real technology startup with a distinct landing page and working signup/waitlist flow',
      'Your own custom domain — free subdomains like vercel.app or netlify.app are NOT accepted',
      'One-sentence pitch, 1–2 short paragraphs, logo/icon, 3–5 authentic product screenshots, relevant topics',
    ],
    howToPrepare: [
      'Confirm you are using a real custom domain before submitting.',
      'Write one crystal-clear pitch sentence + 1–2 crisp paragraphs (no long essay).',
      'Include 3–5 authentic product screenshots rather than stock photography.',
    ],
    copyTemplates: [
      {
        title: 'BetaList One-Sentence Pitch',
        body: '[Product] helps [target audience] [solve core workflow] without [manual friction].',
      },
    ],
    videoRecommendation:
      '30–60s concise walkthrough showing problem -> app -> main workflow -> outcome -> how to get access.',
    warnings: [
      'BetaList charges for submissions (refunded if not selected under current policy) and rejects vercel.app / netlify.app subdomains.',
    ],
    officialReferences: [
      { label: 'BetaList Criteria', url: 'https://betalist.com/criteria' },
      { label: 'How Submitting Works', url: 'https://betalist.com/help/submitting' },
    ],
  },
  uneed: {
    slug: 'uneed',
    priority: 'High',
    priorityNote: 'High fit for indie makers, AI tools, dev tools, and extensions.',
    bestAudience: 'Indie makers and product enthusiasts',
    overview:
      'Uneed is a curated product discovery platform featuring daily, weekly, monthly, and yearly rankings where listings can remain discoverable long term.',
    requirements: [
      'Product name, URL, logo, description, category tags, screenshots, optional demo video & launch offer',
      'Review scraped info carefully if Uneed auto-imports details from your site',
    ],
    howToPrepare: [
      'Review Uneed’s free waiting queue vs Fast-track (~$19.99) and Skip-the-Waiting-Line (~$39.99) options in live checkout before deciding.',
      'Prepare social graphics ahead of launch day and notify your existing audience when live.',
      'Stay active replying to comments and follow up afterwards asking real users for reviews.',
    ],
    timeline: [
      {
        stage: '1 week before',
        items: ['Submit product, prepare screenshots, offer code, and pre-launch announcement'],
      },
      {
        stage: 'Launch day',
        items: ['Announce launch to relevant audiences and reply actively in comments'],
      },
      {
        stage: 'After launch',
        items: ['Invite genuine users for reviews, keep page updated, and monitor referral traffic'],
      },
    ],
    warnings: [
      'Free queue launches carry score thresholds for staying published and keeping backlinks — verify live terms on uneed.best.',
    ],
    officialReferences: [
      {
        label: 'Uneed: Submit First Product',
        url: 'https://help.uneed.best/getting-started/how-to-submit-your-first-product',
      },
      { label: 'Uneed Launch Guide', url: 'https://www.uneed.best/launch-guide' },
    ],
  },
  peerlist: {
    slug: 'peerlist',
    priority: 'High',
    priorityNote: 'High fit for developer, design, and builder communities.',
    bestAudience: 'Developers, designers, builders, and technical founders',
    overview:
      'Peerlist Launchpad hosts weekly product launches featuring profile badges and newsletter exposure for top weekly projects.',
    requirements: [
      'Complete Peerlist maker profile linked to the project',
      'Project name, logo, tagline, description, website URL, real interface screenshots, and short demo video',
    ],
    howToPrepare: [
      'Be active in the Peerlist builder community before launch day by sharing progress updates and technical decisions.',
      'Upload clean UI screenshots and a 45–60s screen-recorded walkthrough with simple voiceover.',
    ],
    videoRecommendation:
      '45–60s screen walkthrough: 0–5s product -> 5–15s problem -> 15–40s live workflow -> 40–55s result -> CTA.',
    officialReferences: [
      { label: 'Peerlist Launchpad', url: 'https://peerlist.io/launchpad' },
    ],
  },
  microlaunch: {
    slug: 'microlaunch',
    priority: 'High',
    priorityNote: 'High fit for indie founders with a 30-day launch cadence.',
    bestAudience: 'Indie founders and micro-SaaS makers',
    overview:
      'Microlaunch gives indie makers a 30-day launch environment focused on ongoing community engagement rather than a single 24-hour spike.',
    requirements: [
      'Product name, logo, tagline, short description, URL, screenshots, demo video, pricing, and founder story',
    ],
    howToPrepare: [
      'Lead with an authentic founder story explaining the real problem noticed and lessons built.',
      'Continue engaging with feedback throughout the 30-day cycle and ship visible onboarding fixes.',
    ],
    copyTemplates: [
      {
        title: 'Founder-Led Story Opener',
        body: 'I spent [real timeframe] building [Product] after seeing [target audience] repeatedly hit [specific pain]. Here is how it works and what we learned along the way.',
      },
    ],
    officialReferences: [
      { label: 'Microlaunch Guide', url: 'https://microlaunch.net/guides/product-launch' },
    ],
  },
  devhunt: {
    slug: 'devhunt',
    priority: 'High',
    priorityNote: 'High priority specifically for developer tools, APIs, CLI tools, and infra.',
    bestAudience: 'Developer-tool users, engineers, and DevOps builders',
    overview:
      'DevHunt is dedicated exclusively to developer productivity tools, APIs, CLI tools, open-source software, and coding utilities.',
    requirements: [
      'Product name, website, technical description, logo, screenshots, plus GitHub link & docs if available',
    ],
    howToPrepare: [
      'Explain clearly how developers install, integrate, and benefit — avoid vague marketing slogans like "next generation productivity".',
      'Check permanent listing vs optional paid featured upgrades (~$49 option noted in FAQ; verify live pricing).',
    ],
    videoRecommendation:
      '60s technical demo: show real dev environment -> run the CLI/tool -> show output/time saved -> link docs.',
    officialReferences: [
      { label: 'DevHunt FAQ', url: 'https://devhunt.org/faq' },
    ],
  },
  'indie-hackers': {
    slug: 'indie-hackers',
    priority: 'High',
    priorityNote: 'High fit for bootstrapped and founder-focused SaaS.',
    bestAudience: 'Bootstrapped founders, solo makers, and early startup builders',
    overview:
      'Indie Hackers is a builder community where honest behind-the-scenes build stories outperform bare product links.',
    requirements: [
      'Product profile and transparent founder narrative covering validation, build trade-offs, challenges, and lessons',
    ],
    howToPrepare: [
      'Publish the story behind building the product and ask specific questions instead of dropping links and disappearing.',
    ],
    copyTemplates: [
      {
        title: 'Indie Hackers Launch Story',
        body: 'After finishing my first SaaS, I realised building the app was only part of the challenge — launching, reaching users, and organising growth were harder.\n\nSo I built [Product] to help founders handle [core workflow]. Would love honest feedback from makers who have shipped before.',
      },
    ],
    officialReferences: [
      { label: 'Indie Hackers', url: 'https://www.indiehackers.com' },
    ],
  },
  alternativeto: {
    slug: 'alternativeto',
    priority: 'High',
    priorityNote: 'High priority if your SaaS competes in an established software category.',
    bestAudience: 'Buyers actively searching for alternatives to known tools',
    overview:
      'AlternativeTo helps users searching for replacements to major products (e.g. Trello, Notion, Slack, CRM tools) discover newer focused options.',
    requirements: [
      'Product name, official website, supported platforms, pricing/licensing model, categories, screenshots, features',
    ],
    howToPrepare: [
      'State honestly who should switch, what differs, and what features are intentionally omitted — never claim parity you do not have.',
    ],
    officialReferences: [
      { label: 'AlternativeTo', url: 'https://alternativeto.net' },
    ],
  },
  saashub: {
    slug: 'saashub',
    priority: 'Medium',
    priorityNote: 'Useful for software discovery, category comparison, and evergreen SEO referrals.',
    bestAudience: 'Software buyers researching categories and tool comparisons',
    overview:
      'SaaSHub indexes software products, categories, and alternatives for buyers comparing tools.',
    requirements: [
      'Official URL, short & long description, category, pricing model, key features, screenshots, genuine alternatives',
    ],
    howToPrepare: [
      'Keep use cases, integrations, and pricing crystal clear; avoid stuffing unrelated competitor names for search clicks.',
    ],
    officialReferences: [
      { label: 'SaaSHub', url: 'https://www.saashub.com' },
    ],
  },
  futurepedia: {
    slug: 'futurepedia',
    priority: 'High',
    priorityNote: 'High fit for genuine AI-powered products (skip if your SaaS is not AI-driven).',
    bestAudience: 'AI-tool discovery audience',
    overview:
      'Futurepedia curates genuine AI applications across writing, coding, automation, and productivity workflows.',
    requirements: [
      'Product name, official URL, AI category, concrete AI workflow explanation, pricing, screenshots & demo video',
    ],
    howToPrepare: [
      'Explain clearly what the user inputs, what the AI produces, and where human review fits — skip generic "AI-powered revolution" buzzwords.',
    ],
    officialReferences: [
      { label: 'Futurepedia Submit', url: 'https://www.futurepedia.io/submit-tool' },
    ],
  },
  toolify: {
    slug: 'toolify',
    priority: 'Medium',
    priorityNote: 'Medium priority AI directory for products with a genuine AI use case.',
    bestAudience: 'AI-tool discovery audience',
    overview:
      'Toolify indexes AI applications across structured categories with high discovery volume.',
    requirements: [
      'Live AI tool URL, category classification, concise description, and pricing (confirm live listing fees on site)',
    ],
    howToPrepare: [
      'Describe the concrete input -> AI output workflow clearly and track referral conversion with UTMs.',
    ],
    officialReferences: [
      { label: 'Toolify Submit', url: 'https://www.toolify.ai/submit' },
    ],
  },
  g2: {
    slug: 'g2',
    priority: 'Medium',
    priorityNote: 'Medium priority until you have real B2B customers who can leave verified reviews.',
    bestAudience: 'B2B software buyers researching and comparing vendors',
    overview:
      'G2 is a major B2B software review marketplace used during vendor selection — prioritise once you have real B2B customers.',
    requirements: [
      'Verified business product & domain, feature list, pricing, screenshots, integrations, and honest customer reviews',
    ],
    howToPrepare: [
      'Ask real satisfied B2B customers politely for honest reviews — never buy reviews or ask staff to pose as customers.',
    ],
    copyTemplates: [
      {
        title: 'Honest Review Request',
        body: 'Hi [Name], thanks for using [Product]. If you have a few minutes, we’d appreciate an honest review on G2 sharing your experience — it helps other teams evaluate whether we fit their workflow.',
      },
    ],
    officialReferences: [
      { label: 'G2 Vendor Portal', url: 'https://sell.g2.com' },
    ],
  },
  capterra: {
    slug: 'capterra',
    priority: 'Medium',
    priorityNote: 'Medium priority for established B2B SaaS collecting verified customer reviews.',
    bestAudience: 'B2B software buyers',
    overview:
      'Capterra (Gartner Digital Markets) helps B2B buyers compare software once you have a stable product and customer base.',
    requirements: [
      'Verified B2B SaaS profile, clear pricing, feature checklist, screenshots, and real customer reviews',
    ],
    howToPrepare: [
      'Focus on getting your first customers first, then collect genuine customer reviews systematically.',
    ],
    officialReferences: [
      { label: 'Capterra Vendor Signup', url: 'https://www.capterra.com/vendors/sign-up' },
    ],
  },
  fazier: {
    slug: 'fazier',
    priority: 'High',
    priorityNote: 'Helpful indie directory for early awareness and discovery.',
    bestAudience: 'Indie makers and early SaaS adopters',
    overview:
      'Fazier helps indie SaaS products reach early users and gain initial directory visibility.',
    requirements: ['Startup name, tagline, visuals, and category selection'],
    howToPrepare: ['Reuse your prepared Launch Asset Kit (logo, pitch, 3–5 screenshots) and track referral clicks via UTM.'],
    officialReferences: [{ label: 'Fazier', url: 'https://fazier.com' }],
  },
};

export const PRIORITY_MATRIX = [
  { platform: 'Product Hunt', audience: 'Founders, makers, early adopters', priority: 'Very high' },
  { platform: 'Hacker News (Show HN)', audience: 'Developers, technical founders', priority: 'Very high (technical)' },
  { platform: 'BetaList', audience: 'Early adopters discovering startups', priority: 'High' },
  { platform: 'Uneed', audience: 'Indie makers and product enthusiasts', priority: 'High' },
  { platform: 'Peerlist Launchpad', audience: 'Developers, designers and builders', priority: 'High' },
  { platform: 'Microlaunch', audience: 'Indie founders and SaaS makers', priority: 'High' },
  { platform: 'DevHunt', audience: 'Developer-tool users', priority: 'High (dev tools)' },
  { platform: 'Indie Hackers', audience: 'Bootstrapped founders', priority: 'High (founder SaaS)' },
  { platform: 'AlternativeTo', audience: 'Users comparing alternatives', priority: 'High (established)' },
  { platform: 'SaaSHub', audience: 'Software researchers & comparers', priority: 'Medium' },
  { platform: 'Futurepedia', audience: 'AI-tool discovery audience', priority: 'High (AI products)' },
  { platform: 'Toolify', audience: 'AI-tool discovery audience', priority: 'Medium' },
  { platform: 'G2', audience: 'B2B software buyers', priority: 'Medium (B2B)' },
  { platform: 'Capterra', audience: 'Business software buyers', priority: 'Medium (B2B)' },
];

export const THIRTY_DAY_DIRECTORY_SCHEDULE = [
  {
    window: 'Days 1–7: Preparation',
    platforms: ['Asset Kit', 'Analytics & UTMs', 'Demo Video'],
    actions: [
      'Finalise product positioning & reusable Launch Asset Kit',
      'Record your main product walkthrough & capture production screenshots',
      'Check full signup/onboarding flow & configure UTM analytics',
    ],
  },
  {
    window: 'Days 8–14: First Launches',
    platforms: ['Product Hunt', 'Peerlist Launchpad', 'Uneed'],
    actions: [
      'Publish sequentially so you can respond to every comment',
      'Share updates, gather feedback, and tag referral traffic accurately',
    ],
  },
  {
    window: 'Days 15–21: Niche Launches',
    platforms: ['BetaList', 'DevHunt', 'Hacker News', 'Microlaunch'],
    actions: [
      'Pick strictly by product fit (skip Show HN unless genuinely technical)',
      'Respond candidly and ship quick improvements from user feedback',
    ],
  },
  {
    window: 'Days 22–30: Long-Term Listings',
    platforms: ['AlternativeTo', 'SaaSHub', 'Futurepedia / Toolify', 'G2 / Capterra'],
    actions: [
      'Build evergreen comparison & AI directory listings where eligible',
      'Follow up with signups, invite real reviews, and calculate paid CAC per directory',
    ],
  },
];

export const LAUNCH_ASSET_KIT = [
  {
    group: 'A. Brand Assets',
    items: ['Logo (SVG & PNG)', 'Square icon & favicon', 'Brand colours', 'Live app screenshots', 'Social cover & banner'],
  },
  {
    group: 'B. Product Info',
    items: ['Name, tagline & pitches', 'Category, audience & pain', '3 core benefits & features', 'Pricing, website, demo & signup URLs'],
  },
  {
    group: 'C. Founder Info',
    items: ['Founder name & profile URL', 'Authentic origin story', 'Differentiator & current stage', 'Specific feedback requested'],
  },
  {
    group: 'D. Video & E. Tracking',
    items: ['15s teaser, 30s demo & 60s walkthrough', 'Raw technical demo (Show HN/DevHunt)', 'UTM links, signup & paid attribution'],
  },
];

export const ASSET_SOURCING_MAP = [
  { item: 'Product name & logo', source: 'Brand files' },
  { item: 'Tagline & short description', source: 'Positioning doc & website hero' },
  { item: 'Screenshots & demo video', source: 'Live production application' },
  { item: 'Target audience & competitors', source: 'Customer & competitor research' },
  { item: 'Testimonials & metrics', source: 'Real user feedback & live analytics only' },
  { item: 'Traffic & conversions', source: 'Google Analytics, Search Console & billing DB' },
];

export const LAUNCH_VIDEO_FORMATS = [
  {
    title: 'Product Trailer (20–30s)',
    useFor: 'X, LinkedIn, Instagram, Hero section',
    structure: 'Hook -> Problem -> Product intro -> 3 quick features -> CTA',
  },
  {
    title: 'Directory Demo (45–90s)',
    useFor: 'Product Hunt, Uneed, Peerlist, Microlaunch, BetaList',
    structure: 'Problem -> Intro -> Main workflow -> Key features -> Result -> CTA',
  },
  {
    title: 'Technical Walkthrough (60–120s)',
    useFor: 'Hacker News, DevHunt, GitHub README',
    structure: 'Working product immediately -> Technical problem -> Live execution -> Architecture trade-off',
  },
  {
    title: 'Founder Story (45–90s)',
    useFor: 'Product Hunt, Indie Hackers, X, LinkedIn',
    structure: 'Pain noticed -> Why old tools failed -> What you built -> Feedback wanted',
  },
  {
    title: 'Feature Clip (15–45s)',
    useFor: 'Social feeds, Changelog, Retargeting',
    structure: 'Feature bottleneck -> Live click-through -> Concrete outcome',
  },
];

export const VIDEO_TOOLS_GUIDE = {
  free: [
    'OBS Studio — desktop workflows & mic recording',
    'CapCut — cuts, subtitles & simple zooms',
    'Canva — title cards & thumbnails',
    'DaVinci Resolve — advanced free editing',
    'Loom — quick narrated walkthroughs',
  ],
  paid: [
    'Screen Studio — smooth zooms & cursor highlights',
    'Tella — presenter-style product demos',
    'Camtasia — instructional tutorials',
    'Adobe Premiere Pro — full post-production',
  ],
};

export const LAUNCH_CASE_STUDIES = [
  {
    name: 'Loom (Openvid)',
    platform: 'Product Hunt (2016)',
    summary:
      'Product Hunt’s founder interview reported 3,000+ signups in the first 24 hours. Beyond the spike, the team watched real user behaviour, shifted from usability testing to simple async video messaging, and replied personally with video messages.',
    takeaways: [
      'Demonstrate a clear problem simply',
      'Treat launch day as a live conversation with early adopters',
      'Adapt positioning based on what users actually do, not just hype metrics',
    ],
    sources: [
      {
        label: 'How Loom’s bet on Product Hunt paid off',
        url: 'https://www.producthunt.com/stories/how-loom-s-bet-on-product-hunt-paid-off',
      },
      {
        label: '8 traction metrics from PH launches',
        url: 'https://www.producthunt.com/stories/8-traction-metrics-from-successful-product-hunt-launches',
      },
    ],
  },
  {
    name: 'Notion (1.0)',
    platform: 'Product Hunt & Founder Distribution (2016)',
    summary:
      'Sequoia’s spotlight describes how the founders iterated thoroughly before March 2016, prepared a focused Product Hunt launch, and reached early adopters who already felt workspace fragmentation pain.',
    takeaways: [
      'Ensure the product delivers sustained retention before pushing distribution',
      'Combine product clarity, founder story, and relevant initial networks',
      'Never confuse a launch-day spike with long-term product-market fit',
    ],
    sources: [
      {
        label: 'Sequoia: Notion Spotlight',
        url: 'https://sequoiacap.com/article/notion-spotlight',
      },
    ],
  },
];
