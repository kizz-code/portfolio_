// All portfolio copy lives here. Every claim is traceable:
// - Abhedya-Chakra figures: Srijan-coders/bench/results.md, eval/report.md, README "Results".
// - Equinext work: git history of the product repo (features authored by Kshitiz only).
// - Side projects: live demos and public repos under github.com/kizz-code.

export const links = {
  email: 'kshitizashok2@gmail.com',
  phone: '+91 93026 55144',
  phoneHref: 'tel:+919302655144',
  github: 'https://github.com/kizz-code',
  linkedin: 'https://www.linkedin.com/in/kshitiz-kumar11',
  leetcode: 'https://leetcode.com/u/Kizziee/',
  resume: 'https://drive.google.com/file/d/1wmWiXRKunmpl2MucPy0io5eCn_JpLCMW/view?usp=sharing',
  source: 'https://github.com/kizz-code/portfolio_',
}

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'award', label: 'Hackathon' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
]

export const status = [
  { tag: 'Incoming', role: 'Software Engineering Intern', org: 'EPAM Systems', href: '#experience' },
  { tag: 'Now', role: 'Software Development Intern', org: 'Equinext Strategies', href: '#experience' },
  { tag: '1st Place', role: 'Hackathon winner', org: 'Void Hacks 8.0, 2026', href: '#award', award: true },
]

export const heroShots = [
  { img: 'abhedya-dashboard-800', name: 'Abhedya-Chakra', note: '1st place, Void Hacks 8.0', href: '#award', w: 800, h: 357 },
  { img: 'arcadia-640', name: 'Arcadia', note: 'Stock portfolio tracker', href: '#work', w: 640, h: 400 },
  { img: 'cryptex-640', name: 'Cryptex', note: 'Crypto market terminal', href: '#work', w: 640, h: 400 },
]

export const marquee = [
  ['1st Place', 'Void Hacks 8.0'],
  ['Incoming', 'Software Engineering Intern at EPAM'],
  ['Now', 'Software Development Intern at Equinext'],
  ['26.7 s', 'for 2M transactions'],
  ['300/300', 'victim trails traced exactly'],
  ['600+', 'commits on a fintech product'],
]

export const experience = [
  {
    org: 'EPAM Systems',
    role: 'Software Engineering Intern',
    period: 'Upcoming',
    upcoming: true,
    summary: 'I received an offer to join EPAM as a Software Engineering Intern. Details to follow once I start.',
  },
  {
    org: 'Equinext Strategies LLP',
    orgHref: 'https://equinextstrategies.com',
    role: 'Software Development Intern',
    period: 'Jun 2026 - Present',
    summary:
      'Building the investor-facing side of a mutual-fund research and wealth-management platform in Next.js and TypeScript.',
    work: [
      'Fund research pages for every scheme: NAV history against its benchmark, holdings, sector weights versus the benchmark, and peer comparison.',
      'A searchable fund directory with ranking and NAV sparklines drawn on a shared fund-and-benchmark scale.',
      'The goal-based investing journey: risk questions, goal sizing, and a money map of what each goal can buy today.',
      'A database-first data layer with timeouts, so pages stay up when third-party fund APIs are slow or down.',
    ],
    note: '600+ commits to the product repository since June.',
    tech: ['Next.js 15', 'React 19', 'TypeScript', 'SQLite', 'Tailwind CSS', 'Recharts', 'Vitest'],
  },
]

export const award = {
  place: '1st',
  event: 'Void Hacks 8.0',
  year: '2026',
  facts: [
    ['Format', '36-hour hackathon'],
    ['Theme', 'Cyber security and digital forensics'],
    ['Problem set with', 'Indore Police Commissionerate'],
    ['Team', 'Srijan-Coders, four members'],
  ],
  project: 'Abhedya-Chakra',
  tagline: 'Money-mule detection, tracing and freeze engine for the 1930 cyber-fraud helpline.',
  problem:
    'When a victim reports cyber fraud, the money has usually moved through several mule accounts within minutes. Officers receive multi-bank exports with millions of rows, and spreadsheets give up.',
  built:
    'An offline engine that loads a bank transaction export, scores every account for mule behaviour, follows each victim\'s money rupee by rupee to every account that received it, and drafts the FIR, case diary and one debit-hold notice per bank. No data leaves the laptop.',
  role:
    'I built the final engine, its API and the officer interface we demoed in the finale. The team also explored a LightGBM and XGBoost scorer on a separate branch; the final build detects with explainable rules.',
  team: 'Kartikey Yadav, Sarthak Malakar, Vaishnavi Khatri and me.',
  decisions: [
    {
      title: 'DuckDB and NumPy, not a graph database',
      body: 'Ingest with DuckDB, keep every row, flag bad values instead of crashing, and hold the money graph as NumPy CSR arrays.',
    },
    {
      title: 'Trace by replaying ledgers',
      body: 'Each account\'s ledger is replayed in time order, matching every payment out to money that arrived 3 to 15 minutes earlier. That gives the exact amount still held per account, which is what an officer can freeze.',
    },
    {
      title: 'Rules an officer can read',
      body: 'Four named checks combine into a 0-100 risk score. Every flagged account carries its reasons and the points each check added.',
    },
    {
      title: 'AI that never writes a number',
      body: 'A local model drafts the case-diary narrative from evidence IDs only. An output firewall blocks any document that contains a value it cannot verify against the data.',
    },
  ],
  results: [
    { value: '26.7 s', label: 'to ingest, index and score 2M transactions, against a 60 s target' },
    { value: '300/300', label: 'victim trails traced exactly across all three mule layers' },
    { value: '0', label: 'false positives among 23,500 regular accounts in the official dataset' },
    { value: '3.7 ms', label: 'median for a four-hop victim trace' },
  ],
  caveat:
    'Measured on an i5 laptop with 16 GB RAM, median of five runs. On independently generated data the engine found about 92% of clear-cut mules, so the official-file score is not the whole story.',
  tech: ['Python', 'DuckDB', 'NumPy', 'FastAPI', 'Pydantic', 'React 19', 'TypeScript', 'D3', 'Ollama', 'pytest', 'Playwright', 'GitHub Actions'],
  shots: [
    { key: 'dashboard', label: 'Dashboard', alt: 'Abhedya-Chakra dashboard showing where 300 victims\' money went: collectors, distributors and cash-out accounts, with the amount still freezable.' },
    { key: 'trace', label: 'Victim trace', alt: 'Trace view following one victim\'s money layer by layer with exact amounts and times.' },
    { key: 'network', label: 'Fraud network', alt: 'Network view of one victim\'s trail through a collector account and its distributors.' },
    { key: 'freeze-notices', label: 'Freeze notices', alt: 'Generated debit-hold notices, one per bank holding the victim\'s money.' },
  ],
}

export const projects = [
  {
    name: 'Arcadia',
    kind: 'Stock portfolio tracker',
    img: 'arcadia',
    problem: 'Track holdings and profit and loss without a spreadsheet.',
    built: 'A multi-page Next.js app: holdings with live P&L from Alpha Vantage, allocation and trend charts, and CSV export.',
    decision: 'One API layer serves cached prices when the free tier hits its rate limit, so the dashboard never goes blank.',
    tech: ['Next.js', 'Tailwind CSS', 'Recharts', 'Alpha Vantage'],
    live: 'https://arcadia-omega.vercel.app/dashboard',
    repo: 'https://github.com/kizz-code/arcadia',
  },
  {
    name: 'Cryptex',
    kind: 'Crypto market terminal',
    img: 'cryptex',
    problem: 'Follow a handful of coins without an exchange account.',
    built: 'A live top-10 market board, price charts with 1D, 7D and 30D ranges, a watchlist, and two-coin comparison.',
    decision: 'Loading skeletons and error boundaries per panel, so one slow CoinGecko response never blanks the screen.',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Recharts', 'CoinGecko API'],
    live: 'https://cryptex-plum.vercel.app/',
    repo: 'https://github.com/kizz-code/Cryptex',
  },
  {
    name: 'ShopEasy',
    kind: 'Full-stack store',
    img: 'shopeasy',
    problem: 'A complete store flow, from browsing to an admin who manages stock.',
    built: 'Catalogue with search and filters, cart and checkout, JWT authentication, and a role-based admin panel for inventory.',
    decision: 'Frontend and API deploy separately: React on Vercel, Express on Render, MongoDB Atlas for data, CORS between them.',
    tech: ['React', 'Express', 'MongoDB', 'JWT'],
    live: 'https://shopeasy-frontend-wine.vercel.app',
    repo: 'https://github.com/kizz-code/shopeasy-frontend',
    repo2: { label: 'API', href: 'https://github.com/kizz-code/shopeasy-backend' },
  },
]

export const moreProjects = [
  {
    name: 'Ping and HTTP client',
    kind: 'Systems, C++',
    desc: 'An ICMP ping with checksums and RTT/TTL measurement, and an HTTP/1.1 client over raw TCP sockets with no libcurl.',
    tech: 'C++, raw sockets, Linux',
    links: [
      { label: 'Ping', href: 'https://github.com/kizz-code/Ping-tool' },
      { label: 'HTTP client', href: 'https://github.com/kizz-code/http-client-cpp' },
    ],
  },
  {
    name: 'KisanMitra',
    kind: 'National hackathon finalist',
    desc: 'An agriculture assistant for Indian farmers: crop disease detection, market prices and weather, with a multi-language React frontend.',
    tech: 'React, REST APIs',
    links: [],
  },
]

export const principles = [
  {
    title: 'Measure, then claim',
    body: 'Abhedya-Chakra\'s numbers come from a benchmark harness that reports min, median and max over five runs, and the 92% recall on outside data sits right next to the 100%.',
  },
  {
    title: 'Make the reasoning visible',
    body: 'Every flagged account shows which checks fired and how many points each added. Fund pages show past returns beside a benchmark, with dates.',
  },
  {
    title: 'Plan for the dependency failing',
    body: 'Equinext pages fall back to the database when fund APIs time out. Arcadia serves cached prices. The case-diary AI falls back to fixed templates.',
  },
  {
    title: 'Write for the person using it',
    body: 'The police interface uses plain words with Hindi labels, and each recommended action names the accounts to act on and the amount at stake.',
  },
]

export const toolkit = [
  ['Languages', 'TypeScript, JavaScript, Python, C++, SQL, Java'],
  ['Frontend', 'React, Next.js, Tailwind CSS, Recharts, D3'],
  ['Backend and data', 'Node.js, Express, FastAPI, DuckDB, SQLite, MongoDB, MySQL'],
  ['Quality and delivery', 'Vitest, pytest, Playwright, GitHub Actions, Git, Vercel'],
]
