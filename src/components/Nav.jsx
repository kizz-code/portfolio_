import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { nav, links } from '../data.js'
import { FileText, List, Moon, Sun, X } from './icons.jsx'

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

  const toggleTheme = () => {
    const root = document.documentElement
    const current = root.dataset.theme
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const next = current === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* private mode: theme just won't persist */ }
  }

  return (
    <>
      <header className={`nav${scrolled || open ? ' scrolled' : ''}`}>
        <div className="container nav-inner">
          <a href="#top" className="brand" aria-label="Kshitiz Kumar, back to top" onClick={() => setOpen(false)}>
            <span className="brand-mark" aria-hidden="true">KK</span>
            <span>Kshitiz Kumar</span>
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
            <button type="button" className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode" data-tip="Theme">
              <Sun className="sun" size={18} aria-hidden="true" />
              <Moon className="moon" size={18} aria-hidden="true" />
            </button>
            <a className="btn nav-cta" href={links.resume} target="_blank" rel="noreferrer">
              <FileText size={16} aria-hidden="true" /> Resume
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
                  <span>{String(i + 1).padStart(2, '0')}</span>{n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-menu-foot">
          <a className="btn" href={links.resume} target="_blank" rel="noreferrer"><FileText size={16} aria-hidden="true" /> Resume</a>
          <a className="btn" href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
    </>
  )
}
