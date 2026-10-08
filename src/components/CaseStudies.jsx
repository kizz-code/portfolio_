import { useEffect, useRef, useState } from 'react'
import { caseStudies } from '../data.js'
import { ArrowUpRight, X } from './icons.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

const caseFromHash = () => {
  const m = typeof window !== 'undefined' && window.location.hash.match(/^#case\/([\w-]+)$/)
  return m && caseStudies[m[1]] ? m[1] : null
}

// Case studies open in a native <dialog> addressed by the URL (#case/<id>), so they
// can be linked to, the Back button closes them, and Escape and focus behave natively.
export default function CaseStudies() {
  const [openId, setOpenId] = useState(null)
  const refs = useRef({})
  const opener = useRef(null)
  const pushedFromPage = useRef(false)

  useEffect(() => {
    const sync = (fromPage) => {
      const id = caseFromHash()
      if (id) {
        if (!opener.current) opener.current = document.activeElement
        pushedFromPage.current = fromPage
      }
      setOpenId(id)
    }
    sync(false)
    const onHash = () => sync(true)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    Object.entries(refs.current).forEach(([id, d]) => {
      if (!d) return
      if (id === openId && !d.open) {
        d.showModal()
        d.querySelector('.case-scroll').scrollTop = 0
      } else if (id !== openId && d.open) d.close()
    })
  }, [openId])

  // Escape, the close button or a backdrop click: leave the #case URL as well.
  const onClose = () => {
    if (caseFromHash()) {
      if (pushedFromPage.current) history.back()
      else history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    setOpenId(null)
    const el = opener.current
    opener.current = null
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
  }

  return Object.entries(caseStudies).map(([id, c]) => (
    <dialog
      key={id}
      ref={(el) => { refs.current[id] = el }}
      className="case-dialog"
      aria-labelledby={`case-${id}-title`}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
    >
      <div className="case-scroll">
        <div className="case-head">
          <span className="label">Case study</span>
          <button type="button" className="icon-btn" onClick={(e) => e.currentTarget.closest('dialog').close()} aria-label="Close case study">
            <X size={18} />
          </button>
        </div>
        <article className="case-inner">
          <header>
            <p className="label case-kicker">{c.kicker}</p>
            <h2 id={`case-${id}-title`} className="case-title">{c.title}</h2>
            <p className="case-lede">{c.lede}</p>
          </header>
          <dl className="case-facts">
            {c.facts.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {c.image && (
            <div className="case-image">
              <img
                src={c.image.key === 'shopeasy' ? '/img/shopeasy-1200.webp' : `/img/abhedya-${c.image.key}-1600.webp`}
                width={c.image.key === 'shopeasy' ? 1200 : 1600}
                height={c.image.key === 'shopeasy' ? 750 : 713}
                alt={c.image.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
          )}
          {c.sections.map((s) => (
            <section key={s.h} className="case-section">
              <h3 className="label">{s.h}</h3>
              {s.p && <p>{s.p}</p>}
              {s.list && <ul>{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            </section>
          ))}
          {c.links.length > 0 && (
            <div className="case-links">
              {c.links.map((l, i) => (
                <a key={l.href} className={`btn${i === 0 ? ' btn-primary' : ''}`} href={l.href} target="_blank" rel="noreferrer">
                  {l.label} <ArrowUpRight className="arrow-ur" size={15} /><NewTab />
                </a>
              ))}
            </div>
          )}
          {c.note && <p className="case-note">{c.note}</p>}
        </article>
      </div>
    </dialog>
  ))
}
