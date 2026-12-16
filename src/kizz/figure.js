// Mini Kizz himself, shared by the page walker (walker.js) and the case-study viewer (viewer.js):
// the renderer setup, the little stage he stands on (lights, tilt, contact shadow), the loader,
// and the figure's small state machine (idle / move / gesture) with its mouth decals.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const MOUTHS = ['smile', 'grin', 'ooh', 'smirk'];
export const TILT = 0.32;          // rad: seen a little from above, like a figure on a table

// Walk only, never a run. He follows the scroll, so on a fast scroll he covers far more page than
// his legs could; a sprint to match reads as frantic. Instead the walk tops out at a brisk pace and
// his feet glide a little when the page moves faster than that.
// Stride: body heights per second at timeScale 1 (measured in the walker prototype).
const STRIDE = { walk: 0.16 };
// [clip, speed to enter (body heights/s), timeScale clamp]
const BANDS = [
  ['walk', 0, [0.7, 1.75]],
];
export const BRISK = STRIDE.walk * BANDS[0][2][1];   // body heights/s: the top of the walk

// When a walk starts and stops. A notched mouse wheel moves the page in short steps with gaps
// between them; dropping to idle in every gap would make him twitch between clips. So a walk keeps
// going through a short pause, and a nudge of a pixel or two (a rebuild, a magnet settling) never
// starts one.
const MOVING = 0.035;      // body heights/s: slower than this he counts as standing
const START = 0.03;        // body heights he must travel before a walk starts
const HOLD = 0.3;          // s standing before the walk gives way to idle

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const idleGap = () => 14 + Math.random() * 8;  // s between the rare idle variations

// Transparent, colour-managed renderer. Throws if WebGL 2 is unavailable (three.js needs it).
export function createRenderer(canvas, maxDpr = 1.75) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

// A soft radial blob, drawn once into a small canvas.
function blobTexture(rgba) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, rgba);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Scene, lights and the group chain he stands in: root (screen position and size) > tilt (the
// top-down view) > turn (his heading). Light pages get a contact shadow; dark pages a warm pool of
// light and a cool rim, so the black outfit still reads.
export function createStage(renderer) {
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  const envMap = envTarget.texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.2;

  // Soft sky, warm key from front-right above, front fill; the rim only in dark mode.
  const hemi = new THREE.HemisphereLight('#fff6e6', '#d8d4cc', 1.6);
  const key = new THREE.DirectionalLight('#fff0d6', 2.4); key.position.set(1.2, 1.6, 1.4);
  const fill = new THREE.DirectionalLight('#ffffff', 1.1); fill.position.set(-1, 0.3, 1.2);
  const rim = new THREE.DirectionalLight('#d6e4ff', 0); rim.position.set(0, 1.2, -1.6);
  scene.add(hemi, key, fill, rim);

  const root = new THREE.Group(), tilt = new THREE.Group(), turn = new THREE.Group();
  tilt.rotation.x = TILT;
  root.add(tilt);
  tilt.add(turn);
  scene.add(root);

  const shadowTex = blobTexture('rgba(10,12,16,0.42)');
  const glowTex = blobTexture('rgba(255,232,190,0.9)');
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.002;
  blob.renderOrder = -1;
  tilt.add(blob);

  function setTheme(dark) {
    hemi.intensity = dark ? 1.0 : 1.6;
    key.intensity = dark ? 2.6 : 2.4;
    fill.intensity = dark ? 1.5 : 1.1;
    rim.intensity = dark ? 4.2 : 0;
    blob.material.map = dark ? glowTex : shadowTex;
    blob.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    blob.scale.setScalar(dark ? 1.5 : 1);
    blob.material.needsUpdate = true;
  }

  function dispose() {
    scene.environment = null;
    envTarget.dispose();
    shadowTex.dispose();
    glowTex.dispose();
    blob.geometry.dispose();
    blob.material.dispose();
  }

  return { scene, root, tilt, turn, envMap, setTheme, dispose };
}

// The model and its four mouth decals, loaded together so he never appears without a mouth.
// The decals are lossless WebP (the same pixels as the PNG masters beside them, half the bytes);
// the model already needs WebP support (EXT_texture_webp), so no browser that shows him lacks it.
export function loadKizz({ modelUrl, mouthPath, renderer, manager }) {
  const model = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl);
  const tl = new THREE.TextureLoader(manager);
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const mouths = Promise.all(MOUTHS.map((m) => tl.loadAsync(`${mouthPath}mouth-${m}.webp`).then(
    (t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return [m, t]; },
    () => [m, null],                                // a missing decal keeps the model's own mouth
  ))).then(Object.fromEntries);
  return Promise.allSettled([model, mouths]).then(([g, m]) => {
    if (g.status === 'fulfilled') return { gltf: g.value, mouths: m.value };
    for (const t of Object.values(m.value || {})) t?.dispose();
    throw g.reason;
  });
}

// Free every geometry, material and texture under obj.
export function disposeObject(obj) {
  const seen = new Set();
  obj.traverse((o) => {
    o.geometry?.dispose();
    if (o.isSkinnedMesh) o.skeleton?.dispose();
    for (const m of [].concat(o.material || [])) {
      if (seen.has(m)) continue;
      seen.add(m);
      for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
      m.dispose();
    }
  });
}

// The figurine: decals, mouths and a small state machine.
//   update(dt, v)  v = speed in body heights per second; walks (at a pace to match) or idles.
//   playGesture(name, mouth)  a one-shot clip (greeting, salute...); false if busy or unknown.
//   setMouth(name, hold)  hold > 0 returns to 'smile' after hold seconds.
export function makeKizz(gltf, { mouths = {}, envMap = null, reduce = false } = {}) {
  const model = gltf.scene;
  let mouthMesh = null;
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;                       // skinned bounds lag the pose; never cull him
    if (o.name === 'Glasses' && envMap) { o.material.envMap = envMap; o.material.envMapIntensity = 0.9; o.material.needsUpdate = true; }
    if (o.name === 'Mouth') mouthMesh = o;
    if (o.name === 'Eyes' || o.name === 'Brows') {
      // Decals sit a hair above the face: draw them after it and never let them fight its depth.
      const m = o.material;
      m.transparent = true; m.depthWrite = false;
      m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1;
      o.renderOrder = o.name === 'Eyes' ? 3 : 4;
    }
  });
  const ownMouth = mouthMesh?.material.map || null;
  if (mouthMesh) {
    const m = mouthMesh.material;
    m.depthWrite = false;
    m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    mouthMesh.renderOrder = 5;
  }

  let mouth = 'smile', mouthT = 0;
  function setMouth(name, hold = 0) {
    const t = mouths[name];
    if (!mouthMesh || !t) return;
    mouth = name;
    mouthT = hold;
    if (mouthMesh.material.map !== t) { mouthMesh.material.map = t; mouthMesh.material.needsUpdate = true; }
  }
  setMouth('smile');

  const mixer = new THREE.AnimationMixer(model), actions = {};
  for (const c of gltf.animations) actions[c.name] = mixer.clipAction(c);
  let current = null, clip = '', fading = 0;
  function play(name, { loop = true, fade = 0.3, timeScale = 1 } = {}) {
    const next = actions[name];
    if (!next) return false;
    if (next === current) { next.timeScale = timeScale; return true; }
    next.reset();
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    next.clampWhenFinished = !loop;
    next.timeScale = timeScale;
    next.enabled = true;
    next.setEffectiveWeight(1);
    fading = 0;
    if (current) { next.crossFadeFrom(current, fade, false); fading = fade; }
    next.play();
    current = next;
    clip = name;
    return true;
  }

  // Idle is quiet on purpose: idle-a, and only now and then a few seconds of idle-subtle.
  // No nods and no mouth changes while he stands; the work on the page matters more.
  // travel: body heights moved since he last stood (a walk starts past START).
  // standT: seconds without moving (a walk stops after HOLD).
  let state = 'idle', band = 0, idleT = 0, nextVariant = idleGap(), variantUntil = 0;
  let travel = 0, standT = 0;
  function onFinished(e) {
    if (state === 'gesture' && e.action === current) {
      state = 'idle'; idleT = 0; variantUntil = 0; nextVariant = idleGap();
      play('idle-a', { fade: 0.4 });
      setMouth('smile');
    }
  }
  mixer.addEventListener('finished', onFinished);

  // Band with a little hysteresis so a speed near a threshold doesn't flicker between clips.
  function pickBand(v) {
    let b = band;
    while (b + 1 < BANDS.length && v > BANDS[b + 1][1] + 0.03) b++;
    while (b > 0 && v < BANDS[b][1] - 0.03) b--;
    return b;
  }

  function playGesture(name, m = 'smile') {
    if (reduce || state === 'gesture' || !actions[name]) return false;
    state = 'gesture';
    play(name, { loop: false, fade: 0.35 });
    setMouth(m);
    return true;
  }

  // End a gesture early (he is leaving for another spot on the page).
  function stopGesture() {
    if (state !== 'gesture') return;
    state = 'idle'; idleT = 0; variantUntil = 0; nextVariant = idleGap();
    play('idle-a', { fade: 0.12 });
    setMouth('smile');
  }

  function update(dt, v) {
    const going = v > MOVING;
    standT = going ? 0 : standT + dt;
    if (going && state !== 'move') travel += v * dt;
    else if (standT > HOLD) travel = 0;              // a long enough stop forgets earlier nudges

    if (going && (state === 'move' || travel >= START)) {
      const nb = pickBand(v);
      if (state !== 'move' || nb !== band) {
        band = nb;
        play(BANDS[band][0]);
        if (state !== 'move') setMouth('smile');
      }
      state = 'move';
      const [name, , [lo, hi]] = BANDS[band];
      if (current) current.timeScale = clamp(v / STRIDE[name], lo, hi);
    } else if (state === 'move' && standT < HOLD) {
      // A short pause: keep walking, slowing to the gentlest step, in case the page moves on.
      if (current) current.timeScale += (BANDS[band][2][0] - current.timeScale) * damp(10, dt);
    } else if (state === 'move') {
      state = 'idle'; idleT = 0; band = 0; variantUntil = 0; nextVariant = idleGap(); travel = 0;
      play(reduce ? 'idle-subtle' : 'idle-a');
      setMouth('smile');
    } else if (state === 'idle' && !reduce) {
      idleT += dt;
      if (variantUntil && idleT > variantUntil) {
        variantUntil = 0; nextVariant = idleT + idleGap();
        play('idle-a', { fade: 0.6 });
      } else if (!variantUntil && idleT > nextVariant) {
        play('idle-subtle', { fade: 0.6 });
        variantUntil = idleT + 4;
      }
    }
    if (mouthT > 0) { mouthT -= dt; if (mouthT <= 0) setMouth('smile'); }
    if (fading > 0) fading = Math.max(0, fading - dt);
    mixer.update(dt);
  }

  play(reduce ? 'idle-subtle' : 'idle-a', { fade: 0 });

  function dispose() {
    mixer.removeEventListener('finished', onFinished);
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    model.removeFromParent();
    disposeObject(model);
    ownMouth?.dispose();
    for (const t of Object.values(mouths)) t?.dispose();
  }

  return {
    object: model, update, playGesture, stopGesture, setMouth, dispose,
    get busy() { return state === 'gesture'; },
    // Standing in his idle with no crossfade under way: a few frames a second are enough.
    get calm() { return state === 'idle' && fading === 0; },
    get clip() { return clip; },
    get mouth() { return mouth; },
  };
}

// How tall he looks, in model units: from his feet (the stage origin) up to the top of his head
// as the page sees him, through the stage's tilt, facing front in the first frame of idle-a. The
// walker scales him by its inverse so the height it asks for is the height on screen. The posters
// (public/kizz/poster-*.webp) were rendered in this same frame; see kizz.css.
export function standHeight(kizz, stage) {
  const { root, turn } = stage;
  const pos = root.position.clone(), size = root.scale.x, yaw = turn.rotation.y;
  root.position.set(0, 0, 0);
  root.scale.setScalar(1);
  turn.rotation.y = 0;
  kizz.update(0, 0);                       // apply the pose before measuring it
  const top = poseBox(kizz.object, root).max.y;
  root.position.copy(pos);
  root.scale.setScalar(size);
  turn.rotation.y = yaw;
  return top > 0 ? top : 1;
}

// Bounding box of the model in its current pose, in the space of `space` (an ancestor group).
// Skinned, so it reads posed vertices; samples every few vertices, which is plenty for framing.
// updateMatrixWorld (not updateWorldMatrix) on the way down: only it refreshes a skinned mesh's
// bindMatrixInverse, and a stale one applies the stage's tilt to his vertices twice.
export function poseBox(model, space) {
  const box = new THREE.Box3(), v = new THREE.Vector3(), inv = new THREE.Matrix4();
  space.updateWorldMatrix(true, false);
  space.updateMatrixWorld(true);
  inv.copy(space.matrixWorld).invert();
  model.traverse((o) => {
    const pos = o.isMesh && o.geometry.attributes.position;
    if (!pos) return;
    const step = pos.count > 9000 ? 3 : 1;
    for (let i = 0; i < pos.count; i += step) {
      o.getVertexPosition(i, v);
      box.expandByPoint(v.applyMatrix4(o.matrixWorld).applyMatrix4(inv));
    }
  });
  return box;
}
