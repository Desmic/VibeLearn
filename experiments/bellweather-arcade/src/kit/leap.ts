// (task JG1, the whole file) Leaving the ground by the player's hand: a jump, a glide, and the way back from a missed edge.
// Motion only: no picture, no sound, no game content, and nothing imported, so it runs in plain node (tools/leap-table.mjs).
//   const leap = buildLeap({ feel, world, onMoment });
//   each frame: const p = leap.tick(dt, { x, z, vx, vz, push, on }, { pressed, held, low });
//     p.up false: he is on foot; whoever walks him goes on doing so, at the height p.stand, at p.walkK of his speed
//     p.up true: he is where the leap says (p.x, p.y, p.z), going p.vx, p.vz
//   leap.bring(x, z, secs)   he opens and comes down on that spot by himself, whatever is pushed; p.up is false when he stands there
//   leap.down()   somebody else takes him (a ride, a scene, a cut): he is on foot again at once, with no landing
// Heights are his feet's (m, world y). Speeds m/s, times s. Forward and sideways are the world's x and z.

export interface LeapFeel {
  /** how high his feet go when the ask is kept (m); `low`: the share of it a short ask gives, where the way of asking has a short one */
  height: number; low: number;
  /** m/s² on the way up; near the top (slower than `hang.speed`) and on the way down it is this times `hang.k`, `down` */
  gravity: number; hang: { speed: number; k: number }; down: number;
  /** the fastest he falls */
  most: number;
  /** in the air: the least top speed a full push reaches, how quickly the push changes his way (m/s²), how quickly he slows with no push */
  air: { speed: number; turn: number; rest: number };
  /** open: along at a full push, down a second, how quickly the way changes, s to catch a fall, s after the top before a kept ask opens him, how low over the ground he may still open (m) */
  glide: { speed: number; sink: number; turn: number; rest: number; catch: number; after: number; clear: number };
  /** s after an edge in which an ask is still a jump; s before a landing in which an ask counts as he lands */
  late: number; early: number;
  /** a lip this far above his feet takes him on to it (m); a step down smaller than `step` is walked, not fallen */
  lip: number; step: number;
  /** a landing slower than `soft` weighs nothing, one at `full` weighs all; the share of his walk a full one takes, and for how long (s at nothing, s more at full) */
  land: { soft: number; full: number; slow: number; secs: number; more: number };
  /** a missed edge: this far under the ground he left (m) he is brought back, at this speed (m/s) but within these times (s), over an arc this high (m); this far from it (m) he is brought back too */
  back: { under: number; speed: number; secs: [number, number]; high: number; far: number };
  /** open and leaning into a wind that holds him: after this long (s) it turns him round and sets him down, at this speed (m/s) but within these times (s), lifting him this much first (m) */
  turned: { after: number; speed: number; secs: [number, number]; high: number };
  /** the lens: the share of a jump's height it follows, how quickly (1/s) on foot, in a jump, open and falling; how much farther off it goes when he is open (m), and more for each metre under him, at most; it never goes more than `under` below the ground he left (m): from there the ground's own edge would hide him */
  lens: { rise: number; under: number; foot: number; jump: number; open: number; out: number; each: number; most: number; ease: number };
}

export interface LeapWorld {
  /** the highest thing at (x, z) his feet could stand on that is not above `feet`; null: nothing under him at all */
  under(x: number, z: number, feet: number): number | null;
  /** is there room for his body at (x, z) with his feet at this height */
  free(x: number, z: number, feet: number): boolean;
  /** the underside of what is over him there (m); null: sky */
  roof?(x: number, z: number, feet: number): number | null;
  /** the wind there: along x and z, and up; it carries him only while he is open */
  wind?(x: number, z: number, feet: number): { x: number; z: number; up: number } | null;
  /** the height of the level ground: a missed edge is counted from there when he left from something higher */
  floor?: number;
  /** the nearest ground with room for him, for one who left from high up and missed */
  shore?(x: number, z: number): { x: number; y: number; z: number } | null;
  /** (task ST1) the highest top of the low things just ahead the way he goes, which a short hop is given the height for; null: none */
  ahead?(x: number, z: number, feet: number, vx: number, vz: number): number | null;
}

export type LeapState = 'foot' | 'rise' | 'top' | 'fall' | 'glide' | 'back' | 'bring';
export type LeapMoment = 'rise' | 'glide' | 'turned' | 'fall' | 'land';
export interface LeapWho { x: number; z: number; /** his walk's velocity now */ vx: number; vz: number; /** where the push asks him to go, 0 … 1 long */ push: { x: number; z: number }; /** may he leave the ground now */ on: boolean }
/** `pressed`: asked this frame; `held`: still asking; `low`: let go early by a way of asking that has a short jump */
export interface LeapAsk { pressed: boolean; held: boolean; low?: boolean }
export interface LeapPose {
  up: boolean; state: LeapState; x: number; y: number; z: number; vx: number; vy: number; vz: number;
  /** the height he stands at when on foot */ stand: number; /** the share of his walk he has just after a landing */ walkK: number;
  /** open: 0 … 1 */ open: number; /** leaning into a turn while open, -1 (his left) … 1 */ bank: number;
  /** true on the frame he lands, and how hard, 0 … 1 */ landed: boolean; hard: number;
  /** where the lens should take his feet to be, and how much farther off it stands (m) */ lensY: number; lensOut: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), sm = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const STEP = 1 / 120;

/** the speed he leaves the ground with to rise `h`, the soft top counted in */
export function leapSpeed(F: LeapFeel, h: number) { const g = F.gravity, a = F.hang.speed ** 2 / (2 * g * F.hang.k); return h <= a ? Math.sqrt(2 * g * F.hang.k * h) : Math.sqrt(2 * g * (h - a) + F.hang.speed ** 2); }

export function buildLeap(o: { feel: LeapFeel; world: LeapWorld; stand?: number; onMoment?: (what: LeapMoment, hard: number) => void }) {
  const F = o.feel, W = o.world;
  let state: LeapState = 'foot', x = 0, y = o.stand ?? 0, z = 0, vx = 0, vy = 0, vz = 0, stand = y;
  let sinceFoot = 0, sinceAsk = 9, sinceTop = 0, jumped = false, cut = false, keep = true, open = 0, bank = 0, top0 = 0, walkT = 9, walkFor = 1, walkLess = 0, fresh = true;
  let lensY = y, lensOut = 0, rest = 0, sinceRise = 0;
  const from = { x: 0, y, z: 0 }, off = { x: 0, y: 0, z: 0, k: 0, secs: 1 }, to = { x: 0, y, z: 0 }; let lean = 0, hop = 0, wasGlide = false;
  const pose: LeapPose = { up: false, state, x, y, z, vx, vy, vz, stand, walkK: 1, open: 0, bank: 0, landed: false, hard: 0, lensY, lensOut };
  const say = (w: LeapMoment, hard = 0) => o.onMoment?.(w, hard);

  function rise(low: boolean) {
    state = 'rise'; vy = leapSpeed(F, F.height); cut = low; sinceRise = 0; jumped = true; keep = true; sinceAsk = 9; sinceTop = 0; top0 = Math.max(vx * vx + vz * vz, 0) ** .5; say('rise');
  }
  function land(at: number) {
    const hard = clamp((-vy - F.land.soft) / (F.land.full - F.land.soft), 0, 1);
    y = stand = at; vy = 0; state = 'foot'; jumped = false; sinceFoot = 0; walkT = 0; walkFor = F.land.secs + F.land.more * hard; walkLess = F.land.slow * hard; pose.landed = true; pose.hard = hard; say('land', hard);
  }
  const base = () => Math.min(from.y, W.floor ?? from.y);
  function goBack() {
    const u0 = W.under(from.x, from.z, from.y + .05), stands = u0 !== null && u0 > from.y - F.step && W.free(from.x, from.z, u0), s = !stands || from.y - base() > F.back.under ? W.shore?.(x, z) : null; to.x = (s ?? from).x; to.y = (s ?? from).y; to.z = (s ?? from).z;   // (from high up, or from something that has gone since: the nearest ground)
    const d = Math.hypot(to.x - x, to.y - y, to.z - z); state = 'back'; off.x = x; off.y = y; off.z = z; off.k = 0; off.secs = clamp(d / F.back.speed, F.back.secs[0], F.back.secs[1]); vx = vy = vz = 0;
  }
  /** he is carried to a spot, open: `up`: how much he is lifted on the way */
  function carry(px: number, py: number, pz: number, secs: number, up: number) {
    if (state === 'foot') { from.x = x; from.y = y; from.z = z; } wasGlide = state === 'glide'; state = 'bring'; to.x = px; to.y = py; to.z = pz; off.x = x; off.y = y; off.z = z; off.k = 0; off.secs = Math.max(.2, secs); hop = up; lean = 0; jumped = true; if (!wasGlide) say('glide');
  }
  /** the wind has had enough of being leaned on: back to the ground it guards, or a few metres the way it blows */
  function turn(wx: number, wz: number) {
    const l = Math.hypot(wx, wz) || 1; let s = W.shore?.(x, z) ?? null;
    for (let r = 3; !s && r > .8; r -= .5) { const px = x + wx / l * r, pz = z + wz / l * r, u = W.under(px, pz, y); if (u !== null && W.free(px, pz, u)) s = { x: px, y: u, z: pz }; }
    const p = s ?? from, d = Math.hypot(p.x - x, p.y - y, p.z - z); say('turned'); carry(p.x, p.y, p.z, clamp(d / F.turned.speed, F.turned.secs[0], F.turned.secs[1]), F.turned.high);
  }
  /** open, and a scene or a card has begun: he comes down where he is, or on the nearest ground, by himself */
  function settle() {
    const u = W.under(x, z, y), s = u !== null && W.free(x, z, u) ? { x, y: u, z } : W.shore?.(x, z) ?? null; if (!s) { state = 'fall'; sinceTop = F.glide.after; say('fall'); return; }
    carry(s.x, s.y, s.z, clamp(Math.hypot(s.x - x, s.y - y, s.z - z) / 3.2, .35, 1.8), 0);
  }
  /** along by the way he goes, as far as there is room; what he meets takes the part of his way that goes into it */
  function along(h: number) {
    const nx = x + vx * h, nz = z + vz * h;
    if (W.free(nx, nz, y)) { x = nx; z = nz; return; }
    // a lip a little over his feet: up on to it
    if (vy < 2) { const t = W.under(nx, nz, y + F.lip); if (t !== null && t > y && W.free(nx, nz, t)) { x = nx; z = nz; y = t; if (vy < 0) land(t); return; } }
    if (W.free(nx, z, y)) { x = nx; vz *= .2; return; }
    if (W.free(x, nz, y)) { z = nz; vx *= .2; return; }
    vx *= .2; vz *= .2;
    // he is in it already (it came up beside him as he fell): out by the nearest side
    if (!W.free(x, z, y)) for (const dry of [true, false] /* (task ST1) a side with ground under it first: off a railing toward the court he was put out on the sky's side */) for (let r = .06; r < .9; r += .06) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * Math.PI / 8) * r, pz = z + Math.sin(a * Math.PI / 8) * r; if (W.free(px, pz, y) && (!dry || W.under(px, pz, y) !== null)) { const k = Math.min(1, 4 * h / r); x += (px - x) * k; z += (pz - z) * k; return; } }
  }
  function steer(h: number, px: number, pz: number, most: number, turn: number, slow: number, wx = 0, wz = 0) {
    const P = Math.hypot(px, pz), tx = px * most + wx, tz = pz * most + wz, dx = tx - vx, dz = tz - vz, d = Math.hypot(dx, dz), a = (P > .05 || wx || wz ? turn : slow) * h;
    if (d <= a) { vx = tx; vz = tz; } else { vx += dx / d * a; vz += dz / d * a; }
  }
  /** (task ST1) cut now, would his hop be too low, or over too soon, for the low thing he hops at? */
  function short(who: LeapWho) { const p = who.push, by = Math.hypot(p.x, p.z) > .1; /* (stopped by its side already, he has no speed: then the way he is pushed) */ const t = W.ahead?.(x, z, from.y, by ? p.x : vx, by ? p.z : vz) ?? null; return t !== null && y + vy * vy * Math.max(.2, F.low) / (2 * F.gravity) < t + .2; }
  /** one small step in the air */
  function step(h: number, who: LeapWho, ask: LeapAsk) {
    if (state === 'back') {
      off.k = Math.min(1, off.k + h / off.secs); const u = sm(off.k); x = off.x + (to.x - off.x) * u; z = off.z + (to.z - off.z) * u;
      y = off.y + (to.y - off.y) * sm(off.k * 1.25) + Math.sin(Math.PI * clamp((off.k - .25) / .75, 0, 1)) * F.back.high; if (off.k >= 1) { vx = vz = 0; vy = 0; land(to.y); } return;
    }
    if (state === 'bring') {
      const k0 = off.k, ox = x, oy = y, oz = z; off.k = Math.min(1, off.k + h / off.secs); const u = sm(off.k); x = off.x + (to.x - off.x) * u; z = off.z + (to.z - off.z) * u; y = off.y + (to.y - off.y) * off.k ** 1.6 + hop * Math.sin(Math.PI * Math.min(1, off.k * 1.15)) * (1 - off.k);
      if (off.k > k0) { vx = (x - ox) / h; vy = (y - oy) / h; vz = (z - oz) / h; } bank += -bank * Math.min(1, h * 5); if (off.k >= 1) land(to.y); return;
    }
    const px = who.push.x, pz = who.push.z, g = F.gravity, v0 = vy;
    if (state === 'glide') {
      const w = W.wind?.(x, z, y) ?? null, ox = vx, oz = vz; steer(h, px, pz, F.glide.speed, F.glide.turn + (w ? Math.hypot(w.x, w.z) : 0), F.glide.rest, w?.x ?? 0, w?.z ?? 0);
      const ww = w ? Math.hypot(w.x, w.z) : 0, pp = Math.hypot(px, pz); lean = w && ww > 2 && pp > .3 && px * w.x + pz * w.z < -.5 * ww * pp && Math.hypot(vx, vz) < 1.6 ? lean + h : Math.max(0, lean - h * 2);
      if (w && lean > F.turned.after) { turn(w.x, w.z); return; }
      const s = Math.hypot(vx, vz), side = s > .4 ? ((vx - ox) * -vz + (vz - oz) * vx) / s / h : 0; bank += (clamp(side / F.glide.turn, -1, 1) - bank) * Math.min(1, h * 5);
      vy += (-F.glide.sink + (w?.up ?? 0) - vy) * (1 - Math.exp(-h * 3 / F.glide.catch));
    } else {
      steer(h, px, pz, Math.max(F.air.speed, top0), F.air.turn, F.air.rest); bank += -bank * Math.min(1, h * 6);
      const near = Math.abs(vy) < F.hang.speed; let k = near ? F.hang.k : vy < 0 ? F.down : 1;
      sinceRise += h; if (cut && vy > 0 && sinceRise > .07 /* (task ST1) the way he goes is not known on the very first frames of a quick tap */ && !short(who)) k = Math.max(k, 1 / Math.max(.2, F.low));   // (let go early: he comes to the top sooner)
      vy = Math.max(-F.most, vy - g * k * h);
      if (state === 'rise' && near) state = 'top'; if ((state === 'rise' || state === 'top') && vy < -F.hang.speed) { state = 'fall'; say('fall'); }
      if (vy < 0) sinceTop += h;
    }
    if (state !== 'glide') lean = 0;
    along(h); if (state === 'foot') return;
    const ceil = W.roof?.(x, z, y); if (vy > 0 && ceil !== null && ceil !== undefined && y + vy * h > ceil) { vy = 0; y = Math.min(y, ceil); }
    const was = y; y += (v0 + vy) / 2 * h;
    const u = W.under(x, z, was + .02); if (vy <= 0 && u !== null && y <= u) { land(u); return; }
    if ((u === null && y < base() - F.back.under) || Math.hypot(x - from.x, z - from.z) > F.back.far) goBack();
  }

  const api = {
    get state() { return state; }, get up() { return state !== 'foot'; },
    /** the last ground he stood on that would hold him still (x, y, z) */
    from: from as Readonly<{ x: number; y: number; z: number }>,
    pose: pose as Readonly<LeapPose>,
    /** he is on foot at once; `at`: at this height; `spot`: on other ground than before, here: a missed edge never brings him back to the old one */
    down(at?: number, spot?: { x: number; z: number }) { if (spot && at !== undefined) { from.x = spot.x; from.y = at; from.z = spot.z; } /* (task ST1, W1226-ST4-02) */ state = 'foot'; vx = vy = vz = 0; jumped = false; sinceAsk = 9; walkT = 9; open = bank = 0; if (at !== undefined) y = stand = at; fresh = true; pose.up = false; pose.state = 'foot'; },
    /** he opens and comes down to stand at (x, z), in `secs`, whatever is pushed: a scene's call */
    bring(px: number, pz: number, secs: number, lift?: number /* (task ST1, LEAP-2) */) { const u = W.under(px, pz, (W.floor ?? stand) + 1.2) ?? W.under(px, pz, y + .1); if (u === null) return false; carry(px, u, pz, secs, lift ?? (state === 'foot' ? .8 : .3)); return true; },
    /** the ground he stands on has another height now (somebody else lifts or lowers it) */
    ground(at: number) { if (state === 'foot') y = stand = at; },
    tick(dt: number, who: LeapWho, ask: LeapAsk): LeapPose {
      pose.landed = false; pose.hard = 0; if (dt > 0) {
        sinceAsk = ask.pressed ? 0 : sinceAsk + dt; walkT += dt;
        if (state === 'foot') {
          x = who.x; z = who.z; vx = who.vx; vz = who.vz; const u = W.under(x, z, stand + F.step);
          if (u === null || u < stand - F.step) { state = 'fall'; vy = 0; jumped = false; sinceFoot = 0; sinceTop = 0; keep = false; cut = false; top0 = Math.hypot(vx, vz); say('fall'); }
          else { y = stand = u; sinceFoot = 0; if (W.free(x, z, u)) { from.x = x; from.y = u; from.z = z; } }
          if (state === 'foot' && who.on && sinceAsk <= F.early) rise(!!ask.low);
        } else if (state !== 'back' && state !== 'bring') {
          sinceFoot += dt;
          if (!ask.held) keep = false; if (ask.low && state === 'rise') cut = true;
          const high = () => { const u = W.under(x, z, y); return u === null ? 99 : y - u; };
          if (state === 'glide' && !who.on) settle();
          else if (state === 'glide') { if (!ask.held) { state = 'fall'; sinceTop = F.glide.after; say('fall'); } }
          else if (ask.pressed && !jumped && sinceFoot <= F.late && who.on) rise(!!ask.low);
          else if (vy <= (keep ? 0 : F.hang.speed) && ask.held && (!keep || sinceTop >= F.glide.after) && who.on && high() > F.glide.clear) { state = 'glide'; sinceAsk = 9; say('glide'); }
        }
        // small even steps, so he goes the same way at 20, 30, 60 and 144 frames a second
        rest += dt; while (rest >= STEP) { rest -= STEP; if (state !== 'foot') step(STEP, who, ask); }
        if (state === 'foot') { rest = 0; bank = 0; }
        open = clamp(open + (state === 'glide' || state === 'bring' ? dt / .22 : -dt / .16), 0, 1);
        // the lens: a jump lifts it only a little, so the picture does not bob; open, it goes with him and stands farther off
        const L = F.lens, air = state !== 'foot', glide = state === 'glide' || state === 'bring', left = from.y, want = !air ? stand : glide || y < left ? Math.max(y, base() - L.under) : left + (y - left) * L.rise, k = !air ? L.foot : glide ? L.open : y < left ? L.foot : L.jump;
        if (fresh) { lensY = stand; fresh = false; } lensY += (want - lensY) * (1 - Math.exp(-dt * k));
        const u = glide ? W.under(x, z, y) : null, deep = glide ? (u === null ? 9 : y - u) : 0; lensOut += ((glide ? Math.min(L.most, L.out + deep * L.each) : 0) - lensOut) * (1 - Math.exp(-dt * L.ease));
      }
      pose.up = state !== 'foot'; pose.state = state; pose.x = x; pose.y = y; pose.z = z; pose.vx = vx; pose.vy = vy; pose.vz = vz; pose.stand = stand; pose.open = open; pose.bank = bank; pose.lensY = lensY; pose.lensOut = lensOut;
      pose.walkK = walkT >= walkFor ? 1 : 1 - walkLess * (1 - sm(walkT / walkFor)); return pose;
    },
  };
  return api;
}
export type Leap = ReturnType<typeof buildLeap>;

// ── what is under him: level ground, low things he can stand on, walls, and the wind that brings him home ──
export interface LeapBox { minX: number; maxX: number; minZ: number; maxZ: number }
export interface GroundSpec {
  /** the level ground's height, and where it is (min x, max x, min z, max z); `discs`: more of it, as it stands now */
  floor: number; rects: [number, number, number, number][]; discs: () => { x: number; z: number; r: number }[];
  /** what stops a walker near a spot (within `R`); `fill`: the pockets between solids in which the walk will not let him stand (they stop him only near the paving, so that he does not come down in one) */
  solids: (x: number, z: number, R: number) => { boxes: LeapBox[]; circles: { x: number; z: number; r: number }[]; fill?: { x: number; z: number; r: number }[] };
  /** HOW TALL A SOLID IS. The low things: where, and the height of the top (world y). A box is low when more than .6 of it, of the part that stands on the ground, lies under
   *  low tops, all of them together: he leaps on to it or over it, and it stops him only while his feet are under the lowest of them. Any other box has no top. A round thing with no low top is `post` m tall */
  low: { x: [number, number]; z: [number, number]; top: number }[];
  post?: number;
  /** what stands on a low thing and has no solid of its own (x, z, radius) */
  posts?: [number, number, number][];
  /** tops that come and go (made things): the highest at (x, z) not above `feet`; and whether one is in his way there */
  more?: { top: (x: number, z: number, feet: number) => number | null; free: (x: number, z: number, feet: number) => boolean };
  /** places that hold him off for now, from the ground to the sky, and the way they blow him (x, z, m/s) from `reach` m before them */
  holds?: () => { x: [number, number]; z: [number, number]; blow: [number, number]; reach: number }[];
  /** the wind home: past the ground's edge it grows from `from` to `full` m out, up to `push` m/s back and `up` m/s up; under `high` m over the ground it lifts more, `lift` for each metre */
  home?: { from: number; full: number; push: number; up: number; high: number; lift: number };
  /** where no wind blows home (a way that has been opened: min x, max x, min z, max z), and how much the air bears him up there (m/s) */
  calm?: () => { at: [number, number, number, number]; up: number }[];
  /** half his width: against walls, and the share of it that may hang over a low thing's edge */
  body: number; toe: number; roof?: LeapWorld['roof'];
}
export function buildGround(G: GroundSpec): LeapWorld & { outside(x: number, z: number): { d: number; x: number; z: number }; near(x: number, z: number, feet: number, px: number, pz: number): boolean } {
  // the solids round him, asked for again when he has gone half a metre or a third of a second has passed (counted in questions)
  let cx = 1e9, cz = 1e9, left = 0, tall: LeapBox[] = [], lows: (LeapBox & { top: number })[] = [], under: (LeapBox & { top: number })[] = [], round: { x: number; z: number; r: number }[] = [], fill: { x: number; z: number; r: number }[] = [];
  const all = G.low.map(l => ({ minX: l.x[0], maxX: l.x[1], minZ: l.z[0], maxZ: l.z[1], top: l.top })), posts = (G.posts ?? []).map(([x, z, r]) => ({ x, z, r }));
  // (HP1-L1: a bed's solid that reached out past the rail was a wall to the sky, because no ONE low top covered .6 of it.) null: it is no low thing; else the lowest of the tops that cover it
  const heights = new Map<LeapBox, number | null>(), N = 14;
  function height(b: LeapBox) {
    const had = heights.get(b); if (had !== undefined) return had; let on = 0, covered = 0; const by = all.map(() => 0);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = b.minX + (b.maxX - b.minX) * (i + .5) / N, z = b.minZ + (b.maxZ - b.minZ) * (j + .5) / N; if (outside(x, z).d > 0) continue; on++; let any = false; all.forEach((l, k) => { if (x > l.minX && x < l.maxX && z > l.minZ && z < l.maxZ) { by[k]++; any = true; } }); if (any) covered++; }
    const h = on && covered / on > .6 ? Math.min(...all.filter((_, k) => by[k] / on > .05).map(l => l.top)) : null; if (heights.size > 400) heights.clear(); heights.set(b, h); return h;
  }
  function look(x: number, z: number) {
    if (Math.abs(x - cx) < .5 && Math.abs(z - cz) < .5 && left-- > 0) return; cx = x; cz = z; left = 400; const s = G.solids(x, z, 1.6);
    lows = all.filter(l => x > l.minX - 1.6 && x < l.maxX + 1.6 && z > l.minZ - 1.6 && z < l.maxZ + 1.6);
    tall = []; under = []; for (const b of s.boxes) { const h = height(b); if (h === null) tall.push(b); else under.push({ ...b, top: h }); } fill = s.fill ?? []; round = [...s.circles.filter(c => !all.some(l => c.x > l.minX && c.x < l.maxX && c.z > l.minZ && c.z < l.maxZ && l.top > c.r * 9)), ...posts.filter(p => Math.hypot(p.x - x, p.z - z) < p.r + 1.6)];
  }
  const inBox = (b: LeapBox, x: number, z: number, r: number) => x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r;
  const outside = (x: number, z: number) => {
    let d = 1e9, nx = x, nz = z; for (const [a, b, c, e] of G.rects) { const qx = clamp(x, a, b), qz = clamp(z, c, e), q = Math.hypot(x - qx, z - qz); if (q < d) { d = q; nx = qx; nz = qz; } }
    if (d > 0) for (const c of G.discs()) { const l = Math.hypot(x - c.x, z - c.z), q = Math.max(0, l - c.r); if (q < d) { d = q; const k = c.r / Math.max(l, 1e-6); nx = c.x + (x - c.x) * k; nz = c.z + (z - c.z) * k; } }
    return { d, x: nx, z: nz };
  };
  const world = {
    outside, floor: G.floor,
    shore(x: number, z: number) {
      const o = outside(x, z); if (o.d <= 0) return null; const ux = (o.x - x) / o.d, uz = (o.z - z) / o.d;
      for (let r = .7; r < 5; r += .3) { const px = o.x + ux * r, pz = o.z + uz * r, u = world.under(px, pz, G.floor + 1.2); if (u !== null && world.free(px, pz, u)) return { x: px, y: u, z: pz }; } return null;
    },
    under(x: number, z: number, feet: number) {
      look(x, z); let t: number | null = feet >= G.floor - .02 && outside(x, z).d <= 0 ? G.floor : null;
      for (const l of lows) if (l.top <= feet && inBox(l, x, z, G.toe)) t = Math.max(t ?? -1e9, l.top);
      const m = G.more?.top(x, z, feet) ?? null; return m === null ? t : Math.max(t ?? -1e9, m);
    },
    free(x: number, z: number, feet: number) {
      look(x, z); if (feet < G.floor - .02 && outside(x, z).d <= 0) return false;   // (the ground's own side: he does not go in under it)
      for (const b of tall) if (inBox(b, x, z, G.body)) return false;
      for (const l of lows) if (feet < l.top - .02 && inBox(l, x, z, G.body)) return false;
      for (const l of under) if (feet < l.top - .02 && inBox(l, x, z, G.body) && outside(x, z).d <= 0) return false;
      if (feet < G.floor + (G.post ?? 3)) for (const c of round) if (Math.hypot(x - c.x, z - c.z) < c.r + G.body) return false;
      if (feet < G.floor + .6 && !lows.some(l => feet >= l.top - .02 && inBox(l, x, z, G.toe))) for (const c of fill) if (Math.hypot(x - c.x, z - c.z) < c.r + G.body) return false;
      for (const h of G.holds?.() ?? []) if (x > h.x[0] && x < h.x[1] && z > h.z[0] && z < h.z[1]) return false;
      return G.more?.free(x, z, feet) ?? true;
    },
    wind(x: number, z: number, feet: number) {
      let wx = 0, wz = 0, up = 0; const H = G.home;
      const calm = (G.calm?.() ?? []).find(({ at: [a, b, c, e] }) => x > a && x < b && z > c && z < e); if (calm) up = calm.up;
      else if (H) { const o = outside(x, z); if (o.d > H.from) { const k = sm((o.d - H.from) / (H.full - H.from)), l = Math.max(o.d, 1e-6); wx = (o.x - x) / l * H.push * k; wz = (o.z - z) / l * H.push * k; up = k * (H.up + H.lift * clamp(G.floor + H.high - feet, 0, 1.5)); } }
      let hk = 0, hold: [number, number] | null = null; for (const h of G.holds?.() ?? []) { const dx = Math.max(h.x[0] - x, 0, x - h.x[1]), dz = Math.max(h.z[0] - z, 0, z - h.z[1]), k = sm(1 - Math.hypot(dx, dz) / h.reach); if (k > hk) { hk = k; hold = h.blow; } }   // (two that lie side by side are one: the stronger blows)
      if (hold) { wx += hold[0] * hk; wz += hold[1] * hk; up += hk * .8; }
      return wx || wz || up ? { x: wx, z: wz, up } : null;
    },
    roof: G.roof,
    ahead(x: number, z: number, feet: number, vx: number, vz: number) {   // (task ST1)
      const l = Math.hypot(vx, vz); if (l < .1) return null; let most: number | null = null;
      for (const d of [.2, .4, .6, .8, 1]) { const qx = x + vx / l * d, qz = z + vz / l * d, t = world.under(qx, qz, feet + 1.25); if (t !== null && t > feet + .3 && t > (most ?? 0) && world.free(qx, qz, t)) most = t; } return most;   // (the railing behind a bed, not the bed)
    },
    /** (for a thumb that asks by walking) an edge, or a low thing he could leap on to, just ahead the way he goes */
    near(x: number, z: number, feet: number, px: number, pz: number) {
      const l = Math.hypot(px, pz); if (l < .1) return false; const ux = px / l, uz = pz / l;
      for (const d of [.3, .45, .6]) { const qx = x + ux * d, qz = z + uz * d; if (world.under(qx, qz, feet + .02) === null) return true; const t = world.under(qx, qz, feet + 1.3); if (t !== null && t > feet + .1 && world.free(qx, qz, t)) return true; if (t !== null && t < feet - .5) return true; } return false;
    },
  };
  return world;
}
