export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <div className="section-top" data-reveal>
          <div className="section-head"><span className="idx">06</span><span className="label">About</span></div>
          <h2 id="about-title" className="visually-hidden">About me</h2>
        </div>
        <div className="about-grid">
          <div>
            <p className="about-lead" data-reveal>
              I like problems where the interface has to be simple and the engineering underneath <em>isn't</em>.
            </p>
            <div className="about-body">
              <p>
                A fund page that never goes blank when a data provider times out. A freeze notice where every rupee
                traces back to a transaction ID. Most of what I've built lives in that gap between what someone sees and
                what has to be true underneath it.
              </p>
              <p>
                That's why I work across layers: the React component, the API contract behind it, the query behind
                that. Away from product work I write networking tools in C++ from raw sockets, mostly to understand
                what the abstractions are hiding.
              </p>
            </div>
          </div>
          <dl className="about-facts" data-reveal style={{ '--i': 1 }}>
            <div><dt className="label">Studying</dt><dd>B.Tech Computer Science and Engineering, IET DAVV, Indore. Sept 2023 to May 2027.</dd></div>
            <div><dt className="label">Working on</dt><dd>Analytics features at Equinext. Next: Software Engineering Intern at EPAM.</dd></div>
            <div><dt className="label">Looking for</dt><dd>Software engineering roles: frontend, full-stack or backend. Open to relocating or working remotely.</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
