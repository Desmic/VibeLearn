// (task SP1) Proof 1, the lines: did every line of the four old files only move? Knows nothing of the mover: it reads text.
//   node tools/sp1-lines.mjs --old <game copy> --new <game copy> [--only play,run,data] [--md <remainder.md>]
// Joins the new files' lines, drops imports, the parts' interfaces, `return {...}` and `expose({...})` tables (each row of which must be a plain
// name or a plain getter and setter), strips `$.`, turns `{ root: root }` into `{ root }`, evens out indentation and line endings, and compares the
// two as sorted lists. What is left over is printed, old beside new; new lines marked `(task SP1)` are glue and are listed apart.
// It refuses a destructured `$`, a spread part, a name of `$` frozen in a builder's own body, and a write to `$.name` that has no setter.
import fs from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, OLD = arg('old'), NEW = arg('new'), ONLY = arg('only', 'play,run,data').split(',');
if (!OLD || !NEW) { console.error('--old <game copy> --new <game copy>'); process.exit(2); }
const SETS = {
  play: { old: ['city/play.ts'], now: ['city/play.ts', 'city/play-ctx.ts', 'city/play-making.ts', 'city/play-guesses.ts', 'city/play-problems.ts', 'city/play-rides.ts', 'city/play-rows.ts', 'city/play-page.ts', 'city/play-loss.ts', 'city/play-resume.ts'] },
  run: { old: ['first-run.ts'], now: ['first-run.ts', 'run/run-ctx.ts', 'run/morning.ts', 'run/warden.ts', 'run/return.ts', 'run/early.ts', 'run/gate.ts', 'run/resume.ts'] },
  data: { old: ['worlds/first-words-play.ts', 'worlds/first-words-run.ts'], now: ['worlds/first-words-play.ts', 'worlds/first-words-play-making.ts', 'worlds/first-words-play-problems.ts', 'worlds/first-words-play-page.ts', 'worlds/first-words-play-guesses.ts',
    'worlds/first-words-run.ts', 'worlds/first-words-run-morning.ts', 'worlds/first-words-run-warden.ts', 'worlds/first-words-run-return.ts', 'worlds/first-words-run-gate.ts', 'worlds/first-words-run-early.ts'] },
};
let faults = 0; const fault = (...a) => { faults++; console.log('FAULT', ...a); }, md = [];
const load = (root, f) => { const p = `${root}/src/${f}`; return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n') : null; };
const even = s => { let t = s.trim().replace(/(?<![\w$])\$\./g, ''); t = t.replace(/(?<=^|[{,]\s*)(\w+): \1(?=\s*[,}])/g, '$1').replace(/^export (?=type |interface )/, ''); return t; };
// a table of names: only `a`, `get a() { return a; }`, `set a(v) { a = v; }`
const tableRow = /^\s*(?:(?:get (\w+)\(\) \{ return \1; \}|set (\w+)\(v\) \{ \2 = v; \}|(\w+)),\s*)+$/;

for (const id of ONLY) {
  const S = SETS[id], o = S.old.flatMap(f => load(OLD, f).map(s => ({ s, f }))), n = [], setters = new Map(), writes = [], given = new Map();
  for (const f of S.now) {
    const L = load(NEW, f); if (!L) { if (!/resume/.test(f)) fault(`${f} is not there`); continue; }
    for (let i = 0; i < L.length; i++) { const s = L[i], at = `${f}:${i + 1}`; if (/^\/\//.test(s)) { n.push({ s, f, i: i + 1, top: f !== S.now[0] && L.slice(0, i).every(q => /^\/\//.test(q)) }); continue; }
      if (/\}\s*=\s*\$(?![\w.])/.test(s)) fault(`${at} takes \`$\` apart: ${s.trim().slice(0, 120)}`);
      if (/\.\.\.\s*(?:\$(?![\w{.])|build[A-Z]\w*\(\$\))/.test(s)) fault(`${at} spreads \`$\` or a part: ${s.trim().slice(0, 120)}`);
      if (/^ {2}(?:const|let) (?:[^(){}]*, )?\w+(?:: [^=]+)? = \$\.\w+\s*[;,]/.test(s) && !/^ {2}const o = \$\.o;/.test(s)) fault(`${at} freezes a name of \`$\` for the whole part: ${s.trim().slice(0, 120)}`);
      for (const m of s.replace(/typeof \$\.\w+/g, 'typeof x').matchAll(/(?<![\w$])\$\.(\w+)\s*(?:=(?![=>])|[+\-*/%|&^]=|\?\?=|\|\|=|&&=|\+\+|--)|(?:\+\+|--)\$\.(\w+)/g)) writes.push({ name: m[1] ?? m[2], at });
      // skip the parts' interfaces and the tables
      if (id !== 'data' && /^export interface (?:Play|Run)[A-Z]\w* (?:extends .*)?\{/.test(s) && !/PlayOpts|PlaySlots/.test(s)) { if (/\{\}\s*$/.test(s)) continue; while (L[++i] !== '}') if (!/^ {2}(readonly )?\w+: .*;$/.test(L[i])) fault(`${f}:${i + 1} is no plain member: ${L[i].slice(0, 100)}`); continue; }
      if (/^ {2}return \{ {3}\/\/ \(task SP1\)|^ {2}expose<\w+>\(\$, \{$/.test(s)) { while (!/^ {2}\}\)?;$/.test(L[++i])) { if (!L[i].trim()) continue; if (!tableRow.test(L[i])) fault(`${f}:${i + 1} is no plain table of names: ${L[i].slice(0, 140)}`);
        for (const m of L[i].matchAll(/set (\w+)\(v\)/g)) setters.set(m[1], f); for (const m of L[i].matchAll(/get (\w+)\(\)|(?<=^\s*|, )(\w+)(?=,)/g)) { const k = m[1] ?? m[2]; if (given.has(k)) fault(`${k} is given by ${given.get(k)} and by ${f}`); given.set(k, f); } } continue; }
      n.push({ s, f, i: i + 1 });
    }
  }
  const drop = s => !s.trim() || /^\s*import /.test(s) || /^\/\//.test(s) && /split from|\(task SP1\)/.test(s);
  const bag = new Map(); for (const x of o) if (!drop(x.s)) { const k = even(x.s); (bag.get(k) ?? bag.set(k, []).get(k)).push(x); }
  const left = [], glue = []; for (const x of n) { if (drop(x.s)) continue; const k = even(x.s), b = bag.get(k); if (b?.length) { b.pop(); continue; } (/\(task SP1\)/.test(x.s) || x.top || /^\};?$/.test(k) ? glue : left).push(x); }
  const gone = [...bag.values()].flat();
  for (const w of writes) if (!setters.has(w.name)) fault(`${w.at} writes $.${w.name}, which has no setter`);
  for (const [k, f] of setters) if (!writes.some(w => w.name === k)) fault(`${k} (${f}) has a setter and nobody writes it`);
  const say = s => { console.log(s); md.push(s); };
  say(`\n## ${id}: ${o.filter(x => !drop(x.s)).length} old lines, ${gone.length} of them not found word for word; ${left.length} new lines left over; ${glue.length} lines of marked glue; ${setters.size} setters: ${[...setters.keys()].sort().join(', ')}`);
  if (gone.length) say('### old, not found'); for (const x of gone) say(`  ${x.f}  ${x.s.trim()}`);
  if (left.length) say('### new, not in the old'); for (const x of left) say(`  ${x.f}:${x.i}  ${x.s.trim()}`);
  md.push('### glue'); for (const x of glue) md.push(`  ${x.f}:${x.i}  ${x.s.trim()}`);
}
if (arg('md')) fs.writeFileSync(arg('md'), md.join('\n') + '\n');
console.log(faults ? `\n${faults} FAULTS` : '\nno faults; read what is left over'); process.exitCode = faults ? 1 : 0;
