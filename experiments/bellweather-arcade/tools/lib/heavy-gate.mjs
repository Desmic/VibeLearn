#!/usr/bin/env node
// heavy-gate.mjs (supervisor, 23 Dec 2026): ONE gate on this PC for the jobs that take every processor thread: the type check and the build's compile.
//
// Why (measured that evening, with about fifty workers in the one checkout): seven type checks and five builds ran AT ONCE, each on all 16 processor
// threads, beside Blender jobs and the game windows. About 580 threads were waiting for 16; starting ANY process took 26 to 95 s; a game window took
// three and a half minutes to open and the look queue moved one place in half an hour; one build had been running for 29 minutes. Seven type checks
// at once also hold about 15 GB. Two at a time on four threads each do the same work sooner, and leave the processor to everything else.
//
// How: the compiler's own launcher (node_modules/typescript/lib/tsc.js, which every `tsc` on this PC goes through, also in the build copies, whose
// node_modules is a link to the checkout's) calls runHeavy() below. A lane has slot files in _scratch_review/heavylock:
//   tsc-1.free            a free slot. It is TAKEN by renaming it (only one renamer wins) to
//   tsc-1.held-<pid>-<ms> and given back by renaming it to tsc-1.free. Nothing is ever deleted.
// The holder touches its file every 5 s; a held file untouched for 60 s (its holder was killed) is taken over by whoever waits.
// To open a third slot, make an empty file tsc-3.free there. To close one, rename a FREE slot to off-tsc-3. Both work at once, for every worker.
// Every job writes one line to _scratch_review/heavylock/log.txt (waited, ran, exit code, where). Nothing is printed: scripts read tsc's output.
// It fails OPEN: whatever goes wrong in the gate, the job runs as it always did. After 20 minutes of waiting (Blender: 90) a job runs anyway and the log says so.
// VL_HEAVY=0 runs a job without the gate. tsc --version, --help, --init, --watch and the like never wait.
//   also: node tools/lib/heavy-gate.mjs <lane> -- <command> [args...]     any command through a lane (lanes: tsc, blender)
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.env.VL_HEAVY_BASE || 'E:/Projects/VibeLearn/_scratch_review/heavylock';
/** slots: how many slot files a lane is given the first time (afterwards the files themselves say). threads: GOMAXPROCS for the job (0: left alone). */
export const LANES = { tsc: { slots: 2, threads: 4, wait: 20 }, blender: { slots: 2, threads: 0, wait: 90 } };   // wait: the longest wait in minutes, after which a job runs anyway
const STALE = 60000, BEAT = 5000;
const LIGHT = new Set(['--version', '-v', '--help', '-h', '-?', '--all', '--init', '--watch', '-w', '--lsp', '--api', '--showConfig', '--listFilesOnly']);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hm = () => new Date().toTimeString().slice(0, 8);
const note = line => { try { appendFileSync(BASE + '/log.txt', line + '\n'); } catch { /* the log is a nicety */ } };
// (supervisor, 23 Dec 23:15: the PC ran out of memory; two Blender jobs at once hold several GB) the most slots of a lane in use at once can be set
//   without touching the slot files: a file max-<lane>.txt in the lock folder holding a number (1 = one job at a time). No file, or no number: every slot counts.
const most = lane => { try { const n = parseInt(readFileSync(`${BASE}/max-${lane}.txt`, 'utf8'), 10); return n > 0 ? n : 99; } catch { return 99; } };
const slotNo = (lane, name) => { const m = name.slice(lane.length + 1).match(/^(\d+)\./); return m ? +m[1] : 0; };

/** wait for a slot of the lane; returns the held file's path, or '' when the longest wait passed (the job then runs without a slot) */
async function take(lane) {
  const t0 = Date.now(); let none = 0;
  for (;;) {
    let names; try { names = readdirSync(BASE); } catch (e) { if (e.code !== 'ENOENT') throw e; mkdirSync(BASE, { recursive: true }); names = []; }
    const mine = names.filter(n => n.startsWith(lane + '-'));
    if (!mine.length) {   // a new folder: whoever makes the lane's marker makes its slots, once
      let first = false; try { writeFileSync(`${BASE}/init-${lane}`, hm(), { flag: 'wx' }); first = true; } catch (e) { if (e.code !== 'EEXIST') throw e; }
      if (first) { for (let n = 1; n <= LANES[lane].slots; n++) { try { writeFileSync(`${BASE}/${lane}-${n}.free`, '', { flag: 'wx' }); } catch { /* there already */ } } continue; }
      if (!none) none = Date.now(); if (Date.now() - none > 30000) throw Error(`no slot files for the lane "${lane}" in ${BASE}`);
      await sleep(500); continue;
    }
    none = 0;
    const cap = most(lane);   // (supervisor, 23 Dec 23:15) slots numbered above the cap are left alone, free or held
    for (const n of mine) {   // a free slot: take it by renaming it
      if (!n.endsWith('.free') || slotNo(lane, n) > cap) continue;
      const held = `${BASE}/${n.slice(0, -5)}.held-${process.pid}-${Date.now()}`;
      try { renameSync(`${BASE}/${n}`, held); return held; } catch { /* another took it first */ }
    }
    for (const n of mine) {   // a held slot whose holder has stopped: take it over (its age is counted from the later of its last touch and the time in its name)
      const m = /^(.+)\.held-(\d+)-(\d+)$/.exec(n); if (!m || slotNo(lane, n) > cap) continue;
      let touched = 0; try { touched = statSync(`${BASE}/${n}`).mtimeMs; } catch { continue; }
      if (Date.now() - Math.max(touched, +m[3]) < STALE) continue;
      const held = `${BASE}/${m[1]}.held-${process.pid}-${Date.now()}`;
      try { renameSync(`${BASE}/${n}`, held); note(`${hm()} ${lane} the slot ${m[1]} was taken over: its holder (process ${m[2]}) had stopped`); return held; } catch { /* another took it over first */ }
    }
    const waited = Date.now() - t0; if (waited > LANES[lane].wait * 60000) return '';
    await sleep(Math.max(150, 1200 / (1 + waited / 20000)) + Math.random() * 250);   // who has waited longer asks more often
  }
}

/** run exe with args through the lane; resolves with its exit code. It never throws once the job has started. */
export async function runHeavy(exe, args, { lane = 'tsc', label = '' } = {}) {
  const L = LANES[lane]; if (!L) throw Error('no such lane: ' + lane);
  const light = process.env.VL_HEAVY === '0' || (lane === 'tsc' && args.some(a => LIGHT.has(a)));   // the list is tsc's own switches; a Blender script's `-w` is no reason to skip the line
  const env = L.threads && !process.env.GOMAXPROCS ? { ...process.env, GOMAXPROCS: String(L.threads) } : process.env;
  const t0 = Date.now(); let held = '', why = '';
  if (!light) { try { held = await take(lane); if (!held) why = 'WENT AHEAD after the longest wait'; } catch (e) { why = 'NO GATE: ' + String(e.message || e).slice(0, 120); } }
  const t1 = Date.now();
  const beat = held ? setInterval(() => { try { const now = new Date(); utimesSync(held, now, now); } catch { /* taken over, or gone */ } }, BEAT) : null;
  let given = false;
  const give = () => { if (given) return; given = true; if (beat) clearInterval(beat); if (held) { try { renameSync(held, held.replace(/\.held-\d+-\d+$/, '.free')); } catch { /* it was taken over */ } } };
  process.on('exit', give);
  const where = label || `${path.basename(path.dirname(process.cwd()))}/${path.basename(process.cwd())}`;
  return await new Promise(resolve => {
    let over = false;
    const done = code => { if (over) return; over = true; give(); note(`${hm()} ${lane} pid ${process.pid} waited ${((t1 - t0) / 1000).toFixed(0)} s, ran ${((Date.now() - t1) / 1000).toFixed(0)} s, exit ${code}${light ? ' (not gated)' : why ? ` (${why})` : ''}  ${where}  ${args.join(' ').slice(0, 90)}`); resolve(code); };
    let child; try { child = spawn(exe, args, { stdio: 'inherit', env, windowsHide: true }); } catch (e) { console.error(String(e)); return done(1); }
    child.on('error', e => { console.error(String(e)); done(1); });
    child.on('exit', (code, signal) => done(code ?? (signal ? 1 : 0)));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [lane, dd, ...cmd] = process.argv.slice(2);
  if (!LANES[lane] || dd !== '--' || !cmd.length) { console.error('usage: node tools/lib/heavy-gate.mjs tsc|blender -- <command> [args...]'); process.exit(2); }
  process.exit(await runHeavy(cmd[0], cmd.slice(1), { lane }));
}
