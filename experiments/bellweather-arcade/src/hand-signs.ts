import * as T from 'three';
import { handMark, type HandPicture } from './kit/hand-marks';
import { inputMode } from './kit/input-mode';
import { recogniserClass, sayGround } from './kit/say-line';
import { BREATH, HAND_SIGNS, LEAP_SPOTS as LS, SIGN_DONE as D, SIGN_SIZE, SIGN_TIMES as TM, WAITING, WALK_BY_ARROWS, type HandKind, type SignId } from './worlds/first-words-hand-signs';

// (task HN1, the whole file) The world shows a newcomer what a hand can do: one small mark of light at a time (kit/hand-marks.ts), at the first moment it is
// of use, by the thing it is for, in the shape of the hand that is being used. It waits a little first, so that whoever finds it alone never sees it, and
// it is gone for good once the thing has been done. No words. And after Mira's last line Zip himself shows that he waits for the player's word.
//   const signs = buildHandSigns({ scene, camera, canvas, zip, where, keysDown, talked });   each frame: signs.tick(dt)
// It is made and ticked by src/hands.ts.

interface Mira { last?: string; hush?: boolean; floor?: boolean; reads?: boolean; box?: { x0: number; y0: number; x1: number; y1: number } | null }
interface Leap { up: boolean; onTop: boolean; state: string; pose: { x: number; y: number; z: number } }
interface Win { __vlMira?: Mira; __vlLeap?: Leap; __vlDream?: { canSay: boolean; log: unknown[]; line: { isOpen: boolean; text: string; mic: { x: number; y: number; r: number }; keys?: { x: number; y: number; r: number }; listening: boolean } };
  __vlPlay?: { phase: string; riding: boolean; makingShot?: boolean; inward?: { active: boolean; solved: boolean }; fan: string[]; fanAt?(k: string): T.Vector3 | null }; __vlRun?: { phase: string }; __vlShell?: { shut: boolean }; __vlZipLook?: (w: T.Vector3 | null) => void; __vlZipNotices?: { hold(w: string): () => void } }

export interface HandSignsOpts {
  scene: T.Scene; /** the player's own lens: another picture of the world (a portal's) shows no mark */ camera: T.Camera; /** Zip as he stands in the world: he turns to the player when he waits */ body?: T.Object3D; canvas: HTMLElement; zip: () => T.Vector3; /** 'walk', 'line', ... (src/hands.ts) */ where: () => string;
  /** the walking keys held now: up, left, down, right */ walks: () => boolean[]; /** something was heard while a button or a key was held */ talked: () => boolean;
}

export function buildHandSigns(o: HandSignsOpts) {
  const W = window as unknown as Win, off = new URLSearchParams(location.search).get('signs') === '0', mark = handMark(), breath = handMark(); o.scene.add(mark.root, breath.root); breath.show(BREATH); breath.root.renderOrder = 38; breath.most = .85;
  const done = new Set<SignId>(), since = new Map<SignId, number>(), tiredTill = new Map<SignId, number>(); let now: SignId | null = null, shownFor = 0, rest = 0, clock = 0, side = 1, waits = 0, lookT = 0, letGo: (() => void) | null = null;
  const hand = (): HandKind => inputMode.pad ? 'pad' : inputMode.touch ? 'touch' : 'keys', finish = (id: SignId) => { done.add(id); };

  // ── what the player has done already, whoever showed it ──
  const was = new T.Vector3(1e9, 0, 0); let walked = 0, dragged = 0, turned = 0, said = -1, drag: { id: number; x: number; y: number } | null = null, tapText: string | null = null;
  window.addEventListener('pointerdown', e => { drag = e.target === o.canvas ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; tapText = W.__vlDream?.line.isOpen ? W.__vlDream.line.text : null; }, { capture: true, passive: true });
  window.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; if (o.where() === 'walk' || o.where() === 'line') dragged += Math.abs(e.clientX - drag.x); drag.x = e.clientX; drag.y = e.clientY; }, { capture: true, passive: true });
  window.addEventListener('pointerup', () => { drag = null; const t0 = tapText; tapText = null; if (t0 !== null) setTimeout(() => { const l = W.__vlDream?.line; if (l?.isOpen && !l.listening && l.text.trim().length > t0.trim().length) finish('take'); }, 60); }, { capture: true, passive: true });
  function learn(w: string) {
    const z = o.zip(), L = W.__vlLeap, d = W.__vlDream, own = w === 'walk' || w === 'line', step = Math.hypot(z.x - was.x, z.z - was.z); was.copy(z);
    if (own && step < .3 && !L?.up && !W.__vlPlay?.riding) walked += step; if (walked > D.walk) finish('move'); if (dragged > D.drag || turned > D.turn) finish('look');
    if (L?.up && own) { finish('jump'); if (L.state === 'glide') finish('glide'); }
    if (d) { if (said >= 0 && d.log.length > said) { finish('say'); finish('send'); } said = d.log.length; } if (o.talked()) finish('talk');
  }

  // ── where each mark stands ──
  const at = new T.Vector3(), v = new T.Vector3(), r = new T.Vector3(), spot = new T.Vector3(), px = () => T.MathUtils.clamp((o.canvas.clientHeight || innerHeight) * SIGN_SIZE.share, SIGN_SIZE.least, SIGN_SIZE.most);
  /** m a pixel of the screen is, as deep in the picture as `p` */
  const metre = (cam: T.Camera, p: T.Vector3) => { const z = -v.copy(p).applyMatrix4(cam.matrixWorldInverse).z; return 2 * Math.max(.1, z) * Math.tan(T.MathUtils.degToRad((cam as T.PerspectiveCamera).getEffectiveFOV()) / 2) / (o.canvas.clientHeight || innerHeight); };
  const chest = () => at.copy(o.zip()).setY(o.zip().y + .85);
  const toWorld = (cam: T.Camera, x: number, y: number) => { const c = chest(), z = v.copy(c).project(cam).z; return at.set(x / (o.canvas.clientWidth || innerWidth) * 2 - 1, 1 - y / (o.canvas.clientHeight || innerHeight) * 2, z).unproject(cam); };
  const onScreen = (cam: T.Camera, p: T.Vector3) => { const q = v.copy(p).project(cam); return { x: (q.x * .5 + .5) * innerWidth, y: (.5 - q.y * .5) * innerHeight, ok: q.z < 1 && Math.abs(q.x) < .96 && Math.abs(q.y) < .94 }; };
  /** beside him, on the side with more room in the picture and no writing */
  const beside = (cam: T.Camera, wide: number, up: number) => { const c = chest(), s = metre(cam, c), k = px(); r.setFromMatrixColumn(cam.matrixWorld, 0); return at.addScaledVector(r, side * (k * wide * s + .45)).setY(at.y + up); };
  const pickSide = (cam: T.Camera) => { const c = onScreen(cam, chest()), free = (d: number) => { const x = c.x + d * innerWidth * .16, hit = [sayGround.box, W.__vlMira?.box].some(b => b && x > b.x0 - 40 && x < b.x1 + 40 && c.y > b.y0 - 60 && c.y < b.y1 + 60); return (hit ? -1 : 0) + (d > 0 ? 1 - c.x / innerWidth : c.x / innerWidth); }; side = free(1) >= free(-1) ? 1 : -1; };
  /** the nearest place a leap pays, or null */
  function leapSpot() {
    const z = o.zip(); let best = 1e9; const S = LS.stone, ds = Math.hypot(z.x - S.at[0], z.z - S.at[2]); if (ds < S.near) { best = 0; spot.set(S.at[0], S.at[1] + S.over, S.at[2]); }
    for (const e of LS.rails) { const x = T.MathUtils.clamp(z.x, e.x[0], e.x[1]), zz = T.MathUtils.clamp(z.z, e.z[0], e.z[1]), d = Math.hypot(z.x - x, z.z - zz); if (d < LS.near && d < best) { best = d; spot.set(x, z.y + LS.over, zz); } } return best < 1e9 ? spot : null;
  }
  const fanNear = (cam: T.Camera) => { const p = W.__vlPlay; let best: T.Vector3 | null = null, bd = 1e9; for (const k of p?.fan ?? []) { const q = p!.fanAt?.(k); if (!q) continue; const s = onScreen(cam, q); if (!s.ok) continue; const d = Math.hypot(s.x - innerWidth * .5, s.y - innerHeight * .5) + (k.startsWith('g:') ? 0 : 200); if (d < bd) { bd = d; best = q; } } return best; };
  const lens = o.camera;
  mark.place = cam => { if (cam !== o.camera) return null; const k = px(), id = now ?? last; if (!id) return null; const t = hand() === 'touch', s = (p: T.Vector3) => metre(cam, p);
    if (id === 'jump') return { at: at.copy(spot), px: k }; if (id === 'glide') { const c = chest(); return { at: c.setY(c.y + .95 + k * .9 * s(c)), px: k }; }
    if (id === 'move') return { at: beside(cam, 2, -.35), px: k * .86 }; if (id === 'look') return { at: beside(cam, 2.3, -.2), px: k };
    if (id === 'take') { const q = fanNear(cam); if (!q) return null; at.copy(q); r.setFromMatrixColumn(cam.matrixWorld, 1); return { at: at.addScaledVector(r, -k * 1.05 * s(at)), px: k * .8 }; }
    if (id === 'say' || (id === 'send' && t)) return { at: chest() /* (where a tap on him counts, and his face stays free) */, px: k };
    const b = sayGround.box; if (id === 'talk') { const l = W.__vlDream!.line, m = l.mic, e = l.keys?.r ? l.keys : m; return m.r ? { at: toWorld(cam, Math.min(innerWidth - k, e.x + e.r + k * 1.1), Math.max(k * 1.2, m.y - k * .45)), px: k * .9 } : { at: beside(cam, 1.4, 0), px: k }; }
    return b ? { at: toWorld(cam, Math.min(innerWidth - k * 1.6, Math.max(k * 1.6, b.x1 - k)), Math.min(innerHeight - k * .8, b.y1 + k * .75)), px: k * .9 } : { at: beside(cam, 1.4, 0), px: k }; };
  breath.place = cam => { if (cam !== o.camera) return null; const c = at.copy(o.zip()).setY(o.zip().y + WAITING.ring.up); return { at: c, px: Math.min(px() * 1.15, WAITING.ring.wide / metre(cam, c)) }; };
  let last: SignId | null = null;

  /** is this the moment for it? */
  function wants(id: SignId, w: string): boolean {
    const L = W.__vlLeap, d = W.__vlDream!, P = W.__vlPlay!, M = W.__vlMira, line = w === 'line', text = line ? d.line.text.trim() : '', her = !!M?.hush || !!M?.floor;
    switch (id) {
      case 'send': return line && text.length > 1 && !d.line.listening;
      case 'glide': return w === 'walk' && !!L?.onTop && !L.up && o.zip().y > .5;
      case 'jump': return w === 'walk' && !!L && !L.up && !L.onTop && !W.__vlShell?.shut && !!leapSpot();
      case 'move': return !text && !P.riding && !L?.up;
      case 'look': return (done.has('move') || walked === 0 && hand() === 'touch' && clock > 9 || tiredTill.has('move')) && !text && !her;
      case 'say': return w === 'walk' && d.canSay && !her && (M?.last !== 'whole' || waits > WAITING.sign);
      case 'take': return line && !text && (done.has('look') || tiredTill.has('look')) && !!fanNear(lens);
      case 'talk': return line && !text && !d.line.listening && done.has('say') && !!recogniserClass();
    }
  }
  const ORDER: SignId[] = ['send', 'glide', 'jump', 'move', 'look', 'say', 'take', 'talk'];

  /** with his back to the player a look alone is not seen: he comes round until he can look over at them */
  function turn(dt: number) { const b = o.body; if (!b) return; const a = Math.atan2(b.position.x - r.x, b.position.z - r.z) /* (his front is -z) */ - b.rotation.y, off = Math.atan2(Math.sin(a), Math.cos(a)), over = Math.abs(off) - WAITING.turn.within; if (over > 0) b.rotation.y += Math.sign(off) * Math.min(over, dt * Math.min(WAITING.turn.rate, .25 + over * 3)); }
  /** her last line stands and nothing answers it: his chest breathes, and he looks to whoever is behind the picture */
  function wait(dt: number, w: string) {
    const quiet = W.__vlMira?.last === 'whole' && W.__vlRun?.phase === 'play' && (w === 'walk' || w === 'line') && !W.__vlDream?.line.text.trim() && !W.__vlPlay?.riding && !W.__vlLeap?.up; waits = quiet ? waits + dt : 0;
    breath.tick(dt, quiet && waits > WAITING.breath && !(mark.shown > .05 && (last === 'say')));
    if (!quiet || waits < WAITING.look) { if (letGo) { W.__vlZipLook?.(null); letGo(); letGo = null; } lookT = 0; return; }
    lookT += dt; const u = lookT % (WAITING.looks + WAITING.between); if (u < WAITING.looks) { letGo ??= W.__vlZipNotices?.hold('waits') ?? (() => {}); W.__vlZipLook?.(r.setFromMatrixPosition(lens.matrixWorld).clone()); turn(dt); } else if (letGo) { W.__vlZipLook?.(null); letGo(); letGo = null; }
  }

  const api = {
    /** the view was turned by a key or a pad (radians) */
    turned(rad: number) { turned += Math.abs(rad); },
    tick(dt: number) {
      if (off || !W.__vlPlay || !W.__vlDream) return; clock += dt; const w = o.where(), free = (w === 'walk' || w === 'line') && !W.__vlPlay.makingShot && !W.__vlMira?.reads && !W.__vlPlay.riding && !(W.__vlPlay.inward?.active && !W.__vlPlay.inward.solved) /* (the pool has its own single mark: supervisor, 25 Dec) */ && !W.__vlShell?.shut /* (there his chest has its own sign, city/pieces-place.ts) */; learn(w); wait(dt, w);
      const h = hand(); let next: SignId | null = null;
      for (const id of ORDER) { const p = HAND_SIGNS[id][h], ok = free && !!p && (!done.has(id) || id === 'say' && waits > WAITING.sign) && wants(id, w); if (!ok) { since.delete(id); continue; } const s = (since.get(id) ?? 0) + dt; since.set(id, s); if (!next && s > TM.after[id] && clock > (tiredTill.get(id) ?? 0)) next = id; }
      if (now && next !== now) { now = null; rest = TM.rest; } rest -= dt;
      if (!now && next && (rest <= 0 || next === 'send' || next === 'glide') && mark.shown < .02) { now = last = next; shownFor = 0; pickSide(lens); mark.again(); }
      if (now) { shownFor += dt; const p: HandPicture = now === 'move' && h === 'keys' && w === 'line' ? WALK_BY_ARROWS : HAND_SIGNS[now][h]!; mark.show(p.kind === 'keys' ? { ...p, down: o.walks } : p); if (shownFor > TM.stay) { tiredTill.set(now, clock + TM.away); now = null; } }
      mark.tick(dt, !!now);
    },
    /** (probes) */
    get state() { return { now, shown: +mark.shown.toFixed(2), done: [...done], waits: +waits.toFixed(1), breath: +breath.shown.toFixed(2), hand: hand(), walked: +walked.toFixed(2), dragged: Math.round(dragged) }; }, done, finish,
  };
  (window as unknown as { __vlSigns?: unknown }).__vlSigns = api; return api;
}
