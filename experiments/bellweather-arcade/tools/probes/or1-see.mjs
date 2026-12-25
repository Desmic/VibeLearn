// (task OR1) The Gate's isle as the game's own builder makes it, looked at without a browser, a window or the graphics card: the builder runs in
// node, its triangles are drawn into plain pictures here, and the sky between the Gate's roof and the crown is counted. One short process.
//   node tools/probes/or1-see.mjs <outdir> [tier=high] [shots=behind,last,...] [up=0.4]        writes <outdir>/<shot>-<size>.ppm and prints a line for each
// The light here is a stand-in (sun and fill, no cast shadow, no post, no moods): it shows shapes, places and overlaps, not the look.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../..'), out = resolve(process.argv[2]);
const opt = Object.fromEntries(process.argv.slice(3).map(a => a.split('='))), tier = opt.tier ?? 'high'; mkdirSync(out, { recursive: true });

const entry = `${out}/entry.ts`, js = `${out}/isle.mjs`, src = ROOT.replaceAll('\\', '/') + '/src';
writeFileSync(entry, `export * as T from 'three'; export { buildGateIsle } from '${src}/city/gate-isle'; export { buildPaintedTree } from '${src}/kit/painted-foliage'; export { GREAT_TREE, PF_DETAIL } from '${src}/worlds/first-words-foliage';`);
const stub = { name: 'stub', resolveId: id => /(^|\/)quality$/.test(id) ? '\0quality' : id === 'three' ? resolve(ROOT, 'node_modules/three/build/three.module.js') : null, load: id => id === '\0quality' ? `export const quality = () => ({ tier: ${JSON.stringify(tier)} });` : null };
const { rolldown } = await import(pathToFileURL(resolve(ROOT, 'node_modules/rolldown/dist/index.mjs')).href);
const b = await rolldown({ input: entry, plugins: [stub], logLevel: 'silent' }); await b.write({ file: js, format: 'esm' }); await b.close();
const { T, buildGateIsle, buildPaintedTree, GREAT_TREE, PF_DETAIL } = await import(pathToFileURL(js).href);

const scene = new T.Group(), isle = buildGateIsle(scene), court = buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL.medium, name: 'great-tree' }); scene.add(court.root); isle.tick(0, new T.Vector3(0, 1.5, 56)); scene.updateMatrixWorld(true);
console.log('triangles', JSON.stringify(isle.stats));

// ── the Gate's two files, unpacked
const require = createRequire(import.meta.url), dfile = resolve(ROOT, 'node_modules/three/examples/jsm/libs/draco/draco_decoder.js');
// (an old-style script inside a package of modules: run by hand)
const draco = await new Function('require', '__dirname', '__filename', 'module', 'exports', readFileSync(dfile, 'utf8') + ';return DracoDecoderModule')(require, dirname(dfile), dfile, { exports: {} }, {})();
function glb(file) {
  const f = readFileSync(resolve(ROOT, 'public/props/way', file)), n = f.readUInt32LE(12), J = JSON.parse(f.subarray(20, 20 + n)), bin = f.subarray(28 + n), g = new T.Group();
  const add = (i, up) => { const N = J.nodes[i], o = new T.Group(); o.name = N.name ?? ''; if (N.matrix) { o.matrix.fromArray(N.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); } if (N.translation) o.position.fromArray(N.translation); if (N.rotation) o.quaternion.fromArray(N.rotation); if (N.scale) o.scale.fromArray(N.scale); up.add(o);
    if (N.mesh !== undefined) for (const p of J.meshes[N.mesh].primitives) { const x = p.extensions.KHR_draco_mesh_compression, v = J.bufferViews[x.bufferView], raw = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
      const buf = new draco.DecoderBuffer(), dec = new draco.Decoder(), M = new draco.Mesh(); buf.Init(new Int8Array(raw), raw.length); dec.DecodeBufferToMesh(buf, M);
      const at = dec.GetAttributeByUniqueId(M, x.attributes.POSITION), F =new draco.DracoFloat32Array(); dec.GetAttributeFloatForAllPoints(M, at, F); const P = new Float32Array(F.size()); for (let k = 0; k < P.length; k++) P[k] = F.GetValue(k);
      const I = [], fa = new draco.DracoInt32Array(); for (let k = 0; k < M.num_faces(); k++) { dec.GetFaceFromMesh(M, k, fa); I.push(fa.GetValue(0), fa.GetValue(1), fa.GetValue(2)); }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setIndex(I); const m = new T.Mesh(G, new T.MeshBasicMaterial({ color: /Eye|Glow/.test(o.name) ? '#7ff0e0' : /Iris/.test(o.name) ? '#10303a' : /Face/.test(o.name) ? '#cf9238' : /Ivy/.test(o.name) ? '#7a4058' : '#d9b2ae' })); m.name = 'GATE'; o.add(m); }
    for (const c of N.children ?? []) add(c, o); };
  for (const i of J.scenes[J.scene ?? 0].nodes) add(i, g); g.position.set(0, .13, 46); scene.add(g);
}
glb('gate-arch-grown.glb'); glb('gate-face.glb'); scene.updateMatrixWorld(true);

// ── every triangle in the world with a flat colour; `kind`: 1 the Gate, 2 the old tree, 3 the rim tree, 4 its wood, 5 the court's great tree, 0 the rest
const SUN = new T.Vector3(-16, 4.35, 2.82).normalize(), tris = [], cols = [], kinds = [], a = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3(), n = new T.Vector3(), M = new T.Matrix4(), col = new T.Color();
scene.traverse(o => { if (!o.isMesh || /falling/.test(o.name)) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const g = o.geometry, p = g.attributes.position, ix = g.index, cnt = ix ? ix.count : p.count, C = g.attributes.color, leaf = g.attributes.aLeaf, mass = g.attributes.aMass, spray = g.attributes.aSpray;
  let kind = o.name === 'GATE' ? 1 : /^gate-tree/.test(o.name) ? 2 : o.name === 'gate-rim-tree-leaves' ? 3 : /^gate-rim-tree/.test(o.name) ? 4 : /^great-tree/.test(o.name) ? 5 : 0;
  const paint = leaf ? (/low/.test(o.name) ? ['#1b2348', '#2a3f62', '#3b6170', '#7f9c98'] : ['#5e1444', '#b01c40', '#ee4538', '#ffa268']).map(x => new T.Color(x)) : null, wood = new T.Color('#5a3350');
  for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) { if (o.isInstancedMesh) { o.getMatrixAt(q, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld);
    for (let i = 0; i < cnt; i += 3) { const [x, y, z] = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); a.fromBufferAttribute(p, x).applyMatrix4(M); c.fromBufferAttribute(p, y).applyMatrix4(M); d.fromBufferAttribute(p, z).applyMatrix4(M);
      n.subVectors(c, a).cross(d.clone().sub(a)); if (n.lengthSq() < 1e-14) continue; n.normalize();
      if (paint) { const t = spray.getX(q) + leaf.getX(x) * .11 + .1 + .26 * T.MathUtils.smoothstep(mass.getX(q) * SUN.x + mass.getY(q) * SUN.y + mass.getZ(q) * SUN.z, .2, .75); col.copy(paint[t < .21 ? 0 : t < .48 ? 1 : t < .84 ? 2 : 3]).multiplyScalar(.95); }
      else { if (C) col.fromBufferAttribute(C, x); else if (o.instanceColor) o.getColorAt(q, col); else if (/wood/.test(o.name)) col.copy(wood); else col.copy(o.material.color); if (n.y < 0 && /ground|path/.test(o.name)) n.negate(); col.multiplyScalar(o.name === 'GATE' ? .6 + .5 * Math.max(0, n.dot(SUN)) : .62 + .6 * Math.abs(n.dot(SUN))); }
      tris.push(a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); cols.push(col.r, col.g, col.b); kinds.push(kind); } } });
const N = kinds.length, W3 = new Float32Array(tris);

const up = +(opt.up ?? 0), SHOTS = { behind: [[.45, 1.38, 57], [0, 2.3, 46], 46], two: [[.75, 1.18, 52.4], [.1, 2.4, 46.3], 48], opens: [[.85, 1.45, 51.7], [0, 2.5, 46], 40], opensUp: [[.85, 1.45 + up, 51.7], [0, 2.5 + up, 46], 40], last: [[.3, 1.75, 55.6], [0, 2, 46], 40] };
const s8 = v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(Math.min(1, v), 1 / 2.4) - .055));
for (const shot of (opt.shots ?? 'behind,two,opens,opensUp,last').split(',')) for (const [size, w, h] of [['phone', 844, 390], ['pc', 960, 540]]) {
  const [pos, look, fov] = SHOTS[shot], cam = new T.PerspectiveCamera(fov, w / h, .1, 900); cam.position.set(...pos); cam.lookAt(...look); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const E = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, Z = new Float32Array(w * h).fill(1e9), pic = Buffer.alloc(w * h * 3), K = new Int8Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y / h, water = x / w > .62 + .25 * t * 0 && y < h * .74; const i = (y * w + x) * 3; const q = water ? [107, 188, 195] : [70 + 185 * t, 116 + 100 * t, 189 - 25 * t]; pic[i] = q[0]; pic[i + 1] = q[1]; pic[i + 2] = q[2]; }
  const X = [0, 0, 0], Yy = [0, 0, 0], Zz = [0, 0, 0];
  for (let t = 0; t < N; t++) { let ok = true; for (let k = 0; k < 3; k++) { const o = t * 9 + k * 3, x = W3[o], y = W3[o + 1], z = W3[o + 2], q = E[3] * x + E[7] * y + E[11] * z + E[15]; if (q < .1) { ok = false; break; } X[k] = ((E[0] * x + E[4] * y + E[8] * z + E[12]) / q * .5 + .5) * w; Yy[k] = (.5 - (E[1] * x + E[5] * y + E[9] * z + E[13]) / q * .5) * h; Zz[k] = 1 / q; } if (!ok) continue;
    const area = (X[1] - X[0]) * (Yy[2] - Yy[0]) - (X[2] - X[0]) * (Yy[1] - Yy[0]); if (Math.abs(area) < 1e-6) continue;
    const x0 = Math.max(0, Math.floor(Math.min(...X))), x1 = Math.min(w - 1, Math.ceil(Math.max(...X))), y0 = Math.max(0, Math.floor(Math.min(...Yy))), y1 = Math.min(h - 1, Math.ceil(Math.max(...Yy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, u = ((X[1] - px) * (Yy[2] - py) - (X[2] - px) * (Yy[1] - py)) / area, v = ((X[2] - px) * (Yy[0] - py) - (X[0] - px) * (Yy[2] - py)) / area, s = 1 - u - v; if (u < 0 || v < 0 || s < 0) continue;
      const z = 1 / (u * Zz[0] + v * Zz[1] + s * Zz[2]), i = y * w + x; if (z >= Z[i]) continue; Z[i] = z; K[i] = kinds[t]; pic[i * 3] = s8(cols[t * 3]); pic[i * 3 + 1] = s8(cols[t * 3 + 1]); pic[i * 3 + 2] = s8(cols[t * 3 + 2]); } }
  // the sky over the roof: in each column that holds the Gate, from its top up to the first thing over it
  const gaps = []; for (let x = 0; x < w; x++) { let y = 0; while (y < h && K[y * w + x] !== 1) y++; if (y >= h) continue; let g = 0, yy = y - 1; while (yy >= 0 && K[yy * w + x] < 0) { g++; yy--; } gaps.push(y === 0 ? NaN : g); }
  const inside = gaps.filter(g => !Number.isNaN(g)).sort((p, q) => p - q), count = k => K.reduce((m, q) => m + (q === k), 0);
  let rimLeft = 0, rimWood = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w * .3; x++) { const q = K[y * w + x]; if (q === 3) rimLeft++; if (q === 4) rimWood++; }
  console.log(`${shot} ${size}: the roof has sky over it in ${inside.filter(g => g > 2).length} of ${gaps.length} columns; the band ${(100 * (inside[inside.length >> 1] ?? 0) / h).toFixed(1)} % of the height in the middle case, ${(100 * (inside[Math.floor(inside.length * .1)] ?? 0) / h).toFixed(1)} % in the lowest tenth; roof out of the picture in ${gaps.length - inside.length}; rim tree at the left: leaves ${rimLeft} px, wood ${rimWood} px; great tree seen ${count(5)} px`);
  writeFileSync(`${out}/${shot}-${size}.ppm`, Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), pic]));
}
