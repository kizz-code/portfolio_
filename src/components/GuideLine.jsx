import { memo, useEffect, useRef } from 'react'
import { createLine } from '../kizz/line.js'
import { hasWebGL2 } from '../kizz/support.js'
import '../styles/kizz.css'

// The guide line down the page, and the loader for mini Kizz, the page's pet.
//
// The markup is the same on the server and the client: an empty SVG that the line fills in after
// hydration. Everything else happens in the effect, desktop only (821px and up):
//   - the 2D line (small, ships with the page), drawn by scroll;
//   - mini Kizz (three.js + a 1.7 MB model), only with motion allowed, WebGL 2 and no Save-Data,
//     fetched after the page has loaded and the browser is idle, so it never delays first paint.
// Phones, reduced motion and no-WebGL keep the still images the sections already render.
// Memoised: it takes no props, and the SVG's contents belong to line.js once mounted.
export default memo(function GuideLine() {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return undefined
    const wide = matchMedia('(min-width: 821px)')
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let stop = null
    // Start, or restart when the window crosses the breakpoint or the motion setting changes.
    const sync = () => {
      stop?.()
      stop = wide.matches ? start(svg, calm.matches) : null
    }
    sync()
    wide.addEventListener('change', sync)
    calm.addEventListener('change', sync)
    return () => {
      wide.removeEventListener('change', sync)
      calm.removeEventListener('change', sync)
      stop?.()
      stop = null
    }
  }, [])

  return (
    <svg ref={ref} className="journey-line" aria-hidden="true" focusable="false">
      <path className="j-track" />
      <path className="j-draw" />
    </svg>
  )
})

// Sets up the line (and later Kizz) and returns the teardown. Safe under StrictMode's
// mount, unmount, mount: the teardown cancels anything still scheduled or loading.
function start(svg, reduce) {
  const html = document.documentElement
  html.classList.add('has-line')
  // The scroll draws the line at its own easy pace; mini Kizz (if he comes) hops between the
  // page's big pieces on his own (walker.js).
  const kizz = !reduce && hasWebGL2() && !navigator.connection?.saveData
  const line = createLine({ box: svg.parentElement, svg })

  let walker = null
  let cancelled = false
  let retried = false
  let idle = 0
  let timer = 0

  // If the GPU context is lost (a driver reset, waking from sleep), the walker tears itself down
  // and the stills come back. He gets one more try a second later, on a fresh canvas.
  const begin = (initWalker) => {
    if (cancelled) return
    try {
      walker = initWalker({ modelUrl: '/kizz/chibi.glb', mouthPath: '/kizz/mouths/', fxPath: '/kizz/fx/', onLost })
    } catch (err) {
      walker = null
      console.warn('Mini Kizz did not start; the still images stay.', err)
    }
    function onLost() {
      walker = null
      if (cancelled || retried) return
      retried = true
      timer = setTimeout(() => begin(initWalker), 1000)
    }
  }

  const load = () => {
    if (cancelled) return
    import('../kizz/walker.js')
      .then(({ initWalker }) => begin(initWalker))
      .catch((err) => {
        console.warn('Mini Kizz did not start; the still images stay.', err)
      })
  }
  const whenIdle = () => {
    if (cancelled) return
    if ('requestIdleCallback' in window) idle = requestIdleCallback(load, { timeout: 2000 })
    else timer = setTimeout(load, 600)
  }

  if (kizz) {
    if (document.readyState === 'complete') whenIdle()
    else addEventListener('load', whenIdle, { once: true })
  }

  return () => {
    cancelled = true
    removeEventListener('load', whenIdle)
    if (idle) cancelIdleCallback(idle)
    clearTimeout(timer)
    walker?.destroy()
    walker = null
    line.destroy()
    html.classList.remove('has-line', 'kizz-live')
  }
}
