import { marquee } from '../data.js'

// The page's single marquee: a running list of verified highlights.
// The second copy only exists to make the loop seamless, so it's hidden from readers.
export default function Marquee() {
  const group = (hidden) => (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {marquee.map(([strong, rest]) => (
        <span key={strong} className="marquee-item"><span><strong>{strong}</strong> {rest}</span></span>
      ))}
    </div>
  )
  return (
    <div className="marquee" role="region" aria-label="Highlights">
      <div className="marquee-track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  )
}
