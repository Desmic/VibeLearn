import * as T from 'three';
import { inHull, mountRide, wayOut /* (task RD1, 26 Dec, AP1-21) */, gridRoom, lensBack, type HeightGrid, type MountOpts, type MountRide, type MountSize, type Room } from '../kit/mount-ride';
import { bender, climber, walkFlat /* (task RD1, 26 Dec, W1226-ST4) */, layDeck, thingBody, thingShape, type Deck, type Shape, type ThingBody } from '../kit/thing-body';
import { BODY_LEAST, CLIMB_HOLD, CLIMB_LOOK, CLIMB_STEPS, DECKS, DECK_LAY, DECK_OF, MOUNT_FEELS, MOUNT_INSIDE, MOUNT_LAND, MOUNT_LENS, MOUNT_LIES, MOUNT_NEAR, MOUNT_OPEN, MOUNT_STONE, MOUNT_OF, MOUNT_SIZE, MOUNT_SKY, MOUNT_STEPS, RIDE_LINES, RIDE_SIGN /* (task RD1, 26 Dec) */, type MountKind } from '../worlds/first-words-rides';
import { touchMark, viewAt } from '../kit/inward-ring'; import { inputMode } from '../kit/input-mode';   // (task RD1, 25 Dec, 16:10)
import { HAND_SIGNS } from '../worlds/first-words-hand-signs';   // (task RD1, C-01)
import { SKY_ROOM } from '../worlds/first-words-sky-room';
import { HIGH_FORM } from '../worlds/first-words-high-place';   // (task RD1, D8)

// (task RD1, the whole file) Ride it, climb it, cross it: what Zip can do with his own body on the things he makes.
//   Riding: a mount comes to him, he leaps on, and it is the player's (kit/mount-ride.ts). Held back low, it sets him down.
//   Climbing: what stands is solid; pushed at, he takes hold and goes up it, and the top can be walked on (kit/thing-body.ts).
//   Crossing: his bridge lies down over the gap and waits; he walks it, and it carries him or folds, by what it is made of.
// One entry, buildRidePlace; the play calls `tickRide` while he rides, `walk` while he is on foot and `lens` after its camera.

type Props = Record<string, number | undefined>;
export interface RideMember { holder: T.Group; inner: T.Group; creature: unknown; grow: unknown; place: T.Vector3 | null; slide: unknown; body: { mode: string; radius: number; height: number; home: T.Vector3; vel: T.Vector3; landed: boolean; frozen: boolean; squashed: number; speed: number; hoverH: number; phase: number } }
export interface RideThing { id: number; word: string; kind: string; props: Props; facts: Record<string, number>; members: RideMember[]; t: number; gone: boolean; weak?: boolean; material?: string | null }

export interface RideHost {
  camera: T.Camera; root: T.Object3D;
  zip: () => T.Vector3; zipYaw: () => number; ground: () => number; walkable: (x: number, z: number) => boolean;
  /** (task ST4) the height of the ground here, where it is not the place's own (null: it is) */
  level?: () => number | null;   // (task ST4)
  /** the one stick: x right, y forward (-1 … 1) */
  input: () => { x: number; y: number };
  /** he is held at a place (null: on his own feet again), with a turn and a lean */
  ride: (p: T.Vector3 | null, yaw?: number, lean?: number) => void;
  /** his feet at this height */
  lift: (y: number) => void;
  solid?: { add: (x0: number, x1: number, z0: number, z1: number) => unknown; remove: (h: unknown) => void };
  /** a floor that is whatever this says at the moment */
  floor: (test: ((x: number, z: number) => boolean) | undefined) => void;
  /** (task PB1) what has come to stand in the way since the height map was made (the door): it may raise `out` */
  also?: (x: number, z: number, y: number, r: number, out: { floor: number; ceil: number }) => void;   // (task PB1)
  things: () => RideThing[];
  /** (task RD1, 26 Dec, AP1-21) everybody who stands about, seen */
  people?: () => T.Object3D[];
  /** nobody else holds it (the page's catcher, a chase) */
  free: (t: RideThing) => boolean;
  /** may he get on by walking to it now */
  open: () => boolean;
  /** the play's own way to put him on a thing */
  mount: (t: RideThing) => void;
  seatOf: (o: T.Object3D, out: T.Vector3) => boolean;
  stir: (t: RideThing, m: RideMember, time: number, effort: number) => void;
  act: (name: string | null, o?: Record<string, unknown>) => void;
  sound: (name: 'off' | 'swoop' | 'bump' | 'down' | 'step' | 'creak' | 'fold' | 'hold' | 'top') => void;
  dust: (at: T.Vector3, n: number) => void;
  bark: (s: string, secs: number) => void;
  still: () => boolean;
  /** (task RD1, 26 Dec) he is on the play's own loop (outside the court, nobody steers it): is he, set him down, let go of him at once */
  loop?: () => boolean; loopDown?: () => void; loopCut?: () => void;
}

const clamp = T.MathUtils.clamp, sm = (k: number) => k * k * (3 - 2 * k), ease = (k: number) => sm(clamp(k, 0, 1)), wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
const Y = new T.Vector3(0, 1, 0), NOSE = new T.Quaternion().setFromAxisAngle(Y, Math.PI / 2), LIES = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);

/** (task RD1, 25 Dec) where a large mount waits when he is off it (m): how high, how far round it no one should stand, how near to it he can walk */
/** (task RD1, 25 Dec, 16:10) the offer to get on: from how far (m), the mark's height (of the view's), a finger's reach round it (px); from how near what hangs low goes up, and how high over the ground (m) */
const OFFER = { reach: 2.8, size: .085, tap: 46, lifts: 1.6, over: 2.3 };
const PERCH = { small: 2.7, high: 4.4, circle: 2.6, reach: 2.5 /* (task RD1, 26 Dec: under the offer's own reach) */ };

const HANDS_OFF = { x: 0, y: 0 };
/** what kind of mount a thing is */
export function mountKind(word: string, p: Props, kind: string): MountKind {
  if (MOUNT_OF[word]) return MOUNT_OF[word]; const w = p.weight ?? .5;
  if ((p.flies ?? 0) >= .5) return w >= .55 ? 'beast' : 'quick'; if ((p.floats ?? 0) >= .5) return w >= .55 ? 'heavy' : 'slow';
  return kind === 'follows' || (p.alive ?? 0) >= .5 ? 'runner' : 'trundle';
}
/** the place's height map (worlds/first-words-sky-room.ts, made by tools/probes/rd1-logic.mjs --room) */
export function skyRoom(ground: number, data = SKY_ROOM.data): Room {
  const S = { ...SKY_ROOM, data }, n = S.nx * S.nz, raw = S.data ? Uint8Array.from(atob(S.data), c => c.charCodeAt(0)) : new Uint8Array(0), layer = (k: number, none: number) => Float32Array.from({ length: n }, (_, i) => { const v = raw[k * n + i]; return v === undefined || v === 255 ? none : S.from + v * S.step; });
  const g: HeightGrid = { x0: S.x0, z0: S.z0, cell: S.cell, nx: S.nx, nz: S.nz, low: layer(0, -1e9), under: layer(1, 1e9), top: layer(2, -1e9) };
  return gridRoom(g, ground);
}

/** (task RD1, D8) the high stone as a ride meets it, from its own form and not from the height map (whose cells are .75 m, and which can hold one roof over a place and not a bell between a floor and a curl): what of it is under him is floor, what is over him is ceiling */
export function stoneRoom(F = HIGH_FORM, step = .25) {
  type Bit = { x0: number; x1: number; z0: number; z1: number; lo: number; hi: number }; const bits: Bit[] = [];
  for (const s of [...F.lips, F.floor]) bits.push({ x0: s.at[0] - s.half[0], x1: s.at[0] + s.half[0], z0: s.at[2] - s.half[1], z1: s.at[2] + s.half[1], lo: s.at[1] - s.thick, hi: s.at[1] });
  for (let i = 1; i < F.spine.length; i++) { const a = F.spine[i - 1], b = F.spine[i], dx = b.at[0] - a.at[0], dy = b.at[1] - a.at[1], L = Math.hypot(dx, dy), n = Math.ceil(L / step), at = (u: number, k: number) => a.at[k] + (b.at[k] - a.at[k]) * u;
    for (let j = 0; j < n; j++) { const u = j / n, v = (j + 1) / n, d = a.deep + (b.deep - a.deep) * v, w = a.w + (b.w - a.w) * v, xs = [at(u, 0), at(v, 0), at(u, 0) + dy / L * d, at(v, 0) + dy / L * d], ys = [at(u, 1), at(v, 1), at(u, 1) - dx / L * d, at(v, 1) - dx / L * d]; bits.push({ x0: Math.min(...xs), x1: Math.max(...xs), z0: at(v, 2) - w, z1: at(v, 2) + w, lo: Math.min(...ys), hi: Math.max(...ys) }); } }
  const box = bits.reduce((B, b) => ({ x0: Math.min(B.x0, b.x0), x1: Math.max(B.x1, b.x1), z0: Math.min(B.z0, b.z0), z1: Math.max(B.z1, b.z1) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
  return (x: number, z: number, y: number, r: number, out: { floor: number; ceil: number }) => {
    if (x < box.x0 - r || x > box.x1 + r || z < box.z0 - r || z > box.z1 + r) return;
    for (const N of MOUNT_NEAR) { const d = Math.hypot(x - N.at[0], z - N.at[1]); if (d < N.reach) r = Math.min(r, N.body + Math.max(0, d - N.reach * .6) * 1.2); }   // (it opens from its rim inward)
    for (const b of bits) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) { if (b.hi < y + MOUNT_STONE.step) out.floor = Math.max(out.floor, b.hi); else out.ceil = Math.min(out.ceil, b.lo > y + MOUNT_STONE.head ? b.lo : -1e9); }
  };
}
/** (task RD1, D8) the thing worth flying to that he is near, if any (Room.near) */
export function nearSpot(x: number, z: number, y: number) { for (const N of MOUNT_NEAR) if (y > N.y[0] && y < N.y[1] && Math.hypot(x - N.at[0], z - N.at[1]) < N.draw) return { x: N.at[0], z: N.at[1], reach: N.reach }; return null; }
/** (task RD1, C-01) the mark by a thing his hand can touch, for the hand that is playing (kit/input-mode.ts, as the hand's signs ask it): a key's letter, the pad's own button for the same thing (HAND_SIGNS.take), or the spreading ring of a finger */
export function handTouchMark() {
  const root = new T.Group(), key = touchMark('E'), pad = touchMark((HAND_SIGNS.take.pad as { key: string }).key); root.add(key.root, pad.root);
  // (task RD1, 26 Dec) the same sign with an arrow under it: this takes him down
  const downM = new T.MeshBasicMaterial({ color: new T.Color('#ffd36b').multiplyScalar(1.15), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide }), arrow = new T.Shape(); ([[-.26, .13], [0, -.13], [.26, .13], [.26, .27], [0, .01], [-.26, .27]] as const).forEach(([x, y], i) => i ? arrow.lineTo(x, y) : arrow.moveTo(x, y)); arrow.closePath();
  const downer = new T.Mesh(new T.ShapeGeometry(arrow), downM); downer.renderOrder = 34; downer.visible = false; root.add(downer); let dk = 0, dt0 = 0;
  return { root, size(h: number) { key.size(h); pad.size(h); downer.scale.setScalar(h); downer.position.y = -h * (.76 + .07 * Math.sin(dt0 * 4)); }, tick(dt: number, on: boolean, down = false) { dt0 += dt; dk = clamp(dk + (on && down ? dt * 3 : -dt * 6), 0, 1); downM.opacity = dk; downer.visible = dk > .01; /* (task RD1, 26 Dec) */ const P = inputMode.pad; key.tick(dt, on && !P, !inputMode.touch); pad.tick(dt, on && P, true); } };
}

export function buildRidePlace(o: RideHost) {
  // (the host's ground is the height his feet are at: it moves with every `lift`. The place is level: its own height is what it was before any)
  const floor0 = o.ground(); let inRoom = skyRoom(floor0); const stone = stoneRoom(); const g = () => o.level?.() ?? floor0 /* (task ST4) */, room: Room = { at: (x, z, y, r, out) => { inRoom.at(x, z, y, r, out); stone(x, z, y, r, out); /* (task RD1, D8) */ o.also?.(x, z, y, r, out); } /* (task PB1) */, near: nearSpot }, tmp = new T.Vector3(), tmp2 = new T.Vector3(), q0 = new T.Quaternion();
  const log: { t: number; what: string }[] = []; let clock = 0; const note = (what: string) => { log.push({ t: +clock.toFixed(2), what }); if (log.length > 80) log.shift(); };

  // ── riding ──
  type Ride = { t: RideThing; m: RideMember; kind: MountKind; step: 'come' | 'on' | 'fly' | 'off'; k: number; dur: number; from: T.Vector3; q: T.Quaternion; s0: number; s1: number; to: T.Vector3; yaw: number; lies: boolean; size: MountSize; foot: number; seat: T.Vector3; ride: MountRide | null; beat: number; goal: T.Vector3 | null; offTo: T.Vector3; offFrom: T.Vector3; sent: boolean; /** (task RD1, 26 Dec, AP1-21) the way he looked, the way the lens looks (yaws), and the search for a clear way out */ yaw0: number; head: number; way: ReturnType<typeof wayOut> | null; /** who stands near as he sets out */ folk: T.Object3D[] };
  let R: Ride | null = null, posed = false, goalNext: T.Vector3 | null = null, setDownAt = -99, setDownBy: RideMember | null = null;
  const pose = (on: boolean) => { if (on === posed) return; posed = on; o.act(on ? 'CrouchIdle' : null, on ? { loop: true, blend: .3, speed: .7 } : { blend: .35 }); };
  /** (task RD1, 26 Dec) the ground that hangs together with the court's open middle, read anew for each ride: the kite set him down in a pocket he could not walk out of */
  const linked = { cell: .4, x0: MOUNT_LAND[0] - 1.8, z0: MOUNT_LAND[2] - 1.8, nx: 0, nz: 0, ok: null as Uint8Array | null };
  function link() {
    const K = linked, L = MOUNT_LAND; K.nx = Math.ceil((L[1] + 1.8 - K.x0) / K.cell) + 1; K.nz = Math.ceil((L[3] + 1.8 - K.z0) / K.cell) + 1; const ok = new Uint8Array(K.nx * K.nz), at = (i: number, j: number) => o.walkable(K.x0 + i * K.cell, K.z0 + j * K.cell);
    const s = nearestGround(...MOUNT_OPEN, (x, z) => at(Math.round((x - K.x0) / K.cell), Math.round((z - K.z0) / K.cell)), 4); K.ok = null; if (!s) return; const Q = [Math.round((s.z - K.z0) / K.cell) * K.nx + Math.round((s.x - K.x0) / K.cell)]; ok[Q[0]] = 1;
    for (let n = 0; n < Q.length; n++) { const i = Q[n] % K.nx, j = (Q[n] - i) / K.nx; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, k = J * K.nx + I; if (I < 0 || J < 0 || I >= K.nx || J >= K.nz || ok[k] || !at(I, J)) continue; ok[k] = 1; Q.push(k); } }
    if (Q.length * K.cell * K.cell > 30) K.ok = ok;   // (less than 30 m²: something stands on the middle, and it says nothing)
  }
  const isLinked = (x: number, z: number) => { const K = linked; if (!K.ok) return true; const i = Math.round((x - K.x0) / K.cell), j = Math.round((z - K.z0) / K.cell); return i >= 0 && j >= 0 && i < K.nx && j < K.nz && !!K.ok[j * K.nx + i]; };
  const landable = (x: number, z: number) => { const L = MOUNT_LAND; if (x < L[0] || x > L[1] || z < L[2] || z > L[3] || !isLinked(x, z) /* (task RD1, 26 Dec) */) return false; for (const [a, b] of [[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]]) if (!o.walkable(x + a, z + b)) return false; return true; };

  /** (task RD1, 25 Dec) the ground nearest to (x, z) he can stand on with room round him; `ok`: only such places */
  const standing = (x: number, z: number) => (R?.goal || isLinked(x, z)) /* (task RD1, 26 Dec) */ && o.walkable(x, z) && o.walkable(x + .3, z) && o.walkable(x - .3, z) && o.walkable(x, z + .3) && o.walkable(x, z - .3);
  function nearestGround(x: number, z: number, ok: (x: number, z: number) => boolean, far = 45) { if (ok(x, z)) return { x, z }; for (let r = .3; r < far; r += r < 4 ? .3 : .6) { const n = Math.ceil(r * 5) + 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (ok(X, Z)) return { x: X, z: Z }; } } return null; }

  /** (task RD1, 25 Dec) where a ride sets him down: the nearest ground, or a little farther one with the open sky over it (it does not come down through the tree) */
  const over = { floor: 0, ceil: 0 }, open = (x: number, z: number) => { room.at(x, z, g() + .5, .9, over); return over.ceil > 1e8; };
  function landingNear(x: number, z: number) { const n = nearestGround(x, z, landable); if (!n) return null; return nearestGround(x, z, (X, Z) => landable(X, Z) && open(X, Z), Math.hypot(n.x - x, n.z - z) + 5) ?? n; }
  /** (task RD1, 26 Dec) can he walk there, all but straight (a planter in the way is walked round) */
  const straight = (x0: number, z0: number, x1: number, z1: number) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .5); let shut = 0; for (let i = 1; i < n; i++) if (!o.walkable(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n) && ++shut > 1) return false; return true; };
  /** (task RD1, 25 Dec) a large one does not hang over the people when he is off it: it goes up and out past the edge, near enough to be called from there */
  function perch(size: MountSize, from: T.Vector3, him: T.Vector3) {
    const wide = Math.max(size.long, size.wide) / 2; if (wide < 1.5) return null; const c = o.camera.position; let best: T.Vector3 | null = null, bad = 1e9;
    const cx = him.x - c.x, cz = him.z - c.z, cl = Math.hypot(cx, cz) || 1;
    for (let r = 4; r <= 17.5; r += 1.5) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = him.x + Math.cos(a) * r, z = him.z + Math.sin(a) * r;
      let people = 0, shut = 0, reach = 0; for (let j = 0; j < 8; j++) { const b = j / 8 * Math.PI * 2, X = Math.cos(b), Z = Math.sin(b); if (o.walkable(x + X * PERCH.circle, z + Z * PERCH.circle)) people++; if (!reach && o.walkable(x + X * PERCH.reach, z + Z * PERCH.reach) && (g() !== floor0 || isLinked(x + X * PERCH.reach, z + Z * PERCH.reach)) && straight(him.x, him.z, x + X * PERCH.reach, z + Z * PERCH.reach) /* (task RD1, 26 Dec: behind the rail nobody could call it) */) reach = 1; room.at(x + X * 2, z + Z * 2, g() + PERCH.high, wide * .7, over); if (over.floor > g() + PERCH.high - .4 || over.ceil < g() + PERCH.high + size.tall + .6) shut++; }
      const ahead = ((x - c.x) * cx + (z - c.z) * cz) / cl / (Math.hypot(x - c.x, z - c.z) || 1), b = people * 1.5 + (o.walkable(x, z) ? 6 : 0) + shut * 4 + (reach ? 0 : 60) /* (task RD1, 26 Dec) */ + r * .3 + (ahead > .97 ? 3 : 0) + Math.hypot(x - from.x, z - from.z) * .1; if (b < bad) { bad = b; best = new T.Vector3(x, g() + PERCH.high, z); } }
    return best;
  }

  /** the seat in the thing's own box: its model's own, else the highest place in its middle a man can sit on (or, for what is sat in, the lowest) */
  function findSeat(t: RideThing, m: RideMember, S: Shape, out: T.Vector3) {
    if (o.seatOf(m.inner, out)) { m.holder.worldToLocal(out); return; }
    const inside = MOUNT_INSIDE.includes(t.word), k = m.holder.scale.x || 1; let y = inside ? 1e3 : -1e3, at = 0; const j = Math.floor(S.m / 2);
    for (let i = 0; i < S.n; i++) { const u = (i + .5) / S.n * 2 - 1; if (Math.abs(u) > (inside ? .7 : .35)) continue; const v = Math.max(S.top[j * S.n + i], S.top[Math.max(0, j - 1) * S.n + i]); if (v < -900) continue; if (inside ? v < y : v > y) { y = v; at = u * S.hx; } }
    if (Math.abs(y) > 900) y = S.h; out.set((S.cx + (inside ? at : 0)) / k, y / k, S.cz / k);
  }
  const at = (f: T.Object3D, i: 12 | 14) => f.matrixWorld.elements[i];   // (task RD1, 26 Dec, AP1-21)
  function begin(t: RideThing, m: RideMember) {
    const kind = mountKind(t.word, t.props, t.kind), lies = MOUNT_LIES.includes(t.word), h = m.holder, yaw0 = h.rotation.y;
    m.grow = null; m.slide = null; m.inner.rotation.z = 0; h.rotation.set(0, yaw0, 0); const S = thingShape(h) ?? { hx: .5, hz: .5, h: 1, cx: 0, cz: 0, n: 1, m: 1, top: new Float32Array([1]), at: h.position, yaw: yaw0 };
    const s0 = h.scale.x, long = Math.max(S.hx, S.hz, lies ? S.h / 2 : 0) * 2, k = clamp(long, MOUNT_SIZE[0], MOUNT_SIZE[1]) / long, seat = new T.Vector3(); findSeat(t, m, S, seat);
    const size: MountSize = lies ? { long: S.h * k, wide: S.hx * 2 * k, tall: Math.max(.12, S.hz * 2 * k), rider: 1.25 } : { long: S.hx * 2 * k, wide: S.hz * 2 * k, tall: Math.min(S.h * k, seat.y * s0 * k + .35), rider: 1.25 };
    if (lies) seat.set(S.cx / s0, S.h * .46 / s0, S.hz / s0);
    // it comes to stand beside him, its nose the way he looks
    const z = o.zip(), y = o.zipYaw(), side = size.wide * .28 + MOUNT_STEPS.beside; let best = new T.Vector3(z.x, g(), z.z), bad = 1e9;
    const near = (o.people?.() ?? []).filter(f => Math.hypot(at(f, 12) - z.x, at(f, 14) - z.z) < 9), met = (x: number, q: number) => near.filter(f => inHull(size, x, q, y, at(f, 12), at(f, 14))).length;   // (task RD1, 26 Dec, AP1-21) nobody stands in its hull
    for (const [f, s] of [[.5, 1], [.5, -1], [1.1, .5], [1.1, -.5], [0, 1], [0, -1], [1.4, 0], [-.6, 0], [0, 0]] as const) { const x = z.x - Math.sin(y) * f * side + Math.cos(y) * s * side, q = z.z - Math.cos(y) * f * side - Math.sin(y) * s * side, c = Math.hypot(x - h.position.x, q - h.position.z) * .25 + (o.walkable(x, q) ? 0 : 6) + met(x, q) * 3 + near.filter(f => Math.hypot(at(f, 12) - x, at(f, 14) - q) < size.long * .5 + .25).length * .4 /* room to swing round */ /* (task RD1, 26 Dec, AP1-21) */; if (c < bad) { bad = c; best = new T.Vector3(x, g(), q); } }
    if (Math.hypot(h.position.x - z.x, h.position.z - z.z) < side + .5 && o.walkable(h.position.x, h.position.z) && !met(h.position.x, h.position.z) /* (task RD1, 26 Dec, AP1-21) */) best.set(h.position.x, g(), h.position.z);
    const d = h.position.distanceTo(best);
    R = { t, m, kind, step: 'come', k: 0, dur: clamp(d / MOUNT_STEPS.come, ...MOUNT_STEPS.comeSecs), from: h.position.clone(), q: h.quaternion.clone(), s0, s1: s0 * k, to: best, yaw: y, lies, size, foot: 0, seat, ride: null, beat: t.t, goal: goalNext, offTo: new T.Vector3(), offFrom: new T.Vector3(), sent: false, yaw0: y, head: Math.atan2(tmp.setFromMatrixColumn(o.camera.matrixWorld, 2).x, tmp.z), way: null, folk: near /* (task RD1, 26 Dec, AP1-21) */ };
    if (!R.goal && MOUNT_FEELS[kind].fly) R.way = wayOut(rideOpts(R), 5, .5, near.map(f => ({ x: at(f, 12), z: at(f, 14) })));   // (task RD1, 26 Dec, AP1-21) it looks for the way that carries him clear of the roofs
    goalNext = null; m.body.mode = 'owned'; resting.delete(m); foot.reset(); dropSolids(m); lensK.want = 1; if (lensK.k <= 0) L0.fresh = true; note(`get on ${t.word} (${kind})`); }
  /** the thing stood where the mount is, its nose along it */
  const putNose = (h: T.Object3D, q: T.Quaternion, lies: boolean, p: T.Vector3, size: MountSize) => { if (lies) { h.quaternion.copy(q).multiply(LIES); tmp.set(0, 0, 1).applyQuaternion(q).multiplyScalar(size.long * .5); h.position.copy(p).add(tmp); } else { h.quaternion.copy(q).multiply(NOSE); h.position.copy(p); } };
  const seatNow = (out: T.Vector3) => { R!.m.holder.updateWorldMatrix(true, false); return R!.m.holder.localToWorld(out.copy(R!.seat)); };

  /** (task RD1, 26 Dec) a small one hangs a step or two beside him, over ground he can walk to and not between him and the lens (the kite drifted off behind the rail, where he could not call it) */
  function beside(from: T.Vector3, him: T.Vector3) { const c = o.camera.position, cx = him.x - c.x, cz = him.z - c.z, cl = Math.hypot(cx, cz) || 1; let best = new T.Vector3(him.x, 0, him.z), bad = 1e9;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, X = Math.cos(a), Z = Math.sin(a), x = him.x + X * 2.1, z = him.z + Z * 2.1, b = (o.walkable(x, z) ? 0 : 3) + (isLinked(x, z) ? 0 : 3) + Math.max(0, -(X * cx + Z * cz) / cl) * 3 + Math.hypot(x - from.x, z - from.z) * .3; if (b < bad) { bad = b; best = new T.Vector3(x, 0, z); } }
    return best; }
  /** (task RD1, 26 Dec) one who flies waits near him when he is off it, up and out of the way (it rises first, then drifts out: its home follows its place) */
  function rest(m: RideMember, t: RideThing, size: MountSize, him: T.Vector3) { const h = m.holder, big = perch(size, h.position, him), p = big ?? beside(h.position, him), high = big ? PERCH.high : PERCH.small; p.y = g() + high; m.place = p; resting.set(m, p); m.body.home.x = h.position.x; m.body.home.z = h.position.z; m.body.hoverH = high; if (t.props.floats && !((t.props.flies ?? 0) >= .5)) (m.body as { offset?: T.Vector3 }).offset = new T.Vector3(0, high - 1.6, 0); note(`rests at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }

  // ── (task RD1, 26 Dec) getting off: the hand that got him on gets him off. The sign for it hangs beside him on what he rides ──
  const writing = () => !!(window as unknown as { __vlDream?: { line?: { isOpen: boolean } } }).__vlDream?.line?.isOpen, sign = { left: 0, unseen: 0, on: false };
  /** may he ask to be set down now: he is up, it is his own ride and he has not asked yet */
  const mayAsk = () => !!R?.ride && R.step === 'fly' && !R.sent && R.ride.phase !== 'done';   // (task RD1, 26 Dec, TRAP-1) on the way over the gap too: it ends by itself only with the hands off
  function askDown() {
    if (document.querySelector('#app.is-paused')) return false;   // (task RD1, 26 Dec, HANDS-4) a key pressed under the menu is not for the ride
    if (o.loop?.()) { sign.left = 0; o.sound('swoop'); note('asked down from the loop'); o.loopDown!(); return true; }
    if (!mayAsk()) return false; const r = R!, M = r.ride!, k = M.state.speed * .7, x = M.pos.x - Math.sin(M.yaw) * k, z = M.pos.z - Math.cos(M.yaw) * k, G = r.goal ? { x: r.goal.x, z: r.goal.z } /* (task RD1, 26 Dec, TRAP-1) over the gap: across, the court's landings are behind him */ : landingNear(x, z) ?? landingNear(M.pos.x, M.pos.z) ?? { x: r.offFrom.x, z: r.offFrom.z };
    r.sent = true; M.bringDown(G.x, G.z); sign.left = 0; o.sound('swoop'); note(`asked down at ${G.x.toFixed(1)}, ${G.z.toFixed(1)}`); return true;
  }
  let padWas = false;   // (task RD1, 26 Dec, HANDS-5) the pad's B or Y, tried for getting off: the sign answers
  function tickSign(dt: number) {
    const pad = (window as unknown as { __vlHands?: { held(b: number): number } }).__vlHands, now = !!pad && (pad.held(1) || pad.held(3)) > 0; if (now && !padWas) nothing(); padWas = now;   // (task RD1, 26 Dec, HANDS-5)
    if (o.loop?.()) { sign.on = !writing(); return; }   // (it is short: the sign stays)
    if (!mayAsk()) { sign.on = false; sign.unseen = 0; if (!R || R.step !== 'fly') sign.left = RIDE_SIGN.first; return; }
    sign.left = Math.max(0, sign.left - dt); const on = !writing() && (sign.left > 0 || R!.ride!.alone > RIDE_SIGN.rests); sign.unseen = on ? 0 : sign.unseen + dt; if (sign.unseen > RIDE_SIGN.every) sign.left = RIDE_SIGN.again; sign.on = on;
  }
  /** its place: to his right as the lens sees him, a little under his seat. Asked after the lens has moved, so it stands still beside him */
  function placeSign(cam: T.PerspectiveCamera) {
    if (R?.step !== 'fly' || !R.ride) return; const r = R; seatNow(markAt); tmp.set(1, 0, 0).applyQuaternion(cam.quaternion); markAt.addScaledVector(tmp, RIDE_SIGN.out + r.size.wide * RIDE_SIGN.wide); tmp.set(0, 1, 0).applyQuaternion(cam.quaternion); markAt.addScaledVector(tmp, -RIDE_SIGN.low);
    cam.updateMatrixWorld(); const V = viewAt(cam, markAt, markV); markV.x = clamp(markV.x, -V.w * .42, V.w * .42); markV.y = clamp(markV.y, -V.h * .36, V.h * .4); markAt.copy(markV).applyMatrix4(cam.matrixWorld); /* (whole in the picture) */ mark.root.position.copy(markAt); mark.root.quaternion.copy(cam.quaternion); mark.size(Math.max(.2, OFFER.size * V.h));
  }

  /** (on the loop the lens is the play's: beside him as it stood a frame ago) */
  function seatless() { tmp.set(1, 0, 0).applyQuaternion(o.camera.quaternion); markAt.copy(o.zip()).addScaledVector(tmp, 1.1); const V = viewAt(o.camera, markAt, markV); mark.root.position.copy(markAt); mark.root.quaternion.copy(o.camera.quaternion); mark.size(Math.max(.2, OFFER.size * V.h)); }

  /** what a ride is begun with (task RD1, 26 Dec, AP1-21: taken out of `tickRide`, as it was) */
  function rideOpts(r: Ride): MountOpts {
    const F = MOUNT_FEELS[r.kind], sky = !!F.fly, S = r.goal ? { ends: MOUNT_SKY.gap, soft: MOUNT_SKY.gapSoft } : sky ? MOUNT_SKY : { ends: MOUNT_LAND, soft: 1.6 }, G = r.goal, home = G ?? r.offFrom.clone();
    return { feel: F, lens: MOUNT_LENS, size: r.size, room, ground: g(), ends: S.ends, soft: S.soft, land: G ? (x, z) => Math.hypot(x - G.x, z - G.z) < 1.5 : landable, stand: G ? undefined : (x, z) => o.walkable(x, z), start: { x: r.to.x, y: g(), z: r.to.z, yaw: r.yaw, head: r.goal ? undefined : r.head }, home, spot: G ? undefined : (x, z) => landingNear(x, z) ?? home, /* (task RD1, 25 Dec) left alone or held back, it comes down on the nearest ground */ alone: G ? MOUNT_STEPS.across : MOUNT_STEPS.alone, aspect: () => (o.camera as T.PerspectiveCamera).aspect || 1.78, still: o.still };
  }
  /** (task RD1, 26 Dec, AP1-21) no way was clear of everybody: who stands in the hull as it comes, turns and lifts steps back from it, to its nearer side */
  function stepBack(r: Ride, dt: number) {
    const P = r.ride?.pos ?? r.to; if (r.step === 'off' || P.y - g() > 1.9) return;
    for (const f of r.folk) { const p = f.position, X = at(f, 12), Z = at(f, 14); if (!inHull(r.size, P.x, P.z, r.yaw, X, Z, .35)) continue;
      const cx = Math.cos(r.yaw), cz = -Math.sin(r.yaw), s = (X - P.x) * cx + (Z - P.z) * cz < 0 ? -1 : 1, k = Math.min(.1, dt * 2.4); for (const w of [s, -s]) if (o.walkable(X + cx * w * .5, Z + cz * w * .5)) { p.x += cx * w * k; p.z += cz * w * k; break; } }
  }
  /** one tick of a ride; false: he is on his feet again and it is over */
  function tickRide(dt: number): boolean {
    if (!R) return false; const r = R, h = r.m.holder; r.k = Math.min(1, r.k + dt / r.dur);
    if (r.t.gone && r.step !== 'off') { const z = o.zip(), P = r.ride?.pos ?? z, free = o.walkable(P.x, P.z) && (!!r.goal || isLinked(P.x, P.z)), N = free ? P : (r.goal ? null : landingNear(P.x, P.z)) ?? r.to; /* (task RD1, 26 Dec, TRAP-2) not into the closed pocket */ r.offFrom.copy(z); r.offTo.set(N.x, g(), N.z); r.step = 'off'; r.k = 1; }   // (RD1-R3: what carried him is gone: down where he is, or where he got on)
    r.beat += dt * (.3 + 1.05 * (r.ride?.effort ?? .8)); o.stir(r.t, r.m, r.beat, r.ride?.effort ?? .6);
    if (r.folk.length) stepBack(r, dt);   // (task RD1, 26 Dec, AP1-21)
    if (r.step === 'come' || r.step === 'on') { r.way?.step(); r.head += Math.atan2(Math.sin(r.yaw - r.head), Math.cos(r.yaw - r.head)) * (1 - Math.exp(-dt * 3.2)); }   // (task RD1, 26 Dec, AP1-21)
    if (r.step === 'come') {
      const e = ease(r.k); q0.setFromAxisAngle(Y, r.yaw); tmp2.copy(r.to); putNose(h, q0, r.lies, tmp2, r.size); const p = h.position.clone(), q = h.quaternion.clone();
      h.position.lerpVectors(r.from, p, e); h.position.y += Math.sin(e * Math.PI) * Math.min(.5, r.dur * .4); h.quaternion.copy(r.q).slerp(q, e); h.scale.setScalar(r.s0 + (r.s1 - r.s0) * e);
      if (r.k >= 1) { r.step = 'on'; r.k = 0; r.dur = MOUNT_STEPS.on; r.offFrom.copy(o.zip()); o.act('JumpStart', { blend: .1 }); } return true;
    }
    if (r.step === 'on') {
      if (r.way) { const d = r.way.yaw - r.yaw0; r.yaw += (r.yaw0 + d * ease(r.k) - r.yaw) * (r.k >= 1 ? 1 : Math.min(1, dt * 14)); q0.setFromAxisAngle(Y, r.yaw); putNose(h, q0, r.lies, r.to, r.size); }   // (task RD1, 26 Dec, AP1-21) it swings round under him to its way out
      const s = seatNow(tmp2), e = r.k, u = ease(e); tmp.lerpVectors(r.offFrom, s, u); tmp.y = r.offFrom.y + (s.y - r.offFrom.y) * u + Math.sin(e * Math.PI) * MOUNT_STEPS.onHigh; if (e > .82) h.position.y = g() - Math.sin((e - .82) / .18 * Math.PI) * .05;
      o.ride(tmp, r.yaw, 0);
      if (r.k >= 1) { pose(true); const home = r.goal ?? r.offFrom.clone(); r.ride = mountRide(rideOpts(r)); /* (task RD1, 26 Dec, AP1-21) */
        if (!r.goal) link(); /* (task RD1, 26 Dec) */ if (r.sent) r.ride.send(home.x, home.z); r.step = 'fly'; } return true;
    }
    if (r.step === 'fly') {
      const M = r.ride!; M.tick(dt, (window as unknown as { __vlDream?: { line?: { isOpen: boolean } } }).__vlDream?.line?.isOpen ? HANDS_OFF : o.input());   // (task RD1, 25 Dec, 16:10) while he writes, it glides by itself
      putNose(h, M.quat, r.lies, M.pos, r.size); h.scale.setScalar(r.s1); r.m.body.speed = M.state.speed;
      o.ride(seatNow(tmp2), M.yaw, -M.lean * .8);
      for (const e of M.events) { note(e); if (e === 'off') { o.sound('off'); o.dust(tmp.set(M.pos.x, g(), M.pos.z), 10); } else if (e === 'swoop') o.sound('swoop'); else if (e === 'bump' || e === 'turned back') o.sound('bump'); else if (e === 'down') { o.sound('down'); o.dust(tmp.set(M.pos.x, g(), M.pos.z), 8); } }
      if (M.phase === 'done') { r.step = 'off'; r.k = 0; r.dur = MOUNT_STEPS.off; pose(false); o.act('JumpLand', { blend: .15 }); r.offFrom.copy(tmp2); const y = M.yaw, d = r.size.wide * .22 + .75; let bad = 1e9;
        for (const [f, s] of [[0, 1], [0, -1], [.8, .8], [.8, -.8], [1.3, 0], [-1.2, 0], [0, 0]] as const) { const x = M.pos.x - Math.sin(y) * f * d + Math.cos(y) * s * d, z = M.pos.z - Math.cos(y) * f * d - Math.sin(y) * s * d, c = o.camera.position, b = (standing(x, z) ? 0 : 9) + Math.hypot(x - c.x, z - c.z) * .1; if (b < bad) { bad = b; r.offTo.set(x, g(), z); } }
        if (bad >= 9) { const n = nearestGround(M.pos.x, M.pos.z, standing); if (n) r.offTo.set(n.x, g(), n.z); }   // (task RD1, 25 Dec) none of them can be stood on: the nearest that can
        r.yaw = y; lensK.want = 0; } return true;
    }
    // off: down beside it, and it waits a moment before it goes up again
    const e = r.k, u = ease(e); tmp.lerpVectors(r.offFrom, r.offTo, u); tmp.y = r.offFrom.y + (r.offTo.y - r.offFrom.y) * u * u + Math.sin(e * Math.PI) * MOUNT_STEPS.offHigh; o.ride(tmp, r.yaw, 0);
    if (r.k < 1) return true;
    if (r.t.gone) lensK.want = 0; pose(false); o.ride(null, r.yaw); const z = o.zip(); z.x = r.offTo.x; z.z = r.offTo.z; o.lift(g()); q0.setFromAxisAngle(Y, r.yaw); if (r.lies) h.position.set(h.position.x, g(), h.position.z); h.quaternion.copy(q0).multiply(NOSE);
    const air = !!MOUNT_FEELS[r.kind].fly, away = air ? 1.5 : .3; r.m.body.home.set(h.position.x + (h.position.x - z.x) * away, h.position.y, h.position.z + (h.position.z - z.z) * away); r.m.body.vel.set(0, 0, 0); r.m.body.landed = false; if (r.m.place) r.m.place.copy(r.m.body.home); if (air && !r.goal) rest(r.m, r.t, r.size, z);   // (task RD1, 25 and 26 Dec)
    setDownAt = clock; setDownBy = r.m;
    note('off'); lastYaw = r.yaw; R = null; return false;
  }
  let lastYaw = 0;

  // ── the lens: the ride's own, laid over the game's and eased in and out of it ──
  /** (task RD1, 26 Dec) the game thins him out by where its own lens stands (main.ts, fadeZipNear), which hangs unseen under the ride's: pressed against him there, it left an empty boat for two seconds. Seen from the ride's lens he is whole */
  let zipRoot: T.Object3D | null = null;
  function wholeZip(cam: T.Camera) {
    const z = o.zip(); if (Math.hypot(cam.position.x - z.x, cam.position.y - z.y - 1.2, cam.position.z - z.z) < 1.5) return;
    if (!zipRoot?.parent) { let top: T.Object3D = o.root; while (top.parent) top = top.parent; zipRoot = top.getObjectByName('Zip') ?? null; while (zipRoot?.parent && zipRoot.parent !== top) zipRoot = zipRoot.parent; }
    zipRoot?.traverse(x => { const l = (x as T.Mesh).material as T.Material | T.Material[] | undefined; if (l) for (const m of Array.isArray(l) ? l : [l]) if (m.alphaHash && m.opacity < 1) m.opacity = 1; });
  }
  const lensK = { k: 0, want: 0 }, L0 = { pos: new T.Vector3(), q: new T.Quaternion(), fov: 50, fresh: true }, aimCam = new T.PerspectiveCamera();
  let stepped = false, drawnAt = 0;   // (task RD1, 26 Dec, LENS-HOLD) has the play's clock moved since the last picture; when that was (ms)
  function lens(cam: T.PerspectiveCamera): boolean {
    // (task RD1, 26 Dec, LENS-HOLD) the Warden's scene holds the play's clock: a fade caught there goes on by the real one, or every picture of his scene leaned toward where the ride's lens last stood
    { const now = performance.now(), real = Math.min(.05, (now - drawnAt) / 1000); drawnAt = now; if (!stepped && lensK.want < lensK.k) lensK.k = Math.max(lensK.want, lensK.k - real / MOUNT_STEPS.lensOut); stepped = false; }
    if (lensK.k <= 0) return false;   // the game puts its own field back every step (kit/own-lens.ts) (task RD1, 26 Dec, W1226-JB1-15)
    const M = R?.ride;
    if (M) { const L = M.lens; aimCam.position.copy(L.pos); aimCam.up.set(0, 1, 0); aimCam.lookAt(L.look); aimCam.rotateZ(-L.roll); L0.pos.copy(L.pos); L0.q.copy(aimCam.quaternion); L0.fov = L.fov; L0.fresh = false; }
    else if (L0.fresh && R) { // he is getting on: back and round to where the ride will hold it
      const r = R, D = lensBack(MOUNT_LENS, r.size, cam.aspect); tmp.set(r.to.x, r.to.y + r.size.tall * .8 + r.size.rider * .35, r.to.z); const a = Math.atan(MOUNT_LENS.high); const w = r.goal ? r.yaw : r.head; /* (task RD1, 26 Dec, AP1-21) */ aimCam.position.set(tmp.x + Math.sin(w) * Math.cos(a) * D, tmp.y + Math.sin(a) * D, tmp.z + Math.cos(w) * Math.cos(a) * D); aimCam.up.set(0, 1, 0); aimCam.lookAt(tmp); L0.pos.copy(aimCam.position); L0.q.copy(aimCam.quaternion); L0.fov = MOUNT_LENS.fov; }
    const e = ease(lensK.k); cam.position.lerp(L0.pos, e); cam.quaternion.slerp(L0.q, e); cam.fov += (L0.fov - cam.fov) * e; /* (task RD1, 26 Dec, W1226-JB1-15) from the field as it stands this step, as its place and turn are */ cam.updateProjectionMatrix(); placeSign(cam); /* (task RD1, 26 Dec) */ wholeZip(cam); return true;
  }

  // ── what stands: solid, climbed, stood on ──
  type Stand = { t: RideThing; m: RideMember; body: ThingBody | null; key: string; keyAt: number; solids: unknown[]; shove: boolean };
  const stands = new Map<RideMember, Stand>(), foot = climber(CLIMB_LOOK); let feetY: number | null = null, holding = false, saidTop = false;
  function dropSolids(m: RideMember) { const S = stands.get(m); if (S) { for (const s of S.solids) o.solid?.remove(s); S.solids = []; } }
  const isDeck = (m: RideMember) => bridge?.m === m;
  function tickStands() {
    const z = o.zip();
    for (const [m, S] of stands) if (S.t.gone || !S.t.members.includes(m)) { dropSolids(m); stands.delete(m); }
    for (const t of o.things()) { if (t.gone || t.t < 1 || t.kind === 'follows' || (t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5) continue;
      for (const m of t.members) { if (m.body.mode !== 'ground' || !m.body.landed && t.kind !== 'bridges' || m.grow || m.slide || isDeck(m)) { if (stands.has(m) && (m.grow || m.slide || m.body.mode !== 'ground')) { dropSolids(m); stands.get(m)!.body = null; } continue; }
        const h = m.holder, key = `${h.position.x.toFixed(2)},${h.position.y.toFixed(2)},${h.position.z.toFixed(2)},${h.rotation.y.toFixed(2)},${h.scale.x.toFixed(2)},${m.body.squashed}`; let S = stands.get(m); if (!S) stands.set(m, S = { t, m, body: null, key: '', keyAt: clock, solids: [], shove: false });
        if (S.key !== key) { S.key = key; S.keyAt = clock; S.body = null; dropSolids(m); continue; }
        if (!S.body && !S.shove && clock - S.keyAt > .2) { const shape = thingShape(h); if (!shape) { S.shove = true; continue; }
          const w = t.props.weight ?? .5, small = shape.h < BODY_LEAST.high || Math.max(shape.hx, shape.hz) < BODY_LEAST.wide; S.shove = small || w < BODY_LEAST.weight; if (small && t.kind !== 'bridges' && t.kind !== 'climbs') continue; if (S.shove && t.kind !== 'climbs') continue; S.shove = false;
          if (m.creature) { let high = -1e3; for (const v of shape.top) high = Math.max(high, v); for (let i = 0; i < shape.top.length; i++) if (shape.top[i] < high * .55) shape.top[i] = high * .92; }   // (letters stand with gaps between them: he does not fall in)
          const steps = CLIMB_STEPS.includes(t.word); S.body = thingBody(shape, { climb: true, steps, solid: !steps && t.kind !== 'bridges', hold: t.kind === 'climbs' ? CLIMB_HOLD.climbs : t.kind === 'blocks' ? CLIMB_HOLD.wall : CLIMB_HOLD.else }); }
        const B = S.body; if (B?.trust.solid && o.solid) { const his = foot.on === B && (foot.standing || foot.state !== 'foot') || foot.state === 'fall', off = B.off(z.x, z.z);
          if (S.solids.length && his) dropSolids(m); else if (!S.solids.length && !his && off > .345) S.solids = B.strips().map(q => o.solid!.add(...q));
          else if (!S.solids.length && !his && off <= .345 && foot.state === 'foot' && !foot.standing) { const f = B.face(z.x, z.z), x = z.x + f.nx * .05, q = z.z + f.nz * .05; if (o.walkable(x, q)) { z.x = x; z.z = q; } } } } }
  }
  const pushWay = () => { const s = o.input(), c = o.camera as T.PerspectiveCamera; c.getWorldDirection(tmp); const l = Math.hypot(tmp.x, tmp.z) || 1, fx = tmp.x / l, fz = tmp.z / l, k = Math.min(1, Math.hypot(s.x, s.y)), n = Math.hypot(s.x, s.y) || 1; return { x: (fx * s.y - fz * s.x) / n * k, z: (fz * s.y + fx * s.x) / n * k }; };

  // ── a mount he stands by is offered, and only his own touch gets him on (task RD1, 25 Dec, 16:10; it came down to him as he walked, and walking on took him for a ride he had not asked for) ──
  const mark = handTouchMark() /* (C-01) */, markAt = new T.Vector3(), markV = new T.Vector3(); o.root.add(mark.root); let offered: RideThing | null = null; const resting = new Map<unknown, T.Vector3>();
  function tickOffer(dt: number) {
    const z = o.zip(), was = offered; offered = null; let bd = 1e9;
    if (!R && o.open()) for (const t of o.things()) { if (t.gone || t.t < 1.6 || (t.props.carries ?? 0) < .5 || !o.free(t)) continue; const m = t.members[0], p = m.holder.position; if (m.body.mode === 'owned' || m.body.frozen || m.grow || m === setDownBy && clock - setDownAt < 1.5) continue;
      const d = Math.hypot(p.x - z.x, p.z - z.z);
      // one that hangs low goes up out of his way: he walks on under it
      if ((m.body.mode === 'hover' || m.body.mode === 'float') && d < OFFER.lifts + m.body.radius && p.y - g() < OFFER.over) { if (m.body.mode === 'hover') m.body.hoverH = Math.max(m.body.hoverH, OFFER.over + .3); else { const b = m.body as { offset?: T.Vector3 }; b.offset = new T.Vector3(b.offset?.x ?? 0, Math.max(b.offset?.y ?? 0, OFFER.over - 1.3), b.offset?.z ?? 0); } }
      if (m.slide || (m.body.mode === 'follow' ? m.body.speed > .6 : m.body.mode !== 'ground' && Math.hypot(p.x - m.body.home.x, p.z - m.body.home.z) > 3)) continue;   // (on its way somewhere: no ring until it is at rest)
      const k = d - (t === was ? .5 : 0); if (d < OFFER.reach + m.body.radius * .5 && k < bd) { bd = k; offered = t; } }
    if (offered) { const p = offered.members[0].holder.position; markAt.set(p.x + (z.x - p.x) * .35, clamp(p.y - .2, g() + 1.2, g() + 2.4), p.z + (z.z - p.z) * .35); }
    tickSign(dt); if (R?.step === 'fly') { mark.tick(dt, sign.on, true); return; }
    if (o.loop?.()) { offered = null; seatless(); mark.tick(dt, sign.on, true); return; }   // (task RD1, 26 Dec) (placeSign puts it there)
    const V = viewAt(o.camera, markAt, markV); if (offered && markV.z > -.8) offered = null;
    mark.root.position.copy(markAt); mark.root.quaternion.copy(o.camera.quaternion); mark.size(Math.max(.2, OFFER.size * V.h)); mark.tick(dt, !!offered);
  }
  const getOn = () => { const t = offered; if (!t || R || !o.open()) return false; offered = null; note('asked on: ' + t.word); o.mount(t); return true; };
  /** (task RD1, 26 Dec) his touch on the mark: on, or off */
  const carried = () => !!R || !!o.loop?.(), touch = () => carried() ? askDown() : getOn(), STEERS = /^(Key[WASDE]|Arrow|Shift|Control|Alt|Meta|Escape|Enter|Tab|F\d)/;
  /** a key or a tap that does nothing up there: the sign answers it */
  const nothing = () => { if (mayAsk() && !writing()) sign.left = Math.max(sign.left, RIDE_SIGN.asked); };
  window.addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && !STEERS.test(e.code)) nothing(); }, true);
  window.addEventListener('keydown', e => { if (e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || (document.activeElement as HTMLElement | null)?.matches?.('input,textarea') || (carried() ? writing() : document.querySelector('.context-act:not([hidden])')) /* (task RD1, 26 Dec) */) return; if (touch()) e.preventDefault(); });
  /** a press let go soon and where it went down is a tap; anything else is a drag, or the stick's */
  const onTap = (e: PointerEvent, then: () => unknown, ms = 350, px = 12) => { let far = 0; const t0 = performance.now(), went = (u: PointerEvent) => { if (u.pointerId === e.pointerId) far = Math.max(far, Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY)); }, up = (u: PointerEvent) => { if (u.pointerId !== e.pointerId) return; went(u); window.removeEventListener('pointermove', went, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); if (u.type === 'pointerup' && performance.now() - t0 < ms && far < px) then(); }; window.addEventListener('pointermove', went, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); };   // (task RD1, 26 Dec, RIDES-1) by the farthest it went, not where it ended: a drag there and back is a drag   // (task RD1, C-03; 26 Dec, HANDS-1)
  window.addEventListener('pointerdown', e => { const stick = !!(e.target as Element | null)?.closest?.('.stick-zone'); if (!offered && !mayAsk() && !o.loop?.() /* (task RD1, 26 Dec) */ || !stick && !(e.target instanceof HTMLCanvasElement)) return; const b = (stick ? document.getElementById('world')! : e.target as Element).getBoundingClientRect(); markV.copy(markAt).project(o.camera); if (markV.z > 1) return; if (Math.hypot(e.clientX - b.left - (markV.x * .5 + .5) * b.width, e.clientY - b.top - (.5 - markV.y * .5) * b.height) > OFFER.tap || carried() && !sign.on) { if (R && !stick) onTap(e, nothing); /* (task RD1, 26 Dec, HANDS-1) */ return; }
    if (carried()) { onTap(e, () => { if (!writing() && carried()) askDown(); /* (task RD1, 26 Dec, RIDES-1) it began as his way off: once the ride has ended by itself it does nothing, or he was taken up again as the finger lifted */ }, stick ? 350 : Infinity, stick ? 12 : 14); return; }   // (task RD1, 26 Dec, HANDS-1, RIDES-1) a drag that begins on the sign steers; a still press on it takes him down, however long it is held (over the stick's corner only a short one: there a thumb rests)
    if (!stick) { if (touch()) { e.stopPropagation(); e.preventDefault(); } return; }
    // (task RD1, C-03) over the thumb stick's corner a quick press is a tap on the ring, and a push is still the stick's (as the words round him have it, play-guesses.ts)
    onTap(e, touch); }, true);

  // ── his own bridge ──
  type Bridge = { t: RideThing; m: RideMember; k: number; state: 'lies' | 'open' | 'gave' | 'limp'; from: T.Vector3; q: T.Quaternion; s: T.Vector3; to: T.Vector3; tq: T.Quaternion; ts: T.Vector3; deck: Deck | null; bend: ReturnType<typeof bender> | null; crossed: () => void; mid: (() => void) | null; done: boolean; back: T.Vector3; gaveU: number; weak: boolean; limp: number; /** (task RD1, 26 Dec, W1226-ST4) how far from its middle his feet may be (m) */ keep: number; /** what `bend` bends */ skin?: T.Object3D };
  let bridge: Bridge | null = null;
  const deckKey = (t: RideThing) => (t.weak ? 'weak' : DECK_OF[t.material ?? ''] ?? DECK_OF[t.word] ?? 'wood') as keyof typeof DECKS;
  /** the span lies down over the gap and waits for his feet. `crossed`: once, when he steps off its far end; `mid`: once, halfway */
  function layBridge(t: RideThing, crossed: () => void, mid: (() => void) | null = null) {
    const m = t.members[0], h = m.holder; if (bridge) { if (bridge.t === t) return; o.floor(undefined); bridge = null; } m.inner.scale.setScalar(1); /* (task RD1, 26 Dec, W1226-ST4) measured whole */ m.grow = null; m.slide = null; m.place = null; m.body.mode = 'owned'; dropSolids(m); stands.delete(m);
    const S = thingShape(h), N = DECK_LAY.near, F = DECK_LAY.far, len = Math.hypot(F[0] - N[0], F[1] - N[1]), yaw = Math.atan2(-(F[0] - N[0]), -(F[1] - N[1])) + Math.PI / 2, own = S ? S.hx * 2 : 1, k = len / own, wide = S ? clamp(1.15 / S.hz * .5, 1, 2.4) : 1;
    const s = h.scale.clone(), ts = new T.Vector3(s.x * k, s.y * clamp(k, .8, 1.35), s.z * wide), tq = new T.Quaternion().setFromAxisAngle(Y, yaw), cx = (S?.cx ?? 0) * k, cz = (S?.cz ?? 0) * wide;
    const to = new T.Vector3((N[0] + F[0]) / 2, g() - .04, (N[1] + F[1]) / 2).sub(tmp.set(cx, 0, cz).applyQuaternion(tq));
    bridge = { t, m, k: 0, state: 'lies', from: h.position.clone(), q: h.quaternion.clone(), s, to, tq, ts, deck: null, bend: null, crossed, mid, done: false, back: new T.Vector3(DECK_LAY.back[0], g(), o.zip().z < (N[1] + F[1]) / 2 ? F[1] - 1.2 : DECK_LAY.back[1]) /* (task RD1, 26 Dec, BACK-3) laid from the far side, it throws him back there */, gaveU: 0, weak: deckKey(t) === 'weak', limp: 0, keep: 1 }; note('lies down: ' + t.word + ' ' + deckKey(t));
  }
  function tickBridge(dt: number, onFoot: boolean): boolean {
    const B = bridge; if (!B) return false; const h = B.m.holder, z = o.zip();
    if (B.t.gone) { o.floor(undefined); bridge = null; return false; }
    if (B.state === 'lies') { B.k = Math.min(1, B.k + dt / DECK_LAY.secs); const e = ease(B.k); h.position.lerpVectors(B.from, B.to, e); h.position.y += Math.sin(Math.min(1, B.k * 1.05) * Math.PI) * 1.3; h.quaternion.copy(B.q).slerp(B.tq, e); h.scale.lerpVectors(B.s, B.ts, e);
      if (B.k >= 1) { h.position.copy(B.to); B.m.inner.scale.setScalar(1); B.m.inner.visible = true; /* (task RD1, 26 Dec, W1226-ST4) measured whole, though it be drawn in just then before the lens (play.ts, `tickLow`): it came out .05 to .38 m wide by that */ const S = thingShape(h, .2, .06), N = DECK_LAY.near, F = DECK_LAY.far, way = S && walkFlat(S), flat = (way?.half ?? .52) - .12, half = clamp(flat, ...DECK_LAY.half); B.keep = Math.max(.05, Math.min(flat, half));   // (task RD1, 26 Dec, W1226-ST4) from the flat he sees, a foot's half width in from its edge: not from the box, rails and all
        // the deck's own shape along its middle (what he walks on, not its rails)
        const mids = (way?.line ?? []).map(v => v === null || v > .9 ? null : v) /* (task RD1, 26 Dec, W1226-ST4) */, rise = (u: number) => { if (!mids.length) return 0; const x = clamp(u, 0, 1) * (mids.length - 1), i = Math.floor(x), a = mids[i], b = mids[Math.min(mids.length - 1, i + 1)]; return a === null && b === null ? 0 : (a ?? b!) + ((b ?? a!) - (a ?? b!)) * (x - i); };
        const ends = (u: number) => clamp(Math.min(u, 1 - u) * 9, 0, 1);   // (its two ends meet the ground)
        B.deck = layDeck({ from: new T.Vector3(N[0], g(), N[1]), to: new T.Vector3(F[0], g(), F[1]), half, rise: u => Math.max(0, rise(u) - .04) * ends(u), feel: DECKS[deckKey(B.t)], fromEnd: B.back.z < F[1] /* (task RD1, 26 Dec, BACK-3) */ });
        B.skin = B.m.inner.children[0]; B.bend = bender(h, new T.Vector3(N[0], 0, N[1]), B.deck.dir, B.deck.length); o.floor((x, q) => bridge === B && !!B.deck && B.deck.floor(x, q)); B.state = 'open'; o.sound('down'); o.dust(tmp.set(N[0], g(), N[1]), 10); o.dust(tmp.set(F[0], g(), F[1]), 10); note('open'); note(`half ${way?.half?.toFixed(2)} keep ${B.keep.toFixed(2)}`); }
      return false; }
    B.m.inner.scale.setScalar(1); B.m.inner.visible = true;   // (task RD1, 26 Dec, W1226-ST4) what draws a thing in as it comes between the lens and him (play.ts, `tickLow`) leaves the bridge he walks on alone
    const D = B.deck!;
    if (B.skin !== B.m.inner.children[0]) { B.skin = B.m.inner.children[0]; B.bend = bender(B.m.holder, new T.Vector3(DECK_LAY.near[0], 0, DECK_LAY.near[1]), D.dir, D.length); }   // (task RD1, 26 Dec, ST4's second reader) painted anew where it lies it has a new body: that one bends from here on
    if (B.state === 'open') {
      // (task RD1, 26 Dec, W1226-ST4) its edge holds him, though the ground laid under the whole way for a leap (gap-way.ts) is wider; near the banks it opens to that ground
      if (onFoot) { const [a, b] = D.where(z.x, z.z), most = B.keep + clamp(1 - Math.min(a, 1 - a) * D.length / .35, 0, 1) * .5, over = Math.abs(b) - most; if (a > 0 && a < 1 && over > 0 && over < .7) { const s = Math.sign(b) * over; z.x += D.dir.z * s; z.z -= D.dir.x * s; } }
      const e = D.tick(dt, onFoot ? z : null), [u, w] = D.where(z.x, z.z); if (e === 'step') o.sound(B.weak ? 'creak' : 'step');
      B.bend!.bend(x => D.dip * D.curve(x, clamp(D.u, .06, .94)));
      if (e === 'gave') { B.state = 'gave'; B.k = 0; B.gaveU = D.u; B.from.copy(z); B.from.y = D.height(D.u); o.sound('fold'); note('gave way'); o.act('JumpLoop', { blend: .1 }); return true; }
      if (B.mid && u > .42 && u < 1 && Math.abs(w) < 1) { B.mid(); B.mid = null; }
      if (!B.done && u > .97 && Math.abs(w) < 2.4 && onFoot) { B.done = true; note('across'); B.crossed(); }
      if (onFoot && u > -.02 && u < 1.02 && Math.abs(w) < 1.1) { const y = D.height(u); feetY = y; o.lift(y); return true; } return false;
    }
    if (B.state === 'gave') {   // it folds, he drops with it, and it throws him back where he began
      B.k += dt; const d = DECK_LAY.drop, f = DECK_LAY.fling, down = Math.min(1, B.k / d), low = 1.0 * down * down, u = clamp((B.k - d) / f, 0, 1);
      const deep = D.dip + low * 1.3 * (1 - ease(u * 1.6)); B.limp = ease(u * 1.2); B.bend!.bend(x => deep * D.curve(x, B.gaveU) * (1 - B.limp) + B.limp * x * x * 3.1);
      tmp.copy(B.from); if (u <= 0) tmp.y -= low; else { tmp.lerpVectors(B.from, B.back, u); tmp.y = B.from.y - 1 + (B.back.y - B.from.y + 1) * ease(u * 1.3) + Math.sin(u * Math.PI) * 1.5; } o.ride(tmp, 0, 0);
      if (u >= 1) { B.state = 'limp'; o.ride(null, 0); z.x = B.back.x; z.z = B.back.z; feetY = null; o.lift(g()); o.act('JumpLand', { blend: .08 }); o.sound('down'); o.dust(B.back, 8); o.bark(RIDE_LINES.gave, RIDE_LINES.bark); note('back on the bank'); } return true;
    }
    B.bend!.bend(x => x * x * 3.1 + Math.sin(clock * 1.3 + x * 3) * .05 * x); return false;   // (it hangs from the near bank)
  }

  /** on foot: his bridge, what he stands on or holds, what comes down to him. True: this file has his feet (or all of him) */
  function walk(dt: number): boolean {
    if ((window as { __vlLeap?: { up?: boolean } }).__vlLeap?.up) { tickBridge(dt, false); foot.reset(); feetY = null; if (holding) { holding = false; o.ride(null); } return false; }   // (task JG1) he is in the air by his own leap: no floor of mine lifts him
    if (tickBridge(dt, true)) { if (holding) { holding = false; } foot.reset(); return true; }
    tickStands(); const push = pushWay(), z = o.zip(), near: ThingBody[] = []; for (const S of stands.values()) if (S.body && S.body.off(z.x, z.z) < 1.4) near.push(S.body); else if (S.shove && Math.hypot(push.x, push.z) > .3) { const p = S.m.holder.position, dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz) || 1; if (d < .42 + S.m.body.radius * .6 && (dx * push.x + dz * push.z) / d > .2) { const v = S.m.body.vel; v.x = dx / d * BODY_LEAST.shove; v.z = dz / d * BODY_LEAST.shove; v.y = Math.max(v.y, .8); } }
    if (foot.on && !near.includes(foot.on)) near.push(foot.on); const live = near.filter(b => [...stands.values()].some(S => S.body === b));
    const r = foot.tick(dt, z, push, live, g());
    for (const e of foot.events) { note('climb: ' + e); if (e === 'hold') { o.sound('hold'); o.act('CrouchIdle', { loop: true, blend: .2, speed: 1.2 }); } else if (e === 'top') { o.act(null, { blend: .3 }); o.sound('top'); const high = foot.on ? foot.on.shape.h : 0; if (high > 2.2 && !saidTop) { saidTop = true; o.bark(RIDE_LINES.top, RIDE_LINES.bark); } } else if (e === 'land') { o.act(null, { blend: .2 }); o.sound('down'); o.dust(tmp.copy(z).setY(g()), 5); } else if (e === 'drop') o.act('JumpLoop', { blend: .15 }); }
    if (r.held) { holding = true; o.ride(r.held, r.yaw, 0); if (r.stand !== undefined) { holding = false; o.ride(null, r.yaw); z.x = r.held.x; z.z = r.held.z; feetY = r.stand; o.lift(r.stand); } return true; }
    if (holding) { holding = false; o.ride(null); }
    if (r.stand !== undefined) { feetY = r.stand; o.lift(r.stand); if (foot.state === 'foot' && !foot.standing) feetY = null; return true; }
    if (feetY !== null) { feetY = null; o.lift(g()); }
    return false;
  }

  return {
    log, get riding() { return !!R; }, /** (task RD1, C-06) where the one who rides is while it carries him (null: his own feet, or his leap, say it): for what he can touch from its back */ get rider() { return R?.step === 'fly' ? o.zip() : null; }, get ride() { return R?.ride ?? null; }, get step() { return R?.step ?? null; }, get bridge() { return bridge; }, foot, stands, room, get feetY() { return feetY; }, /** (task RD1, 25 Dec, 16:10) the word of the mount he may get on now */ get offered() { return offered?.word ?? null; }, /** he may speak from its back: a ride of his own, in the court */ get mayTalk() { return !!R && R.step === 'fly' && !R.goal && !R.sent; }, /** it waits where a ride left it: nobody else moves it on */ rests: (m: unknown) => { const p = resting.get(m); return !!p && (m as RideMember).place === p; }, get markAt() { return offered ? markAt.toArray() : null; }, get size() { return R?.size ?? null; }, get yaw() { return lastYaw; },
    /** this thing's parts are moved here now */
    drives: (m: unknown) => R?.m === m,
    /** may a steered ride begin where he stands: only the court has a sky and a landing (RD1-R2). Elsewhere the play's own ride, a loop round him, does it */
    here() { const z = o.zip(), L = MOUNT_LAND; return !!goalNext || z.x > L[0] - 1.5 && z.x < L[1] + 1.5 && z.z > L[2] - 1.5 && z.z < L[3] + 1.5; /* (task RD1, 26 Dec: a step outside the place it may land in he was taken round by a loop nobody steers) */ },
    /** it lies over the gap (or is on its way there): it is not cleared away and is lent to nobody (RD1-R4, R10) */
    spans: (t: unknown) => !!bridge && bridge.t === t && !bridge.t.gone && (bridge.state === 'lies' || bridge.state === 'open'),
    begin, tickRide, layBridge, walk, lens,
    /** the next ride is a way across: it may set him down only there, and goes there by itself when nobody steers */
    across(to: T.Vector3) { goalNext = to.clone(); },
    /** the story wants him: down where he got on, by the shortest way */
    end() { if (!R) return false; R.sent = true; if (R.ride) R.ride.send(R.goal?.x ?? R.offFrom.x, R.goal?.z ?? R.offFrom.z); return true; },
    /** (task RD1, 26 Dec) E, the pad's button or a tap on the sign: it brings him down */ askDown,
    /** (task RD1, 26 Dec) the menu's way back: off it at once, he is put at (x, z) by whoever asks, and it goes to wait near there. False: he is on none, or on his way over the gap (E, or his hands off it, takes him across) */
    leave(x: number, z: number) { if (o.loop?.()) { o.loopCut!(); return true; } if (!R || R.goal) return false; const r = R; this.abort(); setDownAt = clock; setDownBy = r.m; const h = r.m.holder; q0.setFromAxisAngle(Y, r.ride?.yaw ?? r.yaw); h.quaternion.copy(q0).multiply(NOSE); r.m.body.vel.set(0, 0, 0); r.m.body.landed = false; r.m.body.home.set(h.position.x, g(), h.position.z); if (r.m.place) r.m.place.copy(r.m.body.home); if (MOUNT_FEELS[r.kind].fly) rest(r.m, r.t, r.size, tmp2.set(x, g(), z).clone()); note('left by the menu'); return true; },
    /** (for its probe) */ link, isLinked, perchFor: (long: number, wide: number, tall: number, x: number, z: number) => { const p = perch({ long, wide, tall, rider: 1.25 }, new T.Vector3(x, g(), z), new T.Vector3(x, g(), z)); return p && [p.x, p.z]; }, /** (for its probe) is the sign for getting off up, and where */ get sign() { return { on: sign.on, at: markAt.toArray() }; }, signOnScreen() { const b = document.getElementById('world')!.getBoundingClientRect(); markV.copy(markAt).project(o.camera); return [b.left + (markV.x * .5 + .5) * b.width, b.top + (.5 - markV.y * .5) * b.height]; },
    /** cut short (the loss, a scene): he is let go where he is, on the ground */
    abort() { if (!R) return; const r = R; R = null; lensK.want = 0; pose(false); if (r.m.body.mode === 'owned') r.m.body.mode = MOUNT_FEELS[r.kind].fly ? 'hover' : 'ground'; o.ride(null); o.lift(g()); const z = o.zip(); if (!o.walkable(z.x, z.z)) { z.x = r.offFrom.x || r.to.x; z.z = r.offFrom.z || r.to.z; } note('cut short'); },
    /** (for its probe) another height map */
    remap(data: string) { inRoom = skyRoom(g(), data); },
    /** (task ST4) he is taken from here: whatever he climbs or stands on lets go of him where he is */
    letGo() { foot.reset(); if (feetY !== null) o.lift(g()); /* (task RD1, 26 Dec, G-WAYBACK-1) from the top of a thing he is set on the ground, not at its height in the air */ feetY = null; if (holding) { holding = false; o.ride(null); o.act(null, { blend: .2 }); } },   // (task ST4)
    /** a bridge that will not carry him */
    weak: (t: RideThing) => deckKey(t) === 'weak',
    get limp() { return bridge?.state === 'limp' ? bridge.t : null; },
    /** every frame, whatever he does: the clock, the lens's ease */
    tick(dt: number) { clock += dt; if (dt > 0) stepped = true; /* (task RD1, 26 Dec, LENS-HOLD) */ tickOffer(dt); if (R) { if (bridge) tickBridge(dt, false); tickStands(); } const S = MOUNT_STEPS; lensK.k = clamp(lensK.k + (lensK.want > lensK.k ? dt / S.lensIn : lensK.want < lensK.k ? -dt / S.lensOut : 0), 0, 1); },
  };
}
export type RidePlace = ReturnType<typeof buildRidePlace>;
