// Task PF3: prove the inward locks and the seal's exchanges from the real next-word engine (no table of answers).
//   node --experimental-strip-types tools/probes/pf3-solve.mjs
// For each lock in turn: is it open on arrival (it must not be), and every shortest way through (hearings and ghosts
// said), searched breadth first. For the seal: what each exchange does if he waits, and which single moves win it.
import { createNgram } from '../../src/kit/ngram.ts';
import { INWARD, SEAL } from '../../src/worlds/first-words-inward.ts';
import { ghostsOf, wordsOf } from '../../src/kit/inward-rules.ts';
import { sealRound } from '../../src/kit/seal-duel.ts';

const PRIOR = ['kite day! meet me by the long bridge. mira', 'The arch went dark when he passed. Even the old bell beyond it went quiet.'];
const fresh = () => { const e = createNgram(2); for (const p of PRIOR) e.read(p); return { e, ribbon: [], met: new Set(['kite']), turn: {}, said: [] }; };
const clone = s => { const e = createNgram(2); for (const t of s.reads ?? []) e.read(t); return s; };
// replaying is simpler than cloning counts: a state is its action list
function replay(acts, prior = PRIOR) {
  const e = createNgram(2); for (const p of prior) e.read(p);
  const st = { e, ribbon: [], met: new Set(['kite']), turn: {}, opened: 0, log: [] };
  for (const a of acts) step(st, a);
  return st;
}
function step(st, a) {
  if (a.startsWith('hear:')) {
    const S = INWARD.sources.find(s => s.id === a.slice(5)); const k = st.turn[S.id] ?? 0; const line = S.lines[k % S.lines.length]; st.turn[S.id] = k + 1;
    st.e.read(line.replace(/…/g, '')); for (const w of wordsOf(line)) st.ribbon.push(w); while (st.ribbon.length > INWARD.ribbon) st.ribbon.shift();
    if (S.word) st.met.add(S.word);
  } else {
    const w = a.slice(4), gs = ghostsOf(st.e, st.ribbon, st.met, INWARD.ghosts); const g = gs.find(x => x.word === w);
    if (!g || !g.usable) return false;
    st.ribbon.push(w); while (st.ribbon.length > INWARD.ribbon) st.ribbon.shift();
    const L = INWARD.locks[st.opened]; if (L && w === L.word && gs[0].word === w) st.opened++;
  }
  return true;
}
function moves(st) {
  const out = INWARD.sources.map(s => 'hear:' + s.id);
  for (const g of ghostsOf(st.e, st.ribbon, st.met, INWARD.ghosts)) if (g.usable) out.push('say:' + g.word);
  return out;
}
let base = [];
for (let L = 0; L < INWARD.locks.length; L++) {
  const st0 = replay(base);
  console.log(`\nlock ${L + 1} "${INWARD.locks[L].word}" from [${base.join(' ')}]  ribbon: ${st0.ribbon.join(' ')}  ghosts: ${ghostsOf(st0.e, st0.ribbon, st0.met, 4).map(g => g.word + (g.usable ? '' : '?')).join(' ')}`);
  let frontier = [[]], found = [];
  for (let d = 1; d <= 4 && found.length < 30; d++) {
    const next = [];
    for (const p of frontier) { const st = replay([...base, ...p]); for (const m of moves(st)) { const q = [...p, m]; const s2 = replay([...base, ...q]); if (s2.opened > L) found.push(q); else next.push(q); } }
    frontier = next.slice(0, 4000);
    if (found.length) { console.log(`  shortest ways (${d} moves): ${found.length}`); for (const f of found.slice(0, 12)) console.log('   ', f.join('  ')); break; }
  }
  if (!found.length) { console.log('  NO WAY within 4 moves'); break; }
  base = [...base, ...found[0]];
}

// the seal: Zip's engine after the inward place (the base path), the seal's own; each exchange, waiting, and each single move
const plans = [[], [{ at: 0, sayBest: true }], [{ at: 1, sayBest: true }], [{ at: 2, sayBest: true }], [{ at: 0, hear: 'sleeper' }], [{ at: 0, hear: 'door' }],
  [{ at: -1, hear: 'sleeper' }, { at: 1, sayBest: true }], [{ at: 0, hear: 'sleeper' }, { at: 1, sayBest: true }], [{ at: -1, hear: 'door' }, { at: 2, sayBest: true }], [{ at: -1, hear: 'door' }, { at: -1, hear: 'door' }]];
for (let x = 0; x < SEAL.exchanges.length; x++) {
  const X = SEAL.exchanges[x];
  for (const plan of plans) {
    const zip = replay(base);   // fresh each time: what he knows after the inward place
    const r = sealRound(X, SEAL.reads, zip, plan, SEAL.sources, INWARD.ribbon);
    console.log(`  ex ${x + 1} ${plan.map(p => (p.at < 0 ? 'before' : 'after word ' + (p.at + 1)) + ' ' + (p.hear ? 'hear ' + p.hear : 'say best')).join(', ') || 'wait'} -> ${r.result}: ${r.air.join(' ')}`);
  }
}
