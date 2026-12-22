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
  // (AN3) a map whose outputs name pieces cut out of many recorded trials (the CMU library) takes its own path below
  if (map.outputs.some(out => out.pieces)) return bakePieces(map, mapFile, o);
  const srcFile = globOne(map.source) ?? path.resolve(map.source);
  const src = await loadSource(srcFile);
  // (AN2) more files of clips on the same rig (Meshy gives ten clips a file, each file with the same character): their
  // clips play on the first file's skeleton by bone name; a file not there yet is skipped with a warning
  // (AN5) `nameByFile`: Mixamo gives one clip a file, each called "mixamo.com": the file's name is the clip's
  const byFile = (f, s) => { if (map.nameByFile && s.animations.length) { const a = s.animations.reduce((x, y) => (y.duration > x.duration ? y : x)); a.name = path.basename(f, path.extname(f)); s.animations = [a]; } };
  byFile(srcFile, src);
  for (const extra of map.moreSources ?? []) {
    const f = globOne(extra);
    if (!f) { console.warn('[bake] not there yet, skipped:', extra); continue; }
    const more = await loadSource(f);
    byFile(f, more);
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
  const ankleSrc = Object.fromEntries(ankles.map(a => [a, wp(sb[map.bones[a]]).y])), ankleRest = Object.fromEntries(ankles.map(a => [a, wp(tb[a]).y]));   // (MV3)
  const trunk = ['Hips', 'Chest'].every(n => tb[n]) ? ['Hips', 'Chest'] : null;

  const fps = map.fps ?? 30, mixer = new T.AnimationMixer(S), byName = new Map(src.animations.map(a => [a.name, a]));
  const outputs = [], report = [];
  const only = o.only ? new Set(o.only) : null;
  // (AN5) `decimals` (4 by default, as before), as the pieces' path has it
  const r4m = map.decimals ? (x => { const d = 10 ** map.decimals; return Math.round(x * d) / d; }) : r4;
  for (const out of map.outputs) {
    const clips = [];
    // (AN5) `cuts`: a part of a clip as a clip of its own ([{ name, clip, from, to, loop?, inPlace? }], seconds in the source;
    // loop: the seam's difference spread over the cut, as the pieces' path does)
    const jobs = [...Object.entries(out.clips ?? {}).map(([srcName, name]) => ({ srcName, name })), ...(out.cuts ?? []).map(c => ({ srcName: c.clip, name: c.name, cut: c }))];
    for (const { srcName, name, cut } of jobs) {
      if (only && !only.has(srcName) && !only.has(name)) continue;
      const clip = byName.get(srcName); if (!clip) { console.warn('no clip', srcName); continue; }
      const act = mixer.clipAction(clip);
      // (AN2) `clampEnd`: the last frame is the clip's own end (a loop's setTime(duration) wraps to frame 0, which made a
      // one-shot such as stand-to-sit end standing again)
      if (map.clampEnd) { act.setLoop(T.LoopOnce, 1); act.clampWhenFinished = true; }
      act.play();
      const c0 = cut ? Math.max(0, cut.from ?? 0) : 0, c1 = cut ? Math.min(clip.duration, cut.to ?? clip.duration) : clip.duration;
      const n = Math.max(2, Math.round((c1 - c0) * fps) + 1);
      const tracks = {}; for (const b of mapped) tracks[b] = [];
      const hips = [];
      let lowAnkle = 1e9, nearHand = 1e9;
      // (MV3) `ground`: a source whose feet float (a generated motion): first how high each source ankle is off its rest, and
      // the lower one's, averaged over `ground` frames each side (the float)
      const high = [];
      if (map.ground && hipsSrc) for (let i = 0; i < n; i++) { mixer.setTime(Math.min(c1, c0 + i / fps)); S.updateMatrixWorld(true); high.push(ankles.map(a => wp(sb[map.bones[a]]).y - ankleSrc[a])); }
      const float = high.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - map.ground); j <= Math.min(n - 1, i + map.ground); j++) { s += Math.min(...high[j]); k++; } return s / k; });
      for (let i = 0; i < n; i++) {
        mixer.setTime(Math.min(c1, c0 + i / fps)); S.updateMatrixWorld(true);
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
          if (map.ground) p.y -= float[i] * scale;
          p.y += map.hipsLift ?? 0; // (AN2) a constant lift in the target's units: the clips' feet stood below the rest's
          const rest = hipsTgt.userData.rest ?? (hipsTgt.userData.rest = hipsTgt.position.clone());
          hips.push(r4(rest.x + p.x), r4(rest.y + p.y), r4(rest.z + p.z));
          hipsTgt.position.set(hips.at(-3), hips.at(-2), hips.at(-1));
        }
        tgt.root.updateMatrixWorld(true);
        // (MV3) then each leg bent in its own plane so its ankle stands as high off the floor as the source's does without the float
        if (map.ground) ankles.forEach((a, k) => {
          const up = tb[a.replace('Foot', 'UpperLeg')], lo = tb[a.replace('Foot', 'LowerLeg')], foot = tb[a], A = wp(up), B = wp(lo), C = wp(foot), fq = wq(foot);
          const want = C.clone().setY(ankleRest[a] + Math.max(0, high[i][k] - float[i]) * scale), l1 = A.distanceTo(B), l2 = B.distanceTo(C), d = Math.min(l1 + l2 - 1e-4, A.distanceTo(want)), dir = want.clone().sub(A).normalize();
          const out = B.clone().sub(A); out.addScaledVector(dir, -out.dot(dir)); if (out.lengthSq() < 1e-8) return; out.normalize();
          const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), B2 = A.clone().addScaledVector(dir, x).addScaledVector(out, Math.sqrt(Math.max(0, l1 * l1 - x * x))), C2 = A.clone().addScaledVector(dir, d);
          const turn = (b, from, to) => { const w = new T.Quaternion().setFromUnitVectors(from.normalize(), to.normalize()).multiply(wq(b)); b.quaternion.copy(wq(b.parent).invert().multiply(w)); b.updateWorldMatrix(false, true); };
          turn(up, B.sub(A), B2.clone().sub(A)); turn(lo, wp(foot).sub(wp(lo)), C2.sub(wp(lo))); foot.quaternion.copy(wq(lo).invert().multiply(fq)); foot.updateWorldMatrix(false, true);
          for (const b of [up, lo, foot]) tracks[b.name].splice(-4, 4, ...b.quaternion.toArray().map(r4));
        });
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
      if (hipsSrc && ((out.inPlace ?? []).includes(name) || cut?.inPlace)) {
        const w = Math.round(fps / 2), xs = [], zs = [];
        for (let i = 0; i < n; i++) { let sx = 0, sz = 0, k = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { sx += hips[3 * j]; sz += hips[3 * j + 2]; k++; } xs.push(sx / k); zs.push(sz / k); }
        for (let i = 0; i < n; i++) { hips[3 * i] = r4(hips[3 * i] - xs[i] + xs[0]); hips[3 * i + 2] = r4(hips[3 * i + 2] - zs[i] + zs[0]); }
      }
      if (hipsSrc && map.hipsAnchor === 'start') {
        const k = (out.anchorEnd ?? []).includes(name) ? n - 1 : 0, rest = hipsTgt.userData.rest, dx = hips[3 * k] - rest.x, dz = hips[3 * k + 2] - rest.z;
        for (let i = 0; i < n; i++) { hips[3 * i] = r4(hips[3 * i] - dx); hips[3 * i + 2] = r4(hips[3 * i + 2] - dz); }
      }
      // (AN5) a looped cut meets itself: the seam's difference (each bone's local turn, and the hips) spread over it
      if (cut?.loop) {
        for (const b of mapped) {
          const v = tracks[b], qa = new T.Quaternion().fromArray(v, 0), qb = new T.Quaternion().fromArray(v, 4 * (n - 1));
          const dq = qa.clone().multiply(qb.clone().invert()), id = new T.Quaternion(), tmp = new T.Quaternion();
          for (let i = 0; i < n; i++) { tmp.slerpQuaternions(id, dq, i / (n - 1)).multiply(new T.Quaternion().fromArray(v, 4 * i)).normalize(); tmp.toArray(v, 4 * i); }
        }
        if (hips.length) for (const k of [0, 1, 2]) { const dd = hips[k] - hips[3 * (n - 1) + k]; for (let i = 0; i < n; i++) hips[3 * i + k] += dd * i / (n - 1); }
      }
      for (const b of mapped) tracks[b] = tracks[b].map(r4m);
      for (let i = 0; i < hips.length; i++) hips[i] = r4m(hips[i]);
      const dur = cut ? (n - 1) / fps : clip.duration;
      const c = { name, source: cut ? `${srcName} ${c0.toFixed(2)}-${c1.toFixed(2)} s` : srcName, duration: r4(dur), fps, frames: n, ...(cut?.loop ? { loop: true } : {}), tracks };
      if (hipsSrc) c.hips = hips;
      clips.push(c);
      report.push({ file: path.basename(out.file), name, source: c.source, secs: +dur.toFixed(2), ankleDrop: ankles.length ? +(ankle0 - lowAnkle).toFixed(3) : null, handToTrunk: trunk ? +nearHand.toFixed(3) : null });
    }
    const data = { meta: { library: map.library, baked: new Date().toISOString(), map: path.basename(mapFile), source: path.basename(srcFile), up: up.toArray().map(r => +r.toFixed(3)), fwd: fwd.toArray().map(r => +r.toFixed(3)), scale: +scale.toFixed(4), ...(map.targetGlb ? { target: path.basename(map.targetGlb), rests: 'file' } : { target: map.target, hipsBone: map.targetHips }) }, clips };
    outputs.push({ file: out.file, data });
  }
  return { outputs, report };
}

// ── (AN3) pieces cut out of recorded trials ──
// A map with `trials` (a folder of BVH files, one performer and one take each) and outputs whose `pieces` are
// [{ name, trial, from, to, loop?, inPlace?, anchorEnd?, smooth?, face?, mirror? }] (seconds in the trial). Each trial is
// its own skeleton and proportions, so the reference, the facing and the hips' scale are found per trial:
// - reference `frame0`: the converter's T-pose frame (the rest itself has the legs splayed out); never baked;
// - scale by the legs: the target's hips-to-ankle height over the trial's (in its T-pose); the hips' height is set from
//   the trial's floor (the median over the take of the lower ankle's height), so a foot flat on the floor lands on the
//   target's ankle height whatever the capture's units and floor;
// - each piece is turned to face the target's front at its start (the hips' heading over its first half second), and
//   stands at the rest's x/z on its first frame (or its last: anchorEnd);
// - inPlace: the travel taken off (a 1 s running mean), sway kept; loop: the seam's difference (pose and hips) spread
//   over the whole piece, so the last frame meets the first without a hitch; smooth: a binomial filter of that many
//   frames each side (30 a second) on every track, hands always at least `handSmooth` (recorded hands jitter).
// - mirror: left and right swapped (a second performer from one take).
const pctl = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; };
const binom = k => { const w = [1]; for (let i = 0; i < 2 * k; i++) { w.push(0); for (let j = w.length - 1; j > 0; j--) w[j] += w[j - 1]; } const s = w.reduce((a, b) => a + b, 0); return w.map(x => x / s); };
/** a filter of `k` frames each side over flat tracks of `dim` values a frame (quaternions kept on one side first) */
function smoothTrack(v, dim, k, wrap) {
  if (k <= 0) return v;
  const n = v.length / dim, w = binom(k), out = new Array(v.length).fill(0);
  if (dim === 4) for (let i = 1; i < n; i++) { let d = 0; for (let c = 0; c < 4; c++) d += v[4 * i + c] * v[4 * (i - 1) + c]; if (d < 0) for (let c = 0; c < 4; c++) v[4 * i + c] = -v[4 * i + c]; }
  for (let i = 0; i < n; i++) {
    for (let j = -k; j <= k; j++) {
      let m = i + j; if (wrap) m = ((m % (n - 1)) + (n - 1)) % (n - 1); else m = Math.min(n - 1, Math.max(0, m));
      for (let c = 0; c < dim; c++) out[dim * i + c] += w[j + k] * v[dim * m + c];
    }
    if (dim === 4) { let l = 0; for (let c = 0; c < 4; c++) l += out[4 * i + c] ** 2; l = Math.sqrt(l) || 1; for (let c = 0; c < 4; c++) out[4 * i + c] /= l; }
  }
  if (wrap) for (let c = 0; c < dim; c++) out[dim * (n - 1) + c] = out[c];
  return out.map(r4);
}

async function bakePieces(map, mapFile, o = {}) {
  const dir = path.dirname(mapFile);
  const spec = JSON.parse(readFileSync(path.resolve(dir, map.target), 'utf8'));
  const tgt = targetFromJoints(spec), tb = tgt.bones, hipsName = spec.hips;
  const fw = new T.Vector3(...(map.forward ?? spec.forward ?? [0, 0, -1])).normalize();
  const fps0 = map.fps ?? 30, restQ = {};
  // (rounding: `decimals`, 4 by default; 3 keeps a quaternion within 0.06 degrees and a hip within half a millimetre)
  const dec = 10 ** (map.decimals ?? 4), rd = x => Math.round(x * dec) / dec; for (const n of tgt.order) restQ[n] = tb[n].quaternion.clone();
  const mapped = tgt.order.filter(n => map.bones[n]);
  const hipsTgt = tb[hipsName], hipsRest = hipsTgt.position.clone();
  const tAnkle = Math.min(wp(tb.FootL).y, wp(tb.FootR).y), tLeg = wp(hipsTgt).y - tAnkle;
  const ankles = ['FootL', 'FootR'], hands = ['HandL', 'HandR'];
  const swap = n => n.replace(/L$/, '\0').replace(/R$/, 'L').replace('\0', 'R');
  const rigs = new Map();
  /** a trial: its source, the reference frame's refs, the facing, scale and floor */
  const rigFor = async trial => {
    if (rigs.has(trial)) return rigs.get(trial);
    const file = path.resolve(map.trials, trial + '.bvh'), src = await loadSource(file);
    const S = src.scene, clip = src.animations[0], sb = {}; S.traverse(x => { if (x.isBone) sb[x.name] = x; });
    for (const [t, s] of Object.entries(map.bones)) if (!sb[s]) throw Error(`${trial}: no bone ${s} (for ${t})`);
    const mixer = new T.AnimationMixer(S), act = mixer.clipAction(clip); act.setLoop(T.LoopOnce, 1); act.clampWhenFinished = true; act.play();
    const at = t => { mixer.setTime(Math.min(clip.duration - 1e-4, Math.max(0, t))); S.updateMatrixWorld(true); };
    at(0);
    const fwd = new T.Vector3(); for (const [a, b] of map.facing) fwd.add(wp(sb[b]).sub(wp(sb[a]))); fwd.y = 0; fwd.normalize();
    const Rfix = new T.Quaternion().setFromUnitVectors(fwd, fw);
    const srcRef = {}, tgtRef = {};
    for (const b of mapped) {
      const s = sb[map.bones[b]];
      srcRef[b] = Rfix.clone().multiply(wq(s));
      if ((map.upright ?? []).includes(b) || !map.dir?.[b]) { tgtRef[b] = wq(tb[b]); continue; }
      const [sc, tc] = map.dir[b];
      const sdir = wp(sb[sc]).sub(wp(s)).applyQuaternion(Rfix).normalize();
      const tdir = tc ? wp(tb[tc]).sub(wp(tb[b])).normalize() : new T.Vector3(...map.tdir[b]).normalize();
      tgtRef[b] = new T.Quaternion().setFromUnitVectors(tdir, sdir).multiply(wq(tb[b]));
    }
    const hS = sb[map.hips], aS = map.ankles.map(n => sb[n]);
    const legS = wp(hS).y - Math.min(...aS.map(a => wp(a).y)), scale = tLeg / legS;
    // the floor: the lower ankle's height, median over the take (frame 0 left out)
    const lows = []; for (let t = 1 / 120 * 2; t < clip.duration; t += 1 / 30) { at(t); lows.push(Math.min(...aS.map(a => wp(a).y))); }
    // (a trial on tiptoe or stepping off a box: `trialFloor: { trial: "low" }` takes the lowest twentieth instead)
    const tf = map.trialFloor?.[trial], floor = tf === 'low' ? pctl(lows, .05) : tf ?? pctl(lows, .5);
    const r = { trial, S, sb, clip, at, Rfix, srcRef, tgtRef, scale, floor, hS, legS, units: +legS.toFixed(3) };
    rigs.set(trial, r); return r;
  };

  const outputs = [], report = [];
  const only = o.only ? new Set(o.only) : null;
  for (const out of map.outputs) {
    const clips = [];
    for (const pc of out.pieces ?? []) {
      if (only && !only.has(pc.name) && !only.has(pc.trial)) continue;
      const R = await rigFor(pc.trial);
      const fps = pc.fps ?? fps0; // (a slow loop may be kept at 15 a second: half the size)
      const from = Math.max(pc.from ?? 0, 2 / 120), to = Math.min(pc.to ?? R.clip.duration, R.clip.duration - 1e-4);
      const n = Math.max(2, Math.round((to - from) * fps) + 1), dur = (n - 1) / fps;
      // raw world turns and hips, in the target's space, before the piece's own facing
      const W = [], H = [];
      for (let i = 0; i < n; i++) {
        R.at(from + i / fps);
        const world = {};
        for (const b of mapped) {
          const s = R.sb[map.bones[pc.mirror ? swap(b) : b]];
          let q = R.Rfix.clone().multiply(wq(s)).multiply(R.srcRef[pc.mirror ? swap(b) : b].clone().invert()).multiply(R.tgtRef[pc.mirror ? swap(b) : b]);
          if (pc.mirror) q = new T.Quaternion(q.x, -q.y, -q.z, q.w); // reflect in the x = 0 plane
          world[b] = q;
        }
        const p = wp(R.hS).applyQuaternion(R.Rfix);
        if (pc.mirror) p.x = -p.x;
        W.push(world); H.push(p);
      }
      // the piece's facing: the hips' heading over its first half second -> the target's front
      let yaw = new T.Quaternion();
      if (pc.face !== 'none') {
        const h = new T.Vector3(); for (let i = 0; i < Math.min(n, Math.round(fps / 2)); i++) h.add(fw.clone().applyQuaternion(W[i].Hips)); h.y = 0; h.normalize();
        yaw = new T.Quaternion().setFromUnitVectors(h, fw);
        if (typeof pc.face === 'number') yaw.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), pc.face));
      }
      const p0 = H[0].clone().setY(0);
      const tracks = {}; for (const b of mapped) tracks[b] = [];
      const hips = [];
      let lowAnkle = 1e9, nearHand = 1e9; const standErr = [];
      for (let i = 0; i < n; i++) {
        const world = {};
        for (const b of tgt.order) {
          const parent = tb[b].parent && tb[b].parent.isBone ? tb[b].parent.name : null;
          const pw = parent ? world[parent] : new T.Quaternion();
          if (map.bones[b]) {
            world[b] = yaw.clone().multiply(W[i][b]);
            const local = pw.clone().invert().multiply(world[b]);
            tracks[b].push(local.x, local.y, local.z, local.w);
          } else world[b] = pw.clone().multiply(restQ[b]);
        }
        const d = H[i].clone().sub(p0); const y = d.y; d.y = 0; d.applyQuaternion(yaw).multiplyScalar(R.scale);
        hips.push(hipsRest.x + d.x, tAnkle + (y - R.floor) * R.scale + (map.hipsLift ?? 0), hipsRest.z + d.z);
      }
      if (pc.inPlace) {
        const w = Math.round(fps / 2), xs = [], zs = [];
        for (let i = 0; i < n; i++) { let sx = 0, sz = 0, k = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { sx += hips[3 * j]; sz += hips[3 * j + 2]; k++; } xs.push(sx / k); zs.push(sz / k); }
        for (let i = 0; i < n; i++) { hips[3 * i] -= xs[i] - xs[0]; hips[3 * i + 2] -= zs[i] - zs[0]; }
      }
      // loop: the seam's difference spread over the piece (each bone's local turn, and the hips; a travelling loop keeps
      // its travel and only meets in height)
      if (pc.loop) {
        for (const b of mapped) {
          const v = tracks[b], qa = new T.Quaternion().fromArray(v, 0), qb = new T.Quaternion().fromArray(v, 4 * (n - 1));
          const dq = qa.clone().multiply(qb.clone().invert()), id = new T.Quaternion(), tmp = new T.Quaternion();
          for (let i = 0; i < n; i++) { tmp.slerpQuaternions(id, dq, i / (n - 1)).multiply(new T.Quaternion().fromArray(v, 4 * i)).normalize(); tmp.toArray(v, 4 * i); }
        }
        for (const c of pc.travel ? [1] : [0, 1, 2]) { const dd = hips[c] - hips[3 * (n - 1) + c]; for (let i = 0; i < n; i++) hips[3 * i + c] += dd * i / (n - 1); }
      }
      // smoothing (hands at least handSmooth)
      for (const b of mapped) { const k = Math.max(pc.smooth ?? map.smooth ?? 0, hands.includes(b) ? map.handSmooth ?? 0 : 0); tracks[b] = smoothTrack(tracks[b], 4, k, !!pc.loop); }
      const hs = smoothTrack(hips, 3, pc.smooth ?? map.smooth ?? 0, !!pc.loop);
      // anchored at the rest's x/z on the first frame (or the last)
      const k0 = pc.anchorEnd ? n - 1 : 0, dx = hs[3 * k0] - hipsRest.x, dz = hs[3 * k0 + 2] - hipsRest.z;
      for (let i = 0; i < n; i++) { hs[3 * i] = rd(hs[3 * i] - dx); hs[3 * i + 1] = rd(hs[3 * i + 1]); hs[3 * i + 2] = rd(hs[3 * i + 2] - dz); }
      for (const b of mapped) tracks[b] = tracks[b].map(rd);
      // checks on the baked frames: the lowest ankle, the standing foot's height (median of the lower ankle), hands to trunk
      for (let i = 0; i < n; i++) {
        for (const b of mapped) tb[b].quaternion.fromArray(tracks[b], 4 * i);
        hipsTgt.position.set(hs[3 * i], hs[3 * i + 1], hs[3 * i + 2]); tgt.root.updateMatrixWorld(true);
        const lo = Math.min(...ankles.map(a => wp(tb[a]).y)); lowAnkle = Math.min(lowAnkle, lo); standErr.push(lo - tAnkle);
        const A = wp(tb.Hips), B = wp(tb.Chest), line = new T.Line3(A, B), c = new T.Vector3();
        for (const h of hands) { const p = wp(tb[h]); line.closestPointToPoint(p, true, c); nearHand = Math.min(nearHand, c.distanceTo(p)); }
      }
      for (const b of tgt.order) tb[b].quaternion.copy(restQ[b]); hipsTgt.position.copy(hipsRest); tgt.root.updateMatrixWorld(true);
      const travel = Math.hypot(hs[3 * (n - 1)] - hs[0], hs[3 * (n - 1) + 2] - hs[2]);
      clips.push({ name: pc.name, source: `${pc.trial} ${from.toFixed(2)}-${to.toFixed(2)} s`, duration: r4(dur), fps, frames: n, ...(pc.loop ? { loop: true } : {}), tracks, hips: hs });
      report.push({ file: path.basename(out.file), name: pc.name, source: `${pc.trial} ${from.toFixed(1)}-${to.toFixed(1)}`, secs: +dur.toFixed(2), ankleDrop: +(tAnkle - lowAnkle).toFixed(3), footMedian: +pctl(standErr, .5).toFixed(3), handToTrunk: +nearHand.toFixed(3), travel: +travel.toFixed(2), scale: +R.scale.toFixed(4), floor: +R.floor.toFixed(2) });
    }
    const data = { meta: { library: map.library, baked: new Date().toISOString(), map: path.basename(mapFile), source: 'CMU BVH trials (see each clip)', target: map.target, hipsBone: hipsName }, clips };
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
  for (const r of report) console.log(`${r.file.padEnd(22)} ${r.name.padEnd(17)} ${String(r.secs).padStart(5)} s  ankle drop ${r.ankleDrop ?? '-'}  hand to trunk ${r.handToTrunk ?? '-'}${r.footMedian != null ? `  foot ${r.footMedian}  travel ${r.travel}  scale ${r.scale} floor ${r.floor}` : ''}  (${r.source})`);
  for (const { file, data } of outputs) {
    if (!data.clips.length) continue;
    const dst = outDir ? path.join(outDir, path.basename(file)) : file;
    mkdirSync(path.dirname(dst), { recursive: true });
    let before = null; try { before = statSync(dst).size; } catch { /* new */ }
    writeFileSync(dst, JSON.stringify(data));
    console.log(`wrote ${dst}: ${data.clips.length} clips, ${statSync(dst).size} B${before != null ? ` (was ${before} B)` : ''}`);
  }
}
