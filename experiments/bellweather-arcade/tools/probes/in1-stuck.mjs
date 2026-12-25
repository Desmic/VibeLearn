// Task IN1: who is left stuck at the pool, with the help (src/kit/inward-help.ts) and without. No window; the real engine, the real rules, the same dice for every row.
//   node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/in1-stuck.mjs name=lines.json [name=lines.json ...]
//   poker     touches anybody at random; says the brightest word when it is the lock's, and three times in ten when it is not. Never looks where Zip looks
//   reader    touches at random among those whose line could help; says the word only when it is brightest (so it never misses)
//   follower  the poker, until the help is there; then touches whom Zip turns to
import { createNgram } from '../../src/kit/ngram.ts'; import { ghostsOf, wordsOf } from '../../src/kit/inward-rules.ts'; import { inwardHelp } from '../../src/kit/inward-help.ts';
import { INWARD } from '../../src/worlds/first-words-inward.ts'; import { readFileSync } from 'node:fs';
const PRIOR = ['a kite only flies as long as somebody', 'The arch went dark when he passed. Even the old bell beyond it went quiet.'], MET = ['kite', 'long', 'star', 'bell', 'leaf', 'bright', 'bird', 'many', 'tiny', 'dark'], RUNS = 400, MOST = 120;
const HELPS = [['no help', [0, 0]], ['3 misses', [3, 0]], ['3 misses or 10 lines heard', [3, 10]]], mid = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : '-';
for (const arg of process.argv.slice(2)) { const [name, file] = arg.split('='), src = file ? JSON.parse(readFileSync(file, 'utf8')).sources : INWARD.sources; console.log('\n=== ' + name);
  for (const [label, [misses, heard]] of HELPS) for (const who of ['poker', 'reader', ...(misses ? ['follower'] : [])]) { let sd = 11, stuck = 0, helped = 0; const at = [0, 0, 0], total = [], rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let run = 0; run < RUNS; run++) { const e = createNgram(2); for (const r of PRIOR) e.read(r); const met = new Set(MET), help = inwardHelp(src, { misses, heard }); let rib = [], L = 0, n = 0, had = false;
      const push = ws => { rib = [...rib, ...ws].slice(-INWARD.ribbon); };
      while (L < 3 && n < MOST) { const want = INWARD.locks[L].word; help.at(want); if (help.on) { had = true; const k = help.over(e, rib.at(-1)); if (k) e.read(rib.at(-1) + ' ' + want, k); }
        const G = ghostsOf(e, rib, { has: w => met.has(w) || (help.on && w === want) }, INWARD.ghosts), b = G.find(g => g.word === want && g.count === G[0].count) ?? G[0]; n++;   // (as sure as the surest opens it: IN1-R1)
        if (b?.usable && b.word === want) { push([want]); L++; continue; }
        if (who !== 'reader' && b?.usable && rnd() < .3) { push([b.word]); help.miss(); continue; }
        const to = who === 'follower' && help.on ? help.next(e, rib.at(-1)) : null, cue = { frog: 'a', home: 'boat', dawn: 'at' }[want];
        const can = to ? src.filter(s => s.id === to) : who === 'reader' ? src.filter(s => { const w = wordsOf(s.lines[0]); return w.includes(want) || w.at(-1) === cue; }) : src, S = can[Math.floor(rnd() * can.length)], line = S.lines[0];
        e.read(line.replace(/…/g, ' ')); push(wordsOf(line)); if (S.word) met.add(S.word); help.hear(); }
      if (L < 3) { stuck++; at[L]++; } else total.push(n); if (had) helped++; }
    console.log(`${label.padEnd(28)} ${who.padEnd(9)} stuck ${String(stuck).padStart(3)} of ${RUNS} (at lock 1/2/3: ${at.join('/')}), middle ${mid(total)} moves when through; the help came in ${helped}`); } }
