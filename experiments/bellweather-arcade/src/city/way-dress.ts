import * as T from 'three';
import { paintBeds, paintAtlas, cardGeometry, ATLAS } from './court-paint';
import { OA_GATE_PLACE, OA_ARCADE, OA_DOOR_LOOK, OA_BED_PAINT, OA_AIR_LIGHT, OA_LIGHT_PATH } from '../worlds/first-words-city';
import { drawGlyphRow, drawGlyph } from '../kit/glyphs';
import { clearSight } from '../canopy';   // (task CM1)

// (OA1 eighth pass) the way north dressed past the court: the Gate isle made a place (buildGateIsle), the dark way as a real arcade
// round the play's dark box (buildArcade), and the play's two doors restyled (restyleDoor). Built and ticked from court-place.ts.
// Nothing here moves, sizes or collides: the play's marks, colliders and motions stay the play's.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cardMat = () => new T.MeshLambertMaterial({ map: paintAtlas(), alphaTest: .42, side: T.DoubleSide });

/** merge simple geometries (position + normal [+ uv]) into one non-indexed geometry */
function merge(gs: T.BufferGeometry[]) {
  const out = gs.map(g => (g.index ? g.toNonIndexed() : g)); let n = 0; for (const g of out) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), nr = new Float32Array(n * 3); let k = 0;
  for (const g of out) { if (!g.attributes.normal) g.computeVertexNormals(); p.set(g.attributes.position.array as Float32Array, k * 3); nr.set(g.attributes.normal.array as Float32Array, k * 3); k += g.attributes.position.count; }
  const all = new T.BufferGeometry(); all.setAttribute('position', new T.BufferAttribute(p, 3)); all.setAttribute('normal', new T.BufferAttribute(nr, 3)); return all;
}

/** folded-stone planters (the court's beds): an octagon extruded, soil inside */
function planters(beds: { x: [number, number]; z: [number, number]; h: number }[], y: number, stoneC: string, soilC: string, parent: T.Object3D) {
  const stoneG: T.BufferGeometry[] = [], soilG: T.BufferGeometry[] = [];
  for (const b of beds) {
    const w = b.x[1] - b.x[0], d = b.z[1] - b.z[0], cx = (b.x[0] + b.x[1]) / 2, cz = (b.z[0] + b.z[1]) / 2, ch = Math.min(.45, Math.min(w, d) * .2), sh = new T.Shape();
    sh.moveTo(-w / 2 + ch, -d / 2); sh.lineTo(w / 2 - ch, -d / 2); sh.lineTo(w / 2, -d / 2 + ch); sh.lineTo(w / 2, d / 2 - ch); sh.lineTo(w / 2 - ch, d / 2); sh.lineTo(-w / 2 + ch, d / 2); sh.lineTo(-w / 2, d / 2 - ch); sh.lineTo(-w / 2, -d / 2 + ch);
    const g = new T.ExtrudeGeometry(sh, { depth: b.h, bevelEnabled: true, bevelThickness: .06, bevelSize: .08, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(cx, y, cz); stoneG.push(g);
    const sg = new T.PlaneGeometry(Math.max(.2, w - .3), Math.max(.2, d - .3)); sg.rotateX(-Math.PI / 2); sg.translate(cx, y + b.h + .065, cz); soilG.push(sg);
  }
  const stone = new T.MeshStandardMaterial({ color: stoneC, roughness: .85, flatShading: true }); stone.name = 'oa-gate-bed-stone';
  const sm = new T.Mesh(merge(stoneG), stone); sm.name = 'oa-gate-beds'; sm.castShadow = sm.receiveShadow = true; parent.add(sm);
  const so = new T.Mesh(merge(soilG), new T.MeshStandardMaterial({ color: soilC, roughness: 1 })); so.name = 'oa-gate-soil'; so.receiveShadow = true; parent.add(so);
}

/** (task LN1, AV4-P02: a blue-black upright rectangle before the wall of water) the old promenade's long banners on the lake side: their poles went
 *  with the old court, the cloths hung in the air over the water */
export function hideLooseBanners(scene: T.Object3D) {
  let n = 0; const p = new T.Vector3(); scene.traverse(o => { if (o.name === 'BannerCloth' && o.visible && o.getWorldPosition(p).x > 7) { o.visible = false; n++; } }); return n;
}
/** (task LN1, AV4-P02: "a small red wedge in the lower left") the old court's floor has a red brush path in its shader (facade.ts,
 *  dressStone). Its middle was relaid as the light path and one of its five stone tints hidden, so what was left of it showed as
 *  loose red wedges between slabs. The stroke is not drawn over the court any more; its slabs stay as they are. */
const RED_STROKE = 'mix(slate,vermilion,red*.92)';
export function hideRedPath(scene: T.Object3D) {
  const done = new Set<T.Material>(); let n = 0;
  scene.traverse(o => { const mm = (o as T.Mesh).material; for (const m of (Array.isArray(mm) ? mm : mm ? [mm] : []) as T.Material[]) {
    if (done.has(m)) continue; done.add(m); const k0 = m.customProgramCacheKey(); if (!k0.includes('-festival-stone') || k0.includes('|no-red')) continue; n++;
    const before = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (sh, r) => { before(sh, r); sh.fragmentShader = sh.fragmentShader.replace(RED_STROKE, 'slate'); };
    m.customProgramCacheKey = () => key() + '|no-red'; m.needsUpdate = true; } });
  return n;
}

/** (ninth pass) beds grounded: a soft contact shade on the paving round each planter (one draw) */
let shadeTex: T.CanvasTexture | null = null;
export function bedShadows(beds: { x: [number, number]; z: [number, number] }[], y: number, parent: T.Object3D, name: string) {
  if (!shadeTex) { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
    g.filter = 'blur(10px)'; g.fillStyle = 'rgba(40,20,40,1)'; g.fillRect(N * .2, N * .2, N * .6, N * .6); shadeTex = new T.CanvasTexture(c); }
  const m = new T.MeshBasicMaterial({ map: shadeTex, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, beds.length); im.name = name; im.castShadow = false; im.receiveShadow = false;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  beds.forEach((b, i) => { const w = b.x[1] - b.x[0], d = b.z[1] - b.z[0]; im.setMatrixAt(i, m4.compose(p.set((b.x[0] + b.x[1]) / 2, y + .015, (b.z[0] + b.z[1]) / 2), q, s.set((w + .5) / .6, 1, (d + .5) / .6))); });
  parent.add(im); return im;
}

let bannerTex: T.CanvasTexture[] | null = null;
function bannerTextures() {
  if (bannerTex) return bannerTex;
  const G = OA_GATE_PLACE;
  bannerTex = G.bannerColors.map(colour => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 192; const g = c.getContext('2d')!;
    g.fillStyle = colour; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(64, 192); g.lineTo(32, 160); g.lineTo(0, 192); g.closePath(); g.fill();
    g.strokeStyle = G.bannerMotif; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(6, 8, 52, 0); g.beginPath(); g.moveTo(6, 8); g.lineTo(6, 168); g.moveTo(58, 8); g.lineTo(58, 168); g.stroke();
    // the bell, as on the court's banners
    g.globalAlpha = .9; g.fillStyle = G.bannerMotif; g.beginPath(); g.moveTo(32, 46); g.quadraticCurveTo(20, 50, 20, 82); g.lineTo(14, 96); g.lineTo(50, 96); g.lineTo(44, 82); g.quadraticCurveTo(44, 50, 32, 46); g.fill();
    g.beginPath(); g.arc(32, 104, 5, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(32, 122 + i * 12, 2.5, 0, Math.PI * 2); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  });
  return bannerTex;
}

/** (ninth pass) lights held in the air (OA_AIR_LIGHT), the town's own: a bright core in a slowly turning halo of glyphs, a slow
 *  bob, a faint ring of light on the ground under each. `spots`: ground points; three instanced draws for all of them. */
let glyphHaloTex: T.CanvasTexture | null = null, groundRingTex: T.CanvasTexture | null = null;
export function airLights(spots: [number, number, number][], parent: T.Object3D, name: string) {
  const A = OA_AIR_LIGHT, n = spots.length, grp = new T.Group(); grp.name = name; parent.add(grp);
  if (!glyphHaloTex) { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
    g.translate(N / 2, N / 2); g.strokeStyle = g.fillStyle = '#ffffff'; g.globalAlpha = .9;
    g.lineWidth = 2; g.beginPath(); g.arc(0, 0, N * .46, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, N * .33, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * Math.PI * 2); drawGlyph(g, 0, -N * .395, N * .085, 31 + i * 7); g.restore(); }
    glyphHaloTex = new T.CanvasTexture(c); glyphHaloTex.colorSpace = T.SRGBColorSpace; }
  if (!groundRingTex) { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.55, 'rgba(255,255,255,.18)'); gr.addColorStop(.78, 'rgba(255,255,255,.42)'); gr.addColorStop(.84, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, N, N); g.translate(N / 2, N / 2); g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.5)'; drawGlyphRow(g, -N * .3, N * .3, N * .4, N * .05, 9);
    groundRingTex = new T.CanvasTexture(c); groundRingTex.colorSpace = T.SRGBColorSpace; }
  const glow = new T.Color(A.color);
  const core = new T.InstancedMesh(new T.SphereGeometry(A.core, 14, 10), new T.MeshBasicMaterial({ color: glow.clone().multiplyScalar(A.coreBright), toneMapped: false }), n); core.name = name + '-core';
  const haloM = new T.MeshBasicMaterial({ map: glyphHaloTex, color: glow.clone().multiplyScalar(A.haloBright), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
  const halo = new T.InstancedMesh(new T.PlaneGeometry(A.halo * 2, A.halo * 2), haloM, n); halo.name = name + '-halo';
  const ringM = new T.MeshBasicMaterial({ map: groundRingTex, color: glow.clone().multiplyScalar(A.groundBright), transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const ring = new T.InstancedMesh(new T.PlaneGeometry(A.ground * 2, A.ground * 2).rotateX(-Math.PI / 2), ringM, n); ring.name = name + '-ground';
  for (const im of [core, halo, ring]) { im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; grp.add(im); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), one = new T.Vector3(1, 1, 1), sc = new T.Vector3();
  spots.forEach(([x, y, z], i) => { ring.setMatrixAt(i, m4.compose(p.set(x, y + .035, z), q.identity(), one)); });
  ring.instanceMatrix.needsUpdate = true;
  const tick = (t: number) => {
    spots.forEach(([x, y, z], i) => { const ph = i * 1.7 + x * .3, h = y + A.height + Math.sin(t * A.bob[0] + ph) * A.bob[1];
      core.setMatrixAt(i, m4.compose(p.set(x, h, z), q.identity(), sc.setScalar(1 + Math.sin(t * 2.1 + ph) * .06)));
      e.set(A.tilt + Math.sin(t * .4 + ph) * .12, 0, 0); q.setFromEuler(e); q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), t * A.spin + ph));
      halo.setMatrixAt(i, m4.compose(p.set(x, h, z), q, one)); });
    core.instanceMatrix.needsUpdate = true; halo.instanceMatrix.needsUpdate = true;
    ringM.opacity = .85 + Math.sin(t * .9) * .15; };
  tick(0);
  return { group: grp, tick };
}

/** (ninth pass) a path of the world's own making (OA_LIGHT_PATH): a band of light inlaid in the paving, two fine lines and a row of
 *  glyph inlays, brightening toward where it leads (+v, the plane's far end along -z) and a slow pulse running that way */
let inlayTex: T.CanvasTexture | null = null;
function inlayTexture() {
  if (!inlayTex) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!;
    g.strokeStyle = g.fillStyle = '#ffffff'; g.globalAlpha = 1; g.fillRect(6, 0, 4, 256); g.fillRect(118, 0, 4, 256);
    g.globalAlpha = .75; for (let i = 0; i < 4; i++) { drawGlyph(g, 64, 32 + i * 64, 34, 400 + i * 13); }
    g.globalAlpha = .35; g.fillRect(20, 0, 1.5, 256); g.fillRect(106.5, 0, 1.5, 256);
    inlayTex = new T.CanvasTexture(c); inlayTex.wrapT = T.RepeatWrapping; inlayTex.colorSpace = T.SRGBColorSpace; }
  return inlayTex;
}
export function lightPath(len: number, w: number) {
  const L = OA_LIGHT_PATH; inlayTexture();
  const uni = { uT: { value: 0 }, uMap: { value: inlayTex }, uRep: { value: len / (w * 2) }, uCol: { value: new T.Color(L.color) }, uLo: { value: L.lo }, uHi: { value: L.hi } };
  const mat = new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT, uRep, uLo, uHi; uniform sampler2D uMap; uniform vec3 uCol; varying vec2 vUv;
      void main(){ float a = texture2D(uMap, vec2(vUv.x, vUv.y * uRep)).a;
        float lead = mix(uLo, uHi, smoothstep(0., 1., vUv.y));
        float pulse = exp(-pow((fract(vUv.y * 1.5 - uT * .12) - .5) * 7., 2.));
        float edge = smoothstep(0., .04, vUv.y) * smoothstep(1., .96, vUv.y);
        gl_FragColor = vec4(uCol * a * (lead + pulse * .5) * edge, 1.); }` });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, len).rotateX(-Math.PI / 2), mat);
  return { mesh, tick: (t: number) => { uni.uT.value = t; } };
}

/** the Gate isle in the court's language (OA_GATE_PLACE): the path, the runner, the beds, the lamps and the banners */
export function buildGateIsle(parent: T.Object3D) {
  let pathTick: (t: number) => void = () => {};
  const G = OA_GATE_PLACE, r = rand(808), grp = new T.Group(); grp.name = 'oa-gate'; grp.position.set(G.centre[0], 0, G.centre[1]); parent.add(grp);
  // the path: rows of cream setts, staggered, each a little different in tone and height
  { const P = G.path, n: T.Matrix4[] = [], cols: T.Color[] = [], q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
    for (let z = P.from, row = 0; z > P.to; z -= P.sett[1] + P.gap, row++) {
      const off = (row % 2) * P.sett[0] / 2, hw = (z < P.fore.from ? P.fore.w : P.w) / 2;   // the path widens to a forecourt before the arch
      for (let x = -hw - off; x < hw; x += P.sett[0] + P.gap) {
        const x0 = Math.max(-hw, x), x1 = Math.min(hw, x + P.sett[0]); if (x1 - x0 < .12) continue;
        e.set(0, (r() - .5) * .05, 0); q.setFromEuler(e);
        n.push(new T.Matrix4().compose(p.set((x0 + x1) / 2, G.y + .02 + r() * .008, z - P.sett[1] / 2), q, s.set(x1 - x0, .06, P.sett[1])));
        cols.push(new T.Color(P.colors[Math.floor(r() * P.colors.length)]).multiplyScalar(.94 + r() * .08)); } }
    const geo = new T.BoxGeometry(1, 1, 1); const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .9 }); mat.name = 'oa-gate-setts';
    const im = new T.InstancedMesh(geo, mat, n.length); im.name = 'oa-gate-path'; im.receiveShadow = true; n.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cols[i]); }); grp.add(im);
    // (ninth pass) the isle's floor: rings of setts about the forecourt, off the path, the beds and the pool
    { const Z = G.plaza, inBed = (x: number, z: number) => G.beds.some(b => x > b.x[0] - .15 && x < b.x[1] + .15 && z > b.z[0] - .15 && z < b.z[1] + .15)
        || G.rounds.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + .1) || Z.keep.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)
        || (Math.abs(x) < (z < P.fore.from ? P.fore.w : P.w) / 2 + .2 && z < P.from + .2 && z > P.to - .1);
      const ms: T.Matrix4[] = [], cs: T.Color[] = [];
      for (let rr = Z.ring; rr < Z.r; rr += Z.ring + .04) { const n = Math.max(6, Math.round(2 * Math.PI * rr / Z.sett)), a0 = r() * 6.28;
        for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, x = Z.at[0] + Math.cos(a) * rr, z = Z.at[1] + Math.sin(a) * rr;
          if (Math.hypot(x, z) > Z.r || inBed(x, z)) continue;
          q.setFromAxisAngle(new T.Vector3(0, 1, 0), -a); ms.push(new T.Matrix4().compose(p.set(x, G.y + .012 + r() * .006, z), q, s.set(Z.ring, .05, 2 * Math.PI * rr / n - .05)));
          cs.push(new T.Color(Z.colors[Math.floor(r() * Z.colors.length)]).multiplyScalar(.93 + r() * .09)); } }
      const pm = new T.InstancedMesh(geo, mat, ms.length); pm.name = 'oa-gate-plaza'; pm.receiveShadow = true; ms.forEach((m, i) => { pm.setMatrixAt(i, m); pm.setColorAt(i, cs[i]); }); grp.add(pm); }
    // a cream kerb either side
    for (const sx of [-1, 1]) { const k = new T.Mesh(new T.BoxGeometry(.16, .1, P.from - P.fore.from + .1), new T.MeshStandardMaterial({ color: G.bedStone, roughness: .85 }));
      k.position.set(sx * (P.w / 2 + .08), G.y + .04, (P.from + P.fore.from) / 2); k.receiveShadow = true; k.name = 'oa-gate-kerb'; grp.add(k); }
    // (ninth pass) a band of inlaid light in place of the runner: it brightens toward the arch, a slow pulse runs along it
    const lp = lightPath(P.from - P.to - .3, OA_LIGHT_PATH.w); lp.mesh.position.set(0, G.y + .062, (P.from + P.to) / 2 - .1); lp.mesh.name = 'oa-gate-lightpath'; grp.add(lp.mesh); pathTick = lp.tick; }
  // the beds and their flowers
  planters(G.beds, G.y, G.bedStone, G.bedSoil, grp); bedShadows(G.beds, G.y, grp, 'oa-gate-bedshade');
  const flowers = paintBeds(G.beds.map(b => ({ ...b, h: b.h + G.y - .13 })), G.rounds, grp);
  // (ninth pass) lights held in the air in place of lamp posts (airLights)
  const lights = airLights(G.lamps.map(([x, z]) => [x, G.y, z] as [number, number, number]), grp, 'oa-gate-air');
  const postM = new T.MeshStandardMaterial({ color: G.lampPost, roughness: .6, metalness: .1 }), capM = new T.MeshStandardMaterial({ color: '#d4a04a', roughness: .4, metalness: .5 });
  // the banners at the arch: a pole and crossbar with a hanging banner
  const tx = bannerTextures();
  G.banners.forEach(([x, z], i) => { const B = new T.Group(); B.name = 'oa-gate-banner'; B.position.set(x, G.y, z);
    const pole = new T.Mesh(new T.CylinderGeometry(.04, .06, G.bannerH, 8), postM); pole.position.y = G.bannerH / 2; B.add(pole);
    const bar = new T.Mesh(new T.CylinderGeometry(.025, .025, .8, 6), capM); bar.rotation.z = Math.PI / 2; bar.position.set(0, G.bannerH - .12, 0); B.add(bar);
    const knob = new T.Mesh(new T.SphereGeometry(.07, 8, 6), capM); knob.position.y = G.bannerH + .04; B.add(knob);
    const flag = new T.Mesh(new T.PlaneGeometry(.62, 1.86), new T.MeshStandardMaterial({ map: tx[i % tx.length], alphaTest: .5, side: T.DoubleSide, roughness: .9 }));
    flag.position.set(0, G.bannerH - .12 - .95, 0); B.add(flag); B.userData.flag = flag; grp.add(B); });
  // the lamps' and banners' fixed parts merged by material (three draws in place of thirty); the flags stay their own, they sway
  { grp.updateMatrixWorld(true); const inv = new T.Matrix4().copy(grp.matrixWorld).invert(), byMat = new Map<T.Material, T.BufferGeometry[]>(), drop: T.Mesh[] = [];
    for (const g of grp.children) if (g.name === 'oa-gate-banner') g.traverse(o => { const me = o as T.Mesh;
      if (!me.isMesh || me === g.userData.flag) return; const geo = me.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, me.matrixWorld));
      const mm = me.material as T.Material; if (!byMat.has(mm)) byMat.set(mm, []); byMat.get(mm)!.push(geo); drop.push(me); });
    for (const me of drop) me.removeFromParent();
    for (const [mm, gs] of byMat) { const m = new T.Mesh(merge(gs), mm); m.name = 'oa-gate-posts'; m.castShadow = true; grp.add(m); } }
  const near = (cam: T.Vector3) => Math.hypot(cam.x - G.centre[0], cam.z - G.centre[1]) < G.near;
  return { group: grp, flowers,
    tick(t: number, cam: T.Vector3) { const v = near(cam); if (grp.visible !== v) grp.visible = v; if (!v) return; lights.tick(t); pathTick(t);
      for (const b of grp.children) if (b.userData.flag) (b.userData.flag as T.Mesh).rotation.y = Math.sin(t * 1.3 + b.position.x) * .12; } };
}

/** the dark way's arcade (OA_ARCADE) round the play's dark box `block` (x0, x1, z0, z1): side walls with arches, an arch on each
 *  end, a roof with a leaf canopy and hanging vines. Its inside is in deep shade while `dark` is 1 (the play's 1 - uClear). */
export function buildArcade(parent: T.Object3D, block: [number, number, number, number]) {
  const A = OA_ARCADE, [bx0, bx1, bz0, bz1] = block, r = rand(4242);
  const xi0 = bx0 - A.pad, xi1 = bx1 + A.pad, xo0 = xi0 - A.thick, xo1 = xi1 + A.thick;     // inner and outer faces across
  const zs = bz0 - A.pad - A.ext[0], ze = bz1 + A.pad + A.ext[1];                         // the arcade's length along the way
  const grp = new T.Group(); grp.name = 'oa-arcade'; parent.add(grp);
  const uni = { uDark: { value: 1 } };
  const stone = new T.MeshLambertMaterial({ color: A.stone, side: T.DoubleSide, emissive: new T.Color(A.glow), emissiveIntensity: .3 }); stone.name = 'oa-arcade-stone';
  stone.onBeforeCompile = sh => {
    sh.uniforms.uDark = uni.uDark;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaW;').replace('#include <project_vertex>', '#include <project_vertex>\nvOaW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOaW; uniform float uDark;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { float d = length(vOaW - cameraPosition); float k = smoothstep(${A.near[0].toFixed(2)}, ${A.near[1].toFixed(2)}, d);
          vec2 bq = mod(floor(gl_FragCoord.xy), 4.); float bay = (mod(bq.x + bq.y * 2., 4.) * 4. + bq.y) / 16.; if (k < 1. && bay > k) discard; }`)
      .replace('#include <opaque_fragment>', `{ float inX = step(${(xo0 + A.thick * .5).toFixed(2)}, vOaW.x) * step(vOaW.x, ${(xo1 - A.thick * .5).toFixed(2)});
          float inZ = step(${(zs + A.thick * .5).toFixed(2)}, vOaW.z) * step(vOaW.z, ${(ze - A.thick * .5).toFixed(2)});
          float under = step(vOaW.y, ${(A.y + A.H + .01).toFixed(2)});
          float shade = mix(${A.lit.toFixed(2)}, ${A.inside.toFixed(2)}, uDark) ;
          outgoingLight *= mix(1., shade, inX * inZ * under);
          // (ninth pass) dressed stone: courses and staggered joints, a darker plinth, a warm rose toward the top
          { float yy = vOaW.y - ${A.y.toFixed(2)}, along = vOaW.x + vOaW.z, row = floor(yy / ${A.course.toFixed(2)});
            float cl = smoothstep(.035, .0, abs(fract(yy / ${A.course.toFixed(2)}) - .5) - .46);
            float jt = smoothstep(.03, .0, abs(fract(along / ${A.block.toFixed(2)} + row * .5) - .5) - .47) * step(yy, ${(A.H - .02).toFixed(2)});
            float n = fract(sin(dot(vec2(row, floor(along / ${A.block.toFixed(2)} + row * .5)), vec2(12.9898, 78.233))) * 43758.5453);
            outgoingLight *= (.9 + n * .16) * (1. - .38 * max(cl, jt)) * mix(.78, 1., smoothstep(.0, .5, yy));
            outgoingLight *= mix(vec3(1.), vec3(${A.rose.join(', ')}), smoothstep(1.2, ${A.H.toFixed(1)}, yy)); }
          outgoingLight *= mix(vec3(${A.shadeWarm.join(', ')}), vec3(1.), smoothstep(.25, .7, dot(outgoingLight, vec3(.333)))) * (.9 + .1 * smoothstep(${A.y.toFixed(2)}, ${(A.y + 1.).toFixed(2)}, vOaW.y)); }
        #include <opaque_fragment>`);
  };
  stone.customProgramCacheKey = () => 'oa-arcade-stone';
  clearSight(stone, 'dither');   // (task CM1) its piers thin out on the line to him, as posts do, so the lens passes them (kit/camera-class.ts `thin`); it was thrown 3.5 m in to his head in one frame
  const geos: T.BufferGeometry[] = [];
  // a side wall: piers and round arches along z, extruded across x
  const sideWall = (x: number) => {
    const L = ze - zs, nb = A.bays, pw = A.pier, ow = (L - pw * (nb + 1)) / nb, sh = new T.Shape();
    sh.moveTo(0, 0);
    for (let i = 0; i < nb; i++) { const a = pw + i * (pw + ow); sh.lineTo(a, 0); sh.lineTo(a, A.spring); sh.absarc(a + ow / 2, A.spring, ow / 2, Math.PI, 0, true); sh.lineTo(a + ow, 0); }
    sh.lineTo(L, 0); sh.lineTo(L, A.H); sh.lineTo(0, A.H); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: A.thick, bevelEnabled: false, curveSegments: 10 });
    g.rotateY(-Math.PI / 2); g.translate(x, A.y, zs);   // shape x -> world z (from zs), extrude -> world -x (from x)
    geos.push(g);
  };
  sideWall(xi0); sideWall(xo1);
  // an end wall: one wide low arch across x, extruded along z
  const endWall = (z: number) => {
    const L = xo1 - xo0, pw = A.thick + A.pad + .18, ow = L - 2 * pw, sh = new T.Shape();   // the end piers reach past the dark box's edges
    sh.moveTo(0, 0); sh.lineTo(pw, 0); sh.lineTo(pw, A.endSpring); sh.absellipse(L / 2, A.endSpring, ow / 2, A.endRise, Math.PI, 0, true, 0);
    sh.lineTo(L - pw, 0); sh.lineTo(L, 0); sh.lineTo(L, A.H); sh.lineTo(0, A.H); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: A.thick, bevelEnabled: false, curveSegments: 16 }); g.translate(xo0, A.y, z); geos.push(g);
  };
  endWall(zs); endWall(ze - A.thick);
  // the roof: a slab, a cornice round it
  { const g = new T.BoxGeometry(xo1 - xo0 + .3, .22, ze - zs + .3); g.translate((xo0 + xo1) / 2, A.y + A.H + .11, (zs + ze) / 2); geos.push(g);
    const c = new T.BoxGeometry(xo1 - xo0 + .5, .12, ze - zs + .5); c.translate((xo0 + xo1) / 2, A.y + A.H - .04, (zs + ze) / 2); geos.push(c); }
  const walls = new T.Mesh(merge(geos), stone); walls.name = 'oa-arcade-walls'; walls.castShadow = true; walls.receiveShadow = true; walls.userData.noCameraBlock = true; grp.add(walls);
  // the shade on the floor within: darker while the way is dark, a soft shade after
  const floorM = new T.MeshBasicMaterial({ color: '#1a0f22', transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const floor = new T.Mesh(new T.PlaneGeometry(xi1 - xi0, ze - zs - A.thick * 2).rotateX(-Math.PI / 2), floorM); floor.position.set((xi0 + xi1) / 2, A.y + .03, (zs + ze) / 2); floor.name = 'oa-arcade-shade'; grp.add(floor);
  // the far end's warm light, low inside the north arch
  // (task SM1, CM1-D4) it ends in nothing, not in an edge: the flat panel's ends lay over the dark piers as pale boxes
  const warmG = new T.PlaneGeometry(xi1 - xi0 - .6, 1.6, 16, 8), wuv = warmG.attributes.uv, wc = new Float32Array(wuv.count * 3);
  for (let i = 0; i < wuv.count; i++) { const u = Math.abs(wuv.getX(i) * 2 - 1), v = wuv.getY(i); wc.fill(1.35 * (1 - T.MathUtils.smoothstep(u, .25, 1)) * (1 - T.MathUtils.smoothstep(v, .1, 1)), i * 3, i * 3 + 3); }
  warmG.setAttribute('color', new T.BufferAttribute(wc, 3));
  const warm = new T.Mesh(warmG, new T.MeshBasicMaterial({ color: A.warm, vertexColors: true, transparent: true, opacity: .0, depthWrite: false, blending: T.AdditiveBlending }));
  warm.position.set((xi0 + xi1) / 2, A.y + .9, zs + A.thick + .05); warm.name = 'oa-arcade-warm'; grp.add(warm);
  // the leaf canopy on the roof, and vines hanging from its edges
  const lc = OA_BED_PAINT.fernColors.map(x => new T.Color(x)), fc = OA_BED_PAINT.blossomColors.map(x => new T.Color(x));
  const leafMs: T.Matrix4[] = [], leafCs: T.Color[] = [], blMs: T.Matrix4[] = [], blCs: T.Color[] = [];
  const q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
  for (let i = 0; i < A.roofLeaves; i++) { const x = xo0 - .2 + r() * (xo1 - xo0 + .4), z = zs - .2 + r() * (ze - zs + .4), k = .55 + r() * .5;
    e.set(-Math.PI / 2 + (r() - .5) * 1.2, r() * 6.28, 0, 'YXZ'); q.setFromEuler(e); leafMs.push(new T.Matrix4().compose(p.set(x, A.y + A.H + .25 + r() * .25, z), q, s.set(k, k, k)));
    leafCs.push(lc[i % lc.length].clone().multiplyScalar(.85 + r() * .3));
    if (i % 3 === 0) { blMs.push(new T.Matrix4().compose(p.set(x + .1, A.y + A.H + .45, z), q, s.set(k * .7, k * .7, k * .7))); blCs.push(fc[i % fc.length].clone()); } }
  // vines: hanging chains on the outer faces and over the end arches
  const edges: [number, number, number][] = [];
  for (let i = 0; i < A.vines; i++) { const side = i % 4;
    if (side < 2) edges.push([side ? xo1 + .06 : xo0 - .06, 0, zs + .3 + r() * (ze - zs - .6)]);
    else edges.push([xo0 + .4 + r() * (xo1 - xo0 - .8), 1, side === 2 ? zs - .06 : ze + .06]); }
  for (const [x, , z] of edges) { const len = .8 + r() * 1.5, n = Math.ceil(len / .22);
    for (let j = 0; j < n; j++) { const k = .34 + r() * .18 - j * .012; e.set((r() - .5) * .6, r() * 6.28, (r() - .5) * .6); q.setFromEuler(e);
      leafMs.push(new T.Matrix4().compose(p.set(x + (r() - .5) * .12, A.y + A.H - .05 - j * .22, z + (r() - .5) * .12), q, s.set(k, k, k))); leafCs.push(lc[j % lc.length].clone().multiplyScalar(.75 + r() * .3));
      if (j % 3 === 1) { blMs.push(new T.Matrix4().compose(p.set(x, A.y + A.H - .05 - j * .22, z), q, s.set(k * .6, k * .6, k * .6))); blCs.push(fc[(j + 1) % fc.length].clone()); } } }
  const inst = (geo: T.BufferGeometry, ms: T.Matrix4[], cs: T.Color[], name: string) => { const im = new T.InstancedMesh(geo, cardMat(), ms.length); im.name = name;
    ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cs[i]); }); grp.add(im); return im; };
  inst(cardGeometry(ATLAS.leafClump, true), leafMs, leafCs, 'oa-arcade-leaves'); inst(cardGeometry(ATLAS.blossom, true), blMs, blCs, 'oa-arcade-blooms');
  return { group: grp, cards: leafMs.length + blMs.length,
    /** dark: 1 while the way is dark (the play's 1 - uClear), 0 after */
    tick(dark: number, t: number) { uni.uDark.value = dark; floorM.opacity = .22 + .5 * dark; (warm.material as T.MeshBasicMaterial).opacity = (.10 + .04 * Math.sin(t * .7)) * dark; } };
}

let woodTex: T.CanvasTexture | null = null;
function planks() {
  if (woodTex) return woodTex;
  const L = OA_DOOR_LOOK, c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!, r = rand(91);
  g.fillStyle = L.wood; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 5; i++) { const x = i * 25.6; g.fillStyle = `rgba(255,230,200,${.04 + r() * .07})`; g.fillRect(x + 2, 0, 22, 256);
    g.strokeStyle = 'rgba(70,30,20,.25)'; for (let k = 0; k < 6; k++) { g.beginPath(); const gx = x + 4 + r() * 18; g.moveTo(gx, 0); g.bezierCurveTo(gx + 3, 80, gx - 3, 170, gx + 2, 256); g.stroke(); }
    g.fillStyle = L.woodDark; g.fillRect(x, 0, 2, 256); }
  woodTex = new T.CanvasTexture(c); woodTex.colorSpace = T.SRGBColorSpace; return woodTex;
}

/** the play's doors restyled (look only): `gr` is play.ts's 'warden-door' group (kind 'warden', its leaf in userData.leaf) or
 *  inward-place's door look (kind 'inward'). Materials by their old colours; a stone surround, brass straps, a ring pull and a latch
 *  added as children (the latch on the leaf, so it moves with it). Returns a tick (the warden's latch lifts as the door opens). */
export function restyleDoor(gr: T.Object3D, kind: 'warden' | 'inward') {
  if (gr.userData.oaDoor) return null; gr.userData.oaDoor = 1;
  const L = OA_DOOR_LOOK, wood = new T.MeshLambertMaterial({ color: '#ffffff', map: planks() }), stone = new T.MeshLambertMaterial({ color: L.stone, emissive: new T.Color('#3a2a30'), emissiveIntensity: .2 }),
    brass = new T.MeshStandardMaterial({ color: L.brass, roughness: .35, metalness: .6 });
  wood.name = 'oa-door-wood'; stone.name = 'oa-door-stone'; brass.name = 'oa-door-brass';
  let leaf: T.Object3D | null = (gr.userData.leaf as T.Object3D) ?? null, panel: T.Mesh | null = null;
  const meshes: T.Mesh[] = []; gr.traverse(o => { if ((o as T.Mesh).isMesh) meshes.push(o as T.Mesh); });
  for (const me of meshes) { const mm = me.material as T.MeshLambertMaterial; const hex = mm?.color?.getHexString?.(); if (!hex) continue;
    let inLeaf = false; for (let q: T.Object3D | null = me.parent; q && q !== gr; q = q.parent) if (leaf ? q === leaf : false) inLeaf = true;
    if (hex === L.old.wood) { me.material = wood; panel = me; if (!leaf) leaf = me.parent; }
    else if (hex === L.old.pale) me.material = inLeaf ? brass : stone;
    else if (hex === L.old.knob) me.material = brass; }
  if (!panel || !leaf) return null;
  const pg = panel.geometry as T.BoxGeometry, W = pg.parameters.width, H = pg.parameters.height, D = pg.parameters.depth, pc = panel.position;
  // the panel's uv across the whole leaf (planks upright)
  // a stone surround: a round head over the lintel
  const lintel = meshes.find(m => m.parent === gr && (m.geometry as T.BoxGeometry).parameters?.height < .25 && (m.geometry as T.BoxGeometry).parameters?.width > W);
  if (lintel) { const lw = (lintel.geometry as T.BoxGeometry).parameters.width, sh = new T.Shape(), ro = lw / 2, ri = ro - .14;
    sh.absarc(0, 0, ro, 0, Math.PI, false); sh.lineTo(-ri, 0); sh.absarc(0, 0, ri, Math.PI, 0, true); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: false, curveSegments: 16 }); g.scale(1, .42, 1); g.translate(0, 0, -.09);
    const head = new T.Mesh(g, stone); head.position.copy(lintel.position); head.position.y += .08; head.name = 'oa-door-head'; gr.add(head);
    const tym = new T.Mesh(new T.CircleGeometry(ri, 16, 0, Math.PI), wood); tym.scale.y = .42; tym.position.copy(lintel.position); tym.position.y += .08; tym.name = 'oa-door-tympanum'; gr.add(tym);
    const tym2 = tym.clone(); tym2.rotation.y = Math.PI; gr.add(tym2); }
  // brass straps across the front and the back, a ring pull, and the latch bar (front: the court's side, +z of the leaf)
  for (const yy of [.22, .5, .8]) for (const sz of [1, -1]) { const st = new T.Mesh(new T.BoxGeometry(W * .86, .06, .02), brass); st.position.set(pc.x - W * .05, pc.y - H / 2 + H * yy, pc.z + sz * (D / 2 + .012)); st.name = 'oa-door-strap'; leaf.add(st); }
  const ring = new T.Mesh(new T.TorusGeometry(.07, .013, 6, 14), brass); ring.position.set(pc.x + W * .36, pc.y + H * .02, pc.z + D / 2 + .03); ring.name = 'oa-door-ring'; leaf.add(ring);
  const plate = new T.Mesh(new T.CircleGeometry(.06, 12), brass); plate.position.set(pc.x + W * .36, pc.y + H * .08, pc.z + D / 2 + .022); leaf.add(plate);
  const latch = new T.Group(); latch.position.set(pc.x + W * .22, pc.y + H * .1, pc.z + D / 2 + .035); leaf.add(latch);
  const bar = new T.Mesh(new T.BoxGeometry(.34, .045, .03), brass); bar.position.x = .17; bar.name = 'oa-door-latch'; latch.add(bar);
  if (kind === 'warden') { const keep = new T.Mesh(new T.BoxGeometry(.06, .12, .05), brass); keep.position.set(leaf.position.x + pc.x + W / 2 + .02, pc.y + H * .1, leaf.position.z + D / 2 + .03); keep.name = 'oa-door-keep'; gr.add(keep); }
  // a stone threshold
  const sill = new T.Mesh(new T.BoxGeometry(W + .4, .06, .4), stone); sill.position.set(leaf.position.x + pc.x, .03, leaf.position.z); sill.name = 'oa-door-sill'; gr.add(sill);
  const leafO = leaf, rest = leafO.rotation.y;
  return () => { const open = Math.abs(leafO.rotation.y - rest); latch.rotation.z = Math.min(1, open / .12) * .55 * (kind === 'warden' ? 1 : 0); };
}

/** (ninth pass) each winged hall its own: its red blades and its warm glazing tinted per hall (one shared program, a uniform per
 *  hall), its proportions a little different. `v`: blade tint, glazing tint, stretch across and up. */
export function varyHall(obj: T.Object3D, v: { blade: string; glaze: string; sx: number; sy: number }) {
  if (obj.userData.oaVary) return; obj.userData.oaVary = 1;
  obj.scale.x *= v.sx; obj.scale.y *= v.sy;
  const uB = { value: new T.Color(v.blade) }, uG = { value: new T.Color(v.glaze) }, done = new Map<T.Material, T.Material>();
  obj.traverse(o => { const me = o as T.Mesh; if (!me.isMesh) return; const src = me.material as T.MeshStandardMaterial;
    let m = done.get(src) as T.MeshStandardMaterial | undefined;
    if (!m) { m = src.clone(); const before = src.onBeforeCompile.bind(src), key = src.customProgramCacheKey.bind(src);
      m.onBeforeCompile = (sh, r) => { before(sh, r); sh.uniforms.uHallBlade = uB; sh.uniforms.uHallGlaze = uG;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHallBlade, uHallGlaze;')
          .replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 a = diffuseColor.rgb; float red = smoothstep(.08, .22, a.r - max(a.g, a.b) * 1.1);
    float warm = smoothstep(.55, .75, a.r) * smoothstep(.45, .65, a.g) * (1. - smoothstep(.35, .55, a.b));
    float lum = dot(a, vec3(.5, .3, .2)); diffuseColor.rgb = mix(a, uHallBlade * (.55 + lum * .8), red); diffuseColor.rgb = mix(diffuseColor.rgb, uHallGlaze * (.5 + lum * .7), warm * .75); }`); };
      m.customProgramCacheKey = () => key() + '|oa-hall-vary'; done.set(src, m); }
    me.material = m; });
}

/** (ninth pass) a hanging rock body, unit size (top radius 1 at y 0, falling `depth` below), jagged, flat-shaded, painted by vertex
 *  colour lit (sun side, top) to shade to deep (the point): for under the hanging isles, whose models end flat */
export function hangingRock(o: { lit: string; mid: string; shade: string; deep: string; depth: number; seed: number }) {
  const r = rand(o.seed), R = 7, S = 18, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const cL = new T.Color(o.lit), cM = new T.Color(o.mid), cS = new T.Color(o.shade), cD = new T.Color(o.deep), c = new T.Color();
  for (let i = 0; i <= R; i++) { const t = i / R, y = -o.depth * Math.pow(t, 1.15), k = (1 - Math.pow(t, 1.4) * .9) * (i === 0 ? 1 : 1 + (r() - .5) * .25);
    for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2 + (r() - .5) * .2, w = k * (1 + (r() - .5) * .3);
      pos.push(Math.cos(a) * w, y + (r() - .5) * .08 * o.depth, Math.sin(a) * w);
      const sun = .5 + .5 * Math.cos(a + 2.4); c.copy(t < .5 ? cM : cS).lerp(t < .5 ? cL : cD, t < .5 ? sun * (1 - t * 2) : (t - .5) * 2); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, a2 = a + S, b2 = b + S; idx.push(a, b, a2, b, b2, a2); }
  const tip = pos.length / 3; pos.push(0, -o.depth * 1.08, 0); col.push(cD.r, cD.g, cD.b); for (let j = 0; j < S; j++) idx.push(R * S + j, R * S + (j + 1) % S, tip);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const out = g.toNonIndexed(); out.computeVertexNormals(); return out;
}

/** (tenth pass) the flight school (city/flight-school.ts, painting 34's red ship, vertex-painted) seen from the seal: its wind
 *  catchers all one flat red and its glazing one yellow. Repainted once at run time, in its own vertex colours: each catcher (found
 *  by where its faces sit, in cells of `cell` m) takes one of the blade reds, each run of glazing one of the glaze tones, both
 *  shaded by the old value so the painted folds stay. Safe to run again (marked). */
export function repaintFlightSchool(fs: T.Object3D, L: { blades: string[]; glaze: string[]; cell: number; glazeMix: number }) {
  if (fs.userData.oaRepaint) return 0; fs.userData.oaRepaint = 1;
  const B = L.blades.map(h => new T.Color(h)), G = L.glaze.map(h => new T.Color(h)), c = new T.Color(); let n = 0;
  const hash = (x: number, y: number, z: number) => { const h = Math.sin(Math.floor(x / L.cell) * 127.1 + Math.floor(y / L.cell) * 311.7 + Math.floor(z / L.cell) * 74.7) * 43758.5453; return h - Math.floor(h); };
  fs.traverse(o => { const me = o as T.Mesh; const col = me.isMesh ? me.geometry.attributes.color as T.BufferAttribute : null, pos = me.isMesh ? me.geometry.attributes.position : null; if (!col || !pos) return;
    for (let i = 0; i + 2 < col.count; i += 3) {
      c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); const r = c.r, g = c.g, b = c.b, l = Math.max(r, g, b);
      const red = r - Math.max(g, b) > .3, yel = r > .7 && g > .5 && b < .45 && g < r;
      if (!red && !yel) continue;
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      const k = hash(cx, cy, cz);
      if (red) c.copy(B[Math.floor(k * B.length) % B.length]).multiplyScalar(.75 + l * .3);
      else c.setRGB(r, g, b).lerp(G[Math.floor(k * G.length) % G.length], L.glazeMix);
      for (let j = 0; j < 3; j++) col.setXYZ(i + j, c.r, c.g, c.b); n++; }
    col.needsUpdate = true; });
  return n;
}

/** (tenth pass) the court's painted runner (a winding strip of the old floor, its red carried in its vertex colours) laid again as
 *  the Gate's path: pale setts in staggered rows (world space, the Gate's sizes and tones), and in them the same inlay of light
 *  (two edge lines and the glyphs, from the Gate path's own canvas) brightening toward where it leads (north, -z) with the pulse
 *  running that way. Drawn on the strip's own geometry; `across` (0 to 1 over the strip's width at each z) is worked out here
 *  from its vertices. The old strip is hidden by the caller. */
export function courtLightPath(src: T.Mesh) {
  const L = OA_LIGHT_PATH, P = OA_GATE_PLACE.path; src.updateMatrixWorld(true);
  const g = src.geometry.clone(); g.applyMatrix4(src.matrixWorld); g.deleteAttribute('color');
  { const P0 = g.attributes.position, I0 = g.index, n = I0 ? I0.count : P0.count, keep: number[] = [], a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3();   // (task WL1, HA1-R25) only the strip's top: the depth offset below pulled the slabs' unlit sides up through the floor, as broken dark lines along the joints
    for (let i = 0; i < n; i += 3) { const [p, q, r] = [0, 1, 2].map(k => I0 ? I0.getX(i + k) : i + k); a.fromBufferAttribute(P0, p); b.fromBufferAttribute(P0, q).sub(a); d.fromBufferAttribute(P0, r).sub(a); b.cross(d).normalize(); if (Math.abs(b.y) > .3) keep.push(p, q, r); }
    g.setIndex(keep); }
  const pos = g.attributes.position, bins = new Map<number, [number, number]>(), bz = (z: number) => Math.round(z / .5);
  for (let i = 0; i < pos.count; i++) { const k = bz(pos.getZ(i)), x = pos.getX(i), b = bins.get(k); if (b) { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); } else bins.set(k, [x, x]); }
  const across = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { const k = bz(pos.getZ(i)); let lo = Infinity, hi = -Infinity;
    for (let d = -1; d <= 1; d++) { const b = bins.get(k + d); if (b) { lo = Math.min(lo, b[0]); hi = Math.max(hi, b[1]); } }
    across[i] = hi - lo > .2 ? (pos.getX(i) - lo) / (hi - lo) : .5; }
  g.setAttribute('oaAcross', new T.BufferAttribute(across, 1));
  const cols = P.colors.map(h => new T.Color(h));
  const uni = { uOaLpT: { value: 0 }, uOaLpMap: { value: inlayTexture() }, uOaLpCol: { value: new T.Color(L.color) }, uOaLpC: { value: cols } };
  const m = new T.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float oaAcross; varying float vOaAc; varying vec3 vOaLpW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vOaAc = oaAcross; vOaLpW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uOaLpT; uniform sampler2D uOaLpMap; uniform vec3 uOaLpCol; uniform vec3 uOaLpC[${cols.length}]; varying float vOaAc; varying vec3 vOaLpW;
float oaLpH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  // setts: rows across the way (${P.sett[1]} m deep), each row offset by half a sett (${P.sett[0]} m), joints ${P.gap} m
  vec2 sw = vOaLpW.xz; float rowI = floor(sw.y / ${(P.sett[1] + P.gap).toFixed(3)}); float sx = sw.x / ${(P.sett[0] + P.gap).toFixed(3)} + mod(rowI, 2.) * .5;
  vec2 cellI = vec2(floor(sx), rowI); vec2 f = vec2(fract(sx), fract(sw.y / ${(P.sett[1] + P.gap).toFixed(3)}));
  float jt = 1. - smoothstep(.0, .07, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y) * 1.4));
  float hk = oaLpH(cellI); int ci = int(floor(hk * ${cols.length.toFixed(1)}));
  vec3 sc = uOaLpC[0]; ${cols.map((_, i) => `if (ci == ${i}) sc = uOaLpC[${i}];`).join(' ')}
  diffuseColor.rgb = sc * (1. - jt * .16) * (.96 + .08 * oaLpH(cellI + 7.));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float a = texture2D(uOaLpMap, vec2(vOaAc, -vOaLpW.z / ${(L.w * 2).toFixed(2)})).a;
    float lead = mix(${L.lo.toFixed(2)}, ${L.hi.toFixed(2)}, clamp((vOaLpW.z - ${L.court[0].toFixed(1)}) / ${(L.court[1] - L.court[0]).toFixed(1)}, 0., 1.));
    float pulse = exp(-pow((fract(-vOaLpW.z * .06 - uOaLpT * .12) - .5) * 7., 2.));
    float edgeGlow = smoothstep(.16, .0, min(vOaAc, 1. - vOaAc)) * .22;
    totalEmissiveRadiance += uOaLpCol * (a * 1.5 + edgeGlow) * (lead + pulse * .5) * .75 + diffuseColor.rgb * .1; }`); };
  m.customProgramCacheKey = () => 'oa-court-lightpath';
  const mesh = new T.Mesh(g, m); mesh.name = 'oa-court-lightpath'; mesh.receiveShadow = true;
  return { mesh, tick: (t: number) => { uni.uOaLpT.value = t; } };
}
