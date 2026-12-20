// Task LS1: checks kit/lipsync.ts's easing over every track in public/voice/mouths.json, in Node (no browser).
//   node tools/probes/ls1-ease.mjs
// Reports: the largest change of any weight in 1 ms (popping), how many closures (A) reach fully closed and how
// many cues of each shape there are, and the share of each clip spent at rest.
// (the game's TypeScript is 7, which has no transpile API in JS: Node's own type stripping is used)
import { stripTypeScriptTypes } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const GAME = process.cwd(), dir = path.resolve(GAME, '../../_scratch_review/ls1/probe/src/kit');
fs.mkdirSync(dir, { recursive: true });
const js = stripTypeScriptTypes(fs.readFileSync('src/kit/lipsync.ts', 'utf8'));
fs.writeFileSync(path.join(dir, 'lipsync.mjs'), js);
const { parseTrack, mouthAt, mouthRest, MOUTH_KEYS } = await import(pathToFileURL(path.join(dir, 'lipsync.mjs')).href);
const { clips } = JSON.parse(fs.readFileSync('public/voice/mouths.json', 'utf8'));
let maxStep = 0, maxAt = '', closures = 0, closed = 0, rest = 0, total = 0; const count = {}, perKey = {}, lens = {};
for (const [k, s] of Object.entries(clips)) {
  const tr = parseTrack(s), end = tr.at.at(-1) + .1, w = mouthRest(), prev = mouthRest();
  for (const c of tr.shape) count[c] = (count[c] ?? 0) + 1;
  for (let i = 0; i < tr.at.length - 1; i++) {
    if (tr.shape[i] !== 'A') continue; closures++;
    let peak = 0; for (let t = tr.at[i] - .04; t < tr.at[i + 1] - .04; t += .001) peak = Math.max(peak, mouthAt(tr, t, w).closed);
    if (peak > .99) closed++;
  }
  for (let i = 0; i < tr.at.length - 1; i++) if (tr.shape[i] === 'X') rest += tr.at[i + 1] - tr.at[i];
  total += tr.at.at(-1);
  mouthAt(tr, -.1, prev);
  // what a 60 Hz screen shows: the change from one frame to the next, at every phase
  const f0 = mouthRest(), f1 = mouthRest();
  for (let t = -.1; t < end; t += .001) { mouthAt(tr, t, f0); mouthAt(tr, t + 1 / 60, f1); for (const key of MOUTH_KEYS) perKey[key] = Math.max(perKey[key] ?? 0, Math.abs(f1[key] - f0[key])); }
  for (let t = -.1; t < end; t += .001) { mouthAt(tr, t, w); for (const key of MOUTH_KEYS) { const d = Math.abs(w[key] - prev[key]); if (d > maxStep) { maxStep = d; maxAt = `${k} at ${t.toFixed(3)} s (${key})`; } prev[key] = w[key]; } }
  for (let i = 0; i < tr.at.length - 1; i++) { const len = tr.at[i + 1] - tr.at[i]; (lens[tr.shape[i]] ??= []).push(len); }
}
const perFrame = Object.fromEntries(Object.entries(perKey).map(([k, v]) => [k, +v.toFixed(2)]));
console.log('largest change per key from one 60 Hz frame to the next:', JSON.stringify(perFrame));
for (const s of 'AGBF') { const l = lens[s].sort((a, b) => a - b); console.log(`${s} cues: shortest ${(l[0] * 1000).toFixed(0)} ms, 10th pct ${(l[Math.floor(l.length * .1)] * 1000).toFixed(0)} ms, median ${(l[Math.floor(l.length / 2)] * 1000).toFixed(0)} ms`); }
console.log(`${Object.keys(clips).length} tracks, ${total.toFixed(1)} s of cues; at rest (X) inside them ${(rest / total * 100).toFixed(1)}%`);
console.log('cues by shape:', JSON.stringify(count));
console.log(`largest change in 1 ms: ${maxStep.toFixed(3)} (${maxAt}); a step of 1 in 35 ms eased by smoothstep peaks at ${(1.5 / 35).toFixed(3)}`);
console.log(`closures (A): ${closures}, fully closed: ${closed}`);
