// (task FT1) How a walker on a stick or on keys gathers speed, curves, stops and turns round. Pure: no picture, no walls, no game content.
//   const s = createStride(numbers);
//   each frame: const o = s.step(dt, push, heading, x, z);   move him by (o.dx, o.dz), slide him along what is in the way, turn him to o.heading
//               s.took(share, x, z);                         how much of the step got through (0 … 1), and where he stands now
// - He always goes the way he faces, so he never slides sideways or backwards. A stop and the first part of turning round go on the way he went.
// - `heading` is the one he really has: something else may have turned him while he stood. A yaw: forward is (-sin, -cos).
// - If he is not where `took` left him (a cut, a ride, a set-down), he starts from rest: no speed is carried through.
// - The same walk at any frame rate: each frame is worked out in short steps of its own.
// - `velocity` gives his speed to a leap; `carry` takes it back when he lands.

export interface StrideNumbers {
  /** the least push goes this fast; the pace before a run opens; the run (m/s) */
  least: number; jog: number; run: number;
  /** how the stick's reach becomes speed: 1 straight, over 1 finer at small pushes; the reach that already asks for the run (0 … 1) */
  curve: number; rim: number;
  /** a key (only down or up): how long it asks for the jog, and how long the jog then takes to open into the run (s) */
  keyHold: number; keyOpen: number;
  /** what the first instant of a push gives from rest (m/s), so it is seen in the same frame */
  kick: number;
  /** gathering speed: from rest, and near the run (m/s2) */
  gather: number; gatherRun: number;
  /** losing it: after letting go, and easing down to a gentler push (m/s2) */
  brake: number; ease: number;
  /** turning: the most he turns slow and at a run (rad/s), and how eagerly he closes what is left of a turn (1/s) */
  turnSlow: number; turnRun: number; turnGain: number;
  /** the share of his speed a sharp curve (a quarter turn still to go) costs him */
  curveCost: number;
  /** thrown right round: further than this (rad) and faster than this (m/s) he plants first; how hard he brakes into it (m/s2), and the speed left when his body starts to come round (m/s) */
  round: number; roundFrom: number; roundBrake: number; roundTurn: number;
  /** the speed he presses at a wall with (m/s): what he leaves it with */
  press: number;
}
export interface StridePush {
  /** where the push points, in the world; its length is not read */
  x: number; z: number;
  /** how far the stick is pushed (0 … 1); a key is 1 */
  amount: number;
  /** a key, not a stick: it opens into the run as it is held */
  key?: boolean;
  /** no faster than this (m/s): the walk key, a scene, a walking help */
  limit?: number;
  /** he is going to a place this far off (m): he comes to rest there */
  stopIn?: number;
}
export type StrideState = 'rest' | 'start' | 'go' | 'stop' | 'round';
export interface StrideStep { /** the step (m) */ dx: number; dz: number; /** its length (m) */ dist: number; /** where he faces (yaw) */ heading: number; /** m/s */ speed: number; vx: number; vz: number; state: StrideState }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (u: number) => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); }, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const PIECE = 1 / 240, STRAYED = .1;

/** the speed a push asks for (m/s) */
export const strideAsk = (N: StrideNumbers, amount: number) => mix(N.least, N.run, clamp(amount / N.rim, 0, 1) ** N.curve);

export function createStride(N: StrideNumbers) {
  let state: StrideState = 'rest', speed = 0, dir = 0, held = 0, since = 0, through = 1, atX = NaN, atZ = NaN;
  const out: StrideStep = { dx: 0, dz: 0, dist: 0, heading: 0, speed: 0, vx: 0, vz: 0, state };
  const still = () => { state = 'rest'; speed = 0; held = since = 0; through = 1; };
  return {
    step(dt: number, push: StridePush | null, heading: number, x: number, z: number): StrideStep {
      if (Math.hypot(x - atX, z - atZ) > STRAYED) still();
      const on = !!push && push.amount > 0 && Math.hypot(push.x, push.z) > 1e-6, want = on ? Math.atan2(-push!.x, -push!.z) : 0;
      let face = heading, dx = 0, dz = 0, left = push?.stopIn ?? Infinity;
      // (turned by something else while he goes: he goes the way he now faces)
      if (state === 'start' || state === 'go') dir = heading;
      const n = Math.max(1, Math.ceil(dt / PIECE - 1e-6)), h = dt / n;
      for (let i = 0; i < n; i++) {
        const was = speed; since += h;
        if (!on) {
          held = 0; if (speed > 0) { state = 'stop'; speed = Math.max(0, speed - N.brake * h); } if (speed === 0) { state = 'rest'; through = 1; }   // (what a wall held of him is over once he stands)
        } else {
          held += h;
          // (let go while he was coming round, he glides one way and faces another: he comes to rest first, then goes)
          if (state === 'stop' && Math.abs(wrap(face - dir)) > .05) state = 'round';
          if (state === 'rest' || state === 'stop') { if (state === 'rest') { dir = face; since = 0; } state = since < .3 ? 'start' : 'go'; }
          let a = wrap(want - (state === 'round' ? dir : face));
          if (state !== 'round' && Math.abs(a) > N.round && speed > N.roundFrom) { state = 'round'; dir = face; }
          else if (state === 'round' && Math.abs(a) < N.round * .8 && Math.abs(wrap(face - dir)) < .05) { state = 'go'; face = dir; a = wrap(want - face); }   // (he thought better of it before his body came round: a curve after all)
          const turn = (most: number) => { const b = wrap(want - face); face += clamp(b * N.turnGain * h, -most * h, most * h); };
          if (state === 'round') {
            speed = Math.max(0, speed - N.roundBrake * h); if (speed < N.roundTurn) turn(N.turnSlow);
            if (speed === 0) { state = 'start'; since = 0; dir = face; }
          } else {
            turn(mix(N.turnSlow, N.turnRun, clamp(speed / N.run, 0, 1))); dir = face; a = wrap(want - face);
            let ask = push!.key ? mix(N.jog, N.run, ease((held - N.keyHold) / N.keyOpen)) : strideAsk(N, push!.amount);
            if (push!.limit !== undefined) ask = Math.min(ask, push!.limit);
            // (a curve costs speed; faced away from the push he turns before he goes)
            ask *= (1 - N.curveCost * clamp(Math.abs(a) / (Math.PI / 2), 0, 1)) * mix(clamp(Math.cos(a) * 1.6, 0, 1), clamp(Math.cos(a) * 1.5 + .5, 0, 1), clamp(speed / 2.5, 0, 1));
            // (the more of him a wall holds, the nearer to a mere press: he leaves it without a kick)
            ask = Math.min(ask, mix(N.press, N.run, ease((through - .1) / .6)));
            if (speed < ask) { const g = mix(N.gather, N.gatherRun, clamp(speed / N.run, 0, 1)); speed = Math.min(ask, Math.max(speed, Math.min(N.kick, ask)) + g * h); }
            else speed = Math.max(ask, speed - (through < .5 ? N.brake * 2 : N.ease) * h);
            // (what holds whatever he was doing: a walking help's limit, and a place he is to come to rest at)
            if (push!.limit !== undefined && push!.limit < speed) speed = Math.max(push!.limit, speed - N.brake * h);
            if (left < Infinity) speed = Math.min(speed, Math.sqrt(2 * N.brake * Math.max(0, left)));
            if (state === 'start' && since > .3) state = 'go';
          }
        }
        const s = (was + speed) / 2 * h; dx -= Math.sin(dir) * s; dz -= Math.cos(dir) * s; left -= s;
      }
      atX = x; atZ = z;
      out.dx = dx; out.dz = dz; out.dist = Math.hypot(dx, dz); out.heading = face; out.speed = speed; out.vx = -Math.sin(dir) * speed; out.vz = -Math.cos(dir) * speed; out.state = state;
      return out;
    },
    /** what became of the step: the share of it that got through, and where he stands now */
    took(share: number, x: number, z: number, dt = 1 / 60) { through += (clamp(share, 0, 1) - through) * (1 - Math.exp(-dt / .04)); if (state === 'stop' && share < .3) speed = Math.min(speed, N.press); atX = x; atZ = z; },
    /** at rest, now (a scene takes him, a card opens) */
    still,
    /** he comes down running: his velocity from the air (a little faster than the run is his to keep: he eases down to it) */
    carry(vx: number, vz: number, x: number, z: number) { speed = Math.min(N.run * 1.5, Math.hypot(vx, vz)); if (speed > .05) { dir = Math.atan2(-vx, -vz); state = 'go'; since = held = 1; } else still(); through = 1; atX = x; atZ = z; },
    get velocity() { return { x: -Math.sin(dir) * speed, z: -Math.cos(dir) * speed }; },
    get speed() { return speed; },
    get state() { return state; },
  };
}
export type Stride = ReturnType<typeof createStride>;
