import * as T from 'three';
import { sfx } from '../sfx';
import { glowTexture } from '../kit/letter-creature';
import type { Body } from '../kit/thing-world';
import type { Block } from '../kit/letter-blocks';
import { DARK_ECHO, GARDENER_AGAIN, WAY_ANSWERS, WAY_LENDS, WAY_LINES, WAY_OUT as W, type WayPlaceId } from '../worlds/first-words-way-out';

// The way out stays a puzzle (task PB1): what the world does at the dark way, the door and the gap when a word is wrong, when he waits, when he
// wanders, and when a place opens. The play (city/play.ts) decides what a made thing IS and calls this at five points: `fresh` before a right
// answer opens a place, `wrong` when nothing it has fits, `letters` when a word he lacks has fallen, `solved`, and `tick`. Nothing here opens a
// place, and nothing says what would. The places' tempers, times and lines are data (worlds/first-words-way-out.ts).

interface WayMember { holder: T.Group; inner: T.Group; creature: { pulse(): void } | null; body: Body; grow: unknown }
export interface WayThing { id: number; word: string; label?: string; props: Body['props']; facts: Record<string, number>; members: WayMember[]; gone: boolean }
export interface WayProblem { p: { id: WayPlaceId; at: [number, number, number]; block: [number, number, number, number] }; solved: boolean; /** what is drawn of it */ vis?: T.Object3D | null }
export interface WayOutNeeds {
  root: T.Object3D; camera: T.Camera; tier: 'low' | 'medium' | 'high';
  ground: () => number; zip: () => T.Vector3; walkable: (x: number, z: number) => boolean;
  /** two things joined into a third (city/join-place.ts): always a thought of its own */ pair?: (t: any) => boolean;
  problems: () => WayProblem[]; dark: () => T.ShaderMaterial | null; door: () => T.Group | null;
  modeOf: (t: any) => Body['mode']; unmake: (t: any) => void;
  /** (task PB1, PB1-R5) a word that only stands there (death, illness, grief, faith, a people, a war): no place plays with it, whole or in its letters */ still?: (t: WayThing | string) => boolean;
  /** Zip's line; somebody's line, from where they stand (none near: from `at`) */
  say: (line: string, secs: number) => void; person: (who: string, at: T.Vector3, line: string, secs: number) => void;
  /** a person's words he may borrow */ hear: (words: string[], line: string, from: T.Vector3) => void;
  /** the way is his to try: he has words, nothing shuts him in, nothing carries him */ free: () => boolean;
  talking: () => boolean; shake: (k: number) => void; ride: (p: T.Vector3 | null, yaw?: number) => void;
  /** the gardener has been met; where she is */ gardener: () => { met: boolean; at: T.Vector3 } | null;
  /** something goes over the edge (city/gap-edge.ts) */ stir: (k: number) => void;
  /** a wall comes or goes (the dark over the beds while it is shut; the door's two posts, once it is open) */ solid?: { add: (x0: number, x1: number, z0: number, z1: number) => unknown; remove: (h: any) => void };
}

const ease = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };

export function buildWayOut(n: WayOutNeeds) {
  const root = new T.Group(); root.name = 'way-out'; n.root.add(root);
  const g = () => n.ground(), v = (a: readonly number[]) => new T.Vector3(a[0], g() + a[1], a[2]);
  let clock = 0; const queue: { t: number; fn: () => void }[] = [], later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn });
  const place = (id: WayPlaceId) => n.problems().find(P => P.p.id === id), shut = (id: WayPlaceId) => !place(id)?.solved;
  const told = new Set<string>(), log: { t: number; place: string; what: string }[] = [];
  const note = (p: string, what: string) => { log.push({ t: +clock.toFixed(2), place: p, what }); if (log.length > 200) log.shift(); };
  /** the first of these he has not said yet */
  const once = (lines: string[], secs = 2.8) => { const l = lines.find(x => x && !told.has(x)); if (l) { told.add(l); n.say(l, secs); } };

  // ── what is seen: soft lights, puffs of the dark, petals on the wind ──
  const glow = (c: string, size: number, blending: T.Blending = T.AdditiveBlending) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending, opacity: 0 })); s.scale.setScalar(size); s.renderOrder = 8; root.add(s); return s; };
  const mote = glow('#ffe9a0', .55), moteCore = glow('#fffbe8', .16);
  const puffs = Array.from({ length: 14 }, () => ({ s: glow('#1a1226', .5, T.NormalBlending), t: 9, dur: 1, from: new T.Vector3(), go: new T.Vector3() })); let puffN = 0;
  const puff = (at: T.Vector3, go: T.Vector3, size: number, dur: number) => { const p = puffs[puffN++ % puffs.length]; p.t = 0; p.dur = dur; p.from.copy(at); p.go.copy(go); p.s.scale.setScalar(size); };
  const huff = (count: number, out = 1, from: readonly number[] = W.dark.mouth) => { for (let i = 0; i < count; i++) puff(v(from).add(new T.Vector3((Math.random() - .5) * 2.6, .4 + Math.random() * 1.6, 0)), new T.Vector3((Math.random() - .5) * .6, .5 + Math.random() * .5, (.5 + Math.random() * .7) * out), .7 + Math.random() * .6, .9 + Math.random() * .6); };
  // petals and leaves: one draw, each on its own way along a path
  const PN = n.tier === 'low' ? 36 : 64, leaf = new T.BufferGeometry(); leaf.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.075, .045, .012, 0, 0, 0, .085, 0, 0, -.075, 0, 0, .085, -.045, .012, 0], 3)); leaf.computeVertexNormals();
  const petals = new T.InstancedMesh(leaf, new T.MeshBasicMaterial({ side: T.DoubleSide }), PN); petals.frustumCulled = false; petals.name = 'way-petals'; root.add(petals); { const c = new T.Color(); for (let i = 0; i < PN; i++) petals.setColorAt(i, c.set(['#ffc2dd', '#ffe0a8', '#fff2e2', '#a9d08a'][i % 4])); }
  const fl = Array.from({ length: PN }, () => ({ path: null as T.CatmullRomCurve3 | null, t: 0, dur: 1, o: new T.Vector3(), p: 0 })), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), zero = new T.Matrix4().makeScale(0, 0, 0); let flN = 0;
  /** a breath of wind that can be seen: `count` petals along `pts`, spread `wide` metres */
  function wind(pts: T.Vector3[], count: number, secs: number, wide = .5) { const path = new T.CatmullRomCurve3(pts); for (let i = 0; i < count; i++) { const f = fl[flN++ % PN]; f.path = path; f.t = -i / count * secs * .6; f.dur = secs * (.8 + Math.random() * .4); f.o.set((Math.random() - .5) * wide * 2, (Math.random() - .5) * Math.min(.5, wide), (Math.random() - .5) * wide); f.p = Math.random() * 6.3; } sfx.air(); }

  // ── the dark: its smoke keeps off light (three round holes: his own small light, what was made, the light that strays), and stands open to the eye while a bell rings in it ──
  const holes = [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)], U = { uL: { value: holes }, uOpen: { value: 0 }, uPuff: { value: 0 } }; let dressed: T.ShaderMaterial | null = null;
  function dressDark(m: T.ShaderMaterial) {
    // (TN1: its back and its top edge stood out behind the gate) it is drawn to the clear way under the gate, and under the roof
    const A = W.dark.gate, R = W.dark.roof, half = new T.Vector3((A.x[1] - A.x[0]) / 2, A.high / 2, (A.z[1] - A.z[0]) / 2), mid = new T.Vector3((A.x[0] + A.x[1]) / 2, A.high / 2, (A.z[0] + A.z[1]) / 2), box = place('dark')!.vis as T.Mesh | null | undefined;
    if (box?.isMesh) { box.geometry.dispose(); box.geometry = new T.BoxGeometry(half.x * 2, half.y * 2, half.z * 2); box.position.set(mid.x, g() + mid.y, mid.z); (m.uniforms.uH.value as T.Vector3).copy(half); }
    dressed = m; Object.assign(m.uniforms, U, { uMid: { value: mid }, uAway: { value: 1 } /* (task ST2) */ }); const was = m.fragmentShader, n1 = (x: number) => x.toFixed(3);
    m.fragmentShader = was.replace('uniform float uT, uClear;', `uniform float uT, uClear, uOpen, uPuff, uAway; uniform vec3 uMid; uniform vec4 uL[3]; vec3 glint(vec3 o, vec3 v){ /* (task ST2) the door's light, a long way in: there is somewhere to go */ if (v.z > -.05) return vec3(0.); vec3 q = o + v * ((${n1(W.dark.glint.at[2])} - uMid.z - o.z) / v.z) + uMid - vec3(${n1(W.dark.glint.at[0])}, ${n1(W.dark.glint.at[1])}, 0.); float r = q.x * q.x / ${n1(W.dark.glint.wide ** 2)} + q.y * q.y / ${n1(W.dark.glint.tall ** 2)}; return vec3(1., .68, .34) * (exp(-r * 2.2) * .5 + exp(-r * .45) * .16) * (${n1(W.dark.glint.k)} + .12 * sin(uT * 1.1)) * (1. - uClear); } float under(float x){ return ${n1(R.at0)} + ${n1(R.rise)} * clamp(x, ${n1(R.x[0])}, ${n1(R.x[1])}) + max(0., max(${n1(R.x[0])} - x, x - ${n1(R.x[1])})) * 8.; } vec2 kept(vec3 p, float s){ float a = 1., w = 0.; for (int j = 0; j < 3; j++) { float d = distance(p, uL[j].xyz) + (s - .5) * .7, r = max(.001, uL[j].w); a *= mix(1., smoothstep(.45, 1., d / r), step(.01, uL[j].w)); w += step(.01, uL[j].w) * exp(-d * d / (r * r) * 1.6); } return vec2(a, w); }`)
      .replace('seen = 1., lit = 0.;', 'seen = 1., lit = 0., warm = 0.;')
      .replace('float k = 1. - exp(-dens * st);', 'vec2 kp = kept(p + uMid, s); dens *= kp.x * uAway * (1. - .93 * uOpen) * (1. + uPuff * .6); warm += seen * kp.y * st * smoothstep(.3, .8, s); float k = 1. - exp(-dens * st);')
      .replace('clamp(lit * 1.3, 0., 1.)), a);', 'clamp(lit * 1.3, 0., 1.)) + vec3(1., .66, .3) * min(.55, warm * .5) * (1. - uClear) + glint(s0, v), a);')
      .replace('smoothstep(.2, 2.6, uH.z', 'smoothstep(.1, 1.3, uH.z').replace('smoothstep(0., 1.5, uH.y - p.y', 'smoothstep(0., .9, min(uH.y - p.y, under(p.x + uMid.x) - p.y - uMid.y)').replace('smoothstep(.18, .8, s) * 5.', 'smoothstep(.18, .8, s) * 8.');
    if (m.fragmentShader.split('uOpen').length < 3 || !['min(.55, warm', 'kept(p + uMid', 'smoothstep(.1, 1.3, uH.z', 'min(uH.y - p.y, under(', 's) * 8.'].every(x => m.fragmentShader.includes(x))) console.warn('[way-out] the dark\'s shader has changed: it is not drawn as it should be'); m.needsUpdate = true; spreadDark(m);
  }
  // beside the gate (JG1): the same smoke over the beds and out over the sky, thinner from front to back and so thicker in itself; one clock, one light, one breath with the middle
  const wings2: T.Mesh<T.BoxGeometry, T.ShaderMaterial>[] = [];
  function spreadDark(m: T.ShaderMaterial) {
    const S = W.dark.wings, h = S.high, [z0, z1] = S.z;   // (mend 25 Dec)
    for (const [x0, x1] of S.x) {
      const half = new T.Vector3((x1 - x0) / 2, h / 2, (z1 - z0) / 2), frag = m.fragmentShader.replace('smoothstep(.1, 1.3, uH.z', 'smoothstep(.1, 1.1, uH.z').replace('smoothstep(0., .9, min(', 'smoothstep(0., 1.5, min(')   // (mend 25 Dec)
        .replace('smoothstep(.18, .8, s) * 8.', 'smoothstep(.18, .8, s) * 8. * mix(1., smoothstep(0., 1.8, p.y + uMid.y + (s - .5) * 1.6), smoothstep(8.7, 9.3, abs(p.x + uMid.x)))' /* (past the rails it has no floor to stand on: it frays below) */);
      const q = new T.Mesh(new T.BoxGeometry(half.x * 2, h, half.z * 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, vertexShader: m.vertexShader, fragmentShader: frag, uniforms: { ...U, uT: m.uniforms.uT, uClear: m.uniforms.uClear, uH: { value: half }, uMid: { value: new T.Vector3((x0 + x1) / 2, h / 2, (z0 + z1) / 2) }, uAway: { value: 1 } /* (task ST2) */ } }));
      q.position.set((x0 + x1) / 2, g() + h / 2, (z0 + z1) / 2); q.renderOrder = 7; q.name = 'dark-over-the-beds'; q.material.userData.smoke = 1; /* (task ST2) it is drawn in depth already: the court's dresser (court-paint.ts restyleVeil) took it for the old flat veil and painted nested arches on it */ root.add(q); wings2.push(q);
    }
  }
  /** (task ST2, SB3's find) the lens behind him goes into the smoke, or past it, when he stands before it and looks back into the court: then it hangs between the lens and the whole court, which was black. It is gone from there; from the court's side it stands as ever */
  const away = (q: { uniforms: Record<string, T.IUniform> }) => { const front = (q.uniforms.uMid.value as T.Vector3).z + (q.uniforms.uH.value as T.Vector3).z; q.uniforms.uAway.value = T.MathUtils.smoothstep(n.camera.position.z, front - .1, front + .5); };   // (task ST2)
  function tickWings(m: T.ShaderMaterial) { away(m); for (const q of wings2) away(q.material); /* (task ST2) */ const e = n.camera.position; for (const q of wings2) { q.visible = m.uniforms.uClear.value < 1; const H = q.material.uniforms.uH.value as T.Vector3, p = q.position, within = Math.abs(e.x - p.x) < H.x && Math.abs(e.y - p.y) < H.y && Math.abs(e.z - p.z) < H.z; q.material.side = within ? T.BackSide : T.FrontSide; q.material.depthTest = !within; } }
  const local = (at: T.Vector3, i: number, r: number) => { holes[i].set(at.x, at.y - g(), at.z, r); };
  let wallsT = 0, wallsFor = 1, breath = 0; const walls = (secs: number) => { wallsT = secs; wallsFor = secs; };
  // what it kept: a hat, and the arcade's own small lamps, which nobody has seen lit for a while
  const hat = new T.Group(); { const m = new T.MeshLambertMaterial({ color: '#d9a35f' }), band = new T.MeshLambertMaterial({ color: '#8c3f52' }); const brim = new T.Mesh(new T.CylinderGeometry(.24, .25, .025, 20), m), top = new T.Mesh(new T.CylinderGeometry(.12, .145, .14, 16), m), b = new T.Mesh(new T.CylinderGeometry(.15, .152, .04, 16), band); top.position.y = .08; b.position.y = .035; hat.add(brim, top, b); hat.visible = false; hat.name = 'kept-hat'; root.add(hat); }
  const lamps: { ball: T.Mesh; halo: T.Sprite; at: number }[] = []; let litAt = -1;
  function buildLamps() { const b = place('dark')!.p.block; for (const [i, z] of [b[3] - .35, (b[2] + b[3]) / 2, b[2] + .35].entries()) for (const x of [b[0] + .55, b[1] - .55]) {
    const ball = new T.Mesh(new T.SphereGeometry(.085, 14, 10), new T.MeshBasicMaterial({ color: '#5a4a44' })), cord = new T.Mesh(new T.CylinderGeometry(.008, .008, .9, 4), new T.MeshBasicMaterial({ color: '#4a3a3c' })); ball.position.set(x, g() + 2.35, z); cord.position.y = .5; ball.add(cord); root.add(ball); const halo = glow('#ffc878', 1.5); halo.position.copy(ball.position); lamps.push({ ball, halo, at: .5 + i * .45 }); } }

  // ── the door: a bird who does not care for doors. (task PB1, PB1-R3: the star's dent and the two strips of light hung on the old leaf, which WL2's door hides; they went. Its seam is the light, and a breath of wind stirs its latch and charms) ──
  let slits: { m: T.Mesh; y: number }[] = [], slitT = 0, dent: T.Mesh | null = null, doorIs: T.Group | null = null;
  function dressDoor(D: T.Group) {
    doorIs = D; const L = D.userData.leaf as T.Object3D | undefined; if (!L) return;
    const sh = new T.Shape(), R = W.door.dent.r; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? R * .46 : R; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    // (pressed in: a dark floor, a lighter lip on the side the light falls from)
    dent = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: '#3b2f45', polygonOffset: true, polygonOffsetFactor: -2 })); dent.name = 'door-star-dent'; const lip = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: '#c9b4cf', polygonOffset: true, polygonOffsetFactor: -1 })); lip.scale.setScalar(1.12); lip.position.set(.008, -.012, -.002); dent.add(lip);
    dent.position.set(W.door.dent.at[0], W.door.dent.at[1], .085); L.add(dent);
    for (const y of [W.door.slits.over, W.door.slits.under]) { const m = new T.Mesh(new T.PlaneGeometry(W.door.slits.wide, .16), new T.MeshBasicMaterial({ map: glowTexture(), color: '#ffe3ae', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); m.position.set(W.door.slits.wide / 2, y, .1); m.name = 'door-slit'; L.add(m); slits.push({ m, y }); }
  }
  const bird = new T.Group(); const wings: T.Mesh[] = []; { const coat = new T.MeshLambertMaterial({ color: '#e98b5a' }), pale = new T.MeshLambertMaterial({ color: '#fff0d8' }), dark = new T.MeshLambertMaterial({ color: '#4a3550' }); const ball = (r: number, m: T.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const b = new T.Mesh(new T.SphereGeometry(r, 14, 10), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); bird.add(b); return b; };
    ball(.085, coat, 0, .1, 0, .9, .95, 1.2); ball(.07, pale, 0, .085, .03, .85, .85, 1); ball(.06, coat, 0, .19, .06); ball(.011, dark, .035, .2, .105); ball(.011, dark, -.035, .2, .105); const beak = new T.Mesh(new T.ConeGeometry(.017, .05, 6), dark); beak.rotation.x = Math.PI / 2; beak.position.set(0, .185, .135); bird.add(beak); const tail = new T.Mesh(new T.BoxGeometry(.05, .012, .13), dark); tail.position.set(0, .11, -.14); tail.rotation.x = .25; bird.add(tail);
    for (const s of [-1, 1]) { const w = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ color: '#c9683f', side: T.DoubleSide })); w.geometry.setAttribute('position', new T.Float32BufferAttribute([0, 0, .06, s * .24, 0, -.05, 0, 0, -.08], 3)); w.geometry.computeVertexNormals(); w.position.set(s * .05, .13, 0); bird.add(w); wings.push(w); } bird.visible = false; bird.name = 'door-bird'; root.add(bird); }
  let birdT = -1; const birdPath = new T.CatmullRomCurve3([new T.Vector3()], false); let birdOff: T.CatmullRomCurve3 | null = null;
  function sendBird() { if (birdT >= 0) return; const p = v(W.door.perch); birdPath.points = [p.clone().add(new T.Vector3(4.5, 3.2, 6)), p.clone().add(new T.Vector3(1.6, 1.3, 2.4)), p]; birdPath.updateArcLengths(); birdOff = new T.CatmullRomCurve3([p, p.clone().add(new T.Vector3(-.25, .35, -.5)), p.clone().add(new T.Vector3(-.4, -.5, -2.2)), p.clone().add(new T.Vector3(1.5, .8, -7))]); birdT = 0; }

  // ── ideas: what has opened something is known now, and is not the way through the next place, in that word or another for the same thought ──
  const key = (t: { word: string; label?: string; facts: Record<string, number>; members: unknown[] }) => { const f = t.facts; if (n.pair?.(t)) return 'pair:' + (t.label ?? t.word); return [t.word, (f.count ?? t.members.length) >= 3 ? 'many' : '', f.long ? 'long' : '', f.tiny ? 'tiny' : '', f.big ? 'big' : ''].filter(Boolean).join('+'); };
  const known = new Map<string, string>(), goes = new Map<string, number>(), asked = new Set<string>(), hadBefore = new Set<string>();
  let sinceNew = 0;
  /** (s at a place, unsolved; what help has come there) */
  const at = { dark: { here: 0, step: 0, round: 0 }, door: { here: 0, step: 0, round: 0 }, gap: { here: 0, step: 0, round: 0 } } as Record<WayPlaceId, { here: number; step: number; round: number }>;
  const touched = (id: WayPlaceId) => { const A = at[id]; A.here = Math.min(A.here, W.stuck.tried); if (A.step >= 3) A.step = 1; sinceNew = 0; };

  // ── what a thing does at a place, in steps of the game's clock ──
  const acts: { t: WayThing; m: WayMember; k: number; w: number; on: boolean; scale: T.Vector3; step: (k: number, dt: number) => boolean }[] = [];
  const busy = (t: WayThing) => acts.some(a => a.t === t);
  /** `w`: s before it begins; it is let come whole first */
  function act(t: WayThing, m: WayMember, w: number, step: (k: number, dt: number) => boolean) { acts.push({ t, m, k: 0, w, on: false, scale: m.inner.scale.clone(), step }); }
  const own = (m: WayMember) => { m.body.mode = 'owned'; m.body.vel.set(0, 0, 0); };
  const back = (t: WayThing, m: WayMember, to: T.Vector3) => { m.body.home.copy(to); m.body.vel.set(0, 0, 0); m.body.landed = false; m.body.mode = n.modeOf(t); m.holder.rotation.x = m.holder.rotation.z = 0; };
  /** a free spot beside him, on the side of the picture with room, a little toward the place: where a thing comes to rest and is seen */
  function beside(id: WayPlaceId, r: number, i = 0) {
    const z = n.zip(), P = place(id)!.p, ax = P.at[0] - z.x, az = P.at[2] - z.z, l = Math.hypot(ax, az) || 1, fx = ax / l, fz = az / l, d = Math.max(1.25, r + .75);
    for (const [s, f] of [[1, .5], [-1, .5], [1, -.1], [-1, -.1], [1.5, .3], [-1.5, .3], [.6, -1], [-.6, -1]] as const) { const x = z.x - fz * s * (d + (i % 12) * .5) + fx * f, q = z.z + fx * s * (d + (i % 12) * .5) + fz * f; if (n.walkable(x, q) && !n.problems().some(Q => !Q.solved && x > Q.p.block[0] - r * .6 && x < Q.p.block[1] + r * .6 && q > Q.p.block[2] - r * .6 && q < Q.p.block[3] + r * .6)) return new T.Vector3(x, g(), q); }
    return new T.Vector3(z.x - fx * .9, g(), z.z - fz * .9);
  }
  /** (task PB1, PB1-R6) s between two of many: all of them go, and twenty take no longer than twelve did */
  const apart = (t: WayThing, s: number) => Math.min(s, 12 * s / Math.max(1, t.members.length));
  /** the last of them over the edge takes the thing with it, whichever that is */
  const gone = (t: WayThing, m: WayMember) => { m.holder.visible = false; if (!acts.some(a => a.t === t && a.m !== m)) later(0, () => { if (!t.gone) n.unmake(t); }); };
  const weight = (t: WayThing) => t.props.weight ?? .5, airy = (t: WayThing) => (t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5 || weight(t) < .3;

  /** the dark has it, turns it over, does not want it, and rolls it out again to where he can see it */
  function swallow(t: WayThing, line: string) {
    const D = W.dark.swallow, k = key(t), had = hadBefore.has(k), keep = had ? D.known : D.keep, heavy = weight(t) >= .7, up = airy(t); hadBefore.add(k); note('dark', 'takes ' + t.word);
    t.members.forEach((m, i) => { const w = D.wait + i * apart(t, .1), inside = v(W.dark.inside).add(new T.Vector3((i % 3 - 1) * .5, 0, 0)), from = new T.Vector3(), mouth = v(W.dark.mouth).add(new T.Vector3((i % 3 - 1) * .5, 0, .1)), to = new T.Vector3(), two = heavy ? .55 : 0; let stage = 0;
      act(t, m, w, k => {
        if (stage === 0) { stage = 1; own(m); from.copy(m.holder.position); if (!i) sfx.whisper(); }
        const a = (k - w) / D.in; if (a < 1) { const e = a * a; m.holder.position.lerpVectors(from, inside, e); m.holder.position.y += Math.sin(e * Math.PI) * .25; m.inner.scale.copy(acts.find(x => x.m === m)!.scale).multiplyScalar(1 - .55 * e); m.holder.rotation.z = e * .5; return false; }
        if (stage === 1) { stage = 2; m.holder.visible = false; breath = 1; if (!i) { sfx.hum(.4); note('dark', 'quiet'); } }
        const b = k - w - D.in - keep; if (b < 0) return false;
        if (stage === 2) { stage = 3; m.holder.visible = true; to.copy(beside('dark', m.body.radius, i)); if (!i) { if (heavy) sfx.rumble(.35); huff(5); } }
        // (a heavy one sticks at the mouth, is thought better of, and comes with the second push)
        if (two && b < two) { const e = ease(b / two); m.holder.position.lerpVectors(inside, mouth, e * .75); m.holder.rotation.z = Math.sin(b * 40) * .03; return false; }
        if (stage === 3) { stage = 4; if (!i) { sfx.boing(); huff(heavy ? 9 : 6); breath = 1; } }
        const c = Math.min(1, (b - two) / D.out), e = 1 - (1 - c) * (1 - c), start = up ? mouth.clone().setY(g() + 2.9) : mouth; m.holder.position.lerpVectors(start, to, e); m.holder.position.y = (up ? T.MathUtils.lerp(start.y, g() + m.body.hoverH * .8, e) : g()) + Math.sin(c * Math.PI) * (heavy ? .18 : .7);
        m.inner.scale.copy(acts.find(x => x.m === m)!.scale).multiplyScalar(.45 + .55 * e); m.holder.rotation.z = (1 - e) * (up ? 5 : 2.4); if (c < 1) return false;
        back(t, m, to); if (!i) { if (heavy) sfx.thud(); note('dark', 'gives back ' + t.word); later(D.huff, () => { huff(3); sfx.air(); if (shut('dark')) once(line ? [line] : WAY_LINES.dark.wrong); }); } return true; }); });
  }
  /** it goes up to the door and knocks; the door knocks back, once more than it did */
  function knocks(t: WayThing, line: string, high = false) {
    const D = W.door.knock, heavy = weight(t) >= .7; note('door', t.word + ' knocks');
    t.members.forEach((m, i) => { const w = D.wait + i * apart(t, .12), from = new T.Vector3(), front = new T.Vector3(1.75 + (i * .37 + .55) % 1.5, high ? g() + 2.62 : g() + (airy(t) ? .9 : 0), -10.62 + m.body.radius * .8), to = new T.Vector3(); let stage = 0, done = 0; const theirs = D.theirs, hit = .34;
      act(t, m, w, k => {
        if (!stage) { stage = 1; own(m); from.copy(m.holder.position); front.z = Math.min(from.z, front.z); }
        const a = (k - w) / D.up; if (a < 1) { const e = ease(a); m.holder.position.lerpVectors(from, front, e); m.holder.position.y += Math.sin(e * Math.PI) * .3; return false; }
        const b = k - w - D.up; if (b < theirs * hit) { const f = (b / hit) % 1; m.holder.position.z = front.z + Math.sin(f * Math.PI) * .22; m.holder.rotation.x = -Math.sin(f * Math.PI) * .12; if (!i && Math.floor(b / hit) >= done) { done++; if (heavy) sfx.thud(); else sfx.knock(.55); n.shake(heavy ? .5 : .18); } return false; }
        if (stage === 1) { stage = 2; if (!i) { for (let j = 0; j <= theirs; j++) later(D.pause + j * D.gap, () => { if (!shut('door')) return; sfx.knock(.85); n.shake(.3); }); note('door', 'knocks back'); later(D.pause + (theirs + 1) * D.gap + .5, () => { if (shut('door')) once(line ? [line] : WAY_LINES.door.wrong); }); } to.copy(beside('door', m.body.radius, i)); from.copy(m.holder.position); }
        const c = (b - theirs * hit - D.pause - (theirs + 1) * D.gap) / D.back; if (c < 0) return false; const e = ease(c); m.holder.position.lerpVectors(from, to, e); m.holder.position.y += Math.sin(Math.min(1, c) * Math.PI) * .25; m.holder.rotation.x = 0; if (c < 1) return false; back(t, m, to); return true; }); });
  }
  /** over the edge: it hangs there until it notices. What is light comes back up on the air; what is heavy is a long time falling; a light shows how deep it is; what lives has a look and thinks better of it; a bell is answered */
  function over(t: WayThing, line: string) {
    const G = W.gap, O = G.over, lit = (t.props.lights ?? 0) >= .5 || (t.props.burns ?? 0) >= .5, lives = (t.props.alive ?? 0) >= .6 || t.members.some(m => m.body.mode === 'follow'), rings = (t.props.rings ?? 0) >= .5, light = airy(t) || weight(t) < .45;
    if (rings) { note('gap', 'answered from the far side'); t.members[0].creature?.pulse(); sfx.bellAt(440, .5); G.echo.forEach((s, i) => later(O.wait + s, () => sfx.bellAt(440 * (i ? 1.5 : 1), .22 - i * .07))); later(O.wait + G.echo[1] + .9, () => once([WAY_LINES.gap.echo])); return; }
    note('gap', t.word + (lives && !airy(t) ? ' looks over' : lit ? ' sinks' : light ? ' is blown back' : ' falls'));
    t.members.forEach((m, i) => { const w = O.wait + i * apart(t, .16), from = new T.Vector3(), lipAt = new T.Vector3(2.5 + (i % 3 - 1) * .55, g(), -11.8), out = new T.Vector3(lipAt.x + .1, g() + .75, -13.3 - (i % 2) * .5), to = new T.Vector3(), low = new T.Vector3(); let stage = 0;
      act(t, m, w, (k, dt) => {
        if (!stage) { stage = 1; own(m); from.copy(m.holder.position); }
        const a = (k - w) / O.up; if (a < 1) { const e = ease(a); m.holder.position.lerpVectors(from, lipAt, e); m.holder.position.y += Math.sin(e * Math.PI) * .3; return false; }
        let b = k - w - O.up;
        if (lives && !airy(t)) { // it leans, looks a long way down, and comes back a good deal faster
          if (b < 1.5) { m.holder.rotation.x = -ease(b / .7) * .32; m.holder.position.z = lipAt.z + Math.sin(b * 22) * .006; return false; } if (stage === 1) { stage = 2; to.copy(beside('gap', m.body.radius, i)); from.copy(m.holder.position); if (!i) { sfx.hmm(); once(WAY_LINES.gap.airy); } }
          const e = ease((b - 1.5) / .45); m.holder.rotation.x = -(1 - e) * .32; m.holder.position.lerpVectors(from, to, e); if (e < 1) return false; back(t, m, to); return true; }
        const c = b / O.out; if (c < 1) { m.holder.position.lerpVectors(lipAt, out, c); m.holder.position.y += Math.sin(c * Math.PI * .5) * .35; return false; }
        b -= O.out; if (b < O.hang) { m.holder.position.y = out.y + .35 + Math.sin(b * 14) * .02; return false; } b -= O.hang;
        if (stage === 1) { stage = 2; from.copy(m.holder.position); low.copy(from).setY(from.y - G.lift.fall); if (!i) { sfx.whoosh(); n.stir(1); } }
        if (lit) { const e = Math.min(1, b / G.sink.secs); m.holder.position.y = from.y - G.sink.to * e * (.4 + .6 * e); m.holder.position.x = from.x + Math.sin(b * 1.6) * .35; m.holder.rotation.y += dt * 1.4; if (e < 1) return false; if (!i) once([WAY_LINES.gap.light]); gone(t, m); return true; }
        if (light) { const L = G.lift; if (b < L.down) { const e = b / L.down; m.holder.position.lerpVectors(from, low, e * e); m.holder.rotation.z = e * 1.2; return false; } b -= L.down;
          if (b < L.up) { const e = ease(b / L.up); m.holder.position.lerpVectors(low, from, e); m.holder.position.y += e * 1.3; m.holder.position.x += Math.sin(b * 7) * .3; m.holder.rotation.z = 1.2 + b * 7; if (stage === 2) { stage = 3; if (!i) { sfx.air(); wind([new T.Vector3(2.2, g() - 5, -13.4), new T.Vector3(2.5, g() - 1, -13.2), new T.Vector3(2.6, g() + 2.4, -12.4), new T.Vector3(2.2, g() + 2.2, -9)], 14, 2.2, .7); } } return false; }
          b -= L.up; if (stage === 3) { stage = 4; to.copy(beside('gap', m.body.radius, i)); from.copy(m.holder.position); if (!i) once(line ? [line] : WAY_LINES.gap.airy); } const e = ease(b / L.back); m.holder.position.lerpVectors(from, to.clone().setY(g() + (airy(t) ? m.body.hoverH * .8 : 0)), e); m.holder.rotation.z = (1.2 + G.lift.up * 7) * (1 - e); if (b < L.back) return false; back(t, m, to); return true; }
        m.holder.position.y = from.y - 4.9 * b * b; m.holder.rotation.z = b * .7; m.holder.rotation.x = b * .4; if (stage === 2 && b > 0) { stage = 3; if (!i) { later(G.drop.line, () => once([WAY_LINES.gap.heavy])); later(G.drop.sound, () => { sfx.knock(.12); note('gap', 'a small sound, far down'); }); } } if (b < G.drop.secs) return false; gone(t, m); return true; }); });
  }
  let tug = -1; const tugFrom = new T.Vector3();
  /** what is known already does something, and not the whole of it */
  function partly(id: WayPlaceId, how: string, t: WayThing, nth: number) {
    note(id, `${t.word}: known already (${nth})`);
    if (id === 'dark') { walls(W.dark.walls[Math.min(nth, W.dark.walls.length) - 1]); sfx.ghostHum(196, .8); sfx.bellAt(392, .16, .45); later(1.1, () => { if (shut('dark')) once(WAY_LINES.dark.again); }); }
    else if (id === 'door') { if (how === 'sing') { for (let i = 0; i < 5; i++) later(.25 + i * .16, () => { sfx.tick(); n.shake(.22); }); later(1.2, () => sfx.latch()); } else knocks(t, '', how === 'latch'); later(how === 'sing' ? 1.8 : 4.2, () => { if (shut('door')) once([WAY_LINES.door.again[how]]); }); }
    else { tug = 0; tugFrom.copy(n.zip()); sfx.whoosh(); n.stir(1); later(W.gap.tug.secs + .2, () => { if (shut('gap')) once([WAY_LINES.gap.again]); }); }
  }

  // ── what the world does for somebody who stays ──
  function help(id: WayPlaceId, step: number) {
    note(id, `help ${step}`); const G = g(), near = (x: number, y: number, z: number) => new T.Vector3(x, G + y, z);
    if (step === 3) { const L = WAY_LENDS[id], from = place(id)!.p.at, spot = near(from[0] + 2.2, 0, id === 'dark' ? -1.6 : -8.9); if (n.talking()) { at[id].here -= 3; at[id].step = 2; return; } n.person(L.who, spot, L.line, 5.5); later(.6, () => n.hear(L.words, L.line, spot.clone().setY(G + 1.8))); return; }
    if (id === 'dark') { strayT = 0; stray.points = (step === 1 ? W.dark.strays : W.dark.through).map(p => v(p)); stray.updateArcLengths(); strayFor = step === 1 ? 9 : 7; }
    else if (id === 'door') { if (step === 1) { wind([near(2.2, 1.6, -7.4), near(2.5, 2.3, -9.8), near(2.5, 2.42, -10.95), near(2.6, 2.6, -13)], 14, 2.8, .45); wind([near(2.9, .5, -8), near(2.6, .1, -10), near(2.5, .07, -10.95), near(2.4, .05, -12)], 9, 2.8, .4); later(1.1, () => { if (shut('door')) n.shake(.2); }); } else { sendBird(); later(3.1, () => { if (shut('door')) { sfx.tick(); n.shake(.12); } }); } }
    else if (step === 1) { wind([near(2.4, .9, -8.2), near(2.5, .7, -11.4), near(2.5, -1.2, -13), near(2.5, 1.2, -15.4), near(2.5, .9, -18.6)], 20, 4.2, .6); n.stir(.6); }
    else { flockT = 0; sfx.swell(.6); n.stir(1); }
  }
  // the small light that strays; the birds that cross in a line, one behind another
  let strayT = -1, strayFor = 9; const stray = new T.CatmullRomCurve3([new T.Vector3(), new T.Vector3(0, 0, 1)]);
  let flockT = -1; const flockWing = new T.BufferGeometry(); flockWing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.12, 0, 0, .16, -.55, .16, .08, 0, 0, .16, 0, 0, -.12, .55, .16, .08], 3)); flockWing.computeVertexNormals();
  const flock = new T.InstancedMesh(flockWing, new T.MeshBasicMaterial({ color: '#fff4e4', side: T.DoubleSide }), W.gap.birds); flock.frustumCulled = false; flock.visible = false; flock.name = 'gap-line-of-birds'; root.add(flock);
  let gardenT = 0, gardenN = 0, gardenLeft = false, wanderT = 0; const was = new T.Vector3(1e6, 0, 0); let speed = 0, bumpAt = -9, bumps = 0;

  const api = {
    root, log, get walls() { return U.uOpen.value; }, get tugging() { return tug >= 0; }, get counts() { return { known: Object.fromEntries(known), here: Object.fromEntries(Object.entries(at).map(([k, a]) => [k, { here: +a.here.toFixed(1), step: a.step }])) }; },
    /** an idea has opened something (the shell counts) */
    used(where: string, t: { word: string; facts: Record<string, number>; members: unknown[] }, how = where) { const k = key(t), idea = n.pair?.(t) ? undefined : W.thought[how]; if (idea && !known.has('~' + idea)) known.set('~' + idea, where); if (!known.has(k)) known.set(k, where); },
    /** a saved game comes back: [place, how it was opened]. The ideas are known again, and what the dark had kept is in the court, its lamps lit; no sound, no line */   // (task SV1)
    restore(by: [string, string][]) {   // (task SV1)
      for (const [where, how] of by) { const idea = W.thought[how]; if (idea && !known.has('~' + idea)) known.set('~' + idea, where); if (where !== 'dark') continue;   // (task SV1)
        if (!lamps.length) buildLamps(); for (const l of lamps) l.at = -9; litAt = clock; hat.visible = true; hatT = 1.09; }   // (task SV1)
    },   // (task SV1)
    /** (asked before a right answer opens a place) false: this very idea has opened something already, and the place answers it by half */
    fresh(id: WayPlaceId, how: string, t: WayThing) {
      const k = key(t), idea = n.pair?.(t) ? undefined : W.thought[how]; if (!known.has(k) && !(idea && known.has('~' + idea))) return true;   // 
      const one = id + t.id; if (asked.has(one)) return false; asked.add(one); if (id === 'dark' && how === 'echo' && wallsT <= 0) breath = 1;
      const nth = (goes.get(id) ?? 0) + 1; goes.set(id, nth); touched(id); if (nth > 1) { const A = at[id]; A.here = Math.max(A.here, W.stuck.after[Math.min(2, A.step)] - 5); }
      partly(id, how, t, nth); return false;
    },
    /** (a bell strikes again by itself) the dark's walls stand there for as long as it rings; nothing is counted */
    ringsAgain(id: WayPlaceId) { if (id === 'dark' && wallsT <= 0) walls(.7); },
    /** nothing this thing has fits: the place answers it. false: not taken here (it is at it already) */
    wrong(id: WayPlaceId, t: WayThing, line: string | null) { if (busy(t) || n.still?.(t) /* (task PB1, PB1-R5) left in peace, and nothing is said */) return true; touched(id); if (id === 'dark') swallow(t, line ?? ''); else if (id === 'door') knocks(t, line ?? ''); else { if ((t.props.spans ?? 0) >= .3) return false; over(t, line ?? ''); } return true; },
    /** a word he lacks has fallen near a place: the dark has its letters too, one after another, and puts them back as they were */
    letters(bs: Block[], said = '') {
      if (said && n.still?.(said)) return;   // (task PB1, PB1-R5)
      const z = n.zip(), id = (['dark', 'door'] as const).find(q => shut(q) && Math.hypot(z.x - place(q)!.p.at[0], z.z - place(q)!.p.at[2]) < W.near[q] + .4); if (!id || !n.free()) return; touched(id); const L = W.dark.letters;
      if (id === 'door') { later(1.6, () => { if (!shut('door')) return; for (let j = 0; j < Math.min(4, Math.max(2, Math.ceil(bs.length / 3))); j++) later(j * .2, () => { sfx.knock(.8); n.shake(.28); }); note('door', 'knocks back at the letters'); }); return; }
      const homes = bs.map(b => b.slot ? { ...b.slot } : { x: b.m.position.x, z: b.m.position.z }); note('dark', 'breathes the letters in');
      bs.forEach((b, i) => { later(L.wait + i * L.step, () => { if (!shut('dark')) return; if (!i) sfx.whisper(); b.to = v(W.dark.inside).add(new T.Vector3((i % 4 - 1.5) * .4, .5, 0)); b.rest = false; b.slot = null; });
        later(L.wait + bs.length * L.step + .7 + L.keep + i * L.step, () => { if (!b.to) return; if (!i) { huff(6); sfx.scatter(); breath = 1; note('dark', 'puts the letters back'); } b.to = null; b.v.set((homes[i].x - b.m.position.x) * .6, 2.4, (homes[i].z - b.m.position.z) * .6); b.slot = homes[i]; b.rest = false; b.idle = 0; if (i === bs.length - 1) later(1.3, () => { if (shut('dark')) once(WAY_LINES.dark.wrong); }); }); });
    },
    /** (JG1's leap calls it: window.__vlLeapTurned) the wind has stopped him in the air and takes him home. What did it is seen, and once he is down he says what he makes of it; past any other edge nothing is said */
    turned(by: 'dark' | 'gap' | 'edge', p: { x: number; y: number; z: number }) {
      if (clock - blownAt < 2.5 || by === 'edge' || !shut(by)) return; blownAt = clock; const G = g(); touched(by); note(by, 'turns him back in the air');
      if (by === 'dark') { bumpAt = clock; huff(9, 1.4, [p.x, Math.max(0, p.y - G - .4), Math.min(p.z, W.dark.wings.z[1] + .1)]); breath = 1; sfx.air(); }
      else { n.stir(1); wind([new T.Vector3(p.x, G - 4, p.z - 1.2), new T.Vector3(p.x, p.y + .4, p.z - .5), new T.Vector3((p.x + 2.5) / 2, G + 2.2, -11), new T.Vector3(2.2, G + 1.4, -7.5)], 18, 2, .8); }
      later(1.5, () => { if (shut(by) && !n.talking()) once(WAY_LINES[by].turned, 2.4); });
    },
    /** he calls into it, and the end of it comes back smaller */
    called() { later(1.35, () => { if (shut('dark')) { n.person('Dark', v(W.dark.inside).setY(g() + 1.5), DARK_ECHO, 1.8); breath = 1; } }); },
    solved(id: WayPlaceId, how: string, t: WayThing | null) {
      if (t) api.used(id, t, how); note(id, 'solved: ' + how); sinceNew = 0; const G = g(), mid = new T.Vector3(...place(id)!.p.at).setY(G);
      if (id === 'dark') { const m = t?.members[0], src = m ? m.holder.position.clone().setY(m.holder.position.y + .6) : n.zip().clone().setY(G + 1.2); local(src, 1, .3); tear = 0; litAt = clock; strayT = -1; huff(14, 1.6); for (let i = 0; i < 8; i++) later(.15 * i, () => puff(v(W.dark.mouth).add(new T.Vector3((Math.random() - .5) * 4, 1 + Math.random() * 1.5, -Math.random() * 2)), new T.Vector3((Math.random() - .5) * 1.5, 2.2, .5), .5, 1.5)); if (!lamps.length) buildLamps(); hat.visible = true; hatT = 0; lamps.forEach((l, i) => { if (i % 2 === 0) later(l.at, () => sfx.bell(i, .22)); }); }
      else if (id === 'door') { wind([new T.Vector3(2.4, G - 1, -15), new T.Vector3(2.5, G + 1, -11.4), new T.Vector3(2.4, G + 1.4, -8), new T.Vector3(1.4, G + 1.2, -3)], 26, 3.2, .7); later(.9, () => { sfx.swell(.9); n.stir(1); }); }
      else { n.stir(1); later(.4, () => { flockT = 0; }); }
      const A = WAY_ANSWERS[id]; later(id === 'gap' ? 3 : 4.6, () => { if (!n.talking()) n.person(A.who, id === 'gap' ? new T.Vector3(3.6, G, -20.4) : mid.clone().add(new T.Vector3(id === 'dark' ? 2.4 : -2.2, 0, 2.6)), A.line, 3.2); });
    },
    tick(dt: number) {
      clock += dt; for (const e of queue.filter(x => x.t <= clock)) { queue.splice(queue.indexOf(e), 1); e.fn(); }
      const m = n.dark(), z = n.zip(), free = n.free(), G = g(), D = n.door(); if (m && m !== dressed) dressDark(m); if (m) { tickWings(m); if (shut('dark') !== !!held) { if (held) { for (const h of held) n.solid?.remove(h); held = null; } else held = [n.solid?.add(...W.dark.wings.walk, ...W.dark.wings.z), n.solid?.add(...W.dark.wings.sill)]; } }
      if (D && !posts && !shut('door')) { posts = true; for (const [x, q] of W.door.posts) n.solid?.add(x - W.door.post, x + W.door.post, q - W.door.post, q + W.door.post); }   // (PL1-D2) he goes between them, on whatever feet
      speed = dt > 0 ? Math.hypot(z.x - was.x, z.z - was.z) / dt : 0; const v0 = lastSpeed, into = dt > 0 ? (was.z - z.z) / dt : 0, into0 = lastInto; lastInto += (into - lastInto) * Math.min(1, dt * 12);   // (task PB1) `into`: how fast he goes toward the way (-z). Pushed at a slant he slides along what is shut and never slows, and it did not answer him (t7)
      lastSpeed += (speed - lastSpeed) * Math.min(1, dt * 12); was.copy(z);
      for (const A of [...acts]) { A.k += dt; if (A.t.gone || A.m.body.frozen) { acts.splice(acts.indexOf(A), 1); continue; } if (!A.on) { if (A.k < A.w) continue; if (A.m.grow) { A.k = A.w; continue; } A.on = true; A.scale.copy(A.m.inner.scale); } if (A.step(A.k, dt)) { A.m.inner.scale.copy(A.scale); acts.splice(acts.indexOf(A), 1); } }
      // the dark
      breath = Math.max(0, breath - dt * .9); U.uPuff.value = breath; wallsT = Math.max(0, wallsT - dt); U.uOpen.value = wallsT > 0 ? Math.min(1, (wallsFor - wallsT) / .25) * Math.min(1, wallsT / .5) : 0;
      if (tear >= 0) { tear += dt; holes[1].w = .3 + (W.dark.holes.clear - .3) * ease(tear / 1.5); } else holes[1].w = 0;
      if (tear < 0) { const it = shut('dark') && strayT < 0; if (it) local(X.set(z.x, G + 1.15, z.z), 0, W.dark.holes.him); } else holes[0].w = 0;
      if (strayT >= 0) { strayT += dt; const k = strayT / strayFor; if (k >= 1 || !shut('dark')) { strayT = -1; holes[2].w = 0; } else { stray.getPoint(k, mote.position); mote.position.y += Math.sin(strayT * 3.1) * .08; const a = Math.min(1, k * 8, (1 - k) * 8); (mote.material as T.SpriteMaterial).opacity = .8 * a; (moteCore.material as T.SpriteMaterial).opacity = a; local(mote.position, 2, W.dark.holes.mote * a); } } else (mote.material as T.SpriteMaterial).opacity = (moteCore.material as T.SpriteMaterial).opacity = 0;
      moteCore.position.copy(mote.position);
      if (hat.visible && hatT < 1.1) { hatT += dt; const k = Math.min(1, hatT / 1.1), b = k < .6 ? k / .6 : 1; hat.position.set(3.3 + .3 * b, G + .03 + Math.sin(b * Math.PI) * .6 + (k > .6 ? Math.sin((k - .6) / .4 * Math.PI) * .1 : 0), -4.3 + b * 1.6); hat.rotation.set(0, b * 5, (1 - b) * 1.5); }
      if (litAt >= 0) for (const l of lamps) { const k = ease((clock - litAt - l.at) / .5); (l.ball.material as T.MeshBasicMaterial).color.set('#5a4a44').lerp(X2, k); (l.halo.material as T.SpriteMaterial).opacity = k * (.5 + Math.sin(clock * 2 + l.at * 9) * .04); }
      for (const p of puffs) { if (p.t > p.dur) { (p.s.material as T.SpriteMaterial).opacity = 0; continue; } p.t += dt; const k = p.t / p.dur; p.s.position.copy(p.from).addScaledVector(p.go, k * (2 - k) * p.dur * .7); (p.s.material as T.SpriteMaterial).opacity = Math.sin(Math.min(1, k) * Math.PI) * .6; }
      // the door
      slitT = Math.max(0, slitT - dt); for (const s of slits) (s.m.material as T.MeshBasicMaterial).opacity = Math.min(1, slitT) * (.75 + Math.sin(clock * 5 + s.y) * .1) * (shut('door') ? 1 : 0);
      if (birdT >= 0) { birdT += dt; const on = 1.6, stay = 2.2; let flap = 0; bird.visible = true; if (birdT < on) { const k = birdT / on; birdPath.getPoint(1 - (1 - k) ** 1.6, bird.position); birdPath.getTangent(Math.min(.99, k), X); bird.rotation.y = Math.atan2(X.x, X.z); flap = 1; } else if (birdT < on + stay) { const q = birdT - on, hop = Math.max(0, Math.sin(q * 5.2)); bird.position.copy(v(W.door.perch)); bird.position.x -= Math.floor(q * .83) * .16; bird.position.y += q > .4 && q < 1.6 ? hop * .07 : 0; bird.rotation.y = q < 1.1 ? .4 : q < 1.7 ? -.6 : Math.PI; } else { const k = (birdT - on - stay) / 1.7; if (k >= 1) { birdT = -1; bird.visible = false; } else { birdOff!.getPoint(k, bird.position); birdOff!.getTangent(k, X); bird.rotation.y = Math.atan2(X.x, X.z); flap = 1; } } wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (flap ? Math.sin(birdT * 34) * .9 : -1.25); }); }
      // the gap
      if (tug >= 0) { tug += dt; const Z = W.gap.tug, k = tug / Z.secs, e = Math.sin(Math.min(1, k) * Math.PI); X.copy(tugFrom).lerp(Y.set(2.5, tugFrom.y, -12 - Z.out), e * .95); X.y = tugFrom.y + e * Z.up; if (k >= 1) { n.ride(tugFrom, Math.PI * 0); n.ride(null); tug = -1; sfx.bump(); } else n.ride(X, 0); }
      if (flockT >= 0) { flockT += dt; flock.visible = true; let any = false; for (let i = 0; i < W.gap.birds; i++) { const k = (flockT - i * .34) / 3.4; if (k <= 0 || k >= 1) { flock.setMatrixAt(i, zero); any ||= k <= 0; continue; } any = true; X.set(2.5 - 1.6 * (1 - k) + Math.sin(k * 5) * .25, G - 5.5 + 7.2 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), -12.6 - k * 9); E.set(0, 0, Math.sin(k * 6) * .2); flock.setMatrixAt(i, M.compose(X, Q.setFromEuler(E), S.set(1, .5 + Math.sin(flockT * 11 + i) * 1.5, 1))); } flock.instanceMatrix.needsUpdate = true; if (!any) { flockT = -1; flock.visible = false; } }
      // the petals
      let fly = false; fl.forEach((f, i) => { if (!f.path) { petals.setMatrixAt(i, zero); return; } f.t += dt; const k = f.t / f.dur; if (k >= 1) { f.path = null; petals.setMatrixAt(i, zero); fly = true; return; } fly = true; if (k <= 0) { petals.setMatrixAt(i, zero); return; } f.path.getPoint(k, X); const w = Math.sin(k * Math.PI); X.add(Y.copy(f.o).multiplyScalar(.35 + .65 * Math.abs(k - .6) * 1.6)); X.y += Math.sin(f.t * 5 + f.p) * .06; E.set(f.t * 4 + f.p, f.t * 3, f.t * 5); petals.setMatrixAt(i, M.compose(X, Q.setFromEuler(E), S.setScalar(Math.min(1, w * 4)))); }); petals.visible = fly; if (fly) petals.instanceMatrix.needsUpdate = true;
      if (!free) return;
      // over the beds (a leap brings him there): it breathes at him, where he is
      { const b = place('dark')!.p.block, S = W.dark.wings; if (shut('dark') && lastSpeed > .6 && clock - bumpAt > 2.2 && z.z < S.z[1] + S.near && z.z > S.z[0] && (z.x < b[0] - .3 || z.x > b[1] + .3)) { bumpAt = clock; touched('dark'); huff(9, 1.4, [z.x, Math.max(0, z.y - G), S.z[1]]); breath = 1; sfx.air(); note('dark', 'breathes him back over the beds'); } }
      // he walks into it: the dark breathes back at him, the door gives him one more knock than last time
      if ((v0 > 1.1 && lastSpeed < v0 - .25 && speed < .35 || into0 > .9 && into < .12) && clock - bumpAt > 2.2) { const b = place('dark')!.p.block; if (shut('dark') && z.z > b[3] - .1 && z.z < b[3] + .75 && z.x > b[0] - .3 && z.x < b[1] + .3) { bumpAt = clock; touched('dark'); huff(6); breath = 1; sfx.air(); note('dark', 'breathes back at him'); } else if (!shut('dark') && shut('door') && z.z < -9.9 && Math.abs(z.x - 2.5) < 1.7) { bumpAt = clock; bumps++; touched('door'); for (let j = 0; j < Math.min(5, 1 + bumps); j++) later(.55 + j * .2, () => { if (shut('door')) { sfx.knock(.8); n.shake(.26); } }); note('door', `knocks back at him (${Math.min(5, 1 + bumps)})`); } }
      // how long he has stood at what is still shut, and what comes for it
      const here = (['dark', 'door', 'gap'] as const).find(id => shut(id) && (id !== 'gap' || !shut('door')) && Math.hypot(z.x - place(id)!.p.at[0], z.z - place(id)!.p.at[2]) < W.near[id]); sinceNew += dt;
      if (here) { const A = at[here]; wanderT = 0; if (!acts.length && !n.talking()) A.here += dt; if (A.step < 3 && A.here > W.stuck.after[A.step]) { A.step++; A.round = 0; help(here, A.step); } else if (A.step >= 3 && (A.round += dt) > W.stuck.round) { A.round = 0; help(here, 1 + (goesRound++ % 2)); } }
      else if (sinceNew > W.wander.after && (wanderT -= dt) <= 0) { const id = shut('dark') ? 'dark' : shut('door') ? 'door' : shut('gap') ? 'gap' : null; if (id) { wanderT = W.wander.every; const a = place(id)!.p.at; wind([Y.set(z.x + (z.x - a[0]) * .3, G + 1.5, z.z + (z.z - a[2]) * .3).clone(), new T.Vector3(z.x + .5, G + 1.1, z.z), new T.Vector3((z.x + a[0]) / 2, G + 1.5, (z.z + a[2]) / 2), new T.Vector3(a[0], G + 1.2, a[2])], 14, 3.6, .5); note('wander', 'the wind goes toward the ' + id); } }
      // the gardener, asked again: another way of saying it
      const F = n.gardener(); if (F?.met) { const d = Math.hypot(z.x - F.at.x, z.z - F.at.z); gardenT += dt; if (d > 5) gardenLeft = true; if (d < 2.2 && gardenLeft && gardenT > 14 && speed < 2 && !n.talking() && (['dark', 'door', 'gap'] as const).some(shut)) { const A = GARDENER_AGAIN[gardenN++ % GARDENER_AGAIN.length]; gardenT = 0; gardenLeft = false; n.person('Gardener', F.at, A.line, 5.5); later(.6, () => n.hear(A.words, A.line, F.at.clone().setY(G + 1.8))); note('gardener', 'says it another way'); } }
    },
    /** (test) the help that comes after a while, now */ help,
    dispose() { root.removeFromParent(); page.__vlLeapTurned = undefined; },
  };
  const page = window as unknown as { __vlLeapTurned?: unknown }; page.__vlLeapTurned = (by: 'dark' | 'gap' | 'edge', p: { x: number; y: number; z: number }) => api.turned(by, p);
  let tear = -1, hatT = 0, lastSpeed = 0, lastInto = 0, goesRound = 0, blownAt = -9, posts = false, held: unknown[] | null = null; const X2 = new T.Color('#fff0cf');
  return api;
}
export type WayOut = ReturnType<typeof buildWayOut>;
