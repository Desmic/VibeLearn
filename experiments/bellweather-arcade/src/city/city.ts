import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadProp } from '../kit/kit';
import { specularBand } from '../kit/kit-pieces';
import {
  CITY_FAMILIES, CITY_TERRACES, CITY_ISLES, CITY_LANDMARKS, CITY_LOTS, CITY_FOOTPRINT, CITY_HEIGHT, CITY_BRIDGES, CITY_LANES, CITY_KITES, CITY_DRONES,
  CITY_RETIRE, CITY_LOOK, CITY_TIERS, type CityPlace, type CityTier,
} from '../worlds/first-words-city';
import { paintedTile } from './paint';

// The first area as one district of a floating city (task C1), behind `?city=1`. Everything is data
// (worlds/first-words-city.ts) and models from authoring/city/ (public/city/). How it is drawn:
//   - each district's static pieces (terraces, buildings, spires, undersides) are merged into one mesh per material: five
//     materials (painted body, bellbrass, leaves, lit windows, hard light), so a district is at most five draws, whatever it
//     holds, and the camera culls a district at a time;
//   - the ribbon bridges are built here (a deck of light between cream edges), with people as far dots on them;
//   - what moves (craft on lanes, kites, lamp drones) is instanced and moved a little each frame;
//   - the old painted cards of the lower town and its far spires, and the vista's old far districts, are hidden (CITY_RETIRE).
// Nothing here touches the court's walk, colliders, story places or camera shots.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const TIER_ORDER: CityTier[] = ['low', 'medium', 'high'];
const drawn = (p: { from?: CityTier }, tier: CityTier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(p.from ?? 'low');

/** the lots expanded into places (deterministic): see CityLot */
export function expandLots(fixed: CityPlace[], keep: number): CityPlace[] {
  const out: CityPlace[] = [];
  for (const lot of CITY_LOTS) {
    const r = rand(lot.seed * 7919), taken: [number, number, number][] = fixed.filter(p => p.district === lot.district).map(p => [p.at[0], p.at[2], CITY_FOOTPRINT[p.piece] ?? 5]);
    const mix = lot.mix.filter(([p]) => lot.maxTop === undefined || lot.at[1] + (CITY_HEIGHT[p] ?? 10) * 1.1 <= lot.maxTop);
    const total = mix.reduce((a, m) => a + m[1], 0), want = Math.round(lot.count * keep);
    let placed = 0;
    for (let tries = 0; placed < want && tries < 400; tries++) {
      if (!mix.length) break; let k = r() * total, piece = mix[0][0]; for (const [p, w] of mix) { if ((k -= w) <= 0) { piece = p; break; } }
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .86, foot = CITY_FOOTPRINT[piece] ?? 5;
      const x = lot.at[0] + Math.cos(a) * lot.rx * d, z = lot.at[2] + Math.sin(a) * lot.rz * d;
      // inside the top with its footprint, and clear of the others
      if (((x - lot.at[0]) / Math.max(1, lot.rx - foot * .8)) ** 2 + ((z - lot.at[2]) / Math.max(1, lot.rz - foot * .8)) ** 2 > 1) continue;
      if (taken.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < (tr + foot) * .92)) continue;
      taken.push([x, z, foot]);
      // its door toward the court (the origin), give or take
      const yaw = Math.atan2(-x, -z) + (r() - .5) * (lot.turn ?? 1.2), s = .9 + r() * .2;
      out.push({ piece, at: [x, lot.at[1], z], yaw, scale: s, district: lot.district });
      placed++;
    }
  }
  return out;
}

export interface CityOpts {
  tier: CityTier;
  /** how far the day has gone toward dusk (the mood's lamps: 0 by day, about .85 at dusk) */
  dusk?: () => number;
}

export function buildCity(scene: T.Scene, o: CityOpts) {
  const root = new T.Group(); root.name = 'city'; root.userData.city = true; scene.add(root);
  const tier = o.tier, TT = CITY_TIERS[tier], L = CITY_LOOK;
  const stats: Record<string, unknown> = { tier };
  const api = { root, stats, places: [] as CityPlace[], ready: null as Promise<unknown> | null, tick: (dt: number) => { void dt; } };
  (window as any).__vlCity = api;

  // what the city replaces: hidden now and again once it is in (the court kit's skyline is built before the city)
  const retire = () => { let n = 0; for (const name of CITY_RETIRE) scene.traverse(x => { if (x.name === name && x.visible && !x.userData.city) { x.visible = false; n++; } }); return n; };
  stats.retired = retire();

  // the materials: one per material slot of the families
  const tile = paintedTile(L.tileSize[tier]); tile.repeat.setScalar(1 / L.tileMetres);
  const body = new T.MeshLambertMaterial({ vertexColors: true, map: tile }); body.name = 'city_body';
  const brass = new T.MeshLambertMaterial({ vertexColors: true }); brass.name = 'city_brass'; specularBand(brass, L.band);
  const leaf = new T.MeshLambertMaterial({ vertexColors: true }); leaf.name = 'city_leaf';
  const window_ = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(L.window).multiplyScalar(L.windowDay), toneMapped: false }); window_.name = 'city_window';
  const light = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(L.light).multiplyScalar(L.lightGlow), toneMapped: false }); light.name = 'city_light';
  const deck = new T.MeshBasicMaterial({ color: new T.Color(L.light).multiplyScalar(L.lightGlow * .9), transparent: true, opacity: L.bridgeDeck, side: T.DoubleSide, depthWrite: false, toneMapped: false }); deck.name = 'city_deck';
  const MATS: Record<string, T.Material> = { city_body: body, city_brass: brass, city_leaf: leaf, city_window: window_, city_light: light };
  // atmosphere separates the planes (bible rule 7): past `from` m every further 30 m takes about `per30` more of the air's
  // colour (the scene's fog colour, so it follows the hour), on top of the game's own fog and height band
  if (new URLSearchParams(location.search).get('cityair') !== '0') for (const m of [body, brass, leaf, window_, light, deck]) airy(m, L.air);   // (cityair=0: an A/B without it)
  // what each material's geometry needs to carry (the unlit ones need no normals or UVs)
  const KEEP: Record<string, string[]> = { city_body: ['position', 'normal', 'uv', 'color'], city_brass: ['position', 'normal', 'color'], city_leaf: ['position', 'normal', 'color'], city_window: ['position', 'color'], city_light: ['position', 'color'] };

  const ready = Promise.all(CITY_FAMILIES.map(f => loadProp('city-' + f, '/city/').then(m => [f, m] as const))).then(models => {
    // the pieces: per piece, its primitives (geometry in the piece's own space, the material slot's name)
    const pieces = new Map<string, { geo: T.BufferGeometry; mat: string }[]>();
    for (const [, m] of models) {
      m.updateMatrixWorld(true);
      m.traverse(x => {
        const mesh = x as T.Mesh; if (!mesh.isMesh) return;
        let node: T.Object3D = mesh; while (node.parent && node.parent !== m && !(node.parent as any).isScene) node = node.parent;
        const name = node.name.replace(/\.\d+$/, ''), mat = (mesh.material as T.Material).name;
        const g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld);
        // colours as plain floats, three per vertex (the exporter's are normalised shorts with alpha)
        const c = g.attributes.color as T.BufferAttribute | undefined, n = g.attributes.position.count, cc = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { cc[i * 3] = c ? c.getX(i) : 1; cc[i * 3 + 1] = c ? c.getY(i) : 1; cc[i * 3 + 2] = c ? c.getZ(i) : 1; }
        g.setAttribute('color', new T.BufferAttribute(cc, 3));
        for (const k of Object.keys(g.attributes)) if (!KEEP[mat]?.includes(k)) g.deleteAttribute(k);
        if (!pieces.has(name)) pieces.set(name, []);
        pieces.get(name)!.push({ geo: g, mat });
      });
    }
    const fixed = [...CITY_TERRACES, ...CITY_ISLES, ...CITY_LANDMARKS].filter(p => drawn(p, tier));
    const places = [...fixed, ...expandLots(fixed.filter(p => !/terrace|underside/.test(p.piece)), TT.lots)];
    api.places = places;
    // merge per district and material; each placement's windows lit a little differently, its walls a shade apart
    const byDistrict = new Map<string, Map<string, T.BufferGeometry[]>>();
    const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3();
    let tris = 0; const missing = new Set<string>();
    places.forEach((p, i) => {
      const prims = pieces.get(p.piece); if (!prims) { missing.add(p.piece); return; }
      const s = p.scale ?? 1; sc.set(...(typeof s === 'number' ? [s, s, s] as [number, number, number] : s));
      m4.compose(v.set(...p.at), q.setFromAxisAngle(up, p.yaw ?? 0), sc);
      const r = rand(i * 131 + 7), lit = .55 + r() * .6, tint = .94 + r() * .1;
      if (!byDistrict.has(p.district)) byDistrict.set(p.district, new Map());
      const dm = byDistrict.get(p.district)!;
      for (const prim of prims) {
        const g = prim.geo.clone(); g.applyMatrix4(m4);
        if (prim.mat === 'city_window' || prim.mat === 'city_body') { const c = g.attributes.color as T.BufferAttribute, k = prim.mat === 'city_window' ? lit : tint; for (let j = 0; j < c.array.length; j++) (c.array as Float32Array)[j] *= k; }
        if (!dm.has(prim.mat)) dm.set(prim.mat, []);
        dm.get(prim.mat)!.push(g); tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      }
    });
    let draws = 0; const districts: Record<string, number> = {};
    for (const [d, dm] of byDistrict) {
      const grp = new T.Group(); grp.name = 'city-district:' + d; grp.userData.city = true; root.add(grp);
      for (const [mat, gs] of dm) {
        const merged = mergeGeometries(gs.map(g => g.index ? g : g), false); for (const g of gs) g.dispose();
        if (!merged) continue;
        merged.computeBoundingSphere();
        const mesh = new T.Mesh(merged, MATS[mat]); mesh.name = 'city:' + d + ':' + mat; mesh.userData.city = true; mesh.userData.noCameraBlock = true;
        mesh.matrixAutoUpdate = false; mesh.updateMatrix(); grp.add(mesh); draws++;
        districts[d] = (districts[d] ?? 0) + 1;
      }
    }
    stats.places = places.length; stats.pieces = pieces.size; stats.tris = Math.round(tris); stats.draws = draws; stats.districts = districts;
    if (missing.size) stats.missing = [...missing];
    // the bridges, the people on them, and what moves
    const b = bridges(root, deck, body, light, TT.people); stats.bridges = b;
    const life = moving(root, pieces, MATS, tier, TT); stats.life = life.stats;
    api.tick = (dt: number) => {
      life.tick(dt);
      const k = T.MathUtils.clamp((o.dusk?.() ?? 0) / .85, 0, 1);
      window_.color.set(L.window).multiplyScalar(L.windowDay + (L.windowDusk - L.windowDay) * k);
    };
    stats.retired = (stats.retired as number) + retire();
    console.info('[city] ready', JSON.stringify(stats));
    return stats;
  }).catch(e => { console.warn('[city] the city could not load; the court stays as it was', e); return null; });
  api.ready = ready;
  return api;
}

/** the city's extra air: before the fog is applied, mix toward the fog colour by distance (rule 7) */
function airy(m: T.Material, air: { from: number; per30: number; max: number }) {
  const prev = m.onBeforeCompile.bind(m), had = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (had) prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
      { float vlCityD = max(vFogDepth - ${air.from.toFixed(1)}, 0.); vec3 vlAir = fogColor;
        #ifdef VL_WORLD
        { vec4 vlS = vlStyle(2.); float vlToSun = pow(max(dot(normalize(vlWorldPos - cameraPosition), vlS.xyz), 0.0), 4.0); vlAir = mix(vlAir, vlStyle(3.).rgb, vlToSun * vlS.a); }
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vlAir, min(${air.max.toFixed(3)}, 1. - exp(-vlCityD * ${(-Math.log(1 - air.per30) / 30).toFixed(5)}))); }
      #endif
      #include <fog_fragment>`);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|vl-city-air';
}

/** the ribbon bridges: a deck of hard light (seen through) between two cream edge ribbons that curl at both ends, and people
 *  as far dots standing on the decks (one instanced draw) */
function bridges(root: T.Group, deck: T.Material, body: T.Material, light: T.Material, people: number) {
  const decks: T.BufferGeometry[] = [], edges: T.BufferGeometry[] = [], rims: T.BufferGeometry[] = [], spots: T.Vector3[] = [];
  const up = new T.Vector3(0, 1, 0);
  const edgeCol = new T.Color(CITY_LOOK.bridgeEdge).convertSRGBToLinear();
  for (const b of CITY_BRIDGES) {
    const A = new T.Vector3(...b.from), B = new T.Vector3(...b.to), M = A.clone().lerp(B, .5).add(new T.Vector3(0, b.bow, 0));
    const curve = new T.QuadraticBezierCurve3(A, M, B), N = 24;
    const pts = curve.getPoints(N), side = new T.Vector3();
    const strip = (off0: number, off1: number, y0: number, y1: number) => {
      const pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) {
        const t = curve.getTangent(i / N); side.crossVectors(up, t).normalize();
        for (const [o, y] of [[off0, y0], [off1, y1]] as const) pos.push(pts[i].x + side.x * o, pts[i].y + y, pts[i].z + side.z * o);
        if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
    };
    const w = b.width / 2;
    decks.push(strip(-w, w, 0, 0));
    for (const s of [-1, 1]) {
      // the edge ribbon: a band standing on the deck's edge (1/8 as thick as tall), a seam of light along its top
      const e = strip(s * w, s * (w + .12), .45, .45), e2 = strip(s * w, s * w, -.15, .5); const g = mergeGeometries([e.toNonIndexed(), e2.toNonIndexed()]);
      g.computeVertexNormals(); const n = g.attributes.position.count, c = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) c.set([edgeCol.r, edgeCol.g, edgeCol.b], i * 3);
      g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); edges.push(g);
      const rim = strip(s * (w + .02), s * (w + .1), .5, .5).toNonIndexed(), rc = new Float32Array(rim.attributes.position.count * 3).fill(1); rim.setAttribute('color', new T.BufferAttribute(rc, 3)); rims.push(rim);
    }
    for (let k = 0; k < (b.people ?? 0) * people; k++) { const t = .15 + .7 * ((k * .618 + b.from[0] * .01) % 1); const p = curve.getPoint(t); const tt = curve.getTangent(t); side.crossVectors(up, tt).normalize(); spots.push(p.add(side.multiplyScalar((k % 2 ? 1 : -1) * w * .45))); }
  }
  const add = (gs: T.BufferGeometry[], m: T.Material, name: string) => { const g = mergeGeometries(gs.map(x => x.index ? x.toNonIndexed() : x)); g.computeBoundingSphere(); const mesh = new T.Mesh(g, m); mesh.name = name; mesh.userData.city = true; mesh.userData.noCameraBlock = true; mesh.renderOrder = 4; root.add(mesh); return mesh; };
  add(decks, deck, 'city-bridge-decks'); add(edges, body, 'city-bridge-edges'); add(rims, light, 'city-bridge-rims');
  let dots = 0;
  if (spots.length) {
    // a person at 100 m is a dot: a small capsule, its colour from the palette (shadow ink, cream, coral, violet)
    const g = new T.CapsuleGeometry(.22, .9, 2, 6); g.translate(0, .67, 0);
    const im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffffff' }), spots.length); im.name = 'city-people'; im.userData.city = true;
    const m = new T.Matrix4(), cols = CITY_LOOK.people.map(c => new T.Color(c));
    spots.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); im.setColorAt(i, cols[i % cols.length]); });
    im.computeBoundingSphere(); root.add(im); dots = spots.length;
  }
  return { count: CITY_BRIDGES.length, people: dots, draws: 3 + (dots ? 1 : 0) };
}

/** craft on their lanes, kites on their lines, lamp drones in small circles: instanced (one draw per piece material) */
function moving(root: T.Group, pieces: Map<string, { geo: T.BufferGeometry; mat: string }[]>, MATS: Record<string, T.Material>, tier: CityTier, TT: { craft: number; kites: boolean; drones: boolean }) {
  const lanes = CITY_LANES.filter(l => drawn(l, tier)).map(l => ({ curve: new T.CatmullRomCurve3(l.points.map(p => new T.Vector3(...p)), true, 'centripetal'), n: Math.max(1, Math.round(l.craft * TT.craft)), speed: l.speed }));
  const groups: { mesh: T.InstancedMesh[]; count: number }[] = [];
  const inst = (piece: string, count: number) => {
    const out: T.InstancedMesh[] = [];
    for (const p of pieces.get(piece) ?? []) { const im = new T.InstancedMesh(p.geo, MATS[p.mat], count); im.name = 'city-life:' + piece + ':' + p.mat; im.userData.city = true; im.frustumCulled = false; root.add(im); out.push(im); }
    return out;
  };
  const craftN = lanes.reduce((a, l) => a + l.n, 0);
  const craft = inst('city-craft-a', craftN), kites = TT.kites ? inst('city-craft-c', CITY_KITES.length) : [], drones = TT.drones ? inst('city-craft-b', CITY_DRONES.length) : [];
  groups.push({ mesh: craft, count: craftN });
  // the kites' lines of light down to their terraces (one draw)
  let line: T.LineSegments | null = null;
  if (kites.length) {
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(CITY_KITES.length * 6), 3));
    line = new T.LineSegments(lg, new T.LineBasicMaterial({ color: new T.Color(CITY_LOOK.light).multiplyScalar(.7), transparent: true, opacity: .5, toneMapped: false })); line.frustumCulled = false; line.name = 'city-kite-lines'; root.add(line);
  }
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), t = new T.Vector3(), one = new T.Vector3(1, 1, 1), s3 = new T.Vector3();
  let time = 0;
  const tick = (dt: number) => {
    time += dt; let i = 0;
    for (const l of lanes) {
      const len = l.curve.getLength();
      for (let k = 0; k < l.n; k++, i++) {
        const u = ((time * l.speed / len) + k / l.n) % 1; l.curve.getPointAt(u, p); l.curve.getTangentAt(u, t);
        // a craft flies along +x: turn it to the lane's heading, banked a little into the turn
        e.set(0, Math.atan2(-t.z, t.x), .1 * Math.sin(time * .7 + k)); q.setFromEuler(e); p.y += .4 * Math.sin(time * 1.3 + k);
        m.compose(p, q, s3.setScalar(1.3)); for (const im of craft) im.setMatrixAt(i, m);
      }
    }
    for (const im of craft) im.instanceMatrix.needsUpdate = true;
    if (kites.length && line) {
      const pos = line.geometry.attributes.position as T.BufferAttribute;
      CITY_KITES.forEach((k, j) => {
        e.set(.15 * Math.sin(time * .9 + j), .4 * Math.sin(time * .33 + j * 2), .2 * Math.sin(time * .6 + j)); q.setFromEuler(e);
        p.set(k.at[0] + .6 * Math.sin(time * .25 + j), k.at[1] + .5 * Math.sin(time * .5 + j), k.at[2]);
        m.compose(p, q, s3.setScalar(2.2)); for (const im of kites) im.setMatrixAt(j, m);
        t.set(0, -.8 * 2.2, 0).applyMatrix4(m); pos.setXYZ(j * 2, t.x, t.y, t.z); pos.setXYZ(j * 2 + 1, ...k.line);
      });
      for (const im of kites) im.instanceMatrix.needsUpdate = true; pos.needsUpdate = true;
    }
    if (drones.length) {
      CITY_DRONES.forEach((d, j) => {
        const a = time * .25 + j * 1.7; p.set(d.at[0] + Math.cos(a) * d.r, d.at[1] + .6 * Math.sin(time * .8 + j), d.at[2] + Math.sin(a) * d.r);
        m.compose(p, q.identity(), one); for (const im of drones) im.setMatrixAt(j, m);
      });
      for (const im of drones) im.instanceMatrix.needsUpdate = true;
    }
  };
  tick(0);
  return { tick, stats: { craft: craftN, kites: kites.length ? CITY_KITES.length : 0, drones: drones.length ? CITY_DRONES.length : 0, draws: craft.length + kites.length + drones.length + (line ? 1 : 0) } };
}
