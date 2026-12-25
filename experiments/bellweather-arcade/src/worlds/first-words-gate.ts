// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import { ladderEngine, type LadderSpec } from '../kit/ladder';

// What the Gate says when it does not open toward Mira, and the hints that follow a miss (task P1-W, priority 0; blind run 49
// put the phone down here: "it said to where exactly, a way needs a place, and nothing happened. I did it twice and got the
// same thing. I didn't know which note it wanted"). Everything is read off the Gate's own engine and its notes (data, not
// special cases): which note gave the way it took, which places its engine wavered between, which two notes agree. Each
// kind of miss has a few lines, and the Gate never says the same line twice in a row.

export interface GateNote { id: string; short: string; text: string }
type Place = { words: string[]; goal?: boolean; name: string; outcome?: string };

/** how the Gate names each note in a line (after "says", or opening a sentence) */
export const GATE_NOTE_NAMES: Record<string, string> = { mira: 'Mira\'s torn page', poster: 'the old poster', warden: 'the unsigned note', keeper: 'the keeper\'s notice', ferry: 'the ferry board', gossip: 'the tea-stall chalkboard' };
/** the Gate's lines after a miss, by kind; {way} {note} {a} {na} {b} {nb} {place} are filled from its engine and notes */
export const GATE_MISS: Record<string, string[]> = {
  one: ['One note? I open on two, pal. Rules are rules!', 'Just the one note? Two, pal. I open on two.', 'Half a clasp! Bring me a second note.'],
  aimless: ['{way}, says {note}. Up to… where? No note says where those stairs go.', '{note} gives me the way: {way}. But a way needs a place, pal.', '{way} to… the top of what? Neither note says where they lead.'],
  stammer: ['{a}, says {na}. {b}, says {nb}. My hinges hurt!', '{na} says {a}. {nb} says {b}. I can\'t go two ways, pal!', '{a}? {b}? Your notes pull two ways. My hinges hurt.'],
  partial: ['{place}, says {note}. But which way up? Half a route, pal.', 'Half a route, pal. {place}, fine, but how do I get there?', '{note} says where. Not how. Half a route!'],
  stale: ['Huh. No bridge. Old news!', 'Still no bridge, pal. That poster is from last spring.', 'Its maker unsaid the Old Bridge. Old news!'],
  decoy: ['Oops. I can\'t tell a real clue from a planted order.', 'The East Falls again. An order is an order! Even a planted one.', 'Oops. That note just tells me where to go. So I went.'],
  blank: ['This note says no way at all, pal.', 'Still nothing about a way, pal. Just gossip.', 'Gossip! Not a single way in it.'],
  vague: ['Open to… somewhere? I need a place, pal.', 'Somewhere, pal? Rules need a somewhere.', 'Open to where? Your notes don\'t say.'],
};
/** Zip's hints after a miss (a thought; no cost: the stars are unaffected), one step further each miss */
export const GATE_HINTS = {
  /** after the first miss: which kind of note is missing */
  nudge: { where: 'A way, but to where? One of the notes must say where Mira went.', how: 'A place, but which way up? One of the notes must say how to get there.', both: 'It wants two notes that agree: one that says where, one that says how.' },
  /** after the second: the board with the missing note is marked, and the arrow points at it */
  mark: 'That board, the one lit up. It has what the Gate is missing.',
  goal: 'Change your notes: the lit board has what\'s missing',
  /** after the third: plainly, which two agree */
  plain: '{where} says where. {how} says how. Those two agree!',
};

/** the phrase as the note writes it (its own capitals), else the words */
const phrase = (text: string, words: string[]) => { const re = new RegExp('\\b' + words.join('\\W+') + '\\b', 'i'), m = re.exec(text); return m ? m[0] : words.join(' '); };
/** a capital at the start of each sentence */
const cap = (s: string) => s.replace(/(^|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());

/** the Gate's notes read off its ladder: the two that open it, which of them gives the way and which the place */
export function gateFacts(ladder: LadderSpec, notes: GateNote[]) {
  const eng = ladderEngine(ladder), places = ladder.grammar.places as Place[], ids = notes.map(n => n.id);
  const win = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a, b])).find(p => eng.cast(p).outcome === 'awake') ?? [];
  const way = places.find(p => p.outcome === 'aimless')!, has = (n: GateNote, p: Place) => new RegExp('\\b' + p.words.slice(1).join('\\W+') + '\\b', 'i').test(n.text);
  const how = notes.find(n => win.includes(n.id) && has(n, way)) ?? null, where = notes.find(n => win.includes(n.id) && n !== how) ?? null;
  return { eng, places, win, how, where, way };
}
export type GateFacts = ReturnType<typeof gateFacts>;

/** the Gate's line after a cast that did not open: `n`, how many misses before; `last`, its last such line (never again) */
export function gateMissLine(F: GateFacts, outcome: string, bag: GateNote[], n: number, last = ''): string {
  const say = (kind: string, v: Record<string, string>) => {
    const L = GATE_MISS[kind] ?? GATE_MISS.vague, fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
    for (let i = 0; i < L.length; i++) { const s = fill(L[(n + i) % L.length]); if (s !== last) return cap(s); }
    return cap(fill(L[0]));
  };
  const noteFor = (p: Place) => bag.find(b => new RegExp('\\b' + p.words.slice(1).join('\\W+') + '\\b', 'i').test(b.text)) ?? null;
  const lcShort = (b: GateNote | null) => b ? GATE_NOTE_NAMES[b.id] ?? b.short : 'the note';
  // (the planted order takes over whatever else is in the satchel, one note or two: as before)
  if (outcome === 'decoy') return say('decoy', {});
  if (bag.length === 1) return say('one', {});
  if (outcome === 'aimless') { const b = noteFor(F.way); return say('aimless', { way: b ? phrase(b.text, F.way.words.slice(1)) : F.way.name, note: lcShort(b) }); }
  if (outcome === 'rises-and-hangs') {
    // the two places its engine wavered between, and the note each came from
    const fan = F.eng.fan(bag.map(b => b.id)).slice(0, 2).map(x => x[0].toLowerCase()), used = new Set<string>();
    const said = (p: Place, x: GateNote) => new RegExp('\\b' + p.words.slice(1).join('\\W+') + '\\b', 'i').test(x.text);
    const named = fan.map(w => { const ps = F.places.filter(q => q.words[1] === w).sort((a, b) => a.words.length - b.words.length);
      let p = ps[0], b: GateNote | null = null; for (const q of ps) { const x = bag.find(y => !used.has(y.id) && said(q, y)); if (x) { p = q; b = x; break; } }
      b ??= bag.find(x => !used.has(x.id)) ?? null; if (b) used.add(b.id);
      return { place: p && b ? phrase(b.text, p.words.slice(1)) : w, note: lcShort(b) }; });
    return say('stammer', { a: named[0]?.place ?? '', na: named[0]?.note ?? '', b: named[1]?.place ?? '', nb: named[1]?.note ?? '' });
  }
  if (outcome === 'partial' || outcome === 'unfinished') { const heard = F.eng.cast(bag.map(b => b.id)).heard ?? []; const p = F.places.filter(q => q.outcome === 'partial').find(q => heard.join(' ').includes(q.words.join(' '))) ?? F.places.find(q => q.outcome === 'partial')!; const b = noteFor(p);
    return say('partial', { place: b ? phrase(b.text, p.words.slice(1)) : p.name, note: lcShort(b) }); }
  return say(outcome === 'stale' || outcome === 'blank' ? outcome : 'vague', {});
}

/** which kind of note the satchel is missing after a miss: the place ('where'), the way ('how'), or both */
export function gateMissing(F: GateFacts, bag: GateNote[]): 'where' | 'how' | 'both' {
  const ids = bag.map(b => b.id), hasHow = !!F.how && ids.includes(F.how.id), hasWhere = !!F.where && ids.includes(F.where.id);
  if (bag.length === 2 && hasHow && !hasWhere && F.eng.cast(ids).outcome !== 'decoy') return 'where';
  if (bag.length === 2 && hasWhere && !hasHow && F.eng.cast(ids).outcome !== 'decoy') return 'how';
  if (bag.length === 1 && hasHow) return 'where'; if (bag.length === 1 && hasWhere) return 'how';
  return 'both';
}
/** every line the Gate can say after a miss (the voice lines list) */
export function gateMissLines(F: GateFacts, notes: GateNote[]): string[] {
  const out = new Set<string>(), bags = [...notes.map(n => [n]), ...notes.flatMap((a, i) => notes.slice(i + 1).map(b => [a, b]))];
  for (const bag of bags) { const o = F.eng.cast(bag.map(b => b.id)).outcome; if (o === 'awake') continue; let last = ''; for (let n = 0; n < 6; n++) { last = gateMissLine(F, o, bag, n, last); out.add(last); } }
  return [...out];
}
