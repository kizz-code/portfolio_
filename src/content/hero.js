// Hero copy: change wording here, not in Hero.jsx.
// \u00a0 is a no-break space: it keeps a date or a figure from splitting across two lines.

// The h1, one name per line on phones.
export const heroName = ['Kshitiz', 'Kumar']

// The line under the name. The first sentence is the role, set a shade darker.
// "Five months": 22 Jun to 1 Dec 2026, the dates in Work. Keep the two in step.
export const heroRole = 'Software engineer.'
export const heroLine =
  'Data Engineer intern at EPAM Systems from January\u00a02027. Before that, five months on a live fintech product.'

// Mono chips under it. Rendered as a list so it wraps between items, never inside one.
export const heroStack = ['Python', 'SQL', 'TypeScript', 'React', 'Next.js', 'Node.js']

export const heroActions = {
  work: 'See my work',
  resume: 'Résumé',
}

// Right column: what a recruiter checks first. Equinext leads, larger, with the partner's
// recommendation pinned to it (the tag jumps to the sign-off band).
export const heroLead = {
  when: 'Jun to Dec\u00a02026',
  tag: 'Recommended by the partner',
  name: 'Equinext Strategies',
  note: 'Owned their live mutual fund platform end to end',
}
export const heroProof = [
  { when: 'From Jan\u00a02027', name: 'EPAM Systems', note: 'Data Engineer intern' },
  { when: '2026', name: 'Void Hacks\u00a08.0, 1st\u00a0prize', note: 'A 2-million-row fraud tracing engine' },
]

// The title block under the proof, set like a drawing's: label, value.
export const heroTitleBlock = {
  name: ['Name', 'Kshitiz Kumar'],
  role: ['Role', 'Software engineer'],
  email: 'Email',
  links: 'Links',
  sheet: ['Sheet', '01'],
  date: ['Date', 'Dec 2026'],
}

// The ruler over the hero: one tick per column.
export const heroRuler = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']

// Mini Kizz, front view, standing on the hero plinth. The same file is the desktop poster
// (inside the stand's dot, until the 3D figure is live) and the phone still.
export const heroKizz = { src: '/kizz/poster-front.webp', width: 214, height: 400 }
