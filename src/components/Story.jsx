import { useEffect, useRef, useState } from 'react'

// "From interface to backend", told with the real Abhedya-Chakra stack.
// A pinned 3D scene: the product screen lifts off and the system underneath
// separates into layers as you scroll. Every label below is from the codebase:
// the API routes, the engine numbers (bench/results.md) and the dataset's columns.
const steps = [
  {
    key: 'ui',
    label: 'Interface',
    title: 'An officer asks one question.',
    body: 'Type a victim\'s account; the trace screen answers where the money went and what can still be frozen, in plain words with Hindi labels.',
    stack: 'React 19 · TypeScript · D3',
  },
  {
    key: 'api',
    label: 'API',
    title: 'Typed contracts, end to end.',
    body: 'A FastAPI service serves the UI. Pydantic models are shared by the engine, the API and the UI, and a test checks them field by field.',
    stack: 'FastAPI · Pydantic · Uvicorn',
  },
  {
    key: 'engine',
    label: 'Engine',
    title: 'Score every account. Replay every ledger.',
    body: 'Four named checks give each account a 0-100 risk score with reasons. The trace replays ledgers in time order: four hops in 3.7 ms.',
    stack: 'Python · NumPy CSR graph',
  },
  {
    key: 'data',
    label: 'Data',
    title: 'Two million rows, treated as evidence.',
    body: 'DuckDB loads the bank export without modifying it, flags bad values instead of failing, and the whole file is ingested and scored in 26.7 s.',
    stack: 'DuckDB · SHA-256 fingerprint',
  },
]

const routes = ['GET /trace/{victim}', 'GET /risk/{acct}/explain', 'GET /ring/{acct}', 'GET /flow', 'POST /docs/{victim}', 'GET /export/flagged.csv']
const columns = ['Transaction_ID', 'Sender_Account', 'Receiver_Account', 'Amount', 'Timestamp', 'Payment_Mode', 'IP_Address', 'Device_Type']

function Plate({ k }) {
  if (k === 'ui') {
    return <img src="/img/abhedya-trace-800.webp" width="800" height="357" alt="" loading="lazy" decoding="async" />
  }
  if (k === 'api') {
    return (
      <div className="plate-inner mono">
        <span className="plate-tag">api · FastAPI</span>
        <ul>{routes.map((r) => <li key={r}><b>{r.split(' ')[0]}</b> {r.split(' ')[1]}</li>)}</ul>
      </div>
    )
  }
  if (k === 'engine') {
    return (
      <div className="plate-inner">
        <span className="plate-tag mono">engine · detect + trace</span>
        <svg viewBox="0 0 320 120" className="plate-graph" aria-hidden="true">
          <g className="edges">
            <path d="M30 60 C 70 60, 80 60, 110 60" />
            <path d="M110 60 C 150 60, 160 25, 195 25" /><path d="M110 60 C 150 60, 160 60, 195 60" /><path d="M110 60 C 150 60, 160 95, 195 95" />
            <path d="M195 25 C 240 25, 250 40, 290 40" /><path d="M195 60 C 240 60, 250 40, 290 40" /><path d="M195 95 C 240 95, 250 85, 290 85" />
          </g>
          <circle cx="30" cy="60" r="8" className="n-victim" />
          <circle cx="110" cy="60" r="9" className="n-mule" />
          <circle cx="195" cy="25" r="7" className="n-mule" /><circle cx="195" cy="60" r="7" className="n-mule" /><circle cx="195" cy="95" r="7" className="n-mule" />
          <circle cx="290" cy="40" r="8" className="n-out" /><circle cx="290" cy="85" r="8" className="n-out" />
        </svg>
        <div className="plate-meta mono"><span>risk 0-100</span><span>4 hops · 3.7 ms</span></div>
      </div>
    )
  }
  return (
    <div className="plate-inner mono">
      <span className="plate-tag">data · DuckDB</span>
      <div className="plate-table">
        {columns.map((c) => <span key={c} className="col">{c}</span>)}
        {Array.from({ length: 24 }, (_, i) => <span key={i} className="cell" style={{ '--w': `${45 + ((i * 37) % 50)}%` }} />)}
      </div>
      <div className="plate-meta"><span>2,000,000 rows</span><span>24,873 accounts</span></div>
    </div>
  )
}

export default function Story() {
  const root = useRef(null)
  const stage = useRef(null)
  const [step, setStep] = useState(0)
  const [interactive, setInteractive] = useState(false)

  useEffect(() => {
    const el = root.current
    const big = window.matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)')
    if (!big.matches) { stage.current.style.setProperty('--x', '1'); return }
    setInteractive(true)
    let frame = 0
    let active = false
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const travel = r.height - window.innerHeight
      const p = Math.min(1, Math.max(0, -r.top / travel))
      // 0-30%: the screen lifts and the layers separate; then each layer takes focus.
      const x = Math.min(1, p / 0.3)
      stage.current.style.setProperty('--x', x.toFixed(3))
      const s = p < 0.3 ? 0 : Math.min(steps.length - 1, Math.floor(((p - 0.3) / 0.7) * steps.length))
      setStep((prev) => (prev === s ? prev : s))
    }
    const onScroll = () => { if (active && !frame) frame = requestAnimationFrame(update) }
    // Only listen while the story is on screen.
    const io = new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) update() })
    io.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [])

  return (
    <div ref={root} className={`story${interactive ? ' is-live' : ''}`} aria-label="How Abhedya-Chakra is built, layer by layer">
      <div ref={stage} className="story-stage" data-step={step}>
        <div className="story-copy">
          <p className="label story-kicker">From interface to backend</p>
          <ol className="story-steps">
            {steps.map((s, i) => (
              <li key={s.key} className={i === step ? 'on' : undefined} aria-current={interactive && i === step ? 'step' : undefined}>
                <span className="story-n mono">{String(i + 1).padStart(2, '0')} · {s.label}</span>
                <h3>{s.title}</h3>
                <div className="story-detail"><div>
                  <p>{s.body}</p>
                  <span className="story-stack mono">{s.stack}</span>
                </div></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="story-scene" aria-hidden="true">
          <div className="layers">
            {steps.map((s, i) => (
              <div key={s.key} className={`plate plate-${s.key}${i === step ? ' on' : ''}${i < step ? ' above' : ''}`} style={{ '--z': steps.length - 1 - i }}>
                <Plate k={s.key} />
                <span className="plate-label mono">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
