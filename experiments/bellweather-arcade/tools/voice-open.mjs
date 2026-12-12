// Lists the lines of the speakers acted by the open voice-design model (cast `engine: 'open'`, src/kit/voice.ts) as a
// job for the owner's card, where the model runs (Qwen3-TTS VoiceDesign; set up under assets/third-party/tts, not
// committed). The voice is designed from the speaker's written description (`desc`) and each line's own direction.
//
//   node tools/voice-open.mjs                 lines without a master or a clip -> authoring/voice/open-job.json
//   node tools/voice-open.mjs --only Pim      only this speaker's
//   node tools/voice-open.mjs --force         every line again
//
// On the card:  <tts venv>\python gen.py open-job.json B   writes <out>\B\<key>.wav
// Then copy those WAVs into authoring/voice/ and run  node tools/voice.mjs --encode  (after replacing masters the game
// already has clips for:  node tools/voice.mjs --reencode --only <speaker>).
// A speaker keeps one voice: move every line of a speaker together, never a few.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const DIR = 'public/voice', MASTERS = 'authoring/voice';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, flag = f => process.argv.includes(f);
const { lines } = JSON.parse(readFileSync(path.join(DIR, 'lines.json'), 'utf8'));
const man = existsSync(path.join(DIR, 'manifest.json')) ? JSON.parse(readFileSync(path.join(DIR, 'manifest.json'), 'utf8')).clips ?? {} : {};
const only = arg('--only');
const open = lines.filter(l => l.engine === 'open' && (!only || l.speaker === only));
const todo = open.filter(l => flag('--force') || !existsSync(path.join(MASTERS, `${l.key}.wav`)) && !man[l.key]);
const voices = {}; for (const l of open) { if (!l.desc) { console.error(`${l.speaker} has no description (cast desc)`); process.exit(1); } voices[l.speaker] = { desc: l.desc }; }
const bySpeaker = {}; for (const l of open) (bySpeaker[l.speaker] ??= [0, 0])[0]++; for (const l of todo) bySpeaker[l.speaker][1]++;
for (const [s, [n, t]] of Object.entries(bySpeaker)) console.log(`  ${s.padEnd(9)} ${n} lines, ${t} to act`);
if (!todo.length) { console.log('Nothing to act.'); process.exit(0); }
mkdirSync(MASTERS, { recursive: true });
const job = { out: arg('--out') ?? 'open-out', voices, lines: todo.map(l => ({ key: l.key, speaker: l.speaker, text: l.text, direction: l.note ?? '' })) };
writeFileSync(path.join(MASTERS, 'open-job.json'), JSON.stringify(job, null, 1));
console.log(`${todo.length} lines -> ${path.join(MASTERS, 'open-job.json')}`);
