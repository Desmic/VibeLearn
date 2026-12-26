// The morning (split from first-run.ts by task SP1; first owner: MI1): the pale figure far over the lake, and what decides when he comes.
import * as T from 'three';   // (task MI1)
import { buildMiraWelcome } from '../city/mira-welcome';   // (task MI1)
import { morningClock, type Comes, type Leaves /* (task SV1) */ } from './morning-clock';   // (task MI1)
import { COME, MORNING, MORNING_ASKED } from '../worlds/first-words-morning-clock'; import { asksHere } from './first-ask';   // (task FW1)   // (task MI1) (MORNING_BEFORE_TOWN, 50 s and 75 s, is not used any more: the town is in, so 84 and 110 hold)
import type { RunCtx } from './run-ctx';   // (task SP1)

/** (task MI1) what the morning reads and asks of the play */
export interface HisPlay { his: { made: number; acts: number; said: number; rows: number }; makingShot: boolean; riding: boolean; /** (task ST1, G-WAYBACK-2) his hands and feet on what he made */ rides?: { foot: { state: string }; feetY: number | null; letGo(): void }; page: { state: string }; pieces: { gather: { pieces: unknown[] } }; bringPage(to: () => T.Vector3): boolean; stopHalf(): boolean; settleHalf(): void; halves: { word: string }[] }   // (task MI1)

export interface RunMorning {
  playT: number;
  caught: boolean;
  thingsAt: number;
  readonly placeFar: () => void;
  /** (task MI1) Mira's minute; null until the run starts from its beginning */
  readonly welcome: ReturnType<typeof buildMiraWelcome> | null;   // (task MI1)
  readonly openWelcome: () => void;   // (task MI1)
  readonly hisPlay: () => HisPlay | null;   // (task MI1)
  readonly tickMorning: (dt: number) => void;   // (task MI1)
  /** he comes: whatever is half said or half made stops with it */   // (task MI1)
  readonly stopMorning: (why?: Comes | 'asked') => void;   // (task MI1)
  readonly comeWhy: string | null;   // (task MI1)
  readonly cutWord: string;   // (task MI1)
  /** her line has been cut (or there was none to cut) */   // (task MI1)
  cutDone: boolean;   // (task MI1)
  readonly clockSays: Record<string, unknown>;   // (task MI1)
}

export function buildMorning($: RunCtx): RunMorning {   // (task SP1)
  const NUMBERS = asksHere() ? MORNING_ASKED : MORNING;   // (task FW1)
  let playT = 0, caught = false, thingsAt = 0;
  const placeFar = () => { if (!$.W) return; $.W.root.position.set(...$.F.far.at); $.W.root.rotation.y = Math.atan2(-$.F.far.at[0], -($.F.far.at[2] - 5)); $.W.root.scale.setScalar(1); $.W.show($.F.far.show); };
  // ── (task MI1) the morning's one clock (run/morning-clock.ts): told plain facts, it says when Mira goes, when her last line hangs, when the page is brought, when he comes ──
  let welcome: ReturnType<typeof buildMiraWelcome> | null = null, clockOf: ReturnType<typeof morningClock> | null = null, rowN = 0, rowAt: number | null = null, comeWhy: string | null = null, cutWord = '', cutDone = true;   // (task MI1)
  const zipWas = new T.Vector3(1e9, 0, 0);   // (task MI1)
  const hisPlay = () => $.play() as unknown as HisPlay | null;   // (task MI1)
  const openWelcome = () => { const o = $.o; if (o.mira) welcome = buildMiraWelcome({ scene: o.scene, camera: o.camera, mira: o.mira, zip: o.zip, walkable: o.walkable, zipLook: o.zipLook, feel: o.feel }); takeUp(); /* (task SV1) */ };   // (task MI1)
  /** Continue in the morning: the clock and Mira go on from where he left. In the middle of her game (`rail`) she comes to him again */   // (task SV1)
  function takeUp() { const m = $.takeMorning(); if (!m) return; const at = m.mira;   // (task SV1)
    clockOf = morningClock(NUMBERS /* (task FW1) */, COME, { t: m.playT, own: m.own, his: m.his, done: m.done, leaves: at === 'rail' ? null : (m.leaves as Leaves | null) ?? 'latest', hung: at === 'hanging' }); if (at !== 'rail') welcome?.takeUp(at); }   // (task SV1)
  function tickMorning(dt: number) {   // (task MI1)
    const o = $.o, p = hisPlay(); if (!p) return; clockOf ??= morningClock(NUMBERS /* (task FW1) */, COME);   // (task MI1)
    const d = $.dream(), z = o.zip(), speed = dt > 0 ? Math.hypot(z.x - zipWas.x, z.z - zipWas.z) / dt : 0; zipWas.copy(z); if (p.his.rows !== rowN) { rowN = p.his.rows; rowAt = playT; }   // (task MI1)
    const seen = ($.court() as unknown as { seen?: { eyes?: unknown } } | null)?.seen, st = p.page.state;   // (task MI1)
    const S = clockOf.tick({ t: playT, text: d?.line.isOpen ? d.line.text : '', hand: welcome?.hand ?? 0, made: p.his.made, acts: p.his.acts, said: p.his.said, offWheel: rowAt === playT, gathered: p.pieces.gather.pieces.length,   // (task MI1)
      wheel: !!(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy, riding: p.riding, aloft: !!welcome?.aloft || !!p.rides && (p.rides.foot.state !== 'foot' || (p.rides.feetY ?? 0) > .3) /* (task ST1, G-WAYBACK-2) up on a rail, a bed, the stone or a thing he made, hanging on one, or in the air: the Warden waits for his feet */, still: speed < .4, shot: p.makingShot, townLens: !!seen?.eyes, rowAt, ...($.townLife?.facts ?? { askAt: null, answerAt: null, turnAt: null, want: null }) /* (task CT1) the town's wants */,   // (task MI1)
      named: !!welcome?.named, ready: !!welcome?.ready, floor: !!welcome?.floor, page: welcome?.given ? 'given' : st === 'loose' ? 'loose' : st === 'caught' ? 'caught' : 'hers', last: welcome?.last ?? 'none' });   // (task MI1)
    if (welcome) welcome.armed = clockOf.armed; if (S.mira) welcome?.setOut(); if (S.bring) p.bringPage(() => !o.mira ? $.tmp.copy(o.zip()).setY(o.zip().y + 1.1) : $.tmp.copy(o.mira.position).setY(o.mira.position.y + 1.15));   // (task MI1)
    if (S.hang) { $.townLife?.drop(); /* (task CT1) an open want is let go as her last line hangs */ welcome?.hang(); } if (S.down) welcome?.down(); if (S.comes) $.come(S.comes);   // (task MI1)
  }   // (task MI1)
  /** (a word that came whole is cut where its thing is: half of it stands on her line) */   // (task MI1)
  const stopMorning = (why?: Comes | 'asked') => { comeWhy = typeof why === 'string' ? why : 'asked'; const d = $.dream(), p = hisPlay(); p?.stopHalf(); const on = d?.line.isOpen ? d.line.text.trim() : '', half = p?.halves[0]?.word ?? ''; cutWord = welcome?.release(on || half.slice(0, Math.ceil(half.length / 2))) ?? ''; cutDone = false; };   // (task MI1)
  return {   // (task SP1)
    get welcome() { return welcome; }, openWelcome, hisPlay, tickMorning, stopMorning, get comeWhy() { return comeWhy; }, get cutWord() { return cutWord; }, get cutDone() { return cutDone; }, set cutDone(v) { cutDone = v; },   // (task MI1)
    get clockSays() { return { ...(clockOf?.counts ?? {}), says: clockOf?.says ?? null, why: comeWhy, cutWord }; },   // (task MI1)
    get playT() { return playT; }, set playT(v) { playT = v; }, get caught() { return caught; }, set caught(v) { caught = v; },
    get thingsAt() { return thingsAt; }, set thingsAt(v) { thingsAt = v; }, placeFar,
  };
}
