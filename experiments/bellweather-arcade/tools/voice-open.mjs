// Lists the lines of the speakers acted by the open voice-design model (cast `engine: 'open'`, src/kit/voice.ts) as a
// job for the owner's card, where the model runs (Qwen3-TTS VoiceDesign; set up under assets/third-party/tts, not
// committed). The voice is designed from the speaker's written description (`desc`) and each line's own direction.
//
//   node tools/voice-open.mjs                 lines without a master or a clip -> authoring/voice/open-job.json
//   node tools/voice-open.mjs --only Pim      only this speaker's
//   node tools/voice-open.mjs --force         every line again
//
//   node tools/voice-open.mjs --order 1       only lines listed with that order (tools/voice-lines.mjs: 1 is said before the loss)   (task VZ1)
//   node tools/voice-open.mjs --encode [--only Zip]   masters -> clips, and nobody else's clip leaves the pack (see below)   (task VZ1)
//
// (task VZ1) The whole way, from this folder (PY = ..\..\assets\third-party\tts\venv\Scripts\python.exe):
//   1. node tools/voice-lines.mjs ; node tools/voice-open.mjs --only Zip
//   2. PY tools/voice-open.py act authoring/voice/open-job.json --dry      then, on the card, in a hold of about eight minutes:
//      VL_TIMING_CPU=101 node tools/lock.mjs timing <who> -- PY tools/voice-open.py act authoring/voice/open-job.json
//   3. PY tools/voice-open.py pick authoring/voice/open-job.json           trims, measures, picks a take, writes authoring/voice/<key>.wav
//   4. node tools/voice-open.mjs --encode --only Zip ; node tools/lipsync.mjs --only Zip ; build
// A speaker with authoring/voice/anchors/<Speaker>.pt keeps that voice in every line; one without is designed afresh each line.
// A speaker keeps one voice: move every line of a speaker together, never a few.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const DIR = 'public/voice', MASTERS = 'authoring/voice', LOUD = /shout|calling out|alarm|thrill|scream|terror/;   // (task VZ1)
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, flag = f => process.argv.includes(f);
const { lines } = JSON.parse(readFileSync(path.join(DIR, 'lines.json'), 'utf8'));
const man = existsSync(path.join(DIR, 'manifest.json')) ? JSON.parse(readFileSync(path.join(DIR, 'manifest.json'), 'utf8')).clips ?? {} : {};
const only = arg('--only');
if (flag('--encode')) {   // (task VZ1) tools/voice.mjs writes the manifest from lines.json alone: clips whose words the list does not collect (a reworded line's, the old game's) would leave the pack unasked
  const { spawnSync } = await import('node:child_process'), P = path.join(DIR, 'manifest.json'), was = JSON.parse(readFileSync(P, 'utf8')).clips;
  const r = spawnSync(process.execPath, ['tools/voice.mjs', ...(flag('--force') && only ? ['--reencode', '--only', only] : ['--encode'])], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
  const now = JSON.parse(readFileSync(P, 'utf8')), speakers = new Set(lines.filter(l => l.engine === 'open').map(l => l.speaker)); let kept = 0, left = 0;
  for (const [k, c] of Object.entries(was)) if (!now.clips[k] && existsSync(path.join(DIR, c.file))) { if (only && speakers.has(only) && c.speaker === only) { left++; continue; } now.clips[k] = c; kept++; }   // (one voice a speaker: this speaker's clips in an older voice do go)
  writeFileSync(P, JSON.stringify(now, null, 1) + '\n'); console.log(`${kept} clips of others that the list does not name were kept in the manifest; ${left} old ones of ${only ?? 'nobody'} left it (their files stay).`); process.exit(0);
}
const order = arg('--order'), open = lines.filter(l => l.engine === 'open' && !l.unvoiced && (!only || l.speaker === only) && (!order || String(l.order ?? '') === order));   // (task VZ1) (unvoiced: listed, never acted)
const todo = open.filter(l => flag('--force') || !existsSync(path.join(MASTERS, `${l.key}.wav`)) && !man[l.key]);
const voices = {}; for (const l of open) { if (!l.desc) { console.error(`${l.speaker} has no description (cast desc)`); process.exit(1); } const a = `anchors/${l.speaker}.pt`; voices[l.speaker] = { desc: l.desc, ...(existsSync(path.join(MASTERS, a)) ? { anchor: a } : {}) }; }   // (task VZ1)
const bySpeaker = {}; for (const l of open) (bySpeaker[l.speaker] ??= [0, 0])[0]++; for (const l of todo) bySpeaker[l.speaker][1]++;
for (const [s, [n, t]] of Object.entries(bySpeaker)) console.log(`  ${s.padEnd(9)} ${n} lines, ${t} to act`);
if (!todo.length) { console.log('Nothing to act.'); process.exit(0); }
mkdirSync(MASTERS, { recursive: true });
const job = { out: arg('--out') ?? 'open-out', voices, lines: todo.map(l => { const words = l.text.split(/\s+/).length, loud = LOUD.test(l.note ?? ''), slow = words <= 4 && !loud; return { key: l.key, speaker: l.speaker, text: l.text, direction: l.note ?? '', ...(l.order ? { order: l.order } : {}), ...(l.starter ? { starter: true } : {}), takes: words <= 4 || loud ? 3 : 2, ...(slow ? { slow } : {}), ...(loud ? { loud } : {}) }; }) };   // (task VZ1)
writeFileSync(path.join(MASTERS, 'open-job.json'), JSON.stringify(job, null, 1));
console.log(`${todo.length} lines -> ${path.join(MASTERS, 'open-job.json')}`);
