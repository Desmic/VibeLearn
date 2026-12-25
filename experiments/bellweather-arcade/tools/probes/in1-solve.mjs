// Task IN1: the pool's three locks through the real engine, as pl4-solve.mjs, but told as a player sees it, and quicker (every state is kept).
//   node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/in1-solve.mjs [--lines tools/probes/in1-lines.json] [--page new]
// For each lock: every shortest way; what stands on his ring after each move of it (word and count, brightest first; `?`: not his to say); where the
// brightest word changes while the last word is the same (one word overtaking another). Then two blind players, 400 runs each:
//   the guesser   touches somebody at random, and says the brightest ghost whenever it is the lock's word, else sometimes says it anyway
//   the reader    hears nothing whose line cannot help, and says the word when it is brightest
import { createNgram } from '../../src/kit/ngram.ts';
import { INWARD } from '../../src/worlds/first-words-inward.ts';
import { ghostsOf, wordsOf } from '../../src/kit/inward-rules.ts';
import { readFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const SPEC = arg('lines', '') ? { ...INWARD, ...JSON.parse(readFileSync(arg('lines'), 'utf8')) } : INWARD;
// what he has read by the pool: Mira's page (the old one, or MI1's), the gardener; and what is his by then
const PRIOR = [arg('page', 'old') === 'new' ? 'a kite only flies as long as somebody' : 'kite day! meet me by the long bridge. mira', 'The arch went dark when he passed. Even the old bell beyond it went quiet.'];
const MET = ['kite', 'long', 'star', 'bell', 'leaf', 'bright', 'bird', 'many', 'tiny', 'dark'];
const fresh = () => ({ reads: [...PRIOR], ribbon: [], met: new Set(MET), opened: 0 });
const engines = new Map(), engineOf = reads => { const k = reads.join('|'); let e = engines.get(k); if (!e) { e = createNgram(2); for (const r of reads) e.read(r.replace(/…/g, ' ')); if (engines.size > 20000) engines.clear(); engines.set(k, e); } return e; };
const ghosts = s => ghostsOf(engineOf(s.reads), s.ribbon, s.met, SPEC.ghosts), show = s => ghosts(s).map(g => g.word + ' ' + g.count + (g.usable ? '' : '?')).join('  ') || '-';
const push = (r, ws) => [...r, ...ws].slice(-SPEC.ribbon);
function go(s, a) {
  if (a.startsWith('hear:')) { const S = SPEC.sources.find(x => x.id === a.slice(5)), line = S.lines[0]; return { ...s, reads: [...s.reads, line], ribbon: push(s.ribbon, wordsOf(line)), met: S.word ? new Set([...s.met, S.word]) : s.met }; }
  const w = a.slice(4), gs = ghosts(s), g = gs.find(x => x.word === w); if (!g?.usable) return null;
  return { ...s, ribbon: push(s.ribbon, [w]), opened: s.opened + (SPEC.locks[s.opened]?.word === w && gs[0].count === g.count ? 1 : 0) };
}
const moves = s => [...SPEC.sources.map(x => 'hear:' + x.id), ...ghosts(s).filter(g => g.usable).map(g => 'say:' + g.word)];
function shortest(s0, max = 5) { let front = [[s0, []]]; const L = s0.opened;
  for (let d = 1; d <= max; d++) { const next = [], won = []; for (const [s, p] of front) for (const m of moves(s)) { const t = go(s, m); if (t) (t.opened > L ? won : next).push([t, [...p, m]]); } if (won.length) return won; front = next; } return []; }
let base = fresh();
for (let L = 0; L < SPEC.locks.length; L++) {
  const want = SPEC.locks[L].word, won = shortest(base); console.log(`\nlock ${L + 1} "${want}": ${won.length ? won[0][1].length + ' moves, ' + won.length + ' ways' : 'NO WAY in 5'}`); if (!won.length) break;
  for (const [, p] of won.slice(0, 6)) console.log('   ', p.join('  '));
  let s = base; const was = new Map(); for (const m of won[0][1]) { s = go(s, m); const c = s.ribbon.at(-1), g = ghosts(s)[0]; const over = g && was.has(c) && was.get(c) !== g.word ? `   << "${g.word}" has overtaken "${was.get(c)}"` : ''; if (g) was.set(c, g.word); console.log(`      ${m.padEnd(12)} ring after "${c}":  ${show(s)}${over}`); }
  // the natural way for lock 3: one hearing each, then again
  if (L === 2) { let n = base; const seen = new Map(); console.log('    and as most would try it (look, listen, look, listen, look):'); for (const m of ['hear:frog', 'hear:fisher', 'hear:frog', 'hear:fisher', 'hear:frog']) { n = go(n, m); const c = n.ribbon.at(-1), g = ghosts(n)[0], over = g && seen.has(c) && seen.get(c) !== g.word ? `   << "${g.word}" has overtaken "${seen.get(c)}"` : ''; if (g) seen.set(c, g.word); console.log(`      ${m.padEnd(12)} ring after "${c}":  ${show(n)}${over}`); } }
  base = won[0][0];
}
let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), mid = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const who of ['guesser', 'reader']) { const total = [], per = [[], [], []]; let stuck = 0, over = 0, wrong = 0;
  for (let run = 0; run < 400; run++) { let s = fresh(), n = 0, at = 0; const top = new Map(); let seen = false;
    while (s.opened < 3 && n < 120) { const L = s.opened, want = SPEC.locks[L].word, g = ghosts(s), b = g.find(x => x.word === want && x.count === g[0].count) ?? g[0]; if (b) { const c = s.ribbon.at(-1); if (top.has(c) && top.get(c) !== b.word) seen = true; top.set(c, b.word); }
      let m; if (b?.usable && b.word === want) m = 'say:' + want; else if (who === 'guesser' && b?.usable && rnd() < .3) { m = 'say:' + b.word; wrong++; }
      else { const can = who === 'reader' ? SPEC.sources.filter(x => wordsOf(x.lines[0]).includes(want) || wordsOf(x.lines[0]).at(-1) === ({ frog: 'a', home: 'boat', dawn: 'at' })[want]) : SPEC.sources; m = 'hear:' + can[Math.floor(rnd() * can.length)].id; }
      s = go(s, m) ?? s; n++; if (s.opened > L) { per[L].push(n - at); at = n; } }
    if (s.opened < 3) stuck++; else total.push(n); if (seen) over++; }
  console.log(`\n${who}: middle ${mid(total)} moves (locks ${per.map(mid).join(' / ')}), not through in 120: ${stuck} of 400; saw one word overtake another: ${over} of 400${who === 'guesser' ? `; wrong words said, a run: ${(wrong / 400).toFixed(1)}` : ''}`); }
