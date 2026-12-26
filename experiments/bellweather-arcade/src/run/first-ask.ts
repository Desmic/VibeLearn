// The first minute (task FW1, the whole file; the task: docs/briefs/task-FW1.md; places, times and what each does: src/worlds/first-words-first-ask.ts).
// Somebody runs ahead, looks back, waves, and asks him for something. He has nothing, and looks over his shoulder at the player. Then his
// line opens. What the player says is judged in a picture that holds the one who judges and the thing, and only then does the town wake.
// Nothing here holds the player: they may walk, look about or say anything from the first second, and the scene goes by what they do.
//   tick(dt, playT)   each frame of the morning
//   lens              the shot it asks for, or null (a step or a drag takes it away at once)
//   holds             the town begins nothing of its own yet
// `window.__vlFirstAsk` tells the others where it stands: the signs (hand-signs.ts), the painted thumb (hud-world.ts), the words to take
// (play-guesses.ts), the line (dream.ts), the first making's shot (play.ts); and `judging`, for the ride's offer (play-rides.ts).
import * as T from 'three';
import type { TownLife } from '../city/town-life';
import { airAsks } from '../kit/dream-air';
import { cameraSolids } from '../facade'; import { meshFirstHit } from '../kit/tri-bvh'; import { OA_PLACE } from '../worlds/first-words-city'; import { COURT_GARDEN } from '../worlds/first-words-court-garden';
import { findPath } from '../kit/nav';
import { FIRST_ASK as A, FIRST_ASK_DEEDS as D, FIRST_ASK_HOME } from '../worlds/first-words-first-ask';
import type { Shot } from './run-ctx';

/** (task ST1, G-LENS-4; the lines are FW1's, from `gather` below) the stalls as boxes: no lens solid stands for them, so every picture that is chosen asks here (city/mira-welcome.ts too) */
export const stallBoxes = () => OA_PLACE.filter(p => p.kind === 'stall').map(p => { const h = p.size * .42; return new T.Box3(new T.Vector3(p.at[0] - h, p.at[1], p.at[2] - h), new T.Vector3(p.at[0] + h, p.at[1] + p.size * .9, p.at[2] + h)); });

type V2 = [number, number];
export type AskStage = 'beside' | 'runs' | 'waves' | 'waits' | 'comes' | 'asks' | 'looks' | 'line' | 'made' | 'judged' | 'over';
interface Play { makingShot?: boolean; riding?: boolean; openLine(): void; his?: { made: number; said: number } }
interface Line { isOpen: boolean; text: string }
interface Notices { notice(what: string, at?: T.Vector3 | null): boolean }
export interface FirstAskOpts {
  town: TownLife; scene: T.Scene; camera: T.Camera; zip: () => T.Vector3; walkable: (x: number, z: number) => boolean;
  play: () => Play | null; line: () => Line | null; /** the film has just handed him over */ film: boolean; /** a shot's own field of view (first-run.ts), null: the game's */ setLens: (deg: number | null) => void; /** the painted town's cues */ life: () => Record<string, unknown> | undefined;
}
/** what others may ask of it, wherever they are (absent: there is no such scene) */
export interface FirstAskPage { readonly on: boolean; readonly stage: AskStage; /** they have looked back and waved, and a breath has passed */ readonly beckoned: boolean; /** they stand there and wait for him to come: the sign for walking may be up */ readonly walks: boolean; /** nothing has been said yet */ readonly first: boolean;
  /** he waits for the player's word */ readonly waits: boolean; /** his line is shut though it has been asked for */ readonly shut: boolean; /** the first thing has been answered, and the answer has gone */ readonly answered: boolean;
  /** the thing made first is being judged, or has just been: nothing takes the player away from it */ readonly judging: boolean; readonly over: boolean; readonly lens: boolean }

/** the old opening: `ask=0` */
export const askOn = () => new URLSearchParams(location.search).get('ask') !== '0';
/** the morning is played from its first second: with the film, or with it skipped (`film=0`). Every other address that begins later (a power, the loss, the seal, a scene, the old story's beats) has no such scene, and nothing is held back for it. (Continue says so itself: first-run.ts `from`) */
/** a start of the tests that stands after the morning (city/play-resume.ts): nobody of the morning comes to him there */
export const pastMorning = () => { const q = new URLSearchParams(location.search); return ['inward', 'seal', 'dark', 'door', 'gap'].includes(q.get('pf3') ?? ''); };   // (task FW1)
export const asksHere = () => { const q = new URLSearchParams(location.search); return askOn() && !['run', 'pf2', 'pf3', 'ag1', 'beat', 'bench'].some(k => q.has(k)); };
const W = window as unknown as { __vlFirstAsk?: FirstAskPage | null; __vlZipNotices?: Notices; __vlLooked?: number; __vlMira?: { floor?: boolean; hush?: boolean; named?: boolean }; __vlCourtScene?: { release(): void }; __vlWheel?: { busy: boolean }; __vlGuide?: { quiet(who: string): void }; __vlSigns?: { done: Set<string>; lookNow(): void }; __vlZipV3?: { wind?(w: [number, number, number] | null): void } | null };

export function buildFirstAsk(o: FirstAskOpts) {
  let stage: AskStage = 'beside', at = 0, now = 0, still = 0, looked = 9, runAt = o.film ? A.runs.film : A.runs.alone, waved = false, beckonAt = 1e9, askedAt = -1, opened = false, shutFor = 0, emptyFor = 0, shows = 0, glances = 0; const mid = new T.Vector3();
  let here = false, madeAt = -1, judgeAt = -1, shot: 'you' | 'judge' | null = null, lensOn = false, held = false, turned = false, thing: (() => T.Vector3) | null = null, body2: (() => T.Object3D | null) | null = null, field: number | null = null, cleared: { at: T.Vector3; r: number } | null = null, quick = false, framed = false;
  const was = o.zip().clone(), v = new T.Vector3(), f = new T.Vector3(), r = new T.Vector3(), kid = new T.Vector3(), lens: Shot & { asDrawn: true } = { pos: new T.Vector3(), look: new T.Vector3(), cut: undefined as unknown as number, rate: A.lens.rate, raw: true, shake: 0, asDrawn: true };
  const log: { t: number; stage: string }[] = [], to = (s: AskStage) => { stage = s; at = now; log.push({ t: +now.toFixed(2), stage: s }); };

  // ── his hands: a walking key held, a finger or a button that drags the picture ──
  const keys = new Set<string>(), downs = new Map<number, { x: number; y: number; drag: boolean }>(), WALKS = /^(Key[WASD]|Arrow(Up|Down|Left|Right))$/;
  const LISTENS: [string, (e: never) => void][] = [
    ['keydown', (e: KeyboardEvent) => { if (WALKS.test(e.code) && !o.line()?.isOpen) keys.add(e.code); }], ['keyup', (e: KeyboardEvent) => { keys.delete(e.code); }], ['blur', () => { keys.clear(); downs.clear(); }],
    ['pointerdown', (e: PointerEvent) => { downs.set(e.pointerId, { x: e.clientX, y: e.clientY, drag: false }); }],
    ['pointermove', (e: PointerEvent) => { const d = downs.get(e.pointerId); if (d && !d.drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.drag = true; }],
    ['pointerup', (e: PointerEvent) => { downs.delete(e.pointerId); }], ['pointercancel', (e: PointerEvent) => { downs.delete(e.pointerId); }]];
  for (const [n, h] of LISTENS) window.addEventListener(n, h as EventListener, true);
  /** a walking key, a finger that pulls, the turn keys, a pad's stick */
  const busy = () => keys.size > 0 || [...downs.values()].some(d => d.drag) || performance.now() - (W.__vlLooked ?? -1e9) < 100;

  // ── his body, which the lens needs turned to it ──
  let body: T.Object3D | null = null; const his = () => { if (!body) o.scene.traverse(x => { if (x.position === o.zip()) body = x; }); return body; };
  function turnTo(p: T.Vector3, within: number, dt: number) { const b = his(); if (!b) return; const a = Math.atan2(b.position.x - p.x, b.position.z - p.z) - b.rotation.y, off = Math.atan2(Math.sin(a), Math.cos(a)), over = Math.abs(off) - within; if (over > 0) b.rotation.y += Math.sign(off) * Math.min(over, dt * Math.min(A.turn.rate, .3 + over * 4)); }

  const where = () => o.town.where(A.who, kid);
  const far = () => { const k = where(); return k ? Math.hypot(k.x - o.zip().x, k.z - o.zip().z) : 1e9; };
  const deed = (n: keyof typeof D, more: Partial<(typeof D)['run']> = {}) => o.town.lead(A.who, { ...D[n], ...more });

  // ── the lens: near, his shoulder and whoever asks beyond it; then his face, turned to it ──
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), halfOf = (deg: number) => Math.atan(Math.tan(deg * Math.PI / 360) * (o.camera as T.PerspectiveCamera).aspect);
  /** everybody else who is near and in sight */
  const others = () => { const z = o.zip(), k = where(), out: T.Vector3[] = []; o.scene.traverse(x => { if (!x.userData.person || !x.visible) return; for (let q = x.parent; q; q = q.parent) if (!q.visible) return; const p = x.getWorldPosition(new T.Vector3()); if (k && Math.hypot(p.x - k.x, p.z - k.z) < .3 || Math.hypot(p.x - z.x, p.z - z.z) < .3 || Math.hypot(p.x - z.x, p.z - z.z) > 12) return; out.push(p); }); return out; };
  /** where the lens stands, from him, which way it looks, how steeply, and its field */
  interface Plan { x: number; z: number; up: number; yaw: number; pitch: number; deg: number; /** the judging holds him in it too, or not: settled once, or the field went wide while they spoke */ him?: boolean }
  let judges = false; /* (it is chosen when the making's own shot has let go: what was made has risen and flown by then) */ let plan: Plan | null = null, dest: T.Vector3 | null = null;
  /** (AP1-01) what is judged, as large as it is: half its width and how far it reaches over its own point (its wings were cut off by the picture's top) */
  const big = { r: 1.1, hi: .7, sway: 0 };
  function measure() { const b = body2?.(), p = thing?.(); if (!b || !p) return; const B = new T.Box3().setFromObject(b), S = A.verdict.size; if (B.isEmpty()) return; big.r = Math.min(S.r[1], Math.max(S.r[0], B.max.x - p.x, p.x - B.min.x, B.max.z - p.z, p.z - B.min.z)); const flies = B.min.y > o.zip().y + .8; big.sway = flies ? S.sway : 0; big.hi = Math.min(S.hi[1], Math.max(flies ? S.flies : S.hi[0], B.max.y - p.y + .15)); }
  /** (AP1-01) what stands round here and cannot be seen through: the court's solids, and the stalls, which the game's own lens goes through */
  let solids: { m: T.Mesh | null; b: T.Box3 }[] = []; const ray = new T.Ray(), hit = new T.Vector3();
  function gather() { const z = o.zip(); solids = cameraSolids.map(c => ({ m: (c as T.Mesh).isMesh ? c as T.Mesh : null, b: new T.Box3().setFromObject(c) })).filter(s => !s.b.isEmpty() && s.b.max.y > z.y + .5 && s.b.distanceToPoint(z) < 14);
    for (const b of stallBoxes()) solids.push({ m: null, b }); }   // (task ST1, G-LENS-4)
  /** a line from the lens to a point meets one of them, `room` m short of it */
  function barred(x: number, y: number, q: number, to: T.Vector3, up: number, room: number) { ray.origin.set(x, y, q); ray.direction.set(to.x - x, to.y + up - y, to.z - q); const L = ray.direction.length() - room; ray.direction.normalize();
    return solids.some(({ m, b }) => { if (b.containsPoint(ray.origin) && !m) return true; if (!b.containsPoint(ray.origin)) { const at = ray.intersectBox(b, hit); if (!at || at.distanceTo(ray.origin) > L) return false; if (!m) return true; } const d = meshFirstHit(m!, ray, 0, L, .02); return typeof d === 'number' && d < L; }); }
  /** the asking: the two near, him on one side and them clear of him on the other, nobody else by their head, and room beside him for his line */
  function overHim(k: T.Vector3): Plan | null {
    const z = o.zip(), L = A.lens, H = halfOf(L.deg), them = others(), bk = Math.atan2(z.x - k.x, z.z - k.z); let best = 1e9, out: Plan | null = null;
    for (let i = -9; i <= 9; i++) for (const d of L.from) { const a = bk + i * .13, x = z.x + Math.sin(a) * d, q = z.z + Math.cos(a) * d; if (!o.walkable(x, q) || !o.walkable((x + z.x) / 2, (q + z.z) / 2)) continue;
      const bz = Math.atan2(z.x - x, z.z - q), dk = Math.hypot(k.x - x, k.z - q), K = wrap(Math.atan2(k.x - x, k.z - q) - bz), gap = Math.abs(K) - .32 / d - .22 / dk; if (gap < .04) continue;
      for (const f of [.15, .3, .5, .7, .9]) { const aim = K * f; if (Math.abs(K - aim) > H * .62 || Math.abs(aim) > H * .66) continue;
        let c = dk * .3 + Math.abs(gap - .12) * 2 + Math.max(0, .75 - (H - Math.abs(aim)) / H) * 1.6;
        for (const m of them) { const dm = Math.hypot(m.x - x, m.z - q), M = wrap(Math.atan2(m.x - x, m.z - q) - bz), side = Math.max(0, Math.abs(M - aim) - H); if (dm < 1.1) { c += 6; continue; } if (side > .35 / dm) continue; if (dm > d && Math.abs(M) < .28 / d) continue; /* (behind him) */
          c += Math.min(5, 20 / (dm * dm)) + Math.max(0, 1 - Math.abs(M - K) / .5) * (dm < dk + 3 ? 3 : 1); }
        if (c < best) { best = c; out = { x: x - z.x, z: q - z.z, up: L.up, yaw: bz + aim, pitch: Math.atan2(L.look - L.up, d), deg: L.deg }; } } }
    return out;
  }
  /** (task FW1, PICT-2) over the court's runnel: nobody walks there, and a lens may stand there and look across it (it could stand nowhere but at his back) */
  const overRun = (x: number, q: number) => { const S = COURT_GARDEN.stream; if (!S) return false; for (let i = 1; i < S.path.length; i++) { const [ax, az] = S.path[i - 1], [bx, bz] = S.path[i], ux = bx - ax, uz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * ux + (q - az) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(ax + ux * u - x, az + uz * u - q) < S.width / 2 + S.curb + A.verdict.brink) return true; } return false; };
  const clear = (x: number, q: number) => o.walkable(x, q) || overRun(x, q);
  /** the judging: near, over open floor, the one who judges and the thing both whole in the picture, as large as that allows, and nobody's back before either */
  function seeBoth(k: T.Vector3, ways: T.Vector3[]): Plan {
    const z = o.zip(), V = A.verdict, them = [z, ...others()], c0 = ways.reduce((a, w) => a.add(w), new T.Vector3()).divideScalar(ways.length), most = V.degs[V.degs.length - 1], open = (x: number, q: number, to: { x: number; z: number }) => [.2, .45, .7].every(f => clear(x + (to.x - x) * f, q + (to.z - q) * f));
    const cam = o.camera.getWorldPosition(new T.Vector3()), ux = Math.sin(Math.atan2(k.x - z.x, k.z - z.z)), uz = Math.cos(Math.atan2(k.x - z.x, k.z - z.z)); let best = 1e9, at: Plan = { x: -ux * 2.5 - uz * .85, z: -uz * 2.5 + ux * .85, up: V.up, yaw: Math.atan2(ux, uz), pitch: .1, deg: most };
    /* (W1226-FW1-03) where they may be by the time their line is heard: a step nearer to it, or backed away from it */ const go = c0.clone().sub(k).setY(0).normalize(), stands = [k, ...V.steps.map(s => k.clone().addScaledVector(go, s))];
    for (let i = 0; i < 32; i++) for (const far of V.from) { const x = k.x + Math.sin(i * Math.PI / 16) * far, q = k.z + Math.cos(i * Math.PI / 16) * far; if (!clear(x, q) || !open(x, q, k)) continue;   // (nearer than 1.9 m to him the picture thins him out)
      for (const him of [true, false]) { const h = hold(x, q, k, c0, ways, him); if (him && !h.all) continue; const { a, Q, dk, dt } = h; let c = (dt * V.near + dk * V.nearKid) * Math.tan(Math.min(most, Math.max(V.degs[0], h.deg)) * Math.PI / 360) + Math.max(0, h.deg - most + 4) * .6 + (h.all ? 0 : V.whole) + Math.max(0, V.least - dt) * 2 + Math.max(0, .3 - Math.abs(Q)) * 3 + Math.max(0, Math.hypot(x - cam.x, q - cam.z) - 2) * V.goes;   // (and the lens has no way to go for it: it swept over the whole court to stand on the other side)
      { const lx = x - cam.x, lz = q - cam.z, f = Math.min(1, Math.max(0, ((z.x - cam.x) * lx + (z.z - cam.z) * lz) / (lx * lx + lz * lz || 1))); if (Math.hypot(cam.x + lx * f - z.x, cam.z + lz * f - z.z) < 1.3) c += 4;
        for (const m of them) if (m !== z) { const e = Math.min(1, Math.max(0, ((m.x - cam.x) * lx + (m.z - cam.z) * lz) / (lx * lx + lz * lz || 1))); if (Math.hypot(cam.x + lx * e - m.x, cam.z + lz * e - m.z) < .9) c += 1.5; } }   // (task FW1: nor past anybody's face)
      c += Math.max(0, Math.abs(wrap(Math.atan2(x - k.x, q - k.z) - Math.atan2(c0.x - k.x, c0.z - k.z))) - V.face) * V.back;   // (W1226-FW1-02: they look at the thing: from behind them there is no face)
      { const g = Math.abs(Q) - .3 / dk - big.r * .8 / dt; if (g < 0) c += Math.min(1, -g * dt / big.r) * (big.sway ? .5 : 1) * V.beside; }   // (task FW1, AP1-01) and they do not stand before what they look at (over their head it may fly)
      for (const m of them) { const d = Math.hypot(m.x - x, m.z - q); if (d < (m === z ? 1.9 : 1.2)) { c += m === z ? 24 : 6; continue; } /* (task FW1, PICT-2: at his back the six was cheaper than any fair place) */ if (m !== z && d < 2.4) c += (2.4 - d) * 2; const M = wrap(Math.atan2(m.x - x, m.z - q) - a); for (const p of stands) { const dp = Math.hypot(p.x - x, p.z - q), g = Math.abs(wrap(M - wrap(Math.atan2(p.x - x, p.z - q) - a))) - (m === z ? V.his : .34) / d - .24 / dp; if (d <= dp && g < 0) c += (3 + Math.min(2, -g * 8)) * (p === k ? 1 : .8); else if (m === z && p === k && g < 0) c += 4; /* (task FW1: nor he behind them) */ }
        if (m === z) for (const w of ways) { const dw = Math.hypot(w.x - x, w.z - q), R = (big.r * .85 + big.sway) / dw, g = Math.abs(wrap(M - wrap(Math.atan2(w.x - x, w.z - q) - a))) - V.arm / d - R; if (g < 0) c += Math.min(1, -g / R) * V.apart; if (h.all) c += Math.max(0, V.room - d) ** 2 * V.large; }   // (task FW1, AP1-01) he and it stand side by side, his raised arm and its circle counted, and he is not half the picture
        if (m !== z || !h.all) { let hid = 0; for (const w of ways) { const dw = Math.hypot(w.x - x, w.z - q); if (d > dw || (m.y + 1.75 - z.y - V.up) / d < (w.y - .2 - z.y - V.up) / dw) continue; if (Math.abs(wrap(M - wrap(Math.atan2(w.x - x, w.z - q) - a))) < .3 / d + .6 / dw) hid++; } c += hid / ways.length * 6; }
        if (m !== z && Math.abs(wrap(a + M - h.yaw)) < halfOf(most)) c += Math.min(1.6, 5 / (d * d)); }
      if (c < best) for (const [w, up, room] of [[c0, big.hi * .5, big.r * .6], [k, 1, .4]] as const) if (barred(x, z.y + V.up, q, w, up, room)) c += V.barred;   // (last, for a place that would win: it asks the walls)
      if (c < best) { best = c; at = { x: x - z.x, z: q - z.z, up: V.up, yaw: h.yaw, pitch: h.pitch, deg: Math.min(most, Math.max(V.degs[0], h.deg)), him }; } } }
    return at;
  }
  /** from a place, which way to look and how wide, to hold the one who judges, what is judged and him */
  function hold(x: number, q: number, k: T.Vector3, t: T.Vector3, ways: T.Vector3[], him: boolean) {
    const z = o.zip(), V = A.verdict, up = z.y + V.up, a = Math.atan2(k.x - x, k.z - q), dk = Math.hypot(k.x - x, k.z - q), dt = Math.max(1, Math.hypot(t.x - x, t.z - q)), dz = Math.hypot(z.x - x, z.z - q), Q = wrap(Math.atan2(t.x - x, t.z - q) - a), Z = wrap(Math.atan2(z.x - x, z.z - q) - a);
    let l = -.85 / dk, r = .85 / dk; for (const w of ways) { const dw = Math.max(1, Math.hypot(w.x - x, w.z - q)), Y = wrap(Math.atan2(w.x - x, w.z - q) - a); l = Math.min(l, Y - big.r / dw); r = Math.max(r, Y + big.r / dw); } const l2 = Math.min(l, Z - .5 / dz), r2 = Math.max(r, Z + .5 / dz), all = him && r2 - l2 < 2 * halfOf(V.degs[V.degs.length - 1]) * .94; if (all) { l = l2; r = r2; }
    const hi = Math.max(...ways.map(w => Math.atan2(w.y + big.hi - up, Math.max(1, Math.hypot(w.x - x, w.z - q)))), Math.atan2(z.y + 1.5 - up, dk), all ? Math.atan2(z.y + 1.5 - up, dz) : -9), lo = Math.atan2(z.y + .2 - up, dk), wide = Math.tan(Math.min(1.5, (r - l) / 2 / .94) /* (STUCK-1: past a right angle it came out narrow) */) / (o.camera as T.PerspectiveCamera).aspect, tall = Math.tan((hi - lo) / 2 / .9);
    return { yaw: a + (l + r) / 2, pitch: (hi + lo) / 2, deg: Math.atan(Math.max(wide, tall)) * 360 / Math.PI, all, a, Q, dk, dt };
  }
  /** the picture is chosen once, and then holds still */
  function frame(s: 'you' | 'judge') { const k = where(); if (!k) return; if (s === 'judge') { measure(); gather(); } plan = s === 'you' ? overHim(k) : seeBoth(dest && judgeAt < 0 && o.town.going(A.who) ? dest : k, [(thing ? mid : k).clone()]); shot = plan ? s : null; }
  function aim(dt: number) {
    if (!plan) return false; const z = o.zip();
    if (shot === 'judge' && thing) { const k = where(); if (k) { const V = A.verdict, w = hold(plan.x + z.x, plan.z + z.z, dest && judgeAt < 0 && o.town.going(A.who) ? dest : k, mid, [mid], plan.him !== false), e = 1 - Math.exp(-dt * 2.2); plan.yaw += wrap(w.yaw - plan.yaw) * e; plan.pitch += (w.pitch - plan.pitch) * e; plan.deg += (Math.min(V.degs[V.degs.length - 1], Math.max(V.degs[0], w.deg)) - plan.deg) * e; } }   // (what flies is kept in it)
    lens.pos.set(z.x + plan.x, z.y + plan.up, z.z + plan.z); const c = Math.cos(plan.pitch) * 2.4;
    lens.look.copy(lens.pos).add(v.set(Math.sin(plan.yaw) * c, Math.sin(plan.pitch) * 2.4, Math.cos(plan.yaw) * c)); return true;
  }
  /** what he made is the clearest thing in the picture it is judged in: its own colours, brighter while that lasts */
  let lit = 0; const tone = new T.Color(), paints: { m: T.MeshStandardMaterial; c: T.Color; e: T.Color | null; k: number }[] = [];
  function light(dt: number) {
    const want = shot === 'judge' && lensOn ? 1 : 0; if (!want && !lit) return; if (want && !lit) { paints.length = 0; const seen = new Set<T.Material>(); body2?.()?.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; for (const m of Array.isArray(me.material) ? me.material : [me.material]) { const s = m as T.MeshStandardMaterial; if (seen.has(m) || !s.color?.isColor || (m as unknown as T.ShaderMaterial).isShaderMaterial) continue; seen.add(m); paints.push({ m: s, c: s.color.clone(), e: s.emissive?.isColor ? s.emissive.clone() : null, k: s.emissiveIntensity ?? 1 }); } }); }
    lit = Math.max(0, Math.min(1, lit + (want ? dt : -dt) / A.verdict.ease));
    for (const p of paints) { p.m.color.copy(p.c).multiplyScalar(1 + (A.verdict.bright - 1) * lit); if (p.e && p.k > 0) p.m.emissive.copy(p.e).add(tone.copy(p.c).multiplyScalar(A.verdict.glow * lit / p.k)); }
    if (!lit) paints.length = 0;
  }
  const inPicture = (p: T.Vector3 | null, up: number, edge = .82) => { if (!p) return false; v.copy(p).setY(p.y + up).project(o.camera); return v.z < 1 && Math.abs(v.x) < edge && Math.abs(v.y) < .8; };

  /** somebody stands between the lens and them (whose line it is has to be seen: once more, from where they do stand) */
  const hidden = (k: T.Vector3 | null) => { if (!k) return false; const c = o.camera.getWorldPosition(new T.Vector3()), dk = Math.hypot(k.x - c.x, k.z - c.z), a = Math.atan2(k.x - c.x, k.z - c.z); return [o.zip(), ...others()].some(m => { const d = Math.hypot(m.x - c.x, m.z - c.z); return d < dk - .2 && Math.abs(wrap(Math.atan2(m.x - c.x, m.z - c.z) - a)) < .3 / d + .05 / dk; }); };

  function comeToHim(secs: number) {   // before him where he looks, on open ground
    const z = o.zip(), k = where()!; o.camera.getWorldDirection(f).setY(0).normalize(); const from: V2 = [k.x, k.z];
    for (const [ahead, off] of [[1, .25], [1, -.25], [.9, .6], [.9, -.6], [.7, 1], [.7, -1], [0, 1], [0, -1], [-1, 0]]) { const x = z.x + (f.x * ahead - f.z * off) * A.before, q = z.z + (f.z * ahead + f.x * off) * A.before; if (!o.walkable(x, q)) continue;
      const p = findPath((a, b) => o.walkable(a, b), from, [x, q]); if (!p?.length || Math.hypot(p[p.length - 1][0] - x, p[p.length - 1][1] - q) > .5) continue; deed('comes', { way: p as V2[] }); return true; }
    void secs; return false;
  }
  /** what he made stands on another side of him than they do: they run to where one picture holds both */
  function goAndSee() {
    const z = o.zip(), k = where(), p = thing?.(), them = others(); if (!k || !p) return; const to = Math.atan2(p.x - z.x, p.z - z.z), kids = Math.atan2(k.x - z.x, k.z - z.z), off = Math.atan2(Math.sin(kids - to), Math.cos(kids - to)); if (Math.abs(off) < A.see.within && far() > 1.2 && far() < A.see.far /* (STUCK-1: from far off no picture holds them and the thing: they run to him) */) return;
    const s = off < 0 ? -1 : 1, d = Math.max(1.6, Math.min(A.see.from, Math.hypot(p.x - z.x, p.z - z.z) - .9)); for (const [a, m] of [[.5, d], [.75, d], [-.5, d], [-.75, d], [.6, d + .8], [-.6, d + .8], [.9, 1.5], [-.9, 1.5], /* (STUCK-1: it flies out over the water: then beside him, or behind) */ [1.3, 1.7], [-1.3, 1.7], [1.8, 1.7], [-1.8, 1.7], [2.4, 1.7], [-2.4, 1.7]]) { const x = z.x + Math.sin(to + s * a) * m, q = z.z + Math.cos(to + s * a) * m; if (!o.walkable(x, q) || them.some(b => Math.hypot(b.x - x, b.z - q) < 1.3)) continue;   // (with nobody else at their side)
      const w = findPath((u, v) => o.walkable(u, v), [k.x, k.z], [x, q]); if (!w?.length || Math.hypot(w[w.length - 1][0] - x, w[w.length - 1][1] - q) > .5) continue; o.town.lead(A.who, { ...D.comes, way: w as V2[] }, D.waits); dest = new T.Vector3(x, z.y, q); return; }
  }
  function finish() { if (stage === 'over') return; const early = stage === 'beside', k = early ? null : where(), w = k ? findPath((a, b) => o.walkable(a, b), [k.x, k.z], FIRST_ASK_HOME[0]) : null; shot = null; o.town.free(A.who, [...((w ?? []).slice(0, -1) as V2[]) /* (STUCK-3: round what stands between; its last point is the first of the way home) */, ...FIRST_ASK_HOME], D.home); to('over'); }

  // ── "Don’t turn round.": wind from behind the lens, then the sign for turning the view ──
  let whisperAt = -1, signed = false, blows = false, idle = 0, wasMade = 0, wasSaid = 0; const gust = new T.Vector3();
  function tickBehind(dt: number, t: number, text: string, open: boolean, p: Play | null, M: typeof W.__vlMira) {
    const B = A.behind, S = W.__vlSigns, made = p?.his?.made ?? 0, said = p?.his?.said ?? 0; idle = text || still === 0 || looked === 0 || made !== wasMade || said !== wasSaid || o.town.talking || p?.riding || p?.makingShot || W.__vlWheel?.busy ? 0 : idle + dt; wasMade = made; wasSaid = said; void open;
    if (whisperAt < 0) { if (o.town.answeredWith === B.reply) whisperAt = o.town.answeredAt; else if (made >= B.made && idle > B.idle && !S?.done.has('look') && (stage === 'over' || stage === 'judged') && !M?.floor && !M?.hush && !o.town.settled.includes(A.want)) { if (!o.town.whole(A.want)) idle = 0; } return; }
    const u = t - whisperAt - B.wind, k = u < 0 ? 0 : Math.min(1, u / .5) * Math.max(0, 1 - Math.max(0, u - B.secs * .5) / (B.secs * .5));
    if (k > 0) { if (!blows) { blows = true; o.camera.getWorldDirection(gust).setY(.08).normalize(); } airAsks.gust.copy(gust).multiplyScalar(B.gust * k); W.__vlZipV3?.wind?.([gust.x * B.gust * k, .4 * k, gust.z * B.gust * k]); } else if (blows) { blows = false; airAsks.gust.set(0, 0, 0); W.__vlZipV3?.wind?.(null); }
    if (!signed && u > B.sign) { signed = true; S?.lookNow(); }
  }

  function tick(dt: number, t: number) {
    now = t; const z = o.zip(), speed = dt > 0 ? Math.hypot(z.x - was.x, z.z - was.z) / dt : 0; was.copy(z); still = speed > .25 || keys.size ? 0 : still + dt; looked = busy() ? 0 : looked + dt;
    const p = o.play(), l = o.line(), text = l?.isOpen ? l.text.trim() : '', S = t - at, M = W.__vlMira;
    if (stage !== 'over' && stage !== 'judged' && (M?.floor || M?.hush)) { finish(); }   // (she has the floor: whatever was asked is let go)
    if (stage !== 'over') W.__vlCourtScene?.release();   // (no close look at a passer-by over it)
    if (p?.his && p.his.made > 0 && madeAt < 0 && stage !== 'over') { madeAt = t; if (askedAt < 0) o.town.wants(A.want); shot = null; if (thing) mid.copy(thing()); if (stage !== 'runs') { goAndSee(); judges = still > .3 && looked > 1; to('made'); } }   // (from the making straight to the one who judges it)
    switch (stage) {
      case 'beside': if (!here) { here = o.town.stage(A.who, A.at, [z.x, z.z], D.beside); if (!here && t > runAt + 4) { to('over'); break; } if (!here) break; } if (t >= runAt && !p?.makingShot) { deed('run'); to('runs'); } break;
      case 'runs': /* (WORDS-6: the baker's word as they pass is left for later: her "No." stood alone in the air while the sign for walking was up, and held the request back) */
        if (!o.town.going(A.who)) { if (madeAt >= 0) { deed('waits'); goAndSee(); to('made'); } else { deed('wave'); to('waves'); } } break;
      case 'waves': if (!waved && S > A.wave.his) { waved = true; const k = where(); if (k && still > .1) W.__vlZipNotices?.notice('waveBack', k.clone().setY(k.y + 1)); }
        if (S > A.wave.secs) { deed('waits'); beckonAt = t; to('waits'); } else if (S > 1.2 && far() < A.near && still > .15) { deed('waits'); beckonAt = t; to('waits'); } break;
      case 'waits': case 'comes': {
        if (t > A.last) { finish(); break; } if (stage === 'comes' && o.town.going(A.who)) { if (still < .1 && far() > A.near + 1.5 && S > .4) { deed('waits'); to('waits'); } break; } if (stage === 'comes') { deed('waits'); to('waits'); break; }
        if (far() < A.near && !text && !o.town.talking) { askedAt = t; o.town.ask(A.want, A.asks.secs); to('asks'); break; }
        if (t > A.comes && still > A.still && far() >= A.near && !text && S > .5) { if (comeToHim(S)) to('comes'); else at = t - .2; } break; }
      case 'asks': if (!framed && still > .12 && looked > .5) { framed = true; frame('you'); } if (text) { deed('looksAtYou'); to('line'); break; } if (S > A.asks.zip && still > .3) { if (!shot && looked > 1) frame('you'); W.__vlZipNotices?.notice('nothing', where()); turned = true; deed('looksAtYou'); to('looks'); } else if (S > A.asks.secs) { deed('waits'); to('line'); } break;
      case 'looks': if (text || S > (document.documentElement.dataset.input === 'touch' ? A.lens.touchLooks : A.asks.looks) || still === 0) to('line'); break;
      case 'line': {
        if (l?.isOpen) { opened = true; shutFor = 0; } else shutFor += dt;
        if (!opened && still > A.asks.open && !keys.size && !W.__vlWheel?.busy) { p?.openLine(); }
        if (text) { emptyFor = 0; if (!quick) { quick = true; W.__vlGuide?.quiet('Kid'); } } else { emptyFor += dt; if (l?.isOpen && emptyFor > (glances + 1) * A.glance) { glances++; W.__vlZipNotices?.notice('yours', o.camera.getWorldPosition(new T.Vector3())); } }
        if (shows < A.shows.length && emptyFor > A.shows[shows]) { shows++; o.town.lead(A.who, D.shows, D.waits); }
        break; }
      case 'made': if (thing) { if (p?.makingShot || !shot) mid.copy(thing()); else mid.lerp(thing(), 1 - Math.exp(-dt * 2)); } if (judges && !p?.makingShot && S > .1) { judges = false; if (still > .3 && looked > 1 && (dest && o.town.going(A.who) || far() < A.see.far + 2) /* (STUCK-1) */) frame('judge'); } if (shot === 'judge' && judgeAt < 0 && !p?.makingShot && t - madeAt > A.judge.wait) shot = null;
        if (o.town.answeredAt >= madeAt && judgeAt < 0) { judgeAt = t; if (still > .6 && looked > 1.5 && far() < A.see.far + 2 /* (STUCK-1: never round somebody still far on their way) */ && o.town.answeredBy === A.who && (!inPicture(where(), .7) || hidden(where()) || !inPicture(thing?.() ?? null, big.hi * .8, .96) /* (it flies: near the edge is no reason to go round them again while they speak) */)) frame('judge'); }
        if (judgeAt >= 0 ? t - judgeAt > A.judge.secs : t - madeAt > A.judge.wait + A.silent) { shot = null; to('judged'); } break;
      case 'judged': if (o.town.open !== A.want && !o.town.acting(A.who) || M?.floor || M?.hush) finish(); break;
    }
    airAsks.letters = p?.his?.said || madeAt >= 0 || t > A.last ? 1 : 0; tickBehind(dt, t, text, !!l?.isOpen, p, M);
    if (shot === 'you' && !turned) { const k = where(); if (k) turnTo(k, .5, dt); } if (turned && shot === 'you') turnTo(lens.pos, A.turn.within, dt);
    if (shot === 'you' && (stage === 'made' || stage === 'over')) shot = null;
    if (shot && (still === 0 || looked === 0)) { shot = null; }   // (a step or a drag: the view is his at once, and is not asked for again)
    lensOn = !!shot && !p?.makingShot && !p?.riding && aim(dt); light(dt); if (lensOn !== held) { held = lensOn; o.town.drawn(A.who, lensOn); }   // (task FW1)
    const deg = lensOn ? plan!.deg : null; if (deg !== field) { field = deg; o.setLens(deg); }
  }
  /** nobody else's stroll goes through these pictures (called when run/early.ts, which has the same cue, has had its turn: it took it away again every frame) */
  function keepClear() { const L = o.life(), on = stage !== 'judged' && stage !== 'over', k = on ? where() : null; if (L && k) { cleared ??= { at: new T.Vector3(), r: A.clear }; cleared.at.lerpVectors(o.zip(), k, .5); L.clear = cleared; } else if (cleared) { if (L && L.clear === cleared) L.clear = null; cleared = null; } }

  const page: FirstAskPage & Record<string, unknown> = {
    get on() { return true; }, get stage() { return stage; }, get beckoned() { return now > beckonAt + A.wave.sign - (A.wave.secs > 2 ? .5 : 0) || stage === 'over' || madeAt >= 0; }, get first() { return madeAt < 0 && !(o.play()?.his?.said); },
    get walks() { return stage === 'over' /* (REST-2) */ || !o.town.talking && (stage === 'waits' || stage === 'comes'); },
    get waits() { return (stage === 'line') && !o.line()?.text.trim(); }, get shut() { return stage === 'line' && opened && shutFor > .8; },
    get answered() { return stage === 'judged' || stage === 'over' && madeAt >= 0; }, get judging() { return madeAt >= 0 && (judgeAt < 0 ? now - madeAt < A.judge.wait + A.silent : now - judgeAt < A.judge.secs + A.judge.after); },
    get over() { return stage === 'over'; }, /** somebody of the scene is being heard: whose line it is has to be plain (hud-world.ts) */ get tells() { return stage !== 'over' || judgeAt >= 0 && now - judgeAt < 7; }, get lens() { return lensOn; }, get log() { return log; }, get asked() { return askedAt; }, /** where they stand, while they have the floor (the player's own line keeps off them) */ get kid() { return stage === 'over' ? null : where(); }, get far() { return +far().toFixed(2); }, /** (probes) */ get plan() { return plan && { ...plan, shot }; }, data: A,
  };
  W.__vlFirstAsk = page; o.town.answerWhen = () => stage === 'over' || stage === 'judged' || (!o.play()?.makingShot && !o.town.going(A.who)) || now - madeAt > A.judge.wait;
  here = o.town.stage(A.who, A.at, [o.zip().x, o.zip().z], D.beside);   // (not made yet: as soon as they are)
  return {
    tick, keepClear, page, get lens(): Shot | null { return lensOn ? lens : null; },
    /** the town begins nothing of its own: until the first word has been answered, or the time for it has gone */
    get holds() { return stage !== 'over' && stage !== 'judged' && now < A.last || (madeAt >= 0 && judgeAt >= 0 && now - judgeAt < A.judge.secs + 4) || now < A.last && !!o.line()?.isOpen /* (WORDS-7) nobody else begins while he is about to say something */; },
    /** what he made first, to be seen with whoever judges it */
    made(p: () => T.Vector3, b: () => T.Object3D | null) { if (!thing) { thing = p; body2 = b; } },
    end() { if (held) { held = false; o.town.drawn(A.who, false); } for (const [n, h] of LISTENS) window.removeEventListener(n, h as EventListener, true); shot = null; lensOn = false; lit = Math.min(lit, 1e-4); light(1); if (field) o.setLens(null); field = null; { const L = o.life(); if (cleared && L?.clear === cleared) L.clear = null; } airAsks.letters = 1; airAsks.gust.set(0, 0, 0); if (blows) W.__vlZipV3?.wind?.(null); if (stage !== 'over') to('over'); },
  };
}
export type FirstAsk = ReturnType<typeof buildFirstAsk>;
