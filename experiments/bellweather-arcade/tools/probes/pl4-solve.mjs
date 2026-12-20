// Task PL4: the pool's three locks, from the real next-word engine (no table of answers).
//   node --experimental-strip-types --import ./tools/probes/ts-hook.mjs tools/probes/pl4-solve.mjs [--lines file.json]
// For each lock in turn, from where the previous one was left by its shortest way:
//   - is it open on arrival (it must not be);
//   - every shortest way through (hearings and ghosts said), breadth first;
//   - "touch everything": every order of touching each speaker once, checking the ghosts after every touch and saying
//     the wanted word whenever it is the brightest (and his to say): how many orders get through, and once all six are
//     heard, how many moves a reader then needs.
import { createNgram } from '../../src/kit/ngram.ts';
import { INWARD } from '../../src/worlds/first-words-inward.ts';
import { ghostsOf, wordsOf } from '../../src/kit/inward-rules.ts';
import { readFileSync } from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const SPEC = arg('lines', '') ? { ...INWARD, ...JSON.parse(readFileSync(arg('lines'), 'utf8')) } : INWARD;
// what the run has read by the pool: Mira's page, the gardener; what he has met (the court's signs and touches)
const PRIOR = ['kite day! meet me by the long bridge. mira', 'The arch went dark when he passed. Even the old bell beyond it went quiet.'];
const MET = ['kite', 'long', 'star', 'bell', 'leaf', 'bright', 'bird', 'many', 'tiny', 'dark'];
const LEN = SPEC.ribbon;
function replay(acts) {
  const e = createNgram(2); for (const p of PRIOR) e.read(p);
  const st = { e, ribbon: [], met: new Set(MET), turn: {}, opened: 0, ok: true };
  for (const a of acts) if (!step(st, a)) st.ok = false;
  return st;
}
function step(st, a) {
  if (a.startsWith('hear:')) {
    const S = SPEC.sources.find(s => s.id === a.slice(5)); const k = st.turn[S.id] ?? 0; const line = S.lines[k % S.lines.length]; st.turn[S.id] = k + 1;
    st.e.read(line.replace(/…/g, ' ')); for (const w of wordsOf(line)) st.ribbon.push(w); while (st.ribbon.length > LEN) st.ribbon.shift();
    if (S.word) st.met.add(S.word);
    return true;
  }
  const w = a.slice(4), gs = ghostsOf(st.e, st.ribbon, st.met, SPEC.ghosts); const g = gs.find(x => x.word === w);
  if (!g || !g.usable) return false;
  st.ribbon.push(w); while (st.ribbon.length > LEN) st.ribbon.shift();
  const L = SPEC.locks[st.opened]; if (L && w === L.word && gs[0].word === w) st.opened++;
  return true;
}
const ghostsNow = st => ghostsOf(st.e, st.ribbon, st.met, SPEC.ghosts);
const show = st => ghostsNow(st).map(g => g.word + g.count + (g.usable ? '' : '?')).join(' ');
function moves(st) {
  const out = SPEC.sources.map(s => 'hear:' + s.id);
  for (const g of ghostsNow(st)) if (g.usable) out.push('say:' + g.word);
  return out;
}
function shortest(base, L, maxD = 4, cap = 40) {
  let frontier = [[]], found = [];
  for (let d = 1; d <= maxD && !found.length; d++) {
    const next = [];
    for (const p of frontier) { const st = replay([...base, ...p]); for (const m of moves(st)) { const q = [...p, m]; const s2 = replay([...base, ...q]); if (!s2.ok) continue; if (s2.opened > L) found.push(q); else next.push(q); } }
    frontier = next.slice(0, 6000);
  }
  return found.slice(0, cap);
}
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
let base = [];
for (let L = 0; L < SPEC.locks.length; L++) {
  const st0 = replay(base), want = SPEC.locks[L].word;
  console.log(`\nlock ${L + 1} "${want}"  ribbon: ${st0.ribbon.join(' ') || '-'}  ghosts: ${show(st0) || '-'}`);
  const open0 = ghostsNow(st0)[0]; if (open0?.word === want && open0.usable) console.log('  OPEN ON ARRIVAL');
  const found = shortest(base, L);
  if (!found.length) { console.log('  NO WAY within 4 moves'); break; }
  console.log(`  shortest (${found[0].length} moves): ${found.length} ways`); for (const f of found.slice(0, 10)) console.log('   ', f.join('  '));
  // touch everything
  let through = 0, all = 0; const recover = new Map();
  for (const order of perms(SPEC.sources.map(s => s.id))) {
    all++; const acts = [...base]; let won = false;
    for (const id of order) { acts.push('hear:' + id); const st = replay(acts), g = ghostsNow(st)[0]; if (g?.word === want && g.usable) { won = true; break; } }
    if (won) { through++; continue; }
    const r = shortest(acts, L, 3, 1); const k = r.length ? r[0].length : 'none'; recover.set(k, (recover.get(k) ?? 0) + 1);
  }
  console.log(`  touch everything: ${through} of ${all} orders get through; the rest, a reader then needs: ${[...recover].map(([k, n]) => k + ' moves x' + n).join(', ')}`);
  const st6 = replay([...base, ...SPEC.sources.map(s => 'hear:' + s.id)]);
  console.log(`  after hearing all in order: ribbon ${st6.ribbon.join(' ')}  ghosts ${show(st6)}`);
  base = [...base, ...found[0]];
  console.log(`  taken: ${found[0].join('  ')}  -> ghosts ${show(replay(base))}`);
}
