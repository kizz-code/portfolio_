// Shared site data: contact links and the nav. Section copy lives in src/content/<section>.js,
// next to the component that renders it, so a section can change without touching this file.

export const links = {
  email: 'kshitizashok2@gmail.com',
  phone: '+91 93026 55144',
  github: 'https://github.com/kizz-code',
  linkedin: 'https://www.linkedin.com/in/kshitiz-kumar11',
  leetcode: 'https://leetcode.com/u/Kizziee/',
  resume: '/Kshitiz_Kumar_Resume.pdf',
  certificate: '/docs/equinext-certificate.pdf',
}

// Sections reachable from the nav, in page order. Each id is a section id on the page;
// useActiveSection() relies on this order to tell which one you are reading.
export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'ai', label: 'AI build' },
  { id: 'path', label: 'Path' },
  { id: 'contact', label: 'Contact' },
]
