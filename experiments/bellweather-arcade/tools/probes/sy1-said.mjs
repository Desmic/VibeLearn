// Task SY1: what a line of talk becomes, printed: today's result (src/city/play.ts say(), the first minutes) beside src/city/said.ts. No browser:
// the two readings are bundled from the source as it stands.   node tools/probes/sy1-said.mjs [--save <file>] [--say "a line" ...]
// "[kite] make it red": the thing in brackets stands there and was made last ("[cat boat]": the boat last); "[~kite]": it has just gone;
// "[+rain]": that sky is on; "[..]": a line was met without a word a moment ago.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
const T = path.resolve('../../_scratch_review/sy1/tmp'); mkdirSync(T, { recursive: true });
const out = path.join(T, 'said-bundle.mjs');
const src = path.resolve('src').replaceAll('\\', '/'), entry = path.join(T, 'said-entry.ts');
writeFileSync(entry, ["export * from '@/city/said.ts';", "export * from '@/kit/utter.ts';", "export { buildWordKind } from '@/kit/word-kind.ts';", "export * as P from '@/worlds/first-words-play.ts';", "export { DREAM_WORDS } from '@/worlds/first-words-dream-words.ts';", "export * as L from '@/worlds/first-words-lexicon.ts';", "export * as W from '@/worlds/first-words-said.ts';"].join('\n').replaceAll('@/', src + '/'));
await (await rolldown({ input: entry, platform: 'node', logLevel: 'silent' })).write({ file: out, format: 'esm' });
const { saidReader, readFree, readWords, freeWords, isBlocked, spaceOf, buildWordKind, P, DREAM_WORDS: S, L, W } = await import(pathToFileURL(out).href + '?' + Date.now());
const D = S.dream, space = spaceOf(D), kinds = buildWordKind(space, P.PLAY_KINDS, P.PLAY_PROPS, P.PLAY_KIND_PROPS), known = new Set(Object.keys(S.lexicon)), fillers = new Set([...D.fillers, ...P.PLAY_STOP]);
const isMod = w => !!P.PLAY_NUMBERS[w] || (!!S.lexicon[w] && S.lexicon[w].kind !== 'thing'), isThing = w => S.lexicon[w]?.kind === 'thing';
const TAILS = new Set(['moon', 'hat', 'ball', 'tree', 'house', 'bridge']);
/** the same branches as say() in play.ts, phase 'all' */
function today(text, last) {
  if (isBlocked(S, text)) return '(stopped)'; const usable = freeWords(S, text).filter(w => !fillers.has(w)); if (!usable.length) return '(nothing)';
  const acts = usable.map(w => P.PLAY_ACTS[w]).filter(Boolean); if (acts.length && acts.length === usable.length && last) return `act ${acts.at(-1)}`;
  const heads = usable.filter(w => !isMod(w) && !(P.PLAY_ACTS[w] && usable.length > 1 && !isThing(w))), named = heads.at(-1) ?? null, tail = named?.includes(' ') && !isThing(named) && kinds.kindOf(named).kind !== 'still' ? named.split(' ').pop() : '', head = TAILS.has(tail) && isThing(tail) ? tail : named;
  const count = Math.max(1, ...usable.map(w => P.PLAY_NUMBERS[w] ?? S.lexicon[w]?.count ?? 1)), colour = usable.map(w => S.lexicon[w]?.colour).filter(Boolean).at(-1), x = count > 1 ? ' x' + count : '', c = colour ? ' ' + name(colour) : '';
  const letters = w => `${w.toUpperCase()}${c}${x} · ${(P.PLAY_LINES['creature-' + kinds.kindOf(w).kind] ?? '').split('{w}').join(w) || '(no line)'}`;
  if (head && !isThing(head)) return letters(head);
  const r = readFree(S, [...usable.filter(w => isMod(w) && !(head && P.PLAY_NUMBERS[w])), ...(head ? [head] : [])].join(' '), { known }); if (!r.thing) return letters(usable.at(-1)); return `<${r.thing}>${c}${x}${r.guessed ? ` · “${r.thing}? …Near enough.”` : ''}`;
}
const names = Object.fromEntries([...Object.entries(S.lexicon).filter(([, l]) => l.kind === 'colour').map(([w, l]) => [l.colour, w]), ...Object.entries(W.COLOUR_NAMES).reverse().map(([w, h]) => [h, w]), ...Object.entries(W.STUFF_COLOUR).map(([w, h]) => [h, w])]), name = h => names[h] ?? h;
const read = saidReader(S, kinds), quote = l => l.text ? ` “${l.text}”` : '';
const thing = t => `${t.painted ? `<${t.word}>` : t.word.toUpperCase()}${t.mods.colour ? ' ' + name(t.mods.colour) : ''}${t.mods.material ? ' ' + t.mods.material : ''}${t.mods.scale !== 1 ? ' size ' + +t.mods.scale.toFixed(1) : ''}${t.mods.float ? ' floating' : ''}${t.mods.glow ? ' glowing' : ''}${t.count > 1 ? ' x' + t.count : ''}${t.doing ? ' (' + t.doing + ')' : ''}${t.painted ? '' : ` [${t.natures.at(-1) === 'still' && t.low ? 'low ' : ''}${t.body.plan} ${t.body.colour}${t.puzzled ? ' ' + t.puzzled : ''}]`}${t.on === 'last' ? ' on it' : t.on !== null ? ' on #' + (t.on + 1) : ''}`;
function show(s) {
  switch (s.do) {
    case 'nothing': return '(nothing: ' + s.why + ')'; case 'company': return `(company: ${s.why})${quote(s.line)}`; case 'answer': return 'answers' + (quote(s.line) || ' (without a word)');
    case 'left': return `left as it stands: ${s.target}`; case 'change': return `changes ${s.target ?? 'it'}:${s.colour ? ' ' + name(s.colour) : ''}${s.material ? ' ' + s.material : ''}${s.act ? ' ' + s.act : ''}${s.float ? ' floats' : ''}${s.glow ? ' glows' : ''}`; case 'more': return `${s.n ?? 'many'} more of ${s.target ?? 'it'}${s.colour ? ', ' + name(s.colour) : ''}`;
    case 'undo': return `takes back ${s.target ?? 'nothing'}${quote(s.line)}`; case 'doing': return `${s.who === 'zip' ? 'he does' : (s.target ?? 'it') + ' does'}: ${s.doing}${quote(s.line)}`; case 'sky': return `the sky: ${s.turn ?? 'let go'}${s.colour ? ' ' + name(s.colour) : ''}${quote(s.line)}`;
    default: return `${s.instead ? 'it becomes ' : ''}${s.things.map(thing).join(' + ')}${s.lastOn !== null ? ` ; it goes on #${s.lastOn + 1}` : ''}${s.sky ? ` + the sky: ${s.sky.turn}` : ''}${s.name ? ` (a name: ${s.name})` : ''}${s.things.map(t => quote(t.line)).join('')}`;
  }
}
const stand = w => { const r = readWords(S, w)[0]; return { word: r.word, means: r.means, painted: isThing(r.word), count: 1 }; };
function row(text) {
  const m = /^\[([^\]]*)\]\s*(.*)$/.exec(text), c = { heard: () => 0 }, line = m ? m[2] : text;
  if (m) { if (m[1] === '..') c.quietAgo = 20; else if (m[1][0] === '~') c.gone = { word: m[1].slice(1), ago: 5 }; else if (m[1][0] === '+') c.sky = m[1].slice(1); else { c.standing = m[1].split(' ').map(stand); c.last = c.standing.at(-1); } }
  return [text, today(line, c.last), show(read(line, c))];
}
export const GROUPS = {
  'hello, and what a newcomer asks': 'hello | hi zip! | hey | who are you | what is your name | what do i do | how do i play | what is this place | are you real | are you a robot | tell me a joke | how old are you | i love you | thank you | good morning | yes | why | lol',
  'names': 'my name is Riya | im Sam | call me Zorvath | mira | riya | my name is anna maria',
  'things': 'cat | elephant | an otter | dogs | stars | two cats | three red balloons | 5 wolves | a hundred kites | ice cream | an octopus | a big blue whale | turquoise dragon | tiny golden elephant | glass house | full moon | हाथी | 🐘🐘🐘 | blorptang | zibberwock | coffin | floating coffin | church',
  'a sentence': 'a cat on a boat | two red cats and a dog | a dog running | a dragon with wings | a cat with a red hat | a house by the sea | a bird and a fish and a tree | can you make a purple dragon please | i want a dog | i want to see a dinosaur | the king is angry | a cat that is blue | lots of butterflies | a flock of birds | coffin cake | dog, cat, penguin | rope bridge | a kite in the sky | a dog in the rain | dancing bear | a bird not a cat | my sister | give me a sword | make me a sandwich | cat dog',
  'it': '[kite] make it red | [kite] red | [elephant] make it turquoise | [kite] more | [kite] another one | [kite] two more | [kite] a blue one | [cat] bigger | [cat] make it bigger and green | [cat] ride it | [cat boat] make the cat pink | [cat] put it on a boat | [cat] give it a hat | [cat] turn it into a dragon | [kite] make it gold | [cat] make it dance | [dragon] make it fly | red | more | bigger | [cat] many | [cat] more cats',
  'taken back': '[cat] undo | [cat kite] undo the cat | [cat] take it back | [cat] remove the cat | [cat] make it disappear | [cat] go away | [cat kite] remove everything | [cat] no more cats | undo | [cat] delete the dog | [cat] get rid of it',
  'the sky': 'rain | make it rain | let it rain | night | make it dark | wind | music | play some music | pink rain | a rain cloud | [+rain] stop | [+rain] stop the rain | [+night] morning | night light | the night sky',
  'his own doings': 'dance | sing | jump | dance with me | can you dance | sing a song',
  'left as it stands': '[funeral] make it dance | [cancer] more | [funeral] give it a hat | [funeral] turn it into a cake | [funeral] make it red | [funeral] bigger | [funeral] put it on a boat | [church] make it dance | [church] more | [war] make it pink | [refugee] give it a hat | a funeral with a hat | a coffin on a boat | a cat on a coffin | dancing church | dead hamster | a dead fish | the dog is dead | grandma died | coffin cake | [church] cat | [funeral] a cat | [funeral cat] make it dance | [cat dog] make the cat dance | [cat church] make the cat dance | [sadness] make it dance',
  'the first three minutes, no order in it': 'hello | hello zip | hey there zip | hi | whats up | my name is Sam | im Sam | Sam | who are you | what are you | are you ok | how are you | how are you zip | what do you want | do you like me | can we be friends | thank you | thanks | thanks zip | thank you zip | thx | you are stupid | stupid | idiot | you suck | i hate you | shut up | this is boring | bad zip | youre annoying | dumb robot | sorry | are you happy | where are you from | what do you do',
  'words no joke belongs to': 'worthless | [~kite] worthless | hopeless | nobody | divorce | [~kite] sad | scared | tired | failure | blood | kill | gun | fear | help | help me | everyone calls me stupid | people call me loser | my name is stupid | everyone calls me Bee | people call me Tarek | call me king | nothing',
  'sad, and what is said of oneself': 'sad | sadness | [~kite] sad | lonely | i am sad | i miss my dog | i am tired | i had a bad day | my dog died | grief | goodbye | bye zip | good night | nobody likes me | i am a pirate | i had a dog | i need help | i have a dog | i am tired of this | sleep | heaven | angel | peace | the dog is for mum | you can have the kite | [kite] stop | i feel lonely | [..] hello | [..] nothing | [..] a kite | [..] elephant | what is the point | it is over',
};
if (process.argv[1]?.endsWith('sy1-said.mjs')) {
  const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; }, asked = process.argv.flatMap((a, i) => a === '--say' ? [process.argv[i + 1]] : []), lines = [];
  const put = s => { lines.push(s); if (!arg('save')) console.log(s); };
  const table = (h, l) => { put(`\n== ${h} ==`); for (const t of l) { const [a, b, c] = row(t); put(`${a}\n     today: ${b}\n     now:   ${c}`); } };
  if (asked.length) table('asked', asked); else { put('Read from the source, not from play. <thing>: it has a painted body. WORD [body colour]: letters. “…”: what Zip says.'); let n = 0; for (const [h, l] of Object.entries(GROUPS)) { const ls = l.split(' | '); n += ls.length; table(h, ls); } put(`\n${n} lines`); }
  if (arg('save')) writeFileSync(arg('save'), lines.join('\n') + '\n');
}
