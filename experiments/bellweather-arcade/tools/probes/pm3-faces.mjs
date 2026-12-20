// Task PM3: the children (and any real person by model) seen close in the game: the lens put in front of each face
// (window.__arcade.frame), a picture at rest and in a few of the court's feelings (the open mouth, the laugh, the lids).
//   VL_DRAW=always bash tools/probes/pm3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/pm3/faces --extra "&film=0" --script tools/probes/pm3-faces.mjs [--who child] [--dist .9] [--film 57.4]
export default async (h, page, arg) => {
  const who = arg('who', 'child'), dist = +arg('dist', '.9'), feels = arg('feels', 'rest,asking,beam,laugh,inward').split(','), film = arg('film', '');
  const wait = ms => page.waitForTimeout(ms);
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 120000 });
  if (film) { await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 120000 }); await wait(12000); await page.evaluate(t => window.__vlFilm.seek(+t), film); await wait(1500); }
  else await wait(14000);
  const list = await page.evaluate(w => { const out = []; window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (p && p.root === o && p.who === w) out.push(out.length); }); return out.length; }, who);
  console.log('found', list, who);
  for (let i = 0; i < list; i++) {
    for (const f of feels) {
      const at = await page.evaluate(({ w, i, f, dist }) => {
        const T = window.__vlDebug.THREE; let n = -1, p = null; window.__vlDebug.scene.traverse(o => { const q = o.userData?.person; if (q && q.root === o && q.who === w && ++n === i) p = q; });
        if (!p) return null;
        p.feel(f === 'rest' ? null : f);
        const e = p.eyesAt(new T.Vector3()), fw = new T.Vector3(0, 0, -1).applyQuaternion(p.head.getWorldQuaternion(new T.Quaternion())); fw.y = 0; fw.normalize();
        const cam = e.clone().addScaledVector(fw, dist).add(new T.Vector3(0, .04, 0)), look = e.clone().add(new T.Vector3(0, -.08, 0));
        window.__arcade.frame(cam.toArray(), look.toArray());
        return { name: p.root.name, at: p.root.position.toArray().map(v => +v.toFixed(2)), tint: p.variant?.tint, size: p.variant?.scale };
      }, { w: who, i, f, dist });
      await wait(f === 'rest' ? 1200 : 1600);
      await page.evaluate(() => { /* keep the lens on them while the face settles */ });
      await page.screenshot({ path: `${h.OUT}/${who}${i}-${f}.png` });
      console.log('face', who, i, f, JSON.stringify(at));
    }
  }
  await page.evaluate(() => window.__arcade.frame(null));
};
