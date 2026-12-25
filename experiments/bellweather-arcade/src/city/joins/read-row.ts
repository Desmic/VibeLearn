import { readFree } from '../../kit/utter';
import { asked, readJoin, type JoinPiece, type JoinProps, type JoinRead, type JoinTable } from '../../kit/joins';

// (task JN1) A row of the wheel, read for the joins. The play, the ghost and the printed table (tools/probes/jn1-joins.mjs) all read it
// here, so what the table says is what the game asks. No scene in this file.
type Spec = Parameters<typeof readFree>[0];
export interface RowOf { word: string; kind: string; adds?: { motion?: string; props?: JoinProps } }
export interface RowRules {
  spec: Spec; known: Parameters<typeof readFree>[2] extends infer O ? O extends { known?: infer K } ? K : never : never;
  kinds: { kindOf(w: string): { kind: string }; propsOf(w: string, kind: string): JoinProps };
  /** the play's own: what a painted thing's archetype is as a kind */
  archetypeKind: Record<string, string>; movesKind: Record<string, string>;
  isMod(w: string): boolean; isThing(w: string): boolean; /** a word that is something to do with a thing (fly, grow) */ isAct(w: string): boolean;
  /** a word that stands apart (an illness, a death): no row with it in is joined, the play does what it does with it today */ isApart?(w: string): boolean;
}
export function rowReader<L>(table: JoinTable<L>, o: RowRules) {
  /** one word made alone, as the play makes it: its kind and its properties (a kite that is painted carries; the word alone does not) */
  function made(w: string): { kind: string; props: JoinProps } {
    const name = o.isThing(w) ? readFree(o.spec, w, { known: o.known }).thing ?? null : null, t = name ? (o.spec.things as Record<string, { archetype: string; moves?: string }>)[name] : null;
    const kind = (t ? t.archetype === 'carry' ? o.movesKind[t.moves ?? 'roll'] : o.archetypeKind[t.archetype] : null) ?? o.kinds.kindOf(name ?? w).kind, props = { ...o.kinds.propsOf(name ?? w, kind) };
    if (t?.archetype === 'carry') props.carries = 1; if (t?.archetype === 'span') props.spans = 1; return { kind, props };
  }
  /** a word that does something steps out of the row, unless a listed row has it for a piece here (fire and fly) */
  const inListed = (row: RowOf[], i: number) => table.joins.some(j => j.row.includes(row[i].word) && [...Array(j.row.length).keys()].some(k => i - k >= 0 && j.row.every((w, n) => row[i - k + n]?.word === w)));
  const pieces = (row: RowOf[]): JoinPiece[] => row.map((p, i) => { const mod = p.kind !== 'moment' && (o.isMod(p.word) && !o.isThing(p.word) || o.isAct(p.word) && !inListed(row, i)); return { ...p, mod, props: p.kind === 'moment' || mod ? undefined : made(p.word).props }; });
  return {
    made, pieces,
    read: (row: RowOf[]): JoinRead<L> => readJoin(table, pieces(row)),
    /** what the play hands to the joins: null when the row is one thing alone, or when its moment only moves that thing (the play does those) */
    joinOf(row: RowOf[]): JoinRead<L> | null { if (o.isApart && row.some(p => o.isApart!(p.word))) return null; const J = readJoin(table, pieces(row)); return J.word && (J.join || J.ways.length || J.doings.some(d => d.who === 'others')) ? J : null; },
    /** a listed thing by the name a player would call it (said aloud): read as its own row, so it is the same thing either way */
    named(name: string): JoinRead<L> | null { const j = table.joins.find(x => x.called === name && !x.later); return j ? readJoin(table, pieces(j.row.map(word => ({ word, kind: table.doings[word] ? 'moment' : 'word' })))) : null; },
  };
}
export { asked };
