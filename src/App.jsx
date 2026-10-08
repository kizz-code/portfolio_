import { links, nav } from './data.js'
import { useActiveSection, useReveal, useScrolled } from './hooks.js'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import About from './components/About.jsx'
import Experience from './components/Experience.jsx'
import Award from './components/Award.jsx'
import Work from './components/Work.jsx'
import Approach from './components/Approach.jsx'
import Contact from './components/Contact.jsx'
import { ArrowUp } from './components/icons.jsx'
import { useSpotlight } from './components/motion.jsx'

const sectionIds = nav.map((n) => n.id)

export default function App() {
  useReveal()
  useSpotlight()
  const active = useActiveSection(sectionIds)
  const scrolled = useScrolled()

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="progress" aria-hidden="true" />
      <div id="scroll-sentinel" aria-hidden="true" style={{ position: 'absolute', top: 0, height: 1, width: 1 }} />
      <Nav active={active} scrolled={scrolled} />

      <main id="main">
        <div id="top">
          <Hero />
        </div>
        <Marquee />
        <About />
        <Experience />
        <Award />
        <Work />
        <Approach />
        <Contact />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© 2026 Kshitiz Kumar</span>
          <span>
            Built with React and Vite. <a className="link ext" href={links.source} target="_blank" rel="noreferrer">Source</a>
          </span>
          <a className="link ext" href="#top">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  )
}
