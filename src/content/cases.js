// Case studies, opened at #case/<id> by CaseStudies.jsx.
// Sources: Abhedya-Chakra and ShopEasy keep the facts of the earlier site (team benchmark and
// evaluation reports, the ShopEasy README). "site" and "kizz" describe this version of the site.
//
// Shape of a case:
//   kicker, title, lede        header
//   facts   [label, value]     summary grid under the header
//   image   { src, srcSet, sizes, width, height, alt, caption? }
//   sections [{ h, p?, list? }]
//   viewer, steps, stats       the "How I made him" case only (stats sit after the steps)
//   links   [{ label, href }]  external, the first one is the primary button
//   note                       small print at the end
//
// \u00a0 is a no-break space: it keeps a figure with its unit (26.7 s, 1.7 MB) on one line.

// The dialog body is at most about 740px wide; phones use the full screen width.
const SIZES = '(max-width: 820px) calc(100vw - 40px), 740px'

export const cases = {
  abhedya: {
    kicker: 'Hackathon · 1st prize, Void Hacks 8.0',
    title: 'Abhedya-Chakra',
    lede: "An engine that finds money-mule accounts, traces a fraud victim's money and shows how much can still be frozen, for the 1930 cyber-fraud helpline. Built in 36 hours with team Srijan-Coders.",
    facts: [
      ['Role', 'Engine, API, officer interface'],
      ['Team', 'Kartikey Yadav, Sarthak Malakar, Vaishnavi Khatri and me'],
      ['Format', '36-hour hackathon'],
      ['Problem set with', 'Indore Police Commissionerate'],
    ],
    image: {
      src: '/img/abhedya-dashboard-800.webp',
      srcSet: '/img/abhedya-dashboard-800.webp 800w, /img/abhedya-dashboard-1600.webp 1600w',
      sizes: SIZES,
      width: 800,
      height: 357,
      alt: "Abhedya-Chakra dashboard: where 300 victims' money went, and how much can still be frozen.",
      caption: "Hackathon prototype, shown on the competition's sample data.",
    },
    sections: [
      {
        h: 'Context',
        p: 'When a victim reports cyber fraud, the money has usually moved through several mule accounts within minutes: collectors, then distributors, then cash-out. Officers receive multi-bank transaction exports with millions of rows, and spreadsheets give up.',
      },
      {
        h: 'Constraints',
        list: [
          'Run fully offline on one laptop. The data cannot leave the machine.',
          'Load and score 2,000,000 transactions within 60 seconds.',
          'Trace a victim four hops deep in under 2 seconds.',
          'Documents must be safe to put in front of a court: no invented numbers.',
        ],
      },
      {
        h: 'Approach',
        p: "Treat the export as evidence: take its SHA-256 before the run, check it after, and never write to it. Load it with DuckDB, keep every row, and flag bad values instead of failing. Build the transfer graph as NumPy CSR arrays and score every account with four named checks. Trace a victim by replaying each account's ledger in time order, so the amount still sitting in each account is exact, not estimated.",
      },
      {
        h: 'Key decisions',
        list: [
          'Rules an officer can read, over a model. The team also tried LightGBM and XGBoost scorers on a separate branch. The final build detects with rules, because an officer has to defend every flag.',
          'Ledger replay over graph search. Matching each payment out to money that arrived 3 to 15 minutes earlier gives rupee-exact holdings, which is what a freeze notice needs.',
          'An output firewall. Every account, IFSC, transaction ID and amount in a document is checked against the data. One value that cannot be verified blocks the document.',
          'AI only for prose. A local model (Ollama) may draft the case diary from evidence IDs. It never writes a number, and there is a template fallback.',
        ],
      },
      {
        h: 'Challenges',
        p: "The organisers' statement said 1,500 mules, but the file contained 1,073. We reported 1,073 rather than padding the list. On independently generated data, recall was about 92%, not 100%, and we say so.",
      },
      {
        h: 'Outcome',
        list: [
          '1st prize at Void Hacks 8.0.',
          '2 million transactions loaded, indexed and scored in 26.7\u00a0s: the median of five runs, against a 60\u00a0s target.',
          'All 1,073 mule accounts found, with 0 false positives among 23,500 regular accounts.',
          '300 of 300 victim trails traced exactly. A four-hop trace takes 3.7\u00a0ms (median).',
          '228 automated tests, including browser workflows, run in CI on every push.',
        ],
      },
    ],
    links: [],
    note: "The source is private. I'm happy to walk through the code and architecture in an interview.",
  },

  shopeasy: {
    kicker: 'Full-stack project',
    title: 'ShopEasy',
    lede: 'A store with a server-side cart, Razorpay checkout in test mode and an admin panel for products, stock and orders.',
    facts: [
      ['Role', 'Frontend and API'],
      ['Stack', 'React, Express, MongoDB, JWT, Razorpay'],
      ['Status', 'Live'],
    ],
    image: {
      src: '/img/shopeasy-1200.webp',
      srcSet: '/img/shopeasy-640.webp 640w, /img/shopeasy-1200.webp 1200w',
      sizes: SIZES,
      width: 1200,
      height: 750,
      alt: 'ShopEasy storefront: search bar and product categories.',
    },
    sections: [
      {
        h: 'Architecture',
        p: 'React frontend on Vercel. Express API on Render, organised as routes, controllers and models, with JWT middleware and role-based access for admin routes. MongoDB Atlas for data.',
      },
      {
        h: 'Key decisions',
        list: [
          "The cart lives on the server. A cart in localStorage can be edited in devtools to change prices. With the cart in MongoDB, prices and stock are checked by code the user can't touch.",
          'Placing an order claims the cart atomically. One findOneAndUpdate reads the items and empties the cart, so a double-clicked "Place order" creates one order, not two.',
          "Payments are checked on the server. It verifies Razorpay's signature, and that the payment belongs to the order, before it marks the order paid.",
          "Order items are copied, not referenced, so an old order doesn't change when a price does.",
          "Sorting is whitelisted, so the query string can't ask the database to sort by any field it likes.",
        ],
      },
      {
        h: 'Known limits',
        list: [
          'The JWT is kept in localStorage. httpOnly cookies would be safer but need CSRF handling.',
          "Regex search matches substrings but can't use an index. A large catalogue would need Atlas Search.",
          'No automated frontend tests yet. The end-to-end script covers the API.',
        ],
      },
    ],
    links: [
      { label: 'Live demo', href: 'https://shopeasy-frontend-wine.vercel.app' },
      { label: 'Frontend code', href: 'https://github.com/kizz-code/shopeasy-frontend' },
      { label: 'API code', href: 'https://github.com/kizz-code/shopeasy-backend' },
    ],
  },

  site: {
    kicker: 'How this site is built',
    title: 'This portfolio',
    lede: 'A React site that ships as static HTML, so every word can be read before any JavaScript runs. One thin line runs down the page, and on desktop a small 3D version of me walks it.',
    facts: [
      ['Stack', 'React 18, Vite'],
      ['Rendering', 'Static HTML, then hydrated'],
      ['3D', 'three.js, desktop only'],
      ['Fonts', 'Geist and Geist Mono, self-hosted'],
    ],
    sections: [
      {
        h: 'Architecture',
        p: 'At build time React renders the whole page to static HTML, and the browser hydrates it. Each section keeps its copy in its own small content file.',
      },
      {
        h: 'The guide line',
        p: 'One SVG path runs through dots placed in the page, in reading order, and your scroll sets how much of it is drawn. It is rebuilt whenever the layout changes, so it always passes through the dots.',
      },
      {
        h: 'Mini Kizz',
        list: [
          'He is three.js on a transparent canvas over the page, with an orthographic camera measured in screen pixels, so he stands exactly on the line.',
          'He loads after the first paint, and only on desktop, with WebGL and no reduced-motion setting. Phones and everyone else get still images.',
          'He stops drawing when the tab is hidden, when a case study is open, or when he is off screen.',
        ],
      },
      {
        h: 'Kept simple',
        list: [
          'No smooth-scroll library. The page scrolls the way your browser does.',
          'Case studies open in a native dialog, with focus handling and Escape to close.',
          'The contact form sends through EmailJS, which loads only when a message is sent.',
          'Responsive WebP images with fixed dimensions, so nothing shifts as they load.',
          'All the content is in the HTML and readable without JavaScript. Motion follows the reduced-motion setting.',
        ],
      },
    ],
    links: [{ label: 'Source code', href: 'https://github.com/kizz-code/portfolio_' }],
  },

  kizz: {
    kicker: 'Built with AI tools · Dec 2026',
    title: 'How I made mini Kizz',
    lede: 'A 3D figure of me, made from my photos in three days with no paid 3D tools or assets. I chose the tools, wrote the briefs and checked every result before the next step.',
    viewer: {
      modelUrl: '/kizz/chibi.glb',
      mouthPath: '/kizz/mouths/',
      label: 'Mini Kizz, the 3D figure of Kshitiz, standing in a quiet idle',
      // Phones, reduced motion, Save-Data or no WebGL: this still, and three.js never loads.
      still: {
        src: '/kizz/three-quarter-idle.webp',
        width: 1024,
        height: 1024,
        alt: 'Mini Kizz, the 3D figure of Kshitiz, seen from three-quarters: black jumper, gold glasses, beard.',
      },
    },
    steps: [
      {
        img: '/img/made/made-1-drawing.webp',
        alt: 'The figurine-style drawing of Kshitiz, front view, with the arms held clear of the body.',
        title: 'A drawing from my photos',
        text: 'A figurine-style drawing, front and back, standing with the arms clear of the body so it could be rigged later.',
        tools: ['Gemini'],
        part: 'The photos, the style and pose, and the call on which drawing looked like me.',
      },
      {
        img: '/img/made/made-2-mesh.webp',
        alt: 'The first 3D mesh built from the drawing, with its colours.',
        title: 'Into 3D',
        text: 'An open image-to-3D model built the mesh and its colours from the drawings, on a free cloud GPU.',
        tools: ['TRELLIS', 'Google Colab'],
        part: 'Ran it and picked the mesh to keep.',
      },
      {
        img: '/img/made/made-3-face.webp',
        alt: 'Close-up of the rebuilt face, hair and gold glasses.',
        title: 'Clean-up',
        text: 'Python scripts for Blender rebuilt the hair, glasses and face and added four mouth shapes.',
        tools: ['Blender', 'Python', 'Claude Code'],
        part: 'Directed each fix and checked it render by render.',
      },
      {
        img: '/img/made/made-4-rig.webp',
        alt: 'The figure in a T-pose with its skeleton showing.',
        title: 'A skeleton and 19 animations',
        text: 'A script fits the open Mesh2Motion skeleton to the body and carries over 19 animations: walks, runs, waves and dances.',
        tools: ['Blender', 'Mesh2Motion (CC0)', 'Claude Code'],
        part: 'Checked every animation on the figure before keeping it.',
      },
      {
        img: '/img/made/made-5-walk.webp',
        alt: 'Three frames of the walk animation.',
        title: 'On this page',
        text: 'Compressed to 1.7\u00a0MB with meshopt and WebP, then drawn over the page with three.js. Your scroll tells him where to walk.',
        tools: ['gltf-transform', 'three.js', 'Claude Code'],
        part: 'Set the rules: when he moves, how big he is, and when he stays still.',
      },
    ],
    stats: [
      ['Made', '12 to 14 Dec 2026'],
      ['Paid 3D tools', 'None', 'Open models and a CC0 rig'],
      ['Size', '1.7\u00a0MB'],
      ['Animations', '19'],
    ],
    note: "The rig is Mesh2Motion (CC0). The likeness is mine, so please don't reuse the model.",
  },
}
