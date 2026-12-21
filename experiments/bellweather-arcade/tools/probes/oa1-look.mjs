// Task OA1: the opening area from fixed camera spots (before and after), on the RTX. Look-dev only.
//   bash tools/probes/oa1-run.sh tools/probes/oa1-look.mjs --viewport 844x390 --input touch --out quality/oa1/<label>
//     [--extra "&..."] [--spots first,n,e,s,w,high,up] [--census 1] [--time 1] [--wallshare 1] [--live 1]
// Spots: `first` Zip's first standing spot after the film (birth [-1.2, 5.6], facing north, the play camera's own pitch and
// zoom); `n e s w` the play camera from the court's middle looking each way; `high` one high wide shot over the court; `up`
// from the first spot looking up toward the water's top.
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'OA1 look', outDefault: 'quality/oa1/look', tool: 'oa1look', lane: 'art' });
const { page } = h;
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (/oa1|OA1|error|Error/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&film=0' + (arg('live', '') ? '' : '&capture=1') + '&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(+arg('wait', '12000'));
const snap = await page.evaluate(() => window.__arcade.snapshot());
console.log('OA1 start', JSON.stringify({ pos: snap.position, view: snap.view }));
const P = snap.view.pitch, Z = snap.view.zoom;
// --mood <name>: hold a mood (the story releases a forced mood every frame in the court, story.ts: so the probe pins it)
if (arg('mood', '')) console.log('OA1 mood', await page.evaluate(n => { const M = window.__vlMood; if (!M) return 'no mood'; const f = M.force.bind(M); M.force = () => f(n, 1); f(n, 1); return n; }, arg('mood', '')));
if (arg('place', '')) console.log('OA1 place', JSON.stringify(await page.evaluate(() => { const P = window.__vlCourtPlace, T = window.__vlCity.THREE, rows = []; if (!P) return null; for (const o of P.root.children) { const b = new T.Box3().setFromObject(o); rows.push([o.name, o.type, o.visible, b.isEmpty() ? null : [b.min.toArray().map(Math.round), b.max.toArray().map(Math.round)]]); } return { stats: P.stats, rows }; })));
const SPOTS = {
  first: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]),
  n: async () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, 0, p, z, 0), [P, Z]),
  e: async () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, -Math.PI / 2, p, z, -Math.PI / 2), [P, Z]),
  s: async () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, Math.PI, p, z, Math.PI), [P, Z]),
  w: async () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, Math.PI / 2, p, z, Math.PI / 2), [P, Z]),
  high: async () => page.evaluate(() => window.__arcade.frame([-14, 26, 30], [6, 4, -14])),
  up: async () => page.evaluate(() => window.__arcade.frame([-1.2, 1.6, 9.0], [30, 40, -20])),
  // the water side at eye level (from the court's west side, looking east over the rail)
  water: async () => page.evaluate(() => window.__arcade.frame([-6, 2.2, 1], [60, 14, -6])),
  mid: async () => page.evaluate(() => window.__arcade.frame([0, 3, 2], [-20, 14, -140])),
  // (third pass) from the lean spot at the rail, looking out and down over the lake to the wall's foot
  lake: async () => page.evaluate(() => window.__arcade.frame([8.2, 2.3, .4], [90, -40, -10])),
  over: async () => page.evaluate(() => window.__arcade.frame([-10, 40, 40], [60, -55, -30])),
  // (fourth pass) the lean spot at a person's eye height (1.6 m over the floor), looking out over the rail to the wall
  sit: async () => page.evaluate(() => window.__arcade.frame([-2.8, 1.5, 2.2], [-6.2, .4, -.7])),
  // (sixth pass) the way on from the court, standing where the player stands, the play camera's pitch and zoom; -b looks back
  ...Object.fromEntries([['dark', 1.7, -3.4], ['door', 2.5, -9.6], ['gap', 2.5, -13.6], ['land', 2.5, -21.6], ['pool', 2.5, -27.4], ['rim', 2.5, -35.6], ['seal', 2.5, -40.2], ['beyond', 2.5, -50.5]]
    .flatMap(([n, x, z]) => [[n, async () => page.evaluate(([x, z, p, zz]) => window.__arcade.pose(x, z, 0, p, zz, 0), [x, z, P, Z])],
      [n + '-b', async () => page.evaluate(([x, z, p, zz]) => window.__arcade.pose(x, z, Math.PI, p, zz, Math.PI), [x, z, P, Z])]])),
  // (sixth pass) bisect: the water view with groups hidden (restored at the next spot), to find a thing that will not pick
  ...Object.fromEntries([['wx1', 'oa-shore'], ['wx2', 'lake-wall'], ['wx3', 'painted-landmarks,painted-backdrop'], ['wx4', 'horizon-clouds,city'], ['wx5', 'far-net,blossom-isle-greybox,island-dressing:blossom-isle,painted-life,painted-promenade'], ['wx6', 'nanite-swarm'], ['wx7', 'dream-air,light-streams,foot-glow,water-mist,way-motes'], ['wx8', 'court-scene,court-kit,banners,sayings,speech-puzzle,made-things,dream-made,bell-frame,Zip'], ['wx9', 'R0'], ['wx10', 'court-place'], ['wx11', 'ANON'],
    ['pb1', 'city'], ['pb2', 'blossom-isle-greybox,island-dressing:blossom-isle'], ['pb3', 'R0'], ['pb4', 'court-place,lake-wall,half-garden'], ['pb5', 'ANON'], ['pb6', 'painted-backdrop,painted-landmarks,far-net,painted-promenade,painted-life']]
    .map(([n, names]) => [n, async () => page.evaluate(names => { const sc = window.__vlDebug.scene, L = names.split(',');
      for (const o of window.__oaHid ?? []) o.visible = true; window.__oaHid = [];
      sc.traverse(o => { if (o.visible && L.some(x => o.name === x || (x === 'oa-shore' && o.name.startsWith('oa-shore')))) { o.visible = false; window.__oaHid.push(o); } });
      const r0 = sc.children.find(c => c.type === 'Group' && !c.name && c.children.length > 50);
      for (const c of sc.children) if (c.visible && ((L.includes('R0') && c === r0) || (L.includes('ANON') && c !== r0 && !c.name && !c.isLight && c.type !== 'Object3D'))) { c.visible = false; window.__oaHid.push(c); }
      if (window.__oaView) window.__oaView(); else window.__arcade.frame([-6, 2.2, 1], [60, 14, -6]); }, names)])),
  tb1: async () => page.evaluate(() => { const sc = window.__vlDebug.scene; for (const o of window.__oaHid ?? []) o.visible = true; window.__oaHid = [];
    for (const n of ['painted-backdrop', 'painted-landmarks', 'half-garden', 'far-net']) { const o = sc.getObjectByName(n); if (o?.visible) { o.visible = false; window.__oaHid.push(o); } }
    window.__arcade.pose(2.5, -40.2, Math.PI, ...[window.__arcade.snapshot().view].map(v => [v.pitch, v.zoom])[0], Math.PI); }),
  // (seventh pass) the game's own camera where the run put him (run=gate, run=warden), and a view of the place from above it
  pbset: async () => page.evaluate(([pp, zz]) => { window.__oaView = () => window.__arcade.pose(2.5, -27.4, Math.PI, pp, zz, Math.PI); window.__oaView(); }, [P, Z]),
  cur: async () => page.evaluate(() => window.__arcade.frame(null)),
  curhigh: async () => page.evaluate(() => { const p = window.__arcade.snapshot().position; window.__arcade.frame([p.x + 14, p.y + 12, p.z + 14], [p.x, p.y, p.z]); }),
  curback: async () => page.evaluate(([pp, zz]) => { const S = window.__arcade.snapshot(); const p = S.position; window.__arcade.pose(p.x, p.z, (S.view.yaw ?? 0) + Math.PI, pp, zz, (S.view.yaw ?? 0) + Math.PI); }, [P, Z]),
  under: async () => page.evaluate(() => window.__arcade.frame([-5.6, 1.6, -2.4], [30, 20, 2])),
  // (tenth pass) the hanging isles from beside and a little below (their rock bodies), and the lamps' places in the court
  // (tenth pass) the Gate isle by pose (run=gate stopped reaching it after AG1): where the run lands him, facing the arch
  gatepose: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 53.8, 0, p, z, 0), [P, Z]),
  isles: async () => page.evaluate(() => window.__arcade.frame([-40, 2, -96], [-92, 12, -146])),
  lamps: async () => page.evaluate(() => window.__arcade.frame([1.5, 2.0, -3.5], [7.7, 2.4, -11.3])),
  lamps2: async () => page.evaluate(() => window.__arcade.frame([-3.5, 1.9, -2.5], [-7.85, 2.4, 2.85])),
  lean: async () => page.evaluate(() => window.__arcade.frame([6.0, 1.73, .8], [200, 22, -6])),
  rail: async () => page.evaluate(() => window.__arcade.frame([2, 1.7, -4], [80, 6, -40])),
};
const sizes = (arg('sizes', '844x390')).split(',');
const spots = arg('spots', 'first,n,e,s,w,high').split(',');
const out = {};
for (const sz of sizes) {
  const [w, hh] = sz.split('x').map(Number);
  await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(800);
  for (const s of spots) {
    await page.evaluate(() => window.__arcade.frame(null));
    if (!s.startsWith('wx') && !s.startsWith('tb') && !s.startsWith('pb')) await page.evaluate(() => { for (const o of window.__oaHid ?? []) o.visible = true; window.__oaHid = []; });
    await SPOTS[s](); await page.waitForTimeout(400);
    if (arg('live', '')) await page.waitForTimeout(1200);
    await page.screenshot({ path: `${h.OUT}/${s}-${sz}.png` });
    if (arg('pick', '')) for (const xy of arg('pick', '').split(';')) { const [nx, ny] = xy.split(',').map(Number); console.log('OA1 pick', s, xy, JSON.stringify(await page.evaluate(([a, b]) => window.__arcade.pick(a, b), [2 * nx - 1, 1 - 2 * ny]))); }
    if (arg('pick2', '')) for (const xy of arg('pick2', '').split(';')) { const [nx, ny] = xy.split(',').map(Number); console.log('OA1 pick2', s, xy, JSON.stringify(await page.evaluate(([a, b]) => {
      const T = window.__vlCity.THREE, { scene, camera } = window.__vlDebug, rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(a, b), camera);
      const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const hits = rc.intersectObjects(scene.children, true).filter(h => vis(h.object) && !/inward/.test(h.object.name + (h.object.parent?.name ?? '')) && !h.object.material?.isShaderMaterial && h.object.type !== 'Sprite');
      return hits.slice(0, 2).map(h => { const path = []; for (let q = h.object; q && path.length < 5; q = q.parent) path.push(q.name || q.type); const M = h.object.material; return { path, mat: M?.name, type: M?.type, col: M?.color?.getHexString?.(), map: M?.map ? (M.map.image?.src ?? M.map.image?.currentSrc ?? 'img').toString().slice(-40) : null, vc: !!M?.vertexColors, tris: (h.object.geometry?.index?.count ?? h.object.geometry?.attributes?.position?.count ?? 0) / 3 | 0, uuid: h.object.uuid.slice(0, 8), pt: h.point.toArray().map(v => +v.toFixed(1)), d: +h.distance.toFixed(1) }; });
    }, [2 * nx - 1, 1 - 2 * ny]))); }
    // --unproj "nx,ny,d;...": the world point at distance d along the ray through screen fraction (nx, ny)
    if (arg('eval', '') && sz === sizes[0]) console.log('OA1 eval', s, JSON.stringify(await page.evaluate(arg('eval', '')).catch(e => 'eval failed: ' + e.message)).slice(0, +arg('evalmax', '3000')));
    if (arg('unproj', '')) for (const q of arg('unproj', '').split(';')) { const [nx, ny, d] = q.split(',').map(Number); console.log('OA1 unproj', s, sz, q, JSON.stringify(await page.evaluate(([a, b, dd]) => {
      const T = window.__vlCity.THREE, { camera } = window.__vlDebug, rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(a, b), camera);
      return rc.ray.at(dd, new T.Vector3()).toArray().map(v => +v.toFixed(1)); }, [2 * nx - 1, 1 - 2 * ny, d]))); }
    if (arg('wallshare', '')) {
      // the wall's share of the frame: its sheet drawn alone in a flat mask colour, counted
      const share = await page.evaluate(async () => { const W = window.__vlLakeWall; if (!W?.maskShare) return null; return W.maskShare(window.__vlDebug.renderer, window.__vlDebug.scene, window.__vlDebug.camera); });
      out[`${s}-${sz}`] = share; console.log('OA1 wallshare', s, sz, JSON.stringify(share));
    }
  }
}
await page.evaluate(() => window.__arcade.frame(null));
if (arg('census', '')) {
  const c = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, T = window.__vlDebug.THREE, rows = [];
    for (const o of sc.children) {
      let tris = 0, meshes = 0; o.traverse(q => { if (q.isMesh && q.visible) { meshes++; const g = q.geometry; tris += (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3 * (q.isInstancedMesh ? q.count : 1); } });
      rows.push({ name: o.name || o.type, vis: o.visible, kids: o.children.length, meshes, tris: Math.round(tris) });
    }
    return rows;
  });
  writeFileSync(h.OUT + '/census.json', JSON.stringify(c, null, 1));
  console.log('OA1 census', c.length);
}
if (arg('deep', '')) {
  // every visible mesh outside the city: its path, world box, material and triangles (to find what stands where)
  const d = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, T = window.__vlCity?.THREE, rows = []; if (!T) return 'no THREE';
    const box = new T.Box3();
    sc.traverse(o => {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      for (let q = o; q; q = q.parent) { if (!q.visible) return; if (q.userData?.city) return; }
      try { box.setFromObject(o); } catch { return; }
      if (box.isEmpty()) return;
      const path = []; for (let q = o; q && path.length < 4; q = q.parent) if (q.name) path.push(q.name);
      const g = o.geometry, mt = Array.isArray(o.material) ? o.material[0] : o.material;
      const tris = g ? Math.round((g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3 * (o.isInstancedMesh ? o.count : 1)) : 0;
      const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3());
      rows.push({ path: path.join('<'), type: o.type, mat: (mt?.name || mt?.type || '') + ':' + (mt?.color?.getHexString?.() ?? ''), tris, c: c.toArray().map(v => +v.toFixed(1)), s: s.toArray().map(v => +v.toFixed(1)) });
    });
    return rows;
  });
  writeFileSync(h.OUT + '/deep.json', JSON.stringify(d, null, 0).replace(/\},\{/g, '},\n{'));
  console.log('OA1 deep', Array.isArray(d) ? d.length : d);
}
if (arg('time', '')) {
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(800);
  // --timeat <spot>: time at one of the spots instead (sixth pass: the way's stops)
  if (arg('timeat', '')) { await page.evaluate(() => window.__arcade.frame(null)); await SPOTS[arg('timeat', '')](); await page.waitForTimeout(2500); }
  else { await page.evaluate(([p, z]) => window.__arcade.pose(-1.0, 2.6, 0, .2, 4, 0), [P, Z]); await page.waitForTimeout(2500); }
  const g = await page.evaluate(async () => {
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if (!ext) return null;
    const one = async () => { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
      for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
      const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
    for (let i = 0; i < 8; i++) await one();
    const ms = []; for (let i = 0; i < 60; i++) { const x = await one(); if (x !== null) ms.push(x); }
    ms.sort((a, b) => a - b); const ri = r.info.render;
    return ms.length ? { min: +ms[0].toFixed(2), p25: +ms[Math.floor(ms.length * .25)].toFixed(2), median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2), calls: ri.calls, tris: ri.triangles, gl: gl.getParameter(0x1F01) } : null;
  });
  await page.screenshot({ path: `${h.OUT}/time-view.png` });
  console.log('OA1 time', JSON.stringify(g)); out.time = g;
}
// --soak ms: stay in the court (live) that long before the error count
if (arg('soak', '')) { await page.waitForTimeout(+arg('soak', '0')); console.log('OA1 soak', arg('soak', '')); }
out.errors = errs;
writeFileSync(h.OUT + '/oa1.json', JSON.stringify(out, null, 1));
console.log('OA1 errors', errs.length, errs.slice(0, 3).join(' | '));
await h.finish();
