// (task TN1) one job of TN1's: Blender through the PC's gate, then the sheet, with no shell loop.
//   node tools/probes/tn1-run.mjs <name> <script in authoring/props/town> <sheet script or -> [args for the Blender script...]
// Stills go to _scratch_review/tn1/<name>/, Blender's output to <name>.log, the sheet to <name>.jpg.
import { openSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { runHeavy } from '../lib/heavy-gate.mjs';
const [name, script, sheet, ...rest] = process.argv.slice(2), S = 'E:/Projects/VibeLearn/_scratch_review/tn1', G = 'E:/Projects/VibeLearn/experiments/bellweather-arcade', A = G + '/authoring/props/town/';
mkdirSync(S + '/tmp', { recursive: true }); process.env.TEMP = process.env.TMP = 'E:\\Projects\\VibeLearn\\_scratch_review\\tn1\\tmp'; process.chdir(G);
process.argv.length > 4 || (console.error('name script sheet'), process.exit(2));
const log = `${S}/${name}.log`;
const code = await runHeavy('E:/Program Files/Blender Foundation/Blender 5.2/blender.exe', ['-b', '-t', '4', '--factory-startup', '--log-file', log, '--python-exit-code', '3', '--python', A + script, '--', `${S}/${name}`, ...rest], { lane: 'blender', label: 'tn1/' + name });
let sheetCode = 0; if (!code && sheet !== '-') sheetCode = spawnSync('python', [A + sheet, `${S}/${name}`, `${S}/${name}.jpg`], { stdio: 'inherit' }).status ?? 1;
console.log(`TN1 JOB OVER ${name}: blender ${code}, sheet ${sheetCode}`); void openSync;
