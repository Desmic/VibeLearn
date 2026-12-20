// Task AN2: the Warden's baked clips on his own bones (public/characters/warden-clips.json on warden.glb), without a page:
// each hand's place at rest and through a clip, mirrored, so the left arm that never leaves the robe can be measured.
//   node tools/probes/an2-warden-arms.mjs [clip]
import * as T from 'three';
import { readFileSync } from 'node:fs';
const buf = readFileSync('public/characters/warden.glb'), len = buf.readUInt32LE(12), json = JSON.parse(buf.slice(20, 20 + len).toString('utf8'));
const objs = json.nodes.map(n => { const o = new T.Object3D(); o.name = n.name; if (n.translation) o.position.fromArray(n.translation); if (n.rotation) o.quaternion.fromArray(n.rotation); if (n.scale) o.scale.fromArray(n.scale); return o; });
json.nodes.forEach((n, i) => (n.children ?? []).forEach(c => objs[i].add(objs[c])));
const root = new T.Group(); objs.forEach(o => { if (!o.parent) root.add(o); }); root.updateMatrixWorld(true);
const by = Object.fromEntries(objs.map(o => [o.name, o]));
const rest = Object.fromEntries(objs.map(o => [o.name, o.quaternion.clone()]));
const wp = n => by[n].getWorldPosition(new T.Vector3());
const show = tag => { root.updateMatrixWorld(true); const s = n => wp(n).toArray().map(v => v.toFixed(3)).join(','); console.log(tag.padEnd(14), 'HandL', s('HandL'), ' HandR', s('HandR'), ' ForeL', s('ForeArmL'), ' ForeR', s('ForeArmR')); };
show('rest');
const clips = JSON.parse(readFileSync('public/characters/warden-clips.json', 'utf8')).clips;
for (const c of clips.filter(c => !process.argv[2] || c.name === process.argv[2])) {
  for (const u of [.25, .6]) {
    const f = Math.floor(u * (c.frames - 1));
    for (const [b, q] of Object.entries(c.tracks)) by[b].quaternion.fromArray(q.slice(4 * f, 4 * f + 4));
    show(c.name + ' ' + u);
    for (const n in rest) by[n].quaternion.copy(rest[n]);
  }
}
// the left arm's tracks mirrored onto the right (x, -y, -z, w): does the right hand land on the left's mirror?
console.log('-- mirrored L -> R');
for (const c of clips.filter(c => !process.argv[2] || c.name === process.argv[2])) {
  const f = Math.floor(.6 * (c.frames - 1));
  for (const [b, q] of Object.entries(c.tracks)) by[b].quaternion.fromArray(q.slice(4 * f, 4 * f + 4));
  for (const n of ['Shoulder', 'UpperArm', 'ForeArm', 'Hand']) { const q = by[n + 'L'].quaternion; by[n + 'R'].quaternion.set(q.x, -q.y, -q.z, q.w); }
  show(c.name + ' m');
  for (const n in rest) by[n].quaternion.copy(rest[n]);
}
