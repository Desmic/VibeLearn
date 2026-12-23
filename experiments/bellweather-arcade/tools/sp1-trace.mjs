// (task SP1) Proof 4, the same level: compares what the game did in whole runs of the old build and of the new one.
//   node tools/sp1-trace.mjs --before a/trace.json[,b/trace.json] --after c/trace.json[,d/trace.json]
// Kinds run, play, word, shot, control: what, who, text, from, to; `by` (files and functions), times, frames and heldFor are left out. The same events
// must be there as often; run, shot and control in the same order; play and word may swap neighbours. Any other difference is a fault until explained.
// Kinds line and voice vary by themselves (the town speaks at random): only what no old run did is printed.
import { readFileSync } from 'node:fs';
const list = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1].split(',') : []; }, B = list('before'), A = list('after'); if (!B.length || !A.length) { console.error('--before a[,b] --after c[,d]'); process.exit(2); }
const STRICT = ['run', 'shot', 'control'], LOOSE = ['play', 'word'], KINDS = [...STRICT, ...LOOSE], NEAR = 3;
// `control`'s `by` says who holds him (words, not a file): kept when it is a sentence
const say = e => { const d = e.data ?? {}, o = [e.kind, e.what]; for (const k of ['who', 'text', 'from', 'to']) if (d[k] !== undefined) o.push(`${k}=${JSON.stringify(d[k])}`); if (e.kind === 'control' && typeof d.by === 'string') o.push(`by=${d.by}`); return o.join(' '); };
const load = f => { const J = JSON.parse(readFileSync(f, 'utf8')); if (J.count?.lost) console.log(`NOTE ${f}: the recorder lost ${J.count.lost} events`); return (Array.isArray(J) ? J : J.events).map((e, i) => ({ ...e, i, s: say(e) })); };
const bag = es => { const m = new Map(); for (const e of es) m.set(e.s, (m.get(e.s) ?? 0) + 1); return m; };
/** the first place two orders part, by the shortest way of telling: what must be taken out or put in */
const orderDiff = (x, y) => { const n = x.length, m = y.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = x[i].s === y[j].s ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); const o = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && x[i].s === y[j].s) { i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) o.push({ side: 'old', at: i, e: x[i++] }); else o.push({ side: 'new', at: j, e: y[j++] }); } return o; };
let faults = 0; const fault = s => { faults++; console.log('  DIFFERENT ' + s); }, before = B.map(f => [f, load(f)]), after = A.map(f => [f, load(f)]);
const compare = (fa, a, fb, b) => {
  console.log(`\n${fa}\n${fb}`);
  for (const k of KINDS) { const x = a.filter(e => e.kind === k), y = b.filter(e => e.kind === k), bx = bag(x), by = bag(y), f0 = faults;
    for (const s of new Set([...bx.keys(), ...by.keys()])) if ((bx.get(s) ?? 0) !== (by.get(s) ?? 0)) fault(`${s}: ${bx.get(s) ?? 0} times, now ${by.get(s) ?? 0} (first at ${(x.find(e => e.s === s) ?? y.find(e => e.s === s)).t.toFixed(1)} s)`);
    if (faults === f0) { const d = orderDiff(x, y); if (STRICT.includes(k)) { for (const q of d.filter(q => q.side === 'new')) fault(`${k}: another order at ${q.e.t.toFixed(1)} s: ${q.e.s}`); }
      else for (const q of d.filter(q => q.side === 'new')) { const p = d.find(p => p.side === 'old' && p.e.s === q.e.s && !p.used); if (p) { p.used = true; if (Math.abs(p.at - q.at) > NEAR) fault(`${k}: moved ${q.at - p.at} places at ${q.e.t.toFixed(1)} s: ${q.e.s}`); } } }
    console.log(`  ${k.padEnd(8)} ${String(x.length).padStart(4)} and ${String(y.length).padStart(4)}  ${faults === f0 ? 'the same' : 'NOT THE SAME'}`); }
};
if (before.length > 1) { console.log('── the two old runs beside each other (what differs here varies by itself)'); const f = faults; compare(...before[0], ...before[1]); if (faults > f) console.log('  (the old build does not repeat itself in these: weigh the new one with that in mind)'); faults = f; }
console.log('\n── old beside new'); for (const [fa, a] of before) for (const [fb, b] of after) compare(fa, a, fb, b);
for (const k of ['line', 'voice']) { const old = bag(before.flatMap(([, es]) => es.filter(e => e.kind === k))), odd = [...bag(after.flatMap(([, es]) => es.filter(e => e.kind === k)))].filter(([s]) => !old.has(s)); console.log(`\n${k}: ${odd.length} kinds of event that no old run had${odd.length ? ' (each needs a reason)' : ''}`); for (const [s, n] of odd) console.log(`  ${n} x ${s}`); }
console.log(faults ? `\n${faults} differences to explain` : '\nthe same level in run, shot, control, play and word'); process.exitCode = faults ? 1 : 0;
