import { useCallback, useEffect, useRef } from 'react'
import { abhedya, equinext, workHead } from '../content/work.js'
import { useLayoutTick } from '../hooks.js'
import { CaseArrow, Crops, ExtArrow, UpArrow } from './marks.jsx'
import { AbhedyaStrip, EquinextStrip } from './Strip.jsx'
import SecHead from './SecHead.jsx'
import '../styles/work.css'

const NEW_TAB = ' (opens in a new tab)'

// A case link: "#..." stays on this page (the sign-off, a case dialog), anything else is an
// external site in a new tab, and an entry without href is a plain note ("Code is private...").
function CaseLink({ link, caseName }) {
  if (!link.href) return <span className="na">{link.label}</span>
  const external = !link.href.startsWith('#')
  return (
    <a className="ul-link" href={link.href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {link.label}
      <span className="visually-hidden">{external ? NEW_TAB : `: ${caseName}`}</span>
      {external ? <ExtArrow /> : <CaseArrow />}
    </a>
  )
}

function Owned({ items }) {
  return (
    <dl className="owned" data-reveal="snap">
      {items.map(([term, text]) => (
        <div className="ow" key={term}><dt>{term}</dt><dd>{text}</dd></div>
      ))}
    </dl>
  )
}

function Aside({ c, children }) {
  return (
    <div className="eq-aside">
      <ul className="chips tags" aria-label="Built with">
        {c.tags.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <p className="links">
        {c.links.map((l) => <CaseLink key={l.label} link={l} caseName={c.name} />)}
      </p>
      {children}
    </div>
  )
}

// ── The growing photo ─────────────────────────────────────────────
// The frame widens with the scroll, from a framed 4:3 print (7 columns) toward the full sheet
// width. Only clip-path and transform change. Without JS, under 1100px or with reduced motion it
// simply sits at full size. The visible top edge (mini Kizz's perch 3) is published on the box
// as data-perch-top, in px below the box's top.
const r1 = (v) => Math.round(v * 10) / 10
const lerp = (a, b, k) => a + (b - a) * k

function useGrow(boxRef) {
  const G = useRef({ on: false, last: -1 })

  const frame = useCallback((force) => {
    const g = G.current
    const box = boxRef.current
    if (!g.on || !box) return
    const r = box.getBoundingClientRect()
    const vh = innerHeight
    const navB = document.querySelector('.nav')?.getBoundingClientRect().bottom || 0
    const a = vh * 0.92
    const z = Math.max(navB + 20, (vh - g.H) / 2)
    const p = Math.min(1, Math.max(0, (a - r.top) / Math.max(1, a - z)))
    if (!force && Math.abs(p - g.last) < 0.0005) return
    g.last = p
    const k = p * p * (3 - 2 * p) // gentle in and out: the scroll drives it
    const { W, H, s } = g
    const l = r1(lerp(s.l, 0, k))
    const t = r1(lerp(s.t, 0, k))
    const ww = W - 2 * l
    const hh = H - 2 * t
    g.clip.style.clipPath = `inset(${t}px ${l}px ${t}px ${l}px)`
    const iw = lerp(s.w, W, k)
    g.img.style.transform = `translate(${r1(lerp(s.l, 0, k))}px,${r1(lerp(s.t, g.y1, k))}px) scale(${(iw / W).toFixed(4)})`
    const [et, er, eb, el] = g.edges
    et.style.transform = `translate(${l}px,${t}px) scaleX(${(ww / W).toFixed(4)})`
    eb.style.transform = `translate(${l}px,${r1(H - t - 1)}px) scaleX(${(ww / W).toFixed(4)})`
    el.style.transform = `translate(${l}px,${t}px) scaleY(${(hh / H).toFixed(4)})`
    er.style.transform = `translate(${r1(W - l - 1)}px,${t}px) scaleY(${(hh / H).toFixed(4)})`
    const [ctl, ctr, cbl, cbr] = g.crops
    ctl.style.transform = `translate(${l}px,${t}px)`
    ctr.style.transform = `translate(${-l}px,${t}px)`
    cbl.style.transform = `translate(${l}px,${-t}px)`
    cbr.style.transform = `translate(${-l}px,${-t}px)`
    box.dataset.perchTop = String(t)
    box.dataset.perchInset = String(l)
  }, [boxRef])

  const layout = useCallback(() => {
    const g = G.current
    const box = boxRef.current
    if (!box) return
    g.clip = box.querySelector('.grow-clip')
    g.img = g.clip.querySelector('img')
    g.edges = ['t', 'r', 'b', 'l'].map((k) => box.querySelector(`.ge-${k}`))
    g.crops = ['tl', 'tr', 'bl', 'br'].map((k) => box.querySelector(`.crop.${k}`))
    const reduce = document.documentElement.classList.contains('rm')
    g.on = !reduce && matchMedia('(min-width: 1100px)').matches
    box.classList.toggle('growing', g.on)
    g.last = -1
    if (!g.on) {
      ;[g.clip, g.img, ...g.edges, ...g.crops].forEach((n) => { n.style.clipPath = ''; n.style.transform = ''; n.style.height = '' })
      box.dataset.perchTop = '0'
      box.dataset.perchInset = '0'
      return
    }
    const W = box.clientWidth
    const H = box.clientHeight
    const gut = 24
    const w0 = Math.min(W, ((W - 11 * gut) / 12) * 7 + 6 * gut)
    const h0 = Math.min(H, w0 * 0.75)
    const ih = W * 0.75 // the photo is 4:3
    g.W = W; g.H = H
    g.s = { l: (W - w0) / 2, t: (H - h0) / 2, w: w0 }
    g.y1 = Math.min(0, Math.max(H - ih, H / 2 - 0.6 * ih)) // the final crop sits a little low: face and keyboard
    g.img.style.height = `${ih}px`
    frame(true)
  }, [boxRef, frame])

  useLayoutTick(layout)

  useEffect(() => {
    let raf = 0
    const onScroll = () => { if (G.current.on && !raf) raf = requestAnimationFrame(() => { raf = 0; frame(false) }) }
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [frame])
}

function Equinext() {
  const c = equinext
  const growRef = useRef(null)
  useGrow(growRef)
  return (
    <article id="equinext" className="case" aria-labelledby="eq-name">
      <div className="g12 wk-head eq-head">
        <div className="ch-a">
          <p className="meta">
            <span className="idx">{c.index}</span><span>{c.meta}</span>
            <span className="j-dot jd jd-l jd-mid" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          </p>
          <h3 id="eq-name" className="case-name">{c.name}</h3>
          <ul className="facts" aria-label={c.factsLabel}>
            {c.facts.map((f) => (
              <li key={f.k}>
                <span className="fk">{f.k}</span>
                <span className="fv">
                  {f.href ? <a href={f.href}>{f.v}</a> : f.v}
                  {f.small && <small>{f.small}</small>}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="lede ch-b">{c.lede}</p>
      </div>

      <figure className="fig fig-grow">
        {/* Perch 3: the photo's visible top edge, which moves while it grows. */}
        <div className="grow" ref={growRef} data-perch="eq-photo" data-perch-kind="edge" data-perch-grow="" data-gesture="none">
          <div className="grow-clip">
            <img
              src={c.photo.src}
              srcSet={c.photo.srcSet}
              sizes="(max-width: 899px) calc(100vw - 40px), (max-width: 1224px) calc(100vw - 96px), 1128px"
              width={c.photo.width}
              height={c.photo.height}
              alt={c.photo.alt}
              decoding="async"
              loading="lazy"
            />
          </div>
          <i className="ge ge-t" aria-hidden="true" /><i className="ge ge-r" aria-hidden="true" />
          <i className="ge ge-b" aria-hidden="true" /><i className="ge ge-l" aria-hidden="true" />
          <Crops />
        </div>
        <figcaption><span className="fig-n">{c.photo.fig}</span><span>{c.photo.caption}</span></figcaption>
      </figure>

      <div className="g12 wk-body eq-body">
        <div className="wk-side"><Owned items={c.owned} /></div>
        <Aside c={c}>
          <p className="back">
            <a className="ul-link" href={c.back.href}>{c.back.label}<UpArrow /></a>
          </p>
        </Aside>
      </div>
    </article>
  )
}

function Abhedya() {
  const c = abhedya
  const shot = c.shot
  return (
    <article id="abhedya" className="abh" aria-labelledby="ab-name">
      <div className="wrap">
        <div className="g12 wk-head ab-head">
          {/* Real dot, in the right margin level with the meta line. */}
          <span className="j-dot jd jd-r ab-dot" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          <div className="ch-a">
            <p className="meta"><span className="idx">{c.index}</span><span>{c.meta}</span></p>
            <h3 id="ab-name" className="case-name">{c.name}</h3>
            <p className="lede">{c.lede}</p>
          </div>
        </div>
        <div className="g12">
          <figure className="fig fig-ab">
            {/* Perch 5: the screenshot's top edge. */}
            <div className="frame" data-perch="ab-shot" data-perch-kind="edge" data-gesture="none">
              {/* Two ghosts: the line passes behind the screenshot, right to left. */}
              <span className="j-dot ghost jd jd-r ab-in" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
              <span className="j-dot ghost jd jd-l ab-out" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
              <div className="frame-img" data-reveal="wipe">
                <picture>
                  <source media="(max-width: 820px)" srcSet={shot.phone.src} width={shot.phone.width} height={shot.phone.height} />
                  <img
                    src={shot.src}
                    srcSet={shot.srcSet}
                    sizes="(max-width: 1224px) calc((100vw - 96px) * 0.83), 936px"
                    width={shot.width}
                    height={shot.height}
                    alt={shot.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
              <Crops />
            </div>
            <figcaption><span className="fig-n">{shot.fig}</span><span>{shot.caption}</span></figcaption>
          </figure>
        </div>
        <div className="g12 wk-body eq-body ab-body">
          <div className="wk-side"><Owned items={c.owned} /></div>
          <Aside c={c} />
        </div>
      </div>
      <AbhedyaStrip nameId="ab-name" />
    </article>
  )
}

export default function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="wrap">
        <SecHead head={workHead} titleId="work-title" />
        <Equinext />
      </div>
      <EquinextStrip nameId="eq-name" />
      <Abhedya />
    </section>
  )
}
