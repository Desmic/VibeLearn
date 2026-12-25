// The play's rides and crossings (split from play.ts by task SP1; first owner: RD1): riding a thing, the stepping stones, the hop, the lens
// off to the side of the gap, what a thing does at a place a step at a time, the far landing.
import * as T from 'three';
import { sfx } from '../sfx';
import { addWalkRegion } from '../facade';
import { PLAY_ACT_LOOK, PLAY_TOWN, PLAY_LINES, PLAY_GAP_FAR, PLAY_MISS_MARK, PLAY_STONES } from '../worlds/first-words-play';
import { seatOf, stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';   // (task RD1)
import type { Member, PlayCtx, Problem, Thing } from './play-ctx';   // (task SP1)

export interface PlayRides {
  readonly hop: { path: T.Vector3[]; k: number; then: () => void } | null;
  readonly stones: (chars: string[], P: Problem) => void;
  readonly crossing: { mid: T.Vector3; dir: T.Vector3; from: number; until: number } | null;
  readonly frameCrossing: (cam: T.PerspectiveCamera) => boolean;
  readonly tickHop: (dt: number) => void;
  riding: { t: Thing; m: Member; k: number; dur: number; from: T.Vector3; path: (k: number) => T.Vector3; seat: number; then?: () => void; s0?: number; yaw?: number; down?: boolean } | null;
  setDown: Member | null;
  readonly startRide: (t: Thing, path?: (k: number) => T.Vector3, dur?: number, then?: () => void) => void;
  readonly endRide: (then: () => void) => boolean;
  readonly tickRide: (dt: number) => void;
  readonly modeOf: (t: Thing) => "ground" | "hover" | "float" | "follow";
  readonly reached: (P: Problem) => boolean;
  readonly moves: { t: Thing; m: Member; k: number; step: (k: number) => boolean }[];
  readonly tickMoves: (dt: number) => void;
  readonly sag: (t: Thing) => void;
  readonly ensureLanding: () => void;
  readonly crossGap: (t: Thing, how: string) => void;
  standY: number | null;
  /** (task RD1) the newest thing he made that is there to be ridden, and s since it was made */
  readonly newestThing: () => { id: number; age: number } | null;
  /** (task RD1) the play lets go of it fully: it is in none of its lists, so nothing here writes its place, turn or size, hides it or blows it about (LW1-D3) */
  readonly takeThing: (id: number) => { id: number; obj: T.Object3D; props: Record<string, number>; radius: number; height: number; word: string; stir(dt: number, speed: number): void; giveBack(at?: T.Vector3): void } | null;
}

export function buildRides($: PlayCtx): PlayRides {   // (task SP1)
  const o = $.o;   // (task SP1)
  let hop: { path: T.Vector3[]; k: number; then: () => void } | null = null;
  function stones(chars: string[], P: typeof $.problems[number]) {
    const far = new T.Vector3(...PLAY_GAP_FAR); far.y = $.g();
    const edge = new T.Vector3(P.p.at[0], $.g(), -11.9), dir = far.clone().sub(edge).setY(0).normalize();
    const n = chars.length, reach = n * PLAY_STONES.step, ok = reach >= PLAY_STONES.width;
    const step = ok ? Math.min(PLAY_STONES.step, (PLAY_STONES.width - 1.1) / (n - 1)) : PLAY_STONES.step;   // (task SW3: the last stone lay half in the far isle's edge)
    const places = chars.map((_, i) => edge.clone().addScaledVector(dir, .7 + i * step).setY($.g() - $.blocks.size / 2 + .04));
    // (task SB3, SB3-D1: BRIDGE came down through EGG's letters still lying there, and neither could be read) the word that fell short goes first (never one he stands by), as land() does
    $.blocks.blocks.filter(b => b.to && Math.hypot(b.m.position.x - o.zip().x, b.m.position.z - o.zip().z) > .8).forEach((b, i) => { b.life = Math.min(b.life, b.age + .12 + i * .04); });
    // (task SW3) the letters come down over the way they will make, each toward its own stone
    const bs = $.blocks.drop(chars, edge.clone().addScaledVector(dir, .7 + (n - 1) * step / 2).setY($.g() + 1.5), $.nextColour(), dir, PLAY_STONES.life); sfx.air(); $.newest = $.sight /* (task QM1, SB3-R2) */ = { bs, at: $.clock };
    $.blocks.lay(bs, places); const mid = edge.clone().addScaledVector(dir, PLAY_STONES.width / 2);
    crossing = { mid, dir, from: $.clock, until: ok ? Infinity : $.clock + PLAY_STONES.shot.short };
    if (!ok) { $.later(1.4, () => { $.bark(PLAY_LINES['stones-short'], 2.8); const last = bs[bs.length - 1]; $.flare(() => last.m.position.clone(), PLAY_MISS_MARK.long); }); return; }
    P.solved = true; P.how = 'stones'; $.solvedCount++; ensureLanding(); addWalkRegion(far.x, far.z, 2.4);
    $.later(1.2, () => { $.bark(PLAY_LINES.stones, 2.8);
      const path = [o.zip().clone(), ...places.map(p => p.clone().setY($.g() + .04)), far.clone()];
      hop = { path, k: 0, then: () => { if (crossing) crossing.until = $.clock + PLAY_STONES.shot.rest; $.crossed(); $.api.onCrossed?.(); } }; });
  }
  // (task SW3, N03: the lens looked up between the gate's posts, and neither the stones forming nor his feet were seen) while a word
  // lays itself out over the gap and he crosses on it, the lens stands off to the side of the way: the stones one after another from
  // left to right (the word reads), the drop under them, and him from his feet up. Then it goes back to the player's own view
  let crossing: { mid: T.Vector3; dir: T.Vector3; from: number; until: number } | null = null; const back = new T.PerspectiveCamera();
  function frameCrossing(cam: T.PerspectiveCamera) {
    const C = crossing!, S = PLAY_STONES.shot, out = ($.clock - C.until) / S.back; if (out >= 1) { crossing = null; $.clearLens(null); return false; }
    // (seen from the side where the way runs left to right: he starts at the left)
    const side = new T.Vector3(-C.dir.z, 0, C.dir.x), wide = Math.min(1, Math.sqrt(1.78 / cam.aspect));
    const p = $.nu.copy(C.mid).addScaledVector(side, S.side * wide).setY($.g() + S.up * wide);
    if (out <= 0) { cam.position.copy(p); cam.lookAt(C.mid.x, $.g() + S.look, C.mid.z); }
    else { const k = out * out * (3 - 2 * out); back.position.copy(p); back.lookAt(C.mid.x, $.g() + S.look, C.mid.z); cam.position.lerpVectors(p, $.nv.copy(cam.position), k); cam.quaternion.slerpQuaternions(back.quaternion, cam.quaternion.clone(), k); }
    $.clearLens(cam.position, 1.6); return true;
  }
  function tickHop(dt: number) {
    const H = hop!; H.k += dt * 2.2; const i = Math.floor(H.k), f = H.k - i;
    if (i >= H.path.length - 1) { const last = H.path[H.path.length - 1]; o.ride(null); hop = null; H.then(); return; }
    const a = H.path[i], b = H.path[i + 1], p = a.clone().lerp(b, f); p.y += Math.sin(f * Math.PI) * .55;
    o.ride(p, Math.atan2(-(b.x - a.x), -(b.z - a.z))); if (f < dt * 2.2) sfx.knock(.34);
  }

  // ── riding ──
  let riding: { t: Thing; m: Member; k: number; dur: number; from: T.Vector3; path: (k: number) => T.Vector3; seat: number; then?: () => void; s0?: number; yaw?: number; down?: boolean /* (task PL1) */ } | null = null, rideShut = false;   // (task PL1)
  let setDown: Member | null = null;   // (task PL1) what last set him down: it does not take him up again by itself until he has walked away from it (a cloud that came down with him went round for ever)
  function startRide(t: Thing, path?: (k: number) => T.Vector3, dur?: number, then?: () => void) {
    if (riding || rideShut /* (task PL1) */) return;
    const m = t.members[0], from = o.zip().clone(), seat = Math.max(.25, m.body.height * .92), air = (t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5 || (t.props.carries ?? 0) >= .5;
    // (task PL1, CR3a-03: a ride by the seal swept him 50 m back to the court) round the court's middle in the court; anywhere else, round the place he stands
    const court = new T.Vector3(1, 0, 1.5), away = Math.hypot(from.x - court.x, from.z - court.z) > 12, c = away ? from.clone() : court, R = PLAY_ACT_LOOK.rideRadius, H = air ? PLAY_ACT_LOOK.rideHigh : 0;
    const a0 = Math.atan2(from.z - c.z, from.x - c.x), r0 = Math.hypot(from.x - c.x, from.z - c.z);
    const loop = (k: number) => { const up = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), a = a0 + k * Math.PI * 2 * (air ? 1 : .6), r = r0 + (Math.min(R, 3 + r0) - r0) * up;
      return new T.Vector3(c.x + Math.cos(a) * r, $.g() + H * up + (air ? Math.sin(k * 30) * .08 : 0), c.z + Math.sin(a) * r); };
    // (task PL1) out there what does not fly goes out along the ground and comes back, a long turn within what can be walked (six tenths of a circle ended over open sky)
    let out: ((k: number) => T.Vector3) | null = null;   // (task PL1)
    if (away && !air && !path) { let best = 0, way = 0; for (let i = 0; i < 8; i++) { const a = o.zipYaw() + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 4; let L = 0; while (L < 5 && o.walkable(from.x - Math.sin(a) * (L + .5), from.z - Math.cos(a) * (L + .5))) L += .5; if (L > best + 1) { best = L; way = a; } }   // (task PL1)
      const fx = -Math.sin(way), fz = -Math.cos(way), w = Math.min(.45, best * .2); out = k => { const u = k * Math.PI * 2, f = best * (1 - Math.cos(u)) / 2, s = Math.sin(u) * w; return new T.Vector3(from.x + fx * f - fz * s, $.g(), from.z + fz * f + fx * s); }; }   // (task PL1)
    m.body.mode = 'owned'; if ($.chaser?.m === m) $.chaser = null;   // (task PL1: it went on chasing the page with him on it)
    riding = { t, m, k: 0, dur: dur ?? PLAY_ACT_LOOK.rideSecs, from, path: path ?? out /* (task PL1) */ ?? (air ? loop : (k: number) => { const p = loop(k); return new T.Vector3(p.x, $.g(), p.z); }), seat, then };
    sfx.whoosh(); if (!t.natures?.includes('still')) $.bark(PLAY_LINES.ride, 2); /* (task QM1, WK1-R2) */ $.town(PLAY_TOWN.ride, from);
  }
  /** (task PL1, CR3a-03) no more rides from here on. If he is on one it sets him down where he got on, in one short glide, and `then` follows; false: he was on none */
  function endRide(then: () => void) {
    rideShut = true; const R = riding; if (!R) return false;   // (task PL1)
    const p0 = R.m.holder.position.clone(), to = R.from.clone().setY($.g()); R.path = k => p0.clone().lerp(to, k * k * (3 - 2 * k)); R.k = 0; R.dur = Math.max(.5, Math.min(1.5, p0.distanceTo(to) / 4)); R.down = true; R.then = then; return true;   // (task PL1)
  }
  const prevRide = new T.Vector3(), onIt = new T.Vector3();   // (task QM1, AS1-D1)
  function tickRide(dt: number) {
    const R = riding!; R.k = Math.min(1, R.k + dt / R.dur);
    const p = R.path(R.k), ahead = R.path(Math.min(1, R.k + .01)), yaw = Math.hypot(ahead.x - p.x, ahead.z - p.z) > 1e-3 ? Math.atan2(-(ahead.x - p.x), -(ahead.z - p.z)) : R.yaw ?? o.zipYaw(); R.yaw = yaw;   // (task PL1: at the end nothing is ahead, and every ride set him down facing south)
    R.m.holder.position.set(p.x, p.y, p.z); R.m.holder.rotation.y = yaw + Math.PI / 2;
    // (round 2, AV1 #5) what carries him stays a size that leaves him in the frame: a big boat or kite eases down while he rides
    if (!R.down /* (task PL1) */) { const s0 = R.s0 ?? (R.s0 = R.m.holder.scale.x), cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) /* (task QM1, AS1-D1) what has a place to sit keeps its size: "ride" shrank the dragon */ / Math.max(.3, R.m.body.radius)); R.m.holder.scale.setScalar(s0 + (cap - s0) * Math.min(1, R.k * 5)); }
    o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw); prevRide.copy(p);   // (task QM1, AS1-D1) on its back, where its model says
    if (R.k >= 1) { o.ride(null); const fin = R.then; R.m.body.mode = R.t.props.flies! >= .5 ? 'hover' : R.t.props.floats! >= .5 ? 'float' : R.t.kind === 'follows' ? 'follow' : 'ground'; R.m.body.home.copy(p); R.m.body.landed = false; riding = null; setDown = R.m;   // (task PL1)
      // (round 2, AV1 #5) on landing it lifts off to one side and away from the lens, so it does not cover him
      { const z = o.zip(), cam = o.camera.position, toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize(), sd = new T.Vector3(toCam.z, 0, -toCam.x); R.m.body.home.copy(z).addScaledVector(sd, 2.6).addScaledVector(toCam, -1.6).setY(z.y + ((R.t.props.flies ?? 0) >= .5 ? 2.2 : 0)); }
      if (R.m.place) R.m.place.copy(R.m.body.home);   // (task LN1)
      fin?.(); }
  }
  const modeOf = (t: Thing) => (t.props.flies ?? 0) >= .5 ? 'hover' as const : (t.props.floats ?? 0) >= .5 ? 'float' as const : t.kind === 'follows' ? 'follow' as const : 'ground' as const;
  let landing: T.Group | null = null;
  /** (task PL1, CR3a-01, 02) the gap is behind the door: until the door is open nothing is asked there, neither letters nor things */
  const reached = (P: typeof $.problems[number]) => P.p.id !== 'gap' || !!$.problems.find(x => x.p.id === 'door')?.solved;   // (task PL1)
  /** (task PL1, CR3a-10) what a thing does at a place, a step of the game's own clock at a time (they ran at the screen's rate, and through a pause); `step` says when it is over */
  const moves: { t: Thing; m: Member; k: number; step: (k: number) => boolean }[] = [];   // (task PL1)
  function tickMoves(dt: number) { for (const V of [...moves]) { V.k += dt; if (V.t.gone || V.m.body.frozen || riding?.m === V.m || V.step(V.k)) moves.splice(moves.indexOf(V), 1); } }   // (task PL1)
  // a span too short for the gap: it reaches out over the drop and sags, then falls back
  function sag(t: Thing) { const m = t.members[0]; if (moves.some(V => V.m === m)) return; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(2.5, $.g() - .4, -12.6);   // (task PL1)
    moves.push({ t, m, k: 0, step: k => { const e = Math.min(1, k / .8);   // (task PL1)
      m.holder.position.lerpVectors(from, to, e); m.holder.rotation.z = -Math.max(0, k - .8) * .5; if (k < 2.2) return false; m.holder.rotation.z = 0; m.holder.position.copy(from); m.body.mode = modeOf(t); return true; } }); sfx.thud(); }   // (task PL1)
  function ensureLanding() {
    if (landing) return; const far = new T.Vector3(...PLAY_GAP_FAR); far.y = $.g();
    landing = new T.Group(); landing.visible = false;   // (task PL4: the far side is the city's own small isle, in view from the court)
    const top = new T.Mesh(new T.CylinderGeometry(2.4, 1.2, .9, 24), new T.MeshLambertMaterial({ color: '#d8b48c' })); top.position.y = -.45; landing.add(top);
    const rim = new T.Mesh(new T.TorusGeometry(2.35, .06, 6, 40), new T.MeshLambertMaterial({ color: '#f1e2c4' })); rim.rotation.x = Math.PI / 2; rim.position.y = .02; landing.add(rim);
    landing.position.copy(far); $.root.add(landing);
  }
  function crossGap(t: Thing, how: string) {
    const far = new T.Vector3(...PLAY_GAP_FAR); far.y = $.g();
    addWalkRegion(far.x, far.z, 2.4);
    ensureLanding();
    const from = o.zip().clone(), m = t.members[0];
    if (how === 'span') {
      // the made thing lies down across the gap, and he walks it
      m.body.mode = 'owned'; const mid = from.clone().lerp(far, .5); m.holder.position.set(mid.x, $.g() - .05, mid.z); m.holder.rotation.y = Math.atan2(-(far.x - from.x), -(far.z - from.z)) + Math.PI / 2;
      const len = from.distanceTo(far), box = new T.Box3().setFromObject(m.inner), L = Math.max(.5, box.max.x - box.min.x);
      m.holder.scale.set(len / L * m.holder.scale.x, m.holder.scale.y, Math.max(1, m.holder.scale.z)); m.grow = null; m.holder.position.x -= 0;
      m.inner.position.x = -(box.min.x + box.max.x) / 2 / m.holder.scale.x;
    }
    $.later(1.2, () => startRide(t, k => { const p = from.clone().lerp(far, k * k * (3 - 2 * k)); p.y = $.g() + (how === 'span' ? 0 : Math.sin(k * Math.PI) * 2.2); return p; }, 3.4, () => { $.crossed(); $.api.onCrossed?.(); }));
  }
  let standY: number | null = null;
  // ── (task RD1) a thing lent to a ride that is not the play's (the wall of water) ──
  const canGo = (t: Thing) => !t.gone && !!t.members[0] && !t.members[0].body.frozen && !t.members[0].body.squashed && $.catcher?.m !== t.members[0] && riding?.t !== t;
  const newestThing = () => { let n: Thing | null = null; for (const t of $.things) if (canGo(t) && (!n || t.t < n.t)) n = t; return n && { id: n.id, age: n.t }; };
  function takeThing(id: number) {   // (never his bridge: canGo)
    const t = $.things.find(x => x.id === id); if (!t || !canGo(t)) return null; const m = t.members[0], b = m.body, only = t.members.length === 1;
    if ($.chaser?.m === m) $.chaser = null; if (setDown === m) setDown = null; const V = moves.findIndex(x => x.m === m); if (V >= 0) moves.splice(V, 1);
    if (m.grow) { m.holder.scale.setScalar(m.grow.to); m.grow = null; m.slide = null; } if (!b.squashed) m.inner.scale.setScalar(1); m.inner.visible = m.holder.visible = true; m.holder.rotation.x = m.holder.rotation.z = 0;
    $.world.remove(b); b.lifting = b.liftedBy = null; const mode = modeOf(t); b.mode = 'owned'; b.speed = 0; if (only) $.things.splice($.things.indexOf(t), 1); else t.members.shift(); let back = false; const size = m.holder.scale.clone();
    return { id, obj: m.holder as T.Object3D, props: t.props as Record<string, number>, radius: b.radius, height: b.height, word: t.word,
      stir(dt: number, speed: number) { if (only) t.t += dt; m.creature?.tick(dt, o.camera, speed); stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed, mode: mode === 'hover' || mode === 'float' ? 'hover' : 'follow', phase: b.phase }); },
      giveBack(at?: T.Vector3) {
        if (back) return; back = true; const p = m.holder.position; if (at) p.copy(at); m.holder.scale.copy(size); m.holder.rotation.x = m.holder.rotation.z = 0; m.inner.visible = m.holder.visible = true;
        if (only) $.things.push(t); else t.members.unshift(m); $.world.bodies.push(b); b.mode = mode; b.vel.set(0, 0, 0); b.landed = false; b.home.copy(p); if (m.place) m.place.copy(p); if (mode === 'hover') b.hoverH = Math.max(1, p.y - $.g()); else if (mode === 'float') b.offset = new T.Vector3(0, p.y - $.g() - 1.6, 0); setDown = m;
      } };
  }
  return {   // (task SP1)
    newestThing, takeThing,   // (task RD1)
    get hop() { return hop; }, stones, get crossing() { return crossing; }, frameCrossing, tickHop,
    get riding() { return riding; }, set riding(v) { riding = v; }, get setDown() { return setDown; }, set setDown(v) { setDown = v; }, startRide,
    endRide, tickRide, modeOf, reached, moves, tickMoves, sag, ensureLanding, crossGap, get standY() { return standY; }, set standY(v) { standY = v; },
  };
}
