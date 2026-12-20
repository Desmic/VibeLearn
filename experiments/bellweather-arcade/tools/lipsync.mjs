// Mouth shapes for every voiced line (task LS1, 20 Dec 2026): Rhubarb Lip Sync (MIT) listens to each clip the game
// plays and writes timed mouth shapes (A..H and X); they go, compact, into public/voice/mouths.json, which
// src/kit/lipsync.ts plays back in step with the voice (src/kit/voice.ts `mouth(speaker)`).
//
//   node tools/lipsync.mjs            cue every clip in public/voice/manifest.json whose mp3 or text changed
//   node tools/lipsync.mjs --force    cue every clip again
//   node tools/lipsync.mjs --only Mira   only this speaker's clips (with --force: redo them)
//   node tools/lipsync.mjs --jobs 4   Rhubarb runs at once (default 3; each uses 2 threads)
//
// Rhubarb is given the audio the game plays, not the master: the encode step (tools/voice.mjs) trims the ends,
// shortens every pause past 0.42 s and changes some speakers' tempo, so a master's times are not the mp3's and no
// single offset fixes them. There is no ffmpeg on the owner's PC, so a headless Chromium page decodes each mp3 with
// decodeAudioData (the same decoder the game uses, so the times are the game's own) and hands back 16 kHz PCM,
// written as a WAV in _scratch_review/ls1/wav/. The line's text goes in as Rhubarb's dialog file (it improves the
// result); clips with no line in lines.json are cued from the sound alone. Nothing is downloaded: the page runs in
// Playwright's headless shell when it is installed, else in the installed Google Chrome, headless.
//
// The file: { v, shapes, clips: { key: "X0E5B20…" }, src: { key: fingerprint } }. A clip's track is its cues in order,
// each a shape letter and its start in hundredths of a second after the previous cue's start; the last cue is the
// rest (X) at the clip's end. `src` is a short hash of the mp3's bytes and the text, so a rerun skips what is unchanged.
// Rhubarb: assets/third-party/rhubarb-1.14.0/ (git-ignored); its licence ships as public/kits/LICENSES/rhubarb-lip-sync.txt.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';

const GAME = process.cwd();
const VOICE = path.join(GAME, 'public/voice'), OUT = path.join(VOICE, 'mouths.json');
const REPO = path.resolve(GAME, '../..');
const RHUBARB = path.join(REPO, 'assets/third-party/rhubarb-1.14.0/Rhubarb-Lip-Sync-1.14.0-Windows', process.platform === 'win32' ? 'rhubarb.exe' : 'rhubarb');
const SCRATCH = path.join(REPO, '_scratch_review/ls1');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const flag = f => process.argv.includes(f);
const JOBS = +(arg('--jobs') ?? 3), only = arg('--only');
/** how the cues are finished after Rhubarb (restInSilence): a new number re-finishes every clip from the scratch cues */
const POST = 4, REST = { db: -40, min: .2, edge: .06 };

if (!existsSync(RHUBARB)) { console.error(`Rhubarb not found at ${RHUBARB}`); process.exit(1); }
const { clips } = JSON.parse(readFileSync(path.join(VOICE, 'manifest.json'), 'utf8'));
const lines = new Map(JSON.parse(readFileSync(path.join(VOICE, 'lines.json'), 'utf8')).lines.map(l => [l.key, l]));
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { clips: {}, src: {} };
const textOf = k => lines.get(k)?.text ?? '';
const print = (k, mp3) => createHash('sha1').update(mp3).update('|' + textOf(k)).digest('hex').slice(0, 10);

const keys = Object.keys(clips).sort();
const mp3s = new Map(keys.map(k => [k, readFileSync(path.join(VOICE, clips[k].file))]));
const todo = keys.filter(k => (!only || clips[k].speaker === only) && (flag('--force') || !old.clips?.[k] || old.src?.[k] !== print(k, mp3s.get(k))));
console.log(`${keys.length} clips; ${todo.length} to cue.`);

const t0 = Date.now();
if (todo.length) {
  mkdirSync(path.join(SCRATCH, 'wav'), { recursive: true }); mkdirSync(path.join(SCRATCH, 'dialog'), { recursive: true }); mkdirSync(path.join(SCRATCH, 'cues'), { recursive: true });
  // 1. decode the game's mp3s in a headless page (one browser, closed at the end)
  const { chromium } = await import('playwright');
  // Playwright's own headless shell if it is installed, else the installed Google Chrome (headless, a fresh profile)
  const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  try {
    const pg = await b.newPage();
    for (const k of todo) {
      const pcm = await pg.evaluate(async b64 => {
        const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        const ctx = new OfflineAudioContext(1, 1, 16000), buf = await ctx.decodeAudioData(u.buffer);
        const d = buf.getChannelData(0), o = new Int16Array(d.length);
        for (let i = 0; i < d.length; i++) o[i] = Math.max(-32768, Math.min(32767, Math.round(d[i] * 32767)));
        const ob = new Uint8Array(o.buffer); let r = ''; for (let i = 0; i < ob.length; i += 0x8000) r += String.fromCharCode(...ob.subarray(i, i + 0x8000));
        return btoa(r);
      }, mp3s.get(k).toString('base64'));
      writeFileSync(path.join(SCRATCH, 'wav', `${k}.wav`), wav16(Buffer.from(pcm, 'base64'), 16000));
      if (textOf(k)) writeFileSync(path.join(SCRATCH, 'dialog', `${k}.txt`), textOf(k) + '\n');
    }
  } finally { await b.close(); }
  console.log(`decoded ${todo.length} clips in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

  // 2. Rhubarb, a few at once
  const cues = {}; let done = 0, failed = 0;
  const run = k => new Promise(res => {
    // (-q also silences the result on stdout in 1.14.0: the cues go to a file)
    const jf = path.join(SCRATCH, 'cues', `${k}.json`);
    const a = ['-q', '-f', 'json', '--threads', '2', '-o', jf];
    if (textOf(k)) a.push('-d', path.join(SCRATCH, 'dialog', `${k}.txt`));
    a.push(path.join(SCRATCH, 'wav', `${k}.wav`));
    const p = spawn(RHUBARB, a, { stdio: ['ignore', 'ignore', 'pipe'] }); let err = '';
    p.stderr.on('data', d => err += d);
    p.on('close', code => {
      try { if (code !== 0) throw Error(err.slice(0, 200)); cues[k] = JSON.parse(readFileSync(jf, 'utf8')).mouthCues; }
      catch (e) { failed++; console.error(`  ✗ ${k}: ${e.message}`); }
      if (++done % 20 === 0) console.log(`  ${done}/${todo.length}`);
      res();
    });
  });
  const queue = [...todo];
  await Promise.all(Array.from({ length: Math.max(1, JOBS) }, async () => { while (queue.length) await run(queue.shift()); }));
  for (const [k, c] of Object.entries(cues)) { old.clips[k] = pack(restInSilence(c, k)); (old.src ??= {})[k] = print(k, mp3s.get(k)); }
  if (failed) process.exitCode = 1;
}
// a change in how cues are finished (POST) is applied from the scratch copies of Rhubarb's output, without running it again
if (old.post !== POST) {
  let n = 0;
  for (const k of keys) if (!todo.includes(k) && old.clips?.[k] && existsSync(path.join(SCRATCH, 'cues', `${k}.json`)) && existsSync(path.join(SCRATCH, 'wav', `${k}.wav`))) {
    old.clips[k] = pack(restInSilence(JSON.parse(readFileSync(path.join(SCRATCH, 'cues', `${k}.json`), 'utf8')).mouthCues, k)); n++;
  }
  console.log(`finished again (post ${POST}) from the scratch cues: ${n} clips`);
}

// write: only clips the manifest still has, in key order
const keep = keys.filter(k => old.clips?.[k]);
const file = { _about: 'Mouth shapes per voice clip (tools/lipsync.mjs, Rhubarb Lip Sync 1.14.0, MIT). Track: shape letter + start in 1/100 s after the previous cue. Played by src/kit/lipsync.ts.',
  v: 1, post: POST, shapes: 'ABCDEFGHX', clips: Object.fromEntries(keep.map(k => [k, old.clips[k]])), src: Object.fromEntries(keep.map(k => [k, old.src[k]])) };
const json = JSON.stringify(file);
writeFileSync(OUT, json + '\n');
const missing = keys.length - keep.length;
console.log(`${keep.length} of ${keys.length} clips have mouths${missing ? ` (${missing} without)` : ''}; ${(json.length / 1024).toFixed(1)} KB; ${((Date.now() - t0) / 1000).toFixed(1)} s.`);

/** The mouth rests in the pauses. Rhubarb 1.14.0 keeps the last shape (mostly B, teeth together, lips apart) through
 *  pauses shorter than about half a second, and the encode shortens every pause to 0.42 s, so mid-line pauses held a
 *  half-open mouth (seen in the LS1 pictures). Where the clip is silent (10 ms frames under REST.db) for at least
 *  REST.min s, the cues in it become X, keeping REST.edge s at each end (the mouth closes into the pause and shapes
 *  the next word before it sounds); a closure (A) inside stays: lips shut before a P are seen in a pause. */
function restInSilence(cs, k) {
  const wav = readFileSync(path.join(SCRATCH, 'wav', `${k}.wav`)), pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + wav.length - ((wav.length - 44) % 2)));
  const frame = 160, lim = 32768 * 10 ** (REST.db / 20), runs = []; let from = -1;
  for (let f = 0; f * frame < pcm.length; f++) {
    let e = 0; const a = f * frame, b = Math.min(pcm.length, a + frame); for (let i = a; i < b; i++) e += pcm[i] * pcm[i];
    const quiet = Math.sqrt(e / Math.max(1, b - a)) < lim;
    if (quiet && from < 0) from = f; if ((!quiet || b >= pcm.length) && from >= 0) { const to = quiet ? f + 1 : f; if ((to - from) / 100 >= REST.min) runs.push([from / 100 + REST.edge, to / 100 - REST.edge]); from = -1; }
  }
  if (!runs.length) return cs;
  // cut the cues at the runs' edges, then set what lies inside a run to X (closures kept)
  let out = cs.map(c => ({ ...c }));
  for (const [a, b] of runs) {
    const next = [];
    for (const c of out) {
      if (c.end <= a || c.start >= b || c.value === 'A' || c.value === 'X') { next.push(c); continue; }
      // (a piece left outside the run shorter than 50 ms rests too: a sliver of a shape would only flick the mouth)
      const x0 = c.start < a && a - c.start >= .05 ? a : c.start, x1 = c.end > b && c.end - b >= .05 ? b : c.end;
      if (x1 - x0 < .05) { next.push(c); continue; }   // and a rest that short is no rest
      if (x0 > c.start) next.push({ start: c.start, end: x0, value: c.value });
      next.push({ start: x0, end: x1, value: 'X' });
      if (x1 < c.end) next.push({ start: x1, end: c.end, value: c.value });
    }
    out = next;
  }
  // merge neighbours of the same shape
  const merged = []; for (const c of out) { const l = merged.at(-1); if (l && l.value === c.value) l.end = c.end; else merged.push(c); }
  return merged;
}
/** Rhubarb's cues -> "X0E5B20…" (letter, then start in 1/100 s after the previous cue's start) */
function pack(cs) {
  let s = '', last = 0;
  // (a cue that rounds to no length is dropped: the player would blend from a shape never reached)
  cs = cs.filter((c, i) => Math.round(c.start * 100) < Math.round((cs[i + 1]?.start ?? c.end) * 100) || i === cs.length - 1);
  for (const c of cs) { const at = Math.round(c.start * 100); s += c.value + (at - last); last = at; }
  const end = Math.round(cs.at(-1).end * 100);
  if (cs.at(-1).value !== 'X') s += 'X' + (end - last);
  return s;
}
function wav16(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
