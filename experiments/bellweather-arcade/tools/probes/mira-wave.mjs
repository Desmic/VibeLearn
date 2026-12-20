// Supervisor, 20 Dec: Mira's silent greeting wave in the run (painted-life.ts: her hand greets Zip once when he first
// comes near, though the story speaks for her). Zip is set 7 m off, then 3.5 m off; what she acts is logged each time.
//   VL_DRAW=always AN3_BUILD=1 bash tools/probes/an3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/mira-wave --extra "&film=0" --script tools/probes/mira-wave.mjs
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  const mira = () => page.evaluate(() => { const v = new window.__vlDebug.THREE.Vector3(); let out = null;
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o || o.name !== 'Mira') return; o.getWorldPosition(v);
      out = { x: v.x, z: v.z, yaw: o.rotation.y, acting: p.acting?.name ?? '-', quiet: !!o.userData.quiet }; }); return out; });
  let n = 0; const shot = async name => { const f = `${h.OUT}/w${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); };
  await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 60000 }).catch(() => console.log('NO RUN'));
  await wait(4000);
  const m = await mira(); console.log('mira', JSON.stringify(m)); if (!m) return;
  const fx = -Math.sin(m.yaw), fz = -Math.cos(m.yaw);   // in front of her (people face -z at yaw 0)
  const at = async (d, name) => { const x = m.x + fx * d, z = m.z + fz * d, yaw = Math.atan2(-(m.x - x), -(m.z - z));
    await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .12, 3.6, y), [x, z, yaw]); await wait(500);
    for (let i = 0; i < 5; i++) { await wait(600); await shot(name + i); console.log(name + i, JSON.stringify(await mira())); } };
  await at(7, 'far'); await at(3.5, 'near');
};
