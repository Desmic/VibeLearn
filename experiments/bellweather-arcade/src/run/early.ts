// Help in the closed shell (split from first-run.ts by task SP1; first owner: PB1): a right word he does not have yet is heard, whoever can
// lend it does, and the guess is kept.
import * as T from 'three';
import { EARLY } from '../worlds/first-words-run';
import { PLAY_SOURCES } from '../worlds/first-words-play';
import { PIECE_TRAP } from '../worlds/first-words-pieces';
import type { Directed } from '../people/real-people';
import { sfx } from '../sfx';
import type { RunCtx } from './run-ctx';   // (task SP1)

export interface RunEarly {
  readonly listen: (text: string) => void;
  readonly tickEarly: () => void;
}

export function buildEarly($: RunCtx): RunEarly {   // (task SP1)
  const o = $.o;   // (task SP1)
  // ── (task TS3) a right word he does not have yet is heard (EARLY): its letters fall as they do; when they have landed the place answers, and
  // whoever can lend it does so now. The play lends a word when he is within a source's reach (PLAY_SOURCES, read as it runs): the one who
  // answers reaches him wherever he stands ──
  for (const a of EARLY.again) if (!PLAY_SOURCES.some(s => s.id === a.id)) { const G0 = PLAY_SOURCES.find(s => s.id === 'gardener')!; PLAY_SOURCES.push({ ...G0, id: a.id, words: ['bell'], line: a.line, reach: -1 }); }   // (task TS3)
  type PlayIn = { phase: string; say(t: string): void; marks(t: string): (string | null)[] | null; kindOf(w: string): { kind: string }; blocks: [string, number, number, number][]; page: { state: string }; problems: { id: string; solved: boolean }[]; trap: { state: string; tried(at: T.Vector3, bring: boolean): void }; inward: { open: boolean }; borrowed: [string, number][] };   // (task TS3)
  let spentAt = -9; const lenders = [...new Set(EARLY.asks.flatMap(a => a.from))].map(id => PLAY_SOURCES.find(s => s.id === id)!).filter(Boolean);   // (task TS3)
  const spent = new Set<string>(); let early: { ask: typeof EARLY.asks[number]; n: number; was: number; at: number; landed: number; due: number; word: string } | null = null, answered = -99, heardBy: { root: T.Object3D; until: number } | null = null;   // (task TS3)
  const inFrom = (s: T.Vector3) => { const [x, z] = PIECE_TRAP.centre, l = Math.hypot(x - s.x, z - s.z) || 1; return new T.Vector3(s.x + (x - s.x) / l * EARLY.room.into, s.y, s.z + (z - s.z) / l * EARLY.room.into); };   // (task TS4)
  const PLACES: Record<string, [number, number]> = { dark: [1.7, -4.8], door: [2.5, -11.2] };   // (task TS3)
  // ── (task TS4, TS2-D4) and the guess itself is kept: he was right the first time, so once the very word he said has been lent to him and she has finished
  // speaking, his fallen letters loosen and it stands ("And the old bell has stopped." The bell rings.) ──
  let owed: { word: string; from: number; /** (task QM2, TS4-R2) when he said it: anything he says after that ends the guess */ said: number; who: string | null; at: 'shell' | 'dark' | 'door' } | null = null, saidAt = -99;   // (task TS4)
  let clearTill = -1, stoodAt = -1;   // (task TS4)
  const tickOwed = () => {   // (task TS4)
    if (!owed) return; const O = EARLY.owed, w = owed, p = $.play() as unknown as PlayIn & { takeUp?(): boolean; trap: { seam: T.Vector3 } };   // (task TS4)
    const over = () => $.phase !== 'after' || (w.at === 'shell' ? p.trap.state !== 'closed' : !!p.problems.find(q => q.id === w.at)?.solved);   // (task TS4)
    if (saidAt > w.said /* (task QM2, TS4-R2: was w.from, so a word said while he waited for her did not count, and his old guess came true on top of it) */ || $.t - w.from > O.last || over()) { owed = null; return; }   // (task TS4)
    const typing = !!$.dream()?.line.isOpen && !!$.dream()!.line.text.trim(), hers = w.who ? (window as unknown as { __vlGuide?: { barkOf?(who: string): string } }).__vlGuide?.barkOf?.(w.who) : '';   // (task TS4)
    if ($.t - w.from < O.after || typing || hers || !p.borrowed.some(b => b[0] === w.word)) return;   // (task TS4)
    const z = o.zip(), y = o.zipYaw(), s = w.at === 'shell' ? p.trap.seam : null, ax = z.x - Math.sin(y) * O.ahead, az = z.z - Math.cos(y) * O.ahead;   // (task TS4)
    if (s ? Math.hypot(z.x - s.x, z.z - s.z) > PIECE_TRAP.draw.by : Math.hypot(ax - PLACES[w.at][0], az - PLACES[w.at][1]) > O.near) return;   // (task TS4) (at the shell he need only stand there, whichever way he looks: it draws the thing in)
    owed = null; p.takeUp?.(); const began = $.t; $.later(O.rise, () => { if (saidAt < began && !over()) p.say(w.word); });   // (task TS4)
  };   // (task TS4)
  /** what he is about to say, before the play takes it: a word he lacks that would do here? */   // (task TS3)
  const listen = (text: string) => { if (!(early && early.ask.from.length && text.trim().toLowerCase() === early.word)) saidAt = $.t; /* (task TS4) (task QM2, TS4-R2: the same word again while he waits is the same guess) */ const p = $.play() as unknown as PlayIn | null; if (!p || (early && early.ask.from.length) || $.phase !== 'after' || p.phase === 'all' || p.inward.open || $.t - answered < EARLY.gap) return;   // (task TS3)
    const toks = text.toLowerCase().split(/\s+/).filter(Boolean), marks = p.marks(text) ?? [], z = o.zip(), shut = p.trap.state === 'closed';   // (task TS3)
    if (p.trap.state !== 'closed' && p.trap.state !== 'open') return;   // (task TS3)
    for (let i = 0; i < toks.length; i++) { if (marks[i] !== 'nonsense' /* (he has it, or it is no word of its own) */) continue; const w = toks[i].replace(/[^a-z]/g, ''), kind = p.kindOf(w).kind;   // (task TS3)
      const ask = EARLY.asks.find(a => (a.kinds.includes(kind) || a.words.includes(w)) && (a.at === 'shell' ? shut : !shut && !p.problems.find(q => q.id === a.at)?.solved && Math.hypot(z.x - PLACES[a.at][0], z.z - PLACES[a.at][1]) < EARLY.near)); if (!ask) continue;   // (task TS3)
      // the word he reached for is the one he will hear first (his own line names it), also when he stands near enough to be told without this   // (task TS3)
      { const near = (x: string) => x === w ? 0 : ask.kinds.includes(p.kindOf(x).kind) ? 1 : 2; for (const L of lenders) if (ask.from.includes(L.id)) L.words = [...L.words].sort((a, b) => near(a) - near(b)); }   // (task TS3)
      early = { ask, n: Math.min(16, marks.reduce((s, m, j) => s + (m === 'nonsense' ? toks[j].replace(/[^a-z]/g, '').length : 0), 0)), was: p.blocks.length, at: $.t, landed: -1, due: -1, word: w }; return; } };   // (task TS3)
  const tickEarly = () => {   // (task TS3)
    // nobody lends him a word before he has read her page (the play's rule), so one who goes to the gardener first stood there unanswered: the page comes to him, and then she speaks   // (task TS4)
    { const p = $.play() as unknown as (PlayIn & { trap: { bring?(): void } }) | null, z = o.zip(); if (p && $.phase === 'after' && p.trap.state === 'closed' && p.page.state === 'ground' && PLAY_SOURCES.some(s => Math.hypot(z.x - s.at[0], z.z - s.at[1]) < (s.reach ?? 1.5))) { if (stoodAt < 0) stoodAt = $.t; else if ($.t - stoodAt > EARLY.room.wait) { stoodAt = $.t; p.trap.bring?.(); } } else stoodAt = -1; }   // (task TS4)
    tickOwed(); { const lf = o.life(), T0 = ($.play() as unknown as { trap?: { state: string; seam: T.Vector3 } } | null)?.trap, on = $.phase === 'after' && (T0?.state === 'closed' || T0?.state === 'opening' || (T0?.state === 'open' && $.t < clearTill)); if (T0?.state === 'opening') clearTill = $.t + EARLY.room.after; if (lf && !!lf.clear !== on) lf.clear = on ? { at: inFrom(T0!.seam), r: EARLY.room.r } : null; }   // (task TS4)
    // shut in, the view is his own: the court's close shot of the old man (he stands where the scene leaves him) turned it away from the one way out   // (task TS3)
    if (($.play() as unknown as PlayIn | null)?.trap.state === 'closed') ($.court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(.4);   // (task TS3)
    if (heardBy && $.t > heardBy.until) { delete heardBy.root.userData.directed; heardBy = null; o.zipLook?.(null); }   // (task TS3)
    if ($.phase === 'after' && $.t - spentAt > .1) { spentAt = $.t; if (($.play() as unknown as PlayIn | null)?.page.state === 'read') { const z = o.zip(); for (const s of lenders) if (!spent.has(s.id) && Math.hypot(z.x - s.at[0], z.z - s.at[1]) <= (s.reach ?? 1.5)) spent.add(s.id); } }   // (task TS3) (they have spoken as he came near, by the play's own rule)
    if (!early) return; const p = $.play() as unknown as PlayIn, E = early, shell = E.ask.at === 'shell';   // (task TS3)
    if (E.landed < 0) {   // (task TS3) the letters down on the paving
      const bs = p.blocks.slice(-E.n), y = o.zip().y; if (!(bs.length >= E.n && $.t - E.at > .5 && bs.every(b => b[2] < y + .5)) && $.t - E.at < 2.4) return;   // (task TS3)
      E.landed = $.t; const z = o.zip(), at = bs.length ? new T.Vector3(bs.reduce((s, b) => s + b[1], 0) / bs.length, y + .3, bs.reduce((s, b) => s + b[3], 0) / bs.length) : z.clone();   // (task TS3)
      ($.court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(EARLY.hold);   // (task TS3) (the court's close shot of someone he stands near waits: the answer is seen in the player's own view)
      const unread = p.page.state !== 'read'; if (shell) p.trap.tried(at, unread); E.due = unread ? -1 : $.t + (shell ? EARLY.after.shell : EARLY.after.way); return; }   // (task TS3)
    if (E.due < 0) { if (p.page.state === 'read') E.due = $.t + EARLY.after.read; else if ($.t - E.landed > 8) early = null; return; }   // (task TS3)
    if ($.t < E.due) return; early = null; if (!E.ask.from.length) return; answered = $.t;   // (task TS3) (only the shell answered: the next word is heard at once)
    const src = E.ask.from.map(id => PLAY_SOURCES.find(s => s.id === id)).find(s => s && !spent.has(s.id)); if (!src || src.words.every(w => (p as unknown as { met: string[] }).met.includes(w) || p.borrowed.some(b => b[0] === w))) return;   // (task TS3)
    // his remark on the letters is cut short by the answer   // (task TS3)
    { (window as unknown as { __vlGuide?: { quiet?(who?: string): void } }).__vlGuide?.quiet?.('Zip'); }   // (task TS3)
    owed = src.words.includes(E.word) ? { word: E.word, from: $.t, said: E.at /* (task QM2, TS4-R2) */, who: src.kind === 'voice' ? src.who ?? null : null, at: E.ask.at } : null;   // (task TS4)
    spent.add(src.id); src.reach = 1e6; if (src.kind !== 'voice') { sfx.chime(); return; }   // (task TS3)
    // she has heard him: she looks round at him, and he at her   // (task TS3)
    let best: T.Object3D | null = null, bd = 4; o.scene.traverse(x => { if (!x.userData.person || !x.visible) return; const q = x.getWorldPosition($.tmp), d = Math.hypot(q.x - src.at[0], q.z - src.at[1]); if (d < bd) { bd = d; best = x; } });   // (task TS3)
    if (best) { if (heardBy) delete heardBy.root.userData.directed; /* (task TS4, CR3b-09) */ const b = best as T.Object3D; b.userData.directed = { look: $.zipEyes() } satisfies Directed; heardBy = { root: b, until: $.t + 5.5 }; o.zipLook?.(b.getWorldPosition(new T.Vector3()).setY(o.zip().y + 1.5)); { const q = b.getWorldPosition(new T.Vector3()); (window as unknown as { __arcade?: { seeSpeaker?(x: number, z: number): boolean } }).__arcade?.seeSpeaker?.(q.x, q.z); } /* (task QM2, CM2's line for TS4-R14: she spoke from behind the lens) */ }   // (task TS3)
  };   // (task TS3)
  return {   // (task SP1)
    listen, tickEarly,
  };
}
