import { links } from '../data.js'

// Copy for the contact section. Addresses come from data.js so they live in one place.

// The last part of a profile URL, so every handle reads the same way:
// "https://github.com/kizz-code" -> "kizz-code", ".../in/kshitiz-kumar11" -> "kshitiz-kumar11".
// Short enough to sit on one line at 360px.
const handle = (url) => url.replace(/\/+$/, '').split('/').pop()

export const contact = {
  index: '06',
  label: 'Contact',
  title: "Let's talk.",
  intro: 'Open to software engineering roles after my internship: backend, data or full-stack. On-site anywhere or remote.',
  links: [
    { label: 'LinkedIn', href: links.linkedin, detail: handle(links.linkedin) },
    { label: 'GitHub', href: links.github, detail: handle(links.github) },
    { label: 'Résumé', href: links.resume, detail: 'PDF' },
  ],
  emailLabel: 'Email',
  copy: 'Copy',
  copyLabel: 'Copy email address',
  copied: 'Copied',
  copyFailed: "Couldn't copy. The address is selected, so press Ctrl+C (or Cmd+C) to copy it.",
  form: {
    no: '06.1',
    title: 'Send a message',
    name: { label: 'Name', placeholder: 'Your name' },
    email: { label: 'Email', placeholder: 'you@company.com' },
    message: { label: 'Message', placeholder: 'What would you like to talk about?' },
    send: 'Send message',
    sending: 'Sending…',
    // Shown under a field once it has been left invalid, or when a send is blocked.
    errors: {
      name: 'Enter your name.',
      email: 'Enter an email address, like you@company.com.',
      message: 'Write a message of at least 10 characters.',
    },
    // Shown in place of the form when JavaScript is off.
    noScript: 'This form needs JavaScript. Email me directly at',
    status: {
      ok: "Sent. Thanks, I'll get back to you soon.",
      wait: 'Message already sent. Please wait a minute before sending another.',
      err: "That didn't go through. Email me at",
    },
  },
}
