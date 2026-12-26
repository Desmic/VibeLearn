// The one maintained player (task DX1): the moves every probe used to type again, written once. A probe imports it:
//   import { openGame } from './lib/player.mjs';
//   const g = await openGame({ root: '<build>/out', out: 'quality/<task>/<run>', size: '844x390', query: { film: 0, run: 'warden' } });
//   await g.say('bird'); await g.until('caught', () => window.__vlRun.caught); await g.goTo(1.7, -2.6); await g.still('court'); await g.close();
// It opens the page with ?trace=1. Every wait that runs out and every walk that fails prints why he cannot move
// (__vlDebug.held()) and the last five seconds of what the game did. It leaves log.txt, trace.json and timeline.txt beside the stills.
// It plays with what a player has: keys, touches, the say line. The few moves that reach into the game instead say `REMOTE` in the
// log each time, with the reason. Runs are muted, on the RTX, with music and voices on (so the recording has them).
// The caller holds the game lock (tools/wholerun.mjs takes it for you).
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, renameSync, statSync, writeFileSync, readFileSync, readdirSync, utimesSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';   // (supervisor, 23 Dec: liftGame)
import { pathToFileURL } from 'node:url';
import { offlineChromeArgs } from '../../lib/offline-chrome.mjs';
import { row, HEAD } from '../../trace.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));
/** the level as a player meets it (tools/probes/pf2look.mjs), with music and voices */
export const LEVEL = { quality: 'high', level: 'city', city: 1, portal: 1, hud: 'world', dream: 1, title: 0, adaptive: 0, simlife: 1, music: 1, voices: 1 };

const LOCK = process.env.VL_LOCK_BASE || 'E:/Projects/VibeLearn/_scratch_review/gamelock';   // (supervisor, 23 Dec: VL_LOCK_BASE is for trying the lock itself on a folder of its own; a run never sets it)
// (supervisor, 22 Dec; Desmic: "why can't we use two or 3 game instance for dev work or debug, sure framerate would take a hit but
// things may move faster, and use only one game instance for things that require it by nature") two kinds of hold:
//   a LOOK run (VL_LOOK=1, or takeLock(who, log, { look: true })): stills, walks, does-it-work. Up to VL_LOOK_SLOTS (3) at once, each
//     holding gamelock-look-<n>. Its frame times, stalls and load times mean nothing: never report a number from one.
//   a TIMING run (the default, as before): holds gamelock alone. It waits for the look runs to finish; no look run starts while it waits or runs.
// A look run also waits while the video card's memory is nearly full (6 GB; a lost picture means it ran out).
// (supervisor, 23 Dec 19:30) THREE slots. Two were chosen on 22 Dec because three windows had held 5,527 of 6,144 MiB. On 23 Dec the look queue was two
//   hours deep (37 runs waiting, 7 to 12 ending per half hour) while two windows held about 2,200 MiB. The third window opens only when the card
//   holds no more than VL_LOOK_VRAM and no other window opened in the last VL_LOOK_STAGGER ms (a new window's memory is not on the card at once).
const SLOTS = Math.max(1, Number(process.env.VL_LOOK_SLOTS) || 3), VRAM_FULL = Number(process.env.VL_LOOK_VRAM) || 3000, STAGGER = Number(process.env.VL_LOOK_STAGGER) || 75000;
const cpuBusy = () => { try { return Math.round(Number(String(execSync('powershell -NoProfile -Command "(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter \\"Name=\'_Total\'\\").PercentProcessorTime"', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 })).trim()) || 0); } catch { return -1; } };
const slot = n => `${LOCK}-look-${n}`, looksOpen = () => { for (let n = 1; n <= SLOTS + 3; n++) if (existsSync(slot(n))) return true; return false; };
const vramUsed = () => { try { return Number(String(execSync('nvidia-smi --query-gpu=memory.used --format=csv,noheader,nounits', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 8000 })).trim().split(/\s+/)[0]) || 0; } catch { return 0; } };
// A hold says whose it is (a file `pid` inside it). A run that is killed never gives its hold back (22 Dec: twice, each stopping every worker for
// minutes), so a waiter moves aside a hold whose process is gone. A hold without that file is an old or hand-made one: only the supervisor moves it.
const sign = d => { try { writeFileSync(d + '/pid', String(process.pid)); } catch { /* the hold still stands */ } };
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const freeDead = (d, log) => { try { const pid = Number(readFileSync(d + '/pid', 'utf8')); if (!pid || alive(pid) || Date.now() - statSync(d).mtimeMs < 15000) return; renameSync(d, `${LOCK}-${d === LOCK ? 'done' : 'lookdone'}-${Date.now()}-stale-pid${pid}-gone`); log(`a hold left by a run that no longer exists (process ${pid}) was moved aside: ${path.basename(d)}`); } catch { /* no pid file, or someone else moved it */ } };
// (supervisor, 23 Dec) a LOGIC run (VL_CHIP=intel, or takeLock(who, log, { logic: true })): the level on the laptop's OTHER graphics chip (the Intel
//   one), at the Low tier and 844x390, for checks of what the game DOES (does the door hold, is the right answer taken, does the line play, where the
//   page's own words and controls sit). It uses none of the RTX's memory, so it neither waits for look or timing runs nor makes them wait. One window
//   only (VL_LOGIC_SLOTS): measured on 23 Dec, one window runs at about 35 frames a second with the game's clock at true speed after a 30 s warm-up; a
//   second one starves at 5. Never judge look, motion, sound levels or speed from one, and never run one while something is being timed.
// (supervisor, 23 Dec 06:00) look runs take their turn in the order they asked. That morning twenty probes raced for the two slots and the
//   unlucky ones waited over an hour while later ones got in. A waiting look run writes a ticket (gamelock-queue/<ms>-<pid>-<who>) and keeps
//   touching it; only the oldest ticket that is still being touched may take a slot. A ticket untouched for 45 s (its run was killed) is moved aside.
const QUEUE = `${LOCK}-queue`, QDONE = `${LOCK}-queue-done`;
// (supervisor, 23 Dec 19:30) a run that knows the third slot says so in its ticket's name (it ends in .s3). Runs started while there were two slots
//   cannot take slot 3, so the oldest ticket that CAN may take it without waiting for them; slots 1 and 2 go on in the order asked, for everybody.
const S3 = '.s3';
// (supervisor, 24 Dec, about 00:20) VL_LOOK_FIRST=1 puts a look run at the head of the line: its ticket's name begins with 0, which sorts before every other ticket,
//   also for the runs that started with older code. The line was 65 runs and over five hours deep that night (a run that asked at 18:51 got its window at
//   00:07). It is for the supervisor's joined build only, whose stills stand in for many workers' own runs. A worker never sets it.
const ticketOpen = who => { try { mkdirSync(QUEUE, { recursive: true }); const t = `${QUEUE}/${process.env.VL_LOOK_FIRST === '1' ? '0' : ''}${Date.now()}-${process.pid}-${String(who).replace(/[^\w.-]/g, '_')}${SLOTS >= 3 ? S3 : ''}`; writeFileSync(t, ''); return t; } catch { return ''; } };
const thirdTurn = t => {
  if (!t || !t.endsWith(S3)) return false;
  try {
    const mine = path.basename(t);
    for (const f of readdirSync(QUEUE).sort()) { if (!f.endsWith(S3)) continue; if (f === mine) return true; let age = 0; try { age = Date.now() - statSync(`${QUEUE}/${f}`).mtimeMs; } catch { continue; } if (age > 45000) continue; return false; }
  } catch { /* no queue folder */ }
  return false;
};
/** how long ago each held look slot was taken, in ms */
const heldFor = () => { const a = []; for (let n = 1; n <= SLOTS + 3; n++) { try { if (existsSync(`${slot(n)}/plug.txt`)) continue;   // (supervisor, 26 Dec 14:35) the keeper's plug in a shut slot is no window: counted as one, it made the SECOND window wait 75 s after the first all day (100 runs started 74 to 80 s after the other, 97 slot-minutes stood empty with somebody waiting)
      a.push(Date.now() - statSync(slot(n)).mtimeMs); } catch { /* free */ } } return a; };
const ticketDone = t => { if (!t) return; try { mkdirSync(QDONE, { recursive: true }); renameSync(t, `${QDONE}/${path.basename(t)}`); } catch { /* gone already */ } };
const myTurn = t => {
  if (!t) return true;
  try {
    const now = new Date(); utimesSync(t, now, now); const mine = path.basename(t);
    for (const f of readdirSync(QUEUE).sort()) { if (f === mine) return true; let age = 0; try { age = Date.now() - statSync(`${QUEUE}/${f}`).mtimeMs; } catch { continue; } if (age > 45000) { ticketDone(`${QUEUE}/${f}`); continue; } return false; }
  } catch { /* no queue folder, or the ticket was moved: nobody to wait for */ }
  return true;
};
const LOGIC_SLOTS = Math.max(1, Number(process.env.VL_LOGIC_SLOTS) || 1), lslot = n => `${LOCK}-logic-${n}`;
export const logicRun = () => process.env.VL_CHIP === 'intel';
// (supervisor, the evening of 23 Dec) the logic lane had no order of turns: its waiters raced every 1.5 s, so a script that runs several logic runs in a row took the
//   slot again at once while others waited four hours (WK1 from 16:42, MU1's logic7). Now as for looks: a ticket per waiter in gamelock-logic-queue, and only
//   the oldest ticket that is still being touched may take the slot. Runs started before this change hold no ticket and go on racing as they did.
const LQUEUE = `${LOCK}-logic-queue`, LQDONE = `${LOCK}-logic-queue-done`;
const lticketOpen = who => { try { mkdirSync(LQUEUE, { recursive: true }); const t = `${LQUEUE}/${process.env.VL_LOGIC_FIRST === '1' ? '0' : ''}${Date.now()}-${process.pid}-${String(who).replace(/[^\w.-]/g, '_')}`; writeFileSync(t, ''); return t; } catch { return ''; } };   // (supervisor, 24 Dec) VL_LOGIC_FIRST=1: the ticket's name begins with 0 and sorts first; for a landing's one short start check (tools/landing/idx-start.sh) and the joined build only
const lticketDone = t => { if (!t) return; try { mkdirSync(LQDONE, { recursive: true }); renameSync(t, `${LQDONE}/${path.basename(t)}`); } catch { /* gone already */ } };
const lmyTurn = t => {
  if (!t) return true;
  try {
    const now = new Date(); utimesSync(t, now, now); const mine = path.basename(t);
    for (const f of readdirSync(LQUEUE).sort()) { if (f === mine) return true; let age = 0; try { age = Date.now() - statSync(`${LQUEUE}/${f}`).mtimeMs; } catch { continue; } if (age > 45000) { lticketDone(`${LQUEUE}/${f}`); continue; } return false; }
  } catch { /* no queue folder, or the ticket was moved: nobody to wait for */ }
  return true;
};
async function takeLogic(who, log) {
  const hm = () => new Date().toTimeString().slice(0, 8); let said = 0, held = '';
  const ticket = lticketOpen(who); process.on('exit', () => lticketDone(ticket));   // (supervisor, the evening of 23 Dec: first come, first served)
  for (;;) {
    const turn = lmyTurn(ticket);
    let got = 0; for (let n = 1; turn && n <= LOGIC_SLOTS && !got; n++) { try { mkdirSync(lslot(n)); sign(lslot(n)); got = n; } catch (e) { if (e.code !== 'EEXIST') throw e; freeDead(lslot(n), log); } }
    if (got) { held = lslot(got); lticketDone(ticket); log(hm(), `logic slot ${got} of ${LOGIC_SLOTS} taken (the Intel chip at the Low tier: for what the game does; never judge look, motion or speed from this run)`); break; }
    if (Date.now() - said > 120000) { said = Date.now(); log(hm(), turn ? 'waiting for the logic slot (the Intel chip takes one window at a time)' : 'waiting for the logic slot: logic runs that asked earlier go first'); } await sleep(1500);
  }
  let given = false; const give = () => { if (given) return; given = true; renameSync(held, `${LOCK}-logicdone-${Date.now()}-${who}`); log(hm(), 'logic slot given back'); };
  process.on('exit', give); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));
  return give;
}
/** wait for the game lock; returns the function that gives it back. Default: alone (for anything timed). `look`: one of a few shared slots. `logic`: the Intel chip's one slot. */
export async function takeLock(who, log = console.log, { look = process.env.VL_LOOK === '1', logic = logicRun() } = {}) {
  if (process.env.VL_LOCK_HELD === '1') { log('the lock is held by the command that started this run (tools/lock.mjs)'); return () => {}; }   // (no second hold inside a hold: that waited for ever on 22 Dec)
  if (logic) return takeLogic(who, log);   // (supervisor, 23 Dec)
  const hm = () => new Date().toTimeString().slice(0, 8); let said = 0, held = LOCK, why = '';
  const wait = async w => { why = w; if (Date.now() - said > 120000) { said = Date.now(); log(hm(), 'waiting for the game lock:', why); } await sleep(1500); };
  if (!look) {
    // after a timing run ends, the next one leaves the look runs GAP ms to start (else two workers timing in turn would keep them out all day)
    const GAP = Number(process.env.VL_LOOK_GAP) || 20000, lastTimed = () => { let m = 0; for (const f of readdirSync(path.dirname(LOCK))) { const x = /^gamelock-done-(\d{13})-/.exec(f); if (x && +x[1] > m) m = +x[1]; } return m; };
    for (;;) { if (Date.now() - lastTimed() < GAP) { await wait('leaving the look runs a turn'); continue; } try { mkdirSync(LOCK); sign(LOCK); break; } catch (e) { if (e.code !== 'EEXIST') throw e; freeDead(LOCK, log); await wait('a timing run holds it'); } }
    said = 0; while (looksOpen()) { for (let n = 1; n <= SLOTS + 3; n++) if (existsSync(slot(n))) freeDead(slot(n), log); await wait('look runs are finishing'); }
    // other workers' builds load the processor: wait for a quiet moment (two readings under QUIET %), at most 4 minutes, and say what it was
    const QUIET = Number(process.env.VL_TIMING_CPU) || 45, t0 = Date.now(); let ok = 0, busy = cpuBusy();
    while (busy >= 0 && ok < 2 && Date.now() - t0 < 240000) { if (busy < QUIET) ok++; else { ok = 0; await sleep(4000); } if (ok < 2) busy = cpuBusy(); }
    log(hm(), `lock taken; processor ${busy} % busy${busy >= QUIET ? ' (NOT QUIET: others are building; the numbers of this run are doubtful, say so or run it again)' : ''}`);
  } else {
    const ticket = ticketOpen(who); process.on('exit', () => ticketDone(ticket));   // (supervisor, 23 Dec: first come, first served)
    for (;;) {
      const turn = myTurn(ticket), extra = !turn && thirdTurn(ticket);   // (supervisor, 23 Dec 19:30: `extra` = not the oldest of all, but the oldest that can take slot 3)
      if (!turn && !extra) { await wait('look runs that asked earlier go first'); continue; }
      if (existsSync(LOCK)) { freeDead(LOCK, log); await wait('a timing run holds it or waits for it'); continue; }
      // (supervisor, 23 Dec 22:15) the slots are looked at BEFORE the card is asked. Asking starts two programs (cmd and nvidia-smi), and the run that
      //   was first in line asked every 1.5 s for as long as every slot was taken: all evening, on the evening starting a program took a minute.
      let room = false; for (let n = extra ? 3 : 1; n <= SLOTS; n++) { if (!existsSync(slot(n))) room = true; else freeDead(slot(n), log); }
      if (!room) { await wait(extra ? 'the third look slot is taken' : 'every look slot is taken'); continue; }
      const used = vramUsed(); if (used > VRAM_FULL) { await wait(`the video card holds ${used} MiB`); continue; }
      const open = heldFor(); if (open.length >= 2 && open.some(ms => ms < STAGGER)) { await wait('a window has just opened and its memory is not on the card yet (the third waits for it)'); continue; }
      let got = 0; for (let n = extra ? 3 : 1; n <= SLOTS && !got; n++) { try { mkdirSync(slot(n)); sign(slot(n)); got = n; } catch (e) { if (e.code !== 'EEXIST') throw e; freeDead(slot(n), log); } }
      if (!got) { await wait(extra ? 'the third look slot is taken' : 'every look slot is taken'); continue; }
      if (existsSync(LOCK)) { renameSync(slot(got), `${LOCK}-lookdone-${Date.now()}-${who}-yielded`); await wait('a timing run asked for it'); continue; }
      held = slot(got); ticketDone(ticket); log(hm(), `look slot ${got} of ${SLOTS} taken (shared card: the frame times, stalls and load times of this run mean nothing)`); break;
    }
  }
  let given = false; const give = () => { if (given) return; given = true; if (!look) { const b = cpuBusy(); log(hm(), `processor ${b} % busy at the end of the timing run`); } renameSync(held, look ? `${LOCK}-lookdone-${Date.now()}-${who}` : `${LOCK}-done-${Date.now()}-${who}`); log(hm(), 'lock given back'); };
  process.on('exit', give); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));   // (a run cut short gives it back too)
  return give;
}

// (supervisor, 23 Dec 21:17 to 21:50; Desmic: "also keep a eye out on system resources and bottlenecks") VL_GAME_PRIO=1 runs the game's own Chrome at
//   ABOVE NORMAL priority in a look or logic run. OFF unless asked for: it was tried for half an hour on the evening the processor was full (about fifty
//   workers, 1,300 processes, 580 threads waiting for 16) and measured back to back on one build, off, on, off, on: the window showed its page after
//   128, 174, 194 and 215 s (Chrome's own start, which this cannot reach), then ran at 6.6, 7.2, 6.5 and 6.4 frames a second. No gain, so it is not the
//   mend; what was slow that evening was starting any process at all (26 to 95 s each). NEVER in a timing run (the timing lock is held then: its
//   numbers must be what a player gets). Whatever fails in here is swallowed and changes nothing; it gives up after 5 s.
const liftGame = browser => Promise.race([sleep(5000).then(() => 0), (async () => {
  try {
    const s = await browser.newBrowserCDPSession(), { processInfo } = await s.send('SystemInfo.getProcessInfo'); s.detach().catch(() => {});
    const UP = os.constants.priority.PRIORITY_ABOVE_NORMAL; let n = 0;
    for (const p of processInfo) { try { if (os.getPriority(p.id) > UP) { os.setPriority(p.id, UP); n++; } } catch { /* it has gone, or it is not ours to change */ } }
    return n;
  } catch { return 0; }
})()]);

// (supervisor, 24 Dec; ledger FS1-D6, found by MU1, the way out by FS1) The address the game is served from. http://gpu.test is plain http: Chrome gives no
// setSinkId there, so the sound's usual path (the one a player on localhost or https gets) never runs in a probe. VL_ORIGIN=http://gpu.localhost is a secure
// address that works with the offline context and the route below. The default stays as it was until one whole walk of the level has run on the secure one.
export const ORIGIN = process.env.VL_ORIGIN || 'http://gpu.test';

export async function openGame({ root, out, size = '844x390', query = {}, trace = true, stills = true, prep = null /* (task WL1) async page => ...: before the page opens (slow a file, fail it once) */ } = {}) {
  const folder = path.resolve(root), [width, height] = size.split('x').map(Number), touch = width < 1200, T0 = Date.now();
  const logic = logicRun(); if (logic && width > 1000) throw Error('VL_CHIP=intel is for 844x390 only: the Intel chip cannot hold the full-size picture');   // (supervisor, 23 Dec)
  if (!existsSync(folder + '/build.json')) throw Error('no build at ' + folder);
  mkdirSync(out, { recursive: true }); writeFileSync(out + '/log.txt', '');
  const ts = () => ((Date.now() - T0) / 1000).toFixed(1);
  const log = (...a) => { const s = [ts().padStart(6), ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))].join(' '); console.log(s); appendFileSync(out + '/log.txt', s + '\n'); };
  const { GAME } = await import(pathToFileURL(folder + '/src/game.js').href), q = new URLSearchParams(GAME.testEntry.replace(/&sea=0|&grass=0/g, ''));
  q.delete('film'); for (const [k, v] of Object.entries({ ...LEVEL, ...(logic ? { quality: 'low' } : {}), ...(trace ? { trace: 1 } : {}), ...query })) if (v === null) q.delete(k); else q.set(k, v);

  const browser = await chromium.launch({ headless: false, channel: 'chrome', args: [logic ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', ...offlineChromeArgs] });
  const quit = async () => { for (const c of browser.contexts()) await c.close().catch(() => {}); /* (a recording is written when its context closes) */ await browser.close().catch(() => {}); };
  const lift = process.env.VL_GAME_PRIO === '1' && !existsSync(LOCK) ? () => liftGame(browser) : async () => 0; let lifted = await lift();   // (supervisor, 23 Dec: see liftGame; OFF unless asked for, and never while a timing run holds the card)
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch, ...(process.env.VL_VIDEO ? { recordVideo: { dir: process.env.VL_VIDEO, size: { width, height } } } : {}) });   // (VL_VIDEO=<folder>: a silent .webm of the whole run, for showing; a look run, never a timing)
    await ctx.setOffline(true);
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== ORIGIN) return r.abort(); const f = path.resolve(folder, '.' + (u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname))); return f.startsWith(folder + path.sep) && existsSync(f) && statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const page = await ctx.newPage(); page.setDefaultTimeout(60000);
    page.on('pageerror', e => log('PAGE ERROR', e.message.slice(0, 300)));
    page.on('console', m => { if (m.type() === 'error' || /context (lost|restored)/.test(m.text())) log('console:', m.text().slice(0, 200)); });
    log('open', size, readFileSync(folder + '/build.json', 'utf8').trim()); log('address', q.toString());
    await page.addInitScript(() => localStorage.setItem('bellweather.gpuhint', '1'));
    if (prep) await prep(page, folder);   // (task WL1)
    if (ORIGIN !== 'http://gpu.test') log('origin', ORIGIN, '(asked for with VL_ORIGIN)');
    await page.goto(ORIGIN + '/?' + q, { waitUntil: 'domcontentloaded', timeout: 120000 });
    lifted += await lift(); if (lifted) log('priority', `the game's own Chrome runs above normal priority (${lifted} processes; asked for with VL_GAME_PRIO=1)`);   // (supervisor, 23 Dec: the page's own process exists from here)
    await page.waitForFunction(() => window.__vlPlay && window.__vlRun && window.__vlDebug && document.getElementById('loading')?.hidden, null, { timeout: 180000 });
    await page.waitForFunction(() => !window.__vlDebug.renderer.getContext().isContextLost(), null, { timeout: 60000 });   // (task WL1) a probe may take the graphics away during the load
    const card = await page.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(); return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); });
    log('card', card); if (logic ? !/Intel/i.test(card) : !/RTX/i.test(card)) throw Error((logic ? 'not the Intel chip: ' : 'not the RTX: ') + card);
    if (logic) {   // (supervisor, 23 Dec) its first half minute crawls while the chip builds its programs: wait until the game runs at speed (at most 90 s)
      log('LOGIC RUN: the Intel chip at the Low tier. For what the game does. Never judge look, motion, sound levels or speed from it.');
      if (process.env.VL_CHIP_WARM !== '0') { const fps = await page.evaluate(() => new Promise(done => { const t0 = performance.now(); let n = 0, w0 = t0; const f = t => { n++; if (t - w0 >= 2000) { const r = n / ((t - w0) / 1000); if (r >= 22 || t - t0 > 90000) return done(Math.round(r)); n = 0; w0 = t; } requestAnimationFrame(f); }; requestAnimationFrame(f); })); log(`warmed up: ${fps} frames a second${fps < 22 ? ' (SLOW: the game\'s clock runs behind; waits may run out)' : ''}`); }
    }
    if (query.capture) log('NOTE capture=1: the game\'s loop is stopped; stills taken now are single frames, not motion');

    const ev = (f, a) => page.evaluate(f, a), at = () => ev(() => window.__arcade.snapshot().position);
    const g = {
      page, log, ts, wait: sleep, ev, at, touch, out,
      /** where things stand, in one line */
      state: () => ev(() => { const r = window.__vlRun, p = window.__vlPlay, a = window.__arcade.snapshot(); return { t: a.elapsed, zip: a.position.map(v => +v.toFixed(1)), run: r.phase, step: r.step, playT: r.playT, phase: p.phase, page: p.page.state, shell: p.trap?.state, solved: p.problems.filter(x => x.solved).map(x => x.id), met: p.met, things: p.things.map(x => x.word), ring: p.inward?.open, seal: p.seal?.state }; }),
      note: async label => log(label, await g.state()),
      held: toward => ev(t => window.__vlDebug.held ? window.__vlDebug.held(t ?? undefined) : null, toward ?? null),
      /** why: what holds him (as if walking toward a point, if given) and the last seconds of what the game did */
      why: async (secs = 5, toward) => {
        const h = await g.held(toward), last = await ev(s => window.__vlTrace?.last(s) ?? [], secs);
        log('  why:', h ? (h.free ? 'nothing holds him or the camera' : '') + h.says.map(s => '\n         - ' + s).join('') : 'this build has no __vlDebug.held()');
        const keep = last.filter(e => !['source', 'gpu', 'music'].includes(e.kind)); log(`  the last ${secs} s (${last.length} events):\n         ` + [HEAD, ...keep.slice(-25).map(e => row(e, 200))].join('\n         ')); return h;
      },
      /** one push of the stick toward a point, relative to where the camera looks; returns how far it was */
      steer: async (x, z) => {
        const s = await ev(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; });
        let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
        let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return d; dx /= d; dz /= d;
        const f = dx * fx + dz * fz, r = dx * -fz + dz * fx, ks = []; if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s'); if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
        for (const k of ks) await page.keyboard.down(k); await sleep(d > 2 ? 260 : 130); for (const k of ks) await page.keyboard.up(k); return d;
      },
      /** the corners of a way over the walkable ground (a player sees the way; the script asks the ground) */
      pathTo: (x, z) => ev(([tx, tz]) => { const W = window.__arcade.walkable, p = window.__arcade.snapshot().position, C = .3, x0 = Math.min(p[0], tx) - 5, z0 = Math.min(p[2], tz) - 5, nx = Math.ceil((Math.abs(tx - p[0]) + 10) / C), nz = Math.ceil((Math.abs(tz - p[2]) + 10) / C);
        if (nx * nz > 160000) return null; const id = (i, j) => j * nx + i, ci = v => Math.round((v - x0) / C), cj = v => Math.round((v - z0) / C), ok = new Uint8Array(nx * nz);
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[id(i, j)] = W(x0 + i * C, z0 + j * C) ? 1 : 0;
        const s = id(ci(p[0]), cj(p[2])), goal = id(ci(tx), cj(tz)), prev = new Int32Array(nx * nz).fill(-1), Q = [s]; prev[s] = s; ok[s] = 1; let best = s, bd = 1e9;
        for (let h = 0; h < Q.length; h++) { const c = Q[h], i = c % nx, j = (c - i) / nx, d = Math.hypot(i - ci(tx), j - cj(tz)); if (d < bd) { bd = d; best = c; } if (c === goal) break;
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k = id(a, b); if (ok[k] && prev[k] < 0 && (!di || !dj || (ok[id(i + di, j)] && ok[id(i, j + dj)]))) { prev[k] = c; Q.push(k); } } }
        const pts = []; for (let c = best; c !== s; c = prev[c]) { const i = c % nx; pts.push([x0 + i * C, z0 + ((c - i) / nx) * C]); } pts.reverse(); const o = pts.filter((_, k) => k % 2); if (pts.length) o.push(pts.at(-1)); return { pts: o, short: bd * C }; }, [x, z]),
      /** walk to a point by the stick; false (and why) when he does not get there */
      goTo: async (x, z, max = 14000) => {
        const t0 = Date.now(), P = await g.pathTo(x, z); let last = 99, still = 0;
        if (P?.pts.length > 1) for (const [wx, wz] of P.pts.slice(0, -1)) { let l = 99, st = 0, side = 0; while (Date.now() - t0 < max) { const d = await g.steer(wx, wz); if (d < .5) break; if (Math.abs(l - d) < .02) { if (++st > 5) { if (side > 3) break; const k = side++ % 2 ? 'a' : 'd'; await page.keyboard.down(k); await sleep(350); await page.keyboard.up(k); st = 0; } } else st = 0; l = d; } }
        while (Date.now() - t0 < max) { const d = await g.steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
        const p = await at(); log('NOT THERE', x, z, `${Math.hypot(x - p[0], z - p[2]).toFixed(1)} m short; he is at ${p.map(v => v.toFixed(1)).join(', ')}${P ? `; the ground itself ends ${P.short.toFixed(1)} m short` : ''}`); await g.why(5, [x, z]); return false;
      },
      /** a short step toward a point, so he and the camera face it */
      face: async (x, z) => { const s = await at(), dx = x - s[0], dz = z - s[2], l = Math.hypot(dx, dz) || 1; await g.steer(s[0] + dx / l * 3, s[2] + dz / l * 3); await sleep(150); },
      /** turn the view onto a point by drags until `seen` holds (null: until it is in the middle) */
      lookAt: async (x, z, seen = null, tries = 8) => {
        for (let i = 0; i < tries; i++) {
          if (seen && await ev(seen)) return true;
          const off = await ev(([x, z]) => { const s = window.__arcade.snapshot(), p = s.position, c = s.camera, w = Math.atan2(c[0] - x, c[2] - z), b = Math.atan2(c[0] - p[0], c[2] - p[2]); return Math.atan2(Math.sin(b - w), Math.cos(b - w)); }, [x, z]);
          if (!seen && Math.abs(off) < .12) return true;
          const X = width * .6, Y = height * .5; await page.mouse.move(X, Y); await page.mouse.down(); await page.mouse.move(X + Math.max(-X * .5, Math.min(X * .5, off / .004)), Y, { steps: 10 }); await page.mouse.up(); await sleep(seen ? 2200 : 600);
        }
        const ok = seen ? await ev(seen) : false; if (!ok) { log('NOT SEEN', x, z); await g.why(); } return ok;
      },
      /** say a line: his say line opened, the letters typed, sent (the line is closed first if a word was left in it) */
      say: async text => {
        const open = () => ev(() => !!window.__vlDream.line.isOpen);
        if (!(await open())) { await page.keyboard.press('Enter'); await sleep(250); }
        if (!(await open())) { log('REMOTE say', text, '(Enter did not open his say line: sent straight to the game)'); await g.why(3); return ev(t => window.__vlDream.send(t), text); }
        if (!(await ev(() => document.activeElement?.matches('.say-input')))) await ev(() => document.querySelector('.say-input:last-of-type')?.focus());   // (task SB3: an arrow key gives the open line's keys back to the walk; a player would press Enter)
        const left = await ev(() => window.__vlDream.line.text.length); for (let i = 0; i < left; i++) await page.keyboard.press('Backspace');
        await page.keyboard.type(text, { delay: 45 }); const got = await ev(() => window.__vlDream.line.text); if (got.trim().toLowerCase() !== text.toLowerCase()) log('NOTE typed', text, 'the line reads', got);
        log('say', text); await page.keyboard.press('Enter');
      },
      /** wait for something; false (and why) when it does not come */
      until: async (label, f, max = 60000, a) => { for (const t0 = Date.now(); Date.now() - t0 < max;) { if (await ev(f, a)) { await g.note(label); return true; } await sleep(300); } log('TIMEOUT', label, `after ${(max / 1000).toFixed(0)} s`, await g.state()); await g.why(); return false; },
      /** touch a word's owner by the water or the seal, from within a tap's reach */
      touchWord: async id => { const p = await ev(id => { const I = window.__vlPlay.inward, S = I.srcs.find(x => x.s.id === id), z = window.__arcade.snapshot().position; return S ? { d: Math.hypot(z[0] - S.at.x, z[2] - S.at.z), on: I.active, reach: I.reachOf?.(id)?.tap ?? 3.2 } : null; /* (task PS1: the game's own reach) */ }, id);
        if (!p) { log('NOTHING CALLED', id); return false; } if (!p.on || p.d > p.reach) { log('TOO FAR to touch', id, `${p.d.toFixed(1)} m`, p.on ? '' : '(the way is not on yet)'); await g.why(); return false; }
        log('REMOTE touch', id, `(${p.d.toFixed(1)} m off, within a tap's reach: the tap itself is not made on the screen)`); return ev(id => window.__vlPlay.inward.touch(id), id); },
      /** say one of the words offered on his open ring */
      sayGhost: async w => { const r = await ev(() => window.__vlPlay.inward.open ? window.__vlPlay.inward.ghosts.map(x => x.word) : null); if (!r) { log('RING SHUT, wanted to say', w); await g.why(); return false; }
        if (!r.includes(w)) log('NOTE', w, 'is not among the words offered', r); log('REMOTE say ghost', w, '(his ring is open: the bead itself is not tapped)'); return ev(w => window.__vlPlay.inward.sayGhost(w), w); },
      /** hold for the wheel, set pictures in the row (by id), let the row go */
      setRow: async (...ids) => { const isOpen = () => ev(() => window.__vlPlay.pieces.wheel.isOpen);
        const key = await ev(() => !!window.__vlLeap) ? 'KeyF' : 'Space';   // (supervisor, 24 Dec; ledger JB1-D8) where the leap is in the build, Space leaps and F holds his chest
        for (let i = 0; i < 4 && !(await isOpen()); i++) { await page.keyboard.down(key); await sleep(560); await page.keyboard.up(key); await sleep(900); }
        if (!(await isOpen())) { log('THE WHEEL DID NOT OPEN'); await g.why(); return false; }
        for (const id of ids) log('REMOTE pick', id, '(the picture is not tapped on the wheel)', await ev(id => window.__vlPlay.pieces.pick(id), id)); await sleep(900); await page.keyboard.press('Enter'); return true; },
      /** a still with the game's own time and frame on it; `motion`: this still and the last one are meant to show movement */
      still: async name => { if (!stills) return null; const a = await ev(() => { const s = window.__arcade.snapshot(); return [s.frames, s.elapsed]; }), n = ++g.shots, f = `${out}/s-${String(n).padStart(2, '0')}-${name}-t${a[1].toFixed(1)}-f${a[0]}.png`;
        await page.screenshot({ path: f }); const b = await ev(() => { const s = window.__arcade.snapshot(); return [s.frames, s.elapsed]; });
        const moved = b[0] > a[0] || await (async () => { await sleep(120); return (await ev(() => window.__arcade.snapshot().frames)) > a[0]; })(); if (!moved) log('FROZEN: no frame was drawn round', path.basename(f), '; it shows no motion'); else log('still', path.basename(f)); return { file: f, frozen: !moved, frame: a[0], t: a[1] }; },
      shots: 0,
      /** several stills in a row; refuses to call them motion when the game's loop is stopped */
      strip: async (name, n = 5, gap = 120) => { const s = []; for (let i = 0; i < n; i++) { s.push(await g.still(`${name}${i}`)); await sleep(gap); } const stuck = s.filter((x, i) => x && (x.frozen || (i && x.frame === s[i - 1].frame))).length; log(stuck ? `FROZEN: ${stuck} of the ${n} stills of "${name}" show no new frame: this is not a strip of motion` : `strip ${name}: ${n} stills over ${(s.at(-1)?.t - s[0]?.t).toFixed(2)} s of the game`); return { stills: s, motion: !stuck }; },
      saveTrace: async () => { const e = await ev(() => window.__vlTrace ? { events: window.__vlTrace.dump(), count: window.__vlTrace.count } : null).catch(() => null); if (!e) return log('no trace (the page is gone, or it was opened without trace=1)');
        writeFileSync(out + '/trace.json', JSON.stringify(e)); writeFileSync(out + '/timeline.txt', [HEAD, ...e.events.filter(x => !['gpu', 'source'].includes(x.kind)).map(x => row(x, 400))].join('\n') + '\n'); log('trace.json and timeline.txt', e.count); },
      close: async () => { try { await g.saveTrace(); log('RUN SECONDS', ts()); } finally { await quit(); } },
    };
    if (trace && !(await ev(() => !!window.__vlTrace))) log('NOTE this build has no recorder: waits that fail will not say why');
    await page.keyboard.press('Shift');   // (a first key press: the page may sound from here on)
    return g;
  } catch (e) { await quit(); throw e; }
}
