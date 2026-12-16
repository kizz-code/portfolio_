// A small standalone view of mini Kizz for the "How I made him" case study. Loaded with a dynamic
// import() when that case opens; destroy() when it closes.
//
//   const viewer = await mountViewer(canvas, { modelUrl, mouthPath })
//   viewer.turnAround()   // one slow full turn with a grin; false while busy
//   viewer.destroy()
//
// The canvas needs a CSS size (for example width: 100%; height: 320px): the drawing buffer
// follows its CSS box. Optional `signal` (AbortSignal) cancels a mount that is still loading.
// Optional `onLost` is called if the GPU drops the context later (a driver reset): the viewer
// has destroyed itself by then, so the page should show its still image instead.
import * as THREE from 'three';
import { createRenderer, createStage, loadKizz, makeKizz, disposeObject, TILT } from './figure.js';

const MAX_DPR = 1.75;
const SPIN_TIME = 1.6;
const FRAME_30 = 1000 / 30 - 4;   // ms: idle frames are capped at about 30 fps

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const abortError = () => new DOMException('The viewer was closed before it loaded.', 'AbortError');

// The frame he needs for a whole turn, in the stage root's space. The turn spins him about a
// vertical axis inside the tilted stage, so a point at height y and distance d from that axis
// reaches y·cos(TILT) ± d·sin(TILT) on screen at some heading, and ±d sideways. Measuring that
// once, from his posed vertices, keeps his hair inside the box while he turns round.
function turnBox(model, turn, scene) {
  // Skinned meshes refresh their bind matrices only in updateMatrixWorld(). Without this the
  // pose is read with the stage tilt applied twice, and the frame comes out too short for him.
  scene.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(turn.matrixWorld).invert();
  const v = new THREE.Vector3(), c = Math.cos(TILT), s = Math.sin(TILT);
  let top = -Infinity, bottom = Infinity, r = 0;
  model.traverse((o) => {
    const pos = o.isMesh && o.geometry.attributes.position;
    if (!pos) return;
    const step = pos.count > 9000 ? 3 : 1;   // every few vertices is plenty for framing
    for (let i = 0; i < pos.count; i += step) {
      o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      const d = Math.hypot(v.x, v.z);
      if (v.y * c + d * s > top) top = v.y * c + d * s;
      if (v.y * c - d * s < bottom) bottom = v.y * c - d * s;
      if (d > r) r = d;
    }
  });
  return new THREE.Box3(new THREE.Vector3(-r, bottom, -r), new THREE.Vector3(r, top, r));
}

export async function mountViewer(canvas, { modelUrl, mouthPath, signal, onLost: lost } = {}) {
  if (signal?.aborted) throw abortError();
  const html = document.documentElement;
  const renderer = createRenderer(canvas, MAX_DPR);
  const stage = createStage(renderer);
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000);
  stage.setTheme(html.dataset.theme === 'dark');
  stage.root.visible = false;

  let kizz = null, box = null, destroyed = false, visible = false;
  let w = 0, h = 0, raf = 0, last = 0, lastRender = 0, spinT = -1;

  // Fit him to the canvas: centred, feet near the bottom with room for the contact shadow.
  function fit() {
    if (!box || !w || !h) return;
    const bw = box.max.x - box.min.x || 1, bh = box.max.y - box.min.y || 1;
    const k = Math.min((w * 0.78) / bw, (h * 0.8) / bh);
    stage.root.scale.setScalar(k);
    stage.root.position.set(w / 2 - ((box.min.x + box.max.x) / 2) * k, -h * 0.9 - box.min.y * k, 0);
  }

  function render(now = performance.now()) {
    if (!kizz || !w || !h) return;
    renderer.render(stage.scene, camera);
    lastRender = now;
  }

  function setSize(cw, ch) {
    if (cw < 1 || ch < 1 || (Math.abs(cw - w) < 0.5 && Math.abs(ch - h) < 0.5)) return;
    w = cw; h = ch;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(w, h, false);
    camera.left = 0; camera.right = w; camera.top = 0; camera.bottom = -h;
    camera.updateProjectionMatrix();
    fit();
    render();                              // never show a stretched frame after a resize
  }

  // Renders only while the canvas is on screen and the tab is visible; idles at ~30 fps.
  function frame(now) {
    raf = 0;
    if (destroyed || !kizz || !visible || document.hidden) return;
    const active = spinT >= 0 || kizz.busy;
    if (!active && now - lastRender < FRAME_30) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    let spin = 0;
    if (spinT >= 0) {
      spinT += dt;
      const t = Math.min(1, spinT / SPIN_TIME);
      spin = Math.PI * 2 * easeInOut(t);
      if (t >= 1) { spinT = -1; spin = 0; }
    }
    stage.turn.rotation.y = spin;          // facing front, plus the turn
    kizz.update(dt, 0);
    render(now);
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (destroyed || raf || !kizz || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver((entries) => {
    const r = entries[entries.length - 1].contentRect;
    setSize(r.width, r.height);
  });
  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    wake();
  });
  const mo = new MutationObserver(() => {
    stage.setTheme(html.dataset.theme === 'dark');
    render();
  });
  // A lost context cannot draw again: free everything and tell the page, so it can fall back.
  const onLost = () => {
    if (destroyed) return;
    destroy();
    lost?.();
  };
  const onAbort = () => destroy();

  ro.observe(canvas);
  io.observe(canvas);
  mo.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', onLost);
  signal?.addEventListener('abort', onAbort, { once: true });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    document.removeEventListener('visibilitychange', wake);
    canvas.removeEventListener('webglcontextlost', onLost);
    signal?.removeEventListener('abort', onAbort);
    kizz?.dispose();
    kizz = null;
    stage.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  function turnAround() {
    if (destroyed || !kizz || spinT >= 0 || kizz.busy) return false;
    spinT = 0;
    kizz.setMouth('grin', SPIN_TIME + 0.2);
    wake();
    return true;
  }

  try {
    // Not aborted on close: the download may be shared with the page walker's (three.js reuses
    // one request per URL). A late arrival is freed here instead.
    const { gltf, mouths } = await loadKizz({ modelUrl, mouthPath, renderer });
    if (destroyed) {
      disposeObject(gltf.scene);
      for (const t of Object.values(mouths)) t?.dispose();
      throw abortError();
    }
    kizz = makeKizz(gltf, { mouths, envMap: stage.envMap });
    stage.turn.add(kizz.object);
    kizz.update(0, 0);                     // apply the idle pose before measuring it
    box = turnBox(kizz.object, stage.turn, stage.scene);
    renderer.compile(stage.scene, camera);
    stage.root.visible = true;
    fit();
    render();
    wake();
  } catch (err) {
    destroy();
    throw err;
  }

  return { turnAround, destroy };
}
