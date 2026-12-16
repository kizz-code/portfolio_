import { useEffect, useRef, useState } from 'react'
import { links } from '../data.js'
import { contact } from '../content/contact.js'
import { ExtArrow } from './marks.jsx'
import SecHead from './SecHead.jsx'
import '../styles/contact.css'

// EmailJS sends from the browser; there is no server or database of messages.
// The public key is designed to be public; abuse limits live in the EmailJS dashboard.
const EMAILJS_SERVICE_ID = 'service_shnh4aa'
const EMAILJS_TEMPLATE_ID = 'template_g22e5ls'
const EMAILJS_PUBLIC_KEY = 'x7NMbIh92oCWzIwVh'
const COOLDOWN_MS = 60_000

const EMPTY = { name: '', email: '', message: '', website: '' }
const copy = contact.form

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// The copy button: its label swaps to "Copied" behind a short blur, then back. If the
// clipboard is out of reach, the address is selected on the page and a note says so.
function CopyEmail({ address }) {
  const [state, setState] = useState('') // '' | 'ok' | 'fail'
  const [label, setLabel] = useState(contact.copy)
  const [swap, setSwap] = useState(false)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }

  const relabel = (text) => {
    const calm = document.documentElement.classList.contains('rm')
    setSwap(true)
    later(() => { setLabel(text); setSwap(false) }, calm ? 0 : 120)
  }

  const copyEmail = async () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    try {
      await navigator.clipboard.writeText(links.email)
      setState('ok')
      relabel(contact.copied)
      later(() => { setState(''); relabel(contact.copy) }, 2000)
    } catch {
      // No clipboard access (permission denied, an embedded view, an insecure page). Select the
      // address on the page and say so, rather than opening a mail app nobody asked for.
      const el = address.current
      const selection = window.getSelection()
      if (el && selection) {
        const range = document.createRange()
        range.selectNodeContents(el)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setState('fail')
      later(() => setState(''), 8000)
    }
  }

  return (
    <>
      <button type="button" className={`btn btn-line btn-sm ct-copy${swap ? ' swap' : ''}`} onClick={copyEmail} aria-label={contact.copyLabel}>
        <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false"><path d="M4 4h8v8H4zM9 4V1H1v8h3" /></svg>
        <span className="cp-t">{label}</span>
      </button>
      <p className="ct-status" role="status">
        {state === 'ok' && <span className="visually-hidden">{contact.copied}</span>}
        {state === 'fail' && contact.copyFailed}
      </p>
    </>
  )
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState(null) // null | 'sending' | 'ok' | 'wait' | 'err'
  const [sending, setSending] = useState(false)
  // Fields that show their error message: set when a field the visitor typed in is left invalid,
  // or when the browser blocks a send; cleared as soon as the field is valid again.
  const [errors, setErrors] = useState({})
  const edited = useRef({})
  const busy = useRef(false) // a second click can land before React re-renders
  const lastSent = useRef(0)
  const mailRef = useRef(null)

  const check = (el) => {
    const bad = !el.validity.valid
    setErrors((errs) => (Boolean(errs[el.name]) === bad ? errs : { ...errs, [el.name]: bad }))
  }

  // Shared props for the three real fields: value, change, and the error wiring.
  const field = (k) => ({
    name: k,
    value: form[k],
    onChange: (e) => {
      setForm((f) => ({ ...f, [k]: e.target.value }))
      edited.current[k] = true
      if (errors[k]) check(e.target)
    },
    onBlur: (e) => { if (edited.current[k]) check(e.target) },
    onInvalid: (e) => check(e.target),
    'aria-invalid': errors[k] || undefined,
    'aria-describedby': errors[k] ? `contact-${k}-err` : undefined,
  })
  const errorText = (k) => errors[k] && (
    <p id={`contact-${k}-err`} className="contact-err">{copy.errors[k]}</p>
  )

  const send = async (e) => {
    e.preventDefault()
    // The button stays focusable while sending (aria-disabled, not disabled), so a second press,
    // or Enter in a field, has to be ignored here.
    if (busy.current) return
    // Honeypot: real visitors never see or fill this field, so pretend it worked.
    if (form.website) { setStatus('ok'); return }
    if (Date.now() - lastSent.current < COOLDOWN_MS) { setStatus('wait'); return }
    const formEl = e.currentTarget
    busy.current = true
    setSending(true)
    setStatus('sending')
    try {
      // Loaded on submit only, keeping EmailJS out of the initial bundle.
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        // `name` fills the template's subject and body; `from_name`/`from_email`
        // fill the From Name and Reply To fields. To Email is fixed in the template.
        name: form.name.trim(),
        from_name: form.name.trim(),
        from_email: form.email.trim(),
        message: form.message.trim(),
      }, EMAILJS_PUBLIC_KEY)
      lastSent.current = Date.now()
      setStatus('ok')
      // reset() clears the browser's "the visitor touched this" state, so the emptied required
      // fields don't turn red; then React empties them.
      formEl.reset()
      setForm(EMPTY)
      setErrors({})
      edited.current = {}
    } catch {
      setStatus('err')
    }
    busy.current = false
    setSending(false)
  }

  return (
    <section id="contact" className="sec contact" aria-labelledby="contact-title">
      <div className="wrap">
        <SecHead head={contact} titleId="contact-title" approach />

        <div className="g12 ct-body">
          <div className="ct-side">
            <div className="ct-mail">
              <span className="tb-k">{contact.emailLabel}</span>
              <a ref={mailRef} className="ct-addr" href={`mailto:${links.email}`}>{links.email}</a>
              <CopyEmail address={mailRef} />
            </div>
            <ul className="ct-links">
              {contact.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener">
                    <span className="cl-k">{l.label}</span>
                    <span className="cl-lead" aria-hidden="true" />
                    <span className="cl-d">{l.detail}</span>
                    <ExtArrow />
                    <NewTab />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Without JavaScript the form could not send anything, so contact.css hides it and
              shows this line instead. With JavaScript this line is hidden from the start. */}
          <p className="contact-nojs">
            {copy.noScript} <a className="ul-link" href={`mailto:${links.email}`}>{links.email}</a>.
          </p>

          {/* Perch 9: the form's top edge. mini Kizz waves goodbye here and turns to watch
              while someone types (data-perch-watch: the fields he watches).
              method="post": if the form were ever submitted natively (before the page has
              loaded its script), the name, email and message never end up in the URL. */}
          <form
            className="panel ct-form"
            method="post"
            onSubmit={send}
            aria-labelledby="contact-form-title"
            aria-describedby="contact-status"
            data-perch="contact-form" data-perch-kind="edge" data-gesture="greeting" data-perch-watch="input, textarea"
          >
            <div className="panel-bar">
              <p className="panel-label"><span className="fig-n">{copy.no}</span><span className="label" id="contact-form-title">{copy.title}</span></p>
            </div>

            <div className="ct-fields">
              <div className="fld">
                <label className="fld-k" htmlFor="contact-name">{copy.name.label}</label>
                <input
                  id="contact-name" autoComplete="name" required maxLength={80}
                  placeholder={copy.name.placeholder} {...field('name')}
                />
                {errorText('name')}
              </div>
              <div className="fld">
                <label className="fld-k" htmlFor="contact-email">{copy.email.label}</label>
                <input
                  id="contact-email" type="email" autoComplete="email" required maxLength={120}
                  placeholder={copy.email.placeholder} {...field('email')}
                />
                {errorText('email')}
              </div>
              <div className="fld fld-w">
                <label className="fld-k" htmlFor="contact-message">{copy.message.label}</label>
                <textarea
                  id="contact-message" required minLength={10} maxLength={3000} rows={5}
                  placeholder={copy.message.placeholder} {...field('message')}
                />
                {errorText('message')}
              </div>

              {/* Honeypot: off screen and out of the tab order; only bots fill it in. */}
              <div className="contact-hp" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website" name="website" tabIndex={-1} autoComplete="off"
                  value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </div>

              <div className="ct-send">
                {/* aria-disabled, not disabled: a disabled button drops keyboard focus to the page. */}
                <button type="submit" className="btn btn-ink contact-send" aria-disabled={sending || undefined}>
                  {sending ? copy.sending : copy.send}
                </button>
                <p
                  id="contact-status"
                  className="contact-status"
                  data-state={status || undefined}
                  role="status"
                  aria-live="polite"
                >
                  {status === 'sending' && copy.sending}
                  {status === 'ok' && copy.status.ok}
                  {status === 'wait' && copy.status.wait}
                  {status === 'err' && (
                    <>{copy.status.err} <a className="ul-link" href={`mailto:${links.email}`}>{links.email}</a>.</>
                  )}
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
