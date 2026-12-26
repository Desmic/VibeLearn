import * as T from 'three';
import { handMark, type HandPicture } from './kit/hand-marks';
import { inputMode } from './kit/input-mode';
import { recogniserClass, sayGround } from './kit/say-line';
import { zipChest } from './zip-chest'; import { ZIP_FORM } from './zip-rig'; import { keepWhole } from './kit/keep-whole';   // (task ZP1, G-WORDS-1, G-WORDS-4)
import { asksHere } from './run/first-ask';   // (task FW1)
import { BREATH, HAND_SIGNS, LEAP_SPOTS as LS, SIGN_DONE as D, SIGN_SIZE, SIGN_TIMES as TM, WAITING, WALK_BY_ARROWS, type HandKind, type SignId } from './worlds/first-words-hand-signs';

// (task HN1, the whole file) The world shows a newcomer what a hand can do: one small mark of light at a time (kit/hand-marks.ts), at the first moment it is
// of use, by the thing it is for, in the shape of the hand that is being used. It waits a little first, so that whoever finds it alone never sees it, and
// it is gone for good once the thing has been done. No words. And after Mira's last line Zip himself shows that he waits for the player's word.
//   const signs = buildHandSigns({ scene, camera, canvas, zip, where, keysDown, talked });   each frame: signs.tick(dt)
// It is made and ticked by src/hands.ts.

interface Mira { last?: string; hush?: boolean; floor?: boolean; reads?: boolean; box?: { x0: number; y0: number; x1: number; y1: number } | null }
interface Leap { up: boolean; onTop: boolean; state: string; pose: { x: number; y: number; z: number } }
interface Win { __vlMira?: Mira; __vlLeap?: Leap; __vlFirstAsk?: { on: boolean; beckoned: boolean; walks: boolean; first: boolean; waits: boolean; shut: boolean; answered: boolean; over: boolean; lens: boolean } | null;   // (task FW1) run/first-ask.ts
  __vlDream?: { /** (task FW1) */ handOpens?: number; canSay: boolean; log: unknown[]; line: { isOpen: boolean; text: string; mic: { x: number; y: number; r: number }; keys?: { x: number; y: number; r: number }; listening: boolean } };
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
    if (d) { if (said >= 0 && d.log.length > said) { if (!W.__vlFirstAsk?.on /* (task FW1) sending is not opening: the line he was given, he did not open */) finish('say'); finish('send'); } if (W.__vlFirstAsk?.on && (d.handOpens ?? 0) > 0) finish('say');   // (task FW1)
      said = d.log.length; } if (o.talked()) finish('talk');
  }

  // ── where each mark stands ──
  const at = new T.Vector3(), v = new T.Vector3(), r = new T.Vector3(), spot = new T.Vector3(), px = () => T.MathUtils.clamp((o.canvas.clientHeight || innerHeight) * SIGN_SIZE.share, SIGN_SIZE.least, SIGN_SIZE.most);
  /** m a pixel of the screen is, as deep in the picture as `p` */
  const metre = (cam: T.Camera, p: T.Vector3) => { const z = -v.copy(p).applyMatrix4(cam.matrixWorldInverse).z; return 2 * Math.max(.1, z) * Math.tan(T.MathUtils.degToRad((cam as T.PerspectiveCamera).getEffectiveFOV()) / 2) / (o.canvas.clientHeight || innerHeight); };
  const chest = () => at.copy(o.zip()).setY(o.zip().y + zipChest()), middle = () => at.copy(o.zip()).setY(o.zip().y + .85) /* (task ZP1, G-WORDS-1: a finger's mark is on the light he wears; what stands beside him keeps the height it was set at by eye) */;
  const toWorld = (cam: T.Camera, x: number, y: number) => { const c = chest(), z = v.copy(c).project(cam).z; return at.set(x / (o.canvas.clientWidth || innerWidth) * 2 - 1, 1 - y / (o.canvas.clientHeight || innerHeight) * 2, z).unproject(cam); };
  const onScreen = (cam: T.Camera, p: T.Vector3) => { const q = v.copy(p).project(cam); return { x: (q.x * .5 + .5) * innerWidth, y: (.5 - q.y * .5) * innerHeight, ok: q.z < 1 && Math.abs(q.x) < .96 && Math.abs(q.y) < .94 }; };
  /** beside him, on the side with more room in the picture and no writing */
  let far = 0, lift = 0, checkIn = 0, talkLeft = false /* (task SB3, WORDS-1) */;   // (task SB3) set by pickSide
  const beside = (cam: T.Camera, wide: number, up: number) => { const c = middle() /* (task ZP1, G-WORDS-1) */, s = metre(cam, c), k = px(); r.setFromMatrixColumn(cam.matrixWorld, 0); return at.addScaledVector(r, side * (k * (wide + far) * s + .45)).setY(at.y + up + lift) /* (task SB3: far, lift) */; };
  /** (task SB3: the arrows lay over "dragon", the mouse over the snails) the place beside him, on either side, higher or further out, that covers the least of what is said, sayable, made or standing there; then the side with more room */
  let cover = 0, coverNow = 0, costNow = 0;   // (task ZP1, G-WORDS-2) how much of the sign lies on something, where it stands now, and that place's cost
  const pickSide = (cam: T.Camera, stay = false /* (task ZP1, G-WORDS-2) it is up: it moves only for a clearly better place */) => { const k = px(), had: [number, number, number] = [side, far, lift]; costNow = coverNow = 0; const id = now ?? last, keys = id === 'move', wide = keys ? 2 : id === 'say' ? 1.6 : 2.3, up = keys ? -.35 : id === 'say' ? 0 : -.2 /* (task ZP1, G-WORDS-2: judged where each is drawn) */, hw = k * (keys ? 1.5 : 1.15), hh = k * (keys ? 1.05 : .75), W0 = o.canvas.clientWidth || innerWidth, H0 = o.canvas.clientHeight || innerHeight, G = [...(sayGround.rects?.() ?? []), ...(sayGround.made?.() ?? []), sayGround.box, W.__vlMira?.box]; let best = 1e9, pick: [number, number, number] = [1, 0, 0];
    for (const s of [1, -1]) for (const f of id === 'say' && W.__vlFirstAsk?.on ? [0, .7] /* (task FW1, P8: by him, where his line opens, not on a planter far off) */ : [0, 1.4, 2.8]) for (const l of [0, .45, .9, -.4]) { side = s; far = f; lift = l; v.copy(beside(cam, wide, up)).project(cam); const x = (v.x * .5 + .5) * W0, y = (.5 - v.y * .5) * H0;
      let c = f * .06 + Math.abs(l) * .12 + (s > 0 ? x : W0 - x) / W0 * .25; if (x - hw < 8 || x + hw > W0 - 8 || y - hh < 8 || y + hh > H0 - 8) c += 3;
      cover = 0; for (const g of G) if (g) cover += Math.max(0, Math.min(x + hw, g.x1) - Math.max(x - hw, g.x0) + 6) * Math.max(0, Math.min(y + hh, g.y1) - Math.max(y - hh, g.y0) + 6) / (4 * hw * hh); c += cover; if (s === had[0] && f === had[1] && l === had[2]) { costNow = c; coverNow = cover; } if (c < best) { best = c; pick = [s, f, l]; } }
    [side, far, lift] = stay && (coverNow < .1 || best > costNow - .2) ? had : pick; };   // (task ZP1, G-WORDS-2)
  /** (task SB3: a close shot cut the keys off at the lower edge) `at`, kept whole in the picture however the lens has moved since its side was picked */
  const whole = (cam: T.Camera, hw: number, hh: number) => keepWhole(cam, at, hw, hh, o.canvas.clientWidth || innerWidth, o.canvas.clientHeight || innerHeight);   // (task SB3) (task ZP1, G-WORDS-4: kit/keep-whole.ts)
  /** the nearest place a leap pays, or null */
  function leapSpot() {
    const z = o.zip(); let best = 1e9; const S = LS.stone, ds = Math.hypot(z.x - S.at[0], z.z - S.at[2]); if (ds < S.near) { best = 0; spot.set(S.at[0], S.at[1] + S.over, S.at[2]); }
    for (const e of LS.rails) { const x = T.MathUtils.clamp(z.x, e.x[0], e.x[1]), zz = T.MathUtils.clamp(z.z, e.z[0], e.z[1]), d = Math.hypot(z.x - x, z.z - zz); if (d < LS.near && d < best) { best = d; spot.set(x, z.y + LS.over, zz); } } return best < 1e9 ? spot : null;
  }
  const fanNear = (cam: T.Camera) => { const p = W.__vlPlay; let best: T.Vector3 | null = null, bd = 1e9; for (const k of p?.fan ?? []) { const q = p!.fanAt?.(k); if (!q) continue; const s = onScreen(cam, q); if (!s.ok) continue; const d = Math.hypot(s.x - innerWidth * .5, s.y - innerHeight * .5) + (k.startsWith('g:') ? 0 : 200); if (d < bd) { bd = d; best = q; } } return best; };
  const lens = o.camera;
  mark.place = cam => { if (cam !== o.camera) return null; const k = px(), id = now ?? last; if (!id) return null; const t = hand() === 'touch', s = (p: T.Vector3) => metre(cam, p);
    if (id === 'jump') { at.copy(spot); return { at: whole(cam, k * 1.3, k * .9) /* (task ZP1, G-WORDS-4) */, px: k }; } if (id === 'glide') { const c = chest(); c.setY(o.zip().y + ZIP_FORM.headTop + .22 + k * .9 * s(c)); return { at: whole(cam, k * 1.3, k * .9) /* (task ZP1, G-WORDS-1, G-WORDS-4: over his head as it is) */, px: k }; }
    if (id === 'move') { beside(cam, 2, -.35); return { at: whole(cam, k * 1.5, k * 1.15) /* (task SB3) */, px: k * .86 }; } if (id === 'look') { beside(cam, 2.3, -.2); return { at: whole(cam, k * 1.3, k * .9) /* (task SB3) */, px: k }; }
    if (id === 'take') { const q = fanNear(cam); if (!q) return null; { const R = W.__vlFirstAsk?.first && sayGround.under?.row; if (R) return { at: toWorld(cam, R.x0 > k * 1.5 ? R.x0 - k * .75 : R.x1 + k * .75, R.y - k * .1), px: k * .8 }; } /* (task FW1: at the start of the row that hangs under his line, by the first word, over none of it) */ at.copy(q); r.setFromMatrixColumn(cam.matrixWorld, 1); const low = Math.min(k * 1.05, innerHeight - k * .8 - onScreen(cam, q).y) /* (task SB3: it was cut by the lower edge) */; return { at: low > k * .6 ? at.addScaledVector(r, -low * s(at)) : at.addScaledVector(r, k * 1.3 * s(at)), px: k * .8 }; }
    if (id === 'say' && !t) { beside(cam, 1.6, 0); return { at: whole(cam, k * 1.2, k * .8), px: k }; }   // (task SB3: a key's name lay on his hips in a close shot; only a finger's place is on him)
    if (id === 'say' || (id === 'send' && t)) return { at: chest() /* (where a tap on him counts, and his face stays free) */, px: k };
    const b = sayGround.box; if (id === 'talk') { const l = W.__vlDream!.line, m = l.mic, e = l.keys?.r ? l.keys : m; if (!m.r) return { at: beside(cam, 1.4, 0), px: k };
      // (task SB3, WORDS-1) it stood on his neck when the line's end lay by him: then it stands at the line's other end, until he is well clear
      const c = v.copy(chest()).project(cam), hx = (c.x * .5 + .5) * innerWidth, x = Math.min(innerWidth - k, e.x + e.r + k * 1.1), left = b ? b.x0 - k * 1.1 : -1, d = Math.abs(x - hx), can = left > k * 1.2 && Math.abs(left - hx) > k * 1.1;
      talkLeft = c.z < 1 && can && d < k * (talkLeft ? 1.6 : 1); const past = !talkLeft && c.z < 1 && x > hx - k && x < hx + k * 1.6 ? Math.min(innerWidth - k, hx + k * 1.6) : x;   // (no room at that end either, in a small window: beyond him)
      return { at: toWorld(cam, talkLeft ? left : past, Math.max(k * 1.2, m.y - k * .45)), px: k * .9 }; }
    if (b && b.y1 + k * 1.75 > innerHeight && b.x1 + k * 3.6 < innerWidth) return { at: toWorld(cam, b.x1 + k * 1.9, (b.y0 + b.y1) / 2), px: k * .9 };   // (task SB3: no room under the line: at its end)
    return b ? { at: toWorld(cam, Math.min(innerWidth - k * 1.6, Math.max(k * 1.6, b.x1 - k)), Math.min(innerHeight - k * .8, b.y1 + k * .95 /* (task SB3: it touched the keyboard's mark) */)), px: k * .9 } : { at: beside(cam, 1.4, 0), px: k }; };
  breath.place = cam => { if (cam !== o.camera) return null; const c = at.copy(o.zip()).setY(o.zip().y + WAITING.ring.up); return { at: c, px: Math.min(px() * 1.15, WAITING.ring.wide / metre(cam, c)) }; };
  let last: SignId | null = null;

  /** (task SB3) a sign has been up and goes: one that has a `most` rests longer, and after its last time stays away */
  const times = new Map<SignId, number>();   // (task SB3)
  function gone(id: SignId) { const m = TM.most[id]; if (!m) return clock + TM.away; const n = (times.get(id) ?? 0) + 1; times.set(id, n); return n >= m ? Infinity : clock + TM.awayLong; }   // (task SB3)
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
      case 'take': return line && !text && (done.has('look') || tiredTill.has('look') || !!W.__vlFirstAsk?.first /* (task FW1) */) && !!fanNear(lens);
      case 'talk': return line && !text && !d.line.listening && done.has('say') && !!recogniserClass();
    }
  }
  const ORDER: SignId[] = ['send', 'glide', 'jump', 'move', 'look', 'say', 'take', 'talk'];

  /** with his back to the player a look alone is not seen: he comes round until he can look over at them */
  function turn(dt: number) { const b = o.body; if (!b) return; const a = Math.atan2(b.position.x - r.x, b.position.z - r.z) /* (his front is -z) */ - b.rotation.y, off = Math.atan2(Math.sin(a), Math.cos(a)), over = Math.abs(off) - WAITING.turn.within; if (over > 0) b.rotation.y += Math.sign(off) * Math.min(over, dt * Math.min(WAITING.turn.rate, .25 + over * 3)); }
  /** her last line stands and nothing answers it: his chest breathes, and he looks to whoever is behind the picture */
  function wait(dt: number, w: string) {
    const quiet = (W.__vlMira?.last === 'whole' || !!W.__vlFirstAsk?.waits /* (task FW1) */) && W.__vlRun?.phase === 'play' && (w === 'walk' || w === 'line') && !W.__vlDream?.line.text.trim() && !W.__vlPlay?.riding && !W.__vlLeap?.up; waits = quiet ? waits + dt : 0;
    breath.tick(dt, quiet && waits > WAITING.breath && !W.__vlFirstAsk?.waits /* (task FW1, AS1226-19: while his line and the words to take are offered, nothing on him asks to be pressed as well) */ && !(mark.shown > .05 && (last === 'say')));
    if (!quiet || waits < WAITING.look) { if (letGo) { W.__vlZipLook?.(null); letGo(); letGo = null; } lookT = 0; return; }
    lookT += dt; const u = lookT % (WAITING.looks + WAITING.between); if (u < WAITING.looks) { letGo ??= W.__vlZipNotices?.hold('waits') ?? (() => {}); W.__vlZipLook?.(r.setFromMatrixPosition(lens.matrixWorld).clone()); turn(dt); } else if (letGo) { W.__vlZipLook?.(null); letGo(); letGo = null; }
  }

  /** (task FW1) the first minute: each sign has its reason in the picture first. `move`: they have looked back and waved; to open the line: it is shut though they have asked, or the first thing has been answered; the rest once something has been said */
  function early(id: SignId): boolean { const A = W.__vlFirstAsk; if (W.__vlRun?.phase === 'off' && asksHere()) return false; /* (shown for a blink before the play began, it was used up) */ if (!A?.on) return true; switch (id) { case 'move': return A.beckoned && A.walks && !W.__vlMira?.floor && !W.__vlMira?.hush; case 'say': return A.shut || A.answered || A.over /* (STUCK-1: with nothing made while the scene ran, it never came again) */; case 'send': case 'take': return true; case 'look': return lookAsked || (A.over && clock - overAt > TM.lookLater); default: return A.answered || A.over; } }   // (task FW1)
  let lookAsked = false, overAt = 1e9;   // (task FW1)
  const api = {
    /** (task FW1) there is something to look round for: the sign for it may come */ lookNow() { lookAsked = true; tiredTill.delete('look'); },
    /** the view was turned by a key or a pad (radians) */
    turned(rad: number) { turned += Math.abs(rad); },
    tick(dt: number) {
      if (off || !W.__vlPlay || !W.__vlDream) return; clock += dt; const w = o.where(), free = (w === 'walk' || w === 'line') && !W.__vlPlay.makingShot && !W.__vlMira?.reads && !W.__vlPlay.riding && !(W.__vlPlay.inward?.active && (!W.__vlPlay.inward.solved || W.__vlPlay.phase === 'words' /* (task SB3, from ST3: the bridge and the seal have their own signs too, until the seal is open) */)) /* (the pool has its own single mark: supervisor, 25 Dec) */ && !W.__vlShell?.shut /* (there his chest has its own sign, city/pieces-place.ts) */; learn(w); wait(dt, w); if (W.__vlFirstAsk?.over && overAt > clock) overAt = clock;   // (task FW1)
      const h = hand(); let next: SignId | null = null;
      for (const id of ORDER) { const p = HAND_SIGNS[id][h], ok = free && !!p && (!done.has(id) || id === 'say' && waits > WAITING.sign && !W.__vlFirstAsk?.waits /* (task FW1) */) && early(id) /* (task FW1) */ && wants(id, w); if (!ok) { since.delete(id); continue; } const s = (since.get(id) ?? 0) + dt; since.set(id, s); if (!next && s > (W.__vlFirstAsk?.first && id in TM.first ? TM.first[id]! : TM.after[id]) /* (task FW1) */ && clock > (tiredTill.get(id) ?? 0)) next = id; }
      if (now && next !== now) { if (TM.most[now] && !done.has(now) && shownFor > .3) tiredTill.set(now, gone(now)); /* (task SB3, R6: one cut short is a showing too) */ now = null; rest = TM.rest; } rest -= dt;
      if (!now && next && (rest <= 0 || next === 'send' || next === 'glide') && mark.shown < .02) { now = last = next; shownFor = 0; pickSide(lens); mark.again(); }
      if (now) { shownFor += dt; const p: HandPicture = now === 'move' && h === 'keys' && w === 'line' ? WALK_BY_ARROWS : HAND_SIGNS[now][h]!; mark.show(p.kind === 'keys' ? { ...p, down: o.walks } : p); if (shownFor > TM.stay) { tiredTill.set(now, gone(now)) /* (task SB3) */; now = null; } }
      if ((now === 'move' || now === 'look' || now === 'say' && h !== 'touch') && (checkIn -= dt) <= 0) { checkIn = .5; const was = side + '|' + far + '|' + lift; pickSide(lens, true); if (was !== side + '|' + far + '|' + lift) mark.again(); /* (task SB3, R5) */ }   // (task SB3: his line came to stand on them when the lens changed) (task ZP1, G-WORDS-2: and anyone's line that begins after the sign: the sign steps aside)
      mark.tick(dt, !!now);
    },
    /** (probes) */
    get state() { return { now, place: [side, far, lift], cover: +coverNow.toFixed(2) /* (task ZP1) */, shown: +mark.shown.toFixed(2), done: [...done], waits: +waits.toFixed(1), breath: +breath.shown.toFixed(2), hand: hand(), walked: +walked.toFixed(2), dragged: Math.round(dragged) }; }, done, finish,
  };
  (window as unknown as { __vlSigns?: unknown }).__vlSigns = api; return api;
}
