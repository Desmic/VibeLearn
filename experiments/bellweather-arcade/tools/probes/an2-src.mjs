// Task AN2: a clip source's node tree, rest and bind pose (debugging the baker's reference pose).
import * as T from 'three';
import { loadSource } from '../bake-ual.js';
const s = await loadSource(process.argv[2]);
const p=(o,d=0)=>{ if(d<4 && !o.isBone || (o.isBone && d<5)) console.log(' '.repeat(d)+o.type+' '+o.name+' p'+o.position.toArray().map(v=>v.toFixed(3))+' q'+o.quaternion.toArray().map(v=>v.toFixed(3))+' s'+o.scale.toArray().map(v=>v.toFixed(3))); if(d<4) o.children.forEach(c=>p(c,d+1)); };
p(s.scene);
s.scene.updateMatrixWorld(true);
const b={}; s.scene.traverse(o=>{if(o.isBone)b[o.name]=o;});
const wp=o=>o.getWorldPosition(new T.Vector3()).toArray().map(v=>v.toFixed(3));
console.log('node rest hips',wp(b.mixamorigHips),'head',wp(b.mixamorigHead),'foot',wp(b.mixamorigLeftFoot), 'toe', wp(b.mixamorigLeftToeBase));
let sm; s.scene.traverse(o=>{if(o.isSkinnedMesh&&!sm)sm=o;});
console.log('mesh world', sm.matrixWorld.elements.map(v=>v.toFixed(3)).join(','), 'bindMode', sm.bindMode, 'bindMatrix', sm.bindMatrix.elements.map(v=>v.toFixed(3)).join(','));
sm.skeleton.pose(); s.scene.updateMatrixWorld(true);
console.log('posed hips',wp(b.mixamorigHips),'head',wp(b.mixamorigHead),'foot',wp(b.mixamorigLeftFoot));
console.log(s.animations[0].tracks.slice(0,4).map(t=>t.name+' '+Array.from(t.values.slice(0,4)).map(v=>v.toFixed(3))).join('\n'));
