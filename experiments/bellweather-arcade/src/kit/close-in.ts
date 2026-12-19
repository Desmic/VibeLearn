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

const ease = (u: number) => u * u * (3 - 2 * u);

/** `clear(from, to)`: how far the lens can see from `from` toward `to` before something solid (the whole way: the distance) */
export function createCloseIn(spec: CloseInSpec, clear: (from: T.Vector3, to: T.Vector3) => number) {
  let k = 0, want = 0, dwellT = 0, subject: Subject | null = null;
  const pos = new T.Vector3(), look = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3(), cand = new T.Vector3(), zh = new T.Vector3();
  // the lens on the side of their face: from them, between the way to the hero and the way they face (`face`), past
  // the hero by `back`, out to one side by `side`; never nearer the hero's head than `clearHero`
  const u = new T.Vector3(), f = new T.Vector3();
  /** one way of placing the lens: how far round toward their face, which side, how far back */
  type Way = { w: number; sign: number; back: number };
  let way: Way | null = null;
  const place = (zipHead: T.Vector3, sub: Subject, o: Way, out: T.Vector3) => {
    u.copy(zipHead).sub(sub.head).setY(0); const dist = Math.max(.3, u.length()); u.divideScalar(dist);
    f.set(-Math.sin(sub.facing), 0, -Math.cos(sub.facing)); const w = u.dot(f) < -.2 ? 0 : o.w;
    d.copy(u).addScaledVector(f, w).normalize(); s.set(-d.z, 0, d.x);
    out.copy(sub.head).addScaledVector(d, dist + o.back).addScaledVector(s, spec.side * o.sign).setY(sub.head.y - spec.drop);
    const g = Math.hypot(out.x - zipHead.x, out.z - zipHead.z); if (g < spec.clearHero) out.addScaledVector(d, spec.clearHero - g);
    return out;
  };
  /** the first way (most toward their face first) whose lens sees their face and stands clear of walls */
  const choose = (zipHead: T.Vector3, sub: Subject): Way => {
    let best: Way = { w: 0, sign: 1, back: spec.back }, bestC = -1;
    for (const w of [spec.face, spec.face * .5, 0, spec.face * 1.5]) for (const sign of [1, -1]) for (const back of [spec.back, spec.back * .6]) {
      const o = { w, sign, back }; place(zipHead, sub, o, cand); const full = cand.distanceTo(sub.head);
      const c = Math.min(1, clear(sub.head, cand) / full, (clear(cand, sub.head) + .05) / full);
      if (c > .995) return o; if (c > bestC) { bestC = c; best = o; }
    }
    return best;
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
    release() { want = 0; k = 0; dwellT = 0; subject = null; way = null; },
    /** `busy`: something else has the camera (a story shot, a drag): let go */
    tick(dt: number, zip: { pos: T.Vector3; head: number; speed: number; yaw?: number }, people: Subject[], busy: boolean) {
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
        if (near === subject) { dwellT += dt; if (dwellT >= spec.dwell) want = 1; }
      }
      if (!near || zip.speed >= spec.still) dwellT = 0;   // (it has to be a stop that stays: any step starts the count again)
      api.seen = { speed: +zip.speed.toFixed(2), near: near?.id ?? null, nd: +nd.toFixed(2), dwell: +dwellT.toFixed(2), want, busy };
      if (subject && Math.hypot(subject.at.x - zip.pos.x, subject.at.z - zip.pos.z) > spec.reach + .9) want = 0;
      k = want > k ? Math.min(1, k + dt / spec.secsIn) : Math.max(0, k - dt / spec.secsOut);
      if (k <= 0) { if (want <= 0 && dwellT <= 0) subject = null; return; }
      if (!subject) return;
      // the way the lens stands, chosen once per approach (so it never hops)
      if (!way) way = choose(zh, subject);
      place(zh, subject, way, pos);
      // never through a wall: come in short of it on the line from their face
      const full = pos.distanceTo(subject.head), c = clear(subject.head, pos);
      if (c < full - .1) pos.sub(subject.head).multiplyScalar(Math.max(.4, (c - .15) / full)).add(subject.head);
      look.copy(subject.head).lerp(zh, spec.between);
    },
  };
  return api;
}
export type CloseIn = ReturnType<typeof createCloseIn>;
