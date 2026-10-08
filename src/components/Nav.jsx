import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { nav, links } from '../data.js'
import { FileText, GithubLogo, List, Moon, Sun, X } from './icons.jsx'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function Nav({ active, scrolled }) {
  const [open, setOpen] = useState(false)
  const listRef = useRef(null)
  const menuBtnRef = useRef(null)
  const menuRef = useRef(null)

  // Slide the highlight pill under the active link.
  useIsoLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const place = () => {
      const a = active && list.querySelector(`a[href="#${active}"]`)
      if (!a) { list.style.setProperty('--pill-o', '0'); return }
      list.style.setProperty('--pill-x', `${a.offsetLeft}px`)
      list.style.setProperty('--pill-w', `${a.offsetWidth}px`)
      list.style.setProperty('--pill-o', '1')
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(list)
    return () => ro.disconnect()
  }, [active])

  // Mobile menu: lock scroll, close on Escape, move focus in and back out.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    menuRef.current?.querySelector('a')?.focus()
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    const onResize = () => { if (window.innerWidth > 860) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      menuBtnRef.current?.focus()
    }
  }, [open])

  // Light by default; dark is opt-in and remembered. Where the View Transitions API
  // exists, the new theme grows out of the toggle as a circle.
  const toggleTheme = (e) => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      if (next === 'dark') root.dataset.theme = 'dark'
      else delete root.dataset.theme
      try { localStorage.setItem('theme', next) } catch { /* private mode: theme just won't persist */ }
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) { apply(); return }
    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <>
      <header className={`nav${scrolled || open ? ' scrolled' : ''}`}>
        <div className="container nav-inner">
          <a href="#top" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark" aria-hidden="true">KK</span>
            <span>Kshitiz Kumar<span className="visually-hidden">, back to top</span></span>
          </a>

          <nav aria-label="Primary">
            <ul className="nav-links" ref={listRef}>
              <li className="nav-pill" role="presentation" aria-hidden="true" />
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <button type="button" className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
              <Sun className="sun" size={18} aria-hidden="true" />
              <Moon className="moon" size={18} aria-hidden="true" />
            </button>
            <a className="icon-btn nav-gh" href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub profile (opens in a new tab)">
              <GithubLogo size={18} />
            </a>
            <a className="btn nav-cta" href={links.resume} target="_blank" rel="noreferrer">
              <FileText size={16} aria-hidden="true" /> Résumé
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="icon-btn menu-btn"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <List size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} className={`mobile-menu${open ? ' open' : ''}`} aria-hidden={!open} inert={open ? undefined : ''}>
        <nav aria-label="Mobile">
          <ol>
            {nav.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} style={{ '--i': i }} aria-current={active === n.id ? 'true' : undefined} onClick={() => setOpen(false)}>
                  {n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-menu-foot">
          <a className="btn" href={links.resume} target="_blank" rel="noreferrer"><FileText size={16} aria-hidden="true" /> Résumé</a>
          <a className="btn" href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
    </>
  )
}
