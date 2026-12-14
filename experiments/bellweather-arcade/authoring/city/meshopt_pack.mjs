// Task C2: compress a quantized city GLB's vertex and index data with meshoptimizer (EXT_meshopt_compression, codec
// version 0, no filters: the attributes are already quantized by quantize.py and import_generated.py's shrink). three's
// GLTFLoader decodes it with the MeshoptDecoder it ships (src/city/city.ts sets it on the loader of the generated heroes).
// Half to a third of the bytes: the five generated heroes and their Low copies keep public/city/ under its 12 MB.
//   node authoring/city/meshopt_pack.mjs <file.glb> [...]      (rewrites each in place; a packed file is left as it is)
import fs from 'node:fs';
import { MeshoptEncoder } from 'meshoptimizer';

await MeshoptEncoder.ready;
for (const file of process.argv.slice(2)) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546C67) throw Error(file + ': not a GLB');
  const jl = b.readUInt32LE(12), js = JSON.parse(b.subarray(20, 20 + jl).toString());
  if ((js.extensionsUsed ?? []).includes('EXT_meshopt_compression')) { console.log(`[city] ${file}: already packed`); continue; }
  const off = 20 + jl, bl = b.readUInt32LE(off), bin = b.subarray(off + 8, off + 8 + bl);
  // what each view holds: its accessor's count and element size, and whether it is an index buffer
  const use = new Map();
  for (const m of js.meshes) for (const p of m.primitives) {
    for (const i of Object.values(p.attributes)) use.set(js.accessors[i].bufferView, { acc: js.accessors[i], mode: 'ATTRIBUTES' });
    if (p.indices !== undefined) use.set(js.accessors[p.indices].bufferView, { acc: js.accessors[p.indices], mode: (p.mode ?? 4) === 4 ? 'TRIANGLES' : 'INDICES' });
  }
  const size = (a) => ({ 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 })[a.componentType] * ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 })[a.type];
  const chunks = []; let at = 0;
  js.bufferViews.forEach((v, i) => {
    const u = use.get(i), src = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
    let data, ext;
    if (u) {
      const es = u.mode === 'ATTRIBUTES' ? (v.byteStride ?? size(u.acc)) : size(u.acc);
      if (es % 4 && u.mode === 'ATTRIBUTES') throw Error(`${file}: view ${i} stride ${es} is not a multiple of 4`);
      data = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(src), u.acc.count, es, u.mode, 0);
      ext = { buffer: 0, byteLength: data.length, byteStride: es, mode: u.mode, count: u.acc.count };
    } else data = new Uint8Array(src);   // (not mesh data: stored as it is)
    while (at % 4) { chunks.push(new Uint8Array(1)); at++; }
    if (ext) { ext.byteOffset = at; v.extensions = { EXT_meshopt_compression: ext }; v.buffer = 1; }
    else { v.byteOffset = at; v.buffer = 0; }
    chunks.push(data); at += data.length;
  });
  while (at % 4) { chunks.push(new Uint8Array(1)); at++; }
  // buffer 0: the compressed bytes (the GLB's BIN); buffer 1: the fallback the views address, never fetched
  js.buffers = [{ byteLength: at }, { byteLength: bl, extensions: { EXT_meshopt_compression: { fallback: true } } }];
  for (const k of ['extensionsUsed', 'extensionsRequired']) js[k] = [...new Set([...(js[k] ?? []), 'EXT_meshopt_compression'])].sort();
  let j = Buffer.from(JSON.stringify(js)); if (j.length % 4) j = Buffer.concat([j, Buffer.alloc(4 - j.length % 4, 0x20)]);
  const body = Buffer.concat(chunks.map(c => Buffer.from(c.buffer, c.byteOffset, c.byteLength)));
  const head = Buffer.alloc(12); head.writeUInt32LE(0x46546C67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + j.length + 8 + body.length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(j.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(body.length, 0); bh.writeUInt32LE(0x004E4942, 4);
  fs.writeFileSync(file, Buffer.concat([head, jh, j, bh, body]));
  console.log(`[city] meshopt ${file}: ${(b.length / 1024).toFixed(0)} -> ${((12 + 16 + j.length + body.length) / 1024).toFixed(0)} KB`);
}
