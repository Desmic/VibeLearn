import * as T from 'three'; import { pathToFileURL } from 'node:url';
const go = make => { const s = new T.Scene(), all = []; for (let i = 0; i < 1600; i++) { const g = new T.Group(), m = new T.Mesh(); g.add(m); s.add(g); all.push(m); } if (make) for (const m of all) Object.create(m);
  const run = n => { const a = performance.now(); let k = 0; for (let j = 0; j < n; j++) s.traverse(o => { const p = o.position, q = o.quaternion, z = o.scale; k += p.x + q.x + z.x + o.matrix.elements[0] + (o.visible ? 1 : 0) + o.layers.mask + (o.isMesh ? 1 : 0) + (o.frustumCulled ? 1 : 0) + o.renderOrder; }); return (performance.now() - a) / n; }; run(400); return run(400); };
console.log(process.argv[2], 'ms a walk', go(process.argv[2] === 'proto').toFixed(3));
