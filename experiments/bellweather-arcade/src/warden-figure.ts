import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WARDEN_HALL } from './worlds/first-words-portal';
import { WARDEN_COURT } from './worlds/first-words-court-acting';

// The Warden as he comes to the court (task SC2, toward painting 41 and its crop, authoring/concepts/hy3d-in/
// warden-41-crop-20261220.png): a very tall hooded robe of pale satin falling in long vertical folds, a few thin red lines
// running its length; inside the hood a smooth pale mask with closed eyes, tilted down and a little to one side; behind
// the mask, in the hood's dark, a cluster of dark lenses with only a faint red glint; long open hands with real fingers,
// palms up; behind him the great pale ring of discs. Built in code. His acting is exhaustion: slow, the head bowed, the
// shoulders forward, the hands opening as if they were heavy. He never looms, points or hurries. Never black, spired or
// purple. Sizes are in units of his height (WARDEN_COURT.height, m); the root stands at his feet.

const C = WARDEN_HALL.colors;
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!); const t = new T.CanvasTexture(cv); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

/** a lathe whose radius ripples round its axis: long folds, deeper toward the hem; `front`: the folds part there (u = 0 faces +Z) */
function foldedLathe(prof: [number, number][], segs: number, folds: (y01: number, a: number) => number, rings = 1) {
  // more rings up the length so the folds can deepen smoothly
  const pts: T.Vector2[] = [];
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < rings; k++) { const f = k / rings; pts.push(new T.Vector2(prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f)); }
  pts.push(new T.Vector2(...prof[prof.length - 1]));
  const g = new T.LatheGeometry(pts, segs), p = g.attributes.position as T.BufferAttribute, y0 = pts[0].y, y1 = pts[pts.length - 1].y;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-5) continue; const a = Math.atan2(x, z), k = 1 + folds((y - y0) / (y1 - y0), a); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}

export function buildCourtWarden() {
  const W = WARDEN_COURT, H = W.height, root = new T.Group(); root.name = 'warden-court';
  const body = new T.Group(); root.add(body);
  const upper = new T.Group(); upper.position.y = .62 * H; body.add(upper);   // shoulders, head and arms lean forward from here
  // ── the satin: near white with a cool shade; the red lines are a map round the robe (u = 0 is his front) ──
  const lineU = W.lines;   // where the red lines run, as a share of the way round (0 front)
  const robeMap = canvasTex(1024, 16, c => {
    c.fillStyle = W.satin; c.fillRect(0, 0, 1024, 16);
    c.fillStyle = W.red; for (const u of lineU) { const x = ((u + 1) % 1) * 1024; c.fillRect(x - 1.5, 0, 3, 16); }
  });
  // the hem fades into the haze below him (he stands out over the lake: no feet)
  const hemFade = canvasTex(4, 256, c => { const g = c.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, '#000'); g.addColorStop(W.hem, '#fff'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }, false);
  const satin = new T.MeshStandardMaterial({ color: '#ffffff', map: robeMap, alphaMap: hemFade, transparent: true, roughness: .38, metalness: .04, emissive: W.shade, emissiveIntensity: .3 });
  const pale = new T.MeshStandardMaterial({ color: W.satin, roughness: .36, metalness: .04, emissive: W.shade, emissiveIntensity: .3 });
  const sleeveMat = new T.MeshStandardMaterial({ color: '#ffffff', map: robeMap, roughness: .4, metalness: .04, emissive: W.shade, emissiveIntensity: .3, side: T.DoubleSide });
  const porcelain = new T.MeshStandardMaterial({ color: W.mask, roughness: .22, metalness: .02, emissive: W.mask, emissiveIntensity: .16 });
  const redLine = new T.MeshBasicMaterial({ color: W.red });
  // ── the robe: a tall column, a little wider at the hem, in long folds that part at the front ──
  const robeProf: [number, number][] = [[.122, 0], [.12, .12], [.113, .3], [.106, .46], [.107, .56], [.11, .62]];
  const robe = new T.Mesh(foldedLathe(robeProf, 96, (y, a) => { const deep = .07 + .1 * (1 - y); return deep * (.55 * Math.sin(a * 9 + .4) + .3 * Math.sin(a * 17 + 1.3) + .15 * Math.sin(a * 31)) - .03 * Math.exp(-a * a * 30) * (1 - y); }, 6), satin);
  robe.scale.setScalar(H); robe.renderOrder = 1; body.add(robe);
  // ── the shoulders and chest: from the robe's top up to the hood, rounded, the folds shallow ──
  const chest = new T.Mesh(foldedLathe([[.11, 0], [.118, .05], [.118, .1], [.1, .135], [.065, .15], [.04, .155]], 64, (y, a) => .02 * Math.sin(a * 9 + .4) * (1 - y), 3), pale);
  chest.scale.set(H, H, H * .9); upper.add(chest);
  // the red lines down his front: thin raised strips on the chest that meet the map's lines on the robe
  for (const u of lineU) { if (Math.abs(((u + .5) % 1) - .5) > .2) continue; const a = u * Math.PI * 2, x = Math.sin(a) * .118 * H, z = Math.cos(a) * .118 * H * .9;
    const s = new T.Mesh(new T.BoxGeometry(.0028 * H, .13 * H, .002 * H), redLine); s.position.set(x, .065 * H, z + .002 * H); s.rotation.y = a; upper.add(s); }
  // ── the hood: a tall, slightly pointed shell open at the front, dark inside ──
  const head = new T.Group(); head.position.set(0, .185 * H, .012 * H); upper.add(head);
  const hr = .068 * H;
  const hoodGeo = new T.SphereGeometry(hr, 48, 32, Math.PI * .5 + 1.0, Math.PI * 2 - 2.0, 0, Math.PI * .8);
  { const p = hoodGeo.attributes.position as T.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / hr; if (y > .2) p.setY(i, p.getY(i) + (y - .2) ** 2 * .45 * hr); p.setZ(i, p.getZ(i) * (p.getZ(i) < 0 ? 1.15 : 1)); } hoodGeo.computeVertexNormals(); }
  const hood = new T.Mesh(hoodGeo, new T.MeshStandardMaterial({ color: W.satin, roughness: .38, metalness: .04, emissive: W.shade, emissiveIntensity: .3, side: T.DoubleSide }));
  hood.scale.set(1, 1.25, 1.05); head.add(hood);
  // the hood's rim lines (red) down both edges of the opening
  for (const side of [-1, 1]) { const curve = new T.CatmullRomCurve3([0, .25, .5, .75, 1].map(f => { const th = .25 + f * 2.3, ph = Math.PI * .5 + side * 1.0; return new T.Vector3(-hr * Math.cos(ph) * Math.sin(th) * 1.005, hr * Math.cos(th) * 1.25 + (Math.cos(th) > .2 ? (Math.cos(th) - .2) ** 2 * .45 * hr * 1.25 : 0), hr * Math.sin(ph) * Math.sin(th) * 1.05 * 1.005); }));
    head.add(new T.Mesh(new T.TubeGeometry(curve, 24, .0016 * H, 5), redLine)); }
  const dark = new T.Mesh(new T.SphereGeometry(hr * .9, 24, 16), new T.MeshStandardMaterial({ color: W.hollow, roughness: .6, metalness: .2 })); dark.scale.set(1, 1.2, .9); dark.position.z = -.005 * H; head.add(dark);
  // the lenses: a cluster of dark round eyes in the hood's dark behind the mask, each with a faint red glint
  const lensRim = new T.MeshStandardMaterial({ color: '#3a3438', roughness: .3, metalness: .6 }), lensGlass = new T.MeshStandardMaterial({ color: '#120e12', roughness: .08, metalness: .3, emissive: W.glint, emissiveIntensity: .12 });
  const glintMat = new T.MeshBasicMaterial({ color: new T.Color(W.glint).multiplyScalar(W.glintK), toneMapped: false });
  const lenses = new T.Group(); lenses.position.set(-.02 * H, .014 * H, .03 * H); lenses.scale.setScalar(.8); head.add(lenses);
  W.lenses.forEach(([x, y, r], i) => {
    const g = new T.Group(); g.position.set(x * H, y * H, (Math.sin(i * 2.1) * .004 - Math.hypot(x, y) * .25) * H); g.rotation.set(-y * 4, x * 5, 0); lenses.add(g);
    const rim = new T.Mesh(new T.TorusGeometry(r * H, r * H * .22, 8, 24), lensRim); g.add(rim);
    const glass = new T.Mesh(new T.CircleGeometry(r * H * .95, 20), lensGlass); glass.position.z = -.0015 * H; g.add(glass);
    const dot = new T.Mesh(new T.CircleGeometry(r * H * .22, 10), glintMat); dot.position.set(r * H * .18, r * H * .2, -.0012 * H); g.add(dot);
  });
  // the mask: smooth pale porcelain, closed eyes, a long calm face; it sits forward in the hood, tilted down and aside
  const mask = new T.Group(); mask.position.set(.016 * H, .002 * H, .036 * H); mask.rotation.set(.16, -.12, -.3); head.add(mask);
  const fr = W.maskR * H, faceGeo = new T.SphereGeometry(fr, 40, 28); { const p = faceGeo.attributes.position as T.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / fr, z = p.getZ(i); p.setX(i, p.getX(i) * (1 - Math.max(0, -y) * .38)); if (z < 0) p.setZ(i, z * .35); } faceGeo.computeVertexNormals(); }
  const face = new T.Mesh(faceGeo, porcelain); face.scale.set(.8, 1.3, .6); mask.add(face);
  const featureMat = new T.MeshBasicMaterial({ color: W.feature });
  for (const side of [-1, 1]) {   // closed eyes: thin arcs, the lids down; a soft brow over each
    const lid = new T.Mesh(new T.TorusGeometry(.25 * fr, .018 * fr, 4, 16, Math.PI * .8), featureMat); lid.position.set(side * .32 * fr, .14 * fr, .6 * fr * .98); lid.rotation.set(-.15, side * .32, Math.PI * 1.1); mask.add(lid);
    const brow = new T.Mesh(new T.SphereGeometry(.28 * fr, 12, 8), porcelain); brow.scale.set(1.2, .35, .5); brow.position.set(side * .33 * fr, .3 * fr, .52 * fr); mask.add(brow);
  }
  const nose = new T.Mesh(new T.SphereGeometry(.14 * fr, 10, 8), porcelain); nose.scale.set(.75, 2.6, 1); nose.position.set(0, -.07 * fr, .6 * fr); mask.add(nose);
  const mouth = new T.Mesh(new T.TorusGeometry(.16 * fr, .014 * fr, 4, 12, Math.PI * .7), featureMat); mouth.position.set(0, -.6 * fr, .5 * fr); mouth.rotation.set(-.3, 0, Math.PI * 1.15); mask.add(mouth);
  // ── the arms: long sleeves hanging from the shoulders, the forearms coming out of them forward and down, the hands open ──
  const skin = new T.MeshStandardMaterial({ color: W.hand, roughness: .3, metalness: .03, emissive: W.hand, emissiveIntensity: .12 });
  const capsule = (r: number, len: number) => new T.CapsuleGeometry(r, len, 4, 10).translate(0, -len / 2 - r, 0);   // hangs down its own -Y from the joint
  const arm = (side: number) => {
    const shoulder = new T.Group(); shoulder.position.set(side * .118 * H, .12 * H, .0); upper.add(shoulder);
    const up = new T.Mesh(capsule(.016 * H, .14 * H), pale); shoulder.add(up);
    // the sleeve: an open bell of satin from the shoulder past the elbow, its hem hanging long
    const sl = new T.Mesh(foldedLathe([[.022, 0], [.03, -.06], [.042, -.14], [.06, -.22], [.07, -.27]].map(([r, y]) => [r, y + .27]) as [number, number][], 40, (y, a) => .12 * Math.sin(a * 7) * y, 3), sleeveMat);
    sl.scale.setScalar(H); sl.position.y = -.27 * H; sl.rotation.y = Math.PI; shoulder.add(sl);
    const elbow = new T.Group(); elbow.position.y = -.17 * H; shoulder.add(elbow);
    const fore = new T.Mesh(capsule(.012 * H, .12 * H), skin); elbow.add(fore);
    const wrist = new T.Group(); wrist.position.y = -.145 * H; elbow.add(wrist);
    // the hand: a long palm and four long fingers of three joints, a thumb; palm up when the forearm comes forward
    const hand = new T.Group(); hand.scale.setScalar(2.1); wrist.add(hand);
    const palm = new T.Mesh(new T.SphereGeometry(.018 * H, 16, 12), skin); palm.scale.set(1.05, 1.5, .42); palm.position.y = -.022 * H; hand.add(palm);
    const fingers: T.Group[][] = [];
    for (let f = 0; f < 4; f++) {
      const len = [.03, .034, .032, .026][f] * H, base = new T.Group(); base.position.set(side * (f - 1.5) * .0085 * H, -.046 * H, 0); base.rotation.z = side * (f - 1.5) * .09; hand.add(base);
      const joints: T.Group[] = []; let parent: T.Object3D = base;
      for (let j = 0; j < 3; j++) { const jg = new T.Group(); if (j) jg.position.y = -len * [0, .42, .32][j]; parent.add(jg); const seg = new T.Mesh(capsule(.0034 * H * (1 - j * .14), len * [.42, .32, .24][j] - .006 * H), skin); jg.add(seg); joints.push(jg); parent = jg; }
      fingers.push(joints);
    }
    const thumb = new T.Group(); thumb.position.set(side * .016 * H, -.018 * H, .004 * H); thumb.rotation.set(-.3, 0, side * .75); hand.add(thumb);
    const th1 = new T.Mesh(capsule(.0042 * H, .02 * H), skin); thumb.add(th1); const th2 = new T.Group(); th2.position.y = -.026 * H; thumb.add(th2); th2.add(new T.Mesh(capsule(.0036 * H, .014 * H), skin));
    return { shoulder, elbow, wrist, hand, fingers, thumb, sleeve: sl };
  };
  const L = arm(-1), R = arm(1);
  // ── the ring behind him: bands of pale discs round his head, each disc a shallow bowl with a red point ──
  const ring = new T.Group(); ring.position.set(0, W.ring.y * H, -W.ring.back * H); root.add(ring);
  const bandMat = new T.MeshStandardMaterial({ color: W.disc, roughness: .45, metalness: .1, emissive: W.disc, emissiveIntensity: .18, side: T.DoubleSide });
  const bowlMat = new T.MeshStandardMaterial({ color: W.bowl, roughness: .2, metalness: .25, emissive: W.bowl, emissiveIntensity: .2, transparent: true, opacity: .85 });
  const dotMat = new T.MeshBasicMaterial({ color: new T.Color(W.red).multiplyScalar(W.dotK), toneMapped: false });
  // (merged into one geometry per material: the ring is some two hundred pieces)
  const bandGeos: T.BufferGeometry[] = [], bowlGeos: T.BufferGeometry[] = [], dotGeos: T.BufferGeometry[] = [];
  const put = (g: T.BufferGeometry, x: number, y: number, z: number, rx = 0) => { if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  for (const B of W.ring.bands) {
    const r = B.r * H, d = B.disc * H;
    bandGeos.push(new T.RingGeometry(r - d * 1.25, r + d * 1.25, 160, 1));
    for (const e of [-1, 1]) bandGeos.push(new T.TorusGeometry(r + e * d * 1.25, d * .12, 6, 160));
    for (let i = 0; i < B.n; i++) {
      const a = (i + B.phase) / B.n * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, z = d * .25;
      bandGeos.push(put(new T.TorusGeometry(d, d * .16, 8, 28), x, y, z));
      bowlGeos.push(put(new T.SphereGeometry(d * .95, 20, 8, 0, Math.PI * 2, 0, Math.PI * .32), x, y, z - d * .25, -Math.PI / 2));
      dotGeos.push(put(new T.SphereGeometry(d * .16, 10, 8), x, y, z + d * .12));
    }
  }
  const strip = (gs: T.BufferGeometry[]) => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }), false)!;
  ring.add(new T.Mesh(strip(bandGeos), bandMat), new T.Mesh(strip(bowlGeos), bowlMat), new T.Mesh(strip(dotGeos), dotMat));
  root.traverse(c => { (c as T.Mesh).castShadow = false; (c as T.Mesh).receiveShadow = false; });
  /** where the voices go: between his open hands, in front of him */
  const heart = new T.Object3D(); heart.position.set(0, .5 * H, .16 * H); body.add(heart);
  const head0 = head.position.clone();
  let t = 0, open = 0, bow = 0, openTo = 0, bowTo = .5, fade = 1, fadeTo = 1;
  const mats = [satin, pale, sleeveMat, porcelain, skin, bandMat, bowlMat, hood.material as T.MeshStandardMaterial];
  const pose = () => {
    const breath = Math.sin(t * .5) * .5 + .5, sway = Math.sin(t * .23);
    // exhaustion: the shoulders forward and down, the head bowed and to one side, the whole of him settling a little
    upper.rotation.set(.06 + .07 * bow + .012 * breath, 0, .015 * sway);
    head.position.copy(head0); head.rotation.set(.18 + .3 * bow, -.1, -.1 - .08 * bow);
    for (const [A, side] of [[L, -1], [R, 1]] as const) {
      // hands: hanging inside the sleeves (0) … forearms forward and out, palms up, open, as if setting something down (1)
      const o = open, heavy = 1 - .08 * breath;
      A.shoulder.rotation.set(-.12 - .3 * o, 0, side * (.06 + .42 * o));
      A.elbow.rotation.set(-(.25 + 1.05 * o) * heavy, side * -.2 * o, side * (.1 + .45 * o));
      A.wrist.rotation.set(-.1 - .3 * o, 0, side * -.08 * o);
      A.fingers.forEach((j, f) => { const curl = -(.5 - .4 * o + f * .05 * (1 - o)); j[0].rotation.x = curl * .6; j[1].rotation.x = curl * .9; j[2].rotation.x = curl * .7; });
      A.thumb.rotation.z = side * (.75 + .3 * o);
      A.sleeve.rotation.x = .28 * o;   // the sleeve's hem swings forward with the forearm
    }
  };
  pose();
  return {
    root, heart, ring, head,
    /** his hands open (0 … 1) and his head bows (0 … 1), slowly */
    act(o: number, b: number) { openTo = o; bowTo = b; },
    /** how much of him is there (0 … 1: he goes into the light) */
    show(k: number, now = false) { fadeTo = k; if (now) fade = k; },
    get shown() { return fade; },
    tick(dt: number) {
      t += dt; const k = 1 - Math.exp(-dt * W.slow); open += (openTo - open) * k; bow += (bowTo - bow) * k; pose();
      fade += (fadeTo - fade) * (1 - Math.exp(-dt * .9));
      body.position.y = Math.sin(t * .4) * .004 * H; ring.rotation.z += dt * .012;
      for (const m of mats) { m.transparent = true; m.opacity = (m === bowlMat ? .85 : 1) * fade; m.depthWrite = fade > .98; }
      root.visible = fade > .01;
    },
  };
}
export type CourtWarden = ReturnType<typeof buildCourtWarden>;
