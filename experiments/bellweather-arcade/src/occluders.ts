import * as T from 'three';

// Fades things that stand between the follow camera and Zip (townsfolk, banner
// cloths), the way third-person games keep the player readable. The test is in
// screen space: a fader nearer the camera than Zip whose projected outline
// overlaps Zip's fades out. Each fader owns its material, and a fully visible
// fader goes back to opaque so it costs nothing extra.
interface Fader { root: T.Object3D; mats: (T.Material & { opacity: number })[]; halfW: number; y0: number; y1: number; o: number; dither?: boolean; /** (task SM1) what `whole` took out of the picture */ hid?: T.Object3D[]; /** where o is heading (for probes) */ want?: number; /** (task SM1) a person: taken out of the picture, and for how long (s) that has stood */ out?: boolean; held?: number; /** (task CM2) how long (s) they have stood across most of him from farther off; which rule last took them (for probes) */ cov?: number; rule?: string }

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
// (task SM1, TS3-D5) `late`: and people whose body came in after they were tagged (people/real-people.ts loads its file) are taken in anew. Their
// faders held no material, so nobody whose file came later than the scan ever faded. Only while loading (their fading look is a program to link);
// a body that comes later still goes and comes whole, by `whole` below.
export function adoptFaders(list: Fader[], scene: T.Object3D, late = false) {
  if (late) for (let i = list.length - 1; i >= 0; i--) { const f = list[i]; if (!f.dither || f.mats.length) continue; let body = false; f.root.traverse(o => { if ((o as T.Mesh).isMesh) body = true; }); if (body) list.splice(i, 1); }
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
/** (task SM1; LN1-D2, TS3-D5) a person is in the picture whole or not at all: at a sixth of themselves they stood at its edges as pale
 *  columns. `over`: how much of Zip they cover, `lens`: how much of the frame they take as they stand by the lens, `front`: the same from
 *  farther off but nearer than he (each: goes past the first, comes back under the second); `secs` to go or come, `hold` s at least between */
const PERSON = { over: [.2, .06], lens: [.1, .065], front: [.2, .13], secs: .22, hold: .6, /** (task CM2, CM2-R5) from farther than `past` m only once most of him (`most`) has been covered for `wait` s: the lens slides first, and most have walked on by then */ past: 3, most: .5, wait: .8,
  /** (task CM2, CM2-R15) in the shot of what he makes: somebody between the lens and him is kept out sooner */ making: [.07, .04] };
const zr: Rect = { x0: 0, x1: 0, y0: 0, y1: 0, depth: 0 }, fr: Rect = { x0: 0, x1: 0, y0: 0, y1: 0, depth: 0 };

/** (task CM2, SM1-D6) somebody beside or behind the lens is not in the picture, though the plane test above calls them endless: they were taken away unseen and
 *  came back in plain sight as the view turned to them. They are there or gone by how near they are (m, across the ground), as the lens would find them on turning */
const BESIDE = { out: 2.3, back: 2.7 }, fwd = new T.Vector3();
function beside(p: T.Vector3, halfW: number, camera: T.Camera) {
  const c = camera as T.PerspectiveCamera; if (!c.isPerspectiveCamera) return false; camera.getWorldDirection(fwd);
  const dx = p.x - camPos.x, dz = p.z - camPos.z, a = Math.atan2(dx, dz) - Math.atan2(fwd.x, fwd.z), d = Math.max(.05, Math.hypot(dx, dz));
  return d > halfW && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - Math.atan2(halfW, d) > Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect) + .06;
}
/** (task SM1) a person who is gone is not drawn at all, nor their shadow; one whose materials do not fade goes in one step half way */
function whole(f: Fader) {
  const gone = f.o < (f.mats.length ? .02 : .5); if (gone === !!f.hid) return;
  if (gone) { f.hid = []; f.root.traverse(o => { if ((o as T.Mesh).isMesh && o.visible) { o.visible = false; f.hid!.push(o); } }); if (!f.hid.length) f.hid = undefined; }
  else { for (const o of f.hid!) o.visible = true; f.hid = undefined; }
}
/** `near` (the follow camera only; not in directed shots or talks, where a close figure is the subject): a person by the
 *  lens that fills the frame fades even when they stand no nearer than Zip */
export function fadeOccluders(list: Fader[], camera: T.Camera, zipFeet: T.Vector3, dt: number, near = false, /** (task CM2, CM2-R12) the lens is on its way from one picture to another: `settle`, who is out is decided now, from the picture it goes to (`camera` stands there); `keep`, nobody goes or comes until it has arrived */ move: '' | 'settle' | 'keep' = '') {
  camera.getWorldPosition(camPos); right.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  rect(zipFeet, .3, .05, 1.5, camera, zr);
  const zipArea = Math.max((zr.x1 - zr.x0) * (zr.y1 - zr.y0), 1e-6);
  const at = (window as unknown as { __vlRun?: { phase?: string } }).__vlRun?.phase, making = at === 'play', scene = at === 'scene' /* everyone stands where the scene put them: nobody goes */;   // (task SM1) in the play the only directed shots are of him and what he makes
  for (const f of list) {
    f.root.getWorldPosition(P); let over = 0, byLensC = 0, front = 0;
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
      if (ox > 0 && oy > 0 && Number.isFinite(share)) over = share;   // (task SM1)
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
      const cover = cw * ch / 4; if (byLens) byLensC = cover; else front = cover;   // (task SM1)
      if (cover > c0) want = Math.min(want, 1 - (f.dither ? .84 : .75) * T.MathUtils.smoothstep(cover, c0, c1));
    }
    // (task SM1, LN1-D3) nearer than him and cut off by the picture's foot: a head or two at the bottom of the first making's shot, with nothing under them
    // (task CM2: of a directed shot in the play only. In the walk it took whole people away 3.7 m off, in plain sight, as he went past them)
    if (!near && making && f.dither && fr.depth < zr.depth && fr.y0 < -1.15 && fr.y1 > -1 && fr.x1 > -1 && fr.x0 < 1 && (fr.y1 + 1) / (fr.y1 - fr.y0) < (f.out ? .62 : .54)) want = 0;
    // A directed close-up can put the actor in front of the player on purpose.
    if (f.root.userData.shotSubject || scene && f.dither) { f.o = want = 1; f.out = false; }
    if (!Number.isFinite(want)) want = 1;
    if (f.dither && !f.root.userData.shotSubject && !scene) {   // (task SM1) a person: there, or not there; never resting between
      const n = f.out ? 1 : 0, away = Math.hypot(P.x - camPos.x, P.z - camPos.z), off = beside(P, f.halfW, camera) /* (task CM2) */, shown = !near && making; f.held = (f.held ?? 9) + dt;
      // (task CM2, CM2-R5) over him from farther off
      f.cov = over > PERSON.most ? (f.cov ?? 0) + dt : 0; const far = !shown && away > PERSON.past, across = far && !f.out ? move === 'settle' ? over > PERSON.most : f.cov > PERSON.wait : over > PERSON.over[n];
      // (task CM2, CM2-R15) in the making's shot one outside the picture and nearer than he is stays out: they walk past unseen, not in and out
      const rule = off ? away < (f.out ? BESIDE.back : BESIDE.out) || shown && away < zr.depth - .4 ? 'beside' : '' : want === 0 ? 'at the lens' : across ? 'over him' : byLensC > PERSON.lens[n] ? 'by the lens' : front > (shown ? PERSON.making : PERSON.front)[n] ? 'in front' : '', out = !!rule;
      if (move === 'settle' && off ? false : move === 'keep' ? away < .7 && !f.out : out !== !!f.out && (move === 'settle' || off || f.held > PERSON.hold || want === 0)) { f.out = move === 'keep' || out; if (f.out) f.rule = move === 'keep' ? 'in the way of the move' : rule; f.held = off ? 9 : 0; if (off || move === 'keep') f.o = f.out ? 0 : 1; }   /* (task CM2: outside the picture a move ends in, he is left as he is: in view as it begins, he would go before our eyes) */   // (task CM2: off the picture, at once)
      want = f.out ? 0 : 1; f.o = T.MathUtils.clamp(f.o + Math.sign(want - f.o) * dt / PERSON.secs, Math.min(f.o, want), Math.max(f.o, want));
    } else f.o += (want - f.o) * Math.min(1, dt * 8);
    f.want = want; if (!Number.isFinite(f.o)) f.o = want;
    if (f.dither) whole(f);   // (task SM1)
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
