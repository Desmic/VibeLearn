// The gate: every static check, one after the other, none stopping the rest. (Until 10 Dec 2026 `npm run check` was one
// `&&` chain: the first red check hid the nine after it, and a red line became normal.)
//   bash tools/build.sh && npm run -s check          node tools/check-all.mjs [--only a,b] [--list] [--verbose]
// Prints one line per check and a final count; exit 1 when any check fails.
//
// Expected failures: a few checks print ✗ on purpose (a self-test that feeds the check a trapped puzzle, which it must
// catch). Each such check lists the ✗ lines it must print (`expect`). They are shown as "expected", and a check passes
// only when its exit code is 0 AND its ✗ lines are exactly those. A missing or a new ✗ line fails the check, so a real
// failure cannot hide among the deliberate ones.
// Each check's full output goes to quality/<build>/check-logs/<id>.log (git-ignored).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildId } from './lib/build-id.mjs';

const node = (file, ...args) => [process.execPath, file, ...args];
const TRAP = [/cannot be finished without a wrong answer/, /SOFTLOCK: 1 reachable state\(s\) can never finish; e\.g\. after smash/];
const FIXTURE = 'fixtures/night-market/game.mjs';

/** id, what it is, the command, and the ✗ lines it must print (the deliberate ones) */
export const CHECKS = [
  { id: 'tsc', what: 'types (build config)', cmd: ['node', 'node_modules/typescript/bin/tsc', '--noEmit', '-p', 'tsconfig.build.json'] },   // not npx: spawnSync can't start npx.cmd on Windows
  { id: 'toolsyntax', what: 'every tool parses', cmd: node('tools/toolsyntax.mjs') },
  { id: 'storycheck', what: 'manifest, story, stations', cmd: node('tools/storycheck.mjs', '--root', 'out') },
  { id: 'rulecheck', what: 'every puzzle solvable, no softlock', cmd: node('tools/rulecheck.mjs', '--root', 'out'),
    expect: TRAP, why: 'self-test: a trapped puzzle must be caught' },
  { id: 'kitcheck', what: 'kit apart from the game, every tool listed', cmd: node('tools/kitcheck.mjs') },
  { id: 'kittest', what: 'kit rules on made-up cases', cmd: node('tools/kittest.mjs') },
  { id: 'uttercheck', what: 'utterances solvable', cmd: node('tools/uttercheck.mjs') },
  { id: 'ngramcheck', what: 'next-word labs solvable', cmd: node('tools/ngramcheck.mjs') },
  { id: 'laddercheck', what: 'ladders: every rung solvable', cmd: node('tools/laddercheck.mjs') },
  { id: 'teachcheck', what: 'every stop teaches its rule (known gaps only)', cmd: node('tools/teachcheck.mjs'), ownList: true },   // (its ✗ lines are its dated list of known gaps; its exit code says whether exactly those fail)
  { id: 'pealcheck', what: 'the Peal', cmd: node('tools/pealcheck.mjs') },
  { id: 'shadersafe', what: 'shaders safe on a real GPU', cmd: node('tools/shadersafe.mjs') },
  { id: 'tapsafe', what: 'taps are safe', cmd: node('tools/tapsafe.mjs') },
  { id: 'blindcheck', what: 'blind play-test brief', cmd: node('tools/blindcheck.mjs') },
  // the second game (data only), the same checks as `npm run check:fixture`, split so one failure does not hide the next
  { id: 'fixture-story', what: 'fixture game: manifest, story', cmd: node('tools/storycheck.mjs', '--root', 'out', '--game', FIXTURE) },
  { id: 'fixture-rules', what: 'fixture game: puzzles', cmd: node('tools/rulecheck.mjs', '--root', 'out', '--game', FIXTURE),
    expect: TRAP, why: 'self-test: a trapped puzzle must be caught' },
  { id: 'fixture-intent', what: 'fixture game: intent', cmd: node('tools/intent.mjs', '--game', FIXTURE), quiet: true },
  { id: 'assetcheck', what: 'models within budget', cmd: node('tools/assetcheck.mjs') },
];

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
if (process.argv.includes('--list')) {
  for (const c of CHECKS) console.log(`${c.id.padEnd(15)} ${c.what}${c.expect ? `   (${c.expect.length} expected ✗: ${c.why})` : ''}`);
  process.exit(0);
}
const only = arg('only', '')?.split(',').filter(Boolean) ?? [];
const unknown = only.filter(o => !CHECKS.some(c => c.id === o));
if (unknown.length) { console.log(`unknown check: ${unknown.join(', ')} (see --list)`); process.exit(2); }
const verbose = process.argv.includes('--verbose');

if (!existsSync('out/build.json')) { console.log('out/ is not built: run `bash tools/build.sh` first'); process.exit(2); }
const build = buildId('out');
let stale = '';
{ // a build older than the sources it was made from
  const newest = d => readdirSync(d, { withFileTypes: true }).reduce((m, e) => Math.max(m, e.isDirectory() ? newest(join(d, e.name)) : statSync(join(d, e.name)).mtimeMs), 0);
  if (newest('src') > statSync('out/build.json').mtimeMs + 2000) stale = '  (note: src/ changed after out/ was built: run bash tools/build.sh)';
}
const logDir = join('quality', build, 'check-logs'); mkdirSync(logDir, { recursive: true });
console.log(`check: build ${build}${stale}`);

let ran = 0, passed = 0, expectedSeen = 0; const failed = [];
for (const c of CHECKS) {
  if (only.length && !only.includes(c.id)) continue;
  ran++;
  const t0 = Date.now(), r = spawnSync(c.cmd[0], c.cmd.slice(1), { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600000 });
  const secs = ((Date.now() - t0) / 1000).toFixed(1), text = (r.stdout ?? '') + (r.stderr ?? '') + (r.error ? `\n${r.error.message}` : '');
  writeFileSync(join(logDir, `${c.id}.log`), text);
  const lines = text.split('\n').map(l => l.replace(/\r$/, ''));
  const crosses = lines.filter(l => /^\s*✗/.test(l));
  // every deliberate ✗ must appear exactly once, and nothing else may
  const want = [...(c.expect ?? [])], unexpected = [];
  for (const l of crosses) { const i = want.findIndex(re => re.test(l)); i >= 0 ? want.splice(i, 1) : unexpected.push(l.trim()); }
  const seen = (c.expect?.length ?? 0) - want.length;
  const problems = [];
  if (r.status !== 0) problems.push(r.error ? `could not run: ${r.error.message}` : r.signal ? `killed (${r.signal})` : `exit ${r.status}`);
  if (unexpected.length && r.status === 0 && !c.ownList) problems.push(`${unexpected.length} unexpected ✗ line(s) with exit 0`);
  if (want.length) problems.push(`expected ✗ line(s) missing (the self-test no longer catches): ${want.map(w => w.source).join(' | ')}`);
  const tail = [...lines].reverse().find(l => l.trim()) ?? '';
  if (!problems.length) {
    passed++; expectedSeen += seen;
    console.log(`  ok    ${c.id.padEnd(15)} ${secs.padStart(5)} s   ${c.expect ? `${seen} expected ✗ (${c.why})` : c.quiet || !tail.trim() ? c.what : tail.trim().slice(0, 100)}`);
  } else {
    failed.push(c.id);
    console.log(`  FAIL  ${c.id.padEnd(15)} ${secs.padStart(5)} s   ${problems.join('; ')}`);
    const show = unexpected.length ? unexpected : lines.filter(l => l.trim()).slice(-6);
    for (const l of (verbose ? lines.filter(x => x.trim()) : show.slice(0, 12))) console.log(`          ${l.slice(0, 240)}`);
    console.log(`          log: ${join(logDir, c.id + '.log')}`);
  }
}
const exp = expectedSeen ? `; ${expectedSeen} ✗ lines are expected (deliberate self-test cases)` : '';
console.log(`\ncheck: ${ran} run, ${passed} passed, ${failed.length} FAILED${failed.length ? ` (${failed.join(', ')})` : ''}${exp}`);
process.exit(failed.length ? 1 : 0);
