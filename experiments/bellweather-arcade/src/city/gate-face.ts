import * as T from 'three';
import { loadProp } from '../kit/kit';
import { faceCue } from '../kit/face-rig';
import { lambertize } from '../painted';

// (task GT2) The Gate is somebody: a painted face hung in a grown stone arch, driven here. The run tells it what is happening (`act`), the
// data says how that looks (worlds/first-words-gate-face.ts: poses and timed acts), and this keeps it alive in between: eyes that jump and
// rest as eyes do, lids that go with them, a sheet that leans after the look, breath, blinks, pages the air lifts, a mouth.
// It takes the old arch's place in the old arch's group and goes in only while nobody can see it: if its files are late the old arch stands.

type V3 = [number, number, number];
type Weights = Record<string, number>;
export type GateLook = 'him' | 'lens' | 'leaf' | [number, number];
export interface GateKey {
  at: number; pose?: string; /** how long the pose, or the lean, takes */ secs?: number;
  look?: GateLook; /** reading him: `lines` sweeps `wide` degrees across, from `from` to `to` degrees below his face */ read?: { secs: number; lines: number; wide: number; from: number; to: number };
  /** shut for this long (s); `slow` times a blink's usual pace */ blink?: number; slow?: number;
  /** nods and tilts of the sheet itself, degrees: `tip` + is down, `turn` + is its head to +x */ tip?: number; turn?: number;
  /** a loose page comes through the air along `path` (the group's own frame) and is shut in at the end of it */ leaf?: { secs: number; path: V3[]; size: V3; /** (task ST4) it is not caught: it goes on, and turns its face to the lens halfway */ on?: boolean };
  /** the leaves: [s, how far turned] */ pages?: [number, number][]; light?: number; /** told to the run (`on`) */ sound?: string;
}
export interface GateFaceData {
  files: { face: string; arch: string }; /** other builds of the same face, by the name the address asks for them with */ others?: Record<string, string>; /** comes if the asked one is missing or lacks a node or a key */ spare?: string; names: { sheet: string; eyes: [string, string]; irises: [string, string]; line: string; arch: string };
  eyes: { yaw: number; up: number; down: number; perX: number; perY: number; quick: number; still: number };
  head: { pivot: V3; follow: number; max: V3; secs: number };
  breath: { secs: number; tip: number; asleep: { secs: number; tip: number } };
  blink: { every: [number, number]; shut: number; hold: number; open: number }; light: { iris: number; line: number };
  poses: Record<string, Weights>; acts: Record<string, GateKey[]>;
  flap: { letter: number; shapes: Record<string, Weights> };
}
export interface GateFaceOpts {
  data: GateFaceData; /** a build of the face to try first; if it is not there the usual one comes */ face?: string; /** the old arch's group: its origin is this one's */ group: () => T.Object3D | null;
  him: () => T.Vector3; /** his eyes above his feet */ himUp?: () => number; lens: () => T.Vector3; /** (task ST4) its place is in the picture now: it does not go in before the player's eyes */ inView?: () => boolean;
  /** builds the programs before it is seen (main.ts compileFor) */ warm?: (o: T.Object3D) => void;
  /** a moment that wants a sound */ on?: (what: string) => void; speaker?: string;
}

const D2R = Math.PI / 180, clamp = T.MathUtils.clamp, MOUTH = ['open', 'wide', 'round', 'closed', 'teeth'] as const;
/** a value on a spring: quick to start, a hair past, and there (`secs` to arrive) */
class Spring { v = 0; x: number; to: number; secs = .3; constructor(x = 0) { this.x = this.to = x; }
  tick(dt: number) { const w = 4.4 / Math.max(.02, this.secs), n = Math.ceil(dt * w / .5) || 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += (w * w * (this.to - this.x) - 2 * .8 * w * this.v) * h; this.x += this.v * h; } return this.x; }
  set(x: number) { this.x = this.to = x; this.v = 0; } }

export function buildGateFace(o: GateFaceOpts) {
  const F = o.data, root = new T.Group(); root.name = F.names.arch;   // (the name keeps city/court-place.ts from hiding what stands where the old face was)
  const head = new T.Group(); head.name = 'gate-head'; head.position.set(...F.head.pivot);
  let sheet: T.Mesh | null = null, line: T.MeshLambertMaterial | null = null; const eyes: T.Object3D[] = [], irises: T.MeshLambertMaterial[] = [], eyeAt: T.Vector3[] = [];
  let shown = ''; let state: 'none' | 'loading' | 'waiting' | 'in' | 'failed' = 'none', job: Promise<boolean> | null = null, seen = false, t = 0;

  const put = () => { const g = o.group(); if (!g || seen || state === 'in') return state === 'in'; for (const c of g.children) if (c.visible) { c.visible = false; } g.add(root); state = 'in'; return true; };
  const lacks = (f: T.Object3D) => { const at = (f.getObjectByName(F.names.sheet) as T.Mesh | undefined)?.morphTargetDictionary, n = [F.names.sheet, ...F.names.eyes, ...F.names.irises].find(x => !f.getObjectByName(x)); return n ?? (at ? [...Object.values(F.poses).flatMap(p => Object.keys(p)), ...MOUTH, 'blink', 'smile', 'pages', 'eyeX', 'eyeY'].find(k => !(k in at)) : 'shape keys'); };
  const faceFile = async () => { let why: unknown; for (const n of new Set([o.face, F.files.face, F.spare].filter(Boolean) as string[])) try { const f = await loadProp(n), no = lacks(f); if (no) throw Error('it has no ' + no); shown = n; return f; } catch (e) { why = e; console.warn('[gate] the face ' + n + ' cannot be used', e); } throw why; };
  /** ask while the level plays; true once it stands. Never swapped in before the player's eyes (`act` marks it seen) */
  const load = () => { if (state === 'waiting' && !seen && !(o.inView?.() ?? true)) put(); return job ??= (async () => {   // (task ST4, W1225-JB1-01) asked each frame: it takes its place the first time the lens is turned away
    state = 'loading';
    try {
      const [arch, face] = await Promise.all([loadProp(F.files.arch), faceFile()]);
      for (const m of [arch, face]) { lambertize(m); m.traverse(x => { if ((x as T.Mesh).isMesh) x.castShadow = x.receiveShadow = true; }); root.add(m); }
      face.name = 'gate-face-file'; arch.name = 'gate-arch-file';
      sheet = face.getObjectByName(F.names.sheet) as T.Mesh; line = ((arch.getObjectByName(F.names.line) as T.Mesh | undefined)?.material as T.MeshLambertMaterial) ?? null;
      face.add(head);
      for (const n of [F.names.sheet, ...F.names.eyes]) { const x = face.getObjectByName(n); if (!x) throw Error('the face has no ' + n); x.position.sub(head.position); head.add(x); if (n !== F.names.sheet) { eyes.push(x); eyeAt.push(x.position.clone().add(head.position)); } }
      for (const n of F.names.irises) { const m = (face.getObjectByName(n) as T.Mesh | undefined)?.material as T.MeshLambertMaterial | undefined; if (m && !irises.includes(m)) irises.push(m); }
      for (const m of [line, ...irises]) if (m) m.userData.full = m.emissiveIntensity;
      begin('asleep'); settle(); o.warm?.(root); state = 'waiting'; return true;   // (task ST4) `act` puts it in at its own scene at the latest
    } catch (e) { state = 'failed'; root.clear(); console.warn('[gate] the face is not here; the old arch stays', e); return false; }
  })(); };

  // ── the act playing ──
  let act = '', actT = 0, next = 0, look: GateLook = [0, 6], read: { k: NonNullable<GateKey['read']>; t: number } | null = null, leaves: { k: [number, number][]; t: number } | null = null, blinkT = -1, blinkHold = 0, slow = 1, lidNow = 0, nextBlink = 3;
  const w: Record<string, Spring> = {}, tip = new Spring(), turn = new Spring(), light = new Spring(.22), lean = [new Spring(), new Spring(), new Spring()]; let pages = 0;
  const pose = (n: string, secs: number) => { const p = F.poses[n]; for (const k of new Set([...Object.keys(w), ...Object.keys(p)])) { const s = w[k] ??= new Spring(); s.to = p[k] ?? 0; s.secs = secs; if (secs < .05) s.set(s.to); } };
  const doKey = (k: GateKey) => { const secs = k.secs ?? .35;
    if (k.pose) pose(k.pose, secs);
    if (k.look !== undefined) { look = k.look; read = null; }
    if (k.read) read = { k: k.read, t: 0 };
    if (k.blink !== undefined) { const was = blinkT < 0 ? 0 : lidNow; blinkHold = k.blink; slow = k.slow ?? 1; blinkT = was * F.blink.shut * slow; }   // (one asked for takes over from its own, from where the lid is)
    if (k.tip !== undefined) { tip.to = k.tip; tip.secs = secs; } if (k.turn !== undefined) { turn.to = k.turn; turn.secs = Math.max(.3, secs); }
    if (k.leaf) loose(k.leaf);
    if (k.pages) leaves = { k: k.pages, t: 0 };
    if (k.light !== undefined) { light.to = k.light; light.secs = Math.max(.5, secs); }
    if (k.sound) o.on?.(k.sound); };
  // ── a loose page on the wind ──
  let leaf: { m: T.Mesh; c: T.CatmullRomCurve3; t: number; secs: number; on?: boolean } | null = null; const lq = new T.Quaternion();
  const lp = new T.Vector3(), lup = new T.Vector3(0, 1, 0), lm = new T.Matrix4(), lq2 = new T.Quaternion();   // (task ST4)
  const noLeaf = () => { if (!leaf) return; root.remove(leaf.m); leaf.m.geometry.dispose(); const M = leaf.m.material as T.MeshLambertMaterial; M.map?.dispose(); M.dispose(); leaf = null; };
  const loose = (k: NonNullable<GateKey['leaf']>) => { noLeaf(); const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d')!; x.scale(2, 2);
    x.fillStyle = '#fff4d6'; x.fillRect(0, 0, 128, 160); x.lineCap = x.lineJoin = 'round';
    // (task ST4) her hand, quick ink: the two of them, she with her arm up, he with his hair on end and the scarf flying; a line of writing under them
    { const L = (col: string, w: number, ...p: number[]) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, O = (col: string, a: number, b: number, r: number) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, ink = '#2a3f6c';
      O('#241a30', 45, 27, 11); O('#241a30', 35, 35, 6); O('#241a30', 56, 35, 6); O('#241a30', 49, 14, 6.5); L('#e0a02c', 2.6, 40, 17, 62, 8); O('#c98554', 46, 33, 7.5); x.fillStyle = '#4a2458'; x.beginPath(); x.moveTo(41, 46); x.lineTo(51, 46); x.lineTo(60, 88); x.lineTo(32, 88); x.fill(); x.fillStyle = '#e2502e'; x.beginPath(); x.moveTo(40, 43); x.lineTo(52, 43); x.lineTo(62, 57); x.lineTo(46, 62); x.lineTo(30, 57); x.fill(); L(ink, 3.2, 42, 88, 40, 108); L(ink, 3.2, 51, 88, 53, 108); L(ink, 3.2, 41, 50, 26, 38, 20, 20); L(ink, 3.2, 51, 50, 64, 66, 74, 70);
      L('#c79a3a', 3, 84, 44, 80, 32, 87, 40, 90, 28, 94, 40, 101, 32, 98, 45); O('#f2dcb0', 91, 49, 8); L(ink, 3.6, 91, 60, 91, 84); L(ink, 3.2, 91, 84, 84, 108); L(ink, 3.2, 91, 84, 99, 108); L(ink, 3.2, 91, 65, 80, 72, 74, 70); L(ink, 3.2, 91, 65, 104, 58); L('#f0682a', 5, 84, 59, 98, 59, 110, 52, 120, 58); }
    x.strokeStyle = '#2a6f8c'; for (let i = 4; i < 6; i++) { x.lineWidth = i ? 5 : 9; x.beginPath(); for (let j = 0; j <= 8; j++) x.lineTo(16 + j * (i === 5 ? 7 : i ? 12 : 9), 26 + i * 22 + Math.sin(j * 2.3 + i * 1.7) * (i ? 2.5 : 5)); x.stroke(); }
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(k.size[0], k.size[1]), new T.MeshLambertMaterial({ map, side: T.DoubleSide, emissive: '#fff4d6', emissiveMap: map, emissiveIntensity: .25 })); m.name = 'gate-loose-page'; m.castShadow = true;
    leaf = { m, c: new T.CatmullRomCurve3(k.path.map(a => new T.Vector3(...a))), t: 0, secs: k.secs, on: k.on }; m.position.copy(leaf.c.points[0]); root.add(m); };
  const tickLeaf = (dt: number) => { if (!leaf) return; leaf.t += dt; const u = leaf.t / leaf.secs; if (u >= 1) { noLeaf(); return; }
    const e = 1 - (1 - u) ** 1.7, air = 1 - clamp((u - .7) / .25, 0, 1), shut = clamp((u - .88) / .12, 0, 1), a = leaf.t; leaf.c.getPoint(e, leaf.m.position); leaf.m.position.y += Math.sin(a * 5.2) * .09 * air;
    leaf.m.rotation.set((.5 + Math.sin(a * 6.1) * .7) * air, Math.sin(a * 3.7) * 1.1 * air + 1.35 * shut, (Math.sin(a * 2.9) * .8 + .4) * air); leaf.m.scale.setScalar(1 - .35 * shut);
    if (leaf.on) { const pU = clamp(u, 0, 1); leaf.c.getPoint(pU < .34 ? pU * 1.5 : pU < .66 ? .51 + (pU - .34) * .34 : .619 + (pU - .66) * 1.12, leaf.m.position); leaf.m.position.y += Math.sin(a * 4.1) * .05; leaf.m.scale.setScalar(1 - clamp((u - .9) / .1, 0, 1)); const face = clamp((u - .2) / .14, 0, 1) * (1 - clamp((u - .6) / .12, 0, 1)) * .95; if (face > 0) { root.updateWorldMatrix(true, false); lp.copy(o.lens()); root.worldToLocal(lp); lm.lookAt(lp, leaf.m.position, lup); lq.setFromRotationMatrix(lm); lq2.setFromAxisAngle(lup, Math.sin(a * 2.6) * .22); leaf.m.quaternion.slerp(lq.multiply(lq2), face); } } };   // (task ST4)
  function begin(n: string) { noLeaf(); act = n; actT = 0; next = 0; const K = F.acts[n]; while (next < K.length && K[next].at <= 0) doKey(K[next++]); }

  // ── its words with no clip yet: the letters it is saying ──
  let said: { ch: string[]; t: number } | null = null; const mouth: Weights = {};
  const speak = (text: string) => { said = { ch: [...text.toLowerCase().replace(/[^a-z ]/g, '')], t: 0 }; };
  const tickMouth = (dt: number) => {
    const cue = o.speaker ? faceCue(o.speaker) : null; let want: Weights = {};
    if (cue?.mouth) { want = cue.mouth as unknown as Weights; said = null; }
    else if (said) { said.t += dt; const i = Math.floor(said.t / F.flap.letter); if (i >= said.ch.length) said = null; else want = F.flap.shapes[said.ch[i]] ?? {}; }
    const k = 1 - Math.exp(-dt / (cue?.mouth ? .012 : .045)); let m = 0; for (const n of MOUTH) { mouth[n] = (mouth[n] ?? 0) + ((want[n] ?? 0) - (mouth[n] ?? 0)) * k; m = Math.max(m, mouth[n]); } return m; };

  // ── the eyes: they rest on a point and jump to the next ──
  const eye = { yaw: 0, pitch: 6, toYaw: 0, toPitch: 6, since: 0 }, p = new T.Vector3(), q = new T.Vector3(), mid = new T.Vector3(); let toward: T.Vector3 | null = null;
  const angles = (from: T.Vector3) => { q.copy(p).sub(from); return [Math.atan2(q.x, q.z) / D2R, -Math.atan2(q.y, Math.hypot(q.x, q.z)) / D2R]; };
  const aim = (dt: number) => {
    let yaw = 0, pitch = 0; toward = null;
    if (Array.isArray(look)) [yaw, pitch] = look;
    else { if (look === 'leaf') { if (leaf) root.localToWorld(p.copy(leaf.m.position)); } else if (look === 'him') p.copy(o.him()), p.y += o.himUp?.() ?? 1.35; else p.copy(o.lens()); root.updateWorldMatrix(true, false); root.worldToLocal(p); mid.addVectors(eyeAt[0], eyeAt[1]).multiplyScalar(.5); [yaw, pitch] = angles(mid); toward = p; }
    if (read) { read.t += dt; const R = read.k, u = read.t / R.secs * R.lines, n = Math.floor(u); if (n >= R.lines) read = null; else { const c = Math.min(1, (u - n) / .86); yaw += (Math.round(c * 4) / 4 - .5) * R.wide; pitch += R.from + (R.to - R.from) * n / Math.max(1, R.lines - 1); } }
    eye.since += dt; if (Math.hypot(yaw - eye.toYaw, pitch - eye.toPitch) > F.eyes.still || eye.since > .4) { eye.toYaw = yaw; eye.toPitch = pitch; eye.since = 0; }
    const k = 1 - Math.exp(-dt / F.eyes.quick); eye.yaw += (eye.toYaw - eye.yaw) * k; eye.pitch += (eye.toPitch - eye.pitch) * k; };

  const step = (dt: number) => {
    if (!sheet) return; dt = Math.min(dt, .1); t += dt; actT += dt; const K = F.acts[act]; while (next < K.length && K[next].at <= actT) doKey(K[next++]);
    for (const s of Object.values(w)) s.tick(dt); tickLeaf(dt);
    const shut = clamp(w.blink?.x ?? 0, 0, 1), awake = 1 - shut; aim(dt);
    // the sheet: after the look, its own nods, and breath
    const H = F.head, B = F.breath, tipB = (B.asleep.tip * shut + B.tip * awake) * Math.sin(t * Math.PI * 2 / (shut > .7 ? B.asleep.secs : B.secs)), want = [eye.pitch * H.follow * awake + shut * 1.4, eye.yaw * H.follow * awake, 0];
    lean.forEach((s, i) => { s.secs = H.secs; s.to = want[i]; s.tick(dt); }); tip.tick(dt); turn.tick(dt);
    const hx = clamp(lean[0].x + tip.x + tipB, -H.max[0], H.max[0]), hy = clamp(lean[1].x, -H.max[1], H.max[1]), hz = clamp(turn.x, -H.max[2], H.max[2]); head.rotation.set(hx * D2R, hy * D2R, -hz * D2R);
    // the eyes in it: each to the point itself, less what the sheet has already turned; the lids go with them
    const E = F.eyes, jx = Math.sin(t * 23.1) * Math.sin(t * 7.3) * .12; let ly = 0, lx = 0;
    eyes.forEach((e, i) => { let y = eye.yaw; if (toward) y += (angles(eyeAt[i])[0] - angles(mid)[0]) * .6; y = clamp(y - hy + jx, -E.yaw, E.yaw); const x = clamp(eye.pitch - hx, E.up, E.down); e.rotation.set(x * D2R, y * D2R, 0, 'YXZ'); ly += y / 2; lx = x; });
    // blinks: its own when nobody has asked for one
    if (blinkT < 0 && awake > .8 && !read) { nextBlink -= dt; if (nextBlink <= 0) { blinkT = 0; blinkHold = F.blink.hold; slow = 1; } }
    let lid = 0; if (blinkT >= 0) { blinkT += dt; const a = F.blink.shut * slow, b = a + Math.max(F.blink.hold, blinkHold), c = b + F.blink.open * slow; lid = blinkT < a ? blinkT / a : blinkT < b ? 1 : 1 - (blinkT - b) / (c - b); lid = clamp(lid, 0, 1); lidNow = lid; lid = lid * lid * (3 - 2 * lid); if (blinkT >= c) { blinkT = -1; nextBlink = F.blink.every[0] + Math.random() * (F.blink.every[1] - F.blink.every[0]); } }
    // the leaves: as told, and the air
    if (leaves) { leaves.t += dt; const k = leaves.k; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= leaves.t) i++; const a = k[i], b = k[Math.min(i + 1, k.length - 1)], u = b === a ? 1 : clamp((leaves.t - a[0]) / (b[0] - a[0]), 0, 1); pages = a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u); if (b === a) leaves = null; }
    const air = .035 * Math.max(0, Math.sin(t * .9) * Math.sin(t * 2.3 + 1)) + .01, m = tickMouth(dt), at = sheet.morphTargetDictionary!, inf = sheet.morphTargetInfluences!;
    for (const k in at) inf[at[k]] = clamp(w[k]?.x ?? 0, -1, 1);
    for (const k of MOUTH) inf[at[k]] = clamp((w[k]?.x ?? 0) * (1 - m) + mouth[k], 0, 1);
    inf[at.smile] *= 1 - .55 * m; inf[at.pages] = clamp(pages + air, 0, 1);
    const b0 = w.blink?.x ?? 0; inf[at.blink] = clamp(b0 + (1 - b0) * lid, -.4, 1);   // (a blink SETS the key to 1, whatever the pose held)
    inf[at.eyeX] = clamp(ly / E.perX, -1, 1); inf[at.eyeY] = clamp(-lx / E.perY, -1, 1);
    const L = light.tick(dt); if (line) line.emissiveIntensity = line.userData.full * F.light.line * L; for (const i of irises) i.emissiveIntensity = i.userData.full * F.light.iris * Math.min(1.15, .35 + .65 * L);
  };

  const settle = () => { for (let i = 0; i < 40; i++) step(.1); };   // (task ST4) all the way into the pose it was told, before anybody looks
  const api = {
    root, load, /** its words with no clip (a clip's mouth wins) */ speak,
    get ready() { return state === 'in'; }, get state() { return state; },
    /** what is happening, by the data's names. From the first of these on it is in view: files that come later wait for `rest` */
    act(n: string) { if (state === 'waiting') put(); seen = true; root.rotation.y = 0; /* (task ST4) */ if (state === 'in') begin(n); },
    /** (task ST4, W1225-JB1-01) its scene is over: it sleeps where it stands, for as long as he plays on, turned to the place he has gone back to (from there one saw only its back) */
    rest() { seen = false; root.rotation.y = Math.PI; /* (task ST4, W1226-ST4-03) before its files are here too: a finished game comes back to it asleep */ if (state !== 'in') return; begin('asleep'); settle(); },
    /** each frame it could be seen */
    tick(dt: number) { if (state === 'in') step(dt); },
    get debug() { const at = sheet?.morphTargetDictionary, inf = sheet?.morphTargetInfluences, r = (x: number) => +x.toFixed(2); return { state, face: shown, leaf: !!leaf, act, t: r(actT), eye: [r(eye.yaw), r(eye.pitch)], head: head.rotation.toArray().slice(0, 3).map(x => r(+x! / D2R)), keys: at && inf ? Object.fromEntries(Object.entries(at).map(([k, i]) => [k, r(inf[i])]).filter(e => e[1])) : null, light: r(light.x), others: o.group()?.children.filter(c => c !== root && c.visible).length ?? null }; },
  };
  return api;
}
export type GateFace = ReturnType<typeof buildGateFace>;
