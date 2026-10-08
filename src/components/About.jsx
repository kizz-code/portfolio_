export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="section-head" data-reveal>
          <span className="idx">01</span>
          <h2 id="about-title" className="label">Who I am</h2>
        </div>
        <div>
          <p className="about-statement" data-reveal>
            I like problems where the data is large, messy or high-stakes, and the interface still has to be simple
            enough for someone to <em>act on</em>.
          </p>
          <div className="about-body muted" data-reveal style={{ '--i': 1 }}>
            <p>
              This year that meant shipping fund research and goal-planning screens for a wealth-management product at
              Equinext, and building the engine and interface of a fraud-tracing tool for a police cyber-cell problem
              statement, which took first place at Void Hacks 8.0.
            </p>
            <p>
              Away from product work I write networking tools in C++ from raw sockets, and I practise data structures
              and algorithms on LeetCode. Next, I join EPAM as a Software Engineering Intern.
            </p>
          </div>
          <dl className="facts" data-reveal style={{ '--i': 2 }}>
            <div><dt className="label">Studying</dt><dd>B.Tech Computer Science, IET DAVV, Indore</dd></div>
            <div><dt className="label">Graduating</dt><dd>2027</dd></div>
            <div><dt className="label">Focus</dt><dd>Full-stack products, data engines, systems</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
