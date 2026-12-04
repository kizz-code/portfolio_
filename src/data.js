// All portfolio copy lives here. Source of truth: the résumé (public/Kshitiz_Kumar_Resume.pdf).
// Extra detail is only used where it can be traced:
// - Abhedya-Chakra: Srijan-coders/bench/results.md, eval/report.md, README.
// - Equinext: résumé, plus features git shows Kshitiz authored. No internal metrics.
// - ShopEasy: résumé + the project README ("Design decisions", "Limitations").
// - Site case study: measured locally (build output, throttled Lighthouse-style run).

export const links = {
  email: 'kshitizashok2@gmail.com',
  phone: '+91 93026 55144',
  phoneHref: 'tel:+919302655144',
  github: 'https://github.com/kizz-code',
  linkedin: 'https://www.linkedin.com/in/kshitiz-kumar11',
  leetcode: 'https://leetcode.com/u/Kizziee/',
  resume: '/Kshitiz_Kumar_Resume.pdf',
  source: 'https://github.com/kizz-code/portfolio_',
}

export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
]

export const heroShots = [
  { key: 'dashboard', label: 'Dashboard', alt: 'Abhedya-Chakra dashboard: where 300 victims\' money went, across collector, distributor and cash-out accounts, and how much can still be frozen.' },
  { key: 'trace', label: 'Victim trace', alt: 'Abhedya-Chakra victim trace: one complainant\'s money followed layer by layer with exact amounts and times.' },
  { key: 'network', label: 'Network', alt: 'Abhedya-Chakra network view: one victim\'s trail through a collector account and its distributors.' },
]

// Three real product screens that shuffle forward in the hero.
export const heroStack = [
  { img: 'abhedya-dashboard-800', name: 'Abhedya-Chakra', note: '1st Prize, Void Hacks 8.0', href: '#case/abhedya', w: 800, h: 357 },
  { img: 'shopeasy-640', name: 'ShopEasy', note: 'full-stack store with Razorpay', href: '#case/shopeasy', w: 640, h: 400 },
  { img: 'cryptex-640', name: 'Cryptex', note: 'crypto market analytics', href: '#projects', w: 640, h: 400 },
]

export const marquee = [
  ['1st Prize', 'Void Hacks 8.0'],
  ['Full Stack Developer', 'Equinext'],
  ['Incoming', 'Software Engineering Intern at EPAM'],
  ['2M transactions', 'in under 30 s'],
  ['1,073 of 1,073', 'mules found, 0 false positives'],
  ['600+', 'commits on a fintech product'],
]

export const award = {
  facts: [
    ['Format', '36-hour hackathon'],
    ['Theme', 'Cyber security and digital forensics'],
    ['Problem set with', 'Indore Police Commissionerate'],
    ['Team', 'Srijan-Coders, four members'],
  ],
  results: [
    { value: '26.7 s', label: 'to ingest, index and score 2M transactions (target: 60 s)' },
    { value: '1073', label: 'mule accounts found, all of them, with 0 false positives' },
    { value: '300/300', label: 'victim trails traced exactly across three mule layers' },
    { value: '3.7 ms', label: 'median for a four-hop victim money trace' },
  ],
}

export const proof = [
  { tag: 'Now', title: 'Full Stack Developer', sub: 'Equinext, internship since June 2026', href: '#experience' },
  { tag: 'Incoming', title: 'Software Engineering Intern', sub: 'EPAM Systems', href: '#experience' },
  { tag: '1st Prize', title: 'Void Hacks 8.0', sub: 'Abhedya-Chakra, team Srijan-Coders', href: '#case/abhedya', accent: true },
  { tag: '4th year', title: 'B.Tech Computer Science', sub: 'IET DAVV, Indore, class of 2027', href: '#about' },
]

/* ── Featured work ─────────────────────────────────────────── */

export const featured = {
  id: 'abhedya',
  name: 'Abhedya-Chakra',
  award: '1st Prize, Void Hacks 8.0',
  value: 'An offline engine that finds money-mule accounts in a bank export and traces a fraud victim\'s money, rupee by rupee, to where it can still be frozen.',
  role: 'I built the final engine, its API and the officer interface we demoed in the finale.',
  problem: 'Victims call the 1930 cyber-fraud helpline after their money has already hopped through several mule accounts. Officers get multi-bank exports with millions of rows.',
  engineering: 'DuckDB ingest, a NumPy graph of every transfer, explainable risk scoring, and a ledger-replay trace that knows exactly how much each account still holds.',
  decision: 'Rules an officer can read instead of a black-box model, and an output firewall that blocks any document containing a value it cannot verify.',
  result: '2M transactions processed in under 30 s; all 1,073 mule accounts found with zero false positives on the official dataset.',
  stack: ['Python', 'DuckDB', 'NumPy', 'FastAPI', 'React', 'TypeScript', 'D3'],
}

/* ── Experience ────────────────────────────────────────────── */

export const experience = [
  {
    org: 'EPAM Systems',
    role: 'Software Engineering Intern',
    period: 'Incoming',
    upcoming: true,
    summary: 'I\'ve secured an upcoming internship at EPAM. I\'ll add what I work on once I start.',
  },
  {
    org: 'Equinext',
    orgHref: 'https://equinextstrategies.com',
    role: 'Full Stack Developer',
    period: 'Jun 2026 - Present',
    place: 'Indore, internship',
    summary: 'A live mutual-fund analytics platform for wealth management. I ship features on it: NAV tracking, benchmark comparison and holdings analysis. 600+ commits to the product since June.',
    points: [
      { k: 'Ownership', v: 'Each feature end to end, from the business requirement and API contract to the deployed UI.' },
      { k: 'Reliability', v: 'REST integrations for fund search, NAV history, benchmarks and holdings, with request timeouts and a database-first fallback so analytics stay up when upstream sources are slow or down.' },
      { k: 'Data', v: 'Modelled and queried the SQLite data layer, and built ingestion checks that stop malformed or missing NAV records before they reach a dashboard.' },
      { k: 'Frontend', v: 'Reusable React and Next.js chart and table components for NAV time series and holdings, so a new analytics screen reuses instead of rebuilds.' },
    ],
    note: 'I also use AI-assisted tooling for scaffolding, SQL and test drafts, and review every generated change before it merges.',
    stack: ['Next.js', 'React', 'TypeScript', 'SQLite', 'REST', 'Recharts', 'Tailwind CSS', 'Vitest'],
  },
]

/* ── Selected projects ─────────────────────────────────────── */

export const projects = [
  {
    id: 'shopeasy',
    name: 'ShopEasy',
    img: 'shopeasy',
    value: 'A full-stack store with real payments: catalogue, server-side cart, Razorpay checkout and an admin panel.',
    role: 'Built the frontend and the Express API.',
    engineering: 'Layered REST API (routes, controllers, models) behind JWT middleware, with role-based access separating admins from customers.',
    result: 'Deployed and live.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Razorpay'],
    live: 'https://shopeasy-frontend-wine.vercel.app',
    repos: [
      { label: 'Frontend', href: 'https://github.com/kizz-code/shopeasy-frontend' },
      { label: 'API', href: 'https://github.com/kizz-code/shopeasy-backend' },
    ],
    caseStudy: true,
  },
  {
    id: 'cryptex',
    name: 'Cryptex',
    img: 'cryptex',
    value: 'A crypto market analytics dashboard over the CoinGecko API: live prices, 1D/7D/30D trends and a persistent watchlist.',
    role: 'Designed and built it.',
    engineering: 'Error boundaries and graceful degradation per panel, so one failed or slow upstream call never blanks the screen.',
    result: 'Deployed and live.',
    stack: ['React', 'Tailwind CSS', 'Recharts', 'CoinGecko API'],
    live: 'https://cryptex-plum.vercel.app/',
    repos: [{ label: 'Code', href: 'https://github.com/kizz-code/Cryptex' }],
  },
]

export const moreProjects = [
  {
    name: 'Arcadia',
    kind: 'Stock portfolio tracker, Next.js',
    desc: 'Holdings with P&L from Alpha Vantage, allocation charts and CSV export. Serves cached prices when the free tier rate-limits.',
    links: [
      { label: 'Live', href: 'https://arcadia-omega.vercel.app/dashboard' },
      { label: 'Code', href: 'https://github.com/kizz-code/arcadia' },
    ],
  },
  {
    name: 'Ping and HTTP client',
    kind: 'Systems, C++ on Linux',
    desc: 'An ICMP ping with checksums and RTT/TTL measurement, and an HTTP/1.1 client over raw TCP sockets, without libcurl.',
    links: [
      { label: 'Ping', href: 'https://github.com/kizz-code/Ping-tool' },
      { label: 'HTTP client', href: 'https://github.com/kizz-code/http-client-cpp' },
    ],
  },
  {
    name: 'This site',
    kind: 'React, prerendered at build',
    desc: 'Static HTML that hydrates, about 60 KB of compressed JS, CSS-only motion, and a light/dark theme.',
    links: [
      { label: 'How it\'s built', href: '#case/site' },
      { label: 'Code', href: 'https://github.com/kizz-code/portfolio_' },
    ],
  },
]

/* ── Engineering depth: architecture diagrams ──────────────── */

export const systems = [
  {
    id: 'abhedya',
    label: 'Abhedya-Chakra',
    caption: 'Offline, on one laptop. Every number below comes from the team\'s benchmark and evaluation reports.',
    nodes: [
      { t: 'Bank export', s: 'CSV, 2M rows', d: 'Treated as evidence: the file is hashed before and after every run and never written to.' },
      { t: 'Ingest', s: 'DuckDB', d: 'Every row is kept. Malformed values get data-quality flags and stay out of the money graph instead of crashing the load. Ingest and indexing take about 12.7 s for 2M rows.' },
      { t: 'Money graph', s: 'NumPy CSR arrays', d: 'Accounts and transfers stored as compressed sparse rows, so walking several hops is array indexing rather than SQL joins.' },
      { t: 'Detection', s: 'Risk score 0-100', d: 'Four named checks (fast pass-through, splitting or gathering, cash-out channels, links to other suspects) combine into one score. Every flag carries its reasons. 1,073 of 1,073 mules found, 0 false positives on the official file.' },
      { t: 'Ledger trace', s: '4 hops, 3.7 ms', d: 'Replays each account\'s ledger in time order and matches every payment out to money that arrived 3 to 15 minutes earlier, so the amount still held in each account is exact.' },
      { t: 'Evidence firewall', s: 'SHA-256', d: 'Every account, IFSC, transaction ID and amount in a document must match the data, or the document is blocked. A local model may draft narrative but never writes a number.' },
      { t: 'Officer UI', s: 'React, offline', d: 'Dashboard, victim trace, network view, and exports: FIR draft, case diary and one debit-hold notice per bank.' },
    ],
  },
  {
    id: 'equinext',
    label: 'Equinext analytics',
    caption: 'The shape of the data path I work on, kept at a level that exposes nothing internal.',
    nodes: [
      { t: 'Upstream sources', s: 'Fund data APIs', d: 'Fund search, NAV history, benchmarks and holdings come from third-party sources that can be slow or unavailable.' },
      { t: 'Integration layer', s: 'REST + timeouts', d: 'Each upstream call has a timeout. When a source is slow or down, the request falls back to the database instead of failing.' },
      { t: 'Validation', s: 'Ingestion checks', d: 'Malformed or missing NAV records are caught at ingestion, before they can reach a chart.' },
      { t: 'Data layer', s: 'SQLite', d: 'The relational model and queries behind fund analytics: NAV series, benchmarks and holdings.' },
      { t: 'Dashboards', s: 'Next.js + React', d: 'Reusable time-series and holdings components (Recharts) shared across analytics screens.' },
    ],
  },
]

/* ── Skills mapped to evidence ─────────────────────────────── */

export const skills = [
  { group: 'Frontend', items: [
    ['React', [['Equinext', '#experience'], ['ShopEasy', '#case/shopeasy'], ['Cryptex', '#work']]],
    ['Next.js', [['Equinext', '#experience'], ['Arcadia', '#more']]],
    ['TypeScript', [['Equinext', '#experience'], ['Abhedya-Chakra', '#case/abhedya']]],
    ['Recharts, D3', [['Equinext', '#experience'], ['Cryptex', '#work'], ['Abhedya-Chakra', '#case/abhedya']]],
  ] },
  { group: 'Backend and APIs', items: [
    ['Node.js, Express', [['ShopEasy', '#case/shopeasy']]],
    ['REST API design', [['Equinext', '#experience'], ['ShopEasy', '#case/shopeasy']]],
    ['JWT, role-based access', [['ShopEasy', '#case/shopeasy']]],
    ['Python, FastAPI', [['Abhedya-Chakra', '#case/abhedya']]],
  ] },
  { group: 'Data', items: [
    ['SQL, SQLite', [['Equinext', '#experience']]],
    ['MongoDB, aggregation', [['ShopEasy', '#case/shopeasy']]],
    ['DuckDB, NumPy', [['Abhedya-Chakra', '#case/abhedya']]],
  ] },
  { group: 'Systems', items: [
    ['C++, raw sockets', [['Ping and HTTP client', '#more']]],
    ['TCP, ICMP, HTTP/1.1', [['Ping and HTTP client', '#more']]],
  ] },
  { group: 'Foundations and delivery', items: [
    ['DSA', [['LeetCode', 'https://leetcode.com/u/Kizziee/']]],
    ['Testing', [['pytest, Playwright', '#case/abhedya'], ['Vitest', '#experience']]],
    ['Git, CI, Vercel', [['GitHub Actions', '#case/abhedya'], ['This site', '#case/site']]],
  ] },
]

export const achievements = [
  { title: '1st Prize, Void Hacks 8.0', body: 'With Abhedya-Chakra, team Srijan-Coders. A 36-hour hackathon; the problem statement was set with the Indore Police Commissionerate.', href: '#case/abhedya', cta: 'Case study' },
  { title: 'Finalist, national 48-hour hackathon', body: 'Built the full React frontend of KisanMitra, an AI platform for farmers: crop disease detection, market prices and weather.' },
  { title: 'Regular DSA practice on LeetCode', body: 'Arrays, strings, linked lists, trees, graphs and greedy.', href: 'https://leetcode.com/u/Kizziee/', cta: 'Profile', external: true },
  { title: 'Core organiser, college cultural event', body: 'Ran a 500+ attendee programme end to end.' },
]

/* ── Case studies (opened at #case/<id>) ───────────────────── */

export const caseStudies = {
  abhedya: {
    kicker: '1st Prize, Void Hacks 8.0',
    title: 'Abhedya-Chakra',
    lede: 'Money-mule detection, tracing and freeze engine for the 1930 cyber-fraud helpline. Built in 36 hours with team Srijan-Coders.',
    facts: [['Role', 'Engine, API, officer UI'], ['Team', 'Kartikey Yadav, Sarthak Malakar, Vaishnavi Khatri, me'], ['Format', '36-hour hackathon'], ['Problem set with', 'Indore Police Commissionerate']],
    image: { key: 'dashboard', alt: 'Abhedya-Chakra dashboard: where 300 victims\' money went, and how much can still be frozen.' },
    sections: [
      { h: 'Context', p: 'When a victim reports cyber fraud, the money has usually moved through several mule accounts within minutes: collectors, then distributors, then cash-out. Officers receive multi-bank transaction exports with millions of rows, and spreadsheets give up.' },
      { h: 'Constraints', list: ['Run fully offline on one laptop: the data cannot leave the machine.', 'Ingest and score 2,000,000 transactions within 60 seconds.', 'Trace a victim four hops deep in under 2 seconds.', 'Documents must be safe to put in front of a court: no invented numbers.'] },
      { h: 'Approach', p: 'Load the export with DuckDB, keep every row, and flag bad values instead of failing. Build the transfer graph as NumPy CSR arrays. Score every account with four named checks. Trace a victim by replaying each account\'s ledger in time order, so the amount still sitting in each account is exact, not estimated.' },
      { h: 'Key decisions', list: [
        'Explainable rules over a model. The team also tried a LightGBM and XGBoost scorer on a separate branch; the final build detects with rules, because an officer has to defend every flag.',
        'Ledger replay over graph search. Matching each payment out to money that arrived 3 to 15 minutes earlier gives rupee-exact holdings, which is what a freeze notice needs.',
        'An output firewall. Every account, IFSC, transaction ID and amount in a document is checked against the data; one unverifiable value blocks release.',
        'AI only for prose. A local model (Ollama) may draft the case-diary narrative from evidence IDs; it never writes a number and falls back to templates.',
      ] },
      { h: 'Challenges', p: 'The organisers\' statement said 1,500 mules, but the file contained 1,073. We reported 1,073 rather than padding the list. On independently generated data, recall was about 92%, not 100%, and we say so.' },
      { h: 'Outcome', list: ['1st Prize at Void Hacks 8.0.', '2M transactions ingested, indexed and scored in 26.7 s (median of five runs; target 60 s).', '1,073 of 1,073 mules found, 0 false positives among 23,500 regular accounts.', '300 of 300 victim trails traced exactly; four-hop trace in 3.7 ms median.', '228 automated tests, including browser workflows, run in CI on every push.'] },
    ],
    links: [],
    note: 'The source is private. I\'m happy to walk through the code and architecture in an interview.',
  },
  shopeasy: {
    kicker: 'Full-stack project',
    title: 'ShopEasy',
    lede: 'A store with a server-side cart, Razorpay checkout and an admin panel for products, stock and orders.',
    facts: [['Role', 'Frontend and API'], ['Stack', 'React, Express, MongoDB, JWT, Razorpay'], ['Status', 'Live']],
    image: { key: 'shopeasy', alt: 'ShopEasy storefront: search bar and product categories.' },
    sections: [
      { h: 'Architecture', p: 'React frontend on Vercel. Express API on Render, organised as routes, controllers and models, with JWT middleware and role-based access for admin routes. MongoDB Atlas for data.' },
      { h: 'Key decisions', list: [
        'The cart lives on the server. A localStorage cart can be edited in devtools to change prices; a MongoDB cart means prices and stock are checked by code the user cannot touch.',
        'Placing an order claims the cart atomically. One findOneAndUpdate reads the items and empties the cart, so a double-clicked "Place order" creates one order, not two.',
        'Order items are copied, not referenced, so an old order does not change when a price does.',
        'Sorting is whitelisted, so the query string cannot ask the database to sort by arbitrary fields.',
      ] },
      { h: 'Known limits', list: ['JWT in localStorage; httpOnly cookies would be safer but need CSRF handling.', 'Regex search gives substring matching but cannot use an index; a large catalogue would need Atlas Search.', 'No automated frontend tests yet; the end-to-end script covers the API.'] },
    ],
    links: [
      { label: 'Live demo', href: 'https://shopeasy-frontend-wine.vercel.app' },
      { label: 'Frontend code', href: 'https://github.com/kizz-code/shopeasy-frontend' },
      { label: 'API code', href: 'https://github.com/kizz-code/shopeasy-backend' },
    ],
  },
  site: {
    kicker: 'Built this site',
    title: 'This portfolio',
    lede: 'A React site that ships as static HTML, so the content is readable before JavaScript loads.',
    facts: [['Stack', 'React 18, Vite'], ['Hosting', 'Vercel'], ['Fonts', 'Geist, self-hosted']],
    sections: [
      { h: 'Architecture', p: 'At build time the app is rendered to HTML with React\'s server renderer, then hydrated in the browser. All copy lives in one data file, with each claim traceable to the résumé or a project\'s own reports.' },
      { h: 'Performance', list: ['About 60 KB of compressed JavaScript; the email library loads only when the form is sent.', 'Two self-hosted variable fonts, 52 KB total; only the main one is preloaded.', 'Responsive WebP screenshots with fixed dimensions, so nothing shifts as they load.', 'Motion is CSS transitions plus one IntersectionObserver; it respects reduced-motion settings.'] },
      { h: 'Accessibility', list: ['Semantic landmarks, a skip link and visible focus rings.', 'Case studies open in a native dialog with focus handling and Escape to close.', 'Every icon-only control has a label.'] },
    ],
    links: [{ label: 'Source code', href: 'https://github.com/kizz-code/portfolio_' }],
  },
}
