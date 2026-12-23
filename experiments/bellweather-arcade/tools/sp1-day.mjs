// (task SP1) The day's last proof: the split of the committed files and the split of the checkout differ only by the lines that also differ
// between the two inputs, each in its new place.
//   node tools/sp1-day.mjs --co <committed, old> --cn <committed, split> --wo <checkout, old> --wn <checkout, split> [--md places.md]
// Lines are evened as in sp1-lines.mjs. Imports, the parts' interfaces and the tables of names follow from the lines and are listed apart, to be read.
import fs from 'node:fs';
import { CLOSURES, DATA } from './split-closure-table.mjs';
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; }, [CO, CN, WO, WN] = ['co', 'cn', 'wo', 'wn'].map(arg); if (!CO || !CN || !WO || !WN) { console.error('--co --cn --wo --wn'); process.exit(2); }
const even = s => s.trim().replace(/(?<![\w$])\$\./g, '').replace(/(?<=^|[{,]\s*)(\w+): \1(?=\s*[,}])/g, '$1').replace(/^export (?=type |interface )/, '');
const load = (r, f) => { const p = `${r}/src/${f}`; return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n') : []; };
/** a file's own lines, and beside them what only follows from them */
const parts = (r, f) => { const L = load(r, f), own = [], made = []; for (let i = 0; i < L.length; i++) { const s = L[i], put = o => o.push({ k: even(L[i]), s: L[i].trim(), f, i: i + 1 });
  if (!s.trim()) continue; if (/^\s*import |^export (?:type )?\{/.test(s)) { do put(made); while (!/from '[^']+'/.test(L[i]) && ++i < L.length); continue; }
  if (/^export interface (?:Play|Run)[A-Z]\w* (?:extends .*)?\{/.test(s) && !/PlayOpts|PlaySlots/.test(s)) { put(made); if (!/\{\}\s*$/.test(s)) while (L[i] !== '}' && ++i < L.length) put(made); continue; }
  if (/^ {2}return \{ {3}\/\/ \(task SP1\)|^ {2}expose<\w+>\(\$, \{$/.test(s)) { put(made); while (!/^ {2}\}\)?;$/.test(L[i]) && ++i < L.length) put(made); continue; } put(own); } return { own, made }; };
const diff = (x, y) => { let a = 0, n = x.length, m = y.length; while (a < n && a < m && x[a].k === y[a].k) a++; while (n > a && m > a && x[n - 1].k === y[m - 1].k) { n--; m--; } x = x.slice(a, n); y = y.slice(a, m); n = x.length; m = y.length;
  const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = x[i].k === y[j].k ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const gone = [], come = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && x[i].k === y[j].k) { i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) gone.push(x[i++]); else come.push(y[j++]); } return { gone, come }; };
const sum = (o, n, fs_, key) => { const r = { gone: [], come: [] }; for (const f of fs_) { const d = diff(parts(o, f)[key], parts(n, f)[key]); r.gone.push(...d.gone); r.come.push(...d.come); } return r; };
let faults = 0; const md = [], say = s => { console.log(s.slice(0, 330)); md.push(s); };
for (const S of [...CLOSURES, ...DATA]) {
  const P = Object.values(S.parts), news = [...new Set([S.file, S.ctx?.file, ...P.map(p => p.file)].filter(Boolean))], A = sum(CO, WO, [S.file], 'own'), B = sum(CN, WN, news, 'own');
  // the lines cut by the table count as their pieces, in both
  const cut = xs => xs.flatMap(x => { const c = (S.splits ?? []).find(c => x.s === c.old || x.s.startsWith(c.old + '   //')); return c ? c.now.map((n, i) => { const s = n + (i === c.now.length - 1 ? x.s.slice(c.old.length) : ''); return { ...x, k: even(s), s }; }) : [x]; });
  say(`\n## ${S.file}: the checkout has ${A.come.length} lines the commit has not, and lacks ${A.gone.length}`);
  for (const side of ['gone', 'come']) { const bag = new Map(); for (const x of cut(A[side])) (bag.get(x.k) ?? bag.set(x.k, []).get(x.k)).push(x); const over = [];
    for (const x of B[side]) { const b = bag.get(x.k); if (b?.length) { const w = b.shift(); if (side === 'come') md.push(`  ${w.f}:${w.i} -> ${x.f}:${x.i}  ${x.s.slice(0, 110)}`); } else over.push(x); }
    const other = B[side === 'gone' ? 'come' : 'gone'].map(x => x.k), inp = A[side === 'gone' ? 'come' : 'gone'].map(x => x.k), left = [...bag.values()].flat();
    // the same line taken out here and put in there, in the inputs or in the results only: the aligner's choice between equal lines, or a line that moved
    const both = (x, set) => set.includes(x.k), dull = x => x.k.length < 4;
    for (const x of over) { if (dull(x)) continue; faults++; say(`FAULT ${side === 'gone' ? 'the split lacks' : 'the split has'} a line that is the same in both inputs${both(x, other) ? ' (it stands in another place)' : ''}: ${x.f}:${x.i}  ${x.s}`); }
    for (const x of left) { if (dull(x)) continue; if (both(x, inp)) { say(`note: moved between the inputs, not between the splits: ${x.f}:${x.i}  ${x.s}`); continue; } faults++; say(`FAULT ${side === 'gone' ? 'taken out of' : 'put into'} the checkout, and not seen in its split: ${x.f}:${x.i}  ${x.s}`); } }
  const M = sum(CN, WN, news, 'made'); if (M.gone.length + M.come.length) { say(`  what follows from them (imports, interfaces, tables of names): ${M.gone.length} lines out, ${M.come.length} in`); for (const x of M.gone) md.push(`  - ${x.f}:${x.i}  ${x.s}`); for (const x of M.come) md.push(`  + ${x.f}:${x.i}  ${x.s}`); }
  const bare = A.come.filter(x => !/\(task \w+/.test(x.s) && x.k.length > 3); if (bare.length) { say(`  ${bare.length} of the checkout's own lines carry no task's mark (they are in the list)`); for (const x of bare) md.push(`  no mark: ${x.f}:${x.i}  ${x.s.slice(0, 160)}`); }
}
if (arg('md')) fs.writeFileSync(arg('md'), md.join('\n') + '\n');
say(faults ? `\n${faults} FAULTS` : '\nthe two splits differ by the unlanded lines only'); process.exitCode = faults ? 1 : 0;
