import { useCallback, useRef, useState } from 'react'
import { abhedyaStrip, equinextStrip, stripLabel, stripSteps } from '../content/work.js'
import { useLayoutTick } from '../hooks.js'

// The failure, check, result schematics under each Work case (Fig. 2 and Fig. 4).
// Each is a panel: a bar with its figure number, three steps, then a drawing whose wires are
// measured from the laid-out boxes (so they always meet them) and drawn in by the scroll.
// Below 1100px the drawings stack and the wires are left out; the boxes still read in order.
// Everything is in the prerendered HTML, so it reads without JavaScript.

const r1 = (v) => Math.round(v * 10) / 10

function Steps({ titles }) {
  return (
    <ol className="steps">
      {titles.map((t, i) => (
        <li key={stripSteps[i]}>
          <p className="step-n"><b aria-hidden="true">{i + 1}</b><span className="label">{stripSteps[i]}</span></p>
          <h4>{t}</h4>
        </li>
      ))}
    </ol>
  )
}

// Two guide-line dots ride on every schematic panel: a real one in the left margin near the
// top, and a ghost in the right margin near the bottom, so the line passes behind the panel.
function PanelDots() {
  return (
    <>
      <span className="j-dot jd jd-l panel-in" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
      <span className="j-dot ghost jd jd-r panel-out" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
    </>
  )
}

// ── Equinext: a price feed that sends bad rows, then stops ──────────

const ORDER = ['ok', 'held', 'dropped']

function buildWires(sch, wires) {
  if (!sch || !wires) return
  if (getComputedStyle(wires).display === 'none') { wires.innerHTML = ''; return }
  const offs = (el) => {
    let x = 0, y = 0, n = el
    while (n && n !== sch) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent }
    const w = el.offsetWidth, h = el.offsetHeight
    return { l: x, t: y, w, h, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 }
  }
  const $ = (s) => sch.querySelector(s)
  wires.setAttribute('viewBox', `0 0 ${sch.clientWidth} ${sch.clientHeight}`)
  const src = offs($('.src')), gate = offs($('.gate')), st = offs($('.store-ic')), fund = offs($('.fund'))
  const lane = {}
  let headB = 0
  sch.querySelectorAll('.lane-h').forEach((el) => { const o = offs(el); lane[el.dataset.lane] = r1(o.l); headB = Math.max(headB, o.b - 6) })
  const vs = [...sch.querySelectorAll('.rw-v')]
  const rows = [...sch.querySelectorAll('.rw-d')].map((el, i) => {
    const o = offs(el), c = el.children
    return { i, y: r1(o.cy), dL: offs(c[0]).l, dR: offs(c[c.length - 1]).r, vL: offs(vs[i].firstElementChild).l, state: el.dataset.state }
  })
  const out = []
  const lastY = rows[rows.length - 1].y
  const P = (cls, dd, extra = '') => out.push(`<path class="${cls}" d="${dd}" ${extra}/>`)
  const busX = r1(src.l + 14), srcB = src.b
  let dSrc = `M${busX} ${srcB}V${lastY}`
  rows.forEach((r) => { dSrc += `M${busX} ${r.y}H${r1(r.dL - 9)}` })
  P('w w-src dr', dSrc, 'pathLength="1" style="--d:0s"')
  P('w-src-down', dSrc)
  const by = srcB + 12
  out.push(`<rect class="brk-gap" x="${busX - 4}" y="${by - 2}" width="8" height="10"/>`)
  P('brk', `M${busX - 7} ${by + 3}L${busX + 7} ${by - 3}M${busX - 7} ${by + 10}L${busX + 7} ${by + 4}`)
  rows.forEach((r, i) => { if (i < rows.length - 1) out.push(`<circle class="jn fade" cx="${busX}" cy="${r.y}" r="2.2" style="--d:.4s"/>`) })
  const gL = r1(gate.l), gR = r1(gate.r)
  rows.forEach((r) => {
    const x0 = r1(r.dR + 10)
    P('w dr', `M${x0} ${r.y}H${gL - 1}M${gL - 7} ${r.y - 4}L${gL - 1} ${r.y}L${gL - 7} ${r.y + 4}`, `pathLength="1" data-i="${r.i}" style="--d:${(0.25 + r.i * 0.06).toFixed(2)}s"`)
    const li = ORDER.indexOf(r.state), x1 = lane[r.state]
    let dd = `M${gR + 1} ${r.y}`
    for (let k = 0; k < li; k++) { const x = lane[ORDER[k]]; dd += `H${x - 4}A4 4 0 0 1 ${x + 4} ${r.y}` }
    dd += `H${x1}`
    P(`w dr s-${r.state}`, dd, `pathLength="1" data-i="${r.i}" style="--d:${(0.55 + r.i * 0.06).toFixed(2)}s"`)
    const dl = `--d:${(1 + r.i * 0.06).toFixed(2)}s`
    if (r.state === 'dropped') out.push(`<path class="fade t-dropped" d="M${x1 - 4} ${r.y - 4}L${x1 + 4} ${r.y + 4}M${x1 + 4} ${r.y - 4}L${x1 - 4} ${r.y + 4}" style="${dl}"/>`)
    else out.push(`<circle class="fade t-${r.state}" cx="${x1}" cy="${r.y}" r="3.5" style="${dl}"/>`)
    out.push(`<path class="lead fade s-${r.state}" d="M${x1 + 8} ${r.y}H${r1(r.vL - 8)}" data-i="${r.i}" style="${dl}"/>`)
  })
  const sy = r1(st.cy), sl = r1(st.l)
  P('w dr s-ok', `M${lane.ok} ${headB}V${sy}H${sl - 2}M${sl - 8} ${sy - 4}L${sl - 2} ${sy}L${sl - 8} ${sy + 4}`, 'pathLength="1" style="--d:.4s"')
  P('w dr s-held', `M${lane.held} ${headB}V${lastY + 18}M${lane.held - 6} ${lastY + 18}H${lane.held + 6}`, 'pathLength="1" style="--d:.45s"')
  const gx = lane.dropped, gy = lastY + 16
  P('w dr s-dropped', `M${gx} ${headB}V${gy}M${gx - 7} ${gy}H${gx + 7}M${gx - 4.5} ${gy + 3.5}H${gx + 4.5}M${gx - 2} ${gy + 7}H${gx + 2}`, 'pathLength="1" style="--d:.5s"')
  const fx = r1(st.cx)
  P('w w-store dr', `M${fx} ${r1(st.t - 3)}V${r1(fund.b + 2)}M${fx - 4} ${r1(fund.b + 8)}L${fx} ${r1(fund.b + 2)}L${fx + 4} ${r1(fund.b + 8)}`, 'pathLength="1" style="--d:1.1s"')
  wires.innerHTML = out.join('')
}

export function EquinextStrip({ nameId }) {
  // On = the price source is down. Server and first client render use the normal state, so
  // the schematic reads correctly with or without JavaScript.
  const [out, setOut] = useState(false)
  const s = equinextStrip
  const schRef = useRef(null)
  const wiresRef = useRef(null)

  const layout = useCallback(() => buildWires(schRef.current, wiresRef.current), [])
  useLayoutTick(layout)

  // Hovering a row thickens its wires.
  const hi = (i, on) => wiresRef.current?.querySelectorAll(`[data-i="${i}"]`).forEach((p) => p.classList.toggle('hi', on))

  const toggle = () => {
    const next = !out
    setOut(next)
    // For mini Kizz (perch 4 jumps when the switch is flipped).
    window.dispatchEvent(new CustomEvent('sheet:outage', { detail: { on: next } }))
  }

  const spark = s.fund.spark.map(([x, y]) => `${x},${y}`).join(' ')
  const [endX, endY] = s.fund.spark[s.fund.spark.length - 1]

  return (
    <div className="strip">
      <div className="wrap">
        {/* Perch 4: the panel's top edge. */}
        <div
          className="panel"
          role="group"
          aria-labelledby={`${nameId} strip-eq-label`}
          data-perch="eq-strip" data-perch-kind="edge" data-gesture="none" data-perch-react="outage"
        >
          <PanelDots />
          <div className="panel-bar">
            <p className="panel-label" id="strip-eq-label"><span className="fig-n">{s.fig}</span><span className="label">{stripLabel}</span></p>
            <button className="toggle" type="button" role="switch" aria-checked={out} onClick={toggle}>
              <svg viewBox="0 0 44 20" aria-hidden="true" focusable="false">
                <path d="M0 13H6M38 13H44" />
                <circle className="t-pt" cx="6" cy="13" r="2.4" /><circle className="t-pt" cx="38" cy="13" r="2.4" />
                <path className="blade" d="M6 13H36" />
              </svg>
              <span>{s.toggle}</span>
            </button>
          </div>
          <Steps titles={s.titles} />
          <div className={`sch${out ? ' out' : ''}`} ref={schRef} data-reveal="rows">
            <svg className="wires" ref={wiresRef} aria-hidden="true" focusable="false" />
            <p className="src">
              <span>{s.source.name}</span>
              <span className="src-state"><i aria-hidden="true" /><span>{out ? s.source.down : s.source.up}</span></span>
            </p>
            <p className="rows-h" aria-hidden="true">
              <span>{s.columns[0]}</span><span>{s.columns[1]}</span><span className="nv">{s.columns[2]}</span>
            </p>
            <div className="lanes-h" aria-hidden="true">
              {ORDER.map((k) => <span key={k} className={`lane-h l-${k}`} data-lane={k}>{s.lanes[k]}</span>)}
            </div>
            <div className="gate"><span className="label">{s.gate}</span></div>
            {s.rows.map((r, i) => (
              <RowPair key={i} r={r} i={i} onHover={hi} />
            ))}
            <div className="res">
              <div className="fund">
                <p className="fund-k">{s.fund.label}</p>
                <p className="fund-p" data-count="84.27" data-dec="2" data-prefix="₹">{s.fund.price}</p>
                <svg className="spark" viewBox="0 0 150 46" aria-hidden="true" focusable="false">
                  <path className="base" d="M0 45.5H150" />
                  <polyline points={spark} />
                  <circle cx={endX} cy={endY} r="2.6" />
                </svg>
                <p className="fund-s"><i aria-hidden="true" /><span aria-live="polite">{out ? s.fund.down : s.fund.up}</span></p>
              </div>
              <div className="gap" />
              <div className="store" aria-hidden="true">
                <span className="store-ic">
                  <svg viewBox="0 0 34 38" focusable="false">
                    <path d="M1 6v26c0 2.8 7.2 5 16 5s16-2.2 16-5V6" />
                    <ellipse cx="17" cy="6" rx="16" ry="5" />
                    <path d="M1 14c0 2.8 7.2 5 16 5s16-2.2 16-5M1 22c0 2.8 7.2 5 16 5s16-2.2 16-5" fill="none" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
          <p className="panel-foot">{s.foot}</p>
        </div>
      </div>
    </div>
  )
}

function RowPair({ r, i, onHover }) {
  const enter = () => onHover(i, true)
  const leave = () => onHover(i, false)
  return (
    <>
      <p className={`rw-d${r.dup ? ' dup' : ''}`} data-state={r.state} style={{ '--r': i + 3, '--i': i }} onMouseEnter={enter} onMouseLeave={leave}>
        <span>{r.scheme}</span>
        <span className={r.bad === 'date' ? 'bad' : undefined}>{r.date}</span>
        <span className={`nv${r.bad === 'nav' ? ' bad' : ''}`}>{r.nav}</span>
      </p>
      <p className={`rw-v v-${r.state}`} style={{ '--r': i + 3 }} onMouseEnter={enter} onMouseLeave={leave}>
        <span>{r.verdict}</span>
      </p>
    </>
  )
}

// ── Abhedya-Chakra: a bank export treated as evidence ─────────────
// The file feeds a bus, the bus feeds each check, then the readout.

function buildEv(ev, wires) {
  if (!ev || !wires) return
  if (getComputedStyle(wires).display === 'none') { wires.innerHTML = ''; return }
  const er = ev.getBoundingClientRect()
  const o = (el) => {
    const r = el.getBoundingClientRect()
    return { l: r1(r.left - er.left), r: r1(r.right - er.left), t: r1(r.top - er.top), b: r1(r.bottom - er.top), cy: r1(r.top - er.top + r.height / 2) }
  }
  wires.setAttribute('viewBox', `0 0 ${ev.clientWidth} ${ev.clientHeight}`)
  // Measured without the checks' slide-in offset, so the wires meet the boxes where they rest.
  const doc = o(ev.querySelector('.doc'))
  const cks = [...ev.querySelectorAll('.ck')].map((el) => {
    const m = o(el)
    const t = getComputedStyle(el.closest('li')).transform
    if (t && t !== 'none') { const dx = new DOMMatrixReadOnly(t).m41; m.l = r1(m.l - dx); m.r = r1(m.r - dx) }
    return m
  })
  const st = o(ev.querySelector('.ev-stats'))
  const busX = r1(cks[0].l - 14), y0 = r1(doc.t + 18)
  const out = []
  out.push(`<path class="w dr" pathLength="1" style="--d:.15s" d="M${doc.r} ${y0}H${busX}"/>`)
  out.push(`<path class="w dr" pathLength="1" style="--d:.3s" d="M${busX} ${Math.min(y0, cks[0].cy)}V${r1(st.t + 18)}H${r1(st.l - 7)}M${r1(st.l - 12)} ${r1(st.t + 14.5)}L${r1(st.l - 7)} ${r1(st.t + 18)}L${r1(st.l - 12)} ${r1(st.t + 21.5)}"/>`)
  cks.forEach((c, i) => {
    out.push(`<path class="w dr" pathLength="1" style="--d:${(0.42 + i * 0.08).toFixed(2)}s" d="M${busX} ${c.cy}H${c.l - 1}M${c.l - 6} ${c.cy - 3.5}L${c.l - 1} ${c.cy}L${c.l - 6} ${c.cy + 3.5}"/>`)
    if (Math.abs(c.cy - y0) > 3) out.push(`<circle class="jn fade" cx="${busX}" cy="${c.cy}" r="2.2" style="--d:.5s"/>`)
  })
  out.push(`<circle class="jn fade" cx="${busX}" cy="${y0}" r="2.2" style="--d:.3s"/>`)
  wires.innerHTML = out.join('')
}

const CHECK_ICONS = [
  'M5 1.5 3.6 12.5M10.4 1.5 9 12.5M1.5 4.8h11M1 9.2h11',             // a hash
  'M2.5 6.5h9v6.5h-9zM4.5 6.5V4.5a2.5 2.5 0 0 1 5 0v2M7 9v1.6',       // a lock
  'M3 13V1.5M3 2h8l-2 3 2 3H3',                                       // a flag
]

export function AbhedyaStrip({ nameId }) {
  const s = abhedyaStrip
  const evRef = useRef(null)
  const wiresRef = useRef(null)
  const layout = useCallback(() => buildEv(evRef.current, wiresRef.current), [])
  useLayoutTick(layout)

  return (
    <div className="strip strip-ab">
      <div className="wrap">
        {/* No perch on this one: mini Kizz stays on the screenshot above. */}
        <div className="panel" role="group" aria-labelledby={`${nameId} strip-ab-label`}>
          <PanelDots />
          <div className="panel-bar">
            <p className="panel-label" id="strip-ab-label"><span className="fig-n">{s.fig}</span><span className="label">{stripLabel}</span></p>
          </div>
          <Steps titles={s.titles} />
          <div className="ev" ref={evRef} data-reveal="rows">
            <svg className="wires" ref={wiresRef} aria-hidden="true" focusable="false" />
            <div className="ev-col">
              <div className="doc">
                <p className="doc-bar">
                  <svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true" focusable="false"><path d="M.6.6h6.2l3.6 3.6v8.2H.6zM6.8.6v3.6h3.6" /></svg>
                  <span>{s.file.name}</span>
                </p>
                <div className="doc-grid" aria-hidden="true">
                  {Array.from({ length: 20 }, (_, i) => <i key={i} className={i === 6 ? 'x' : i === 13 ? 'n' : undefined} />)}
                </div>
                <p className="doc-rows">{s.file.rows}</p>
              </div>
              <p className="ev-fail"><span className="fk label">{stripSteps[0]}</span>{s.failure}</p>
            </div>
            <div className="ev-col">
              <ol className="ev-checks">
                {s.checks.map((t, i) => (
                  <li key={t} style={{ '--i': i }}>
                    <span className="ck"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d={CHECK_ICONS[i]} /></svg></span>
                    <p>{t}</p>
                  </li>
                ))}
              </ol>
              <dl className="ev-stats">
                {s.stats.map((st) => (
                  <div key={st.label}>
                    <dt>{st.label}</dt>
                    <dd
                      data-count={st.count.to}
                      data-sep={st.count.sep ? '1' : undefined}
                      data-dec={st.count.dec}
                      data-suffix={st.count.suffix}
                    >{st.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="ev-col">
              <ol className="chain">
                {s.chain.map((hop, i) => (
                  <li key={hop.label} className={`hop${hop.ok ? ' ok' : ''}`} style={{ '--i': i }}>
                    {hop.detail && !hop.ok && <em className="hop-t">{hop.detail}</em>}
                    <b>{hop.value}</b><span>{hop.label}</span>
                    {hop.nodes && <i className="nd" aria-hidden="true">{Array.from({ length: hop.nodes }, (_, k) => <i key={k} />)}</i>}
                    {hop.ok && <small>{hop.detail}</small>}
                  </li>
                ))}
              </ol>
              <p className="trace">{s.trace}</p>
            </div>
          </div>
          <p className="panel-foot">{s.foot}</p>
        </div>
      </div>
    </div>
  )
}
