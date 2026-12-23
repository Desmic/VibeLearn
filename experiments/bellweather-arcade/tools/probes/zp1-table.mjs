// Task ZP1: which thing gets which answer, with no window: the game's own words, kinds and natures, and the listener's own chooser.
//   node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/zp1-table.mjs > quality/zp1/table.txt
import { spaceOf } from '../../src/kit/utter.ts';
import { buildWordKind } from '../../src/kit/word-kind.ts';
import { PLAY_ARCHETYPE_KIND, PLAY_KIND_PROPS, PLAY_KINDS, PLAY_MOVES_KIND, PLAY_PROPS } from '../../src/worlds/first-words-play.ts';
import { NAMED } from '../../src/worlds/first-words-lexicon.ts';
import * as words from '../../src/worlds/first-words-dream-words.ts';
import { chooseNotice } from '../../src/city/zip-notices.ts';
import { NOTICE_MADE } from '../../src/worlds/first-words-zip-notices.ts';

const spec = Object.values(words).find(x => x && typeof x === 'object' && x.dream && x.things && x.lexicon); if (!spec) throw Error('no spec found');
const kinds = buildWordKind(spaceOf(spec.dream), PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS);
/** a thing as play.ts makes it: a painted one by what it does in the catalogue (no natures), any other by its word */
const thing = w => { const painted = spec.lexicon[w]?.kind === 'thing', s = painted ? spec.things[w] : null, own = kinds.kindOf(w).kind;
  const kind = painted ? (s.archetype === 'carry' ? PLAY_MOVES_KIND[s.moves ?? 'roll'] : PLAY_ARCHETYPE_KIND[s.archetype]) ?? own : own; return { word: w, kind, props: kinds.propsOf(w, kind), facts: {}, ...(painted ? {} : { natures: [own] }) }; };
const show = t => !t ? 'a look, no more' : t.beats.map(b => [b.feel, b.act && b.act.clip + (b.act.then ? '>' + b.act.then : ''), b.eyes && b.eyes !== 'thing' && 'eyes:' + b.eyes].filter(Boolean).join(' ')).filter(Boolean).join(' | ') || 'a look, no more';
const line = (w, given, o, tag = '') => { const t = thing(w), c = chooseNotice(t, given, o); console.log(`${(w + (o?.act ? ' + ' + o.act : '')).padEnd(24)} ${t.kind.padEnd(9)} ${c.id.padEnd(9)} ${c.time.padEnd(7)} ${show(c.turn)}${tag}`); };
console.log('WORD                     KIND      ANSWER    TIME    WHAT HE SHOWS (face and light, body, eyes)\n');
console.log('-- each word said first --');
for (const w of 'dragon,cat,lion,cake,star,sun,bell,music,kite,bird,balloon,cloud,boat,horse,bridge,house,castle,tower,tree,flower,ghost,robot,love,mum,sad,poop,spider,shadow,time,pizza,phone,sword,flibber,qwrtzk'.split(',')) line(w, new Map());
console.log('\n-- the same three times --'); { const g = new Map(); for (const w of ['dragon', 'dragon', 'dragon', 'cat', 'dog', 'puppy']) line(w, g); }
console.log('\n-- what is done to a thing --'); { const g = new Map(); for (const a of ['bigger', 'bigger', 'bigger', 'many', 'many', 'smaller']) line('cat', g, { act: a }); }
console.log('\n-- words he only stands beside (also after a joke, also when something is done to them) --');
{ const g = new Map(); line('poop', g); for (const w of ['death', 'coffin', 'war', 'gaza', 'muslim', 'church', 'cancer', 'grave', 'slave', 'refugee']) line(w, g); line('grave', g, { act: 'bigger' }); }
console.log('\n-- the same words while he is hurt, or soon after a grave one --'); { const g = new Map(); for (const w of ['dragon', 'cat', 'star', 'flibber', 'love', 'sad']) line(w, g, { low: true }); }
// every word the game knows: which answer, how many, and is any grave word ever answered with a gesture?
const all = [...new Set([...NAMED.flatMap(n => n[2].split(',')), ...Object.keys(spec.dream.words ?? spaceOf(spec.dream).words ?? {}), ...Object.keys(spec.lexicon)])], count = {}; let bad = 0, still = 0;
for (const w of all) { let t; try { t = thing(w); } catch { continue; } const c = chooseNotice(t, new Map()); count[c.id] = (count[c.id] ?? 0) + 1; if (t.natures?.includes('still')) { still++; if (c.id !== 'still' || c.turn.beats.some(b => b.act)) { bad++; console.log('WRONG', w, c.id); } } }
console.log(`\n-- every word the game knows (${all.length}) --\n`, JSON.stringify(count)); console.log(`grave words: ${still}; answered with anything but quiet: ${bad}`);
// a word an answer names that never reaches it (it is another kind of word: grave, or an earlier answer has it)
const lost = []; for (const a of NOTICE_MADE) for (const w of a.words ?? []) { const c = chooseNotice(thing(w), new Map()); if (c.id !== a.id) lost.push(`${w} (${a.id} -> ${c.id})`); } console.log('named by one answer and given another:', lost.join(', ') || 'none');
