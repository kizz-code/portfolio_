import { useRef, useState } from 'react'
import { links } from '../data.js'
import { ArrowRight, ArrowUpRight, Check, Copy } from './icons.jsx'
import { SplitWords } from './motion.jsx'

const EMAILJS_SERVICE_ID = 'service_shnh4aa'
const EMAILJS_TEMPLATE_ID = 'template_g22e5ls'
const EMAILJS_PUBLIC_KEY = 'x7NMbIh92oCWzIwVh'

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
      <button type="button" className={`icon-btn copy-btn${copied ? ' copied' : ''}`} onClick={copy}
        aria-label="Copy email address" data-tip={copied ? 'Copied' : 'Copy'}>
        <Copy className="copy" size={18} aria-hidden="true" />
        <Check className="check" size={18} aria-hidden="true" />
      </button>
      <span className="visually-hidden" role="status">{copied ? 'Email address copied' : ''}</span>
    </>
  )
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const send = async (e) => {
    e.preventDefault()
    setSending(true)
    setStatus(null)
    try {
      // Loaded on submit only, keeping EmailJS out of the initial bundle.
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        // `name` fills the template's subject + body; `from_name`/`from_email`
        // fill the From Name and Reply To fields. To Email is hardcoded in the template.
        name: form.name,
        from_name: form.name,
        from_email: form.email,
        message: form.message,
      }, EMAILJS_PUBLIC_KEY)
      setStatus('ok')
      setForm({ name: '', email: '', message: '' })
    } catch {
      setStatus('err')
    }
    setSending(false)
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">06</span>
          <span className="label">Contact</span>
        </div>
        <div className="contact-grid">
          <div>
            <h2 id="contact-title" className="contact-title" data-reveal="words">
              <SplitWords text="Let's talk" /><span className="w"><span className="dot" style={{ '--wi': 2 }}>.</span></span>
            </h2>
            <p className="lead" data-reveal>
              Open to full-time SDE roles from 2027 and to collaborations. Email is the fastest way to reach me.
            </p>
            <div className="email-row" data-reveal style={{ '--i': 1 }}>
              <a className="email-big link" href={`mailto:${links.email}`}>{links.email}</a>
              <CopyEmail />
            </div>
            <ul className="contact-links" data-reveal style={{ '--i': 2 }}>
              <li><a className="link ext" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn<ArrowUpRight size={14} aria-hidden="true" /></a></li>
              <li><a className="link ext" href={links.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={14} aria-hidden="true" /></a></li>
              <li><a className="link ext" href={links.leetcode} target="_blank" rel="noreferrer">LeetCode<ArrowUpRight size={14} aria-hidden="true" /></a></li>
              <li><a className="link ext" href={links.resume} target="_blank" rel="noreferrer">Resume<ArrowUpRight size={14} aria-hidden="true" /></a></li>
              <li><a className="link" href={links.phoneHref}>{links.phone}</a></li>
            </ul>
          </div>

          <form className="form" onSubmit={send} data-reveal style={{ '--i': 1 }} aria-describedby="form-status">
            <div className="form-row">
              <div className="field">
                <label htmlFor="f-name">Name</label>
                <input id="f-name" name="name" autoComplete="name" required value={form.name} onChange={set('name')} placeholder="Your name" />
              </div>
              <div className="field">
                <label htmlFor="f-email">Email</label>
                <input id="f-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} placeholder="you@company.com" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-message">Message</label>
              <textarea id="f-message" name="message" required value={form.message} onChange={set('message')} placeholder="What would you like to talk about?" />
            </div>
            <div className="form-foot">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send message'} {!sending && <ArrowRight className="arrow-r" size={16} aria-hidden="true" />}
              </button>
              <p id="form-status" className={`form-status${status ? ` ${status}` : ''}`} role="status" aria-live="polite">
                {status === 'ok' && 'Sent. Thanks, I\'ll get back to you soon.'}
                {status === 'err' && <>That didn't go through. Email me at <a className="link" href={`mailto:${links.email}`}>{links.email}</a>.</>}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
