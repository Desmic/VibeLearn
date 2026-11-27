// Packs every voice clip named in out/voice/manifest.json into out/voice/clips.json ({ key: base64 }), which
// kit/voice.ts loads in one request (and download managers leave alone: no .mp3 URLs). Run by tools/build.sh.
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2] ?? 'out/voice');
const man = path.join(dir, 'manifest.json');
if (!fs.existsSync(man)) { console.log('voice-pack: no manifest, nothing packed'); process.exit(0); }
const clips = JSON.parse(fs.readFileSync(man, 'utf8')).clips ?? {};
const out = {}; let n = 0, missing = 0;
for (const [key, c] of Object.entries(clips)) {
  const f = path.join(dir, c.file);
  if (fs.existsSync(f)) { out[key] = fs.readFileSync(f).toString('base64'); n++; } else missing++;
}
fs.writeFileSync(path.join(dir, 'clips.json'), JSON.stringify(out));
console.log(`voice-pack: ${n} clips packed${missing ? `, ${missing} missing` : ''}`);
