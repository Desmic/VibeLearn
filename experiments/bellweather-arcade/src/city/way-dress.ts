import * as T from 'three';
import { paintBeds, paintAtlas, cardGeometry, ATLAS } from './court-paint';
import { OA_GATE_PLACE, OA_ARCADE, OA_DOOR_LOOK, OA_BED_PAINT } from '../worlds/first-words-city';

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

/** the Gate isle in the court's language (OA_GATE_PLACE): the path, the runner, the beds, the lamps and the banners */
export function buildGateIsle(parent: T.Object3D) {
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
    // a cream kerb either side
    for (const sx of [-1, 1]) { const k = new T.Mesh(new T.BoxGeometry(.16, .1, P.from - P.fore.from + .1), new T.MeshStandardMaterial({ color: G.bedStone, roughness: .85 }));
      k.position.set(sx * (P.w / 2 + .08), G.y + .04, (P.from + P.fore.from) / 2); k.receiveShadow = true; k.name = 'oa-gate-kerb'; grp.add(k); }
    // the red runner, its gold edge, up to the arch
    const R = G.runner, c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d')!;
    g.fillStyle = R.color; g.fillRect(0, 0, 64, 8); g.fillStyle = R.edge; g.fillRect(0, 0, 4, 8); g.fillRect(60, 0, 4, 8); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(8, 0, 1, 8); g.fillRect(55, 0, 1, 8);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const run = new T.Mesh(new T.PlaneGeometry(R.w, P.from - P.to - .3).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2 }));
    run.position.set(0, G.y + .072, (P.from + P.to) / 2 - .1); run.receiveShadow = true; run.name = 'oa-gate-runner'; grp.add(run); }
  // the beds and their flowers
  planters(G.beds, G.y, G.bedStone, G.bedSoil, grp);
  const flowers = paintBeds(G.beds.map(b => ({ ...b, h: b.h + G.y - .13 })), G.rounds, grp);
  // the lamp posts: the court's crook posts with a hanging lantern
  const postM = new T.MeshStandardMaterial({ color: G.lampPost, roughness: .6, metalness: .1 }), glowM = new T.MeshStandardMaterial({ color: G.lampGlow, emissive: G.lampGlow, emissiveIntensity: 1.6 });
  const capM = new T.MeshStandardMaterial({ color: '#d4a04a', roughness: .4, metalness: .5 });
  for (const [x, z] of G.lamps) { const L = new T.Group(); L.name = 'oa-gate-lamp'; L.position.set(x, G.y, z); L.rotation.y = x < 0 ? 0 : Math.PI;
    const pole = new T.Mesh(new T.CylinderGeometry(.045, .07, G.lampH, 8), postM); pole.position.y = G.lampH / 2; L.add(pole);
    const foot = new T.Mesh(new T.CylinderGeometry(.13, .16, .22, 8), postM); foot.position.y = .11; L.add(foot);
    const crook = new T.Mesh(new T.TorusGeometry(.26, .04, 6, 14, Math.PI), postM); crook.position.set(.26, G.lampH, 0); L.add(crook);
    const cap = new T.Mesh(new T.ConeGeometry(.13, .14, 8), capM); cap.position.set(.52, G.lampH - .2, 0); L.add(cap);
    const lan = new T.Mesh(new T.SphereGeometry(.1, 10, 8), glowM); lan.scale.y = 1.35; lan.position.set(.52, G.lampH - .36, 0); L.add(lan);
    L.traverse(o => { (o as T.Mesh).castShadow = true; }); grp.add(L); }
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
    for (const g of grp.children) if (g.name === 'oa-gate-lamp' || g.name === 'oa-gate-banner') g.traverse(o => { const me = o as T.Mesh;
      if (!me.isMesh || me === g.userData.flag) return; const geo = me.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, me.matrixWorld));
      const mm = me.material as T.Material; if (!byMat.has(mm)) byMat.set(mm, []); byMat.get(mm)!.push(geo); drop.push(me); });
    for (const me of drop) me.removeFromParent();
    for (const [mm, gs] of byMat) { const m = new T.Mesh(merge(gs), mm); m.name = 'oa-gate-posts'; m.castShadow = true; grp.add(m); } }
  const near = (cam: T.Vector3) => Math.hypot(cam.x - G.centre[0], cam.z - G.centre[1]) < G.near;
  return { group: grp, flowers,
    tick(t: number, cam: T.Vector3) { const v = near(cam); if (grp.visible !== v) grp.visible = v; if (!v) return;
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
          outgoingLight *= mix(vec3(${A.shadeWarm.join(', ')}), vec3(1.), smoothstep(.25, .7, dot(outgoingLight, vec3(.333)))) * (.9 + .1 * smoothstep(${A.y.toFixed(2)}, ${(A.y + 1.).toFixed(2)}, vOaW.y)); }
        #include <opaque_fragment>`);
  };
  stone.customProgramCacheKey = () => 'oa-arcade-stone';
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
  const warm = new T.Mesh(new T.PlaneGeometry(xi1 - xi0 - .6, 1.6), new T.MeshBasicMaterial({ color: A.warm, transparent: true, opacity: .0, depthWrite: false, blending: T.AdditiveBlending }));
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
