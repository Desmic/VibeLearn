#!/usr/bin/env node
// Hold the game lock while a command runs (supervisor, 22 Dec). For scripts and outside agents that do not use tools/probes/lib/player.mjs.
//   node tools/lock.mjs look <who> -- <command> [args...]     one of the shared look slots: stills, walks, sound capture, does-it-work
//   node tools/lock.mjs timing <who> -- <command> [args...]   the game alone on the card: anything whose frame times, stalls or load times are reported
//   node tools/lock.mjs logic <who> -- <command> [args...]    the Intel chip's one slot (23 Dec): what the game does, at the Low tier and 844x390
// The lock is given back when the command ends, however it ends. See tools/probes/README.md, "Two kinds of hold".
import { spawn } from 'node:child_process';
import { takeLock } from './probes/lib/player.mjs';
const [kind, who, dd, ...cmd] = process.argv.slice(2);
if (!['look', 'timing', 'logic'].includes(kind) || !who || dd !== '--' || !cmd.length) { console.error('usage: node tools/lock.mjs look|timing|logic <who> -- <command> [args...]'); process.exit(2); }
const give = await takeLock(who, console.log, { look: kind === 'look', logic: kind === 'logic' });
const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: true, env: { ...process.env, VL_LOCK_HELD: '1', ...(kind === 'logic' ? { VL_CHIP: 'intel' } : {}) } });
child.on('exit', code => { give(); process.exit(code ?? 1); });
child.on('error', e => { console.error(String(e)); give(); process.exit(1); });
