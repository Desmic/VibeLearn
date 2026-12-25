// Task IN1: the orders the review stopped on (IN1-R1, IN1-R8), through the real engine and the lines of the trial: does the lock's word open it on a tie; and what the
// help still has to say over. No window.   node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/in1-ties.mjs
import { createNgram } from '../../src/kit/ngram.ts'; import { ghostsOf, readable, wordsOf } from '../../src/kit/inward-rules.ts'; import { inwardHelp } from '../../src/kit/inward-help.ts';
import { POOL_HELP } from '../../src/worlds/first-words-pool.ts'; import { INWARD } from '../../src/worlds/first-words-inward.ts'; import { readFileSync } from 'node:fs';
const LINES = JSON.parse(readFileSync('tools/probes/in1-lines.json', 'utf8')).sources, PRIOR = ['a kite only flies as long as somebody', 'The arch went dark when he passed. Even the old bell beyond it went quiet.'];
let bad = 0; const check = (name, ok, more = '') => { console.log(ok ? 'yes' : 'NO ', name, more); if (!ok) bad++; };
for (const [L, way] of [[2, ['lily', 'say frog', 'boat', 'reed', 'say home', 'fisher', 'frog']], [1, ['lily', 'say frog', 'reed', 'boat', 'boat', 'reed']], [0, ['lily']]]) {
  const e = createNgram(2); for (const r of PRIOR) e.read(r); let rib = []; const push = ws => { rib = [...rib, ...ws].slice(-INWARD.ribbon); };
  for (const m of way) if (m.startsWith('say ')) push([m.slice(4)]); else { const l = LINES.find(s => s.id === m).lines[0]; e.read(readable(l)); push(wordsOf(l)); }
  const want = INWARD.locks[L].word, G = ghostsOf(e, rib, { has: () => false }, INWARD.ghosts), g = G.find(x => x.word === want);
  check(`lock ${L + 1} "${want}" opens after ${way.join(', ')}`, !!g?.usable && g.count === G[0].count, G.map(x => `${x.word} ${x.count}${x.usable ? '' : '?'}`).join('  ') + (g && g.rank ? '   (a tie: the old rule refused it)' : ''));
}
{ const h = inwardHelp(LINES, POOL_HELP), e = createNgram(2); h.at('dawn'); check('no help at first', !h.on); h.miss(); h.miss(); check('none after two misses', !h.on); h.miss(); check('help after three misses', h.on);
  const n = Array.from({ length: 12 }, () => h.breath()).filter(Boolean).length; check('he starts the word aloud no more than ' + POOL_HELP.breaths + ' times', n === POOL_HELP.breaths, String(n));
  h.at('home'); check('a new lock starts again', !h.on && h.breath()); for (let i = 0; i < 10; i++) h.hear(); check('help after ten lines heard', h.on);
  h.at('dawn'); for (let i = 0; i < 3; i++) h.miss(); for (const r of ['i fish at night at night at']) e.read(r); check('nobody has said "at dawn" yet: he turns to one who does', h.next(e, 'at') === null || h.next(e, 'night') === 'fisher', String(h.next(e, 'night'))); const k = h.over(e, 'at'); e.read('at dawn', k); check('said over, his own engine has it first', e.suggest(['at'], 1, 1)[0].word === 'dawn', k + ' times'); }
console.log(bad ? bad + ' NOT as wanted' : 'all as wanted'); process.exit(bad ? 1 : 0);
