// Task DU1: type-checks today's checkout AS IF my lines were in it. A copy of src (text only) goes to _scratch_review/du1/game-a/check/src, where the
// packages of my build copy are found one folder up; game-a/src and game-a/out, which a queued run uses, are not touched. No build.
//   node tools/probes/du1-types.mjs      (from experiments/bellweather-arcade; one process, ends with "DU1 TYPES ENDED")
import { cpSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
const to = resolve('../../_scratch_review/du1/game-a/check'), run = (c, a, o = {}) => spawnSync(c, a, { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' }, ...o }).status;
const next = resolve('../../_scratch_review/du1/next'), later = process.argv.includes('--next');   // (--next: with my files that wait beside the checkout until a landing is over) (task DU1)
cpSync('src', `${to}/src`, { recursive: true, force: true }); if (later) cpSync(`${next}/src`, `${to}/src`, { recursive: true, force: true }); copyFileSync('tsconfig.json', `${to}/tsconfig.json`);   // (task DU1)
const wired = run('python', [later ? `${next}/tools/probes/du1-wire.py` : 'tools/probes/du1-wire.py', `${to}/src`]), types = wired === 0 ? run(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--noEmit', '-p', '.'], { cwd: to }) : 'not run';   // (task DU1)
console.log(`DU1 TYPES ENDED: wire ${wired}, tsc ${types}`); process.exitCode = wired || types ? 1 : 0;
