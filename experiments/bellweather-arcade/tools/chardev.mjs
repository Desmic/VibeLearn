// look-dev for characters: load the world once, find the named people (and a few townsfolk), and
// photograph each close up from the front and three-quarters, in the day mood. For judging the
// body kit (authoring/characters) in the game's own light, post and painted shading.
//   VL_QUALITY=high node tools/chardev.mjs --input keyboard --out /tmp/cd [--beat name] (default: the game's start) [--who Name,Name]
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Character look dev', outDefault: '/tmp/cd', tool: 'chardev', lane: 'art' });
const { page } = h;
const beat = arg('beat', '');
await h.open('&capture=1&title=0' + (beat ? '&beat=' + beat : '') + arg('extra', ''));
await page.waitForTimeout(4000);
await page.evaluate(() => document.querySelectorAll('.story-card,.satchel-bar,.hud,.goal-line,#world-label,.speech').forEach(e => e.style.visibility = 'hidden'));
const who = arg('who', '').split(',').filter(Boolean);
// people must not fade out of the shot for standing between the lens and the player
await page.evaluate(() => window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; }));
const found = await page.evaluate(([who]) => {
  const sc = window.__vlDebug.scene, out = [];
  const T = window.__vlDebug.camera.position.constructor;
  sc.traverse(o => {
    if (!o.isSkinnedMesh) return;
    let z = o; while (z) { if (z.userData?.player || z === window.__vlDebug.zipRig?.root) return; z = z.parent; }
    let r = o; while (r.parent && r.parent !== sc && !who.includes(r.name)) r = r.parent;
    const name = who.includes(r.name) ? r.name : null;
    const p = new T(); o.getWorldPosition(p); const q = new T(); r.getWorldDirection(q);
    out.push({ name, uuid: r.uuid, at: [p.x, p.y, p.z], face: [q.x, q.y, q.z], h: r.scale.y });
  });
  return out;
}, [who]);
const pick = [...found.filter(f => f.name), ...found.filter(f => !f.name).slice(0, +arg('folk', 2))];
console.log(found.map(f => (f.name ?? 'folk') + ' ' + f.at.map(v => v.toFixed(1)).join(',')).join('\n'));
console.log('people', found.length, 'shooting', pick.map(p => p.name ?? 'folk').join(', '));
let i = 0;
for (const p of pick) {
  const [x, y, z] = p.at, [fx, , fz] = p.face, n = Math.hypot(fx, fz) || 1;
  // three's getWorldDirection is the +z axis; these characters face their local -z
  const dx = -fx / n, dz = -fz / n;
  for (const [tag, ang, dist, hy] of [['front', 0, 2.6, 1.2], ['three-quarter', .7, 2.6, 1.15], ['face', .3, 1.5, 1.6]]) {
    const c = Math.cos(ang), s = Math.sin(ang), vx = dx * c - dz * s, vz = dx * s + dz * c;
    const cam = [x + vx * dist, y + hy, z + vz * dist], target = [x, y + (tag === 'face' ? 1.6 : 1.0), z];
    await page.evaluate(([cam, target]) => {
      const M = window.__vlMood; if (M) { M.force('day', 1); M.tick(10, { x: cam[0], y: 0, z: cam[2] }, window.__vlDebug.camera); }
      const m = M?.state; if (m?.shade && window.__vlPaintStyle) window.__vlPaintStyle({ shade: m.shade, shadeK: m.shadeK, rim: m.rim, rimK: m.rimK, sunDir: m.sunDir, glowK: m.inscatterK, glow: m.inscatter, hue: m.hue });
      window.__arcade.frame(cam, target);
    }, [cam, target]);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${arg('out', '/tmp/cd')}/${String(i).padStart(2, '0')}-${p.name ?? 'folk'}-${tag}.png`, timeout: 120000 });
  }
  i++;
}
await h.finish();
