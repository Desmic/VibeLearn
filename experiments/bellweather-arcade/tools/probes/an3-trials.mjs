// AN3: every CMU trial baked whole through tools/bonemaps/cmu.json's bone map (bake-ual.js bakePieces), then the
// 17 joints' world places at a few frames a second written for an3-sheet.py (stick-figure contact sheets, to cut by).
//   node tools/probes/an3-trials.mjs <out dir> [--fps 2] [--only 141_19,13_14]
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import * as T from 'three';
import { bakeMap } from '../bake-ual.js';

const args = process.argv.slice(2), outDir = args.find(a => !a.startsWith('--'));
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const sfps = +(opt('fps') ?? 2), only = opt('only')?.split(',');
mkdirSync(outDir, { recursive: true });
const map = JSON.parse(readFileSync('tools/bonemaps/cmu.json', 'utf8'));
const trials = readdirSync(map.trials).filter(f => f.endsWith('.bvh')).map(f => f.replace('.bvh', '')).filter(t => !only || only.includes(t));
map.outputs = [{ file: 'whole.json', pieces: trials.map(t => ({ name: t, trial: t, face: 'none' })) }];
const tmp = path.join(outDir, 'map.json'); map.trials = path.resolve(map.trials); writeFileSync(tmp, JSON.stringify({ ...map, target: path.resolve('tools/bonemaps', map.target) }));
const { outputs, report } = await bakeMap(tmp);
const spec = JSON.parse(readFileSync('tools/bonemaps/target-17.json', 'utf8'));
const bones = {}, root = new T.Group();
for (const n of Object.keys(spec.joints)) { bones[n] = new T.Bone(); bones[n].name = n; }
for (const [n, [x, y, z, p]] of Object.entries(spec.joints)) { if (p) { const [a, b, c] = spec.joints[p]; bones[n].position.set(x - a, y - b, z - c); bones[p].add(bones[n]); } else { bones[n].position.set(x, y, z); root.add(bones[n]); } }
const names = Object.keys(spec.joints), wp = o => o.getWorldPosition(new T.Vector3());
const all = {};
for (const c of outputs[0].data.clips) {
  const step = Math.max(1, Math.round(c.fps / sfps)), frames = [];
  for (let i = 0; i < c.frames; i += step) {
    for (const [b, v] of Object.entries(c.tracks)) bones[b].quaternion.fromArray(v, 4 * i);
    bones.Hips.position.fromArray(c.hips, 3 * i); root.updateMatrixWorld(true);
    // and the head's top and the hands' ends, for reading the pose
    const pts = names.map(n => wp(bones[n]).toArray().map(v => +v.toFixed(3)));
    const tip = (b, d) => bones[b].localToWorld(new T.Vector3(...d)).toArray().map(v => +v.toFixed(3));
    pts.push(tip('Head', [0, .22, 0]), tip('HandL', [-.0, -.12, 0]), tip('HandR', [0, -.12, 0]), tip('FootL', [0, -.08, -.16]), tip('FootR', [0, -.08, -.16]));
    frames.push({ t: +(i / c.fps).toFixed(2), p: pts });
  }
  all[c.name] = { secs: c.duration, frames };
}
writeFileSync(path.join(outDir, 'poses.json'), JSON.stringify({ names: [...names, 'HeadTop', 'HandLtip', 'HandRtip', 'ToeL', 'ToeR'], trials: all }));
for (const r of report) console.log(r.name, r.secs, 's foot', r.footMedian, 'drop', r.ankleDrop, 'travel', r.travel, 'scale', r.scale, 'floor', r.floor);
