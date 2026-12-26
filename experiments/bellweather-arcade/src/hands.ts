import { zipChest } from './zip-chest';   // (task ZP1, G-WORDS-1)
import * as T from 'three';
import { createPad, stepper, roundStick } from './kit/gamepad';
import { holdToTalk } from './kit/hold-to-talk';
import { createPinch } from './kit/pinch';
import { inputMode } from './kit/input-mode';
import type { Joystick } from './kit/joystick';
import { sfx } from './sfx';
import { buildHandSigns } from './hand-signs';   // (task HN1)
import { DREAM_WORDS } from './worlds/first-words-dream-words';   // (task HN1)
import { HAND_PAD as B, HAND_KEYS as K, HAND_FEEL as F, HAND_LIGHT as L } from './worlds/first-words-hands';

// (task HN1) Any hands: a pad, a held key, a held thumb and two fingers, joined to the game beside the keys, the mouse and the thumb
// stick it already had. Nothing here is a second way of doing anything: a button does what a finger or a key does in the same place,
// through the same doors (the say line's `send`, which holds the guard on what may be said; the wheel's own rules; Escape's page).
//   const hands = buildHands();                      as early as the page can: the title is walked with a pad while the city is built
//   stick = hands.join(createJoystick(...));         whichever stick is pushed walks him, and steers every ride that reads the game's `input`
//   hands.game({ look, nearer, ... });               once there is a view to turn
// It reads the pad in a loop of its own: the game's loop does not run on the title or while paused.

export interface HandsGame {
  scene: T.Scene; camera: T.Camera; canvas: HTMLElement; chest: () => T.Vector3; /** (task HN1) his body, as it stands in the world */ body?: T.Object3D;
  /** turn the view: radians to the right, radians up (the player's look speed and up/down direction are the game's to apply) */
  look: (right: number, up: number) => void;
  /** metres nearer (negative: farther) */
  nearer: (m: number) => void;
  /** two fingers: the distance divided by this */
  closer: (ratio: number) => void;
  /** a finger's own look ends (a second finger has come down) */
  endDrag: () => void;
  /** nobody may walk him now (a scene) */
  frozen: () => boolean;
}
/** what the game's own handles offer (window.__vlDream, __vlPlay, __vlGuide) */
interface Line { isOpen: boolean; text: string; listening: boolean; setText(s: string): void; close(sent?: boolean): void }
interface DreamPage { canSay: boolean; line: Line; open(touch?: boolean): boolean; send(text: string): void }
interface PlayPage {
  riding: boolean; fan: string[]; tapFan(key: string): boolean; /** (asked of task IN1) where a word round him stands, null: not shown */ fanAt?(key: string): T.Vector3 | null;
  pieces: { wheel: { isOpen: boolean; row: unknown[]; front: { id: string } | null; turn(d: number): void; removeAt(i: number): void }; pieces: { id: string; kind: string; word: string }[]; hold(): string; pick(id: string): boolean; make(): void; close(): void };
  inward: { open: boolean; ghosts: { word: string; usable: boolean }[]; sayGhost(w: string): boolean; sayTyped(t: string): void; /** (asked of task IN1) */ ghostAt?(w: string): T.Vector3 | null };
}
export type Where = 'load' | 'lost' | 'title' | 'menu' | 'film' | 'scene' | 'wheel' | 'ring' | 'line' | 'walk';
const W = window as unknown as { __vlDream?: DreamPage; __vlPlay?: PlayPage; __vlGuide?: { beaconAt?: unknown; cardOpen?: boolean; point(): void; bark?(who: string, text: string, secs?: number): number }; __vlHands?: unknown };
/** a pad is being used: kept beside 'touch' and 'desktop' (kit/input-mode.ts has it once that file's change is in) */
const usePad = () => (inputMode as { usePad?: () => void }).usePad?.();
const el = (id: string) => document.getElementById(id), MIC = 'bellweather.mic-used';

export function buildHands() {
  const pad = createPad({ feel: { curve: 1 } }), step = stepper(); let g: HandsGame | null = null;
  const dream = () => W.__vlDream ?? null, play = () => W.__vlPlay ?? null, line = () => dream()?.line ?? null;

  function where(): Where {
    if (el('loading')?.dataset.held) return 'lost'; const m = el('menu'); if (m && !m.hidden) return 'menu';
    if (document.querySelector('.title-screen')) return 'title';
    const c = el('app')?.classList; if (c?.contains('vl-film') || c?.contains('vl-lab')) return 'film';
    const p = play(); if (!g || !p || !dream()) return 'load'; if (g.frozen() || c?.contains('cutscene')) return 'scene';
    return p.pieces.wheel.isOpen ? 'wheel' : p.inward.open ? 'ring' : line()!.isOpen ? 'line' : 'walk';
  }
  const playing = (w: Where) => w === 'walk' || w === 'line' || w === 'ring' || w === 'wheel';

  // ── keys the pad sends: the game answers them where it answers a real key ──
  const NAMES: Record<string, string> = { KeyE: 'e', Space: ' ' };
  const key = (type: 'keydown' | 'keyup', code: string, to: EventTarget = window) => to.dispatchEvent(new KeyboardEvent(type, { code, key: NAMES[code] ?? code, bubbles: true, cancelable: true }));
  /** the line's hidden field gives its keys back first, or a sent key would be taken for typing */
  const free = () => { const f = document.activeElement as HTMLElement | null; if (f?.matches('.say-input')) f.blur(); };
  const tapKey = (code: string) => { free(); key('keydown', code); key('keyup', code); };

  // ── menus: the title, the pause card ──
  const card = (w: Where) => w === 'title' ? document.querySelector<HTMLElement>('.title-menu') : el('menu');
  const seen = (x: Element | null | undefined) => !!x && !!(x as HTMLElement).offsetParent;
  /** the row that is on, or null when the walk has just been put on the first one */
  function row(w: Where) {
    const c = card(w), a = document.activeElement as HTMLElement | null; if (!c) return null; if (a && c.contains(a) && seen(a)) return a;
    (w === 'title' ? [c.querySelector<HTMLElement>('.primary'), c.querySelector('button')] : [el('resume'), el('menu-back'), c.querySelector('button')]).find(seen)?.focus({ preventScroll: true }); return null;
  }
  function menuStep(w: Where, dir: string) {
    const a = row(w); if (!a) return;
    if (a.matches('input[type=range]') && (dir === 'Left' || dir === 'Right')) { const r = a as HTMLInputElement; if (r.disabled) return; if (dir === 'Right') r.stepUp(); else r.stepDown(); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); return; }
    key('keydown', 'Arrow' + dir, a);
  }

  // ── the lit word: with his line or his ring open the pad's cross goes from word to word, and A takes the one that is lit ──
  let lit: string | null = null, lastPad = false; const glow = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d')!; x.scale(2, 1); const r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.45, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), color: new T.Color(L.colour), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 })); s.name = 'hand-light'; s.renderOrder = 27; s.visible = false; return s; })();
  const spots = (w: Where): { key: string; word: string; at: T.Vector3 }[] => {
    const p = play(); if (!p) return []; const out: { key: string; word: string; at: T.Vector3 }[] = [];
    if (w === 'line') for (const k of p.fan) { const at = p.fanAt?.(k); if (at) out.push({ key: k, word: k.split(':').pop()!, at }); }
    if (w === 'ring') for (const x of p.inward.ghosts) { const at = x.usable ? p.inward.ghostAt?.(x.word) : null; if (at) out.push({ key: x.word, word: x.word, at }); }
    return out;
  };
  const first = (S: { key: string }[]) => (S.find(s => s.key.startsWith('g:')) ?? S[0])?.key ?? null;   // (his own likeliest next word)
  const v = new T.Vector3(), flat = (at: T.Vector3) => { v.copy(at).project(g!.camera); return { x: v.x * innerWidth, y: v.y * innerHeight, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 }; };
  function light(w: Where, dir: string) {
    const S = spots(w).map(s => ({ ...s, ...flat(s.at) })).filter(s => s.on), from = S.find(s => s.key === lit); if (!from) { lit = first(S); if (lit) sfx.tick(); return; }
    const [dx, dy] = dir === 'Left' ? [-1, 0] : dir === 'Right' ? [1, 0] : dir === 'Up' ? [0, 1] : [0, -1]; let best: string | null = null, bd = 1e9;
    for (const s of S) { if (s === from) continue; const ax = s.x - from.x, ay = s.y - from.y, along = ax * dx + ay * dy, off = Math.abs(ax * dy) + Math.abs(ay * dx); if (along < 6 || off > along * 3) continue; const d = along + off * 1.6; if (d < bd) { bd = d; best = s.key; } }
    if (best) { lit = best; sfx.tick(); }
  }
  function tickLight(w: Where, now: number) {
    if (!lastPad || (w !== 'line' && w !== 'ring')) { lit = null; glow.visible = false; return; }
    const S = spots(w); let s = S.find(x => x.key === lit); if (!s && w === 'line') { lit = first(S); s = S.find(x => x.key === lit); } if (!s) lit = null;   // (at the pool A also touches a speaker: there a word is lit only once the cross asks for it)
    glow.visible = !!s; if (!s) return; if (glow.parent !== g!.scene) g!.scene.add(glow);
    glow.position.copy(s.at); const k = 1 + .06 * Math.sin(now / 260); glow.scale.set(Math.max(L.least, s.word.length * L.perLetter + .35) * k * 1.5, L.high * k, 1); (glow.material as T.SpriteMaterial).opacity = L.alpha;
  }

  // ── talking: a button, a key or a thumb held ──
  let by: 'pad' | 'key' | 'thumb' | null = null, door: 'line' | 'wheel' | 'ring' = 'line', before = '', mine = false;
  const refusals: string[] = []; let heardHeld = false;   // (task HN1)
  const talk = holdToTalk({
    heard: t => { heardHeld = true; try { localStorage.setItem(MIC, '1'); } catch { /* private mode */ } if (door !== 'line') return; const l = line(); if (l?.isOpen) l.setText((before ? before + ' ' : '') + t); else talk.drop(); /* (his line was shut meanwhile: a scene, the wheel) */ },
    said: t => { by = null; const l = line(), p = play(), w = where();
      if (door === 'wheel') { if (w === 'wheel') for (const x of t.toLowerCase().split(/[^\p{L}']+/u).filter(Boolean)) { const q = p!.pieces.pieces.find(c => c.word === x || c.word === x.replace(/s$/, '')); if (q && p!.pieces.pick(q.id)) sfx.tap(); } return; }
      if (door === 'ring') { if (w === 'ring') p!.inward.sayTyped(t); return; }
      if (l) l.listening = false; if (l?.isOpen && playing(w)) dream()!.send(l.text || t); },
    nothing: () => { by = null; const l = line(); if (door !== 'line' || !l) return; l.listening = false; if (mine && l.isOpen && l.text.trim() === before) l.close(false); },
    refused: why => { refusals.push(why); sfx.hmm(); const say = DREAM_WORDS.lines[why === 'none' ? 'mic-none' : 'mic-refused']; if (say) W.__vlGuide?.bark?.('Zip', say, 2.6); /* (task HN1) a hold that cannot listen says so, as a tap on the mark does (dream.ts startMic) */ },
  });
  function startTalk(who: 'pad' | 'key' | 'thumb') {
    if (talk.held || !playing(where())) return false; talk.settle();   // (task HN1, HN1-R1, HN1-R4) the last hold is said and over before anything is worked out for this one: it may send, and shut his line
    const w = where(), d = dream(); if (!playing(w) || !d) return false;
    door = w === 'wheel' ? 'wheel' : w === 'ring' ? 'ring' : 'line'; mine = false;
    if (w === 'walk') { if (!d.canSay || !d.open(true)) return false; mine = true; }   // (carried by a thing he made, his line cannot open: see the notes)
    before = d.line.text.trim(); by = who; if (!talk.press()) return false; if (door === 'line') d.line.listening = true; return true;
  }
  const endTalk = (who: typeof by, lost = false) => { if (by !== who || !who) return; if (lost) talk.drop(); else talk.release(); const l = line(); if (l) l.listening = false; };

  // ── the pad's buttons ──
  let chestHeld: Where | null = null, passing = false;
  const pauseClick = () => el('pause')?.click();
  pad.on.press = b => {
    lastPad = true; usePad(); const w = where(), p = play(), l = line();
    if (w === 'lost') { if (b === B.act) el('loading')?.click(); return; }
    if (w === 'menu' || w === 'title') { if (b === B.act || (b === B.pause && w === 'title')) row(w)?.click(); else if ((b === B.back || b === B.pause) && w === 'menu') key('keydown', 'Escape'); return; }
    if (w === 'load') return;
    if (w === 'film' || (w === 'scene' && b === B.act)) { if (b === B.act || b === B.pause) { passing = true; key('keydown', 'Enter'); } return; }   // (held as long as the button is: a scene passed by holding a key is passed by holding the button)
    if (b === B.pause) { if (w === 'wheel') p!.pieces.close(); pauseClick(); return; }
    if (w === 'scene') return;
    if (b === B.talk) { startTalk('pad'); return; }
    if (b === B.way) { const G = W.__vlGuide; if (G?.beaconAt && !G.cardOpen) G.point(); return; }
    if (w === 'wheel') {
      const P = p!.pieces, n = P.wheel.row.length;
      if (b === B.act) { if (P.wheel.front && P.pick(P.wheel.front.id)) sfx.tap(); else sfx.hmm(); }
      else if (b === B.back) { if (n) { P.wheel.removeAt(n - 1); sfx.pop(); } else P.close(); }
      else if (b === B.chest) { if (n) P.make(); else P.close(); }
      return;
    }
    if (b === B.act) {
      if (w === 'line' && lit) { p!.tapFan(lit); return; }
      if (w === 'ring' && lit) { const x = lit; lit = null; p!.inward.sayGhost(x); return; }
      tapKey('KeyE');
    } else if (b === B.back) {
      if (w === 'line') { const ws = l!.text.trim().split(/\s+/).filter(Boolean); if (ws.length) { ws.pop(); l!.setText(ws.join(' ')); sfx.pop(); } else l!.close(false); }
      else if (w === 'ring') lit = null;
    } else if (b === B.chest) { chestHeld = w; if (w === 'walk') { free(); key('keydown', K.chest); } }
  };
  pad.on.release = (b, secs, lost) => {
    if (b === B.act || b === B.pause) { if (passing) { passing = false; key('keyup', 'Enter'); } return; }
    if (b === B.talk) { endTalk('pad', lost); return; }
    if (b !== B.chest || !chestHeld) return; const from = chestHeld; chestHeld = null; if (from === 'walk') key('keyup', K.chest);
    if (lost || secs >= F.tap) return; const w = where(), l = line();
    if (from === 'walk' && w === 'walk') { if (dream()!.open(true)) signs?.finish('say'); /* (task FW1, LATER-2: he opened it himself; a held button or Tab, which only listens while it is held, does not show that he knows this) */ } else if (from === 'line' && w === 'line') { if (l!.text.trim()) dream()!.send(l!.text); else l!.close(false); }
  };

  // ── keys of its own: the view turned and brought nearer, and the held key to talk ──
  const walkKeys = new Set<string>(); let signs: ReturnType<typeof buildHandSigns> | null = null;   // (task HN1)
  const down = new Set<string>(), VIEW: string[] = [...K.turnLeft, ...K.turnRight, ...K.nearer, ...K.farther];
  window.addEventListener('keydown', e => {
    if (!e.isTrusted) return; /* (the pad's own) */ if (e.ctrlKey || e.altKey || e.metaKey) return;
    lastPad = false; walkKeys.add(e.code);   // (task HN1)
    if (e.code === K.talk) { if (!playing(where())) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) startTalk('key'); return; }
    // the open wheel: E sets the front picture in the row (Enter and Space make as soon as one is in it, so two could not be set), Backspace takes the last back
    if ((e.code === K.set || e.code === K.takeBack) && where() === 'wheel') { const P = play()!.pieces, n = P.wheel.row.length; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
      if (e.code === K.set) { if (P.wheel.front && P.pick(P.wheel.front.id)) sfx.tap(); else sfx.hmm(); } else if (n) { P.wheel.removeAt(n - 1); sfx.pop(); } return; }
    if (VIEW.includes(e.code) && !e.repeat && !(document.activeElement as HTMLElement | null)?.matches('input,textarea')) { const w = where(); if (w === 'walk' || w === 'ring') down.add(e.code); }
  }, true);
  window.addEventListener('keyup', e => { down.delete(e.code); walkKeys.delete(e.code); if (e.code === K.talk) endTalk('key'); }, true);

  // ── a thumb held still on the open picture talks, for a player who has used the microphone's mark before. OFF (HAND_FEEL.thumbTalk) until Desmic decides: a thumb may only be resting (HN1-R6) ──
  const micUsed = () => { try { return localStorage.getItem(MIC) === '1'; } catch { return false; } };
  let thumb: { id: number; x: number; y: number; at: number; on: boolean } | null = null; const fingers = new Set<number>();
  window.addEventListener('pointerdown', e => {
    if (e.isTrusted) lastPad = false; if (e.pointerType !== 'touch' || !g || e.target !== g.canvas) return; fingers.add(e.pointerId);
    if (fingers.size > 1) { thumb = null; return; } if (!F.thumbTalk || where() !== 'walk' || !micUsed()) return;
    const c = flat(g.chest()), r = g.canvas.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - (c.x / innerWidth * .5 + .5) * r.width, e.clientY - r.top - (.5 - c.y / innerHeight * .5) * r.height) < 60) return;   // (his chest is the wheel's)
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), on: false };
  }, true);
  window.addEventListener('pointermove', e => { if (thumb?.id === e.pointerId && !thumb.on && Math.hypot(e.clientX - thumb.x, e.clientY - thumb.y) > (F.thumbTalk || { slack: 0 }).slack) thumb = null; }, true);   // (it looks round; once he listens it may look round too)
  const lift = (lost: boolean) => (e: PointerEvent) => { fingers.delete(e.pointerId); if (thumb?.id !== e.pointerId) return; const was = thumb; thumb = null; if (was.on) { e.stopPropagation(); endTalk('thumb', lost); } };
  window.addEventListener('pointerup', lift(false), true); window.addEventListener('pointercancel', lift(true), true);

  // ── hands taken away: the window is no longer the player's, or the game is paused ──
  function letGo() { pad.letGo(); down.clear(); walkKeys.clear(); thumb = null; if (talk.on) { talk.drop(); by = null; const l = line(); if (l) l.listening = false; } }
  window.addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

  // ── its own loop ──
  let markFrom: string | null = null; let last = performance.now(), was: Where = 'load', vx = 0, vy = 0, frames = 0;
  function tick(now: number) {
    requestAnimationFrame(tick); const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; frames++;
    pad.tick(now); if (pad.used && !lastPad) { lastPad = true; usePad(); }
    signs?.tick(dt);   // (task HN1)
    if (!pad.connected && !down.size && !thumb && !talk.on && was !== 'line') { if (frames % 6) return; }   // (nobody is using any of this: look six times a second)
    const w = where(); if (w !== was) { if (!playing(w) && (talk.on || down.size)) { talk.drop(); down.clear(); } was = w; }
    if (talk.held && (!by || (by === 'pad' && !pad.held(B.talk)))) { talk.drop(); by = null; const l = line(); if (l) l.listening = false; }   // (task HN1, HN1-R1) nobody holds anything: nobody is listened to, whatever went wrong
    // (task HN1, HN1-R5) the microphone's mark was used, and words came of it: not before, for the player may have said no to the microphone
    const L0 = w === 'line' && !talk.on ? line() : null; if (!L0?.listening) markFrom = null; else if (markFrom === null) markFrom = L0.text; else if (L0.text !== markFrom) try { localStorage.setItem(MIC, '1'); } catch { /* private mode */ }
    const cross = pad.held(B.up) ? 'Up' : pad.held(B.down) ? 'Down' : pad.held(B.left) ? 'Left' : pad.held(B.right) ? 'Right' : '', S = pad.left;
    const inMenu = w === 'menu' || w === 'title', lean = inMenu && Math.max(Math.abs(S.x), Math.abs(S.y)) > .55 ? (Math.abs(S.x) > Math.abs(S.y) ? (S.x > 0 ? 'Right' : 'Left') : S.y > 0 ? 'Up' : 'Down') : '';
    const go = step(w === 'walk' ? '' : cross || lean, now);
    if (go) { if (inMenu) menuStep(w, go); else if (w === 'wheel') { if (go === 'Left' || go === 'Right') play()!.pieces.wheel.turn(go === 'Left' ? F.wheelStep : -F.wheelStep); } else if (w === 'line' || w === 'ring') light(w, go); }
    // the look: softer in the middle than the walk, and it takes up the thumb's speed within a few frames
    const R = roundStick(pad.right.x, pad.right.y, { dead: .12 /* (task ST1, LOOK-3) a worn stick that rests off centre is no look */, full: 1, curve: F.look.curve }), looks = w === 'walk' || w === 'line' || w === 'ring', e = 1 - Math.exp(-dt / F.look.ease);
    vx += ((looks ? R.x : 0) - vx) * e; vy += ((looks ? R.y : 0) - vy) * e; if (Math.abs(vx) + Math.abs(vy) < 1e-3) vx = vy = 0;
    if (g && looks) {
      const kx = Number(K.turnRight.some(c => down.has(c))) - Number(K.turnLeft.some(c => down.has(c))), kz = Number(K.nearer.some(c => down.has(c))) - Number(K.farther.some(c => down.has(c))) + (w === 'walk' ? Number(cross === 'Up') - Number(cross === 'Down') : 0);
      if (vx || vy || kx) signs?.turned((vx * F.look.across + kx * F.keyTurn) * dt);   // (task HN1)
      if (vx || vy || kx) g.look((vx * F.look.across + kx * F.keyTurn) * dt, vy * F.look.updown * dt); if (kz) g.nearer(kz * F.near * dt);
    }
    if (w === 'wheel' && pad.right.x) play()!.pieces.wheel.turn(-R.x * F.wheel * dt);
    if (chestHeld === 'line' && pad.held(B.chest) > F.hold) { chestHeld = null; if (w === 'line' && !play()!.riding) { line()!.close(false); play()!.pieces.hold(); } }
    if (thumb && !thumb.on && F.thumbTalk && now - thumb.at > F.thumbTalk.after * 1000) { if (startTalk('thumb')) thumb.on = true; else thumb = null; }
    if (g) tickLight(w, now);
  }
  requestAnimationFrame(tick);

  const none = { x: 0, y: 0 };
  /** whichever stick is pushed harder: x right, y forward, -1 to 1 */
  const pick = (a: { x: number; y: number }) => Math.hypot(pad.left.x, pad.left.y) > Math.hypot(a.x, a.y) ? pad.left : a;
  const api = {
    where, pad, talk, letGo,
    /** seconds a button of the pad has been held (0: up): the leap reads its button here (task JG1), so one reader reads the pad */
    held: (b: number) => pad.held(b),
    /** the thumb stick, with the pad's behind the same handle */
    join(j: Joystick): Joystick { const both = Object.create(j) as Joystick; Object.defineProperty(both, 'vector', { get: () => pick(j.vector) }); return both; },
    /** the pad's stick is the one that walks him: his speed follows how far it leans */
    get padWalks() { return !!(pad.left.x || pad.left.y); },
    /** the pad's own stick, for a ride tried by itself */
    stick: () => pick(none),
    game(o: HandsGame) {
      g = o; const any = (...c: string[]) => c.some(k => walkKeys.has(k)); signs = buildHandSigns({ scene: o.scene, camera: o.camera, body: o.body, canvas: o.canvas, zip: () => { const c = o.chest(); return c.setY(c.y - zipChest()); } /* (task ZP1, G-WORDS-1) */, where, walks: () => [any('KeyW', 'ArrowUp'), any('KeyA', 'ArrowLeft'), any('KeyS', 'ArrowDown'), any('KeyD', 'ArrowRight')], talked: () => heardHeld });   // (task HN1)
      createPinch(o.canvas, { by: r => o.closer(Math.pow(r, F.pinch)), start: () => { o.endDrag(); thumb = null; }, free: () => { const w = where(); return w === 'walk' || w === 'line' || w === 'ring'; } });
    },
    /** (probes) what the hands are doing */
    get state() { return { where: where(), pad: pad.id, last: lastPad ? 'pad' : inputMode.current, left: { ...pad.left }, right: { ...pad.right }, lit, talking: talk.on ? by : null, heard: talk.text, refusals: refusals.slice(), /** did the browser take anything so far as the player's touch (sound may start)? */ touched: navigator.userActivation?.hasBeenActive ?? null }; },
  };
  W.__vlHands = api; return api;
}
export type Hands = ReturnType<typeof buildHands>;
