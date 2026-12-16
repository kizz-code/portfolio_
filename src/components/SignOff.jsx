import { links } from '../data.js'
import { signoff } from '../content/work.js'
import { Crops, ExtArrow } from './marks.jsx'

// The partner's recommendation, set as a signed title block between the hero and Work:
// the quote and signature | the certificate, which opens the PDF.
//
// Guide line: a ghost above the block brings it into the left margin, then a real dot sits
// level with the bar. Perch 2 is the certificate's top edge: the column keeps room above it.
export default function SignOff() {
  const s = signoff
  return (
    <section id="signoff" className="signoff" aria-labelledby="so-title">
      <div className="wrap">
        <div className="so">
          <span className="j-dot ghost jd jd-l so-approach" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          <p className="so-bar">
            <span className="label" id="so-title">{s.label}</span>
            <span className="so-k">{s.org}</span>
            <span className="j-dot jd jd-l jd-mid" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          </p>
          <div className="so-body">
            <figure className="so-quote">
              <blockquote><p>{s.quote}</p></blockquote>
              <figcaption className="so-sign">
                <p className="so-who"><b>{s.by}</b><span>{s.role}</span></p>
                <p className="so-doc">{s.doc}</p>
              </figcaption>
            </figure>
            <div className="so-cert">
              <div className="cert-wrap" data-perch="signoff-cert" data-perch-kind="edge" data-gesture="head-nod">
                <a className="cert" href={links.certificate} target="_blank" rel="noopener">
                  <span className="frame-img" data-reveal="wipe">
                    <img
                      src={s.cert.src}
                      srcSet={s.cert.srcSet}
                      sizes="(max-width: 899px) min(420px, 100vw - 40px), 360px"
                      width={s.cert.width}
                      height={s.cert.height}
                      alt={s.cert.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="visually-hidden"> (PDF, opens in a new tab)</span>
                  <Crops />
                </a>
              </div>
              <p className="so-links">
                <a className="ul-link" href={links.certificate} target="_blank" rel="noopener">
                  {s.link}<span className="visually-hidden"> (opens in a new tab)</span><ExtArrow />
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
