import * as T from 'three';

// A steered seat (task LW1): something that carries a rider over a surface under the player's stick, and the lens that goes
// with it. Give it a surface (a point, its axes, how its waves stand, where it ends), a stick and a feel; each tick it gives
// back place, tilt, speed and a lens. The surface may be flat, a wall, or curve overhead: "up" is always the surface's own.
// Climbing costs speed and dropping gives it back; the nose leads a turn and the way it goes follows; a crest that falls
// away faster than it can lets go of it. At the surface's ends it is turned back, never stopped: there is nothing to lose.
// With `feel.fly` it keeps a height over the surface instead, and the stick's other axis changes that height (open air).
// It makes no sound and draws nothing: `events` says what happened this tick, for the caller. Game-agnostic.

export interface RideSurface {
  /** the point at (a, b), `lift` metres off the surface */
  at(a: number, b: number, lift: number, out: T.Vector3): T.Vector3;
  /** the directions there: along a, along b, and up; right-handed (ea x eb = up) */
  frame(a: number, b: number, ea: T.Vector3, eb: T.Vector3, up: T.Vector3): void;
  /** how high the waves stand over the still surface (m) at time t */
  wave?(a: number, b: number, t: number): number;
  /** where it ends (m): a from, a to, b from, b to; and how far inside each end the turning back begins */
  ends: [number, number, number, number]; soft: number;
}

export interface SeatFeel {
  /** m/s: the speed it finds by itself on the level, and the most it reaches */
  cruise: number; top: number;
  /** how firmly it goes back to its cruise (1/s: lower keeps what a drop gave it for longer) */
  hold: number;
  /** m/s² a straight climb costs and a straight drop gives */
  fall: number;
  /** m/s² a straight drop gives, if it is not what a climb costs; and how firmly it falls back to its cruise from above it (1/s): what a drop gave is kept for the way up again (task ST4) */
  gain?: number; keep?: number;
  /** how high a crest taken fast throws it: the most it leaves the water with, in shares of its gravity, at its top speed (none: .5, at any speed) (task ST4) */
  fling?: number;
  /** the cruise's share with the stick full forward, and full back */
  push: number; brake: number;
  /** rad/s at a full stick; seconds for the turn to come in; how fast its way follows its nose (1/s: low slides) */
  turn: number; ease: number; grip: number;
  /** speed lost in a hard turn (share a second) */
  scrub: number;
  /** the most it leans (rad) */
  lean: number;
  /** m/s² that bring it back to the surface once it is off it; its length (m: waves shorter than this are not felt) */
  gravity: number; length: number;
  /** how high over the surface it rides (m); a slow bob: height (m), a second */
  over: number; bob: [number, number];
  /** (task ST4, W1226-ST4-11) half its breadth (m): where the surface stands up steep beside it, it is lifted till neither side is more than a hand's breadth in it; none: not looked at */
  beam?: number;
  /** open air: m/s up or down at a full stick, and the lowest and highest it goes over the surface */
  fly?: { climb: number; low: number; high: number };
}

export interface SeatLens {
  /** metres behind and over the surface; how far ahead it looks; how high over the seat it aims */
  back: number; high: number; ahead: number; aim: number;
  /** how far its own up leans from the world's to the surface's (0 … 1) */
  tilt: number;
  /** how quickly it comes round behind (1/s); degrees, and degrees more at top speed */
  follow: number; fov: number; rush: number;
  /** metres it swings to the outside of a hard turn */
  swing: number;
  /** metres it stands to the low side of a rider going along a slope, so the lens looks up it */
  side?: number;
  /** the rider, `tall` metres from the feet up, is kept inside this share of the picture's height, however fast the water lifts him; none: not kept (task LW1, round 2) */
  keep?: number; tall?: number;
  /** how much it looks up at water that stands more than 3 m over him ahead: a share of that height (task LW1, round 2) */
  rise?: number;
}

export type SeatEvent = 'leap' | 'land' | 'carve';
const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x)), sm = (k: number) => k * k * (3 - 2 * k), clamp = T.MathUtils.clamp;

export function steeredSeat(surface: RideSurface, feel: SeatFeel, lens: SeatLens, still: () => boolean = () => false) {
  let F = feel;
  const s = {
    a: 0, b: 0,
    /** where the nose points and where it goes (rad from +a toward +b) */ nose: 0, way: 0,
    speed: 0,
    /** its height over the still surface, how fast that changes, and whether it is off the water */ height: 0, rise: 0, off: false, offFor: 0,
    /** the turn now (-1 left … 1 right) and the lean (rad) */ turning: 0, lean: 0,
    /** how hard it slides (0 … 1): what throws spray */ slide: 0,
    /** the slope under it along its way (-1 dropping … 1 climbing) */ slope: 0,
    /** how hard the last landing was (m/s) */ hit: 0,
    t: 0,
    /** the rider's feet, metres over the seat along its own up: the lens holds him, not the water under him (task LW1, round 3) */ feet: 0,
  };
  const pos = new T.Vector3(), quat = new T.Quaternion(), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(1, 0, 0), right = new T.Vector3(), way = new T.Vector3();
  const ea = new T.Vector3(), eb = new T.Vector3(), eu = new T.Vector3(), tmp = new T.Vector3(), m = new T.Matrix4(), side = new T.Vector3(), flat = new T.Vector3(), ahead = new T.Vector3(), over = new T.Vector3();   // (`ahead`, `over`: the lens's own way and up; task LW1, round 2)
  const events: SeatEvent[] = [];
  let dip = 0, dipV = 0, armed = true, alt = 0, lastWave = 0, under = 0 /* (task ST4) how far a side of it was in the surface (m) */;
  // the lens: its own heading comes round behind; its place and aim are eased
  const L = { pos: new T.Vector3(), look: new T.Vector3(), up: new T.Vector3(0, 1, 0), fov: lens.fov, head: 0, high: 0, fresh: true };
  const wave = (a: number, b: number) => surface.wave ? surface.wave(a, b, s.t) : 0;
  /** the waves as something `length` long feels them */
  const hull = () => { const l = F.length * .5, ca = Math.cos(s.nose) * l, cb = Math.sin(s.nose) * l; return (wave(s.a, s.b) * 2 + wave(s.a + ca, s.b + cb) + wave(s.a - ca, s.b - cb)) / 4; };

  /** the ends turn it back: how much, and which way (as a stick) */
  function ends(): number {
    const [a0, a1, b0, b1] = surface.ends, w = surface.soft; let out = 0;
    for (const [d, n] of [[s.a - a0, Math.PI], [a1 - s.a, 0], [s.b - b0, -Math.PI / 2], [b1 - s.b, Math.PI / 2]] as const) {
      if (d >= w) continue; const off = wrap(s.nose - n); if (Math.abs(off) > Math.PI * .56) continue;
      out += (off >= 0 ? -1 : 1) * sm(clamp(1 - d / w, 0, 1)) * 1.6;
    }
    return clamp(out, -1.5, 1.5);
  }

  function place(dt: number) {
    surface.frame(s.a, s.b, ea, eb, eu);
    // the water's own slope under it, felt fully on it and not at all off it
    const e = Math.max(.6, F.length * .4), on = s.off || F.fly ? 0 : 1, ga = on * (wave(s.a + e, s.b) - wave(s.a - e, s.b)) / (2 * e), gb = on * (wave(s.a, s.b + e) - wave(s.a, s.b - e)) / (2 * e);
    tmp.copy(eu).addScaledVector(ea, -ga).addScaledVector(eb, -gb).normalize();
    // off the water it comes round to level slowly, its nose dropping as it falls
    up.lerp(tmp, dt ? 1 - Math.exp(-dt * Math.max(s.off ? 2.5 : 11, 26 * clamp(under / .7, 0, 1) /* (task ST4) a face that comes up under it turns it at once */)) : 1).normalize();
    fwd.copy(ea).multiplyScalar(Math.cos(s.nose)).addScaledVector(eb, Math.sin(s.nose));
    way.copy(ea).multiplyScalar(Math.cos(s.way)).addScaledVector(eb, Math.sin(s.way));
    if (s.off || F.fly) fwd.addScaledVector(eu, clamp(s.rise / Math.max(8, s.speed), -.5, .5) * .8);
    fwd.addScaledVector(up, -fwd.dot(up) * (s.off || F.fly ? .3 : 1)).normalize();
    side.crossVectors(fwd, up).normalize();   // its right
    flat.copy(up).multiplyScalar(Math.cos(s.lean)).addScaledVector(side, Math.sin(s.lean)).normalize();
    right.crossVectors(fwd, flat).normalize(); flat.crossVectors(right, fwd);
    m.makeBasis(right, flat, tmp.copy(fwd).negate()); quat.setFromRotationMatrix(m);
    const bob = still() ? 0 : Math.sin(s.t * F.bob[1] * Math.PI * 2) * F.bob[0] * (s.off ? 0 : 1);
    let h = s.height + F.over + dip + bob;
    // (task ST4, W1226-ST4-11) as a wave lets go of its fold its foot widens under him faster than the eased height and tilt follow: he and what he rode were half in the water
    under = 0; if (F.beam && surface.wave && !F.fly) { for (const x of [0, F.beam, -F.beam]) under = Math.max(under, wave(s.a + right.dot(ea) * x, s.b + right.dot(eb) * x) - (h + right.dot(eu) * x)); h += Math.max(0, under - .15 + Math.min(0, F.over)); }
    surface.at(s.a, s.b, h, pos);
  }

  function aim(dt: number) {
    const back = lens.back, k = (r: number) => L.fresh ? 1 : 1 - Math.exp(-dt * r);
    L.head = L.fresh ? s.way : L.head + wrap(s.way - L.head) * k(lens.follow);
    const ch = Math.cos(L.head), sh = Math.sin(L.head), sw = still() ? 0 : s.turning * lens.swing * clamp(s.speed / F.cruise, 0, 1.4);
    // behind it along the surface (so on a curve the lens stays off the water), to the outside of a turn
    const la = s.a - ch * back - sh * sw, lb = s.b - sh * back + ch * sw - (lens.side ?? 0) * Math.abs(ch), water = Math.max(wave(la, lb), wave(la + ch * 2, lb + sh * 2), wave(la - sh * 2.2, lb + ch * 2.2), wave(la + sh * 2.2, lb - ch * 2.2));   // (task ST4: to both sides too: beside a steep face the lens stood a hand's breadth off it, and the picture was all water)
    // (task ST4) a crest that stands between the lens and him: the lens goes over it (it drowned in the one he had just shot out of)
    let over1 = -99; for (const f of [.25, .5, .72]) over1 = Math.max(over1, (wave(la + (s.a - la) * f, lb + (s.b - lb) * f) + .7 - (s.height + 1) * f) / (1 - f)); over1 = Math.min(over1, water + 12);
    const air = s.off ? sm(clamp((s.height - hull() - 1.5) / 3.5, 0, 1)) : 0;   // (task ST4, W1226-ST4-09) thrown high off the water he was seen from far below, past the underside of what he rides, before empty sky: there the lens goes up with him
    const wantH = Math.max(Math.max(water * .85, s.height * (.62 + .36 * air)) + lens.high, over1); L.high += (wantH - L.high) * (L.fresh ? 1 : k(wantH > L.high + 1 ? 9 : 5));
    const tall = Math.max(0, s.feet - .7) * .75; surface.at(la, lb, Math.max(L.high, water + .7) + tall * .8, L.pos);   // (task LW1, round 3: high on a tall thing, the lens stands higher with him)
    surface.at(s.a + ch * lens.ahead, s.b + sh * lens.ahead, 0, tmp);
    surface.frame(s.a, s.b, ea, eb, eu);
    if (lens.rise) tmp.addScaledVector(eu, Math.max(0, wave(s.a + ch * lens.ahead, s.b + sh * lens.ahead) - s.height - 3) * lens.rise);   // (task LW1, round 2)
    side.copy(pos).addScaledVector(eu, lens.aim);
    // it looks past the rider, a share of the way to what is ahead; the further he is over or under it, the more it looks at him
    tmp.lerp(side, clamp(.42 + Math.abs(L.high - lens.high - s.height) * .09, .42, .94)).addScaledVector(eu, s.height * .2 + tall); if (L.fresh) L.look.copy(tmp); else L.look.lerp(tmp, k(9));
    const tl = lens.tilt * (still() ? .55 : 1); tmp.set(0, 1 - tl, 0).addScaledVector(eu, tl).normalize(); L.up.lerp(tmp, k(3)).normalize();
    const rush = still() ? 0 : clamp((s.speed - F.cruise * .8) / Math.max(1, F.top - F.cruise * .8), 0, 1) * lens.rush; L.fov += (lens.fov + rush - L.fov) * k(2.2);
    // (task LW1, round 2) up a steep crest he rises faster than the eased aim: the lens turns just enough to hold him, from head to feet
    if (lens.keep) {
      ahead.copy(L.look).sub(L.pos); const far = Math.max(.01, ahead.length()); ahead.divideScalar(far); over.copy(L.up).addScaledVector(ahead, -L.up.dot(ahead)).normalize();
      const at = (h: number) => { side.copy(pos).addScaledVector(up, s.feet + h).sub(L.pos) /* (task LW1, round 3, LW1-R28) */; return Math.atan2(side.dot(over), side.dot(ahead)); }, most = Math.atan(Math.tan(L.fov * Math.PI / 360) * lens.keep);
      const high = at(lens.tall ?? 1.9) - most, low = at(0) + most, go = high > 0 ? high : low < 0 ? low : 0; if (go) L.look.copy(L.pos).addScaledVector(ahead, far * Math.cos(go)).addScaledVector(over, far * Math.sin(go));
    }
    L.fresh = false;
  }

  const api = {
    state: s, pos, quat, up, fwd, right, way, lens: L, events,
    get feel() { return F; }, set feel(f: SeatFeel) { F = f; },
    /** the seat set down at (a, b), nose at `head`, already going */
    set(a: number, b: number, head: number, speed: number) {
      s.a = a; s.b = b; s.nose = s.way = head; s.speed = speed; s.off = false; s.offFor = 0; s.turning = s.lean = s.slide = 0; dip = dipV = 0;
      alt = F.fly ? F.fly.low : 0; s.height = F.fly ? alt : hull(); s.rise = 0; lastWave = hull(); L.fresh = true; place(0); aim(0);
    },
    /** come down on the water this hard (m/s): it sinks and comes up again */
    drop(v: number) { dipV -= v * .55; },
    /** `stick`: x right, y forward (-1 … 1). `pace`: a speed to hold instead of its cruise (null: its own) */
    tick(dt: number, stick: { x: number; y: number }, pace: number | null = null) {
      events.length = 0; if (dt <= 0) return; s.t += dt;
      const x = clamp(stick.x + ends(), -1.5, 1.5), y = clamp(stick.y, -1, 1), f = F.fly;
      // the turn comes in over `ease`; quicker with the brake on, less off the water, less when it hardly moves
      s.turning += (x - s.turning) * (1 - Math.exp(-dt / Math.max(.02, F.ease)));
      const rate = F.turn * s.turning * (s.off ? .45 : 1) * (1 + Math.max(0, -y) * .45) * clamp(s.speed / (F.cruise * .4), .25, 1);
      s.nose = wrap(s.nose - rate * dt);
      const slip = wrap(s.nose - s.way); s.way = wrap(s.way + slip * (1 - Math.exp(-dt * (s.off ? F.grip * .15 : F.grip))));
      surface.frame(s.a, s.b, ea, eb, eu);
      const climb = ea.y * Math.cos(s.way) + eb.y * Math.sin(s.way), waveUp = s.off || f ? 0 : clamp(s.rise / Math.max(6, s.speed), -.5, .5); s.slope = clamp(climb + waveUp, -1, 1);
      const want = pace ?? F.cruise * (f ? 1 : y > 0 ? 1 + (F.push - 1) * y : 1 + (1 - F.brake) * y);
      s.speed += ((want - s.speed) * (pace !== null ? 1.1 : s.speed > want ? F.keep ?? F.hold : F.hold) - (pace !== null ? .15 : 1) * (s.slope < 0 ? F.gain ?? F.fall : F.fall) * s.slope) * dt;   // (task ST4: `gain`, `keep`)
      s.slide = clamp(Math.abs(slip) * 2.4 + Math.abs(s.turning) * .35 * clamp(s.speed / F.cruise, 0, 1.5), 0, 1) * (s.off ? 0 : 1);
      s.speed = clamp(s.speed * (1 - F.scrub * Math.max(0, s.slide - .35) * dt), pace !== null ? 0 : 3, F.top);
      const [a0, a1, b0, b1] = surface.ends;
      s.a = clamp(s.a + Math.cos(s.way) * s.speed * dt, a0, a1); s.b = clamp(s.b + Math.sin(s.way) * s.speed * dt, b0, b1);
      // off the surface and back
      if (f) { const to = clamp(alt + y * f.climb * dt, f.low, f.high); s.rise += ((to - alt) / dt - s.rise) * (1 - Math.exp(-dt * 4)); alt = to; s.height += (alt - s.height) * (1 - Math.exp(-dt * 3)); }
      else {
        const h = hull(), v = (h - lastWave) / dt; lastWave = h;
        if (s.off) {
          s.offFor += dt; s.rise -= F.gravity * dt; s.height += s.rise * dt;
          if (s.height <= h) { s.hit = Math.max(0, v - s.rise); s.off = false; s.height = h; s.rise = v; dipV -= Math.min(6, s.hit * .5); if (s.offFor > .22) events.push('land'); s.offFor = 0; }
        } else {
          const free = s.height + s.rise * dt - .5 * F.gravity * dt * dt;
          if (free > h + .012 && s.rise > 2.1 && s.speed > F.cruise * .55) { s.off = true; s.offFor = 0; s.rise = Math.min(s.rise, F.gravity * (.5 + ((F.fling ?? .5) - .5) * sm(clamp((s.speed - F.cruise) / (F.top - F.cruise), 0, 1)))) /* (task ST4: `fling`) */ - F.gravity * dt; s.height = Math.max(h, s.height + s.rise * dt);   // (a crest lets go of it for a moment: it never flings it away)
            events.push('leap'); }
          else { s.height = h; s.rise += (v - s.rise) * (1 - Math.exp(-dt * 14)); }
        }
      }
      dipV += (-dip * 60 - dipV * 7) * dt; dip = clamp(dip + dipV * dt, -.7, .5);
      const lean = clamp(Math.atan2(rate * s.speed, 9.8), -1, 1) * F.lean / 1; s.lean += (lean - s.lean) * (1 - Math.exp(-dt * 6));
      const hard = Math.abs(s.turning) > .72 && s.speed > F.cruise * .7 && !s.off; if (hard && armed) { armed = false; events.push('carve'); } else if (Math.abs(s.turning) < .35) armed = true;
      place(dt); aim(dt);
    },
    /** the stick that would bring its nose to a heading (for a rider who has let go, and for company) */
    toward(head: number, most = .6) { return clamp(-wrap(head - s.nose) * 1.3, -most, most); },
  };
  return api;
}
export type SteeredSeat = ReturnType<typeof steeredSeat>;
