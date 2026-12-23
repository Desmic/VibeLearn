// Task DU1: type-checks today's checkout AS IF my lines were in it. A copy of src (text only) goes to _scratch_review/du1/game-a/check/src, where the
// packages of my build copy are found one folder up; game-a/src and game-a/out, which a queued run uses, are not touched. No build.
//   node tools/probes/du1-types.mjs      (from experiments/bellweather-arcade; one process, ends with "DU1 TYPES ENDED")
import { cpSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
const to = resolve('../../_scratch_review/du1/game-a/check'), run = (c, a, o = {}) => spawnSync(c, a, { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' }, ...o }).status;
cpSync('src', `${to}/src`, { recursive: true, force: true }); copyFileSync('tsconfig.json', `${to}/tsconfig.json`);
const wired = run('python', ['tools/probes/du1-wire.py', `${to}/src`]), types = wired === 0 ? run(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--noEmit', '-p', '.'], { cwd: to }) : 'not run';
console.log(`DU1 TYPES ENDED: wire ${wired}, tsc ${types}`); process.exitCode = wired || types ? 1 : 0;
