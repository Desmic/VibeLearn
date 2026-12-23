// Task LT1, no window: node tools/probes/lt1-tree.mjs <out folder>   grows PT1's great tree from the data and looks from the paving toward the
// plan's sun: where its shade falls in the court, and how much sun is left where he stands. Leaves at rest; the gate and houses are not in it.
import { rolldown } from 'rolldown';
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const out = resolve(process.argv[2]), G = process.cwd().replace(/\\/g, '/'); mkdirSync(out, { recursive: true });
writeFileSync(`${out}/tree-entry.ts`, `export { sunAt } from '${G}/src/kit/light-plan.ts'; export { buildPaintedTree } from '${G}/src/kit/painted-foliage.ts'; export { GREAT_TREE, PF_DETAIL } from '${G}/src/worlds/first-words-foliage.ts'; export * as T from 'three';`);
await (await rolldown({ input: `${out}/tree-entry.ts`, platform: 'node', resolve: { alias: { three: `${G}/node_modules/three/build/three.module.js` } } })).write({ file: `${out}/tree.bundle.mjs`, format: 'esm' });
const { T, sunAt, buildPaintedTree, GREAT_TREE, PF_DETAIL } = await import(pathToFileURL(`${out}/tree.bundle.mjs`).href);
const tree = buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL.high, name: 'great-tree' }); tree.root.updateMatrixWorld(true);
const parts = []; tree.root.traverse(o => { if (o.isMesh && o.castShadow && o.visible) { o.material = new T.MeshBasicMaterial({ side: T.DoubleSide }); o.computeBoundingSphere?.(); parts.push(o); } });
const ray = new T.Raycaster(), lit = (x, y, z, d) => { ray.set(new T.Vector3(x, y, z), d); return !ray.intersectObjects(parts, false).length; };
console.log('casting', parts.map(o => `${o.name} ${o.count ?? 1}`).join(', '));
const share = (cx, cz, r, y, d) => { let n = 0, k = 0; for (let i = 0; i < 24; i++) { const a = i * 2.39996, q = r * Math.sqrt((i + .5) / 24); n++; k += lit(cx + Math.cos(a) * q, y, cz + Math.sin(a) * q, d); } return Math.round(k / n * 100); };
// (suns to try as more arguments: 46,26 40,28 ...; the map is drawn for the first)
const suns = process.argv.slice(3).map(v => v.split(',').map(Number)); if (!suns.length) suns.push([46, 30], [38, 30], [54, 30], [46, 26], [46, 36], [60, 42]);
for (const s of suns) { const d = sunAt(s); console.log(`sun ${s}: in sun, % | Zip's paving ${share(-1.2, 5.6, .7, .03, d)}, his body ${share(-1.2, 5.6, .25, .7, d)}, his head ${share(-1.2, 5.6, .2, 1.15, d)} | near paving before the lens ${share(-1.8, 8, 1.5, .03, d)} | among the people ${share(2.5, 2.5, 2.5, .03, d)}, their faces ${share(2.5, 2.5, 2.5, 1.6, d)}`); }
const d = sunAt(suns[0]); console.log('the court from above, sun ' + suns[0] + ' (# shade, . sun, Z him); x -8..9 left to right, z -5..11 top to bottom');
for (let z = -5; z <= 11; z += .5) { let row = ''; for (let x = -8; x <= 9; x += .25) row += Math.abs(x + 1.25) < .01 && z === 5.5 ? 'Z' : lit(x, .03, z, d) ? '.' : '#'; console.log(String(z).padStart(5), row); }
