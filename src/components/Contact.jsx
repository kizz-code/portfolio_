import { useRef, useState } from 'react'
import { links } from '../data.js'
import { ArrowRight, ArrowUpRight, Check, Copy } from './icons.jsx'
import { SplitWords } from './motion.jsx'

// EmailJS sends from the browser; there is no server or database of messages.
// The public key is designed to be public; abuse limits live in the EmailJS dashboard.
const EMAILJS_SERVICE_ID = 'service_shnh4aa'
const EMAILJS_TEMPLATE_ID = 'template_g22e5ls'
const EMAILJS_PUBLIC_KEY = 'x7NMbIh92oCWzIwVh'
const COOLDOWN_MS = 60_000

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${links.email}`
    }
  }
  return (
    <>
      <button type="button" className={`icon-btn copy-btn${copied ? ' copied' : ''}`} onClick={copy} aria-label="Copy email address">
        <Copy className="copy" size={18} />
        <Check className="check" size={18} />
      </button>
      <span className="copy-status" role="status">{copied ? 'Copied' : ''}</span>
    </>
  )
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)
  const lastSent = useRef(0)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const send = async (e) => {
    e.preventDefault()
    // Honeypot: real visitors never see or fill this field.
    if (form.website) { setStatus('ok'); return }
    if (Date.now() - lastSent.current < COOLDOWN_MS) { setStatus('wait'); return }
    setSending(true)
    setStatus(null)
    try {
      // Loaded on submit only, keeping EmailJS out of the initial bundle.
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        // `name` fills the template's subject + body; `from_name`/`from_email`
        // fill the From Name and Reply To fields. To Email is hardcoded in the template.
        name: form.name.trim(),
        from_name: form.name.trim(),
        from_email: form.email.trim(),
        message: form.message.trim(),
      }, EMAILJS_PUBLIC_KEY)
      lastSent.current = Date.now()
      setStatus('ok')
      setForm({ name: '', email: '', message: '', website: '' })
    } catch {
      setStatus('err')
    }
    setSending(false)
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-head" data-reveal><span className="idx">07</span><span className="label">Contact</span></div>
        <div className="contact-grid">
          <div>
            <h2 id="contact-title" className="contact-title" data-reveal="words"><SplitWords text="Let's talk." /></h2>
            <p className="section-intro" style={{ marginTop: 0 }}>
              I'm looking for software engineering roles, on-site anywhere or remote. Email is the fastest way to reach me.
            </p>
            <div className="email-row">
              <a className="email-big link" href={`mailto:${links.email}`}>{links.email}</a>
              <CopyEmail />
            </div>
            <ul className="contact-links">
              <li><a className="link ext" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn<ArrowUpRight size={14} /><NewTab /></a></li>
              <li><a className="link ext" href={links.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={14} /><NewTab /></a></li>
              <li><a className="link ext" href={links.resume} target="_blank" rel="noreferrer">Résumé (PDF)<ArrowUpRight size={14} /><NewTab /></a></li>
              <li><a className="link" href={links.phoneHref}>{links.phone}</a></li>
            </ul>
          </div>

          <form className="form" onSubmit={send} data-reveal style={{ '--i': 1 }} aria-describedby="form-status">
            <div className="form-row">
              <div className="field">
                <label htmlFor="f-name">Name</label>
                <input id="f-name" name="name" autoComplete="name" required maxLength={80} value={form.name} onChange={set('name')} placeholder="Your name" />
              </div>
              <div className="field">
                <label htmlFor="f-email">Email</label>
                <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={120} value={form.email} onChange={set('email')} placeholder="you@company.com" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-message">Message</label>
              <textarea id="f-message" name="message" required minLength={10} maxLength={3000} value={form.message} onChange={set('message')} placeholder="What would you like to talk about?" />
            </div>
            <div className="hp" aria-hidden="true">
              <label htmlFor="f-website">Website</label>
              <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
            </div>
            <div className="form-foot">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send message'} {!sending && <ArrowRight className="arrow-r" size={16} />}
              </button>
              <p id="form-status" className={`form-status${status === 'err' ? ' err' : ''}`} role="status" aria-live="polite">
                {status === 'ok' && 'Sent. Thanks, I\'ll get back to you soon.'}
                {status === 'wait' && 'Message already sent. Please wait a minute before sending another.'}
                {status === 'err' && <>That didn't go through. Email me at <a className="link" href={`mailto:${links.email}`}>{links.email}</a>.</>}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
