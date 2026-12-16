// Small drawn marks shared by the sheet: crop marks for every image, and the hairline arrows
// links carry. All are decoration (aria-hidden); the link text says where it goes.

export function Crops() {
  return (
    <>
      <i className="crop tl" aria-hidden="true" />
      <i className="crop tr" aria-hidden="true" />
      <i className="crop bl" aria-hidden="true" />
      <i className="crop br" aria-hidden="true" />
    </>
  )
}

const svgProps = { 'aria-hidden': 'true', focusable: 'false' }

// Leaves the page (a new tab).
export const ExtArrow = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" {...svgProps}><path d="M2 9 9 2M3.5 2H9v5.5" /></svg>
)
// Stays on the page (a case study).
export const CaseArrow = () => (
  <svg width="12" height="10" viewBox="0 0 12 10" {...svgProps}><path d="M0 5h10.5M7 1.5 10.5 5 7 8.5" /></svg>
)
// Up the page.
export const UpArrow = () => (
  <svg width="9" height="11" viewBox="0 0 9 11" {...svgProps}><path d="M4.5 11V1.5M1 4.5 4.5 1 8 4.5" /></svg>
)
