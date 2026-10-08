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
            enough for someone to <span className="hl">act on</span>.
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
          <dl className="facts">
            <div className="spot" data-reveal style={{ '--i': 0 }}><dt className="label">Studying</dt><dd><span className="big">B.Tech</span>Computer Science, IET DAVV, Indore</dd></div>
            <div className="spot" data-reveal style={{ '--i': 1 }}><dt className="label">Graduating</dt><dd><span className="big">2027</span>Open to new-grad SDE roles</dd></div>
            <div className="spot" data-reveal style={{ '--i': 2 }}><dt className="label">Focus</dt><dd><span className="big">Full-stack</span>Products, data engines, systems</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
