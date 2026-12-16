// Work, and the sign-off band above it: two systems, each followed through the moment its
// input goes bad. Equinext's schematic rows are SAMPLE data (the panel says so);
// Abhedya-Chakra's figures are real numbers from the hackathon run.
// \u00a0 is a no-break space: it keeps a figure with its unit (26.7 s) and short phrases
// (Read only) on one line.

// ── Sign-off: the partner's recommendation, set as a signed title block ──
// The quote is verbatim from the certificate of internship.
export const signoff = {
  label: 'Sign-off',
  org: 'Equinext Strategies LLP',
  quote: 'Kshitiz brought exceptional technical depth, sound product judgement, a strong sense of ownership and an outstanding work ethic, and consistently delivered beyond what was asked of him. … we recommend him wholeheartedly.',
  by: 'Sarthak Badjatiya',
  role: 'Partner, Equinext Strategies LLP',
  doc: 'Certificate of internship · Indore · 1\u00a0Dec\u00a02026',
  cert: {
    src: '/img/equinext-certificate-1600.webp',
    srcSet: '/img/equinext-certificate-800.webp 800w, /img/equinext-certificate-1600.webp 1600w',
    width: 1600,
    height: 1131,
    alt: 'Equinext Strategies internship certificate, signed by the partner',
  },
  link: 'View the certificate (PDF)',
}

export const workHead = {
  index: '02',
  label: 'Work',
  title: 'What happens when the data is wrong',
  intro: 'Two systems I built, followed through the moment their input goes bad.',
}

export const equinext = {
  index: '02.1',
  meta: 'Internship · 22\u00a0Jun to 1\u00a0Dec\u00a02026',
  name: 'Equinext',
  // The fact row under the name.
  facts: [
    { k: 'Length', v: '5 months', small: '22\u00a0Jun to 1\u00a0Dec\u00a02026' },
    { k: 'Status', v: "Live with the firm's clients" },
    { k: 'Scope', v: 'Backend, frontend and product design' },
    { k: 'Sign-off', v: 'Signed off by the partner', href: '#signoff' },
  ],
  factsLabel: 'Equinext at a glance',
  lede: "I set up the firm's mutual fund distribution platform and owned it end to end: backend, frontend and the design of the product. I learned the financial markets side on the job.",
  // The only photo of the owner on the page. 4:3, two sizes. It grows with the scroll.
  photo: {
    src: '/img/equinext-desk-1400.webp',
    srcSet: '/img/equinext-desk-800.webp 800w, /img/equinext-desk-1400.webp 1400w',
    width: 1400,
    height: 1050,
    alt: 'Kshitiz at his desk at Equinext, working on the platform',
    fig: 'Fig. 1',
    caption: 'At Equinext, Indore, November 2026',
  },
  owned: [
    ['Owned', 'The whole platform: NAV tracking, benchmark comparison and holdings analysis, on reusable chart and table components.'],
    ['The call I made', 'Database first, API second. Prices are checked and stored on the way in, so a slow or failing data provider never leaves a fund page blank.'],
    ['Result', "Live with the firm's clients. Signed off with a recommendation from the partner."],
  ],
  tags: ['Next.js', 'React', 'TypeScript', 'SQLite', 'REST'],
  links: [
    { label: 'equinextstrategies.com', href: 'https://equinextstrategies.com' },
    { label: 'Code is private to the firm' },
  ],
  back: { label: "Read the partner's recommendation", href: '#signoff' },
}

export const abhedya = {
  index: '02.2',
  // The tail is bound with no-break spaces so the line wraps after "1st prize," and a
  // separator dot never ends a line.
  meta: 'Hackathon · 1st prize, Void\u00a0Hacks\u00a08.0\u00a0·\u00a036\u00a0hours',
  name: 'Abhedya-Chakra',
  lede: "An offline engine for police cyber cells. It finds money-mule accounts, the accounts used to pass stolen money along, in a multi-bank export, and traces where a fraud victim's money went. Problem set with the Indore Police Commissionerate.",
  // A wide UI screenshot (about 2.24:1). On a phone the whole screen would shrink its text to
  // about 2px, so phones get one panel of the same screen at its own size instead (phone).
  shot: {
    src: '/img/abhedya-trace-1600.webp',
    srcSet: '/img/abhedya-trace-800.webp 800w, /img/abhedya-trace-1600.webp 1600w',
    width: 1600,
    height: 713,
    alt: 'Abhedya-Chakra trace screen, hackathon prototype on sample data',
    fig: 'Fig. 3',
    caption: "Hackathon prototype, shown on the competition's sample data.",
    phone: { src: '/img/abhedya-trace-detail.webp', width: 332, height: 235 },
  },
  owned: [
    ['Owned', 'The final engine, its API and the officer interface we demoed in the finale. Team of four.'],
    ['The call I made', 'Treat the file as evidence: fingerprint it, never write to it, and flag bad values instead of failing, so an officer can trust and repeat the result.'],
    ['Result', "2 million rows loaded and scored in 26.7\u00a0s on one laptop. All 1,073 mule accounts in the organisers' file found; about 92% recall on independently generated data."],
  ],
  tags: ['Python', 'DuckDB', 'NumPy', 'FastAPI', 'React', 'D3'],
  links: [
    { label: 'Read the case study', href: '#case/abhedya' },
    { label: 'Repository is private' },
  ],
}

// Both schematics share these: the label in the panel's bar and the three step names.
export const stripLabel = 'Failure, check, result'
export const stripSteps = ['Failure', 'Check', 'Result']

export const equinextStrip = {
  fig: 'Fig. 2',
  titles: [
    'Prices arrive from outside. Some are wrong.',
    'Nothing is stored until it passes.',
    "When the source goes quiet, the page doesn't.",
  ],
  toggle: 'Simulate a source outage',
  source: { name: 'source: fund price API', up: 'responding', down: 'not responding' },
  columns: ['scheme', 'date', 'nav'],
  lanes: { ok: 'stored', held: 'held', dropped: 'dropped' },
  gate: 'Check',
  // Incoming rows and the verdict each one gets. bad: which cell is wrong (accent).
  // state drives the lane: ok (stored), held (kept back with a reason), dropped.
  rows: [
    { scheme: '120503', date: '12\u00a0Nov', nav: '84.2716', verdict: 'passed', state: 'ok' },
    { scheme: '118989', date: '12\u00a0Nov', nav: 'null', bad: 'nav', verdict: 'held: price missing', state: 'held' },
    { scheme: '119551', date: '12\u00a0Nov', nav: '41.0083', verdict: 'passed', state: 'ok' },
    { scheme: '119551', date: '12\u00a0Nov', nav: '41.0083', dup: true, verdict: 'dropped: duplicate', state: 'dropped' },
    { scheme: '125497', date: '31\u00a0Nov', bad: 'date', nav: '63.1170', verdict: 'held: no such date', state: 'held' },
    { scheme: '100356', date: '13\u00a0Nov', nav: '-12.80', bad: 'nav', verdict: 'held: below zero', state: 'held' },
  ],
  fund: {
    label: 'Scheme\u00a0120503, latest NAV',
    price: '₹84.27',
    // Sparkline points in a 150 x 46 box (sample shape).
    spark: [[2, 38], [20, 34], [36, 36], [52, 27], [68, 29], [84, 20], [100, 23], [116, 14], [132, 16], [148, 8]],
    up: 'Live price, checked',
    down: 'Source down. Showing the stored price from 12\u00a0Nov.',
  },
  foot: 'Sample rows. The checks and the fallback are how the platform works.',
}

export const abhedyaStrip = {
  fig: 'Fig. 4',
  titles: [
    'A bank export is evidence.',
    "Fingerprint first. Read\u00a0only. Flag, don't fail.",
    'Then it follows the money.',
  ],
  file: { name: 'multi_bank_export.csv', rows: '2,000,000\u00a0rows' },
  failure: 'Exports arrive with missing and impossible values, and the file itself must never change.',
  checks: [
    'SHA-256 taken before the run, checked after it',
    'Opened read-only. Never modified.',
    'Bad values flagged with a reason. The run continues.',
  ],
  // count: the number the figure counts up to (the text is what shows without JavaScript).
  stats: [
    { value: '2,000,000', label: 'rows loaded', count: { to: 2000000, sep: true } },
    { value: '24,873', label: 'accounts scored', count: { to: 24873, sep: true } },
    { value: '26.7\u00a0s', label: 'load and score', count: { to: 26.7, dec: 1, suffix: '\u00a0s' } },
  ],
  // One victim's money, hop by hop. The last hop is what can still be frozen.
  // Amounts are written as "lakh" in full (1 lakh = 100,000), not the bare "L" of Indian
  // shorthand, so a reader outside India can still read them.
  chain: [
    { value: '₹5\u00a0lakh', label: 'taken from victim' },
    { value: '1', label: 'collector', detail: 'same minute', nodes: 1 },
    { value: '5', label: 'distributors', detail: '+6\u00a0min', nodes: 5 },
    { value: '5', label: 'cash-out accounts', detail: '+17\u00a0min', nodes: 5 },
    { value: '₹5\u00a0lakh', label: 'can still be frozen', detail: '11\u00a0accounts, 7\u00a0banks', ok: true },
  ],
  trace: '4 hops traced in 3.7\u00a0ms, one case from the hackathon data',
  foot: 'Real figures from the hackathon run.',
}
