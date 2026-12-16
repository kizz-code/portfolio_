// The guide line: one SVG path through every .j-dot inside the box.
//
// Nothing is drawn ahead. With mini Kizz on the page the line is his trail: it appears behind
// him as he walks (trail()), and either stays ('stay') or fades a couple of seconds after he has
// passed ('fade'). Without him (reduced motion, no WebGL, phones never get here) the line is
// drawn by the scroll instead, down to the reading point. A dot shows once the line reaches it.
//
// 2D only (no three.js), so it ships with the page and works on its own. When the walker runs it
// takes over from this module's frame loop (see drive()), so the page never runs two loops.
//
// Lengths are px along the path. The path only ever moves down the page, which lets a page
// height be turned into a length with a binary search (lenAtY).

const STEP = 3;          // px between lookup-table samples
const MAGNET = 170;      // px of path: a scroll stop this close to a real dot finishes at the dot
const START_HOLD = 50;   // px of scroll the first dot keeps him for, however tall the window
const MIN_DROP = 24;     // px: each dot must sit at least this much lower than the one before
const DRAW_RATE = 4.5;   // 1/s: how quickly the drawn line catches up with the scroll (an easy pace)
const FADE_SEGS = 16;    // 'fade' trail: pieces, each a step fainter than the one before
const FADE_MS = 2600;    // 'fade' trail: how long a piece of the line stays after he passes
const SVG_NS = 'http://www.w3.org/2000/svg';

const damp = (k, dt) => 1 - Math.exp(-k * dt);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const round = (v) => Math.round(v * 100) / 100;

// trail: 'stay' | 'fade' | null, the look of the line while the walker draws it.
// hold: draw nothing on our own (mini Kizz is on his way and will draw it as his trail).
export function createLine({ box, svg, focus = 0.62, trail: look = null, hold = false }) {
  const track = svg.querySelector('.j-track');
  const path = svg.querySelector('.j-draw');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // (The option is read as 'look': trail() below is a function of the same name and would hide it.)
  const mode = look === 'fade' ? 'fade' : look === 'stay' ? 'stay' : null;
  let held = !!hold;

  // Trail state: the furthest point he has reached (dots up to it stay lit), and for 'fade' a
  // short history of where he was, so each piece of line can fade by its age.
  let reach = 0, trailing = false, segs = [], group = null;
  const hist = [];

  let dots = [], real = [], scales = [], dotLen = [], lit = [];
  let lut = [], ymax = new Float64Array(0), total = 0;
  let target = 0, drawn = 0, painted = -1, first = true;
  let driver = null, raf = 0, last = 0, timer = 0, sized = 0, destroyed = false;
  const warned = new Set();

  // ---------- geometry ----------

  // Dot centre relative to the box. Scroll reveals ([data-reveal]) slide content up a few px
  // while it fades in; the line must go where the dot will rest, not where it is mid-reveal.
  function centre(el, ox, oy) {
    const r = el.getBoundingClientRect();
    let x = r.left + r.width / 2 - ox, y = r.top + r.height / 2 - oy;
    for (let a = el.closest('[data-reveal]'); a && box.contains(a); a = a.parentElement?.closest('[data-reveal]')) {
      const t = getComputedStyle(a).transform;
      if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); x -= m.m41; y -= m.m42; }
    }
    return [x, y];
  }

  function build() {
    if (destroyed) return;
    // A dot that is not rendered (display: none) has no position; leave it out of the line.
    dots = [...box.querySelectorAll('.j-dot')].filter((d) => d.getClientRects().length > 0);
    real = dots.map((d) => !d.classList.contains('ghost'));
    scales = dots.map((d) => { const v = parseFloat(d.dataset.scale); return v > 0 ? v : 1; });
    lit = dots.map((d) => d.classList.contains('is-on'));

    const b = box.getBoundingClientRect();
    const ox = b.left + box.clientLeft, oy = b.top + box.clientTop;   // box origin, viewport px
    const px = ox + scrollX, py = oy + scrollY;                         // the same, page px
    svg.setAttribute('viewBox', `0 0 ${round(b.width)} ${round(b.height)}`);

    const pts = dots.map((d) => centre(d, ox, oy));
    if (import.meta.env.DEV) checkOrder(pts);

    // Cubic S-curves between dots: leave each dot heading down, arrive heading down. A dot marked
    // data-in="h" is arrived at horizontally instead, so the line can run in along a floor.
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dy = y1 - y0;
      segs.push(dots[i].dataset.in === 'h'
        ? [x0, y0, x0, y0 + dy * 0.55, x1 - (x1 - x0) * 0.6, y1, x1, y1]
        : [x0, y0, x0, y0 + dy / 2, x1, y1 - dy / 2, x1, y1]);
    }

    // Arc length from a fine polyline (about 1.5px pieces) of the same curves the SVG draws.
    // Computing it here, rather than with getPointAtLength, is exact at every dot (segment ends)
    // and needs no layout reads.
    const fx = [], fy = [], fs = [];
    let acc = 0;
    dotLen = pts.length ? [0] : [];
    if (pts.length) { fx.push(pts[0][0]); fy.push(pts[0][1]); fs.push(0); }
    for (const c of segs) {
      const hull = Math.hypot(c[2] - c[0], c[3] - c[1]) + Math.hypot(c[4] - c[2], c[5] - c[3]) + Math.hypot(c[6] - c[4], c[7] - c[5]);
      const n = clamp(Math.ceil(hull / 1.5), 8, 20000);
      let lx = c[0], ly = c[1];
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t;
        const a = u * u * u, bb = 3 * u * u * t, cc = 3 * u * t * t, d = t * t * t;
        const x = a * c[0] + bb * c[2] + cc * c[4] + d * c[6];
        const y = a * c[1] + bb * c[3] + cc * c[5] + d * c[7];
        acc += Math.hypot(x - lx, y - ly);
        lx = x; ly = y;
        fx.push(x); fy.push(y); fs.push(acc);
      }
      dotLen.push(acc);
    }
    total = acc;

    // Resample every STEP px (page coordinates), so pointAt is a direct index.
    lut = [];
    if (fs.length) {
      let j = 0;
      for (let k = 0; k * STEP < total; k++) {
        const s = k * STEP;
        while (fs[j + 1] < s) j++;
        const t = (s - fs[j]) / ((fs[j + 1] - fs[j]) || 1);
        lut.push([s, fx[j] + (fx[j + 1] - fx[j]) * t + px, fy[j] + (fy[j + 1] - fy[j]) * t + py]);
      }
      lut.push([total, fx[fx.length - 1] + px, fy[fy.length - 1] + py]);
    }
    // Running maximum of y: keeps the binary search valid even if a dot is ever out of order.
    ymax = new Float64Array(lut.length);
    for (let i = 0; i < lut.length; i++) ymax[i] = i ? Math.max(ymax[i - 1], lut[i][2]) : lut[i][2];

    if (segs.length) {
      let d = `M ${round(pts[0][0])} ${round(pts[0][1])}`;
      for (const c of segs) d += ` C ${round(c[2])} ${round(c[3])}, ${round(c[4])} ${round(c[5])}, ${round(c[6])} ${round(c[7])}`;
      track.setAttribute('d', d);
      path.setAttribute('d', d);
      // pathLength makes the browser measure dashes in our units, so the dash ends exactly at
      // the length we computed, whatever its own length estimate is.
      path.setAttribute('pathLength', round(total));
      path.style.strokeDasharray = `${round(total)} ${round(total)}`;
      if (mode === 'fade') makeSegs(d);
    } else {
      clearPath();
    }
    painted = -1;

    if (first) {
      // Whatever is above the viewport on load is drawn at once; only the part in view animates.
      first = false;
      goal();
      drawn = held ? 0 : reduce ? target : Math.min(target, lenAtY(scrollY));
    }
    drawn = clamp(drawn, 0, total);
    paint();
  }

  function checkOrder(pts) {
    for (let i = 1; i < pts.length; i++) {
      const dy = pts[i][1] - pts[i - 1][1];
      if (dy >= MIN_DROP) continue;
      const msg = `[guide line] dot ${i + 1} is ${Math.round(dy)}px below dot ${i} at ${innerWidth}px wide; each dot must be at least ${MIN_DROP}px lower than the one before.`;
      if (!warned.has(msg)) { warned.add(msg); console.warn(msg, dots[i]); }
    }
  }

  // The 'fade' trail: FADE_SEGS copies of the path in one group, each showing one piece of the
  // recent trail through its dash pattern, each fainter than the last.
  function makeSegs(d) {
    if (!group) {
      group = document.createElementNS(SVG_NS, 'g');
      group.setAttribute('class', 'j-trail');
      for (let i = 0; i < FADE_SEGS; i++) {
        const p = document.createElementNS(SVG_NS, 'path');
        p.style.opacity = ((1 - i / FADE_SEGS) ** 1.5).toFixed(3);
        group.appendChild(p);
        segs.push(p);
      }
      svg.appendChild(group);
    }
    for (const p of segs) {
      p.setAttribute('d', d);
      p.setAttribute('pathLength', round(total));
      p.style.strokeDasharray = `0 ${round(total * 2)}`;
    }
  }

  function clearPath() {
    group?.remove();
    group = null;
    segs = [];
    for (const p of [track, path]) p.removeAttribute('d');
    path.removeAttribute('pathLength');
    path.style.removeProperty('stroke-dasharray');
    path.style.removeProperty('stroke-dashoffset');
  }

  // ---------- queries (page px) ----------

  // Length at which the path first reaches page height y.
  function lenAtY(y) {
    const n = lut.length;
    if (n < 2 || y <= ymax[0]) return 0;
    if (y >= ymax[n - 1]) return total;
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ymax[m] < y) lo = m; else hi = m; }
    const a = ymax[lo], c = ymax[hi], t = c === a ? 0 : (y - a) / (c - a);
    return lut[lo][0] + (lut[hi][0] - lut[lo][0]) * t;
  }

  // Point and unit tangent at length s. Returns one shared object: read it, don't keep it.
  const P = { x: 0, y: 0, tx: 0, ty: 1 };
  function pointAt(s) {
    const n = lut.length;
    if (!n) return P;
    if (n === 1) { P.x = lut[0][1]; P.y = lut[0][2]; P.tx = 0; P.ty = 1; return P; }
    const i = clamp(Math.floor(s / STEP), 0, n - 2);
    const a = lut[i], c = lut[i + 1], t = clamp((s - a[0]) / ((c[0] - a[0]) || 1), 0, 1);
    P.x = a[1] + (c[1] - a[1]) * t;
    P.y = a[2] + (c[2] - a[2]) * t;
    const i0 = Math.max(0, i - 2), i1 = Math.min(n - 1, i + 3);
    const tx = lut[i1][1] - lut[i0][1], ty = lut[i1][2] - lut[i0][2], len = Math.hypot(tx, ty) || 1;
    P.tx = tx / len; P.ty = ty / len;
    return P;
  }

  // His size at length s: eases between the data-scale of the dots either side.
  function scaleAt(s) {
    if (!dotLen.length) return 1;
    if (s <= dotLen[0]) return scales[0];
    for (let i = 1; i < dotLen.length; i++) {
      if (s <= dotLen[i]) {
        const t = (s - dotLen[i - 1]) / ((dotLen[i] - dotLen[i - 1]) || 1), e = t * t * (3 - 2 * t);
        return scales[i - 1] + (scales[i] - scales[i - 1]) * e;
      }
    }
    return scales[scales.length - 1];
  }

  // Where the scroll asks for: the length at the focus height (stored as `target`), or a real
  // dot within MAGNET of it, so a scroll that stops near a dot finishes at the dot.
  // The first dot also holds the whole top of the page. In a very tall window the reading point
  // at scroll 0 is more than MAGNET below it (0.13 of the window height on the hero), and he must
  // still start there and wave; he leaves it once the page has scrolled about START_HOLD.
  function goal() {
    target = clamp(lenAtY(scrollY + innerHeight * focus), 0, total);
    let g = target, best = MAGNET;
    for (let i = 0; i < dotLen.length; i++) {
      if (!real[i]) continue;
      const d = Math.abs(dotLen[i] - target);
      if (d < best) { best = d; g = dotLen[i]; }
    }
    if (g === target && real[0] && target > dotLen[0]
      && target - dotLen[0] < lenAtY(innerHeight * focus) - dotLen[0] + START_HOLD) g = dotLen[0];
    return g;
  }

  // ---------- drawing ----------

  // Move the drawn end toward `len`. With dt (seconds) it eases; without dt, or with reduced
  // motion, it jumps. Returns the drawn length.
  function draw(len, dt) {
    const to = clamp(len, 0, total);
    if (reduce || !(dt >= 0)) drawn = to;
    else {
      drawn += (to - drawn) * damp(DRAW_RATE, dt);
      if (Math.abs(to - drawn) < 0.25) drawn = to;
    }
    paint();
    return drawn;
  }

  function paint() {
    if (total > 0) {
      const off = round(total - drawn);
      if (off !== painted) { path.style.strokeDashoffset = off; painted = off; }
    }
    // A dot shows once the line reaches it. Drawn by the scroll, scrolling back up hides it
    // again; as his trail, the dots he has visited stay.
    const upTo = trailing ? reach : drawn;
    for (let i = 0; i < dots.length; i++) {
      const on = upTo >= dotLen[i] - 2;
      if (on !== lit[i]) { lit[i] = on; dots[i].classList.toggle('is-on', on); }
    }
  }

  // His trail, called by the walker every frame with where he is (s) and the frame time.
  // Returns true while the trail is still changing on its own (a 'fade' trail fading out).
  function trail(s, now) {
    if (!mode) { draw(Math.max(target, s), 0.016); return false; }
    reach = Math.max(reach, s);
    if (mode === 'stay') {
      drawn = reach;                       // it stays: everything he has walked
      paint();
      return false;
    }
    const lastH = hist[hist.length - 1];
    if (!lastH || lastH[1] !== s || now - lastH[0] > 120) hist.push([now, s]);
    while (hist.length > 2 && hist[1][0] < now - FADE_MS - 200) hist.shift();
    const step = FADE_MS / FADE_SEGS;
    let prev = s, busy = false;
    for (let i = 0; i < segs.length; i++) {
      const sb = sAt(now - (i + 1) * step);
      const a = Math.min(prev, sb), len = Math.abs(prev - sb);
      // Each piece overlaps the next by half a px so no hairline gap shows between them.
      segs[i].style.strokeDasharray = len > 0.3
        ? `0 ${round(a)} ${round(len + 0.5)} ${round(total * 2)}`
        : `0 ${round(total * 2)}`;
      if (len > 0.3) busy = true;
      prev = sb;
    }
    paint();
    return busy;
  }

  // Where he was at time t, from the history (before it starts: where it starts).
  function sAt(t) {
    if (!hist.length) return 0;
    if (t <= hist[0][0]) return hist[0][1];
    for (let i = hist.length - 1; i > 0; i--) {
      const a = hist[i - 1], b = hist[i];
      if (t >= a[0]) return t >= b[0] ? b[1] : a[1] + (b[1] - a[1]) * ((t - a[0]) / ((b[0] - a[0]) || 1));
    }
    return hist[hist.length - 1][1];
  }

  // ---------- its own loop (only while nobody drives it) ----------

  function tick(now) {
    raf = 0;
    if (destroyed || driver) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const g = goal(), to = held ? 0 : Math.max(target, g);
    draw(to, dt);
    if (drawn !== to) raf = requestAnimationFrame(tick);   // stops once the line has caught up
  }

  // Something changed (scroll, resize, a rebuild): wake whoever draws the line.
  function kick() {
    if (destroyed) return;
    if (driver) { driver(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  // Hand the drawing to an outside loop (fn is called whenever the line needs a frame), or take
  // it back with drive(null).
  // Handing it back (drive(null): he could not load, or stopped) also ends any hold, so the line
  // falls back to being drawn by the scroll.
  function drive(fn) {
    if (destroyed) return;
    driver = typeof fn === 'function' ? fn : null;
    trailing = !!driver && !!mode;
    svg.classList.toggle('is-fading', trailing && mode === 'fade');
    if (driver && raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!driver) {
      held = false;
      for (const p of segs) p.style.strokeDasharray = `0 ${round(total * 2)}`;
    }
    kick();
  }

  // Stop holding the line back (mini Kizz is not coming after all).
  function release() { if (!destroyed && held) { held = false; kick(); } }

  // ---------- rebuilds ----------

  // A window resize rebuilds on the next frame (at most once a frame while a drag goes on), so the
  // line and Kizz never trail the content. Other triggers (the box's own size, images, fonts) come
  // in bursts and wait for a 120ms lull.
  function rebuild() { timer = 0; build(); kick(); }
  function schedule() { clearTimeout(timer); timer = setTimeout(rebuild, 120); }
  function onFrameBuild() { sized = 0; build(); kick(); }
  const onScroll = () => kick();
  const onResize = () => { if (!sized) sized = requestAnimationFrame(onFrameBuild); kick(); };
  const onImage = (e) => { if (e.target instanceof HTMLImageElement) schedule(); };

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  if (document.readyState !== 'complete') addEventListener('load', schedule);
  box.addEventListener('load', onImage, true);           // load does not bubble; capture it
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
  ro?.observe(box);
  document.fonts?.ready?.then(() => { if (!destroyed) rebuild(); });

  build();
  kick();

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    if (sized) cancelAnimationFrame(sized);
    clearTimeout(timer);
    raf = 0; sized = 0; driver = null;
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    removeEventListener('load', schedule);
    box.removeEventListener('load', onImage, true);
    ro?.disconnect();
    clearPath();
    svg.classList.remove('is-fading');
    svg.removeAttribute('viewBox');
    for (const d of dots) d.classList.remove('is-on');
  }

  return {
    build, lenAtY, pointAt, scaleAt, goal, draw, trail, drive, release, destroy,
    get dots() { return dots; },
    get real() { return real; },
    get dotLen() { return dotLen; },
    get total() { return total; },
    get lut() { return lut; },
    get target() { return target; },
    get drawn() { return drawn; },
  };
}
