// Task PL4: what stands at the Gate on the run (run through pf2look.mjs --script --extra "&run=gate")
export default async (h, page, arg) => {
  const O = 'quality/pl4', P = arg('prefix', 'g0');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3.5); await shot('a-arrive');
  // what is near the Gate: named groups with meshes within 18 m of Zip, visible
  console.log(JSON.stringify(await page.evaluate(() => {
    const z = window.__arcade.snapshot().position, out = {}, v = new (window.__vlDebug.scene.position.constructor)();
    window.__vlDebug.scene.traverse(o => { if (!o.isMesh && !o.isSprite) return; let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) { vis = false; break; } if (!vis) return;
      o.getWorldPosition(v); if (Math.hypot(v.x - z[0], v.z - z[2]) > 18 || Math.abs(v.y - z[1]) > 12) return;
      const names = []; for (let p = o; p && names.length < 4; p = p.parent) if (p.name) names.push(p.name); const k = names.join('<') || '(unnamed ' + o.type + ')'; out[k] = (out[k] ?? 0) + 1; });
    return { zip: z, near: out }; })));
  await sim(4); await shot('b-asked');
  await page.evaluate(() => { const z = window.__arcade.snapshot().position; window.__arcade.frame([z[0] + 6, z[1] + 5, z[2] + 7], [z[0], z[1] + 1, z[2] - 4]); }); await sim(.1); await shot('c-wide');
  await page.evaluate(() => window.__arcade.frame(null));
  await sim(10); await shot('d-lab');
};
