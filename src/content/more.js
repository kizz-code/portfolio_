// 03 "Also built": four smaller projects, set as a parts list with a plate for each.
// A link whose href starts with "#" stays on the page (case dialogs); the rest open a new tab.

export const moreHead = {
  index: '03',
  label: 'Parts list',
  title: 'Also built',
}

// The list's column heads (wide screens only).
export const partsHead = ['No.', 'Plate', 'Part', 'Links']
// The tag on a plate that is a drawing, not a screenshot.
export const sketchTag = 'Sketch'

export const moreProjects = [
  {
    id: 'shopeasy',
    no: '03.1',
    fig: 'Fig. 5a',
    name: 'ShopEasy',
    // Two sizes of the same 16:10 screenshot: /img/shopeasy-640.webp and -1200.webp
    img: { base: 'shopeasy', alt: 'ShopEasy storefront' },
    desc: "Full-stack store with JWT auth, an admin panel and Razorpay checkout in test mode. The server verifies Razorpay's signature and that the payment belongs to the order before marking it paid.",
    links: [
      { label: 'Live', href: 'https://shopeasy-frontend-wine.vercel.app' },
      { label: 'Frontend', href: 'https://github.com/kizz-code/shopeasy-frontend' },
      { label: 'API', href: 'https://github.com/kizz-code/shopeasy-backend' },
      { label: 'Case study', href: '#case/shopeasy' },
    ],
  },
  {
    id: 'cryptex',
    no: '03.2',
    fig: 'Fig. 5b',
    name: 'Cryptex',
    img: { base: 'cryptex', alt: 'Cryptex market dashboard' },
    desc: 'Crypto market analytics on the CoinGecko API. Each panel fails on its own, so one slow call never blanks the screen.',
    links: [
      { label: 'Live', href: 'https://cryptex-plum.vercel.app/' },
      { label: 'Code', href: 'https://github.com/kizz-code/Cryptex' },
    ],
  },
  {
    id: 'arcadia',
    no: '03.3',
    fig: 'Fig. 5c',
    name: 'Arcadia',
    sketch: 'arcadia',
    desc: 'Stock portfolio tracker in Next.js with P&L, allocation charts and CSV export. Serves cached prices when the free data tier rate-limits.',
    links: [{ label: 'Code', href: 'https://github.com/kizz-code/arcadia' }],
  },
  {
    id: 'net-cpp',
    no: '03.4',
    fig: 'Fig. 5d',
    name: 'Ping and HTTP client in C++',
    sketch: 'net',
    desc: 'An ICMP ping with checksums and RTT, and an HTTP/1.1 client written straight on TCP sockets, without libcurl. To see what the abstractions hide.',
    links: [
      { label: 'Ping', href: 'https://github.com/kizz-code/Ping-tool' },
      { label: 'HTTP client', href: 'https://github.com/kizz-code/http-client-cpp' },
    ],
  },
]
