// Task AN1: list a clip source's bones and clips (GLB, FBX or BVH), as the baker reads it.
//   node tools/probes/an1-src.mjs <file>
import { loadSource } from '../bake-ual.js';
const s = await loadSource(process.argv[2]);
const bones = []; s.scene.traverse(o => { if (o.isBone) bones.push(o.name); });
console.log('bones', bones.length, bones.slice(0, 70).join(' '));
for (const a of s.animations) console.log('clip', a.name, a.duration.toFixed(2), a.tracks.length);
