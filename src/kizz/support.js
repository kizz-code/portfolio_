// Can this browser show mini Kizz live? The one test for both the walker and the case viewer.
// three.js needs WebGL 2, and a software-only context (no GPU) counts as none: he would make the
// page stutter, and the still image is better than that. Checked once per page load.
let webgl2 = null

export function hasWebGL2() {
  if (webgl2 === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      webgl2 = Boolean(gl)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      webgl2 = false
    }
  }
  return webgl2
}
