// (task SY1) One line of talk, heard whole: `readSaid(line, what stands there)` says what should happen. An answer; a change to the thing just
// made, or to one it names; more of it; a thing taken back; one or more new things, each with its own number, colour and remark, one on
// another; a turn of the sky; a doing of his; or company: nothing is made, nothing is said, he turns to whoever spoke. No scene in it, so a
// script can print it (tools/probes/sy1-said.mjs). The words are data: src/worlds/first-words-said.ts, first-words-lexicon.ts.
import { guardOf, readWords, spaceOf, type ReadWord, type UtterSpec, type WordSpec } from '../kit/utter';
import { hash, type WordKind } from '../kit/word-kind';
import { PLAY_ACTS, PLAY_NUMBERS, PLAY_STOP } from '../worlds/first-words-play';
import { KIND_LINES, NAME_LINES, NAMED, aboutWord, called, graveOf, headOf, replyTo } from '../worlds/first-words-lexicon';
import { ANSWERS, ASKING, COLOUR_NAMES, COMPANY, DESPAIR, DOINGS, GROUPS, HANDED, HERE, HOLDS, HUSHED, INSULT, MORE, NOTHING_THERE, NOT_ASKED, PARTS, PLAY_AS, SAD, SKY_AWAY, SKY_WORDS, SOFT, SORROW, STUFF_COLOUR, WORN, type SkyTurn } from '../worlds/first-words-said';

/** the same shape the play's own `modsOf` gives, and what the thing is made of */
export interface SaidMods { scale: number; colour: string | null; count: number; glow: number; float: boolean; long: boolean; tiny: boolean; material: string | null }
export interface SaidLine { text: string; direction: string }
export interface SaidThing {
  /** as it is drawn, and the space's word for it */ word: string; means: string;
  /** the catalogue's thing, when it has a painted body */ painted: string | null;
  kind: string; mods: SaidMods; /** how many */ count: number;
  /** what the play's readFree is given for a painted one */ phrase: string;
  /** the nature of each word it was made from, before any float or size (the town keeps quiet beside `still`) */ natures: string[];
  body: { plan: string; colour: string; scale: number }; puzzled: string | null;
  /** '' : nothing said */ line: SaidLine;
  /** it stands on this one of the same line, on the thing made before, or on one that stands there already */ on: number | 'last' | There | null;   // (task SY1, B1-03)
  /** it is doing this */ doing: string | null; /** sad: it walks low */ low: boolean;
}
/** (task SY1, B1-03) a thing that stood there before the line, by its name ("the cat"); `worn`: what goes on it is worn */
export interface There { there: string; worn: boolean }
export interface Standing { word: string; means?: string; painted?: boolean; count?: number; /** one of its words only stands there */ still?: boolean }
export interface SaidContext {
  /** what he made last, if it still stands, and all that stands (oldest first) */ last?: Standing | null; standing?: Standing[];
  /** the thing that went last, and how long ago (s) */ gone?: { word: string; ago: number } | null;
  /** the turn of the sky that is on */ sky?: SkyTurn | null;
  /** seconds since a line was met without a word */ quietAgo?: number | null;
  /** the line said just before (some 20 s at most) */ before?: string | null;
  /** how often he has said this line */ heard?: (line: string) => number;
  /** puzzled ones met so far */ puzzled?: number;
}
export type Said = { why: string } & (
  | { do: 'nothing' }
  | { do: 'company'; line: SaidLine }
  /** a word that only stands there is left as it stands: not coloured, copied, dressed, swapped or set dancing. `quiet`: a grave or a sad one */
  | { do: 'left'; target: string; quiet: boolean }
  | { do: 'answer'; line: SaidLine }
  | { do: 'change'; target: string | null; colour: string | null; material: string | null; act: 'bigger' | 'smaller' | 'ride' | null; float: boolean; glow: number }
  | { do: 'more'; target: string | null; /** how many more; null: as many as there may be */ n: number | null; colour: string | null; line: SaidLine }
  | { do: 'undo'; target: string | 'last' | 'all' | null; line: SaidLine }
  | { do: 'doing'; doing: string; who: 'zip' | 'last'; /** the thing that does it, when it was named */ target: string | null; line: SaidLine }
  | { do: 'sky'; turn: SkyTurn | null; colour: string | null; line: SaidLine }
  | { do: 'make'; things: SaidThing[]; /** the last thing goes onto this one */ lastOn: number | There | null; /** things that stood there already, set on something (B1-03) */ moved?: { word: string; on: number | 'last' | There }[]; /* (task SY1) */ /** the last thing becomes this */ instead: boolean; name: string | null; sky: { turn: SkyTurn; colour: string | null } | null });

const NONE: SaidLine = { text: '', direction: '' };
const set = (s: string) => new Set(s.split(',')), CAT = new Set(PARTS), WEAR = new Set(WORN), HOLD = new Set(HOLDS), PLACE = new Set(HERE);
const PEOPLE = new Set(NAMED.filter(r => /(^|,)mira(,|$)/.test(r[2])).flatMap(r => r[2].split(',')));
const skies = new Map(Object.entries(SKY_WORDS).flatMap(([k, l]) => l.split(',').map(w => [w, k as SkyTurn] as const))), away = set(SKY_AWAY);
const doings = new Map(Object.entries(DOINGS).flatMap(([k, d]) => d.words.split(',').map(w => [w, k] as const)));
const answers = new Map(Object.entries(ANSWERS).flatMap(([l, a]) => l.split(',').map(w => [w, a] as const))), company = COMPANY.map(p => new RegExp(p)), asking = new RegExp(ASKING), handed = new RegExp(HANDED);
/** the line in small letters, one space between words, its commas heard as "and" */
export const plainLine = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[’'‘]/g, '').replace(/[,;&+\n]+/g, ' and ').replace(/[^\p{L}\p{M}\p{N}\p{Extended_Pictographic}\u200d\ufe0f]+/gu, ' ').trim();
const MANNERS = /^(?:(?:hey|ok|okay|oh|um|uh|so|now|well|and|then|please|zip|just|hello|hi)\s+)+(?=\S)/, TAIL = /\s+(?:please|zip|now|thanks|thank you|for me|pls|plz)$/;
const ASK_YOU = /^(?:can you|could you|would you|will you|i want you to|lets|let us|try to|go and|you can)\s+(?=\S)/;
const REL: Record<string, 'on' | 'in' | 'with' | 'by'> = { on: 'on', onto: 'on', riding: 'on', atop: 'on', upon: 'on', in: 'in', inside: 'in', into: 'in', with: 'with', wearing: 'with', and: 'by', plus: 'by', then: 'by', by: 'by', near: 'by', beside: 'by', behind: 'by', under: 'by', over: 'by', above: 'by', below: 'by', around: 'by', at: 'by', next: 'by', chasing: 'by', holding: 'by', from: 'by', of: 'by', carrying: 'by', eating: 'by', between: 'by' };
const COPULA = set('is,are,was,that,which,looks,its,whos'), NOT = set('not,no,without,dont,never'), FIRST = /\b(i|im|ive|id|ill|me|my|mine|myself|ourselves)\b/, NAMING = /^(?:(?:hi|hello|hey)\s+)?(?:my name is|my names|my name|the names|call me|people call me|everyone calls me|you can call me|i am called|im called)\s+(.+)$/;

export function saidReader(spec: UtterSpec, kinds: WordKind) {
  const D = spec.dream!, space = spaceOf(D), fillers = new Set([...D.fillers, ...PLAY_STOP]), lex = (w: string): WordSpec | undefined => Object.hasOwn(spec.lexicon, w) ? spec.lexicon[w] : undefined;
  const isThing = (w: string) => lex(w)?.kind === 'thing', dims = space.dims;
  const nearestOf = (dim: string, among: string[]) => (w: string) => { const v = space.vector(w); if (!v || v[dims.indexOf(dim)] < .6) return null; const r = space.nearest(w, among); return r && r.score > .72 ? r.word : null; };
  const colourLike = nearestOf('colour', Object.keys(spec.lexicon).filter(w => spec.lexicon[w].kind === 'colour')), sizeLike = nearestOf('size', Object.keys(spec.lexicon).filter(w => spec.lexicon[w].kind === 'size'));
  const TAILS = set('moon,hat,ball,tree,house,bridge');
  interface Mod { colour?: string; scale?: number; count?: number; glow?: number; float?: boolean; long?: boolean; tiny?: boolean; material?: string; word?: string }
  /** what a word changes about a thing, or null: it changes nothing */
  function modOf(r: ReadWord): Mod | null {
    const w = r.means, l = lex(r.word) ?? lex(w);
    if (COLOUR_NAMES[w] && l?.kind !== 'colour') return { colour: COLOUR_NAMES[w] };
    if (PLAY_NUMBERS[w]) return { count: PLAY_NUMBERS[w] }; if (/^\d+$/.test(w)) return { count: Math.min(MORE.most, Math.max(1, +w)) }; if (w === 'one' || w === 'single') return null;
    if (!l) { const c = colourLike(w); if (c) return modOf({ ...r, word: c, means: c }); const s = PLAY_ACTS[w] && w !== 'enormous' && w !== 'massive' && w !== 'gigantic' && w !== 'colossal' ? null : PLAY_ACTS[w] === 'bigger' ? 'huge' : sizeLike(w); return s ? modOf({ ...r, word: s, means: s }) : null; }
    const word = lex(r.word) ? r.word : w;
    if (l.kind === 'colour') return { colour: l.colour, word }; if (l.kind === 'number') return { count: l.count, word }; if (l.kind === 'material') return { material: l.material, word };
    if (l.kind === 'size') return { scale: l.scale, long: word === 'long', tiny: word === 'tiny' || l.scale < .6, word }; if (l.kind === 'glow') return { glow: l.glow, word }; if (l.kind === 'float') return { float: true, word };
    return l.kind === 'facing' ? { word } : null;
  }
  const blank = (): SaidMods => ({ scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false, material: null });
  function modsFrom(ms: Mod[]): SaidMods { const m = blank(); for (const x of ms) { if (x.colour) m.colour = x.colour; if (x.scale) m.scale *= x.scale; if (x.count) m.count = Math.max(m.count, x.count); if (x.glow) m.glow = Math.max(m.glow, x.glow); if (x.float) m.float = true; if (x.long) m.long = true; if (x.tiny) m.tiny = true; if (x.material) m.material = x.material; } return m; }
  const isDoing = (r: ReadWord) => headOf([{ means: '\u0000' }, r]) !== r, sad = (r: ReadWord) => SAD.has(r.means) || SAD.has(r.word), grave = (r: ReadWord) => !lex(r.word) && kinds.kindOf(r.means).kind === 'still';
  const unknown = (r: ReadWord) => !lex(r.word) && !space.has(r.means) && !space.piece(r.means);
  const ARCH: Record<string, string> = { span: 'bridges', light: 'lights', climb: 'climbs', sound: 'rings' }, MOVES: Record<string, string> = { fly: 'flies', float: 'floats', roll: 'carries' };
  const natureOf = (r: ReadWord) => { const p = lex(r.word); if (p?.kind === 'thing') { const t = spec.things[p.thing]; return (t.archetype === 'carry' ? MOVES[t.moves ?? 'roll'] : ARCH[t.archetype]) ?? kinds.kindOf(p.thing).kind; } return kinds.kindOf(r.word).kind; };
  /** what standing thing a word names, the newest first */
  const named = (r: ReadWord | undefined, c: SaidContext) => r ? [...c.standing ?? []].reverse().find(s => s.word === r.word || s.word === r.means || s.means === r.means || s.word.endsWith(' ' + r.word)) ?? null : null;
  /** a standing word nothing is done to (a death, an illness, a faith, a people, a sorrow) */
  const meansOf = (s: Standing) => s.means ?? s.word, solemn = (s: Standing) => !!graveOf(meansOf(s)) || SAD.has(meansOf(s)), stands = (s: Standing | null | undefined): boolean => !!s && (!!s.still || solemn(s) || !s.painted && kinds.kindOf(meansOf(s)).kind === 'still');   // (mend 25 Dec)
  const leave = (s: Standing): Said => ({ do: 'left', target: s.word, quiet: solemn(s), why: 'a word that is left as it stands' });

  // ── the things of a line ──
  interface Part { r: ReadWord; mods: Mod[]; natures: string[]; on: number | 'last' | null; doing: string | null; several: boolean; group: number | null; /** a grave word stood beside it ("dead hamster"): the two are lettered together */ grave: { word: string; means: string } | null }
  function partsOf(reads: ReadWord[]) {
    const out: Part[] = []; let mods: Mod[] = [], rel: 'on' | 'in' | 'with' | 'by' | null = null, copula = false, skip = false, group: number | null = null, doing: string | null = null, cur = -1, lastSeen = false, lastOn: number | null = null, sky: { turn: SkyTurn; colour: string | null } | null = null, skyWord: ReadWord | null = null;
    const alive = (r: ReadWord) => { const k = natureOf(r); return (k === 'follows' || k === 'flies') && (kinds.propsOf(r.means, k).alive ?? 0) >= .7 && (isThing(r.word) || space.kind(r.means) !== null); };
    const takeSky = () => { if (skyWord) { sky = { turn: skies.get(skyWord.means) ?? skies.get(skyWord.word)!, colour: modsFrom(mods).colour }; mods = []; skyWord = null; } };
    for (const r of reads) {
      const w = r.means;
      if (w === 'it' || w === 'them' || (w === 'this' && !out.length)) { if (rel === 'on' || rel === 'in' || rel === 'with') { if (cur >= 0) out[cur].on = 'last'; } else lastSeen = true; continue; }
      if (NOT.has(w)) { skip = true; continue; }
      if (REL[w] && !lex(w)) { takeSky(); const R = REL[w]; if (!(w === 'and' && (cur < 0 || mods.length))) rel = R; else rel ??= cur >= 0 ? R : null; copula = false; continue; }
      if (COPULA.has(w)) { copula = true; continue; }
      if (Object.hasOwn(GROUPS, w) && !(w === 'some')) { group = GROUPS[w]; continue; } if (w === 'some') continue;
      const m = modOf(r) ?? (/^(bigger|biggest|larger|largest)$/.test(w) ? { scale: 1.8 } : /^(smaller|smallest)$/.test(w) ? { scale: .5, tiny: true } : null); /* (task SY1, B1-04) "a bigger kite" is a big one */ if (m) { if (skip) { skip = false; continue; } if (copula && cur >= 0) out[cur].mods.push(m); else mods.push(m); continue; }
      if (fillers.has(w) && !isThing(r.word)) continue;
      if (skip) { skip = false; continue; }
      if (doings.has(w) && (cur >= 0 || reads.length > 1)) { if (cur >= 0 && !rel) out[cur].doing = doings.get(w)!; else doing = doings.get(w)!; continue; }
      if (cur >= 0 && !rel && (isDoing(r) || unknown(r) || /ing$/.test(w)) && !isThing(r.word)) { out[cur].natures.push(kinds.kindOf(w).kind); continue; }   // ("a dog running", "a bird zorbles")
      if ((PLACE.has(w) || PLACE.has(r.word)) && rel && cur >= 0) { rel = null; continue; }
      if (skies.has(w) || skies.has(r.word)) { takeSky(); skyWord = r; rel = null; continue; }
      const own: string[] = []; if (skyWord) { own.push(kinds.kindOf(skyWord.means).kind); skyWord = null; }   // ("a rain cloud" is a cloud)
      if (cur >= 0 && rel === 'with' && (CAT.has(w) || CAT.has(r.word))) { rel = null; mods = []; continue; }
      // two nouns side by side are one thing, the second ("coffin cake"); two animals are two
      const joined = cur >= 0 && !rel && !(alive(out[cur].r) && alive(r)), was = joined ? out.pop()! : null;
      if (was) { const l = lex(was.r.word), pair = l?.kind === 'thing' && (l.asMaterial || D.descriptions?.materials[was.r.word]?.[r.word]); if (pair) was.mods.push({ word: was.r.word }); own.push(...was.natures); mods = [...was.mods, ...mods]; }
      const p: Part = { r, mods, natures: [...own, natureOf(r)], on: null, doing, several: r.several || group !== null, group: group || null, grave: null }; mods = [];
      if (was && (was.grave || graveOf(was.r.means) || graveOf(r.means))) p.grave = { word: `${was.grave?.word ?? was.r.word} ${r.word}`, means: was.grave?.means ?? (graveOf(was.r.means) ? was.r.means : r.means) };
      doing = null; group = null; copula = false;
      const from = was ? out.length - 1 : cur; if (was) { p.on = was.on; p.several ||= was.several && !r.several; p.group ??= was.group; if (!r.several && was.r.several) p.several = was.group !== null; }
      out.push(p); cur = out.length - 1;
      if (!was) { if ((rel === 'on' || rel === 'in') && from >= 0 && (rel === 'on' || HOLD.has(w))) out[from].on = cur; else if (rel === 'with' && from >= 0 && (WEAR.has(w) || WEAR.has(r.word))) p.on = from; else if ((rel === 'on' || rel === 'in') && from < 0 && lastSeen) lastOn = cur; }
      rel = null;
    }
    takeSky(); if (cur >= 0 && mods.length) { out[cur].mods.push(...mods); mods = []; } if (cur >= 0 && group !== null) { out[cur].several = true; out[cur].group = group || null; }
    const parts = out.slice(0, 4), kept = (n: number | 'last' | null) => typeof n === 'number' && n >= parts.length ? null : n; for (const p of parts) p.on = kept(p.on);   // (task SY1, B1-01) four things of a line are made: none of them stands on a fifth
    return { parts, mods, sky: sky as { turn: SkyTurn; colour: string | null } | null, lastSeen, lastOn: kept(lastOn) as number | null, doing };   // (task SY1, B1-01)
  }
  const say = (text: string, direction: string): SaidLine => ({ text, direction });
  /** a line he has said is not said again: the kind's next one, or nothing */
  function fresh(line: SaidLine, r: ReadWord, kind: string, many: boolean, c: SaidContext): SaidLine {
    if (!line.text || !c.heard?.(line.text.replace(/^[^.!?…]*/, ''))) return line; const K = KIND_LINES[kind]; if (!K) return NONE;
    const L = (many ? K.many : K.one).find(t => !c.heard!(t.replace('{A}', ''))); return L ? say(L.split('{A}').join(called(r.word, r.means, many)).split('{w}').join(r.word), '') : NONE;
  }
  function thingOf(p: Part, c: SaidContext, hush: boolean): SaidThing {
    let r = p.r; const tail = !p.grave && r.word.includes(' ') && !isThing(r.word) && kinds.kindOf(r.word).kind !== 'still' ? r.word.split(' ').at(-1)! : ''; if (TAILS.has(tail) && isThing(tail)) r = { ...r, word: tail }; if (p.grave) r = { ...r, ...p.grave };
    const mods = modsFrom(p.mods), painted = isThing(r.word) ? (lex(r.word) as { thing: string }).thing : null, own = p.grave ? 'still' : natureOf(r), kind = own === 'still' ? own : mods.float && own !== 'flies' ? 'floats' : own, low = sad(r);
    const about = aboutWord({ ...r, several: p.several, count: Math.max(mods.count, r.count, p.group ?? 1) }, own, c.puzzled ?? 0), count = Math.max(1, Math.min(MORE.most, about.several)); mods.count = count; if (mods.material && !painted && !mods.colour) mods.colour = STUFF_COLOUR[mods.material] ?? null;
    let line = say(about.line, about.direction); if (painted && !about.own) line = count === 1 && spec.lines['made-' + painted] ? say(spec.lines['made-' + painted], '') : NONE;
    if (!about.own || c.heard?.(line.text)) line = c.heard?.(line.text) && about.own ? NONE : fresh(line, r, own, count > 1, c);
    const natures = p.grave ? ['still'] : low ? [...p.natures, 'still'] : p.natures, grave = graveOf(r.means); if (grave) Object.assign(mods, blank()); else if (own === 'still') Object.assign(mods, blank(), { count }); if (hush || low || SOFT.has(r.means) && !painted || (p.natures.length > 1 && p.natures.includes('still'))) line = NONE;
    return { word: painted ?? r.word, means: r.means, painted, kind: grave ? 'still' : kind, mods, count: grave ? 1 : count, phrase: [...p.mods.map(m => m.word).filter(w => w && lex(w)?.kind !== 'number'), painted ? r.word : ''].filter(Boolean).join(' '), natures, body: about.body, puzzled: about.puzzled, line, on: p.on, doing: natures.includes('still') ? null : p.doing, low };
  }

  // ── the line ──
  return function readSaid(text: string, c: SaidContext = {}): Said {
    if (guardOf(spec, text)) return { do: 'nothing', why: 'the guard' };
    if (c.before && guardOf(spec, c.before + ' ' + text) === 'quiet') return { do: 'nothing', why: 'the guard, over two lines' };
    const whole = plainLine(text); if (!whole) return { do: 'nothing', why: 'no words' };
    let core = whole.replace(MANNERS, ''); for (let i = 0; i < 2; i++) core = core.replace(TAIL, ''); const asked = core.replace(ASK_YOU, ''), hushed = c.quietAgo != null && c.quietAgo < HUSHED, last = c.last ?? null;
    const quiet = (why: string): Said => ({ do: 'company', why, line: NONE });
    const once = (a: [string, string][]): SaidLine => { const l = a.find(([t]) => !t || !c.heard?.(t)); return l ? say(l[0], l[1]) : NONE; };

    // his name, or somebody's
    const nm = NAMING.exec(whole);
    if (nm) { const ws = nm[1].split(' '), reads = readWords(spec, nm[1]); if (company.some(p => p.test(whole)) || ws.length > 3 || INSULT.has(nm[1]) || ws.some(w => INSULT.has(w)) || /\b(?:people|everyone) calls? me\b/.test(whole) && reads.some(r => !unknown(r) && !PEOPLE.has(r.means)) || reads.some(r => sad(r) || grave(r) || fillers.has(r.means))) return quiet('a name that is none'); return nameSaid(text, ws, hushed); }
    { const m = /^(?:im|i am|its|it is|this is)\s+(\S+)$/.exec(core); if (m && !company.some(p => p.test(whole))) { const r = readWords(spec, m[1])[0], raw = text.trim().replace(/[.!?]+$/, '').split(/\s+/).at(-1) ?? ''; if (r && (PEOPLE.has(r.means) || (unknown(r) && !fillers.has(r.word) && /^\p{Lu}\p{Ll}+$/u.test(raw)))) return nameSaid(text, [m[1]], hushed); } }

    // what is met without a word comes before anything that could answer it
    const reads0 = readWords(spec, core), ask = asking.exec(core), first = FIRST.test(core), heavy = reads0.some(r => sad(r) || grave(r)), bare = reads0.filter(r => !fillers.has(r.means));
    const hail = whole.replace(TAIL, ''), plainAnswer = answers.get(whole) ?? answers.get(hail) ?? answers.get(core) ?? null, reply = replyTo(whole) ?? replyTo(hail) ?? replyTo(core);   // (the whole line first: "hi zip" is a hello)
    // the sky let go
    const skyOf = (s: string) => { const w = s.replace(/^(?:(?:the|a|an|some|that|this)\s+)+/, ''); return skies.get(w) ?? null; };
    if (c.sky && (/^(stop|enough|stop it|no more)$/.test(core) || (c.sky !== 'music' && away.has(core.replace(/^(?:make it|let there be|bring back|bring|its|the)\s+(?:the\s+)?/, ''))))) return { do: 'sky', turn: null, colour: null, why: 'the sky let go', line: NONE };
    if (!plainAnswer && company.some(p => p.test(core) || p.test(whole))) return quiet('a parting, or what is over');
    if (!plainAnswer && bare.length > 1 && reads0.some(r => graveOf(r.means)) && /\b(?:is|are|was|were|has|have|had|got|gets|die|dies|died|passed away|passed on|just)\b/.test(core)) return quiet('a death, told');
    if (!plainAnswer && (DESPAIR.has(core.replace(/^(?:a|an|the|my|so|very|just)\s+/, '')) || bare.length === 1 && sad(bare[0]) && kinds.kindOf(bare[0].means).kind === 'confused')) return quiet('a word about whoever says it');
    if (bare.length === 1 && set(SORROW.words).has(bare[0].means) && !first) { const g = c.gone && c.gone.ago < SORROW.within && !hushed ? c.gone : null; if (g) return { do: 'company', why: 'a sad word, and something has just gone', line: say(SORROW.line.replace('{A}', called(g.word)), SORROW.direction) }; }
    if (first && !plainAnswer && !reply) {
      const as = /^(?:i am|im) (?:a |an |the )?(\S+)$/.exec(core); if (as && PLAY_AS.includes(as[1])) { const P = partsOf(readWords(spec, as[1])).parts; if (P.length) return { do: 'make', things: [thingOf(P[0], c, true)], lastOn: null, instead: false, name: null, sky: null, why: 'playing at it' }; }
      const mine = /^my (.+)$/.exec(core), things = ask || mine ? partsOf(readWords(spec, (ask?.[1] ?? mine![1]).replace(/^to /, ''))) : null;
      const makes = things && !things.parts.some(p => NOT_ASKED.includes(p.r.means) || NOT_ASKED.includes(p.r.word)) && (things.parts.length || things.sky) && !(ask && /^(to|i|that|was|were|had|could|would|you|he|she|they|we)\b/.test(ask[1])) && !things.parts.some(p => unknown(p.r) && things.parts.length === 1 && core.split(' ').length > 5);
      const doing = /^(?:.*\b)(?:dance|sing|jump)\b.*\b(?:me|my)\b/.test(core) || /^i want to (dance|sing|jump)$/.test(core), onIt = !!last && /^(?:make|give|bring|turn|take|let|show) .*\b(it|more)\b/.test(core);
      if (heavy || !(makes || doing || onIt || /^give me (more|another)/.test(core) || UNDO.test(core))) return quiet('something about oneself');
    }
    if (plainAnswer || reply) { if (hushed) return quiet('an answer, too soon after'); const a = plainAnswer ? once(plainAnswer) : c.heard?.(reply!.text) ? NONE : say(reply!.text, reply!.direction); return { do: 'answer', why: plainAnswer ? 'an answer' : 'the lexicon’s answer', line: a }; }

    // a thing taken back
    const goes = /^make (.+) go$/.exec(core), un = goes && !skyOf(goes[1]) ? null : UNDO.exec(core);   // (task SY1, B1-02) "make it go" sets it going; only a sky is made to go
    if (un) {
      const rest = (un.slice(1).find(Boolean) ?? '').replace(/^(?:(?:the|a|an|my|that|this|all|all the|those|these|of)\s+)+(?=\S)/, '').trim(), sk = skyOf(rest); if (sk) return c.sky ? { do: 'sky', turn: null, colour: null, why: 'the sky let go', line: NONE } : { do: 'nothing', why: 'no such sky' };
      if (/^stop\b/.test(core)) return quiet('stop, and nothing to stop');
      if (/^(all|everything|them all|all of it|all of them|all)$/.test(rest)) return { do: 'undo', target: c.standing?.length ? 'all' : null, why: 'all of it back', line: NONE };
      const t = !rest || /^(it|that|this|last|one|last one|them|away|back|thing|last thing)$/.test(rest) ? (last ? 'last' as const : null) : named(readWords(spec, rest).filter(r => !fillers.has(r.means) && !modOf(r)).at(-1), c)?.word ?? null;
      if (t || !/^no\b/.test(core)) return { do: 'undo', target: t, why: t ? 'taken back' : 'nothing there to take back', line: t || hushed || c.heard?.(NOTHING_THERE.undo[0]) ? NONE : say(...NOTHING_THERE.undo) };
    }

    // a turn of the sky, asked for by itself
    { const m = /^(?:(?:let it|make it|make|let there be|let the|bring|bring on|start|play|give me|i want|i need|we need|more|some|a|an|the|it is|its|can we have|put on|turn on|cue)\s+)*(.+?)(?:\s+(?:fall|falls|falling|come|comes|down|time|again|outside|blow|blows|blowing|playing|play|begin))*$/.exec(asked), rs = m ? readWords(spec, m[1]).filter(r => !['the', 'a', 'some'].includes(r.means)) : [], h = rs.at(-1), turn = m && h ? skies.get(m[1]) ?? skies.get(h.word) ?? skies.get(h.means) ?? (/^(dark|darker)$/.test(m[1]) && /^(make|let)/.test(asked) ? 'night' as const : null) : null;
      if (turn && (skies.has(m![1]) || rs.length === 1 || rs.slice(0, -1).every(r => modOf(r)))) { const own = aboutWord({ word: turn, means: turn, several: false, count: 1 }, kinds.kindOf(turn).kind); return { do: 'sky', turn, colour: modsFrom(rs.slice(0, -1).map(r => modOf(r)!)).colour, why: 'the sky', line: hushed || !own.own || c.heard?.(own.line) ? NONE : say(own.line, own.direction) }; } }

    // a doing of his, or of the thing
    { const m = /^(?:do a |do the |have a |a )?(.+?)(?: zip| for me| with me| with us| again| a song| me a song| something| high| higher| around)*$/.exec(asked.replace(/^i want to |^zip /, '')), d = m ? doings.get(m[1]) ?? doings.get(asked) : null; if (d) return { do: 'doing', doing: d, who: 'zip', target: null, why: 'his own', line: hushed ? NONE : once(DOINGS[d].lines) };
      const it = /^(?:make|let|have|get) (.+?) (\S+)$/.exec(asked), e = it ? doings.get(it[2]) : null, own = !!it && /^(it|them|that|this)$/.test(it[1]), who = !it ? null : own ? last : named(readWords(spec, it[1]).at(-1), c); if (e && who) return stands(who) ? leave(who) : { do: 'doing', doing: e, who: 'last', target: own ? null : who.word, why: 'the thing does it', line: NONE }; }

    // "it": the thing just made, or one that stands there and is named
    const reads = readWords(spec, ask ? ask[1] : asked), it = reads.some(r => /^(it|that|this|them|these|those)$/.test(r.means)), become = /\b(?:turn|change|make) (?:it|that|this|them) (?:into |in to )?(?:a|an|the)?\b/.test(asked);
    { const ms: Mod[] = [], acts: string[] = [], rest: ReadWord[] = []; let more: number | null | undefined, target: Standing | null = null, number = 0;
      for (const r of reads) { const w = r.means;
        if (/^(more|again)$/.test(w) || /^(more|again)$/.test(r.word)) { more ??= w === 'again' ? 1 : MORE.some; continue; } if (w === 'another') { more = 1; continue; } if (/^(many|lots|loads|hundred|hundreds|thousand|flock|swarm|herd|multiply|tons)$/.test(w)) { more = null; continue; }
        const a = PLAY_ACTS[w]; if (a && !(lex(w) && w !== 'tiny' && w !== 'huge' && w !== 'giant')) { acts.push(a); continue; } if (/^(big|small|smaller|larger|tall|taller|long|longer|short|shorter)$/.test(w)) { acts.push(/^(small|short)/.test(w) ? 'smaller' : 'bigger'); continue; }
        const m = modOf(r); if (m) { if (m.count) number = m.count; else ms.push(m); continue; }
        if (w === 'one' && more !== undefined) { more = 1; continue; } if (/^(one|ones|turn|paint|colour|color|change|dye|even|much|bit|little|lot|of|it|glow|shine|colored|coloured|become|get|thing|than)$/.test(w) || (fillers.has(w) && !isThing(r.word))) { if (w === 'glow' || w === 'shine') ms.push({ glow: 1 }); continue; }
        const t = named(r, c); if (t && !target) { target = t; continue; } rest.push(r); }
      const saysThe = /\b(the|my|that|this)\b/.test(asked) || /^(make|turn|paint|colour|color|dye|ride)\b/.test(asked), about = target ?? last, one = /\b(a|an|another) (?:\S+ )*one\b/.test(asked);
      if (!rest.length && (more !== undefined || one) && !(more === null && target && !it && !last)) {
        if (!about) { if (!reads.some(r => modOf(r) || (!fillers.has(r.means) && !PLAY_ACTS[r.means] && r.means !== 'another'))) return { do: 'answer', why: 'more of nothing', line: hushed || c.heard?.(NOTHING_THERE.more[0]) ? NONE : say(...NOTHING_THERE.more) }; }
        else if (stands(about)) return leave(about); else return { do: 'more', target: target?.word ?? null, n: one ? 1 : more === null ? null : number || (more ?? 1), colour: modsFrom(ms).colour, why: 'more of it', line: NONE };
      }
      if (!rest.length && !about && !target && acts.length && !ms.length) return { do: 'answer', why: 'a change, and nothing to change', line: NONE };   // (task FW1, G-ANSWER-3) he looks round for the thing (talk.ts); the quiet is for sorrow
      if (!rest.length && about && (ms.length || acts.length || (number && it)) && (!target || saysThe)) {
        if (stands(about) && !(acts.at(-1) === 'ride' && !ms.length) /* (task ST4, W1226-ST4-14) "ride": what stands there cannot carry him, but another may */) return leave(about);
        if (number > 1 && !ms.length && !acts.length) return { do: 'more', target: target?.word ?? null, n: Math.max(1, number - (about.count ?? 1)), colour: null, why: 'so many of it', line: NONE };
        const m = modsFrom(ms); return { do: 'change', target: target?.word ?? null, colour: m.colour ?? (m.material && !about.painted ? STUFF_COLOUR[m.material] ?? null : null), material: m.material, act: (acts.at(-1) as 'bigger' | undefined) ?? null, float: m.float || (it && /\b(fly|float)\b/.test(asked)), glow: m.glow, why: 'a change to it', line: NONE } as Said;
      } }

    // new things
    const P = partsOf(reads.filter(r => !/^(more|another|turn|paint|draw|imagine|show|summon|conjure|become)$/.test(r.means)));
    const loose = handed.test(core) || !ask && /\b(he|she|they|we|you|your|youre|there|im|i)\b/.test(core) && core.split(' ').length > 3, hush = hushed || heavy && bare.length > 1 || loose;
    if (!P.parts.length) {
      if (P.sky) return { do: 'sky', ...P.sky, why: 'the sky, in a sentence', line: NONE };
      if (P.mods.length) {   // (a colour said first of all: the catalogue's guess for it, as before)
        const g = P.mods.map(m => m.word).reverse().find(w => w && spec.guesses[w]), w = g ? spec.guesses[g] : null; if (w) { const word = Object.keys(spec.lexicon).find(k => { const l = spec.lexicon[k]; return l.kind === 'thing' && l.thing === w; }) ?? w, r: ReadWord = { word, means: word, several: false, count: 1, from: 0, to: 1 }; return { do: 'make', things: [thingOf({ r, mods: P.mods, natures: [natureOf(r)], on: null, doing: null, several: false, group: null, grave: null }, c, hush)], lastOn: null, instead: false, name: null, sky: null, why: 'the nearest thing to it' }; } }   // (mend 25 Dec)
      return quiet('nothing in it he can make');
    }
    // a question or a sentence with nothing in it he knows is not a made-up word
    if (P.parts.every(p => unknown(p.r)) && (core.split(' ').length > 3 || /^(why|what|how|who|when|where|is|are|do|does|did|will|should)\b/.test(core))) return quiet('a sentence he has no thing for');
    const instead = become && !!last && P.parts.length === 1; if (!instead && last && P.lastSeen && P.parts.length === 1 && (WEAR.has(P.parts[0].r.word) || WEAR.has(P.parts[0].r.means))) P.parts[0].on = 'last';
    if (last && stands(last) && (instead || P.lastOn !== null || P.parts.some(p => p.on === 'last' && (solemn(last) || WEAR.has(p.r.word) || WEAR.has(p.r.means))))) return leave(last);   // (mend 25 Dec)
    // a word that only stands there wears nothing and is set on nothing; on a grave one nothing is set either
    let things = P.parts.map(p => thingOf(p, c, hush)), lastOn: number | There | null = instead ? null : P.lastOn; const moved: { word: string; on: number | 'last' | There }[] = [];   // (task SY1, B1-03)
    // (task SY1, B1-03) "a hat on the cat", and a cat stands there: it is that one, not a second
    const words = (ask ? ask[1] : asked).split(' '), at = P.parts.map((p, i) => !instead && !p.several && (p.on !== null || P.lastOn === i || P.parts.some(q => q.on === i)) && words.slice(Math.max(0, p.r.from - 1 - p.mods.length), p.r.from).some(w => /^(the|that|this|my)$/.test(w)) ? named(p.r, c) : null), left = at.find(s => stands(s)); if (left) return leave(left);
    { const still = (n: SaidThing | undefined) => !!n?.natures.includes('still'), worn = (t: SaidThing) => WEAR.has(t.means) || WEAR.has(t.word), was = things; for (const t of was) if (still(t)) t.on = null;
      things = was.filter((t, i) => !at[i] /* (task SY1, B1-03) */ && !(typeof t.on === 'number' && still(was[t.on]) && worn(t)));
      const to = <N,>(n: number | N, wears: boolean): number | N | There | null => { if (typeof n !== 'number') return n; const under = was[n], s = at[n]; return s ? { there: s.word, worn: wears } : graveOf(under.means) || !things.includes(under) ? null : things.indexOf(under); };   // (task SY1, B1-03)
      was.forEach((t, i) => { const s = at[i], on = s ? to(t.on, worn(t)) : null; if (s && on !== null) moved.push({ word: s.word, on }); }); for (const t of things) t.on = to(t.on, worn(t)); lastOn = to(lastOn, false); }   // (task SY1, B1-03)
    return { do: 'make', things, lastOn, moved, /* (task SY1, B1-03) */ instead, name: null, sky: P.sky, why: P.parts.length > 1 ? 'several things' : 'a thing' };

    /** a name: it stands there as it was written, and he says it */
    function nameSaid(raw: string, ws: string[], silent: boolean): Said {
      const as = raw.normalize('NFKC').split(/[^\p{L}\p{M}\p{N}’']+/u).filter(Boolean), name = ws.map(w => as.find(x => x.toLowerCase().replace(/[’']/g, '') === w) ?? w).map(w => w.replace(/^\p{L}/u, x => x.toUpperCase())).join(' '), means = ws.join(' '), r: ReadWord = { word: name, means, several: false, count: 1, from: 0, to: ws.length };
      const about = aboutWord(r, 'follows'), L = NAME_LINES[(hash(means) >>> 3) % NAME_LINES.length].split('{A}').join(name);
      return { do: 'make', things: [{ word: name, means, painted: null, kind: 'follows', mods: blank(), count: 1, phrase: '', natures: ['follows'], body: about.body, puzzled: null, line: silent ? NONE : say(L, 'meeting somebody'), on: null, doing: null, low: false }], lastOn: null, instead: false, name, sky: null, why: 'a name' };
    }
  };
}
export type SaidReader = ReturnType<typeof saidReader>;
/** taken back: the words it can be asked in; the group is what it names */
const UNDO = /^(?:(?:undo|unsay|unmake|erase|delete|remove|banish|lose|get rid of|take back|take away|send away|send back|put away|throw away|stop)(?:\s+(.+))?|(?:take|send|put) (.+) (?:back|away)|make (.+) (?:disappear|vanish|go away|go)|(.+) (?:go away|disappear|vanish|be gone)|(?:go away|disappear|vanish|be gone|shoo)|no more (.+)|no (?!one\b|body\b|thanks\b|way\b|idea\b)(.+)|(?:not that|not that one|not this|clear)(?: (all|everything|it))?)$/;
/** one line, read once (a script's way in) */
export const readSaid = (spec: UtterSpec, kinds: WordKind, text: string, c: SaidContext = {}): Said => saidReader(spec, kinds)(text, c);
