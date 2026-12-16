import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cases } from '../content/cases.js'
import { hasWebGL2 } from '../kizz/support.js'
import { ArrowUpRight, X } from './icons.jsx'
import '../styles/cases.css'

// Layout effects warn during the server render; there is nothing to lay out there anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// "#case/<id>" -> id, only for ids we have (hasOwnProperty, so "#case/constructor" is not one).
function caseFromHash() {
  if (typeof window === 'undefined') return null
  const m = window.location.hash.match(/^#case\/([\w-]+)$/)
  return m && Object.prototype.hasOwnProperty.call(cases, m[1]) ? m[1] : null
}

// ── The live 3D viewer (the "How I made him" case) ──────────────

// Same rules as the walker: desktop, motion allowed, no Save-Data, and WebGL 2 on a real GPU
// (the shared test in support.js). Everyone else gets the still image, and three.js and the
// model are never downloaded.
function canShow3D() {
  const mq = (q) => window.matchMedia(q).matches
  return mq('(min-width: 821px)') && !mq('(prefers-reduced-motion: reduce)')
    && !navigator.connection?.saveData && hasWebGL2()
}

function KizzViewer({ open, viewer }) {
  const canvasRef = useRef(null)
  const api = useRef(null)
  const [live, setLive] = useState(false) // false: show the still
  const [ready, setReady] = useState(false)

  // Decided as the case opens, in a layout effect, so the still never flashes before the canvas.
  // The server and the first client render always show the still, so hydration matches.
  useIsoLayoutEffect(() => {
    if (open) setLive(canShow3D())
  }, [open])

  // The canvas only exists while the case is open (see below), so each opening gets a fresh one:
  // a canvas whose WebGL context was destroyed cannot be given a new context.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!open || !live || !canvas) return
    let alive = true
    // If the GPU drops the context later (a driver reset), the viewer frees itself and the
    // still image comes back, rather than an empty box with a button that does nothing.
    const onLost = () => { if (alive) setLive(false) }
    import('../kizz/viewer.js')
      .then(({ mountViewer }) => alive && mountViewer(canvas, { modelUrl: viewer.modelUrl, mouthPath: viewer.mouthPath, onLost }))
      .then((handle) => {
        if (!handle) return
        if (!alive) { handle.destroy(); return } // closed while the model was loading
        api.current = handle
        setReady(true)
      })
      .catch(() => { if (alive) setLive(false) }) // no 3D after all: fall back to the still
    return () => {
      alive = false
      api.current?.destroy()
      api.current = null
      setReady(false)
    }
  }, [open, live, viewer.modelUrl, viewer.mouthPath])

  if (!live) {
    return (
      <div className="case-viewer">
        <div className="case-stage case-stage-still">
          <img
            src={viewer.still.src}
            width={viewer.still.width}
            height={viewer.still.height}
            alt={viewer.still.alt}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="case-viewer">
      <div className={`case-stage${ready ? ' is-ready' : ''}`}>
        {open && <canvas ref={canvasRef} className="case-canvas" role="img" aria-label={viewer.label} />}
        {!ready && <p className="meta case-stage-status">Loading the 3D model…</p>}
      </div>
      <div className="case-viewer-bar">
        <p className="meta">Real 3D, drawn live in your browser.</p>
        <button type="button" className="btn btn-line btn-sm" disabled={!ready} onClick={() => api.current?.turnAround()}>
          Turn around
        </button>
      </div>
    </div>
  )
}

// ── Building blocks ─────────────────────────────────────────────

function Facts({ items, stats = false }) {
  return (
    <dl className={stats ? 'case-facts case-stats' : 'case-facts'}>
      {items.map(([label, value, note]) => (
        <div key={label}>
          <dt className="meta">{label}</dt>
          <dd>
            {value}
            {note && <span className="case-fact-note">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Figure({ image }) {
  return (
    <figure className="case-figure">
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        decoding="async"
      />
      {image.caption && <figcaption className="meta">{image.caption}</figcaption>}
    </figure>
  )
}

function Steps({ steps }) {
  return (
    <ol className="case-steps">
      {steps.map((s, i) => (
        <li key={s.title} className="case-step">
          <img
            className="case-step-img"
            src={s.img}
            width="640"
            height="480"
            alt={s.alt}
            loading="lazy"
            decoding="async"
          />
          <div>
            <h3>
              <span className="case-step-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {s.title}
            </h3>
            <p>{s.text}</p>
            <dl className="case-step-meta">
              <div>
                <dt className="meta">Tools</dt>
                <dd className="case-tools">{s.tools.map((t) => <span key={t}>{t}</span>)}</dd>
              </div>
              <div>
                <dt className="meta">My part</dt>
                <dd>{s.part}</dd>
              </div>
            </dl>
          </div>
        </li>
      ))}
    </ol>
  )
}

// ── The dialogs ─────────────────────────────────────────────────

// Case studies open in a native <dialog> addressed by the URL (#case/<id>), so they can be
// linked to, the Back button closes them, and Escape and focus behave natively.
// Each dialog's id is that hash ("case/<id>"), so without JavaScript the same links still
// reach the cases, which cases.css then shows as plain sections.
export default function CaseStudies() {
  const [openId, setOpenId] = useState(null)
  const dialogs = useRef({})
  const current = useRef(null) // openId, readable from event handlers
  const opener = useRef(null) // element to give focus back to on close
  const fromPage = useRef(false) // true when a link on this page added the #case history entry
  const downOnBackdrop = useRef(false)

  useEffect(() => {
    const sync = (fromLink) => {
      const id = caseFromHash()
      if (id) {
        if (!opener.current) opener.current = document.activeElement
        fromPage.current = fromLink
      }
      setOpenId(id)
    }
    sync(false) // a shared #case link: open on load
    const onHash = () => sync(true)

    // Start loading a case's images as soon as someone points at or focuses a link to it.
    // The viewer's still is left alone: desktop visitors get the live model instead.
    const warm = (e) => {
      const a = e.target.closest?.('a[href^="#case/"]')
      const dialog = a && dialogs.current[a.getAttribute('href').slice(6)]
      dialog?.querySelectorAll('img[loading="lazy"]').forEach((img) => {
        if (!img.closest('.case-viewer')) img.loading = 'eager'
      })
    }

    window.addEventListener('hashchange', onHash)
    document.addEventListener('pointerover', warm, { passive: true })
    document.addEventListener('focusin', warm)
    return () => {
      window.removeEventListener('hashchange', onHash)
      document.removeEventListener('pointerover', warm)
      document.removeEventListener('focusin', warm)
    }
  }, [])

  useIsoLayoutEffect(() => {
    current.current = openId
    Object.entries(dialogs.current).forEach(([id, d]) => {
      if (!d) return
      if (id === openId && !d.open) {
        d.showModal()
        d.querySelector('.case-scroll').scrollTop = 0
      } else if (id !== openId && d.open) d.close()
    })
    // The walker pauses while this is set, and cases.css locks the page scroll.
    document.documentElement.classList.toggle('case-open', openId !== null)
  }, [openId])

  useEffect(() => () => document.documentElement.classList.remove('case-open'), [])

  // Escape, the close button, a backdrop click or Back: close, leave the #case URL, return focus.
  const onClose = (id) => {
    // The hash already moved to another case, which replaced this one: nothing to undo.
    if (current.current !== null && current.current !== id) return
    if (caseFromHash() === id) {
      if (fromPage.current) history.back()
      else history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    setOpenId(null)
    const el = opener.current
    opener.current = null
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
  }

  return Object.entries(cases).map(([id, c]) => (
    <dialog
      key={id}
      id={`case/${id}`}
      ref={(el) => { dialogs.current[id] = el }}
      className="case-dialog"
      aria-labelledby={`case-${id}-title`}
      onClose={() => onClose(id)}
      // A click on the backdrop lands on the <dialog> itself. Both ends of the click must be
      // there, so selecting text and releasing outside the panel does not close it.
      onPointerDown={(e) => { downOnBackdrop.current = e.target === e.currentTarget }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) e.currentTarget.close()
        downOnBackdrop.current = false
      }}
    >
      <div className="case-scroll">
        <div className="case-head">
          <span className="label">Case study</span>
          <button
            type="button"
            className="btn btn-line btn-sm case-close"
            onClick={(e) => e.currentTarget.closest('dialog').close()}
            aria-label="Close case study"
          >
            Close
            <X size={14} />
          </button>
        </div>

        <article className="case-body">
          <header>
            <p className="meta case-kicker">{c.kicker}</p>
            <h2 id={`case-${id}-title`} className="case-title">{c.title}</h2>
            <p className="case-lede">{c.lede}</p>
          </header>

          {c.viewer && <KizzViewer open={openId === id} viewer={c.viewer} />}
          {c.facts && <Facts items={c.facts} />}
          {c.image && <Figure image={c.image} />}

          {c.sections?.map((s) => (
            <section key={s.h} className="case-section">
              <h3>{s.h}</h3>
              {s.p && <p>{s.p}</p>}
              {s.list && <ul className="case-list">{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            </section>
          ))}

          {c.steps && <Steps steps={c.steps} />}
          {/* A making-of story ends on its numbers; project cases lead with theirs (facts). */}
          {c.stats && <Facts items={c.stats} stats />}

          {c.links?.length > 0 && (
            <div className="case-links">
              {c.links.map((l, i) => (
                <a
                  key={l.href}
                  className={i === 0 ? 'btn btn-ink' : 'btn btn-line'}
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                >
                  {l.label}
                  <ArrowUpRight size={15} />
                  <NewTab />
                </a>
              ))}
            </div>
          )}

          {c.note && <p className="meta case-note">{c.note}</p>}
        </article>
      </div>
    </dialog>
  ))
}
