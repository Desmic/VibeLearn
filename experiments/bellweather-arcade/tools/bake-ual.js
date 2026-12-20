// One baker for any humanoid (task AN1): a source file of clips (GLB; FBX and BVH through three's own loaders) and a
// bone-map file (tools/bonemaps/*.json) give our compact clip JSON, so the game never downloads a library.
//   node tools/bake-ual.js tools/bonemaps/ual1.json            (every output the map names; run from the game folder)
//   node tools/bake-ual.js tools/bonemaps/ual1-warden.json
//   node tools/bake-ual.js <map> --only Idle_Loop,Walk_Loop --out <dir>   (a few clips, written beside each output's name)
// Method (unchanged from the first baker of 30 Sep): world-space rotation deltas from each skeleton's reference pose,
// after aligning the target's rest limb directions to the source's reference (bind) pose, so rest-pose differences
// cancel out. Torso, neck and head stand upright in both and are transferred directly. The target is either a joints
// file (bones with no turn at rest: the shared 17-bone clip skeleton, tools/bonemaps/target-17.json) or a GLB whose
// bones keep their own rest turns (the Warden): a track's value is then the bone's whole local turn.
// The map's keys: source, target | targetGlb, forward (the target's front; default -Z), fps, facing (two [ankle, toe]
// pairs of the source, for its front), up ([hips, head] of the source, reported), hips (the source's hip bone whose
// place is carried, scaled to the target's hip height; null: no hips track), bones (target -> source), dir (target ->
// [source child, target child | null]), tdir (target -> its rest direction where it has no child), upright, outputs
// ([{ file, clips: { sourceName: ourName } }]).
import * as T from 'three';
import { readFileSync, writeFileSync, statSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const wp = o => o.getWorldPosition(new T.Vector3()), wq = o => o.getWorldQuaternion(new T.Quaternion());
const r4 = x => +x.toFixed(4);

/** a target skeleton from a joints file: { joints: { name: [x, y, z, parent] } }, no turn at rest */
function targetFromJoints(spec) {
  const root = new T.Group(), bones = {};
  for (const n of Object.keys(spec.joints)) { const b = new T.Bone(); b.name = n; bones[n] = b; }
  for (const [n, [x, y, z, p]] of Object.entries(spec.joints)) {
    if (p) { const [px, py, pz] = spec.joints[p]; bones[n].position.set(x - px, y - py, z - pz); bones[p].add(bones[n]); }
    else { bones[n].position.set(x, y, z); root.add(bones[n]); }
  }
  root.updateMatrixWorld(true);
  return { root, bones, order: Object.keys(spec.joints) };
}

/** a target skeleton from a GLB's nodes (its skin's joints, with their rest turns); meshes are not decoded */
function targetFromGlb(file) {
  const buf = readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw Error('not a GLB: ' + file);
  const len = buf.readUInt32LE(12), json = JSON.parse(buf.slice(20, 20 + len).toString('utf8'));
  const joints = new Set(json.skins?.[0]?.joints ?? []);
  const objs = json.nodes.map((n, i) => {
    const o = joints.has(i) ? new T.Bone() : new T.Object3D(); o.name = n.name ?? 'node' + i;
    if (n.matrix) new T.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale);
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  json.nodes.forEach((n, i) => (n.children ?? []).forEach(c => objs[i].add(objs[c])));
  const root = new T.Group();
  objs.forEach(o => { if (!o.parent) root.add(o); });
  root.updateMatrixWorld(true);
  // the bones re-made without scale (world rests kept), so world turns are clean
  const out = new T.Group(), bones = {}, order = [];
  const jl = [...joints].map(i => objs[i]);
  for (const o of jl) { const b = new T.Bone(); b.name = o.name; bones[o.name] = b; order.push(o.name); }
  for (const o of jl) {
    let p = o.parent; while (p && !p.isBone) p = p.parent;
    const b = bones[o.name], w = wp(o), q = wq(o);
    if (p) { const pw = wp(p), pq = wq(p), pqi = pq.clone().invert(); b.position.copy(w.sub(pw).applyQuaternion(pqi)); b.quaternion.copy(pqi.multiply(q)); bones[p.name].add(b); }
    else { b.position.copy(w); b.quaternion.copy(q); out.add(b); }
  }
  out.updateMatrixWorld(true);
  // parents first
  const depth = n => { let d = 0, b = bones[n]; while (b.parent && b.parent.isBone) { d++; b = b.parent; } return d; };
  order.sort((a, b) => depth(a) - depth(b));
  return { root: out, bones, order };
}

/** the source: { scene, animations } from a GLB, FBX or BVH */
export async function loadSource(file) {
  const ext = path.extname(file).toLowerCase(), buf = readFileSync(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  // textures are not needed: never fetched (Node has no image decoder)
  T.TextureLoader.prototype.load = function (url, onLoad) { const t = new T.Texture(); if (onLoad) queueMicrotask(() => onLoad(t)); return t; };
  // (AN2) GLBs with embedded pictures (Meshy's) make blob URLs through `self.URL`: Node has URL.createObjectURL
  globalThis.self ??= globalThis;
  if (ext === '.glb' || ext === '.gltf') {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const g = await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej));
    return { scene: g.scene, animations: g.animations };
  }
  if (ext === '.fbx') {
    const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
    const g = new FBXLoader().parse(ab, '');
    return { scene: g, animations: g.animations };
  }
  if (ext === '.bvh') {
    const { BVHLoader } = await import('three/addons/loaders/BVHLoader.js');
    const r = new BVHLoader().parse(buf.toString('utf8'));
    const g = new T.Group(); g.add(r.skeleton.bones[0]);
    r.clip.name = path.basename(file, ext);
    return { scene: g, animations: [r.clip], bvh: true };
  }
  throw Error('unknown source type ' + ext);
}

/** (AN2) a path whose folder names may hold one `*` each (Meshy's folders end in the task id): the first match, or null */
function globOne(p) {
  let cur = [path.isAbsolute(p) ? '' : '.'];
  for (const part of p.split(/[\\/]/)) {
    if (part === '' && cur[0] === '') { cur = [path.parse(path.resolve(p)).root]; continue; }
    const next = [];
    for (const c of cur) {
      if (!part.includes('*')) { next.push(path.join(c, part)); continue; }
      const re = new RegExp('^' + part.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
      try { for (const e of readdirSync(c).sort()) if (re.test(e)) next.push(path.join(c, e)); } catch { /* none */ }
    }
    cur = next;
  }
  const hit = cur.find(c => { try { return statSync(c).isFile(); } catch { return false; } });
  return hit ? path.resolve(hit) : null;
}

export async function bakeMap(mapFile, o = {}) {
  const map = JSON.parse(readFileSync(mapFile, 'utf8')), dir = path.dirname(mapFile);
  const srcFile = globOne(map.source) ?? path.resolve(map.source);
  const src = await loadSource(srcFile);
  // (AN2) more files of clips on the same rig (Meshy gives ten clips a file, each file with the same character): their
  // clips play on the first file's skeleton by bone name; a file not there yet is skipped with a warning
  for (const extra of map.moreSources ?? []) {
    const f = globOne(extra);
    if (!f) { console.warn('[bake] not there yet, skipped:', extra); continue; }
    const more = await loadSource(f);
    src.animations.push(...more.animations);
  }
  const S = src.scene; S.updateMatrixWorld(true);
  const sb = {}; S.traverse(x => { if (x.isBone) sb[x.name] = x; });
  const skinned = []; S.traverse(x => { if (x.isSkinnedMesh) skinned.push(x); });
  // (AN2) `"reference": "rest"`: the file's node rest is the reference pose, not the skin's bind pose. Meshy's GLBs put the
  // skin and the hips under an Armature node turned a quarter about X, and pose() then stands the skeleton on its back
  // (the hips at z 0.88): the nodes as saved are the rigged A pose standing up.
  if (skinned.length && map.reference !== 'rest') { skinned[0].skeleton.pose(); S.updateMatrixWorld(true); }
  for (const [t, s] of Object.entries(map.bones)) if (!sb[s]) throw Error(`source has no bone ${s} (for ${t})`);
  const tgt = map.targetGlb ? targetFromGlb(path.resolve(map.targetGlb)) : (() => { const spec = JSON.parse(readFileSync(path.join(dir, map.target), 'utf8')); map.forward ??= spec.forward; map.targetHips ??= spec.hips; return targetFromJoints(spec); })();
  const tb = tgt.bones;
  for (const t of Object.keys(map.bones)) if (!tb[t]) throw Error(`target has no bone ${t}`);

  // facing fix: the source's toes -> the target's front
  const fw = new T.Vector3(...(map.forward ?? [0, 0, -1])).normalize();
  const fwd = new T.Vector3(); for (const [a, b] of map.facing) fwd.add(wp(sb[b]).sub(wp(sb[a]))); fwd.y = 0; fwd.normalize();
  const Rfix = new T.Quaternion().setFromUnitVectors(fwd, fw);
  const up = map.up ? wp(sb[map.up[1]]).sub(wp(sb[map.up[0]])).normalize() : new T.Vector3(0, 1, 0);

  const mapped = tgt.order.filter(n => map.bones[n]);
  const srcRef = {}, tgtRef = {}, restQ = {};
  for (const n of tgt.order) restQ[n] = tb[n].quaternion.clone();
  for (const b of mapped) {
    const s = sb[map.bones[b]];
    srcRef[b] = Rfix.clone().multiply(wq(s));
    if ((map.upright ?? []).includes(b) || !map.dir?.[b]) { tgtRef[b] = wq(tb[b]); continue; }
    const [sc, tc] = map.dir[b];
    const sdir = wp(sb[sc]).sub(wp(s)).applyQuaternion(Rfix).normalize();
    const tdir = tc ? wp(tb[tc]).sub(wp(tb[b])).normalize() : new T.Vector3(...map.tdir[b]).normalize();
    tgtRef[b] = new T.Quaternion().setFromUnitVectors(tdir, sdir).multiply(wq(tb[b]));
  }
  const hipsSrc = map.hips ? sb[map.hips] : null, hipsTgt = map.targetHips ? tb[map.targetHips] : null;
  const pelvisRef = hipsSrc ? wp(hipsSrc).applyQuaternion(Rfix) : null;
  const scale = hipsSrc && hipsTgt ? wp(hipsTgt).y / Math.max(pelvisRef.y, 1e-3) : 1;

  // checks on each baked frame (in the target's space, before any game scale): the lowest ankle over its rest height,
  // and how close a hand comes to the trunk's line (a hand through the body)
  const ankles = ['FootL', 'FootR'].filter(n => tb[n] && map.bones[n]), hands = ['HandL', 'HandR'].filter(n => tb[n] && map.bones[n]);
  const ankle0 = ankles.length ? Math.min(...ankles.map(n => wp(tb[n]).y)) : 0;
  const trunk = ['Hips', 'Chest'].every(n => tb[n]) ? ['Hips', 'Chest'] : null;

  const fps = map.fps ?? 30, mixer = new T.AnimationMixer(S), byName = new Map(src.animations.map(a => [a.name, a]));
  const outputs = [], report = [];
  const only = o.only ? new Set(o.only) : null;
  for (const out of map.outputs) {
    const clips = [];
    for (const [srcName, name] of Object.entries(out.clips)) {
      if (only && !only.has(srcName) && !only.has(name)) continue;
      const clip = byName.get(srcName); if (!clip) { console.warn('no clip', srcName); continue; }
      const act = mixer.clipAction(clip);
      // (AN2) `clampEnd`: the last frame is the clip's own end (a loop's setTime(duration) wraps to frame 0, which made a
      // one-shot such as stand-to-sit end standing again)
      if (map.clampEnd) { act.setLoop(T.LoopOnce, 1); act.clampWhenFinished = true; }
      act.play();
      const n = Math.max(2, Math.round(clip.duration * fps) + 1);
      const tracks = {}; for (const b of mapped) tracks[b] = [];
      const hips = [];
      let lowAnkle = 1e9, nearHand = 1e9;
      for (let i = 0; i < n; i++) {
        mixer.setTime(Math.min(clip.duration, i / fps)); S.updateMatrixWorld(true);
        const world = {};
        for (const b of tgt.order) {
          const parent = tb[b].parent && tb[b].parent.isBone ? tb[b].parent.name : null;
          const pw = parent ? world[parent] : new T.Quaternion();
          if (map.bones[b]) {
            const qt = Rfix.clone().multiply(wq(sb[map.bones[b]])).multiply(srcRef[b].clone().invert()).multiply(tgtRef[b]);
            world[b] = qt;
            const local = pw.clone().invert().multiply(qt);
            tracks[b].push(r4(local.x), r4(local.y), r4(local.z), r4(local.w));
            tb[b].quaternion.set(r4(local.x), r4(local.y), r4(local.z), r4(local.w)).normalize();
          } else world[b] = pw.clone().multiply(restQ[b]);
        }
        if (hipsSrc) {
          const p = wp(hipsSrc).applyQuaternion(Rfix).sub(pelvisRef).multiplyScalar(scale);
          p.y += map.hipsLift ?? 0; // (AN2) a constant lift in the target's units: the clips' feet stood below the rest's
          const rest = hipsTgt.userData.rest ?? (hipsTgt.userData.rest = hipsTgt.position.clone());
          hips.push(r4(rest.x + p.x), r4(rest.y + p.y), r4(rest.z + p.z));
          hipsTgt.position.set(hips.at(-3), hips.at(-2), hips.at(-1));
        }
        tgt.root.updateMatrixWorld(true);
        for (const a of ankles) lowAnkle = Math.min(lowAnkle, wp(tb[a]).y);
        if (trunk) { const A = wp(tb[trunk[0]]), B = wp(tb[trunk[1]]), line = new T.Line3(A, B), c = new T.Vector3(); for (const h of hands) { const p = wp(tb[h]); line.closestPointToPoint(p, true, c); nearHand = Math.min(nearHand, c.distanceTo(p)); } }
      }
      // back to rest for the next clip
      for (const b of tgt.order) tb[b].quaternion.copy(restQ[b]);
      if (hipsTgt?.userData.rest) hipsTgt.position.copy(hipsTgt.userData.rest);
      act.stop(); mixer.uncacheAction(clip);
      // (AN2) the hips' ground place: `inPlace` clips lose their travel (a 1 s running mean of x and z taken off, the sway
      // kept); then every clip of a map with `hipsAnchor: "start"` stands at the rest's x and z on its first frame, or on its
      // last for the output's `anchorEnd` clips (a sit ends where the seat is)
      if (hipsSrc && (out.inPlace ?? []).includes(name)) {
        const w = Math.round(fps / 2), xs = [], zs = [];
        for (let i = 0; i < n; i++) { let sx = 0, sz = 0, k = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { sx += hips[3 * j]; sz += hips[3 * j + 2]; k++; } xs.push(sx / k); zs.push(sz / k); }
        for (let i = 0; i < n; i++) { hips[3 * i] = r4(hips[3 * i] - xs[i] + xs[0]); hips[3 * i + 2] = r4(hips[3 * i + 2] - zs[i] + zs[0]); }
      }
      if (hipsSrc && map.hipsAnchor === 'start') {
        const k = (out.anchorEnd ?? []).includes(name) ? n - 1 : 0, rest = hipsTgt.userData.rest, dx = hips[3 * k] - rest.x, dz = hips[3 * k + 2] - rest.z;
        for (let i = 0; i < n; i++) { hips[3 * i] = r4(hips[3 * i] - dx); hips[3 * i + 2] = r4(hips[3 * i + 2] - dz); }
      }
      const c = { name, source: srcName, duration: r4(clip.duration), fps, frames: n, tracks };
      if (hipsSrc) c.hips = hips;
      clips.push(c);
      report.push({ file: path.basename(out.file), name, source: srcName, secs: +clip.duration.toFixed(2), ankleDrop: ankles.length ? +(ankle0 - lowAnkle).toFixed(3) : null, handToTrunk: trunk ? +nearHand.toFixed(3) : null });
    }
    const data = { meta: { library: map.library, baked: new Date().toISOString(), map: path.basename(mapFile), source: path.basename(srcFile), up: up.toArray().map(r => +r.toFixed(3)), fwd: fwd.toArray().map(r => +r.toFixed(3)), scale: +scale.toFixed(4), ...(map.targetGlb ? { target: path.basename(map.targetGlb), rests: 'file' } : { target: map.target, hipsBone: map.targetHips }) }, clips };
    outputs.push({ file: out.file, data });
  }
  return { outputs, report };
}

// ── as a command ──
const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2), mapFile = args.find(a => !a.startsWith('--'));
  const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
  if (!mapFile) { console.log('usage: node tools/bake-ual.js <bone map json> [--only a,b] [--out dir]'); process.exit(1); }
  const only = opt('only')?.split(','), outDir = opt('out');
  const { outputs, report } = await bakeMap(mapFile, { only });
  for (const r of report) console.log(`${r.file.padEnd(22)} ${r.name.padEnd(17)} ${String(r.secs).padStart(5)} s  ankle drop ${r.ankleDrop ?? '-'}  hand to trunk ${r.handToTrunk ?? '-'}  (${r.source})`);
  for (const { file, data } of outputs) {
    if (!data.clips.length) continue;
    const dst = outDir ? path.join(outDir, path.basename(file)) : file;
    mkdirSync(path.dirname(dst), { recursive: true });
    let before = null; try { before = statSync(dst).size; } catch { /* new */ }
    writeFileSync(dst, JSON.stringify(data));
    console.log(`wrote ${dst}: ${data.clips.length} clips, ${statSync(dst).size} B${before != null ? ` (was ${before} B)` : ''}`);
  }
}
