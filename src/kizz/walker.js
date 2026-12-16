// Mini Kizz, the page's pet.
//
// The only 3D thing on the page: a small transparent three.js canvas fixed over the page and moved
// with him, with an orthographic camera in screen px. Loaded with a dynamic import() after first
// paint, desktop only (see GuideLine.jsx). The guide line draws itself with the scroll (line.js);
// he does not walk it.
//
// He lives on the page's big pieces, the elements marked data-perch="<id>":
//   data-perch-kind="stand"  he stands on it (the hero plinth, the AI turntable), at data-scale;
//   data-perch-kind="edge"   he stands on its top edge, smaller, behind it (clipped at the edge),
//                            at a point along it that covers no text;
//   data-perch-grow          its visible top is its clip-path inset (a photo that grows open).
// When the reader settles on another piece (WAIT ms with no scrolling) he vanishes in a poof and
// rises up from behind the new one, landing in a little dust. Each stop has its own moment (SHOW).
// Clicking the piece he stands on makes him hop. The frame loop sleeps whenever nothing moves.
import * as THREE from 'three';
import { createRenderer, createStage, loadKizz, makeKizz, disposeObject, standHeight } from './figure.js';
import { loadFx, playFx } from './fx.js';
import '../styles/kizz-fx.css';

const WAIT = 260;          // ms of no scrolling before he moves to what you are reading
const READ = 0.45;         // the reading line, as a share of the window height
const EDGE_SCALE = 0.62;   // his height on an edge, as a share of H
const NAV_GAP = 4;         // px between the nav and his head when choosing a spot
const SETTLE = 0.35;       // s standing still before a stop's moment
const SPIN_TIME = 1.6;     // s for one full turn
const HOP = 0.42;          // s: the little hop when you click what he stands on
const IDLE_MS = 1000 / 15; // ms between frames while he only idles: 15 fps at most
const MAX_DPR = 1.75;

// Moving (Emil Kowalski's rules: leaving is quick, arriving a little slower, never from zero).
const OUT = 0.14;          // s: he shrinks to 0.9 and fades as the puff covers him
const GONE = 0.42;         // s: from the poof until he starts rising at the new spot
const IN = 0.36;           // s: rising from behind the edge, with a slight overshoot
const DUST_AT = 0.12;      // s into the rise: the dust kick at his feet
const EASE_OUT = (t) => 1 - Math.pow(1 - t, 3);

// The effects (fx.js): box size in his heights, length in seconds. The cloud is 1.1x his width
// (he is about 0.535 of his height wide; the cloud art fills 0.8 of its box), at 0.85 opacity.
const FX = {
  ring: { size: 1.42, secs: 0.42, soft: true },
  cloud: { size: 0.535 * 1.1 / 0.8, secs: 0.42, soft: true, opacity: 0.85 },
  spark: { size: 1.83, secs: 0.65 },
  dust: { size: 1.5, secs: 0.7 },
};

// Each stop's moment, once per page load: clips in order ('spin' is a full turn), the mouth, and
// a sparkle for the big ones. watch: he turns to watch the field you type in.
const SHOW = {
  'hero-stand': { clips: ['greeting'], mouth: 'grin', spark: true },
  'signoff-cert': { clips: ['head-nod'], mouth: 'smile' },
  'eq-photo': { clips: [] },
  'eq-strip': { clips: [] },
  'ab-shot': { clips: [] },
  'also-parts': { clips: [] },
  'ai-stage': { clips: ['spin', 'victory'], mouth: 'grin', spark: true },
  'path-epam': { clips: ['salute'], mouth: 'smile' },
  'contact-form': { clips: ['greeting'], mouth: 'grin', watch: true },
};

// The canvas is a box around him, not the whole viewport: sized for his largest height on the
// page (these are multiples of it) and moved with a transform.
const BOX_W = 2;           // wide enough for a wave and the dark-mode glow under him
const BOX_UP = 1.4;        // above his feet: head, hair, a raised hand and a hop
const BOX_DOWN = 0.35;     // below his feet: toes and the shadow

// The posters were rendered from this same scene (see kizz.css). When the page opens on a stand
// with a poster, he first stands as the poster does, so the swap from the still to the live
// figure does not jump; after FACE_HOLD he turns to face us. Yaw in radians, by poster file.
const POSTER_YAW = { 'poster-front.webp': 0, 'poster-34.webp': -0.6 };
const FACE_HOLD = 0.6;

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Stops whose moment has played. Module scope, so it is once per page load even if the walker is
// torn down and started again (a resize across the desktop breakpoint, a lost GPU context).
const played = new Set();

// onLost: called after the walker has torn itself down because the GPU context was lost.
export function initWalker({ modelUrl, mouthPath, fxPath = '/kizz/fx/', onLost }) {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the 3D layer ----------
  const canvas = document.createElement('canvas');
  canvas.className = 'kizz-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = createRenderer(canvas, MAX_DPR);   // throws without WebGL 2; nothing is in the DOM yet
  const stage = createStage(renderer);
  const { scene, root, turn } = stage;
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -4000, 4000);
  root.visible = false;

  // His hit area: the only clickable part of him, and only while he stands still.
  const hit = document.createElement('button');
  hit.type = 'button';
  hit.className = 'kizz-hit';
  hit.tabIndex = -1;
  hit.setAttribute('aria-hidden', 'true');
  hit.hidden = true;

  // Reads his base height from the --kizz-h token, so he and the posters are always one size.
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:var(--kizz-h);visibility:hidden;pointer-events:none';
  document.body.append(canvas, hit, probe);
  loadFx(fxPath);

  // ---------- state ----------
  let kizz = null, placed = false, live = false, destroyed = false;
  let perch = null, nextPerch = null, phase = 'none', phaseT = 0, dusted = false;
  let yaw = 0, spinT = -1, spin = 0, hopT = -1, faceHold = 0, stopT = 0, queue = [];
  let lookAt = null;         // the field he watches on the contact form
  let H = 120, navH = 64, vw = 1, vh = 1, Hs = 60;
  let unit = 1;              // model scale per px of visible height (see standHeight)
  let boxH = 0, boxDpr = 0, cw = 1, ch = 1, boxX = NaN, boxY = NaN;
  let onScreen = false, still = false, footX = 0, footY = 0, clipTop = 0, clipBottom = 0;
  let raf = 0, timer = 0, last = 0, throttled = false, paused = false;
  let lastY = scrollY, movedAt = performance.now();
  let dark = html.dataset.theme === 'dark';
  let hitBox = '', faded = false;
  let dprQuery = null;
  stage.setTheme(dark);

  function resize() {
    vw = html.clientWidth;                 // the viewport without scrollbars
    vh = html.clientHeight;
    const h = probe.getBoundingClientRect().height;
    H = h > 0 ? h : Math.min(150, Math.max(96, innerHeight * 0.15));   // the token, or its old value
    navH = parseFloat(getComputedStyle(html).getPropertyValue('--nav-h')) || 64;
    sizeBox();
  }

  // The canvas box: his largest height on the page, so it never needs a new size while he moves.
  function sizeBox() {
    let most = EDGE_SCALE;
    for (const p of perches()) most = Math.max(most, p.scale);
    const hb = Math.ceil(H * most);
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (hb === boxH && dpr === boxDpr) return;
    boxH = hb; boxDpr = dpr;
    cw = Math.ceil(BOX_W * hb);
    ch = Math.ceil((BOX_UP + BOX_DOWN) * hb);
    renderer.setPixelRatio(dpr);
    renderer.setSize(cw, ch);              // also sets the canvas's CSS size
    camera.left = 0; camera.right = cw; camera.top = 0; camera.bottom = -ch;
    camera.updateProjectionMatrix();
    boxX = boxY = NaN;                     // place the box again on the next frame
  }

  // ---------- Kizz ----------
  // The download is never aborted: three.js shares one request per URL between loaders, so
  // aborting here could also fail the case-study viewer's copy. What arrives late is freed.
  loadKizz({ modelUrl, mouthPath, renderer }).then(({ gltf, mouths }) => {
    if (destroyed) {
      disposeObject(gltf.scene);
      for (const t of Object.values(mouths)) t?.dispose();
      return;
    }
    kizz = makeKizz(gltf, { mouths, envMap: stage.envMap, reduce });
    turn.add(kizz.object);
    unit = 1 / standHeight(kizz, stage);   // so Hs px is his height on screen, head to feet
    renderer.compile(scene, camera);       // compile shaders now, not on his first visible frame
    wake();
  }).catch((err) => {
    if (destroyed) return;
    console.warn('Mini Kizz could not load; the still images stay.', err);
    destroy();
  });

  // ---------- where he can be ----------
  function perches() {
    const out = [];
    for (const el of document.querySelectorAll('[data-perch]')) {
      if (!el.getClientRects().length) continue;
      const stand = el.dataset.perchKind === 'stand';
      const id = el.dataset.perch;
      const dot = stand ? el.querySelector('.jd-stand') : null;   // a stand: his feet go on its dot
      out.push({
        el, id, dot, kind: stand ? 'stand' : 'edge', grow: el.hasAttribute('data-perch-grow'),
        scale: parseFloat(el.dataset.scale || dot?.dataset.scale) || (stand ? 1 : EDGE_SCALE),
        watch: el.dataset.perchWatch || '', react: el.dataset.perchReact || '',
        show: SHOW[id] || { clips: el.dataset.gesture && el.dataset.gesture !== 'none' ? [el.dataset.gesture] : [] },
        fx: 0.88,
      });
    }
    return out;
  }

  // The part of a perch you can see, as a viewport rect: a growing photo writes how far its clip
  // is inset (data-perch-top, data-perch-inset, px) as it grows (Work.jsx).
  function shown(p) {
    const r = p.el.getBoundingClientRect();
    if (!p.grow) return r;
    const t = parseFloat(p.el.dataset.perchTop) || 0, l = parseFloat(p.el.dataset.perchInset) || 0;
    return { left: r.left + l, right: r.right - l, top: r.top + t, bottom: r.bottom - t, width: r.width - 2 * l, height: r.height - 2 * t };
  }

  // His feet, in viewport px. A stand: its dot (or the middle of its top). An edge: its top edge,
  // at fx along it.
  function spotOf(p) {
    if (p.kind === 'stand') {
      const r = (p.dot || p.el).getBoundingClientRect();
      return p.dot ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: r.left + r.width / 2, y: r.top };
    }
    const r = shown(p);
    return { x: r.left + r.width * p.fx, y: r.top };
  }

  // Text, pictures and controls on screen, as viewport rects, so he never stands in front of them.
  function obstacles() {
    const out = [];
    const main = document.querySelector('main') || document.body;
    const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const pr = n.parentElement?.getBoundingClientRect();
      if (!pr || pr.width <= 1 || pr.bottom < 0 || pr.top > innerHeight) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) out.push(r);
    }
    main.querySelectorAll('img, svg, button, a, input, textarea, select').forEach((el) => {
      if (el.closest('.journey-line, .kizz-poster, .j-dot')) return;
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.bottom > 0 && r.top < innerHeight) out.push(r);
    });
    return out;
  }

  // Where along an edge he can stand without covering anything (right end first).
  function chooseFx(p) {
    const r = shown(p), h = H * p.scale, rects = obstacles();
    for (const fx of [0.88, 0.94, 0.8, 0.7, 0.5, 0.3, 0.12, 0.06]) {
      const x = r.left + r.width * fx;
      const box = { l: x - h * 0.34, r: x + h * 0.34, t: r.top - h * 1.02, b: r.top - 2 };
      if (!rects.some((q) => q.left < box.r && q.right > box.l && q.top < box.b && q.bottom > box.t)) return fx;
    }
    return 0.88;
  }

  // Can he stand there now: on screen, head below the nav?
  function roomAt(p) {
    const q = spotOf(p), h = H * p.scale;
    return q.y - h * 1.05 >= navH + NAV_GAP && q.y <= innerHeight - 30;
  }

  // The perch for what the reader is looking at: the piece the reading line runs through, or the
  // nearest one, as long as his spot on it is on screen and clear of the nav.
  function pickPerch() {
    const read = innerHeight * READ;
    let best = null, bs = Infinity;
    for (const p of perches()) {
      if (!roomAt(p)) continue;
      const r = shown(p), q = spotOf(p), h = H * p.scale;
      const top = p.kind === 'stand' ? q.y - h : r.top, bottom = p.kind === 'stand' ? q.y + 40 : r.bottom;
      const d = read < top ? top - read : read > bottom ? read - bottom : 0;
      const sc = d + Math.abs(q.y - read) * 0.2;
      if (sc < bs) { bs = sc; best = p; }
    }
    return best;
  }

  function seen(p) {
    if (!p) return false;
    const q = spotOf(p), h = H * p.scale;
    return q.y > navH && q.y - h < innerHeight && q.x > -h && q.x < vw + h;
  }

  function fx(kind, x, y) {
    const f = FX[kind];
    playFx(kind, x, y, f.size * Hs, f.secs, f);
  }

  // ---------- one frame ----------
  // Returns true when nothing is changing (he stands, no move, gesture, spin or hop).
  // dt: capped for the figure's own animation; pdt: the real time, so a slow frame never stretches
  // a move (a poof that lags behind its effect).
  function step(dt, now, pdt = dt) {
    if (Math.abs(scrollY - lastY) > 0.5) { lastY = scrollY; movedAt = now; }
    const quiet = now - movedAt;
    if (!kizz) return true;

    if (!placed) {
      placed = true;
      perch = pickPerch();
      if (perch) {
        if (perch.kind === 'edge') perch.fx = chooseFx(perch);
        const poster = perch.el.querySelector('.kizz-poster') || perch.el.parentElement?.querySelector('.kizz-poster');
        if (perch.kind === 'stand' && poster) {
          // He takes the poster's place, standing as it stands, and comes alive in a sparkle.
          phase = 'here';
          yaw = POSTER_YAW[poster.getAttribute('src')?.split('/').pop()] || 0;
          faceHold = FACE_HOLD;
        } else { phase = 'in'; phaseT = 0; dusted = false; }
      }
    }

    // Moving on: once the page has been still a moment, go where the reader is.
    if ((phase === 'here' || phase === 'none') && quiet > WAIT) {
      const want = pickPerch();
      if (want && (!perch || want.el !== perch.el)) {
        kizz.stopGesture();
        if (spinT >= 0) { spinT = -1; spin = 0; }
        hopT = -1; queue = []; stopT = 0; lookAt = null;
        if (want.kind === 'edge') want.fx = chooseFx(want);
        if (phase === 'here' && seen(perch)) {
          nextPerch = want; phase = 'out'; phaseT = 0;
          const q = spotOf(perch), h = H * perch.scale;
          fx('ring', q.x, q.y - h * 0.5);
          fx('cloud', q.x, q.y - h * 0.48);
          fx('spark', q.x, q.y - h * 0.5);
        } else { perch = want; phase = 'in'; phaseT = 0; dusted = false; }
      }
    }

    let sink = 0, k = 1, alpha = 1;      // sink: 0 standing, 1 out of sight below his spot
    if (phase === 'out') {
      phaseT += pdt;
      const e = EASE_OUT(Math.min(1, phaseT / OUT));
      k = 1 - 0.1 * e; alpha = 1 - e;
      if (phaseT >= GONE) { perch = nextPerch; nextPerch = null; phase = 'in'; phaseT = 0; dusted = false; alpha = 0; }
    } else if (phase === 'in') {
      phaseT += pdt;
      const t = Math.min(1, phaseT / IN), c = 1.5, u = t - 1;
      sink = 1 - (1 + (c + 1) * u * u * u + c * u * u);     // rises, overshoots a touch, settles
      if (!dusted && phaseT >= DUST_AT && perch) {
        dusted = true;
        const q = spotOf(perch);
        fx('dust', q.x, q.y - H * perch.scale * 0.15);
      }
      if (t >= 1) { sink = 0; phase = 'here'; }
    }

    if (!perch || phase === 'none') { root.visible = false; onScreen = false; placeHit(0, 0, false); return quiet > 500; }
    root.visible = alpha > 0.01;
    if (faded !== (alpha < 1)) { faded = alpha < 1; canvas.style.transition = 'none'; }
    canvas.style.opacity = alpha < 1 ? alpha.toFixed(3) : '';

    const pt = spotOf(perch);
    Hs = H * perch.scale;
    let hop = 0;
    if (hopT >= 0) {
      hopT += dt;
      const t = Math.min(1, hopT / HOP);
      hop = Math.sin(Math.PI * t) * 0.3;
      if (t >= 1) hopT = -1;
    }
    const x = pt.x, y = pt.y + sink * Hs * 1.15 - hop * Hs;

    // The moment for this stop, once, after he has stood a beat with the page still.
    const here = phase === 'here';
    const busy = kizz.busy || spinT >= 0;
    const show = perch.show;
    if (here && !played.has(perch.id) && quiet > 400 && !busy && !reduce && faceHold <= 0) {
      stopT += dt;
      if (stopT >= SETTLE) {
        played.add(perch.id); stopT = 0;
        queue = [...(show.clips || [])];
        if (show.spark) fx('spark', x, pt.y - Hs * 0.55);
      }
    } else if (!here) stopT = 0;
    if (queue.length && !kizz.busy && spinT < 0 && here) {
      const clip = queue.shift();
      if (clip === 'spin') startSpin(show.mouth || 'grin');
      else kizz.playGesture(clip, show.mouth || 'smile');
    }

    // Yaw: the poster's at first, then facing us, or watching the field you type in.
    let wantYaw = 0;
    if (faceHold > 0) { faceHold -= dt; wantYaw = yaw; }
    else if (lookAt && perch.watch && here) {
      const r = lookAt.getBoundingClientRect();
      wantYaw = clamp((r.left + r.width / 2 - x) / (Hs * 2.5), -1, 1) * 0.85;
    }
    yaw += angleDiff(wantYaw, yaw) * damp(6, dt);
    if (Math.abs(angleDiff(wantYaw, yaw)) < 0.002) yaw = wantYaw;
    if (spinT >= 0) {
      spinT += dt;
      const t = Math.min(1, spinT / SPIN_TIME);
      spin = TAU * easeInOut(t);
      if (t >= 1) { spinT = -1; spin = 0; }
    }

    kizz.update(dt, 0);

    // Place him: the box sits at his spot (whole device px, so the image never resamples), and he
    // stands in it with his feet BOX_UP box heights below its top. Camera y points up.
    footX = x; footY = pt.y;
    const bx = Math.round((x - cw / 2) * boxDpr) / boxDpr;
    const by = Math.round((pt.y - BOX_UP * boxH) * boxDpr) / boxDpr;
    if (bx !== boxX || by !== boxY) {
      boxX = bx; boxY = by;
      canvas.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
    }
    root.position.set(x - bx, by - y, 0);
    root.scale.setScalar(Hs * unit * k);
    turn.rotation.y = yaw + spin;
    // What of him is drawn, in box px from the top: never above the nav; on an edge, nothing below
    // it (he is behind the card); on a stand, nothing below it while he rises.
    clipTop = clamp(navH - by, 0, ch);
    clipBottom = perch.kind === 'edge' || phase !== 'here' ? clamp(pt.y + (perch.kind === 'edge' ? 0 : Hs * 0.1) - by, 0, ch) : ch;
    onScreen = x + Hs > 0 && x - Hs < vw && pt.y + Hs * 0.3 > 0 && pt.y - Hs * 1.4 < vh;
    still = here && quiet > 300 && hopT < 0 && spinT < 0;
    placeHit(x, pt.y, still && onScreen && !kizz.busy && pt.y - Hs > navH);

    return here && quiet > 500 && kizz.calm && !queue.length && spinT < 0 && hopT < 0 && faceHold <= 0 && Math.abs(angleDiff(wantYaw, yaw)) < 0.002;
  }

  function placeHit(x, y, show) {
    if (show) {
      const box = `${Math.round(Hs * 0.62)}x${Math.round(Hs * 1.04)}@${Math.round(x)},${Math.round(y)}`;
      if (box !== hitBox) {
        hitBox = box;
        hit.style.width = `${Hs * 0.62}px`;
        hit.style.height = `${Hs * 1.04}px`;
        hit.style.transform = `translate(${x - Hs * 0.31}px, ${y - Hs}px)`;
      }
    }
    if (hit.hidden === show) hit.hidden = !show;   // out of the way of the page while he moves
  }

  function startSpin(mouth = 'grin') {
    spinT = 0;
    spin = 0;
    kizz.setMouth(mouth, SPIN_TIME + 0.2);
  }

  // ---------- the frame loop ----------
  // Every display frame while anything moves. While he only idles on screen, a timer asks for a
  // frame about 15 times a second. Asleep while he idles off screen (until a scroll, resize,
  // pointer press or theme change); stopped while the tab is hidden or a case study is open.
  function frame(now) {
    raf = 0;
    if (destroyed || paused) return;
    const raw = Math.max(0, (now - last) / 1000);
    const dt = Math.min(throttled ? 0.1 : 0.05, raw);
    last = now;
    const quiet = step(dt, now, Math.min(0.25, raw));
    if (kizz && placed) {
      const h = clipBottom - clipTop;
      if (h < ch || clipTop > 0) {
        renderer.setScissorTest(false);
        renderer.clear();
        if (h > 0) {
          renderer.setScissorTest(true);
          renderer.setScissor(0, ch - clipBottom, cw, h);   // three.js: px from the bottom
          renderer.autoClear = false;
          renderer.render(scene, camera);
          renderer.autoClear = true;
          renderer.setScissorTest(false);
        }
      } else renderer.render(scene, camera);
      if (!live) { live = true; html.classList.add('kizz-live'); }   // first frame with him in place
    }
    if (!quiet) { throttled = false; raf = requestAnimationFrame(frame); }
    else if (kizz && onScreen) { throttled = true; timer = setTimeout(idleFrame, IDLE_MS); }
    else throttled = false;
  }

  function idleFrame() {
    timer = 0;
    if (!destroyed && !paused && !raf) raf = requestAnimationFrame(frame);
  }

  function wake() {
    const idling = !!timer;
    if (timer) { clearTimeout(timer); timer = 0; }
    throttled = false;
    if (destroyed || paused || raf) return;
    if (!idling) last = performance.now();   // from idle, the time since the last frame still counts
    raf = requestAnimationFrame(frame);
  }

  function sleep() {
    if (raf) cancelAnimationFrame(raf);
    if (timer) clearTimeout(timer);
    raf = 0; timer = 0;
  }

  function syncPaused() {
    const p = document.hidden || html.classList.contains('case-open');
    if (p === paused) return;
    paused = p;
    if (paused) sleep();
    else wake();
  }

  function setTheme(d) {
    dark = !!d;
    stage.setTheme(dark);
    wake();
  }

  // ---------- events ----------
  const onScroll = () => { movedAt = performance.now(); wake(); };
  const onResize = () => { resize(); wake(); };
  const onHit = () => {
    if (!kizz || !still || kizz.busy || spinT >= 0) return;
    if (kizz.playGesture('greeting', 'grin')) wake();
  };
  // Clicking the thing he stands on (a photo, the outage switch) makes him hop.
  const onPagePress = (e) => {
    if (!kizz || !perch || phase !== 'here' || kizz.busy || spinT >= 0) return;
    if (!(e.target instanceof Node) || !perch.el.contains(e.target)) return;
    hopT = 0;
    kizz.setMouth('ooh', 0.9);
    wake();
  };
  // On the contact form he watches the field you are in.
  const onFocus = (e) => {
    if (!perch?.watch || !(e.target instanceof Element) || !perch.el.contains(e.target)) return;
    lookAt = e.type === 'focusin' && e.target.matches(perch.watch) ? e.target : null;
    wake();
  };
  // The outage switch on the Equinext panel (Strip.jsx) also works from the keyboard: he hops
  // whenever it flips while he stands on that panel.
  const onOutage = () => {
    if (!kizz || perch?.react !== 'outage' || phase !== 'here' || kizz.busy || spinT >= 0) return;
    hopT = 0;
    kizz.setMouth('ooh', 0.9);
    wake();
  };
  const onContextLost = () => {
    if (destroyed) return;
    console.warn('Mini Kizz lost his WebGL context; the still images are back.');
    destroy();
    onLost?.();
  };
  // Moving the window to a screen with another pixel ratio fires no resize; this does.
  const onDpr = () => { watchDpr(); onResize(); };
  function watchDpr() {
    dprQuery?.removeEventListener('change', onDpr);
    dprQuery = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    dprQuery.addEventListener('change', onDpr);
  }
  const mo = new MutationObserver(() => {
    const d = html.dataset.theme === 'dark';
    if (d !== dark) setTheme(d);
    syncPaused();
  });

  resize();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('pointerdown', wake, { passive: true });
  addEventListener('click', onPagePress, true);
  addEventListener('sheet:outage', onOutage);
  document.addEventListener('focusin', onFocus);
  document.addEventListener('focusout', onFocus);
  document.addEventListener('visibilitychange', syncPaused);
  mo.observe(html, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  canvas.addEventListener('webglcontextlost', onContextLost);
  hit.addEventListener('click', onHit);
  watchDpr();
  syncPaused();
  wake();

  // ---------- public ----------
  // Play a clip (or 'spin') while he stands still. Returns false if he can't right now.
  function gesture(name, mouth = 'grin') {
    if (!kizz || !still || reduce || kizz.busy || spinT >= 0) return false;
    if (name === 'spin') { startSpin(mouth); wake(); return true; }
    const ok = kizz.playGesture(name, mouth);
    if (ok) wake();
    return ok;
  }

  function turnAround() { return gesture('spin', 'grin'); }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    sleep();
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    removeEventListener('pointerdown', wake);
    removeEventListener('click', onPagePress, true);
    removeEventListener('sheet:outage', onOutage);
    document.removeEventListener('focusin', onFocus);
    document.removeEventListener('focusout', onFocus);
    document.removeEventListener('visibilitychange', syncPaused);
    dprQuery?.removeEventListener('change', onDpr);
    mo.disconnect();
    canvas.removeEventListener('webglcontextlost', onContextLost);
    hit.removeEventListener('click', onHit);
    kizz?.dispose();
    kizz = null;
    stage.dispose();
    // A context that is already lost has nothing left to release.
    const lost = renderer.getContext().isContextLost();
    renderer.dispose();
    if (!lost) renderer.forceContextLoss();
    canvas.remove();
    hit.remove();
    probe.remove();
    html.classList.remove('kizz-live');
    if (window.__walker === api) delete window.__walker;
  }

  const api = {
    setTheme, gesture, turnAround, destroy,
    get ready() { return !!kizz; },
    get still() { return !!kizz && still; },
    get state() {
      return {
        perch: perch?.id ?? null, phase, H, Hs, unit, x: footX, y: footY, box: [cw, ch, boxDpr],
        clip: kizz?.clip, mouth: kizz?.mouth, busy: !!kizz?.busy, spinning: spinT >= 0,
        played: [...played], still, onScreen, live, paused, running: !!raf || !!timer, throttled,
      };
    },
  };
  window.__walker = api;
  return api;
}
