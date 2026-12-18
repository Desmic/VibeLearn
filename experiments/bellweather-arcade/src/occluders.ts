import * as T from 'three';

// Fades things that stand between the follow camera and Zip (townsfolk, banner
// cloths), the way third-person games keep the player readable. The test is in
// screen space: a fader nearer the camera than Zip whose projected outline
// overlaps Zip's fades out. Each fader owns its material, and a fully visible
// fader goes back to opaque so it costs nothing extra.
interface Fader { root: T.Object3D; mats: (T.Material & { opacity: number })[]; halfW: number; y0: number; y1: number; o: number; dither?: boolean; /** where o is heading (for probes) */ want?: number }

// Anything tagged with userData.fade = { halfW, y0, y1 } (its outline around the
// object's origin, in metres) can fade. Materials are cloned per fader so one
// fading figure never ghosts another that shares its look.
export function collectFaders(scene: T.Object3D) {
  const list: Fader[] = [];
  scene.traverse(o => {
    const f = o.userData.fade as { halfW: number; y0: number; y1: number; dither?: boolean } | undefined;
    if (!f) return;
    const mats: Fader['mats'] = [], seen = new Map<T.Material, T.Material>();
    o.traverse(c => {
      const m = c as T.Mesh; if (!m.isMesh || Array.isArray(m.material)) return;
      let mine = seen.get(m.material);
      if (!mine) {
        const src = m.material; mine = src.clone(); seen.set(src, mine); mats.push(mine as any);
        // clone() drops shader hooks: keep the source's, and for dithered fading add an ordered
        // screen-door (stable 4x4 pattern) driven by opacity, so depth stays intact
        const hook = src.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? src.onBeforeCompile.bind(src) : null;
        const key = src.customProgramCacheKey.bind(src);
        if (f.dither) {
          mine.onBeforeCompile = (sh, r) => {
            hook?.(sh, r);
            sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
              #ifndef ALPHA_TO_COVERAGE
              if (opacity < .985) { vec2 vlD = mod(floor(gl_FragCoord.xy), 4.0); float vlT = (mod(vlD.x * 4.0 + vlD.y * 9.0 + vlD.x * vlD.y * 3.0, 16.0) + .5) / 16.0; if (opacity < vlT) discard; }
              #else
              if (opacity < .02) discard;   /* with MSAA the fade blends by coverage (alpha = opacity; task G) */
              #endif`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n              #ifdef ALPHA_TO_COVERAGE\n              gl_FragColor.a = opacity;\n              #endif');
          };
          mine.customProgramCacheKey = () => key() + '|vl-fade-dither';
        } else if (hook) { mine.onBeforeCompile = hook; mine.customProgramCacheKey = key; }
      }
      m.material = mine;
    });
    list.push({ root: o, mats, ...f, o: 1 });
  });
  return list;
}

// Anything tagged to fade that joined the scene after the first scan joins the fades: people the story places on its
// first tick (the morning's baker and child), an isle's own folk. One rule for all of them, by the tag, whoever placed
// them and whenever (task K4: the child at the outlook was never a fader and stood opaque between the lens and Zip,
// a third of the screen, on the RTX). Returns how many joined. A scene walk: call it now and then, not every frame.
export function adoptFaders(list: Fader[], scene: T.Object3D) {
  const have = new Set<T.Object3D>(list.map(f => f.root)), n0 = list.length;
  const fresh: T.Object3D[] = []; scene.traverse(o => { if (o.userData.fade && !have.has(o)) fresh.push(o); });
  // parents come before their children in a walk: a tagged child inside a fresh tagged parent joins with it
  for (const o of fresh) if (!have.has(o)) for (const f of collectFaders(o)) { list.push(f); have.add(f.root); }
  return list.length - n0;
}

const P = new T.Vector3(), q = new T.Vector3(), right = new T.Vector3(), camPos = new T.Vector3();
type Rect = { x0: number; x1: number; y0: number; y1: number; depth: number };
function rect(base: T.Vector3, halfW: number, y0: number, y1: number, camera: T.Camera, out: Rect) {
  out.x0 = out.y0 = Infinity; out.x1 = out.y1 = -Infinity; out.depth = base.distanceTo(camPos);
  for (const sx of [-1, 1]) for (const y of [y0, y1]) {
    q.copy(base).addScaledVector(right, sx * halfW); q.y += y; q.project(camera);
    if (q.z > 1) { out.x0 = -Infinity; out.x1 = Infinity; out.y0 = -Infinity; out.y1 = Infinity; return out; } // reaches behind the camera
    out.x0 = Math.min(out.x0, q.x); out.x1 = Math.max(out.x1, q.x); out.y0 = Math.min(out.y0, q.y); out.y1 = Math.max(out.y1, q.y);
  }
  return out;
}
/** metres from the lens (across the ground) within which a figure filling the frame fades whatever Zip's depth (`near`) */
const NEAR_FIGURE = 3;
const zr: Rect = { x0: 0, x1: 0, y0: 0, y1: 0, depth: 0 }, fr: Rect = { x0: 0, x1: 0, y0: 0, y1: 0, depth: 0 };

/** `near` (the follow camera only; not in directed shots or talks, where a close figure is the subject): a person by the
 *  lens that fills the frame fades even when they stand no nearer than Zip */
export function fadeOccluders(list: Fader[], camera: T.Camera, zipFeet: T.Vector3, dt: number, near = false) {
  camera.getWorldPosition(camPos); right.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  rect(zipFeet, .3, .05, 1.5, camera, zr);
  const zipArea = Math.max((zr.x1 - zr.x0) * (zr.y1 - zr.y0), 1e-6);
  for (const f of list) {
    f.root.getWorldPosition(P);
    rect(P, f.halfW, f.y0, f.y1, camera, fr);
    let want = 1;
    // (a person level with him or just past him counts too: a stroller walking through Zip, or a step from him, came back
    // opaque over his body as they drew level, K4 gatepath)
    if (fr.depth < zr.depth + (f.dither ? .3 : -.3)) {
      const ox = Math.min(fr.x1, zr.x1) - Math.max(fr.x0, zr.x0), oy = Math.min(fr.y1, zr.y1) - Math.max(fr.y0, zr.y0);
      // (Zip's outline reaching behind the lens makes both areas infinite: ∞/∞ is NaN, and a NaN
      // opacity stuck for good. Run 26: the banner by the east wall never faded again, the lens sat
      // in its cloth: "ugh, camera is stuck in the flag thing")
      const share = (ox * oy) / zipArea;
      // a small thing (a sign, a lamp) goes all the way: faded to a sixth it read as a grey ghost
      // box in mid-air (30 Oct, the notice board seen through the Gate)
      if (ox > 0 && oy > 0 && Number.isFinite(share)) want = 1 - (f.halfW < 1.2 && !f.dither ? 1 : .84) * T.MathUtils.smoothstep(share, .05, .35);
    }
    // right at the lens, small things and characters go entirely: a dithered townsperson filling the view at
    // a sixth read as TV static over the whole screen (run 30: "fuzzy and staticky" by the old lady)
    if (fr.depth < 1.4) want = 0;
    // the lens in (or brushing) the thing itself: a crown is wide, so its trunk can be metres off
    // while the camera sits in its leaves (run 23: "turn-toward-goal just shoved my camera into a tree",
    // the whole screen pink)
    const dh = Math.max(0, Math.hypot(camPos.x - P.x, camPos.z - P.z) - f.halfW), dv = Math.max(0, P.y + f.y0 - camPos.y, camPos.y - (P.y + f.y1));
    // (31 Oct: anything the lens is in or brushing goes entirely: the Gate's pillar beside the lens, faded
    // to a sixth, was the "big see-through shapes cutting across the view" of run 30)
    if (Math.hypot(dh, dv) < .8) want = 0;
    // something big between the camera and Zip that fills a lot of the screen
    // (a tree crown right by the lens) fades too, even if it misses Zip's outline
    // ...and so does a person standing by the lens, though no nearer than Zip: with the lens pulled in (a wall behind him,
    // he ghosted) a bystander a metre or two off filled a third of the screen, opaque (task K4, the RTX skiff court).
    // People go as far as they do over his outline
    // (by ground distance: the lens stands high, and a woman 2.3 m off across the ground was 3.1 m from it to her feet)
    const byLens = near && f.dither && Math.hypot(P.x - camPos.x, P.z - camPos.z) < NEAR_FIGURE;
    if (fr.depth < zr.depth || byLens) {
      const cw = Math.max(0, Math.min(fr.x1, 1) - Math.max(fr.x0, -1)), ch = Math.max(0, Math.min(fr.y1, 1) - Math.max(fr.y0, -1));
      // (a person by the lens goes sooner, all the way from a sixth of the frame: at 0.88 she still read as a wall of a
      // figure, K4 folk walk)
      const [c0, c1] = byLens ? [.06, .16] : [.12, .3];
      const cover = cw * ch / 4; if (cover > c0) want = Math.min(want, 1 - (f.dither ? .84 : .75) * T.MathUtils.smoothstep(cover, c0, c1));
    }
    // A directed close-up can put the actor in front of the player on purpose.
    if (f.root.userData.shotSubject) f.o = want = 1;
    if (!Number.isFinite(want)) want = 1;
    f.want = want; f.o += (want - f.o) * Math.min(1, dt * 8); if (!Number.isFinite(f.o)) f.o = want;
    const fading = f.o < .985;
    for (const m of f.mats) {
      // dither: hashed see-through that keeps depth (one-mesh characters would otherwise draw
      // their own back, like hair, over their face while fading)
      if (f.dither) { /* the shader discards by opacity */ }
      else if (fading !== m.transparent) { m.transparent = fading; m.depthWrite = !fading; m.needsUpdate = true; }
      m.opacity = fading ? f.o : 1;
    }
  }
}
