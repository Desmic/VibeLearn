// (supervisor, 24 Dec 2026) Does this build START? One short run on the Intel chip (the logic lane), for a landing.
//   VL_CHIP=intel VL_LOGIC_FIRST=1 node tools/landing/idx-start.mjs <build>/out <folder for its log> [seconds to stay, default 12]
// Why: on 24 Dec the first joined build type-checked clean and stopped while the play was being built ("Cannot access 'g' before
// initialization", ledger JB1-D1). A type check cannot see that. This opens the page as a player would get it, waits until the game
// says it is ready, stays a few seconds, and fails on any page error. It proves the start only: nothing about look, motion, sound
// or speed (the Intel chip at the Low tier), and nothing of the level past its first seconds.
// Last line: "START OK" (exit 0) or "START FAILED: <why>" (exit 1).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { openGame, takeLock } from '../probes/lib/player.mjs';

const [root, out, secs] = process.argv.slice(2);
if (!root || !out) { console.error('usage: VL_CHIP=intel node tools/landing/idx-start.mjs <build>/out <folder for its log> [seconds]'); process.exit(2); }
if (process.env.VL_CHIP !== 'intel') { console.error('START FAILED: run it with VL_CHIP=intel (it must not take a look window on the RTX)'); process.exit(2); }
const stay = Math.max(4, Number(secs) || 12) * 1000, folder = path.resolve(out);

const give = await takeLock('landing-start');
let why = '';
try {
  const g = await openGame({ root, out: folder, size: '844x390', trace: false });
  try {
    await g.wait(stay);
    const s = await g.state().catch(e => ({ error: String(e.message || e).slice(0, 200) }));
    g.log('after', stay / 1000, 's:', s);
    const drawn = await g.ev(() => window.__arcade.snapshot().frames).catch(() => 0);
    g.log('frames drawn', drawn);
    if (!(drawn > 5)) why = `only ${drawn} frames were drawn`;
  } finally { await g.close(); }
} catch (e) { why = 'the page did not become ready: ' + String(e && e.message || e).slice(0, 300); }
give();
let errors = [];
try { errors = readFileSync(folder + '/log.txt', 'utf8').split('\n').filter(l => /PAGE ERROR/.test(l)); } catch { /* no log: the page never opened */ }
if (errors.length && !why) why = `${errors.length} page error(s): ` + errors[0].replace(/^\s*[\d.]+\s*/, '').slice(0, 240);
for (const l of errors.slice(0, 8)) console.log(l);
console.log(why ? 'START FAILED: ' + why : 'START OK');
process.exit(why ? 1 : 0);
