import { nav } from './data.js'
import { useActiveSection, useReveal, useScrolled } from './hooks.js'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Featured from './components/Featured.jsx'
import Experience from './components/Experience.jsx'
import Projects from './components/Projects.jsx'
import Engineering from './components/Engineering.jsx'
import Achievements from './components/Achievements.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import CaseStudies from './components/CaseStudies.jsx'
import Marquee from './components/Marquee.jsx'
import { useSpotlight } from './components/motion.jsx'
import { ArrowUp } from './components/icons.jsx'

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
        <Featured />
        <Experience />
        <Projects />
        <Engineering />
        <Achievements />
        <About />
        <Contact />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© 2026 Kshitiz Kumar</span>
          <a className="link ext" href="#case/site">How this site is built</a>
          <a className="link ext" href="#top">Back to top <ArrowUp size={14} /></a>
        </div>
      </footer>

      <CaseStudies />
    </>
  )
}
