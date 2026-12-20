// Task AN2: a source clip's hands and elbows in the source's own space (is an arm's asymmetry the clip's or the bake's?)
//   node tools/probes/an2-src-hands.mjs <source> <clip> <boneL,boneR,elbowL,elbowR,hips>
import * as T from 'three';
import { loadSource } from '../bake-ual.js';
const [file, clipName, names] = process.argv.slice(2);
const [hl, hr, el, er, hp] = names.split(',');
const s = await loadSource(file); const S = s.scene; const b = {}; S.traverse(o => { if (o.isBone) b[o.name] = o; });
const clip = s.animations.find(a => a.name === clipName); const m = new T.AnimationMixer(S); const a = m.clipAction(clip); a.play();
for (const u of [.25, .6]) {
  m.setTime(u * clip.duration); S.updateMatrixWorld(true);
  const H = b[hp].getWorldPosition(new T.Vector3()); const f = n => b[n].getWorldPosition(new T.Vector3()).sub(H).toArray().map(v => v.toFixed(3)).join(',');
  console.log(clipName, u, 'handL', f(hl), 'handR', f(hr), 'elbowL', f(el), 'elbowR', f(er));
}
