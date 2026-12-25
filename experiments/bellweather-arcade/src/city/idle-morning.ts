// The idle morning in the running play (task IM1): when he has done nothing for a minute under Mira's last line, small turns are played round
// Zip out of worlds/first-words-idle-morning.ts, in the time kept by kit/idle-turns.ts. This finds the places in the picture, borrows the
// people through the town's life, and has Zip's own part. It takes no step of the story: it makes nothing that counts as the player's, and
// stop() gives everybody back at once.   (task IM1)
//   tick(dt)   every frame of the morning      start(id)   (a probe) one turn now, without the minute
import * as T from 'three';
import { createIdleTurns, lineSecs, type TurnFacts } from '../kit/idle-turns';
import { findPath, type Walk, type XZ } from '../kit/nav';
import { loadProp, propNow } from '../kit/kit';
import { useClipFiles } from '../people/clip-library';
import { ZIP_FORM } from '../zip-rig';
import type { Deed } from '../worlds/first-words-town';
import { IDLE_PICK, IDLE_SPEAKERS, IDLE_SPOTS, IDLE_TIMES, IDLE_TURNS, type IdleAct, type IdleBeat, type IdleTurn } from '../worlds/first-words-idle-morning';

/** what the town's life lends (src/city/town-life.ts, `idle`: asked of its owner in TASK-IM1-NOTES.md) */
export interface IdleTown {   // (task IM1)
  /** on their feet, in the picture's world, and nobody else has them now */ can(id: string): boolean;
  /** they walk these points and then do this, and go on doing it until told otherwise; no points: they do it where they are */ send(id: string, deed: Deed, path: XZ[]): boolean;
  /** they have got there */ there(id: string): boolean;
  /** the line over their head, one voice at a time */ say(id: string, text: string): void;
  /** back the way they came, to what they were doing */ home(id: string): void;
  /** back in their place at once */ give(id: string): void;
  /** their eyes, in the world */ eyes(id: string, out: T.Vector3): T.Vector3 | null;
  /** where a name leads that the town does not know */ looks: ((name: string) => T.Vector3 | null) | null;
}
/** Mira, for a glance or a hand (src/city/mira-welcome.ts: asked of its owner) */
export interface IdleMira { act(a: { clip?: string; over?: string; loop?: boolean; feel?: string; look?: () => T.Vector3 | null }): void; end(): void }   // (task IM1)
export interface IdleMorningOpts {   // (task IM1)
  scene: T.Scene; camera: T.Camera; zip: () => T.Vector3; walkable: (x: number, z: number) => boolean;
  /** where she stands */ mira: T.Object3D;
  town?: IdleTown | null; lend?: IdleMira | null;
  /** WL2's animal (src/city/ground-animal.ts); without it its turn is left out */ animal?: { visit(at: T.Vector3): void; home(): void; at?(): T.Vector3 | null } | null;
  /** one glass flower, standing on its foot; without it the row is left out */ lily?: (() => T.Object3D) | null;
}
interface Page {   // (task IM1)
  __vlRun?: { phase: string; clock?: { idle?: number; floor?: boolean; hanging?: number | null } };
  __vlMira?: { hush: boolean; lineAt: T.Vector3 };
  __vlPlay?: { hers?(f: () => void): void };
  __vlGuide?: { bark(who: string, text: string, secs?: number): number; readonly barking: boolean };
  __vlZipV3?: { feel(n: string | null, s?: number): void; act(n: string | null, o?: object): void } | null;
  __vlZipLook?: (w: T.Vector3 | null) => void;
  __vlZipNotices?: { hold?(who: string): () => void };
  __vlLeap?: { readonly up: boolean } | null;   // (task IM1) (JG1)
  __vlIdle?: unknown;
}

export function buildIdleMorning(o: IdleMorningOpts) {   // (task IM1)
  const IN = IDLE_TURNS.filter(t => IDLE_PICK.includes(t.id));   // (task IM1) (only what is picked is ever told, or fetched for)
  const W = window as unknown as Page, turns = createIdleTurns<IdleBeat>(IN, IDLE_TIMES), walk = o.walkable as Walk;
  const out = new Set<string>(), fwd = new T.Vector3(), right = new T.Vector3(), v = new T.Vector3(), eye = new T.Vector3(), zipEye = new T.Vector3(), log: { t: number; turn: string; who?: string; say?: string; did: string }[] = [];
  const person = (id: string) => id !== 'zip' && id !== 'mira' && id !== 'animal';
  let clock = 0, asked = false, animalAt: T.Vector3 | null = null, loaf: T.Object3D | null = null, stopped = false, begun = false;

  // ── what stirs that the morning's clock does not count: a jump on the spot, and looking round (a drag, the wheel). A jump ends a turn. Looking
  // round only puts the next one off: he may well be looking at whoever has just walked up ──   (task IM1)
  let own = Infinity, held: { id: number; x: number; y: number } | null = null; const looked = () => { if (!turns.playing) own = 0; };   // (task IM1) `own`: s since then
  const down = (e: PointerEvent) => { held = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, up = (e: PointerEvent) => { if (held?.id === e.pointerId) held = null; };   // (task IM1)
  const move = (e: PointerEvent) => { if (held?.id === e.pointerId && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) { held.x = e.clientX; held.y = e.clientY; looked(); } };   // (task IM1)
  function listen(on: boolean) {   // (task IM1) (it only watches: capture, passive)
    const f = on ? window.addEventListener : window.removeEventListener, c = { capture: true, passive: true };
    f.call(window, 'pointerdown', down as EventListener, c); f.call(window, 'pointermove', move as EventListener, c); f.call(window, 'pointerup', up as EventListener, c); f.call(window, 'pointercancel', up as EventListener, c); f.call(window, 'wheel', looked, c);
  }
  listen(true);   // (task IM1)

  // ── the picture: ahead is toward her; the open side is the lens's ──
  function frame() {   // (task IM1)
    const z = o.zip(); fwd.subVectors(o.mira.position, z).setY(0); if (fwd.lengthSq() < .01) fwd.set(0, 0, -1); fwd.normalize(); right.set(-fwd.z, 0, fwd.x);
    if ((o.camera.position.x - z.x) * right.x + (o.camera.position.z - z.z) * right.z < 0) right.negate();   // (task IM1) (no shared vector: a caller may be holding one)
  }
  const spot = (name: string) => { frame(); const [a, s] = IDLE_SPOTS[name], z = o.zip(); return new T.Vector3(z.x + fwd.x * a + right.x * s, z.y, z.z + fwd.z * a + right.z * s); };   // (task IM1)
  /** a name of the data as a place in the world */
  function place(name: string): T.Vector3 | null {   // (task IM1)
    const z = o.zip(); frame();
    if (name === 'mira') return eye.copy(o.mira.position).setY(o.mira.position.y + 1.45);
    if (name === 'zip') return eye.copy(z).setY(z.y + 1.35);
    if (name === 'line') return W.__vlMira ? eye.copy(W.__vlMira.lineAt) : null;
    if (name === 'animal') return o.animal?.at?.() ?? animalAt;
    if (name === 'sky') return eye.copy(z).addScaledVector(fwd, 7).setY(z.y + 9);
    if (name === 'lake') return eye.set(40, 3.2, z.z - 6);
    if (name === 'hands') return eye.copy(z).addScaledVector(fwd, .45).setY(z.y + .8);
    if (name === 'feet') return eye.copy(z).addScaledVector(fwd, .6).setY(z.y);
    return null;
  }
  if (o.town) o.town.looks = n => ['mira', 'line', 'animal', 'sky'].includes(n) ? place(n) : null;   // (task IM1)

  // ── Zip's part: on his spot, and everything taken is given back ──
  let release: (() => void) | null = null, zipLooks: string | null = null, acting = false, felt = false;
  function zipDoes(a: IdleAct) {   // (task IM1)
    const Z = W.__vlZipV3; release ??= W.__vlZipNotices?.hold?.('idle') ?? null;
    if (a.feel) { Z?.feel(a.feel, .8); felt = true; }
    if (a.clip) { Z?.act(a.clip, { loop: a.loop, speed: a.speed ?? 1, blend: .45 }); acting = true; } else if (acting) { Z?.act(null); acting = false; }
    if (a.look !== undefined) { if (!a.look && zipLooks) W.__vlZipLook?.(null); zipLooks = a.look; }
  }
  function zipFree() {   // (task IM1)
    if (acting) W.__vlZipV3?.act(null); if (felt) W.__vlZipV3?.feel(null, .8); if (zipLooks) W.__vlZipLook?.(null);
    acting = felt = false; zipLooks = null; release?.(); release = null;
  }

  // ── the turn's own things. None of them is a making of the player's ──
  const mine = (f: () => void) => { const h = W.__vlPlay?.hers; if (h) h(f); else f(); };   // (task IM1)
  const loafOff = () => { loaf?.removeFromParent(); loaf = null; };
  function prop(b: IdleBeat) {   // (task IM1)
    if (b.prop === 'loaf-on-head') mine(() => { loafOff(); loaf = propNow('loaf'); if (loaf) o.scene.add(loaf); });
    else if (b.prop === 'loaf-off') loafOff();
    else if (b.prop?.startsWith('lily') && o.lily) mine(() => { const l = o.lily!(); l.position.copy(spot('row' + b.prop!.slice(-1))); o.scene.add(l); });   // (they stay)
  }
  const deed = (a: IdleAct | undefined): Deed => ({ clip: a?.clip, over: a?.over, loop: a?.loop, feel: a?.feel, look: a?.look ?? undefined, hand: a?.hand, secs: 600, step: 0, seen: a?.seen ?? '' });   // (task IM1)

  function does(b: IdleBeat) {   // (task IM1)
    if (b.prop) prop(b);
    if (b.who === 'zip') { if (b.act) zipDoes(b.act); }
    else if (b.who === 'mira') { if (b.act) { const a = b.act; if (a.look === null) o.lend?.end(); else o.lend?.act({ clip: a.clip, over: a.over, loop: a.loop, feel: a.feel, look: a.look ? () => place(a.look!) ?? o.town?.eyes(a.look!, eye) ?? null : undefined }); out.add('mira'); } }
    else if (b.who === 'animal') { if (b.to === 'home') { o.animal?.home(); out.delete('animal'); } else if (b.to) { animalAt = spot(b.to); o.animal?.visit(animalAt); out.add('animal'); } }
    else if (b.to === 'home') { if (out.delete(b.who)) o.town?.home(b.who); }
    else if (b.to || b.act) {
      const head = b.to ? o.town?.eyes(b.who, v) : null, from: XZ | null = head ? [head.x, head.z] : null, to = b.to ? spot(b.to) : null, path = from && to ? findPath(walk, from, [to.x, to.z]) ?? [[to.x, to.z] as XZ] : [];
      // (as they let go only those who are out have anything to do)
      if (turns.letting && !out.has(b.who)) return; if (o.town?.send(b.who, deed(b.act), path)) out.add(b.who);
    }
    if (b.say) { if (person(b.who)) o.town?.say(b.who, b.say); else W.__vlGuide?.bark(IDLE_SPEAKERS[b.who], b.say, lineSecs(b.say, IDLE_TIMES)); }
  }
  /** whoever is still out goes home: walking, or (`now`) stands there at once */
  function allBack(now = false) {   // (task IM1)
    for (const id of out) { if (id === 'mira') o.lend?.end(); else if (id === 'animal') o.animal?.home(); else if (now) o.town?.give(id); else o.town?.home(id); }
    out.clear(); zipFree(); loafOff();
  }

  const facts: TurnFacts<IdleBeat> = {   // (task IM1)
    idle: 0, hanging: null, free: false, voice: false,
    arrived: b => b.who === 'animal' ? (a => !a || !animalAt || Math.hypot(a.x - animalAt.x, a.z - animalAt.z) < 1)(o.animal?.at?.())   // (it keeps .9 m from him)
      : !!o.town?.there(b.who),
    can: t => (t as IdleTurn).beats.every(b => b.who === 'zip' || (b.who === 'mira' ? !!o.lend : b.who === 'animal' ? !!o.animal : !!o.town?.can(b.who)) && (!b.prop?.startsWith('lily') || !!o.lily)),
  };
  const api = {   // (task IM1)
    tick(dt: number) {
      const R = W.__vlRun; if (stopped || dt <= 0 || !R) return; if (R.phase !== 'play') { if (begun) api.stop(); return; } begun = true;   // (task IM1) (ticked before the play begins: nothing yet)
      clock += dt; const c = R.clock; own = W.__vlLeap?.up ? 0 : own + dt; facts.idle = Math.min(c?.idle ?? 0, own); facts.hanging = c?.hanging ?? null; facts.free = !c?.floor && !W.__vlMira?.hush; facts.voice = !!W.__vlGuide?.barking;
      // (their movements and the loaf are fetched while nothing is happening yet)
      if (!asked && (facts.hanging !== null || turns.playing)) { asked = true; void useClipFiles('feel', 'cmuOther', 'cmuCrowd', 'cmuStory', 'mixamoStory', 'meshyLife', 'ual2Life'); if (IN.some(t => t.beats.some(b => b.prop === 'loaf-on-head'))) loadProp('loaf', '/props/life/').catch(() => {}); }
      const was = turns.letting, cues = turns.tick(dt, facts); if (turns.letting && !was) zipFree();
      for (const q of cues) {
        if (q.do === 'beat') { does(q.beat); log.push({ t: +clock.toFixed(1), turn: q.turn.id, who: q.beat.who, say: q.beat.say, did: q.beat.act?.seen ?? q.beat.to ?? '' }); }
        else { if (q.do === 'over') allBack(); log.push({ t: +clock.toFixed(1), turn: q.turn.id, did: q.do === 'begin' ? 'begins' : q.cut ? 'let go' : 'over' }); }
      }
      if (zipLooks) { const p = place(zipLooks) ?? o.town?.eyes(zipLooks, eye) ?? null; if (p) W.__vlZipLook?.(zipEye.copy(p)); }
      if (loaf) { const z = o.zip(); frame(); loaf.position.set(z.x, z.y + ZIP_FORM.headTop - .03, z.z); loaf.rotation.set(0, Math.atan2(fwd.x, fwd.z), 0); }
    },
    /** the Warden is coming, or the morning is over: everybody is their owner's again, now */
    stop() { if (stopped) return; stopped = true; listen(false); turns.stop(); allBack(true); if (o.town) o.town.looks = null; },
    /** (a probe) this turn now; `stirs()`: from here his stirring cuts it as it would in play */
    start(id: string) { allBack(true); turns.start(id); }, stirs() { turns.stirs(); },
    /** a turn is on: the town starts nothing of its own (`ask: false`) */ get playing() { return turns.playing; },
    get state() { return { playing: turns.playing, letting: turns.letting, told: turns.told, quiet: +turns.quiet.toFixed(1), out: [...out], idle: facts.idle, hanging: facts.hanging, free: facts.free, stopped, log }; },
  };
  W.__vlIdle = api;   // (task IM1) (probes)
  return api;
}
export type IdleMorning = ReturnType<typeof buildIdleMorning>;   // (task IM1)
