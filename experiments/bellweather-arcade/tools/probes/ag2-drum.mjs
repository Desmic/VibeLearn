// Task AG2 part 3: whose is the yellow drum at the making place in the court's first view (quality/oa1/after9/first-*)?
// The first view as oa1-look.mjs takes it (birth [-1.2, 5.6] facing north, the play camera's own pitch and zoom), a still,
// then every hit of a ray through the drum's place (no filtering: sprites and shader materials too), with each hit's
// ancestry, material and colour; then the same still with each suspect hidden in turn.
//   AG2_OUT=quality/ag2/drum-x node tools/probes/pf2look.mjs [--live 1] --viewport 1920x1080 --input mouse --root <build>
//     --out <scratch> --extra "&film=0[&pieces=0|&oa=0]" --wait 12000 --script tools/probes/ag2-drum.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG2_OUT || 'quality/ag2/drum'; mkdirSync(OUT, { recursive: true });
  const snap = await page.evaluate(() => window.__arcade.snapshot()); const P = snap.view.pitch, Z = snap.view.zoom;
  await page.evaluate(() => window.__arcade.frame(null));
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]); await page.waitForTimeout(1600);
  await page.screenshot({ path: OUT + '/first.png' });
  const pts = (process.env.AG2_PTS || '.552,.648;.53,.62;.57,.66').split(';').map(s => s.split(',').map(Number));
  const rows = await page.evaluate(pts => {
    const T = window.__vlDebug.THREE, { scene, camera } = window.__vlDebug, rc = new T.Raycaster(), out = [];
    const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const path = o => { const a = []; for (let q = o; q && q !== scene; q = q.parent) a.push(q.name || q.type); return a.reverse().join('/'); };
    for (const [nx, ny] of pts) { rc.setFromCamera(new T.Vector2(2 * nx - 1, 1 - 2 * ny), camera);
      const hits = rc.intersectObjects(scene.children, true).filter(h => vis(h.object)).slice(0, 12);
      out.push({ at: [nx, ny], hits: hits.map(h => { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return { d: +h.distance.toFixed(2), path: path(h.object), type: h.object.type, mat: m?.type, name: m?.name, col: m?.color ? '#' + m.color.getHexString() : null, emis: m?.emissive ? '#' + m.emissive.getHexString() : null, op: m?.opacity, tr: m?.transparent, blend: m?.blending, layers: h.object.layers.mask, at: h.point.toArray().map(v => +v.toFixed(2)) }; }) }); }
    // and everything (visible) whose box covers the making place's spot, whatever its kind
    const near = []; const c = new T.Vector3(); scene.traverse(o => { if (!o.isMesh && !o.isSprite && !o.isPoints) return; if (!vis(o)) return; const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return; b.getCenter(c); const s = b.getSize(new T.Vector3());
      if (Math.hypot(c.x - .3, c.z - 1.5) < 3.2 && s.length() < 6) near.push([path(o), o.type, (Array.isArray(o.material) ? o.material[0] : o.material)?.type, c.toArray().map(v => +v.toFixed(2)), s.toArray().map(v => +v.toFixed(2))]); });
    return { out, near: near.slice(0, 80) };
  }, pts);
  writeFileSync(OUT + '/hits.json', JSON.stringify(rows, null, 1)); console.log(JSON.stringify(rows.out, null, 0).slice(0, 4000));
};
