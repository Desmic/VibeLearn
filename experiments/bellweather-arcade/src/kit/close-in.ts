import * as T from 'three';

// The film comes in (task SC1; docs/DIRECTING.md 2: "When the player slows near a person, the camera comes in and down
// to their eye-line, the background softens"). No prompt, no button: when the player has slowed and stood a moment
// near someone, the camera eases in and down to that person's eye-line, over the hero's shoulder; walking on eases it
// back. Walking past does nothing (the stop has to last `dwell` s). The camera's place is chosen once per approach
// (the clearer side of his shoulder) so it never hops. Game-agnostic: the game gives the people (where they stand, where
// their eyes are), the hero (where, how fast) and a test of how far the lens can see from one point toward another.

export interface CloseInSpec {
  /** how near the hero must stand (m, ground) */
  reach: number;
  /** below this speed he has stopped (m/s); above `leave` he is walking on */
  still: number; leave: number;
  /** seconds stood before the camera comes in */
  dwell: number;
  /** seconds to come in and to go back */
  secsIn: number; secsOut: number;
  /** the lens behind his head (m), out to his side (m), and how far under the person's eyes (m) */
  back: number; side: number; drop: number;
  /** where the camera looks: from the person's eyes this far toward the hero (0 … 1) */
  between: number;
  /** the lens's field of view at the close shot, as a share of the play view's */
  zoom: number;
  /** how far the lens swings round toward their face (0: straight over his shoulder; 1: halfway to their front) */
  face: number;
  /** the nearest the lens comes to the hero's head (m: nearer, the game fades him) */
  clearHero: number;
}
export interface Subject { id: string; at: T.Vector3; head: T.Vector3; /** which way they face (radians; 0: -z) */ facing: number }

/** (task CM2) the angle across the ground between two things seen from `at` */
const turnOf = (at: T.Vector3, a: T.Vector3, b: T.Vector3) => { const d = Math.atan2(a.x - at.x, a.z - at.z) - Math.atan2(b.x - at.x, b.z - at.z); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
/** (task CM2, CM2-R17) how far inside the picture's edge the hero stands (m from his middle) */
const INSIDE = 1;
/** (task CM2, CM2-R1) the most the lens turns round the hero to come in (rad): past this the shorter way round may be shut and it went 207 degrees the other way, all through the talk. Then it stays where it is */
const MOST_TURN = 2.1;
const ease = (u: number) => u * u * (3 - 2 * u);

/** `clear(from, to)`: how far the lens can see from `from` toward `to` before something solid (the whole way: the distance) */
export function createCloseIn(spec: CloseInSpec, clear: (from: T.Vector3, to: T.Vector3) => number, /** (task CM2) a loose thing the walls do not know stands on the line from the lens or right by it */ barred?: (lens: T.Vector3, to: T.Vector3) => boolean,
  /** (task CM2) what else stands in the picture of a lens there (0: nothing), weighed when the way is chosen */ crowd?: (lens: T.Vector3, sub: Subject) => number) {
  let k = 0, want = 0, dwellT = 0, subject: Subject | null = null;
  const pos = new T.Vector3(), look = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3(), cand = new T.Vector3(), zh = new T.Vector3();
  // the lens on the side of their face: from them, between the way to the hero and the way they face (`face`), past
  // the hero by `back`, out to one side by `side`; never nearer the hero's head than `clearHero`
  const u = new T.Vector3(), f = new T.Vector3();
  /** one way of placing the lens: how far round toward their face, which side, how far back */
  type Way = { w: number; sign: number; back: number; /** (task CM2) both from the side, half the angle the lens sees across: for one he stands behind, or when no way over his shoulder holds both */ flat?: number };
  let way: Way | null = null;
  /** (task CM2, CM2-R1) which way they looked as the lens chose its place: they turn as they talk, and the place turned with them, 36 degrees in one frame as they passed side-on */
  let faced: number | null = null;
  /** (task CM2, CM2-D7) and whether he stood behind them then: a bow tipped that over from frame to frame, and the lens leapt 26 to 55 degrees and back */
  let backed: boolean | null = null;
  const latch = (s0: Subject) => { faced = s0.facing; u.copy(zh).sub(calm.head).setY(0).normalize(); backed = u.x * -Math.sin(faced) + u.z * -Math.cos(faced) < -.2; };
  /** (task CM2) their head as the lens takes it: where it was as the lens chose its place, following only a move that lasts. A bow or a nod carried the whole picture .4 m up and down */
  const calm: { id: string; at: T.Vector3; head: T.Vector3; facing: number } = { id: '', at: new T.Vector3(), head: new T.Vector3(), facing: 0 };
  const calmed = (s0: Subject, dt = -1) => { if (dt < 0 || calm.id !== s0.id) calm.head.copy(s0.head); else { const off = calm.head.distanceTo(s0.head); if (off > .12) calm.head.lerp(s0.head, (1 - .12 / off) * (1 - Math.exp(-dt * (off > .8 ? 3 : .45)))); } calm.id = s0.id; calm.at = s0.at; calm.facing = s0.facing; return calm; };
  const behind = (zipHead: T.Vector3, sub: Subject) => { const x = zipHead.x - sub.head.x, z = zipHead.z - sub.head.z; return (-Math.sin(sub.facing) * x - Math.cos(sub.facing) * z) / Math.max(.1, Math.hypot(x, z)) < -.2; };   // (task CM2, CM2-R16)
  const place = (zipHead: T.Vector3, sub: Subject, o: Way, out: T.Vector3) => {
    u.copy(zipHead).sub(sub.head).setY(0); const dist = Math.max(.3, u.length()); u.divideScalar(dist);
    f.set(-Math.sin(faced ?? sub.facing), 0, -Math.cos(faced ?? sub.facing));   // (task CM2, CM2-R1)
    // (task CM2, CM2-R16) from the side, a little toward where they look: both whole, neither in front of the other
    if (o.flat) { d.set(-u.z * o.sign, 0, u.x * o.sign).addScaledVector(f, o.w).normalize(); const wide = dist / 2 * Math.sqrt(Math.max(0, 1 - u.dot(d) ** 2)) + INSIDE;
      return out.copy(sub.head).add(zipHead).multiplyScalar(.5).addScaledVector(d, Math.max(spec.clearHero, wide / Math.tan(o.flat)) + dist / 2 * Math.abs(u.dot(d))).setY(sub.head.y - spec.drop); }
    const w = backed ?? u.dot(f) < -.2 ? 0 : o.w;
    d.copy(u).addScaledVector(f, w).normalize(); s.set(-d.z, 0, d.x);
    out.copy(sub.head).addScaledVector(d, dist + o.back).addScaledVector(s, spec.side * o.sign).setY(sub.head.y - spec.drop);
    const g = Math.hypot(out.x - zipHead.x, out.z - zipHead.z); if (g < spec.clearHero) out.addScaledVector(d, spec.clearHero - g);
    return out;
  };
  /** the way whose lens sees their face and stands clear of walls; of those, (task CM2, CM1-D3) the one with the least turn round the hero from where
   *  the lens is now (`from`), weighed against how much of their face it sees: it took the most of the face whatever the turn, up to 142 degrees round him */
  /** (task CM2, CM2-R10) both of them whole in a picture taken from `at`: how much of its width (rad) is over (below 0: it does not hold them) */
  const spare = (at: T.Vector3, a: T.Vector3, b: T.Vector3, half: number) => turnOf(at, a, b) < Math.atan2(.4, Math.max(.6, Math.min(at.distanceTo(a), at.distanceTo(b)))) + .06 ? -1 /* (one of them in front of the other: he hid the woman he talked with) */ : half * 2 - turnOf(at, a, b) - Math.atan2(.45, Math.max(.3, Math.hypot(a.x - at.x, a.z - at.z))) - Math.atan2(.6, Math.max(.3, Math.hypot(b.x - at.x, b.z - at.z)));
  const choose = (zipHead: T.Vector3, sub: Subject, from?: T.Vector3, half = 0): Way | null => {   // (task CM2: null, no lens holds them both: it does not come in)
    let best: Way = { w: 0, sign: 1, back: spec.back }, bestC = -1, good: Way | null = null, least = Infinity; const h0 = from ? Math.atan2(from.x - zipHead.x, from.z - zipHead.z) : 0;   // (task CM2)
    const flank = (o: Way, more: number) => { const h = Math.atan2(cand.x - zipHead.x, cand.z - zipHead.z) - h0; if (from && Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) > MOST_TURN) return; const cost = Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) / Math.PI * 1.2 + more + (crowd?.(cand, sub) ?? 0); if (cost < least) { least = cost; good = o; } };   // (task CM2)
    if (half) for (const w of [.45, .9]) for (const sign of [1, -1]) { const o: Way = { w, sign, back: 0, flat: half }; place(zipHead, sub, o, cand); if (spare(cand, sub.head, zipHead, half) < 0) continue; const c2 = Math.hypot(cand.x - sub.head.x, cand.z - sub.head.z) || 1, seen = ((cand.x - sub.head.x) * f.x + (cand.z - sub.head.z) * f.z) / c2;   // (task CM2, CM2-R16)
      if (clear(sub.head, cand) > cand.distanceTo(sub.head) - .05 && clear(cand, sub.head) > cand.distanceTo(sub.head) - .1 && clear(zipHead, cand) > cand.distanceTo(zipHead) - .05 && !barred?.(cand, sub.head)) flank(o, .5 + Math.max(0, .3 - seen) * .8); }
    if (half && behind(zipHead, sub)) return good;   // (task CM2: over his shoulder there is only their back)
    for (const w of [spec.face, spec.face * .5, 0, spec.face * 1.5]) for (const sign of [1, -1]) for (const back of [spec.back, spec.back * .6]) {
      const o = { w, sign, back }; place(zipHead, sub, o, cand); const full = cand.distanceTo(sub.head);
      const c = Math.min(1, clear(sub.head, cand) / full, (clear(cand, sub.head) + .05) / full) * (barred?.(cand, sub.head) ? .5 : 1);   // (task CM2)
      if (half && spare(cand, sub.head, zipHead, half) < 0) continue;   // (task CM2, CM2-R10)
      if (c > .995) { if (!from) return o; const h = Math.atan2(cand.x - zipHead.x, cand.z - zipHead.z) - h0, turn = Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) / Math.PI; if (half && turn * Math.PI > MOST_TURN) continue;   // (task CM2)
        const cost = turn * 1.2 + (w > spec.face ? .15 : (1 - w / spec.face) * .3) + (back < spec.back ? .1 : 0) + (crowd?.(cand, sub) ?? 0); if (cost < least) { least = cost; good = o; } }   // (task CM2)
      if (c > bestC) { bestC = c; best = o; }
    }
    return good ?? (half ? null : best);   // (task CM2)
  };
  const api = {
    /** how far in the film has come (0: the play view … 1: the close shot), eased */
    get k() { return ease(k); },
    /** who it has come in on (null: nobody) */
    get subject() { return k > 0 ? subject : null; },
    /** the close shot's lens and aim (valid while k > 0) */
    pos, look,
    /** what it saw last (for a look in the page) */
    seen: {} as Record<string, unknown>,
    /** drop it at once (a cut, a scene that takes the camera) */
    /** (task CM2) both from the side: the lens is where it should be, not to be staged further */
    get flat() { return !!way?.flat; },
    /** (task CM2, CM2-R10) a lens at `at` holds them both */
    holds(at: T.Vector3, half: number) { return !subject || spare(at, calm.head, zh, half) >= 0; },
    /** (task CM2) their head as the lens takes it (valid while k > 0) */
    head: calm.head,
    /** (task CM2, CM2-R17) the aim turned, whatever moved the lens or the aim, until the hero stands inside the picture's edge, never past where they would leave it */
    hold(half: number) { if (!subject) return; const at = (p: T.Vector3) => Math.atan2(p.x - pos.x, p.z - pos.z), h = at(look), by = (p: T.Vector3) => { const a = at(p) - h; return Math.atan2(Math.sin(a), Math.cos(a)); }, far = (p: T.Vector3) => Math.max(.4, Math.hypot(p.x - pos.x, p.z - pos.z));
      const z = by(zh), s = by(calm.head), rz = Math.max(0, half - Math.atan2(INSIDE, far(zh))), rs = Math.max(0, half - Math.atan2(.45, far(calm.head)));
      let a = Math.abs(z) > rz ? z - Math.sign(z) * rz : 0; if (Math.abs(s - a) > rs) { const b = s - Math.sign(s - a) * rs; a = Math.abs(z - b) > rz + .15 ? (a + b) / 2 : b; }
      if (a) { const r = Math.hypot(look.x - pos.x, look.z - pos.z); look.x = pos.x + Math.sin(h + a) * r; look.z = pos.z + Math.cos(h + a) * r; } },
    release() { want = 0; k = 0; dwellT = 0; subject = null; way = null; },
    /** `busy`: something else has the camera (a story shot, a drag): let go */
    tick(dt: number, zip: { pos: T.Vector3; head: number; speed: number; yaw?: number; /** (task CM2) where the lens is now */ lens?: T.Vector3; /** (task CM2) half the angle the close lens sees across (rad) */ half?: number }, people: Subject[], busy: boolean) {
      zh.copy(zip.pos).setY(zip.pos.y + zip.head);
      let near: Subject | null = null, nd = spec.reach;
      // the nearest, counting the one he faces as nearer (stopping by a group, he means who he turned to)
      let best = 1e9; const fx = -Math.sin(zip.yaw ?? 0), fz = -Math.cos(zip.yaw ?? 0);
      for (const p of people) { const g = Math.hypot(p.at.x - zip.pos.x, p.at.z - zip.pos.z); if (g >= spec.reach) continue;
        const sc = g - (zip.yaw === undefined ? 0 : .7 * ((p.at.x - zip.pos.x) * fx + (p.at.z - zip.pos.z) * fz) / Math.max(.1, g)); if (sc < best) { best = sc; nd = g; near = p; } }
      if (busy) { want = 0; dwellT = 0; }
      else if (zip.speed > spec.leave) { want = 0; dwellT = 0; }
      else if (zip.speed < spec.still && near) {
        if (near !== subject && k <= .001) { subject = near; way = null; dwellT = 0; }
        if (near === subject) { dwellT += dt; if (dwellT >= spec.dwell) { if (!way) { faced = backed = null; way = choose(zh, calmed(subject!), zip.lens, zip.half); latch(subject!); } /* (task CM2) */ if (way) want = 1; else dwellT = spec.dwell - .6; } }
      }
      if (!near || zip.speed >= spec.still) dwellT = 0;   // (it has to be a stop that stays: any step starts the count again)
      api.seen = { speed: +zip.speed.toFixed(2), near: near?.id ?? null, nd: +nd.toFixed(2), dwell: +dwellT.toFixed(2), want, busy };
      if (subject && Math.hypot(subject.at.x - zip.pos.x, subject.at.z - zip.pos.z) > spec.reach + .9) want = 0;
      k = want > k ? Math.min(1, k + dt / spec.secsIn) : want < k ? Math.max(0, k - dt / spec.secsOut) : k;   // (task CM2, CM2-R1: it slipped off 1 every other frame, and the move in began again each time)
      if (k <= 0) { if (want <= 0 && dwellT <= 0) subject = null; return; }
      if (!subject) return;
      // the way the lens stands, chosen once per approach (so it never hops)
      if (!way) { faced = backed = null; way = choose(zh, calmed(subject), zip.lens) ?? { w: 0, sign: 1, back: spec.back }; latch(subject); }   // (task CM2)
      const sub = calmed(subject, dt); place(zh, sub, way, pos);   // (task CM2)
      // never through a wall: come in short of it on the line from their face
      const full = pos.distanceTo(sub.head), c = clear(sub.head, pos);
      if (c < full - .1) pos.sub(sub.head).multiplyScalar(Math.max(.4, (c - .15) / full)).add(sub.head);
      look.copy(sub.head).lerp(zh, way.flat ? .5 : spec.between);   // (task CM2)
      if (zip.half) api.hold(zip.half);   // (task CM2, CM2-R17)
    },
  };
  return api;
}
export type CloseIn = ReturnType<typeof createCloseIn>;
