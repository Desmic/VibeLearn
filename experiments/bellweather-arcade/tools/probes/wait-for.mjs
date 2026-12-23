#!/usr/bin/env node
// wait-for.mjs: ONE process that waits, in place of a shell loop (supervisor, 23 Dec).
//   node tools/probes/wait-for.mjs [--any] [--max <minutes>] [--every <seconds>] <condition> [<condition> ...]
// Conditions (every one must hold, or with --any the first that holds is enough). Each is checked inside this one process; nothing is started:
//   --file <path>               the file or folder exists
//   --gone <path>               it does not exist (a hold given back, a build copy moved)
//   --text <path> "<words>"     the file holds these words (plain text; its last 512 KB are read)
//   --re <path> "<expression>"  the file's last 512 KB match the regular expression
//   --pid <number>              that process no longer exists
//   --still <path> <seconds>    the file exists and has not been written for that long (a log that has stopped)
// It ends with 0 when the wait is over (and says which condition held, and after how long), with 3 when --max minutes passed (default 240),
// with 2 for a call it cannot read. Run it in the background and let the harness tell you when it ends.
//   node tools/probes/wait-for.mjs --max 60 --text E:/Projects/VibeLearn/_scratch_review/xy1/look.log "lock given back"
// (The short form kind:<path>::<value>, as in text:out.log::done, is read too, but Git Bash rewrites such an argument when the path starts
//  with /e/ or the words hold an = sign; the form above is safe.)
//
// Why (measured on 23 Dec, 21:38): about fifty workers were waiting with shell loops (`until grep -q ... ; do sleep 10; done`). Every turn of such a
// loop starts two to four processes, and on Windows each of those is a whole new bash first. 1,338 processes were alive, 500 of them bash, 126 had
// been started in the last 30 s, and starting ANY process took 26 to 95 s; a game window took three minutes to open. A loop that starts a process a
// turn costs everybody; this one costs a file read every few seconds.
import { existsSync, statSync, openSync, readSync, closeSync } from 'node:fs';
const KINDS = ['file', 'gone', 'text', 're', 'pid', 'still'], TWO = ['text', 're', 'still'];
const USAGE = 'usage: node tools/probes/wait-for.mjs [--any] [--max <minutes>] [--every <seconds>] --file <path> | --gone <path> | --text <path> "<words>" | --re <path> "<expression>" | --pid <n> | --still <path> <seconds> ...';
const args = process.argv.slice(2); let any = false, max = 240, every = 5, wrong = ''; const conds = [];
for (let i = 0; i < args.length && !wrong; i++) {
  const a = args[i];
  if (a === '--any') any = true;
  else if (a === '--max') max = Number(args[++i]);
  else if (a === '--every') every = Number(args[++i]);
  else if (a.startsWith('--') && KINDS.includes(a.slice(2))) {
    const kind = a.slice(2), p = args[++i], x = TWO.includes(kind) ? args[++i] : undefined;
    if (!p || (TWO.includes(kind) && x === undefined)) wrong = `"${a}" wants ${TWO.includes(kind) ? 'a path and a value' : 'a value'} after it`;
    else conds.push({ kind, p, x, said: `${a} ${p}${x === undefined ? '' : ` "${x}"`}` });
  }
  else if (/^(file|gone|text|re|pid|still);/.test(a)) wrong = `Git Bash rewrote the argument to "${a}": write it as --${a.split(';')[0]} <path> [<value>]`;
  else {
    const k = a.indexOf(':'), kind = a.slice(0, Math.max(k, 0)), [p, x] = a.slice(k + 1).split('::');
    if (k < 1 || !KINDS.includes(kind) || !p || (TWO.includes(kind) && x === undefined)) wrong = `cannot read "${a}"`;
    else conds.push({ kind, p, x, said: a });
  }
}
if (!wrong && !conds.length) wrong = 'no condition given';
if (!wrong && (!(max > 0) || !(every >= 1))) wrong = '--max wants minutes above 0 and --every wants a second or more';
const tail = p => { try { const n = statSync(p).size, len = Math.min(n, 524288), b = Buffer.alloc(len), fd = openSync(p, 'r'); try { readSync(fd, b, 0, len, n - len); } finally { closeSync(fd); } return b.toString('utf8'); } catch { return null; } };
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const holds = c => {
  if (c.kind === 'file') return existsSync(c.p);
  if (c.kind === 'gone') return !existsSync(c.p);
  if (c.kind === 'pid') return !alive(Number(c.p));
  if (c.kind === 'still') { try { return Date.now() - statSync(c.p).mtimeMs >= Number(c.x) * 1000; } catch { return false; } }
  const t = tail(c.p); if (t === null) return false;
  return c.kind === 'text' ? t.includes(c.x) : new RegExp(c.x).test(t);
};
const t0 = Date.now(), hm = () => new Date().toTimeString().slice(0, 8), mins = () => ((Date.now() - t0) / 60000).toFixed(1);
// (no process.exit below: the last line must reach a pipe before the process ends, so the code is set and the loop is left)
if (wrong) { console.error(`wait-for: ${wrong}\n${USAGE}`); process.exitCode = 2; }
else for (;;) {
  const met = conds.filter(holds);
  if (any ? met.length : met.length === conds.length) { console.log(`${hm()} wait over after ${mins()} min: ${met.map(c => c.said).join('  ')}`); process.exitCode = 0; break; }
  if (Date.now() - t0 > max * 60000) { console.log(`${hm()} STILL WAITING after ${mins()} min (--max ${max}); not met: ${conds.filter(c => !met.includes(c)).map(c => c.said).join('  ')}`); process.exitCode = 3; break; }
  await new Promise(r => setTimeout(r, every * 1000));
}
