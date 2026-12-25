// The play's rows of pieces (split from play.ts by task SP1; first owner: AR1): a row read and made by the play's own making, and the
// arranging game it comes from.
import * as T from 'three';
import { readFree, type FreeRead } from '../kit/utter'; import { tell } from '../zp1-tells';   // (task ZP1)
import { type Props } from '../kit/word-kind';
import { buildPiecesPlace, type RowThing } from './pieces-place';
import { PLAY_ACTS } from '../worlds/first-words-play';
import type { Mods } from './play-making';   // (task SP1)
import type { PlayCtx } from './play-ctx';   // (task SP1)
import type { Thing } from './play-ctx';   // (task JN1)
import { rowReader } from './joins/read-row'; import { JOIN_TABLE, JOIN_TABLE_FIRST } from '../worlds/first-words-joins'; import { buildJoinPlace } from './join-place';   // (task JN1)
import { PLAY_ARCHETYPE_KIND, PLAY_GAP_FAR, PLAY_MOVES_KIND } from '../worlds/first-words-play';   // (task JN1)


// ── (task AG1) a row of pieces (src/city/pieces-place.ts), read and made by the play's own making: in order, the last thing
// is the head; the things before it lend it what they are; moments add what they carry; a row without a thing acts on the last made ──
export type RowPiece = { word: string; kind: string; adds?: { props?: Record<string, number> } };

export interface PlayRows {
  readonly readRow: (row: RowPiece[]) => { head: string; mods: Mods; modWords: string[]; lend: Props; lenders: string[]; acts: ("bigger" | "many" | "ride" | "smaller")[]; };
  readonly makeRow: (row: RowPiece[]) => { t: RowThing; head: string; lenders: string[]; joined?: boolean; motion?: string; } | null;
  readonly pieces: ReturnType<typeof buildPiecesPlace>;
  /** (task JN1) two things side by side make a third */
  readonly joinPlace: ReturnType<typeof buildJoinPlace>;
  /** (task JN1) what a place, the page or the shell is told of a thing: a joined one has more to answer with than it moves by */
  readonly asks: (t: Thing) => Record<string, number>;
  /** (task JN1) the name of a listed thing, said aloud: makes that thing; false when it is no such name */
  readonly makeNamed: (name: string, mods: Mods, modWords: string[]) => boolean;
  /** (task JN1) the play's clock when a row was last made */
  readonly rowAt: number;
}

export function buildRows($: PlayCtx): PlayRows {   // (task SP1)
  const o = $.o;   // (task SP1)
  function readRow(row: RowPiece[]) {
    const ws = row.filter(p => p.kind !== 'moment').map(p => p.word), modWords = ws.filter(w => $.isMod(w) && !$.isThing(w)), mods = $.modsOf(modWords);
    const ths = ws.filter(w => ($.isThing(w) || !$.isMod(w)) && !PLAY_ACTS[w]), head = ths[ths.length - 1] ?? null, lenders = ths.slice(0, -1), lend: Props = {};
    for (const w of lenders) for (const [k, x] of Object.entries($.kinds.propsOf(w, $.kinds.kindOf(w).kind))) if (x >= .5 && k !== 'weight') lend[k] = Math.max(lend[k] ?? 0, x * .85);
    for (const p of row) for (const [k, x] of Object.entries(p.adds?.props ?? {})) lend[k] = Math.max(lend[k] ?? 0, x);
    return { head, mods, modWords, lend, lenders, acts: ws.filter(w => PLAY_ACTS[w] && !$.isMod(w)).map(w => PLAY_ACTS[w]) };
  }
  // (task JN1) two things side by side make a third (city/join-place.ts); ?joins=0 turns it all off, ?joins=all lets in every listed pair and not only the first ten
  const params = new URLSearchParams(location.search), joins = params.get('joins') !== '0'; let rowAt = -1e9;
  const rows = rowReader(params.get('joins') === 'all' ? JOIN_TABLE : JOIN_TABLE_FIRST, { spec: o.spec, known: $.allKnown, kinds: $.kinds, archetypeKind: PLAY_ARCHETYPE_KIND, movesKind: PLAY_MOVES_KIND, isMod: w => !!$.isMod(w), isThing: w => !!$.isThing(w), isAct: w => !!PLAY_ACTS[w], isApart: w => $.isGrave(w) }), joinOf = (row: RowPiece[]) => joins ? rows.joinOf(row) : null;
  const joinBody = (w: string, words: string[], m: Mods) => {
    const fr = $.isThing(w) ? readFree(o.spec, [...words, w].join(' '), { known: $.allKnown }) : null;
    if (fr?.thing) { const { kind, props } = rows.made(w);
      const b = o.buildThing({ ...fr, count: 1 } as FreeRead); return { obj: b.body as T.Object3D, creature: null, radius: b.radius, height: b.height, kind, props, base: 1 }; }
    const kind = $.kinds.kindOf(w).kind, c = $.creatureFor(w, kind, m.colour, $.things.length * 7 + 7, $.isGrave(w)); return { obj: c.root as T.Object3D, creature: c, radius: c.extent.radius, height: c.extent.height, kind, props: $.kinds.propsOf(w, kind), base: Math.max(.35, Math.min(3, m.scale)) };
  };
  const joinPlace = buildJoinPlace({
    root: $.root, camera: () => o.camera, zip: o.zip, zipYaw: o.zipYaw, ground: $.g, walkable: o.walkable, phase: () => $.phase === 'all' && (window as any).__vlRun?.phase === 'scene' ? 'lost' : $.phase /* (what he made is put aside as the Warden's scene begins, before the loss itself) */, busy: () => $.hushed || $.inwardPlace.open || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene', riding: () => !!$.riding, laysBridges: () => !!($ as unknown as { ridesOn?: boolean }).ridesOn,
    things: () => $.things as any, free: t => $.riding?.t !== (t as any) && $.catcher?.t !== (t as any) && $.chaser?.t !== (t as any), body: joinBody, addThing: $.addThing as any, member: $.member as any, measure: $.measure, spot: $.spot, sideOn: $.sideOn, placed: $.placed, placeAsk: $.placeAsk as any, placeFor: $.placeFor as any, settleAt: $.settleAt as any, takeUp: $.takeUp as any, makeWay: $.makeWay as any,
    made: $.made as any, unmake: $.unmake as any, modeOf: $.modeOf as any, actOn: (t, a) => { const was = $.lastMade; $.lastMade = t as any; $.act(a); $.lastMade = was; }, startRide: (t, path, secs) => $.startRide(t as any, path, secs), compile: (obj, w) => { for (const t of $.things) for (const m of t.members) if (m.inner.children[0] === obj && $.arrive(m, t, w)) return; o.compile(obj, w); /* (task MW1) */ }, bark: (s, secs) => $.bark(s, secs ?? 3), burst: (at, n, sz, c) => $.fx.burst(at, n, sz, c),
    world: $.world, loose: $.loose, blocks: $.blocks, problems: () => $.problems as any, open: P => !$.shutIn() && $.reached(P as any), door: () => $.door, solve: ((P: any, how: string, t: any, line: string) => $.solve(P, how, t, line)) as any, far: () => { const f = new T.Vector3(...PLAY_GAP_FAR); f.y = $.g(); return f; },
  });
  function asks(t: Thing): Record<string, number> { return joinPlace.asks(t as any) ?? t.props; }   // (task JN1)
  function makeNamed(name: string, mods: Mods, modWords: string[]): boolean {   // (task JN1) said aloud it is the thing its row makes, not its letters
    const J = joins ? rows.named(name) : null; if (!J) return false;
    $.inRow = true; const t = joinPlace.make(J, mods, modWords); $.inRow = false; tell('made', { thing: t }); /* (task ZP1) */   // (asked below, once its deed is done, as a row is)
    joinPlace.ask(t as any, () => { if ($.phase === 'words') $.checkProblems(t as any); if ($.pageState === 'loose') $.checkPage(t as any); }); return true;
  }
  function makeRow(row: RowPiece[]) {
    const r = readRow(row); $.sayGen++; $.nRows++; $.rowWords = row.filter(p => p.kind !== 'moment').length; $.saidWords = row.map(p => p.word);   // (task MI1) (task CT1)
    $.saying = row.filter(p => p.kind !== 'moment').map(p => p.word).join(' ');   // (task SV1)
    if ($.phase === 'all' && (r.head || ($.lastMade && !$.lastMade.gone))) $.api.onSaid?.(row.map(p => p.word).join(' '));   // (task PL1, CR3a-05: after the seal a making with the wheel was not heard as his first words)
    $.inRow = true;   // (task PL1)
    const J = joinOf(row); rowAt = $.clock;   // (task JN1; rowAt: the morning's clock reads it)
    if (J && J.how !== 'alone') joinPlace.make(J, r.mods, r.modWords); else if (r.head) { if ($.isThing(r.head)) { const fr = readFree(o.spec, [...r.modWords, r.head].join(' '), { known: $.allKnown }); if (fr.thing) $.makePainted(fr, r.head, r.mods); else $.makeCreature(r.head, r.mods); } else $.makeCreature(r.head, r.mods); }
    const t = $.lastMade; if (!t || t.gone) { $.inRow = false; return null; }   // (task PL1)
    if (!J) for (const [k, x] of Object.entries(r.lend)) t.props[k] = Math.max(t.props[k] ?? 0, x);
    if (r.lenders.length && !J) t.label = [...r.lenders, t.label].join(' ');
    const acts = J ? J.mods.filter(w => PLAY_ACTS[w] && !$.isMod(w)).map(w => PLAY_ACTS[w]) : r.acts;   // (task JN1: a word that became part of a thing is not done to it)
    if (r.head || J) tell('made', { thing: t, row: true }); /* (task ZP1) */ for (const a of acts) $.act(a); if (J?.how === 'alone') joinPlace.others(J, t as any);
    $.inRow = false; const ask = () => { if ($.phase === 'words') $.checkProblems(t); if ($.pageState === 'loose') $.checkPage(t); };   // (task PL1, CR3a-04)
    if (acts.length) $.later(.8, () => joinPlace.ask(t as any, ask)); else joinPlace.ask(t as any, ask);   // (task PL1: asked once; what swells or multiplies is seen to first)
    return { t: t as unknown as RowThing, head: r.head, lenders: r.lenders, joined: !!J, motion: J ? joinPlace.motionOf(J) : undefined };   // (task JN1)
  }
  function rowGhost(row: RowPiece[]) {
    const r = readRow(row); if (!r.head) return null;
    { const J = joinOf(row); if (J && J.how !== 'alone') return joinPlace.ghost(J, r.mods, r.modWords); }   // (task JN1)
    const fr = $.isThing(r.head) ? readFree(o.spec, [...r.modWords, r.head].join(' '), { known: $.allKnown }) : null;
    if (fr?.thing) { const b = o.buildThing({ ...fr, count: 1 } as FreeRead); return { obj: b.body, at: $.spot(b.radius) }; }
    const c = $.creatureFor(r.head, $.kinds.kindOf(r.head).kind, r.mods.colour, 5, $.kinds.kindOf(r.head).kind === 'still' /* (task QM1, WK1-D5) */); c.root.scale.setScalar(Math.max(.35, Math.min(3, r.mods.scale))); return { obj: c.root, at: $.spot(1.2) };
  }
  const pieces = buildPiecesPlace({ root: $.root, camera: o.camera as T.PerspectiveCamera, host: o.host, zip: o.zip, zipYaw: o.zipYaw, ground: $.g, walkable: o.walkable, bark: (s, secs) => $.bark(s, secs ?? 3),
    row: { make: rw => makeRow(rw), ghost: rw => rowGhost(rw) }, things: () => $.things as unknown as RowThing[], phase: () => $.phase, words: () => [...$.met, ...$.borrowed.keys()],
    line: o.line, hushLines: () => $.trap.state === 'closed', holdBell: () => $.trap.shut, busy: () => $.hushed || !!$.riding || !!$.hop || $.inwardPlace.open || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene' });
  // (task LN1, AV4-P08: a bright light over his chest) the pictures of things he looks at fly into his chest as lights: not while the power is
  // new and his first line is read, nor in the first making's shot
  { const G = pieces.gather, tk = G.tick; let since = -99; G.tick = (dt, still, busy = false) => { const first = $.phase === 'all' && !$.regained && ($.madeCount === 0 || !!$.detail); if (first) since = $.clock; tk(dt, still, busy || $.clock - since < 1.5); }; }
  if (new URLSearchParams(location.search).get('pieces') === '0') pieces.tick = () => {};   // (A/B: the arranging game off)
  return {   // (task SP1)
    readRow, makeRow, pieces, joinPlace, asks, makeNamed, get rowAt() { return rowAt; },   // (task JN1)
  };
}
