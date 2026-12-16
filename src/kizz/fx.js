// Mini Kizz's little effects: the poof he leaves in, the sparkle, the dust he lands in.
//
// Four free LottieFiles animations (Lottie Simple License; sources in _concepts/lottie/free/
// SOURCES.txt), played by lottie-web's light SVG player. The player and the files load with the
// walker, desktop only, after the page is up; until they arrive he simply moves without them.
//
// Each effect is a short-lived box on the page (page px, so it stays put if the page scrolls under
// it) that removes itself when the animation ends.
const FILES = { ring: 'poof-ring', cloud: 'cloud-poof', spark: 'sparkle', dust: 'landing-dust' };

let player = null;           // lottie-web, once loaded
const text = {};             // the JSON of each file, as text (each play parses its own copy)
let loading = null;

export function loadFx(base = '/kizz/fx/') {
  loading ??= Promise.all([
    import('lottie-web/build/player/lottie_light.js').then((m) => { player = m.default || m; }),
    ...Object.entries(FILES).map(([k, f]) => fetch(`${base}${f}.json`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${f}: ${r.status}`))))
      .then((t) => { text[k] = t; })),
  ]).catch((err) => { console.warn('Mini Kizz effects did not load; he moves without them.', err); });
  return loading;
}

// Play effect `kind` centred on viewport point (x, y), `size` px square, fitted to last `secs`.
// opacity < 1 and the 'soft' class (a faint outline so a white puff reads on white paper) as asked.
export function playFx(kind, x, y, size, secs, { opacity = 1, soft = false } = {}) {
  if (!player || !text[kind]) return;
  const box = document.createElement('div');
  box.className = soft ? 'kizz-fx soft' : 'kizz-fx';
  box.setAttribute('aria-hidden', 'true');
  const s = Math.round(size);
  box.style.cssText = `width:${s}px;height:${s}px;transform:translate3d(${Math.round(x + scrollX - s / 2)}px,${Math.round(y + scrollY - s / 2)}px,0);opacity:${opacity}`;
  document.body.appendChild(box);
  let anim = null, gone = false;
  const end = () => {
    if (gone) return;
    gone = true;
    anim?.destroy();
    box.remove();
  };
  try {
    anim = player.loadAnimation({
      container: box, renderer: 'svg', loop: false, autoplay: false,
      animationData: JSON.parse(text[kind]),
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: false },
    });
    const own = (anim.totalFrames || 1) / (anim.frameRate || 30);
    anim.setSpeed(own / secs);
    anim.addEventListener('complete', end);
    anim.play();
  } catch (err) {
    end();
    return;
  }
  setTimeout(end, secs * 1000 + 200);   // gone even if the end event never comes (a hidden tab)
}
