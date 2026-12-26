import { onZipChest, zipChest } from '../zip-chest';   // (task ZP1, G-WORDS-1)
import type { Crossing } from './crossing';
import * as T from 'three';
import { flowerBridge } from './flower-bridge';
import { loaderFor } from '../kit/kit';
import type { Guide } from '../guide';
import { sfx, audio } from '../sfx';
import { createSayLine, listen, recogniserClass, sayGround /* (task FW1) */, type SayMark } from '../kit/say-line';
import { readFree, freeWords, isBlocked, lineFor, type FreeRead, type SiteSpec } from '../kit/utter';
import { buildParts, MAKERS, lightOnly } from '../kit/made-things';   // (task QM2, AS1-R1) lightOnly
import { compileObject, type Compiling } from '../kit/compile';
import { lamplight } from './lamplight';   // (task LN1) what a made light looks like
import { inked } from '../city/quiet-signs';   // (task SB3)
import { HOLO, glyph, holoMaterial, sparks, faceCamera } from '../kit/holo';
import { DREAM_WORDS, DREAM_LOOKS, DREAM_MATERIALS, DREAM_SOUNDS, DREAM_LAB_SOURCES, DREAM_LAB_VARIANT } from '../worlds/first-words-dream-words';
import { ERA_COMPILE } from '../worlds/first-words-era';
import { HUD_FACES } from '../worlds/first-words-hud';
import { sayLook } from '../hud-world';   // (task HT1)
import { askOn } from '../run/first-ask';   // (task FW1)
import { buildLimits, limitsWanted, type Limits } from './limits';
import { buildPlay, type Play } from '../city/play';   // (task PF2) the city level's play: all his powers, then none

// Say anything, typed or spoken, and Zip makes it from what he knows (task D1, behind `?dream=1`). Enter (or a tap on Zip's
// chest ring) opens a line he letters in the air; the player types (or taps the microphone mark and speaks) and sends it. His
// engine reads it as a language model reads a prompt (kit/utter.ts readFree): it holds only so many words (the oldest fall
// out, struck through as you type), a word he never read stands in as the nearest word he knows (kit/word-space.ts, said
// aloud: "No 'castle' in me. Nearest I know: 'tower'"), and the thing compiles into being where he faces, from parts, the
// kit's makers or a prop model, with its modifiers (size, stuff, colour, number, floating, glowing, facing). Things stay for
// the session, up to a limit shown as seeds of light round his chest ring (the oldest frays away for a new one), and can be
// unsaid ("unsay", "unsay tower"). Three kinds do something: one to stand on (he rises onto it), one that carries (step on
// and it takes him), one that sounds (it rings when made and when he bumps it).
// At a place in the test area that asks for something (lab=utter&dream=1), the place judges the phrase instead (`lab`).
// The typed words are the player's: kept only in memory for this page, never stored or sent, and lettered only after the
// blocklist check (a blocked word shows as dots and the phrase makes nothing).

const SPEC = DREAM_WORDS, D = SPEC.dream!, L = SPEC.lines;
export interface DreamLab {
  /** the place Zip stands at to speak (its next unsolved one), or null */
  siteAt(): SiteSpec | null;
  /** the place shows a free phrase said at it: what was made, how it went; `notes`: what Zip says about the reading first */
  sayFree(site: SiteSpec, r: FreeRead, notes: string[]): void;
}
export interface DreamOpts {
  scene: T.Scene; camera: T.Camera; host: HTMLElement; guide: Guide; tier: 'low' | 'medium' | 'high';
  zip: () => T.Vector3; zipYaw: () => number;
  walkable: (x: number, z: number) => boolean;
  /** the ground's height now, and stand Zip this high (a thing to stand on) */
  groundY: () => number; lift: (y: number) => void;
  /** carry Zip: hold him at p (null: let go) */
  ride: (p: T.Vector3 | null, yaw?: number, lean?: number /* (task RD1) */) => void;
  /** (task RD1) the one stick: x right, y forward */
  input?: () => { x: number; y: number };
  solid?: { add: (minX: number, maxX: number, minZ: number, maxZ: number) => unknown; remove: (h: any) => void };
  /** nothing else has the floor now: no card, no ring, no shot, no ride; Zip free to act */
  free: (shown?: boolean /* (task PL1) his own making is what the lens is on */) => boolean;
  lab?: DreamLab | null;
  crossing?: Crossing;
  cityDelivery?: (text: string, kind: string, at: T.Vector3) => void;
}
interface Made {
  r: FreeRead; obj: T.Object3D; body: T.Object3D; at: T.Vector3; yaw: number; t: number; height: number; radius: number; length: number;
  solid: unknown; fray: number; base: number; rung: number; rode: number; halo: T.Sprite | null;
  /** a carrying thing waits for him to step off before it carries him again */
  off?: boolean;
  /** (task PF1) crumbling into paint (its thread snapped): no sparks of light */
  paint?: boolean;
  bloom?: (time: number) => boolean;
  deck?: (x: number, z: number) => boolean;
}

export function buildDream(o: DreamOpts) {
  const root = new T.Group(); root.name = 'dream-made'; o.scene.add(root);
  const fx = sparks(root, 80);
  const known = new Set(D.known);
  // The gardens have no memory puzzle. Keep the entire line, including early design choices.
  const reader = o.crossing || o.cityDelivery ? { ...SPEC, dream: { ...D, slots: Infinity } } : SPEC;
  if (o.crossing) for (const word of ['carpet', 'skiff']) known.add(word);
  const compileLook = ERA_COMPILE[o.tier];
  // the brush face (loaded only with the switch on)
  const face = HUD_FACES.brush;
  void (async () => { try { const ff = new FontFace(face.family, `url(${face.url})`, { weight: String(face.weight) }); await ff.load(); document.fonts.add(ff); } catch { /* falls back to Georgia */ } })();
  const lineLook = sayLook(), lineHint = lineLook.hint, line = createSayLine(o.host, o.camera, (lineLook.shade = askOn() /* (task FW1) */, lineLook));   // (task HT1: its look moved to hud-world.ts, which warms it)
  const chest = () => o.zip().clone().setY(o.zip().y + zipChest());   // (task ZP1, G-WORDS-1: .85 was an older body's chest, his hips now)
  // (task PF1) with the limits on, the line is lettered low, a step towards the camera, so the ghosts ahead stay clear
  const lowAnchor = () => { const z = o.zip(), c = o.camera.position, d = Math.hypot(c.x - z.x, c.z - z.z) || 1; return new T.Vector3(z.x + (c.x - z.x) / d * 1.3, z.y, z.z + (c.z - z.z) / d * 1.3); };
  // prop models: loaded once, on first need (the kit's loader, because half of them are Draco-packed)
  const props = new Map<string, T.Object3D | null>(), loading = new Set<string>(), tries = new Map<string, number>();   // (task QM2, AS1-R6) tries
  const loadProp = (name: string) => { if (props.has(name) || loading.has(name)) return; loading.add(name);
    loaderFor().loadAsync(`/props/${name}.glb`).then(g => props.set(name, g.scene)).catch(() => { const n = (tries.get(name) ?? 0) + 1; tries.set(name, n); if (n < 3) setTimeout(() => loadProp(name), 4000); }).finally(() => loading.delete(name)); };   // (task QM2, AS1-R6) one lost request made it a plain box for the whole session: asked again, twice, and once more whenever he makes one
  for (const l of Object.values(DREAM_LOOKS)) if ('prop' in l) loadProp(l.prop);

  // ── time ──
  let clock = 0; const queue: { t: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn });
  const say = (lines: string[], from = .2) => { let d = from; for (const s of lines.filter(Boolean)) { later(d, () => o.guide.bark('Zip', s, 3.2)); d += 3.3; } return d; };
  const fill = (s: string, k: Record<string, string | number>) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(String(y)), s);
  const q = (ws: string[]) => ws.map(w => `“${w}”`).join(ws.length > 2 ? ', ' : ' and ');

  // ── the line: live marks as the player types ──
  const marksFor = (text: string): SayMark[] => {
    const site = o.lab?.siteAt() ?? undefined, r = readFree(reader, text, { site, known }), rw = r.words;
    let k = 0;
    return text.split(/\s+/).filter(Boolean).map(tok => {
      if (isBlocked(SPEC, tok)) { k += freeWords(SPEC, tok).length; return 'hidden'; }
      const n = freeWords(SPEC, tok).length, parts = rw.slice(k, k + n); k += n;
      if (r.blocked || !parts.length) return null;
      if (parts.some(p => p.fell)) return 'fell';
      if (parts.some(p => p.read === 'nonsense' || p.read === 'unknown')) return 'nonsense';
      if (parts.some(p => p.read === 'resolved')) return 'fresh';
      return null;
    });
  };
  let gaveAt = -1e9;   // (task FW1) when the first minute's scene opened it for them
  let handOpens = 0;   // (task FW1) times the player opened the line themselves: a key, a tap, a pad
  let opened = 0, stopMic: (() => void) | null = null;
  line.on({
    change: text => line.marks(play?.marks(text) ?? (limits ? limits.change(text, marksFor(text)) : marksFor(text))),
    send: text => { if (!text.trim() && performance.now() - gaveAt < 900) return; /* (task FW1) the key that would have opened it, pressed as it opened by itself: he said nothing, and says so, was the first thing he said */ send(text); },
    cancel: () => { stopMic?.(); stopMic = null; line.close(false); limits?.close(); },
  });
  const canOpen = () => !line.isOpen && !riding && (!play?.riding || !!play.rides?.mayTalk /* (task RD1) from the back of what he rides in the court */) && o.free(!!(window as any).__vlRun?.quiet /* (task RD1, RD1-R9) a quiet picture is no reason to refuse him */ || !!play?.makingShot /* (task PL1, P09: Enter did nothing for the four seconds his first making was shown) */) && !(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy;   // (task AG1: not while his wheel is open or held)
  function openLine(touch = false) {
    if (!canOpen()) return false;
    play?.leaveShot();   // (task PL1, P09)
    (window as any).__vlRun?.yieldQuiet?.();   // (task RD1, RD1-R9)
    // (task PF1) with the limits on, the line is lettered low (lowAnchor) so the ghosts ahead stay clear (not on a phone: its keyboard covers the bottom)
    line.open(limits && document.documentElement.dataset.input !== 'touch' ? lowAnchor : chest, { mic: !!recogniserClass() && !((A => !!A?.first && !A.over /* (REST-1) */)((window as unknown as { __vlFirstAsk?: { first: boolean; over: boolean } | null }).__vlFirstAsk)) /* (task FW1) not on the first line of all: the browser's own question came down over the scene. Tab held still listens */, noKeys: !!play && touch });   // (task PF2: on a phone his ribbon is the way in)
    limits?.open();
    // (task LN1, AV4-P01: "say anything" stood there twice) the time he says it aloud, the line under it is only its stroke of light, and the words he could say come up once it is read
    const says = touch ? L['open-touch'] : L.open, saysIt = !!says /* (task RP1) nothing to say: the line's own words stand */ && !o.crossing && opened === 0 && !!play && play.phase === 'all'; lineLook.hint = saysIt ? '' : lineHint; if (saysIt) play?.holdFan(3.6);
    if (!o.crossing && opened++ === 0 && (!play || play.phase === 'all') && says) o.guide.bark('Zip', says, 3);   // (task PF3: not after the loss) (task RP1)
    seedsShow = 6; sfx.whoosh();
    return true;
  }
  // desktop: Enter (not while a button or a field has the keys)
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.repeat || line.isOpen) return;
    const f = document.activeElement as HTMLElement | null; if (f && f.matches('input,textarea,button,select')) return;
    if (openLine(false)) { handOpens++; /* (task FW1) */ e.preventDefault(); e.stopPropagation(); }
  };
  window.addEventListener('keydown', onKey);
  // touch: a tap on Zip's chest ring opens the line (and, open, sends it); a tap on the microphone mark listens
  const pv = new T.Vector3();
  const onChest = (x: number, y: number) => onZipChest(x, y, o.zip(), o.camera, o.host, 38);   // (task ZP1, G-WORDS-1)
  let downChest = false, downMic = false, downKeys = false;   // (task QM2, HN1-D3) downKeys
  const lineKeys = line as typeof line & { onKeys?(x: number, y: number): boolean; takeKeys?(): void };   // (task QM2, HN1-D3) the keyboard's mark on his line, on a phone (kit/say-line.ts draws it; without it nothing changes)
  // (task FW1, W1226-FW1-01) a tap on the keyboard's mark took the word that lay over it as well: his line, its marks and his chest say what is theirs (city/play-guesses.ts asks)
  sayGround.taps = (cx, cy) => { const r = o.host.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; if (line.isOpen) { const b = line.box; if (line.onMic(x, y) || line.onKeys(x, y) || x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; }   // (task FW1)
    return (line.isOpen || canOpen()) && onChest(cx, cy); };   // (task FW1)
  sayGround.chest = () => { if (!line.isOpen) return null; pv.copy(chest()).project(o.camera); return pv.z > 1 ? null : { x: (pv.x * .5 + .5) * o.host.clientWidth, y: (.5 - pv.y * .5) * o.host.clientHeight }; };   // (task FW1)
  const onDown = (e: PointerEvent) => {
    // A world control can project onto Zip. Its tap belongs to that control alone.
    if (e.target instanceof Element && e.target.closest('button,input,textarea,select,[role="button"]')) return;
    const r = o.host.getBoundingClientRect();
    downMic = line.isOpen && line.onMic(e.clientX - r.left, e.clientY - r.top);
    downKeys = !downMic && line.isOpen && !!lineKeys.onKeys?.(e.clientX - r.left, e.clientY - r.top);   // (task QM2, HN1-D3)
    downChest = !downMic && !downKeys /* (task QM2, HN1-D3) */ && (line.isOpen || canOpen()) && onChest(e.clientX, e.clientY);
    if (downMic || downChest || downKeys /* (task QM2, HN1-D3) */) { e.stopPropagation(); e.preventDefault(); }
  };
  const onUp = (e: PointerEvent) => {
    if (!downMic && !downChest && !downKeys /* (task QM2, HN1-D3) */) return; e.stopPropagation(); e.preventDefault();
    if (downKeys) { downKeys = false; lineKeys.takeKeys?.(); return; }   // (task QM2, HN1-D3) inside the finger's own touch: a phone shows its keyboard for nothing else
    if (downMic) startMic();
    else if (line.isOpen) { if (line.text.trim()) send(line.text); else line.close(false); }
    else if (openLine(e.pointerType !== 'mouse') && ++handOpens /* (task FW1) */ && e.pointerType !== 'mouse') { const mine = (k: KeyboardEvent) => { if (!line.isOpen || document.activeElement?.matches('input')) { window.removeEventListener('keydown', mine, true); return; } if (k.ctrlKey || k.altKey || k.metaKey || (k.key.length !== 1 && !['Enter', 'Backspace', 'Escape'].includes(k.key))) return; k.stopPropagation(); if (k.key === 'Escape') { k.preventDefault(); line.close(false); limits?.close(); } else if (k.key === 'Enter' && line.text.trim()) { k.preventDefault(); send(line.text); } else o.host.querySelector<HTMLInputElement>('.say-input')?.focus({ preventScroll: true }); }; window.addEventListener('keydown', mine, true); }   // (task QM2, BP1-D1) the argument means "do not call up the phone's keyboard": it also left the line deaf to real keys. A mouse opens it as Enter does; opened by a finger, the first real key takes the line
    downMic = downChest = false;
  };
  const onCancel = () => { downMic = downChest = downKeys = false; };   // (task QM2, HN1-D3) downKeys   // (task PL1, CR3a-09: a touch the phone took away stayed down, and the next finger lifted opened or sent his line)
  window.addEventListener('pointerdown', onDown, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', onCancel, true);   // (task PL1)

  // ── the microphone: the browser's own recogniser, asked for only now ──
  function startMic() {
    if (stopMic) { stopMic(); stopMic = null; line.listening = false; return; }
    const before = line.text.trim();
    const stop = listen({
      heard: (text) => { line.setText((before ? before + ' ' : '') + text); },
      end: () => { line.listening = false; stopMic = null; },
      refused: () => { line.listening = false; stopMic = null; o.guide.bark('Zip', L['mic-refused'], 2.6); },
    });
    if (!stop) { o.guide.bark('Zip', L['mic-none'], 2.6); return; }
    stopMic = stop; line.listening = true; if (L.mic) o.guide.bark('Zip', L.mic, 1.6);   // (task RP1)
  }

  // ── sending ──
  const log: Record<string, unknown>[] = [];
  function readingNotes(r: FreeRead) {
    const live = r.words.filter(w => !w.fell), out: string[] = [];
    const res = live.filter(w => w.read === 'resolved');
    if (res.length === 1) out.push(fill(L.resolved, { word: res[0].word, as: res[0].as! }));
    else if (res.length > 1) out.push(fill(L['resolved-many'], { words: q(res.map(w => w.word)), as: q(res.map(w => w.as!)) }));
    const odd = live.find(w => w.read === 'nonsense') ?? live.find(w => w.read === 'unknown');
    if (odd) out.push(fill(odd.read === 'nonsense' ? L.nonsense : L.unknown, { word: odd.word }));
    const fell = r.words.filter(w => w.fell && w.read !== 'filler').map(w => w.word);
    const fellAny = r.words.filter(w => w.fell).map(w => w.word);
    if (fell.length || (fellAny.length && o.lab?.siteAt())) { const ws = fell.length ? fell : fellAny; out.push(fill(ws.length > 1 ? L['fell-many'] : L.fell, { word: ws[0], words: q(ws), n: o.lab?.siteAt()?.slots ?? D.slots })); }
    return out;
  }
  function send(text: string) {
    stopMic?.(); stopMic = null;
    const site = o.lab?.siteAt() ?? null;
    let r = readFree(reader, text, { site: site ?? undefined, known });
    line.close(!r.blocked);
    const entry: Record<string, unknown> = { site: site?.id ?? null, thing: r.thing, reason: r.reason, works: r.works, archetype: r.archetype, size: r.size, material: r.material, colour: r.colour, count: r.count,
      floating: r.floating, glow: r.glow, turn: r.turn, guessed: r.guessed, late: r.late, blocked: r.blocked, empty: r.empty, unsay: r.unsay, said: r.said,
      words: r.blocked ? [] : r.words.map(w => ({ word: w.word, read: w.read, as: w.as ?? null, fell: w.fell })), notes: [] as string[], t: +clock.toFixed(2) };
    log.push(entry);
    const tell = (lines: string[], from = .2) => { (entry.notes as string[]).push(...lines.filter(Boolean)); return say(lines, from); };
    if (r.quiet) { play?.talk.quiet(); /* (task SY1) no bright word after it */ return; }   // (task WK1, WK1-D2) a line of self-harm: no word of his and no sound (GUARD.silent, worlds/first-words-guard.ts)
    if (r.blocked) { sfx.hmm(); tell([L.blocked]); return; }
    if (r.empty) { sfx.hmm(); tell([L.empty]); return; }
    if (play) { sfx.speak(Math.min(6, text.split(/\s+/).length + 1)); play.say(text); return; }   // (task PF2)
    if (r.unsay) { limits?.close(); unsay(r.unsay.thing, tell); return; }
    // (task PF1) the limits: the line costs beads; it is said only as far as they reach, and shaped by how it was said
    const priced = limits ? limits.price(text) : null;
    limits?.close();
    if (limits && priced) { if (!priced.cut.spent) { limits.empty(); return; } r = limits.shape(priced); entry.limits = { said: priced.text, cost: priced.cost, spent: priced.cut.spent, factor: priced.factor, partial: priced.partial, thing: r.thing, size: r.size }; }
    else sfx.speak(Math.min(6, r.said.length + 1));
    const notes = readingNotes(r);
    if (site && o.lab) { (entry.notes as string[]).push(...notes); o.lab.sayFree(site, r, notes); return; }
    if (!r.thing) { fallingWords(priced ? priced.text || text : text, r); if (priced) limits!.spoke(priced, null); tell([...notes, L.nothing]); return; }
    const built = buildThing(r), where = spotFor(r, built.radius);
    if (!where) { if (priced) limits!.spoke(priced, null); tell([...notes, L['no-room']]); return; }
    const extra: string[] = [], live = made.filter(x => x.fray < 0);
    if (!o.cityDelivery && !limits && live.length >= D.limit) {
      const oldest = live.find(m => !underfoot(m));
      if (!oldest) { tell(['First, let me get my feet on solid ground.']); return; }
      extra.push(fill(L.full, { n: D.limit })); fray(oldest);
    }
    const m = make(r, where.at, where.yaw, built);
    if (priced) limits!.spoke(priced, m);
    o.cityDelivery?.(text, r.archetype ?? '', m.at);
    const outcome = (r.guessed ? fill(L.guessed, { thing: r.thing }) : '') || (r.late.length ? fill(L.late, { word: r.late[0], thing: r.thing }) : '');
    // (open ground asks nothing: its lines are the 'made-' ones; a place's 'works-' lines belong to the place)
    const own = L[`made-${r.thing}`] ?? L[`made-${m.r.archetype}`] ?? L.works;
    tell([...notes, outcome, ...extra, o.crossing && r.archetype === 'span' ? '' : own], .5);
  }
  /** a phrase that makes nothing: its words hang where he faces, then drop (the lab's way) */
  const falls: { m: T.Object3D; t: number }[] = [];
  function fallingWords(text: string, r: FreeRead) {
    const shown = r.words.map(w => w.word).join(' ') || text.trim().slice(0, 24);
    const gl = inked(glyph(shown, { height: .42, color: HOLO.found, backing: false, intensity: 1.8 }));   // (task SB3: words, not a framed card)
    const y = o.zipYaw();
    gl.position.copy(o.zip()).add(new T.Vector3(-Math.sin(y) * 2, 1.4, -Math.cos(y) * 2)); root.add(gl); falls.push({ m: gl, t: 0 }); sfx.boing();
  }
  /** where a thing goes: ahead of Zip on open ground (a span starts at his feet) */
  function spotFor(r: FreeRead, radius: number): { at: T.Vector3; yaw: number } | null {
    const yaw = o.zipYaw(), fx0 = -Math.sin(yaw), fz0 = -Math.cos(yaw), z = o.zip();
    // (far enough that it stands clear of him: its own half-width plus a step)
    const t = SPEC.things[r.thing!], span = t.archetype === 'span', dist = span ? .7 : Math.min(6, Math.max(1.4, radius + .9));
    if (o.crossing && !r.turn && ((span && !r.floating) || (t.archetype === 'carry' && t.moves !== 'roll'))) {
      const edge = o.crossing.placement(z, yaw, span);
      if (edge && o.walkable(edge.x, edge.z)) return { at: new T.Vector3(edge.x, ground(), edge.z), yaw: edge.yaw };
    }
    // Let short pieces overlap at the player's feet when extending a path in midair.
    const ahead = o.crossing && span && !o.crossing.onLand(z) ? -.14 : dist;
    const at = new T.Vector3(z.x + fx0 * ahead, ground(), z.z + fz0 * ahead);
    if (!r.floating && !span && !o.walkable(at.x, at.z)) {
      // a little closer, or a little to the side
      for (const [d, s] of [[1.1, 0], [1.6, .9], [1.6, -.9], [.9, 0]] as const) { const x = z.x + fx0 * d + fz0 * s, zz = z.z + fz0 * d - fx0 * s; if (o.walkable(x, zz)) return { at: new T.Vector3(x, at.y, zz), yaw }; }
      return null;
    }
    return { at, yaw };
  }

  // ── making: parts, the kit's makers, or a prop model, with the modifiers ──
  let seed = 11; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const recolour = (obj: T.Object3D, colour: string | null | undefined, mat: { color?: string; opacity?: number; emissive?: number } | null, glow: number) => {
    const shine = (m: T.MeshLambertMaterial) => m.emissive ? Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * m.emissiveIntensity : 0; let lamps = false;   // (task QM2, AS1-R30)
    if (glow > 0) obj.traverse(x => { const me = x as T.Mesh; if (me.isMesh) for (const m of (Array.isArray(me.material) ? me.material : [me.material]) as T.MeshLambertMaterial[]) if (m.vertexColors && (m.userData.keep || me.userData.keep) && shine(m) > .3) lamps = true; });   // (task QM2, AS1-R30) a painted thing with lamps or windows of its own glows by those, not by its roof
    obj.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const list = (Array.isArray(me.material) ? me.material : [me.material]).map(m0 => {
      const m = (m0 as T.MeshLambertMaterial).clone(); const c = m0.userData.keep || me.userData.keep ? null : colour ?? mat?.color; if (c && m.color) { const to = new T.Color(c), own = m.vertexColors && m.emissive ? Math.max(m.emissive.r, m.emissive.g, m.emissive.b) : 0; m.color.lerp(to, m.vertexColors ? .92 : .75); if (own) { const lum = (q: T.Color) => q.r * .3 + q.g * .6 + q.b * .1, was = lum(m.emissive), shines = own * m.emissiveIntensity > .5; m.emissive.copy(to).multiplyScalar(own); if (shines) m.emissiveIntensity *= T.MathUtils.clamp(was / Math.max(.01, lum(m.emissive)), 1, 1.5); /* (task QM2, AS1-R45) blue is a dark colour: at the same strength a blue star gave no light at all; more than this, or white in it, and it is lavender */ } if (m.vertexColors) me.geometry = lightOnly(me.geometry); }   // (task QM2, AS1-R1) a red kite is red: the painted planes give up their old hue and their own light takes the word's (the kite's sail is white, with a beige light through it); eyes and gold keep theirs
      if (mat?.opacity !== undefined && mat.opacity < 1) { m.transparent = true; m.opacity = mat.opacity; m.depthWrite = false; }
      if ((glow > 0 || mat?.emissive) && m.emissive && !m0.userData.keep && !me.userData.keep && !(lamps && !mat?.emissive && shine(m) < .05) /* (task QM2, AS1-R30) */) { const had = Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * m.emissiveIntensity; m.emissive.copy(m.color ?? new T.Color('#ffffff')); m.emissiveIntensity = Math.max(had, glow * .5 + (mat?.emissive ?? 0)) + (glow > 0 && had > .5 ? glow * .5 : 0); } else if (glow > 0 && (m0.userData.keep || me.userData.keep) && shine(m) > .3) m.emissiveIntensity *= 1 + glow * 1.6; /* (AS1-R29, AS1-R30) a glowing star outshines a star, and a glowing house's windows burn warmer in their own colour */   // (task QM2, AS1 code-1, code-2) a word never dims the light a thing has of its own (a gold star shone less than a star), and leaves what keeps its colour alone
      return m; }); me.material = Array.isArray(me.material) ? list : list[0]; });
  };
  /** the thing for a reading, at its own size (exported for the lab: lab=utter&dream=1 builds its places' things with it) */
  function buildThing(r: FreeRead | Parameters<typeof lineFor>[1]): { body: T.Object3D; height: number; radius: number; length: number; bloom?: Made['bloom'] } {
    const t = SPEC.things[r.thing!], look = DREAM_LOOKS[t.look] ?? DREAM_LOOKS.crate, mat = r.material ? DREAM_MATERIALS[r.material] ?? null : null, glow = r.glow ?? 0;
    let one: T.Object3D;
    const flowers = r.thing === 'bridge' && r.material === 'flower' ? flowerBridge(r.colour, glow) : null;
    if (flowers) one = flowers.mesh;
    else if ('parts' in look) one = buildParts(look.parts, { colour: r.colour, mat, glow: glow + (t.archetype === 'light' ? .4 : 0) });
    else if ('maker' in look) { one = (MAKERS[look.maker] ?? MAKERS.loaf)(rng, {}); recolour(one, r.colour, mat, glow); }
    else {
      const src = props.get(look.prop); if (!src) loadProp(look.prop);   // (task QM2, AS1-R6)
      if (src) { one = src.clone(true); const b = new T.Box3().setFromObject(one), h = Math.max(.01, b.max.y - b.min.y); one.scale.multiplyScalar(look.height / h); one.position.y -= b.min.y * look.height / h;
        const wrap = new T.Group(); wrap.add(one); one = wrap; recolour(one, r.colour, mat, glow); }
      else one = buildParts([{ s: 'box', d: [.8, look.height, .8], at: [0, look.height / 2, 0], c: '#c99a4e', main: true }], { colour: r.colour, mat, glow });
    }
    if ('parts' in look) lamplight(one, glow, t.archetype === 'light');   // (task LN1, AV4-P04: lit parts were past white on every side)
    // its size: a span as long as it is, a thing to stand on as tall as it is, the rest by its size words
    one.updateMatrixWorld(true); let b = new T.Box3().setFromObject(one);
    const span = t.archetype === 'span', climb = t.archetype === 'climb';
    const k = span ? r.size / Math.max(.1, b.max.x - Math.min(0, b.min.x)) : climb ? r.size / Math.max(.1, b.max.y) : (r.scale ?? 1);
    one.scale.multiplyScalar(k); one.updateMatrixWorld(true); b = new T.Box3().setFromObject(one);
    const n = Math.max(1, r.count ?? 1), body = new T.Group(), depth = b.max.z - b.min.z, width = b.max.x - b.min.x;
    for (let i = 0; i < n; i++) {
      const c = i === 0 ? one : one.clone(true);
      // more than one: side by side across the way he faces (a span's copies, and anything long), else in a little arc ahead
      if (span || width > depth * 1.5) c.position.z += (i - (n - 1) / 2) * depth * 1.25;
      else { const a = (i - (n - 1) / 2) * .7; c.position.x += Math.sin(a) * width * .9 * (n > 1 ? 1 : 0); c.position.z += (i - (n - 1) / 2) * Math.max(width, depth) * 1.1; }
      body.add(c);
    }
    body.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(body);
    return { body, bloom: flowers?.bloom, height: bb.max.y, radius: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, length: bb.max.x - bb.min.x };
  }
  const made: Made[] = [];
  const compiling: Compiling[] = [];
  let haloTex: T.Texture | null = null;
  const halo = (size: number, colour: string) => {
    if (!haloTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); haloTex = new T.CanvasTexture(c); }
    const s = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: colour, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .75 })); s.scale.setScalar(size); s.name = 'dream-halo'; return s;
  };
  function make(r: FreeRead, at: T.Vector3, yaw: number, built = buildThing(r)): Made {
    const { body, height, radius, length } = built, t = SPEC.things[r.thing!];
    // Capture the local deck of each copy before rotation and the weave animation.
    const strips = o.crossing && t.archetype === 'span' && !r.floating
      ? body.children.map(c => new T.Box3().setFromObject(c)) : null;
    const obj = new T.Group(); obj.name = 'dream-' + r.thing; obj.add(body);
    obj.position.copy(at); obj.rotation.y = yaw + Math.PI / 2 + (r.turn ?? 0);
    if (r.floating) obj.position.y += 1.2;
    let h: T.Sprite | null = null;
    if (t.archetype === 'light' || (r.glow ?? 0) > 0) { h = halo(o.crossing && t.archetype === 'span' ? 1.2 : 1.2 + r.size * .6 + (r.glow ?? 0) * .8, r.colour ?? '#ffd88a'); h.position.y = Math.max(.6, height * .75); obj.add(h); }
    root.add(obj); obj.updateMatrixWorld(true);
    // things that stand in the way are solid (not what he stands on, rides or what floats)
    let solid: unknown = null;
    if (o.solid && !r.floating && (t.archetype === 'prop' || t.archetype === 'sound' || t.archetype === 'light')) { const b = new T.Box3().setFromObject(body); solid = o.solid.add(b.min.x, b.max.x, b.min.z, b.max.z); }
    const m: Made = { r, obj, body, bloom: built.bloom, at: obj.position.clone(), yaw, t: 0, height, radius, length, solid, fray: -1, base: ground(), rung: -9, rode: -9, halo: h };
    if (strips) {
      const cos = Math.cos(obj.rotation.y), sin = Math.sin(obj.rotation.y);
      m.deck = (x, z) => {
        const dx = x-at.x, dz = z-at.z;
        const u = dx*cos - dz*sin, v = dx*sin + dz*cos;
        return strips.some(b => u >= b.min.x && u <= b.max.x && v >= b.min.z && v <= b.max.z);
      };
    }
    made.push(m);
    compiling.push(compileObject(body, compileLook, { word: r.said.join(' ') }));
    fx.burst(at.clone().setY(at.y + .4), 22, 1.6, HOLO.made); sfx.chime(); seedsShow = 5;
    if (t.archetype === 'sound') later(compileLook.secs * .8, () => ring(m));
    return m;
  }
  // ── unsaying: it frays and goes ──
  function underfoot(m: Made) {
    const p = o.zip();
    return m.deck?.(p.x, p.z) && !o.crossing?.onLand(p);
  }
  function fray(m: Made, paint = false) {
    if (m.fray >= 0) return; m.fray = 0; seedsShow = 5;
    if (paint) { m.paint = true; if (m.solid && o.solid) { o.solid.remove(m.solid); m.solid = null; } if (standOn === m) { o.lift(m.base); standOn = null; } return; }
    sfx.whisper();
    const gl = inked(glyph(m.r.thing ?? '', { height: .32, color: HOLO.dim, backing: false, intensity: 1.6 })) /* (task SB3, V6-22: no dark plate behind it) */; gl.position.copy(m.obj.position).setY(m.obj.position.y + m.height + .3); root.add(gl); falls.push({ m: gl, t: 0 });
    if (m.solid && o.solid) { o.solid.remove(m.solid); m.solid = null; }
    if (standOn === m) { o.lift(m.base); standOn = null; }
  }
  function unsay(thing: string | null, tell: (l: string[]) => number) {
    // "unsay": the newest; "unsay tower": the nearest tower
    const live = made.filter(m => m.fray < 0), z = o.zip();
    const target = thing ? live.filter(m => m.r.thing === thing).sort((a, b) => a.obj.position.distanceTo(z) - b.obj.position.distanceTo(z))[0] : live[live.length - 1];
    if (!target) { tell([L['unsay-none']]); return; }
    if (underfoot(target)) { tell(['Let me step off it first.']); return; }
    fray(target); tell([L.unsaid]);
  }

  // ── what they do ──
  /** the ground under him (not the top of a thing he stands on) */
  const ground = () => standOn ? standOn.base : o.groundY();
  let standOn: Made | null = null, riding: { m: Made; from: T.Vector3; to: T.Vector3; t: number; dur: number; up: number; back: boolean } | null = null;
  const waves: { m: T.Mesh; t: number; max: number }[] = [];
  function ring(m: Made) {
    const s = DREAM_SOUNDS[m.r.thing!] ?? { voice: 'bell', note: 0 }, v = Math.min(1.4, .35 + m.r.size * .45), f = 523.25 * 2 ** (s.note / 12);
    if (s.voice === 'bell') sfx.bellAt(f, v * 1.6);
    else { const a = audio(); if (a) { const { ctx, master } = a, t0 = ctx.currentTime, osc = ctx.createOscillator(), gn = ctx.createGain(); osc.connect(gn); gn.connect(master);
      if (s.voice === 'drum') { osc.type = 'sine'; osc.frequency.setValueAtTime(150, t0); osc.frequency.exponentialRampToValueAtTime(48, t0 + .35); gn.gain.setValueAtTime(.5 * v, t0); gn.gain.exponentialRampToValueAtTime(.001, t0 + .5); osc.start(t0); osc.stop(t0 + .55); }
      else if (s.voice === 'horn') { osc.type = 'sawtooth'; osc.frequency.value = f / 2; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; osc.disconnect(); osc.connect(lp); lp.connect(gn); gn.gain.setValueAtTime(.001, t0); gn.gain.linearRampToValueAtTime(.16 * v, t0 + .12); gn.gain.linearRampToValueAtTime(.001, t0 + 1.1); osc.start(t0); osc.stop(t0 + 1.15); }
      else { osc.type = 'sine'; osc.frequency.setValueAtTime(f, t0); osc.frequency.linearRampToValueAtTime(f * 1.06, t0 + .4); gn.gain.setValueAtTime(.001, t0); gn.gain.linearRampToValueAtTime(.12 * v, t0 + .05); gn.gain.linearRampToValueAtTime(.001, t0 + .6); osc.start(t0); osc.stop(t0 + .65); } } }
    // rings of sound out from it, as far as it is loud
    for (let i = 0; i < 3; i++) { const w = new T.Mesh(new T.TorusGeometry(.5, .025, 6, 40), holoMaterial({ color: HOLO.made, opacity: .8, intensity: 1.8, scan: 0 })); w.rotation.x = Math.PI / 2; w.position.copy(m.obj.position).setY(m.obj.position.y + Math.max(.4, m.height * .6)); root.add(w); waves.push({ m: w, t: -i * .22, max: 1.2 + m.r.size * 2.2 }); }
    m.rung = clock;
  }
  function startRide(m: Made) {
    const t = SPEC.things[m.r.thing!], yaw = m.obj.rotation.y, dir = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));   // its +x, the way it faces
    const from = o.zip().clone(), reach = Math.min(m.r.size, 14), up = t.moves === 'roll' ? 0 : t.moves === 'fly' ? 1.6 : .7;
    // the farthest open ground along its way, within its reach (a rolling thing stops where the ground stops)
    let best = 0; for (let d = .5; d <= reach; d += .25) { const x = from.x + dir.x * d, z = from.z + dir.z * d; if (o.walkable(x, z)) best = d; else if (t.moves === 'roll') break; }
    if (o.crossing && t.moves !== 'roll') {
      const target = o.crossing.landing(from, dir, reach, o.walkable);
      if (target) best = target;
    }
    const back = best < 1, to = back ? from.clone().addScaledVector(dir, Math.min(reach, 3)) : from.clone().addScaledVector(dir, best);
    riding = { m, from, to, t: 0, dur: .8 + Math.max(1, from.distanceTo(to)) / 2.6, up, back };
    m.rode = clock; sfx.whoosh();
  }

  // ── seeds of light round his chest ring: how many more things he can make ──
  const seeds: T.Mesh[] = [];
  for (let i = 0; i < D.limit; i++) { const s = new T.Mesh(new T.SphereGeometry(.045, 10, 6), holoMaterial({ color: HOLO.made, opacity: .95, intensity: 2.4, scan: 0 })); s.name = 'dream-seed'; s.visible = false; root.add(s); seeds.push(s); }
  let seedsShow = 0;

  // (task PF1) the limits, made once the dream's own api is (below)
  let limits: Limits | null = null;
  let play: Play | null = null;   // (task PF2)

  const api = {
    supports(x: number, z: number) {
      return made.some(m => m.fray < 0 && m.t >= compileLook.secs * .7 && m.deck?.(x, z));
    },
    root, line, known, log, get limits() { return limits; }, get made() { return made; }, get play() { return play; },
    get isOpen() { return line.isOpen; }, get riding() { return !!riding; }, get listening() { return !!stopMic; }, /* (task ZP1) */
    /** (task FW1) how often the player opened it themselves */ get handOpens() { return handOpens; },
    /** the line could open now (tests wait for it) */
    get canSay() { return canOpen(); },
    /** the marks on the line's words now (tests) */
    get marks() { return line.markList; },
    /** what can be made now: open the line (tests and the lab's Speak action) */
    open: (touch = false) => openLine(touch),
    send: (text: string) => send(text),
    buildThing,
    /** a word read in the world joins what he knows (the vector table is the outer limit) */
    read(word: string) {
      const w = word.toLowerCase(); if (known.has(w) || !SPEC.lexicon[w]) return false;
      known.add(w); later(2.4, () => o.guide.bark('Zip', fill(L.learned, { word: w }), 2.6)); return true;
    },
    /** carry Zip from where he is to `to` on a thing made at a place (the lab's far gap) */
    carry(obj: T.Object3D, to: T.Vector3, then?: () => void) {
      const m: Made = { r: { thing: 'cloud' } as FreeRead, obj, body: obj, at: obj.position.clone(), yaw: 0, t: 0, height: 1, radius: 1, length: 1, solid: null, fray: -1, base: o.groundY(), rung: -9, rode: clock, halo: null };
      m.off = false; riding = { m, from: o.zip().clone(), to: to.clone(), t: 0, dur: .8 + o.zip().distanceTo(to) / 2.6, up: 1, back: false }; (riding as any).then = then; sfx.whoosh();
    },
    /** what each made thing is now, measured (tests) */
    things() { return made.filter(m => m.fray < 0).map(m => { const b = new T.Box3().setFromObject(m.body), s = b.getSize(new T.Vector3()); let col = '', em = 0, meshes = 0;
      m.body.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; meshes++; const mt = (Array.isArray(me.material) ? me.material[0] : me.material) as T.MeshLambertMaterial; if (!col && mt.color) col = '#' + mt.color.getHexString(); em = Math.max(em, mt.emissiveIntensity ?? 0); });
      return { thing: m.r.thing, archetype: m.r.archetype, material: m.r.material, colour: m.r.colour, count: m.body.children.length, size: [+s.x.toFixed(2), +s.y.toFixed(2), +s.z.toFixed(2)], y: +(b.min.y - m.base).toFixed(2), rotY: +m.obj.rotation.y.toFixed(3), firstColour: col, emissive: +em.toFixed(2), meshes, halo: !!m.halo, rung: m.rung > 0, standingOn: standOn === m, at: [+m.obj.position.x.toFixed(2), +m.obj.position.z.toFixed(2)], compiled: !compiling.length }; }); },
    get limit() { return o.cityDelivery ? Infinity : D.limit; },
    get seedsLit() { return seeds.filter((s, i) => s.visible && i < D.limit - made.filter(m => m.fray < 0).length).length; },
    tick(dt: number) {
      clock += dt; fx.tick(dt); line.tick(dt); if (stopMic && !line.isOpen) { stopMic(); stopMic = null; } /* (task SY1, B1-09) however the line was closed, nobody listens any more */ limits?.tick(dt); play?.tick(dt);
      for (const e of queue.filter(x => x.t <= clock)) { queue.splice(queue.indexOf(e), 1); e.fn(); }
      for (let i = compiling.length - 1; i >= 0; i--) if (!compiling[i].tick(dt)) compiling.splice(i, 1);
      for (const f of [...falls]) { f.t += dt; faceCamera(f.m, o.camera); if (f.t < 1.2) f.m.rotation.z = Math.sin(f.t * 9) * .06 * f.t; else { f.m.position.y -= (f.t - 1.2) * dt * 8; f.m.rotation.z += dt * 2; } if (f.t > 2.8) { root.remove(f.m); falls.splice(falls.indexOf(f), 1); } }
      for (const w of [...waves]) { w.t += dt; const k = Math.max(0, w.t) / 1.2; w.m.visible = w.t > 0; w.m.scale.setScalar(1 + k * w.max); (w.m.material as T.ShaderMaterial).uniforms.uOpacity.value = .8 * (1 - k); if (k >= 1) { root.remove(w.m); w.m.geometry.dispose(); waves.splice(waves.indexOf(w), 1); } }
      const z = o.zip();
      for (const m of [...made]) {
        m.t += dt;
        if (m.bloom?.(m.t - compileLook.secs * .55)) m.bloom = undefined;
        if (m.fray >= 0) {   // fraying: it shivers, thins from the top, sparks off, and is gone
          m.fray += dt; const k = Math.min(1, m.fray / 1.3);
          m.body.scale.set(1 - k * .3, Math.max(.01, 1 - k), 1 - k * .3); m.body.position.x = Math.sin(m.fray * 40) * .03 * (1 - k);
          if (!m.paint && Math.random() < dt * 30) fx.burst(m.obj.position.clone().setY(m.obj.position.y + m.height * (1 - k) * Math.random()), 2, .8, HOLO.dim);
          if (k >= 1) {
            root.remove(m.obj);
            made.splice(made.indexOf(m), 1);
            m.obj.traverse(x => {
              if (!(x instanceof T.Mesh)) return;
              x.geometry.dispose();
              if (x.name === 'flower-bridge') x.material.dispose();
            });
          }
          continue;
        }
        if (m.r.floating) m.obj.position.y = m.at.y + Math.sin(m.t * 1.6 + m.at.x) * .12;
        if (m.halo) (m.halo.material as T.SpriteMaterial).opacity = .6 + .15 * Math.sin(m.t * 3);
        const arch = m.r.archetype, dx = z.x - m.obj.position.x, dz = z.z - m.obj.position.z, d = Math.hypot(dx, dz);
        if (arch === 'sound' && d < m.radius + .6 && clock - m.rung > 1.6 && m.t > 1.5) ring(m);
        const onIt = d < Math.max(.7, m.radius * .8);
        if (arch === 'carry' && !onIt) m.off = true;
        if (arch === 'carry' && m.off !== false && !riding && !line.isOpen && m.t > compileLook.secs + .3 && onIt) { m.off = false; startRide(m); }
      }
      // standing on a thing to climb: he rises onto it near its middle (as on a slope at its edge)
      if (!riding) {
        let best: Made | null = null, lift = 0;
        for (const m of made) { if (m.fray >= 0 || m.r.archetype !== 'climb' || m.r.floating || m.t < compileLook.secs * .7) continue;
          const d = Math.hypot(z.x - m.obj.position.x, z.z - m.obj.position.z), r = Math.max(.6, m.radius), k = T.MathUtils.clamp((r * 1.05 - d) / (r * .5), 0, 1);
          if (k > 0 && m.height * k > lift) { lift = m.height * k; best = m; } }
        if (best) { if (standOn !== best) { if (!standOn) best.base = o.groundY(); else best.base = standOn.base; standOn = best; } o.lift(best.base + lift); }
        else if (standOn) { o.lift(standOn.base); standOn = null; }
      }
      // carried: along its way, up and over, then set down (or back, with nowhere to land)
      if (riding) {
        const R = riding; R.t += dt; const k = Math.min(1, R.t / R.dur), e = k * k * (3 - 2 * k);
        const p = R.back ? R.from.clone().lerp(R.to, Math.sin(e * Math.PI)) : R.from.clone().lerp(R.to, e); p.y = R.from.y + Math.sin(e * Math.PI) * R.up + (R.back ? 0 : 0);
        o.ride(p, Math.atan2(-(R.to.x - R.from.x), -(R.to.z - R.from.z)));
        const rideHeight = o.crossing ? Math.max(.05, R.m.height - .08) : .05;
        R.m.obj.position.set(p.x, p.y - rideHeight, p.z);
        if (k >= 1) { if (o.crossing) o.zip().copy(p); o.ride(null); R.m.at.copy(R.m.obj.position).setY(R.m.at.y); R.m.obj.position.y = R.m.at.y; riding = null; (R as any).then?.(); }
      }
      // seeds: shown while the line is open and a few seconds after a change
      seedsShow = Math.max(0, seedsShow - dt); const showSeeds = !o.cityDelivery && !limits && (line.isOpen || seedsShow > 0), live = made.filter(m => m.fray < 0).length, c = chest();
      seeds.forEach((s, i) => { s.visible = showSeeds; if (!showSeeds) return; const a = clock * .9 + i / D.limit * Math.PI * 2; s.position.set(c.x + Math.cos(a) * .62, c.y + .05 + Math.sin(a * 2) * .04, c.z + Math.sin(a) * .62);
        const left = i < D.limit - live; (s.material as T.ShaderMaterial).uniforms.uOpacity.value = left ? .95 : .18; s.scale.setScalar(left ? 1 : .7); });
    },
    dispose() { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', onCancel, true) /* (task PL1) */; line.dispose(); o.scene.remove(root); },
  };
  // ── (task PF1) the limits: beads, the ribbon, the ghosts (`?limits=1` on the crossing; off, none of this exists) ──
  limits = o.crossing && limitsWanted() ? buildLimits({
    root, camera: o.camera, crossing: o.crossing, zip: o.zip, chest,
    read: t => readFree(reader, t, { known }),
    preview: r => { if (!r.thing) return null; const b = buildThing(r), w = spotFor(r, b.radius); return w ? { body: b.body, at: w.at, yaw: w.yaw, height: b.height } : null; },
    crumble: m => fray(m as Made, true),
    underfoot: m => !!underfoot(m as Made),
    supported: () => { const p = o.zip(); return !!o.crossing?.onLand(p) || api.supports(p.x, p.z); },
    rescue: to => api.carry(new T.Group(), to),
    bark: (s, secs) => o.guide.bark('Zip', s, secs ?? 3),
  }) : null;
  if (limits) (window as any).__vlLimits = limits;
  // (task PF2) the city level's play owns what is said there (?play=old: the earlier making)
  play = !o.crossing && !o.lab && new URLSearchParams(location.search).get('level') === 'city' && new URLSearchParams(location.search).get('play') !== 'old' ? buildPlay({
    root, camera: o.camera, host: o.host, guide: o.guide, tier: o.tier, zip: o.zip, zipYaw: o.zipYaw, walkable: o.walkable, groundY: o.groundY, ride: o.ride, input: o.input /* (task RD1) */, solid: o.solid,
    spec: reader, buildThing: r => buildThing(r), compile: (obj, word, how) => { const c = compileObject(obj, compileLook, { word, ...how /* (task MW1) */ }); obj.userData.drawing = c; compiling.push(c); },   // (task QM2, MI1's line) `drawing`: it can be stopped half made
    line: { open: () => { if ((window as unknown as { __vlFirstAsk?: { first: boolean } | null }).__vlFirstAsk?.first) gaveAt = performance.now(); /* (task FW1) */ return openLine(false); }, get isOpen() { return line.isOpen; }, get text() { return line.text; }, setText: t => line.setText(t), close: (sent?: boolean) => line.close(sent), send: t => send(t) }, lift: o.lift,
  }) : null;
  return api;
}
export type Dream = ReturnType<typeof buildDream>;

/** the test area's settings with the dream on (main.ts: lab=utter&dream=1) */
export function dreamLabOpts(get: () => Dream | null) {
  return { spec: DREAM_WORDS, sources: DREAM_LAB_SOURCES, variant: DREAM_LAB_VARIANT, dream: get };
}
