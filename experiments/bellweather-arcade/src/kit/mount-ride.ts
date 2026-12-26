import * as T from 'three';
import { steeredSeat, type SeatFeel, type SeatLens } from './steered-seat';

// (task RD1, the whole file) A steered mount: a living or made thing that carries a rider through a built place under the player's
// stick. It is a steered seat (kit/steered-seat.ts) over level ground or in open air, with what that seat does not know: how it
// gathers itself and starts, how it comes to a stand, what stands in the way (a height map of the place, `Room`), how it is
// brought down again by the same stick, and a lens fitted to the mount's own box at any shape of picture.
//   In the air: forward beats up, back swoops down and gives speed, let go and it glides along level. Held back low over
//   ground that can be stood on, it slows and settles, and the ride is over. On the ground: forward goes, back stops, held
//   back at a stand gets off. The nose looks for a way round what stands ahead, as near as it can to where the stick asks.
// It draws nothing and makes no sound: `events` says what happened this tick. Game-agnostic.

/** what stands in the way at a point: the floor a body has under it and the ceiling over it (m, world y), for a body whose foot
 *  is at `y`. `radius`: how far round the point to look. A floor over its ceiling: nothing fits there */
export interface Room { at(x: number, z: number, y: number, radius: number, out: { floor: number; ceil: number }): void;
  /** (task RD1, D8) a small thing worth flying to, near (x, z): one who heads for it is drawn the last of the way to its middle, and within `reach` of it nothing turns him off but the things themselves */
  near?(x: number, z: number, y: number): { x: number; z: number; reach: number } | null }

/** a height map in three layers over a grid: the highest thing under head height, the lowest thing over it, and the highest of all */
export interface HeightGrid { x0: number; z0: number; cell: number; nx: number; nz: number; low: Float32Array; under: Float32Array; top: Float32Array }

const clamp = T.MathUtils.clamp, wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x)), sm = (k: number) => k * k * (3 - 2 * k);

/** the room in a height map. Each radius asked for is widened once and kept. Outside the map there is nothing but `ground` */
export function gridRoom(g: HeightGrid, ground: number): Room {
  const wide = new Map<number, HeightGrid>();
  function widened(r: number): HeightGrid {
    const n = Math.max(0, Math.round((r - g.cell * .5) / g.cell)); let w = wide.get(n); if (w) return w;
    if (!n) { wide.set(0, g); return g; }
    const low = new Float32Array(g.low.length), under = new Float32Array(g.low.length), top = new Float32Array(g.low.length);
    for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) {
      let l = -1e9, u = 1e9, t = -1e9;
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
        if (a * a + b * b > n * n + 1 || i + a < 0 || j + b < 0 || i + a >= g.nx || j + b >= g.nz) continue; const k = (j + b) * g.nx + i + a;
        l = Math.max(l, g.low[k]); u = Math.min(u, g.under[k]); t = Math.max(t, g.top[k]);
      }
      const k = j * g.nx + i; low[k] = l; under[k] = u; top[k] = t;
    }
    w = { ...g, low, under, top }; wide.set(n, w); return w;
  }
  return { at(x, z, y, radius, out) {
    const i = Math.round((x - g.x0) / g.cell), j = Math.round((z - g.z0) / g.cell);
    if (i < 0 || j < 0 || i >= g.nx || j >= g.nz) { out.floor = ground; out.ceil = 1e9; return; }
    const w = widened(radius), k = j * g.nx + i;
    // over everything, or under a roof: whichever it is nearer to
    if (w.under[k] > 1e8 || y >= w.top[k] - .5 || y > (w.under[k] + w.top[k]) / 2) { out.floor = Math.max(ground, w.top[k]); out.ceil = 1e9; }
    else { out.floor = Math.max(ground, w.low[k]); out.ceil = w.under[k]; }
  } };
}

export interface MountFeel extends SeatFeel {
  /** how fast it gets going, and how fast it stops (1/s) */
  go: number; stop: number;
  /** the share of its cruise it keeps with the stick let go (0: it stands) */
  loose: number;
  /** open air only: m/s more for each metre it stands over the ground, and the m/s a full drop gives */
  aloft?: number; dive?: number;
  /** open air only: how high it goes by itself when it takes off (m over the ground) */
  rise?: number;
  /** seconds it gathers itself before it is off */
  gather: number;
}

export interface MountLens {
  /** the share of the picture's height and width the mount and its rider may fill, seen from behind */
  tall: number; wide: number;
  /** how high it stands over the rider (a share of its distance) */
  high: number;
  /** metres it looks ahead of the rider, at its cruise */
  ahead: number;
  /** 1/s: how quickly it comes round behind, how quickly its place and its aim follow */
  follow: number; place: number; aim: number;
  /** degrees; degrees more at top speed */
  fov: number; rush: number;
  /** the share of the mount's lean and of its climb the lens takes */
  roll: number; pitch: number;
  /** metres to the outside of a hard turn; the nearest and farthest it stands */
  swing: number; near: number; far: number;
}

/** the mount's own size (m): nose to tail, wing to wing, foot to back; the rider's height over his seat */
export interface MountSize { long: number; wide: number; tall: number; rider: number }

/** how far behind the lens stands so the mount and its rider take no more of the picture than `L` allows */
export function lensBack(L: MountLens, s: MountSize, aspect: number, fov = L.fov): number {
  const v = Math.tan(fov * Math.PI / 360), high = (s.tall + s.rider) / 2 / (v * L.tall), wide = s.wide / 2 / (v * aspect * L.wide);
  return clamp(Math.max(high, wide) + s.long * .28, L.near, L.far);
}

export type MountEvent = 'off' | 'bank' | 'swoop' | 'skim' | 'bump' | 'turned back' | 'settle' | 'down';

export interface MountOpts {
  feel: MountFeel; lens: MountLens; size: MountSize;
  room: Room;
  /** the level it stands on */
  ground: number;
  /** x from, x to, z from, z to: it is turned back inside these, never stopped */
  ends: [number, number, number, number]; soft: number;
  /** may a rider be set down here? */
  land: (x: number, z: number) => boolean;
  /** a ground mount: can it stand here? */
  stand?: (x: number, z: number) => boolean;
  start: { x: number; y: number; z: number; yaw: number; /** (task RD1, 26 Dec, AP1-21) the way the lens looks as it sets out (a yaw): it goes round from there */ head?: number };
  /** where it goes when nobody steers, after `alone` s, and sets the rider down */
  home: { x: number; z: number }; alone: number;
  /** (task RD1, 25 Dec) nobody steers, or he is held back to land: the place nearest to (x, z) where it may set him down; without it, `home` */
  spot?: (x: number, z: number) => { x: number; z: number };
  aspect: () => number;
  /** less motion wanted */
  still?: () => boolean;
}

/** `yaw`: a turn about y after which -z points ahead */
export function mountRide(o: MountOpts) {
  const F: MountFeel = { ...o.feel, fly: o.feel.fly ? { ...o.feel.fly } : undefined, bob: [...o.feel.bob] as [number, number] }, air = !!F.fly, S = o.size, still = o.still ?? (() => false);
  const climb = F.fly?.climb ?? 0, high = F.fly?.high ?? 0, clear = F.fly?.low ?? 0;
  const [x0, x1, z0, z1] = o.ends;
  // the seat's a is x and its b is -z
  const surface = {
    at: (a: number, b: number, lift: number, out: T.Vector3) => out.set(a, o.ground + lift, -b),
    frame: (_a: number, _b: number, ea: T.Vector3, eb: T.Vector3, up: T.Vector3) => { ea.set(1, 0, 0); eb.set(0, 0, -1); up.set(0, 1, 0); },
    ends: [x0, x1, -z1, -z0] as [number, number, number, number], soft: o.soft,
  };
  const none: SeatLens = { back: 5, high: 2, ahead: 5, aim: 1, tilt: 0, follow: 2, fov: 50, rush: 0, swing: 0 };
  const seat = steeredSeat(surface, F, none, still), s = seat.state, events: MountEvent[] = [];
  // the head of the seat for a yaw: -z ahead at 0 is b, which is a quarter turn from a
  const headOf = (yaw: number) => yaw + Math.PI / 2;
  {   // it begins where it is, standing
    const y = Math.max(0, o.start.y - o.ground), low = F.fly?.low ?? 0; if (F.fly) F.fly.low = y; seat.set(o.start.x, -o.start.z, headOf(o.start.yaw), 0); if (F.fly) F.fly.low = low;
  }
  let t = 0, phase: 'gather' | 'ride' | 'down' | 'done' = 'gather', alone = 0, steered = 0, settle = 0, banked = 0, dropping = 0, skimming = false, bumpT = 0, sent: { x: number; z: number } | null = null, shift = 0, carried = false;
  // (task RD1, 25 Dec) the last of a way it goes by itself: one curve from where it is, at the speed it has, to the very place; so it always arrives
  let homing = 0, spot: { x: number; z: number } | null = null, last: { x: number; z: number; vx: number; vy: number; vz: number; secs: number; hump: number; asked: boolean } | null = null;
  let hurry = false;   // (task RD1, 26 Dec) he has asked to get off: it turns for the ground at once, comes down as it goes, and nothing calls it back
  let pull = 0;   // (task RD1, 25 Dec) seconds the stick has been held back: long enough, and it lands at the nearest place, not wherever it happens to be slow
  const curve = (p0: number, v: number, p3: number, secs: number, u: number) => { const w = 1 - u, p1 = p0 + v * secs / 3; return w * w * w * p0 + 3 * w * w * u * p1 + (3 * w * u * u + u * u * u) * p3; };
  function setOut(to: { x: number; z: number }, d: number, asked = false) {
    const secs = clamp(d / (F.cruise * .5), air ? 1.5 : .35, 5), l = { x: to.x, z: to.z, vx: Math.cos(s.way) * s.speed, vy: air ? clamp(s.rise, -4, 1) : 0, vz: -Math.sin(s.way) * s.speed, secs, hump: 0, asked };
    if (air) for (let i = 1; i < 18; i++) { const u = i / 20, y = curve(pos.y, l.vy, o.ground, secs, u); o.room.at(curve(pos.x, l.vx, l.x, secs, u), curve(pos.z, l.vz, l.z, secs, u), y + 1, half, q); l.hump = Math.max(l.hump, Math.min(7, (q.floor + .25 - y) / Math.sin(u * Math.PI))); }   // (over what stands in the way)
    last = l; from.copy(pos); shift = 0; phase = 'down'; events.push('settle');
  }
  const near = (d: number) => clamp(1 - d / o.soft, 0, 1);
  const pos = new T.Vector3(o.start.x, o.start.y, o.start.z), quat = new T.Quaternion(), mid = new T.Vector3(), r = { floor: 0, ceil: 0 }, q = { floor: 0, ceil: 0 }, tmp = new T.Vector3(), from = new T.Vector3(), up0 = new T.Vector3(0, 1, 0);
  const half = Math.min(S.wide, S.long) * .3 + .15, tallAll = S.tall + S.rider;   // (its wings may brush what its body clears)

  /** can it be there, going at this height? how much it would have to climb (m; 99: no way in) */
  function blocked(x: number, z: number, y: number, up: number): number {
    if (!air) return o.stand && !o.stand(x, z) ? 99 : 0;
    o.room.at(x, z, y + up, half, q); if (q.ceil - q.floor < tallAll + .1) return 99;
    return Math.max(0, q.floor + clear * .6 - (y + up));
  }
  /** the turn nearest the one asked for that has a clear way ahead */
  function wayRound(x: number): number {
    const sp = Math.max(s.speed, 1.5), ahead = air ? 1.15 : .7, y = pos.y; let best = x, bad = 1e9;
    for (const d of [0, .3, -.3, .6, -.6, .95, -.95, 1.3, -1.3, 1.8, -1.8]) {
      const w = clamp(x + d, -1.35, 1.35); let px = s.a, pz = -s.b, h = s.nose, cost = Math.abs(w - x) * .9; if (d && Math.abs(w - x) < .1) continue;
      for (let k = 1; k <= 7; k++) { const dt = ahead / 7; h -= F.turn * w * dt * .9; px += Math.cos(h) * sp * dt; pz -= Math.sin(h) * sp * dt; const N = o.room.near?.(px, pz, y); if (N && Math.hypot(px - N.x, pz - N.z) < N.reach) break;   // (task RD1, D8)
        const n = blocked(px, pz, y, climb * .55 * k * dt); if (n > .05) { cost += (8 - k) * (n > 50 ? 1.6 : Math.min(1.4, .3 + n)); if (n > 50) break; } }
      if (cost < bad - .01) { bad = cost; best = w; } if (!d && cost < .01) break;
    }
    return best;
  }

  const L = { pos: new T.Vector3(), look: new T.Vector3(), roll: 0, fov: o.lens.fov, head: 0, pitch: 0, back: 0, pull: 1, lift: 0, goes: 0, held: 0 /* (task RD1, 26 Dec, AP1-21) */, fresh: true };
  const seatUp = S.tall * .8;
  /** the lens: behind and over the rider, as far off as the mount is large; it is late on purpose, so a start and a stop are felt */
  function aim(dt: number) {
    const G = o.lens, k = (rate: number) => L.fresh ? 1 : 1 - Math.exp(-dt * rate), calm = still();
    const want = lensBack(G, S, o.aspect(), G.fov); L.back = L.fresh ? want : L.back + (want - L.back) * k(2);
    L.head = L.fresh ? o.start.head === undefined ? s.way : headOf(o.start.head) : L.head + wrap(s.way - L.head) * k(Math.max(t < 1.8 ? 3.2 : 0, G.follow * (.6 + Math.min(1, s.speed / F.cruise) * .6)));   // (task RD1, 26 Dec, AP1-21) `head`; it is round behind him by the time it is off the ground
    const pit = Math.atan2(s.rise, Math.max(4, s.speed)); L.pitch += (clamp(pit, -.6, .6) * G.pitch - L.pitch) * k(2.4);
    const ca = Math.cos(L.head), cz = -Math.sin(L.head), sw = calm ? 0 : -s.turning * G.swing * clamp(s.speed / F.cruise, 0, 1.2);
    // (the mount climbing, the lens sinks behind it and looks up past it; dropping, it stands over its back and sees what it drops to)
    const over = Math.atan(G.high) - L.pitch, D = L.back * L.pull, flat = Math.cos(over) * D, lift = Math.sin(over) * D;
    mid.set(pos.x, pos.y + seatUp + S.rider * .35, pos.z);
    tmp.set(mid.x - ca * flat - cz * sw, mid.y + lift + L.lift, mid.z - cz * flat + ca * sw);
    tmp.y = Math.max(tmp.y, o.ground + .7);
    if (L.fresh) L.pos.copy(tmp); else { const e = k(G.place); L.pos.lerp(tmp, e); L.pos.y += (tmp.y - L.pos.y) * k(3); }
    // out of what stands there: it comes in along its own line, and up
    let clearTo = 1; for (let i = 1; i <= 9; i++) { const u = i / 9, x = mid.x + (L.pos.x - mid.x) * u, z = mid.z + (L.pos.z - mid.z) * u, y = mid.y + (L.pos.y - mid.y) * u; o.room.at(x, z, y - .3, .35, q); if (y < q.floor + .22 || y > q.ceil - .22) { clearTo = Math.max(.42, (i - 1) / 9); break; } }
    // (task RD1, 26 Dec, AP1-21) a low roof over him or his bow, and the lens higher than it: it sinks under the roof's edge, or the roof fills the picture. A wall: it rises, as before
    let roof = 1e9; for (const d of [0, .3, .55]) { o.room.at(mid.x + ca * S.long * d, mid.z + cz * S.long * d, pos.y + .2, .2, q); if (q.floor < mid.y) roof = Math.min(roof, q.ceil); }
    const y0 = L.pos.y - L.lift, high = roof < y0 + .25 ? Math.max(roof - .25, mid.y - .1) - y0 : clearTo < 1 ? .9 : 0;
    const pull = clearTo < 1 ? Math.min(L.pull, Math.max(.42, L.pull * clearTo + .04)) : 1; L.pull += (pull - L.pull) * k(pull < L.pull ? 9 : 1.4); 
    // (one move, not many: what it has begun it holds for a while, and it goes there and back at one slow pace)
    L.held -= dt; if (Math.sign(high) === Math.sign(L.goes) ? Math.abs(high) > Math.abs(L.goes) : L.held <= 0) { if (Math.sign(high) !== Math.sign(L.goes)) L.held = 1.4; L.goes = high; } L.lift += (L.goes - L.lift) * k(L.goes ? 2.6 : 1);
    const lead = G.ahead * clamp(s.speed / F.cruise, .15, 1.5); tmp.set(mid.x + ca * lead, mid.y + Math.sin(L.pitch) * lead * .8 - .1, mid.z + cz * lead); tmp.lerp(mid, .35);
    if (L.fresh) L.look.copy(tmp); else L.look.lerp(tmp, k(G.aim));
    L.roll += ((calm ? 0 : s.lean * G.roll) - L.roll) * k(4);
    const rush = calm ? 0 : clamp((s.speed - F.cruise * .9) / Math.max(1, F.top - F.cruise * .9), 0, 1) * G.rush; L.fov += (G.fov + rush - L.fov) * k(2.4);
    L.fresh = false;
  }

  function place() {
    quat.copy(seat.quat); pos.copy(seat.pos);
    // it rolls about its middle, not about its feet
    const c = S.tall * .5; tmp.copy(up0).applyQuaternion(quat).multiplyScalar(-c); pos.add(tmp); pos.y += c;
    if (phase === 'gather') pos.y -= Math.sin(Math.min(1, t / F.gather) * Math.PI) * .16 * Math.min(1.5, S.tall);
  }
  place(); aim(0);

  return {
    pos, quat, state: s, events, lens: L, feel: F,
    get phase() { return phase; }, get yaw() { return s.nose - Math.PI / 2; }, get lean() { return s.lean; },
    /** how hard it works: 0 gliding, 1 climbing at full stretch (for its wings and legs) */
    effort: 0,
    /** seconds of real steering so far, and seconds since the stick was last touched */
    get steered() { return steered; }, get alone() { return alone; },
    /** the floor under it now (m, world y) */
    get floor() { return r.floor; },
    /** go there by itself now and set the rider down */
    send(x: number, z: number) { sent = { x, z }; },
    /** (task RD1, 26 Dec) he wants to get off: there, now, by the shortest way it can fly; the stick does not call it back */
    bringDown(x: number, z: number) { if (phase === 'done' || hurry) return; sent = { x, z }; hurry = true; homing = 0; },
    /** stop where it is and come down (a ground mount: stand) */
    tick(dt: number, stick: { x: number; y: number }) {
      events.length = 0; if (dt <= 0 || phase === 'done') return; dt = Math.min(dt, .1); t += dt; bumpT = Math.max(0, bumpT - dt);
      const dead = (v: number) => Math.abs(v) < .12 ? 0 : Math.sign(v) * Math.min(1, (Math.abs(v) - .12) / .82);
      let x = dead(stick.x), y = dead(stick.y); const hand = Math.hypot(x, y) > .01;
      if (hand) { alone = 0; steered += dt; } else alone += dt;
      x = Math.sign(x) * Math.pow(Math.abs(x), 1.35);   // (a small push is a small turn)
      const h = pos.y - o.ground, before = s.rise;
      if (phase === 'gather') {
        if (t >= F.gather) { phase = 'ride'; events.push('off'); if (F.fly) s.rise = 2.4; }
        seat.tick(dt, { x: 0, y: 0 }, 0); place(); aim(dt); this.effort += (.9 - this.effort) * dt * 5; return;
      }
      if (phase === 'down' && last) {   // (task RD1, 25 Dec)
        const l = last; if (!sent && (l.asked ? (y > .3 || Math.abs(x) > .6) && shift < l.secs * .8 || !hand && shift < l.secs * .35 : hand && shift < l.secs * .8)) { last = null; spot = null; homing = 0; pull = 0; phase = 'ride'; }   // (the player has the stick again: it is his; one who asked for the ground takes it back by pushing on, or by letting go early)
        else { shift += dt; const u = Math.min(1, shift / l.secs), px = pos.x, pz = pos.z, nx = curve(from.x, l.vx, l.x, l.secs, u), nz = curve(from.z, l.vz, l.z, l.secs, u), v = Math.hypot(nx - px, nz - pz) / dt, y = curve(from.y, l.vy, o.ground, l.secs, u) + l.hump * Math.sin(u * Math.PI);
          seat.tick(dt, { x: v > .6 ? seat.toward(Math.atan2(-(nz - pz), nx - px), .9) : 0, y: air ? -1 : 0 }, v); s.a = nx; s.b = -nz; place(); pos.x = nx; pos.z = nz; pos.y = Math.max(o.ground, y); if (air) s.height = pos.y - o.ground; aim(dt); this.effort += (.6 - this.effort) * dt * 4;
          if (u >= 1) { phase = 'done'; events.push('down'); } return; }
      }
      if (phase === 'down') {   // the last metre: it folds down on to the ground
        shift += dt; const D = air ? .75 : .2, k = Math.min(1, shift / D); seat.tick(dt, { x: 0, y: 0 }, 0); s.lean *= 1 - Math.min(1, dt * 6); place(); pos.y = from.y + (o.ground - from.y) * sm(k); aim(dt); this.effort += (.7 - this.effort) * dt * 5;
        if (k >= 1) { phase = 'done'; events.push('down'); } return;
      }
      // nobody steers: it takes the rider home and sets him down
      pull = y < -.45 && Math.abs(x) < .6 ? pull + dt : 0; const asked = !sent && pull > (air ? clamp(.35 + h * .15, .35, 1.6) : .9);   // (task RD1, 25 Dec) (from high up a short pull is a swoop)
      const goal = sent ?? (asked ? spot ??= o.spot?.(pos.x + Math.cos(s.way) * s.speed * .7, pos.z - Math.sin(s.way) * s.speed * .7) ?? o.home : alone > o.alone ? spot ??= o.spot?.(pos.x, pos.z) ?? o.home : null); let landing = false, spare = 1; if (!goal) { homing = 0; spot = null; }   // (task RD1, 25 Dec)
      if (goal) { const d = Math.hypot(goal.x - pos.x, goal.z - pos.z); homing += dt; if (d < (air ? asked || hurry ? 9 : 4.5 : .9) || homing > (asked ? 2.5 : hurry && air ? 2.2 : 6) || hurry && air && homing > .35 && Math.abs(wrap(Math.atan2(pos.z - goal.z, goal.x - pos.x) - s.way)) < .6 /* (task RD1, 26 Dec) it has turned to it */) { setOut(goal, hurry && air ? Math.hypot(d, h) : d, asked); return; } }   // (task RD1, 25 Dec) it stopped short of the place it was to land on, or low over ground nobody can stand on, and hung there
      if (goal) { const dx = goal.x - pos.x, dz = goal.z - pos.z, d = Math.hypot(dx, dz); x = seat.toward(Math.atan2(-dz, dx), .9); spare = clamp((d - .6) / 5, .12, 1); if (d < 2.6 && air && h > 1.6) spare = Math.max(spare, .3);
        y = !air ? 1 : d < 3.2 + h * .8 || hurry && h > 3 /* (task RD1, 26 Dec) */ ? -1 : 0; if (d < (air ? 1.8 : .9)) landing = true; }
      // it is no use holding it against the end of its sky: the nearer that is and the straighter it heads for it, the more it comes round by itself
      if (!goal) { const vx = Math.cos(s.nose), vz = -Math.sin(s.nose), k = Math.max(vx * near(x1 - pos.x), -vx * near(pos.x - x0), vz * near(z1 - pos.z), -vz * near(pos.z - z0)); if (k > .12) x += (seat.toward(Math.atan2(-(o.home.z - pos.z), o.home.x - pos.x), 1) - x) * Math.min(1, k * 1.7); }
      // asked down where nobody can stand: it takes him to where one can, low and unhurried, and goes down there
      let carry = false; if (air && !goal && y < -.45 && pos.y - Math.max(r.floor, o.ground) < clear + 1.1 && !o.land(pos.x, pos.z)) { carry = true; x = seat.toward(Math.atan2(-(o.home.z - pos.z), o.home.x - pos.x), 1); if (bumpT <= 0 && !carried) { bumpT = 3; events.push('turned back'); } } carried = carry;
      if (air && hand && !goal && !carry) { const N = o.room.near?.(pos.x, pos.z, pos.y); if (N) { const dx = N.x - pos.x, dz = N.z - pos.z, to = Math.atan2(-dz, dx), off = Math.abs(wrap(to - s.way)), k = clamp((.6 - off) / .3, 0, 1) * (x * seat.toward(to, 1) < -.25 ? 0 : 1); if (Math.hypot(dx, dz) > .5) x += (clamp(wrap(s.way - to) * 6, -1.3, 1.3) - x) * k; } }   // (task RD1, D8) (not when he steers away from it)
      if (!landing) x = wayRound(x);

      o.room.at(pos.x, pos.z, pos.y, half, r); const over = pos.y - Math.max(r.floor, o.ground);
      let want: number, gain: number;
      if (air) {
        const C = F.cruise + Math.min(8, Math.max(0, h - 1)) * (F.aloft ?? 0);
        // the drop gives speed, the climb costs it; let go and it glides along
        want = y > 0 ? C * (1 - .18 * y) : C * (hand || goal ? 1 : F.loose); if (hand && !y) want = C * .92; if (y < 0) want = C + (F.dive ?? 0) * -y * clamp(over / 3, 0, 1);
        if (!hand && !goal && t < 2.6) want = C * F.loose;
        const low = over < clear + .75; if (low && y < -.45) want = Math.min(want, C * Math.max(0, 1 + y * 1.25)); if (carry) want = C * .7; if (goal) want *= spare; if (landing) want = 0;
        gain = want > s.speed ? F.go : low && y < -.45 ? F.stop : F.go * .55;
        // coming down: low, slow, held back, and ground under it that a man can stand on
        const can = low && s.speed < 2.2 && (y < -.45 || landing), ok = can && o.land(pos.x, pos.z); settle = ok ? settle + dt : 0;
        if (settle > .22) { phase = 'down'; events.push('settle'); from.copy(pos); shift = 0; }
        F.fly!.low = Math.max(0, r.floor - o.ground) + clear; F.fly!.high = Math.max(F.fly!.low + .05, Math.min(high, r.ceil - o.ground - tallAll - .2));
        // (down is quicker than up, and near the ground it eases)
        F.fly!.climb = y < 0 ? climb * 1.5 * clamp(.25 + over / 3, .3, 1) : climb * (1 - .62 * sm(clamp((h - 3.5) / 7, 0, 1)));   // (the first metres go quickly; high up is there for one who keeps asking)
        if (t < F.gather + 1.1 && y >= 0 && h < (F.rise ?? 1.6)) y = Math.max(y, .8);   // it takes off by itself
        if (y <= 0 && !goal && r.ceil > 1e8) { const n = blocked(pos.x + Math.cos(s.way) * s.speed * .8, pos.z - Math.sin(s.way) * s.speed * .8, pos.y, 0); if (n > .1 && n < 50) y = Math.min(1, .4 + n); }   // (over a wall it lifts by itself)
      } else {
        want = goal ? F.top * .55 * spare : y < 0 ? 0 : clamp(Math.max(y, Math.abs(x) * .4, F.loose), 0, 1) * F.top; if (landing) want = 0; if (y < 0 && s.speed < 1 && !goal) want = 0;
        gain = want > s.speed ? F.go : F.stop * (y < 0 ? 1.6 : 1);
        settle = s.speed < .5 && (y < -.5 || landing) && o.land(pos.x, pos.z) ? settle + dt : 0; if (settle > .3) { phase = 'down'; events.push('settle'); from.copy(pos); shift = 0; }
        F.bob = [o.feel.bob[0] * clamp(s.speed / F.cruise, .12, 1.4), o.feel.bob[1]];
      }
      // (the seat's own gain toward a pace is 1.1 a second: asked for more, it gives this mount's)
      const pace = Math.max(0, s.speed + (want - s.speed) * gain / 1.1), a = s.a, b = s.b;
      seat.tick(dt, { x, y: air ? y : 0 }, pace);
      // no way in: it does not go in. It slides along what it met and turns off
      { const X = s.a, Z = -s.b; o.room.at(X, Z, pos.y, half, q); let shut = air ? q.ceil - q.floor < tallAll + .1 || q.floor > pos.y + 1.1 : !!o.stand && !o.stand(X, Z);
        // (task RD1, RD1-D7) it already stands in such a place (it set out there, or was pressed in): then nothing holds it, or it would never get out
        if (shut) { if (air) { o.room.at(a, -b, pos.y, half, q); if (q.ceil - q.floor < tallAll + .1 || q.floor > pos.y + 1.1) shut = false; } else if (!o.stand!(a, -b)) shut = false; }
        if (shut) { const free = (nx: number, nz: number) => { if (!air) return !o.stand || o.stand(nx, nz); o.room.at(nx, nz, pos.y, half, q); return q.ceil - q.floor >= tallAll + .1 && q.floor <= pos.y + 1.1; };
          if (free(X, -b)) s.b = b; else if (free(a, Z)) s.a = a; else { s.a = a; s.b = b; }
          if (s.speed > 2.5 && bumpT <= 0) { bumpT = 1; events.push('bump'); } s.speed *= Math.max(0, 1 - dt * 5); s.nose = wrap(s.nose - Math.sign(x || 1) * F.turn * dt); } }
      if (air) { o.room.at(s.a, -s.b, pos.y, half, r); const f = r.floor - o.ground + clear * .55; if (s.height < f) { s.height += (f - s.height) * Math.min(1, dt * 9); s.rise = Math.max(s.rise, 0); } }
      place();
      // what happened
      if (Math.abs(s.lean) > F.lean * .42 && s.speed > F.cruise * .6) { if (!banked) { banked = 1; events.push('bank'); } } else if (Math.abs(s.lean) < F.lean * .15) banked = 0;
      if (air) { if (s.rise < -2.2) { dropping += dt; if (dropping > .35 && dropping - dt <= .35) events.push('swoop'); } else if (s.rise > -.6) dropping = 0;
        const now = over < clear + .5 && s.speed > F.cruise * .8; if (now && !skimming && before < -.5) events.push('skim'); skimming = now; }
      const work = air ? clamp(.28 + s.rise * .22 + Math.max(0, want - s.speed) * .12, 0, 1.15) : clamp(s.speed / F.top, 0, 1); this.effort += (work - this.effort) * Math.min(1, dt * 4);
      aim(dt);
    },
  };
}
/** (task RD1, 26 Dec, AP1-21) which way it sets out, so that it carries him clear of what hangs over the place before the lens has settled behind him: the ride's own first `secs`
 *  flown for each way, the one he looks first, then further and further round; the first in which little comes between, else the best. One way a call, so no picture waits for it */
/** (task RD1, 26 Dec, AP1-21) is somebody who stands at (x, z) in the hull of a mount at (mx, mz) that points along `yaw`, or within `clear` m of it? */
export function inHull(S: MountSize, mx: number, mz: number, yaw: number, x: number, z: number, clear = .25) { const dx = x - mx, dz = z - mz, f = -dx * Math.sin(yaw) - dz * Math.cos(yaw), s = dx * Math.cos(yaw) - dz * Math.sin(yaw); return Math.abs(f) < S.long * .5 + clear && Math.abs(s) < Math.min(S.wide * .5, S.long * .3) + clear; }
export function wayOut(o: MountOpts, secs = 5, from = .5, /** who stands about: a way through nobody is wanted */ people: { x: number; z: number }[] = []) {
  const q = { floor: 0, ceil: 0 }, S = o.size, y0 = o.start.yaw; let best = y0, bad = 1e9, at = 0;
  return {
    get yaw() { return best; }, get done() { return at > 15; },
    /** one more way tried */
    step() {
      if (at > 15) return; const d = (at % 2 ? 1 : -1) * Math.ceil(at / 2) * Math.PI / 8; at++;
      const r = mountRide({ ...o, start: { ...o.start, yaw: y0 + d } }); let sum = 0, n = 0, was0 = 0, hits = 0; const met = new Set<object>(), swept = new Set<object>(), B = o.start; for (let u = 0; u <= Math.abs(d) + .01; u += .2) for (const f of people) if (inHull(S, B.x, B.z, y0 + Math.sign(d) * u, f.x, f.z)) swept.add(f);
      for (let t = 0; t < secs; t += .1) { was0 = r.pos.y; r.tick(.1, { x: 0, y: t < .6 ? 0 : 1 }); if (r.events.includes('bump')) hits++; if (t < from) continue; n++; sum += Math.min(8, Math.max(0, (r.pos.y - was0) / .1 - 4) * 1.5); /* (thrown up over a tree: no) */ const L = r.lens.pos, c = r.pos; if (c.y - B.y < 1.9) for (const f of people) if (inHull(S, c.x, c.z, r.yaw, f.x, f.z)) met.add(f); const fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw);
        const hid = (x: number, y: number, z: number) => { let was = y; for (let j = 1; j <= 10; j++) { const u = j / 10, h = y + (L.y - y) * u; o.room.at(x + (L.x - x) * u, z + (L.z - z) * u, h, .3, q); if (h < q.floor || h > q.ceil || q.floor > was + .05 && q.floor > y + 1 || q.ceil < was - .05) return 1; was = h; } return 0; };
        sum += hid(c.x, c.y + S.tall * .8 + S.rider * .35, c.z) + hid(c.x + fx * S.long * .5, c.y + S.tall * .5, c.z + fz * S.long * .5) * .6; o.room.at(c.x, c.z, c.y, .3, q); if (q.ceil < 1e8) sum += .3; }
      const cost = sum / n + hits * .4 /* (against a roof or a trunk: no) */ + Math.abs(d) * .06 + met.size * 1.2 + swept.size * .15 /* (who stands where it only swings round steps back; a way blind under a roof is worse) */; if (cost < bad) { bad = cost; best = y0 + d; } if (cost - Math.abs(d) * .06 < .12) at = 16;
    },
  };
}
export type MountRide = ReturnType<typeof mountRide>;
