import { useEffect } from 'react'
import { nav } from './data.js'
import { useActiveSection, useFocusInView, useReveal } from './hooks.js'
import Nav from './components/Nav.jsx'
import GuideLine from './components/GuideLine.jsx'
import Hero from './components/Hero.jsx'
import SignOff from './components/SignOff.jsx'
import Work from './components/Work.jsx'
import AlsoBuilt from './components/AlsoBuilt.jsx'
import AIBuild from './components/AIBuild.jsx'
import Path from './components/Path.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import CaseStudies from './components/CaseStudies.jsx'

// ['work', 'ai', 'path', 'contact']: built once, so the active-section effect is not re-created
// on every render.
const sectionIds = nav.map((n) => n.id)

export default function App() {
  useReveal()
  useFocusInView()
  const active = useActiveSection(sectionIds)
  // Tells index.html's safety timer the app has started, so the reveal pre-states can stay.
  useEffect(() => { window.__sheetReady = true }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="sheet-bg" aria-hidden="true" />
      <Nav active={active} />
      {/* .journey is the guide line's box: the line runs through every .j-dot inside it, from
          the hero stand to the last dot in the footer. */}
      <div className="journey">
        <GuideLine />
        <main id="main">
          <Hero />
          <SignOff />
          <Work />
          <AlsoBuilt />
          <AIBuild />
          <Path />
          <Contact />
          {/* Dialogs with JavaScript. Without it they are plain sections at the end of the
              main content, before the footer, where a reader expects the end of the page. */}
          <CaseStudies />
        </main>
        <Footer />
      </div>
    </>
  )
}
