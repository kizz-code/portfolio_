import { links, nav } from '../data.js'
import '../styles/nav.css'

// The bar: brand (back to top), the section links and the résumé. Sticky, so it never needs
// room kept for it. On phones the links wrap to a second row instead of hiding in a menu.
export default function Nav({ active }) {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="brand" href="#top">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
            <path d="M8 0v16M0 8h16" stroke="currentColor" strokeWidth="1" />
          </svg>
          Kshitiz Kumar<span className="visually-hidden">, back to top</span>
        </a>
        <nav className="nav-primary" aria-label="Primary">
          <ul className="nav-links">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn-line btn-sm" href={links.resume} target="_blank" rel="noopener">
          Résumé<span className="visually-hidden"> (PDF, opens in a new tab)</span>
        </a>
      </div>
    </header>
  )
}
