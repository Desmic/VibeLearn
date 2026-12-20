// Task AN4: which people's bones go NaN, and when (a quick check)
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms);
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 90000 }).catch(() => console.log('NO RUN'));
  if (arg('far', '')) await page.evaluate(() => { window.__arcade.pose(-1.3, -7.4, 0, .12, 4.6, 0); window.__arcade.frame([-1.3, 1.7, -7.4], [-1.3, 1.0, -10.9]); });
  for (let i = 0; i < +arg('n', '12'); i++) {
    const r = await page.evaluate(() => { const out = [], v = new window.__vlDebug.THREE.Vector3();
      window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o) return;
        const bad = Object.entries(p.bones ?? {}).filter(([, b]) => !Number.isFinite(b.quaternion.x + b.quaternion.w + b.position.x + b.position.y)).map(([n]) => n);
        p.head?.getWorldPosition(v);
        if (bad.length || !Number.isFinite(v.x) || !Number.isFinite(o.position.x)) out.push(`${p.who}@${o.position.x.toFixed(1)},${o.position.z.toFixed(1)} ${p.acting?.name}+${p.overing ?? ''} root ${o.position.y} bad ${bad.slice(0, 24).join(',')} n${bad.length} scale ${o.scale.x}`); });
      return out; });
    console.log(i, JSON.stringify(r)); if (r.length && arg('stop', '')) break; await wait(3000);
  }
};
