import { footer } from '../content/footer.js'
import '../styles/footer.css'

// The end of the sheet: one hairline row set like the title block. Outside <main>, so it is the
// page's contentinfo landmark. No fill, so the line's last dot shows in the room left of the
// first cell.
export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        {/* Ghost in the left margin above the row, then the last dot inside it. */}
        <span className="j-dot ghost jd jd-l foot-approach" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
        <p className="sfoot">
          <span className="sf sf-k">
            {footer.end}
            <span className="j-dot jd foot-dot" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          </span>
          {footer.cells.map((c) => <span key={c} className="sf">{c}</span>)}
          <a className="sf sf-a" href={footer.site.href}>{footer.site.label}</a>
          <a className="sf sf-a sf-top" href="#top">{footer.top}</a>
        </p>
      </div>
    </footer>
  )
}
