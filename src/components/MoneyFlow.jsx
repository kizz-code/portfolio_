import { useEffect, useRef } from 'react'

// "Where the victims' money went": the shape of the official dataset as the
// Abhedya-Chakra dashboard reports it. Particles flow victim -> collector ->
// distributor -> cash-out. Canvas 2D, paused off-screen, static with reduced motion.
const cols = [
  { label: 'Victims', count: 300, amount: '₹8.48 Cr lost', nodes: 18 },
  { label: 'Collectors', count: 129, amount: '₹8.48 Cr received', nodes: 10 },
  { label: 'Distributors', count: 559, amount: '₹7.97 Cr passed on', nodes: 26 },
  { label: 'Cash-out', count: 385, amount: '₹7.97 Cr landed', nodes: 20 },
]
const gaps = ['at once', '+5 min', '+18 min']

// Deterministic pseudo-random so the layout is identical on every visit.
function rng(seed) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

export default function MoneyFlow() {
  const canvas = useRef(null)

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, nodes = [], parts = [], frame = 0, running = false, colors = {}

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      colors = {
        node: cs.getPropertyValue('--line-strong').trim(),
        edge: cs.getPropertyValue('--line').trim(),
        hot: cs.getPropertyValue('--accent-bright').trim(),
      }
    }

    const layout = () => {
      const r = cv.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = r.width; h = r.height
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const rand = rng(7)
      const pad = 18
      nodes = cols.map((c, ci) => {
        const x = pad + (ci * (w - pad * 2)) / (cols.length - 1)
        return Array.from({ length: c.nodes }, (_, i) => ({
          x: x + (rand() - 0.5) * Math.min(28, w * 0.03),
          y: pad + ((i + 0.5) / c.nodes) * (h - pad * 2) + (rand() - 0.5) * 6,
        }))
      })
      const pr = rng(11)
      parts = Array.from({ length: Math.round(Math.min(220, w * 0.22)) }, () => spawn(pr, true))
    }

    function spawn(rand, scatter) {
      const seg = Math.floor(rand() * 3)
      const a = nodes[seg][Math.floor(rand() * nodes[seg].length)]
      const b = nodes[seg + 1][Math.floor(rand() * nodes[seg + 1].length)]
      return { a, b, seg, t: scatter ? rand() : 0, v: 0.0035 + rand() * 0.004, r: rand }
    }

    const point = (a, b, t) => {
      // Horizontal S-curve between two nodes.
      const mx = (a.x + b.x) / 2
      const u = 1 - t
      const x = u * u * u * a.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * b.x
      const y = u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y
      return [x, y]
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      // Faint edges for a sample of routes, so the structure reads even when still.
      ctx.strokeStyle = colors.edge
      ctx.lineWidth = 1
      ctx.globalAlpha = 0.9
      for (let s = 0; s < 3; s++) {
        nodes[s].forEach((a, i) => {
          const b = nodes[s + 1][(i * 7) % nodes[s + 1].length]
          ctx.beginPath(); ctx.moveTo(a.x, a.y)
          const mx = (a.x + b.x) / 2
          ctx.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y); ctx.stroke()
        })
      }
      ctx.globalAlpha = 1
      // Nodes.
      nodes.forEach((col, ci) => col.forEach((n) => {
        ctx.beginPath(); ctx.arc(n.x, n.y, ci === 0 ? 3.2 : 2.6, 0, Math.PI * 2)
        ctx.fillStyle = ci === 3 ? colors.hot : colors.node
        ctx.fill()
      }))
      // Money in motion.
      ctx.fillStyle = colors.hot
      parts.forEach((p) => {
        const [x, y] = point(p.a, p.b, p.t)
        ctx.globalAlpha = 0.35 + 0.65 * Math.sin(Math.PI * p.t)
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill()
      })
      ctx.globalAlpha = 1
    }

    const tick = () => {
      parts.forEach((p, i) => {
        p.t += p.v
        if (p.t >= 1) parts[i] = spawn(p.r, false)
      })
      draw()
      frame = requestAnimationFrame(tick)
    }

    const start = () => { if (!running && !reduce) { running = true; frame = requestAnimationFrame(tick) } }
    const stop = () => { running = false; cancelAnimationFrame(frame) }

    readColors(); layout(); draw()
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    io.observe(cv)
    const ro = new ResizeObserver(() => { layout(); draw() })
    ro.observe(cv)
    // Re-read colours when the theme changes.
    const mo = new MutationObserver(() => { readColors(); draw() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { stop(); io.disconnect(); ro.disconnect(); mo.disconnect() }
  }, [])

  return (
    <figure className="flowviz" data-reveal>
      <figcaption className="flowviz-head">
        <span className="label">Where the victims' money went</span>
        <span className="flowviz-note">Official Void Hacks dataset, as Abhedya-Chakra reports it. ₹8.48 Cr is still freezable.</span>
      </figcaption>
      <div className="flowviz-cols" aria-hidden="true">
        {cols.map((c, i) => (
          <div key={c.label} className="flowviz-col">
            <span className="flowviz-count">{c.count}</span>
            <span className="flowviz-label">{c.label}</span>
            <span className="flowviz-amount mono">{c.amount}</span>
            {i < gaps.length && <span className="flowviz-gap mono">{gaps[i]} →</span>}
          </div>
        ))}
      </div>
      <canvas ref={canvas} className="flowviz-canvas" role="img"
        aria-label="300 victims' money moved to 129 collector accounts at once, to 559 distributors 5 minutes later, and to 385 cash-out accounts 18 minutes after that." />
    </figure>
  )
}
