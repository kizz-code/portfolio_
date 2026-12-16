// One head for every numbered section: a ruled line with column ticks, the big index, the
// label, the title and an optional intro.
//
// Guide line: every section start gets a real dot in the left margin, level with the index.
// approach: a ghost 32px above the rule first, so a line crossing over from the right margin
// makes its turn in the open gap above the section, not through its text.
export default function SecHead({ head, titleId, approach = false }) {
  return (
    <header className="sec-head">
      {approach && <span className="j-dot ghost jd jd-l sec-approach" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />}
      <div className="sec-rule" data-reveal="draw" aria-hidden="true" />
      <div className="g12 sec-row">
        <p className="sec-idx" aria-hidden="true">
          {head.index}
          <span className="j-dot jd jd-l jd-mid" data-scale="0.6" data-gesture="none" data-mouth="smile" />
        </p>
        <div className="sec-text">
          <p className="label">{head.label}</p>
          <h2 id={titleId}>{head.title}</h2>
          {head.intro && <p className="sec-intro">{head.intro}</p>}
        </div>
      </div>
    </header>
  )
}
