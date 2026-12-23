// Task PL1: several of pl1-look.mjs's runs one after another in one look slot (each a fresh browser).
//   VL_LOOK=1 node tools/probes/pl1-all.mjs <label> <size> <parts> [<parts> ...]    parts: see pl1-look.mjs
import { spawnSync } from 'node:child_process';
import { takeLock } from './lib/player.mjs';
const [label, size, ...sets] = process.argv.slice(2), S = 'E:/Projects/VibeLearn/_scratch_review/pl1', back = await takeLock('pl1');
for (const p of sets) spawnSync(process.execPath, ['tools/probes/pl1-look.mjs', S + '/game-a/out', `${S}/${label}-${size}-${p.replace(/,/g, '_')}`, size, p], { stdio: 'inherit', env: { ...process.env, VL_LOCK_HELD: '1' }, timeout: 420000 });
back(); process.exit(0);
