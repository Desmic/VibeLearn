// The play's rows of pieces (split from play.ts by task SP1; first owner: AR1): a row read and made by the play's own making, and the
// arranging game it comes from.
import * as T from 'three';
import { readFree, type FreeRead } from '../kit/utter';
import { type Props } from '../kit/word-kind';
import { buildPiecesPlace, type RowThing } from './pieces-place';
import { PLAY_ACTS } from '../worlds/first-words-play';
import type { Mods } from './play-making';   // (task SP1)
import type { PlayCtx } from './play-ctx';   // (task SP1)


// ── (task AG1) a row of pieces (src/city/pieces-place.ts), read and made by the play's own making: in order, the last thing
// is the head; the things before it lend it what they are; moments add what they carry; a row without a thing acts on the last made ──
export type RowPiece = { word: string; kind: string; adds?: { props?: Record<string, number> } };

export interface PlayRows {
  readonly readRow: (row: RowPiece[]) => { head: string; mods: Mods; modWords: string[]; lend: Props; lenders: string[]; acts: ("bigger" | "many" | "ride" | "smaller")[]; };
  readonly makeRow: (row: RowPiece[]) => { t: RowThing; head: string; lenders: string[]; } | null;
  readonly pieces: ReturnType<typeof buildPiecesPlace>;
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
  function makeRow(row: RowPiece[]) {
    const r = readRow(row); $.sayGen++; $.nRows++; $.rowWords = row.filter(p => p.kind !== 'moment').length; $.saidWords = row.map(p => p.word);   // (task MI1) (task CT1)
    if ($.phase === 'all' && (r.head || ($.lastMade && !$.lastMade.gone))) $.api.onSaid?.(row.map(p => p.word).join(' '));   // (task PL1, CR3a-05: after the seal a making with the wheel was not heard as his first words)
    $.inRow = true;   // (task PL1)
    if (r.head) { if ($.isThing(r.head)) { const fr = readFree(o.spec, [...r.modWords, r.head].join(' '), { known: $.allKnown }); if (fr.thing) $.makePainted(fr, r.head, r.mods); else $.makeCreature(r.head, r.mods); } else $.makeCreature(r.head, r.mods); }
    const t = $.lastMade; if (!t || t.gone) { $.inRow = false; return null; }   // (task PL1)
    for (const [k, x] of Object.entries(r.lend)) t.props[k] = Math.max(t.props[k] ?? 0, x);
    if (r.lenders.length) t.label = [...r.lenders, t.label].join(' ');
    for (const a of r.acts) $.act(a);
    $.inRow = false; const ask = () => { if ($.phase === 'words') $.checkProblems(t); if ($.pageState === 'loose') $.checkPage(t); };   // (task PL1, CR3a-04)
    if (r.acts.length) $.later(.8, ask); else ask();   // (task PL1: asked once; what swells or multiplies is seen to first)
    return { t: t as unknown as RowThing, head: r.head, lenders: r.lenders };
  }
  function rowGhost(row: RowPiece[]) {
    const r = readRow(row); if (!r.head) return null;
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
    readRow, makeRow, pieces,
  };
}
