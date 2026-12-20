// Task ZC5 r4: where each eye points (EyeL/EyeR world forward) for a few looks, to find why they part.
import { harness } from '../harness.mjs';
const h = await harness({ title: 'ZC5 eyes', outDefault: 'quality/zc5/r4/eyes', tool: 'zc5-eyes', lane: 'art' });
const { page } = h;
await h.open('&title=0&capture=1');
await page.waitForTimeout(3000);
const r = await page.evaluate(async () => {
  const D = window.__vlDebug, z = window.__vlZipV3, rig = D.zipRig, out = [];
  const V = D.camera.position.constructor;
  const fw = n => { const b = rig.bones[n]; const q = b.getWorldQuaternion(D.camera.quaternion.clone()); const f = new V(0, 1, 0).applyQuaternion(q); return [f.x, f.y, f.z].map(v => +v.toFixed(3)); };
  const mesh = []; rig.root.traverse(o => { if (o.isSkinnedMesh && o.name === 'ZipEyes') mesh.push(o); });
  for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1]]) {
    z.act(null); z.express('neutral', .01); z.look(x, y); for (let i = 0; i < 20; i++) window.__arcade.simulate(.05);
    out.push({ look: [x, y], L: fw('EyeL'), R: fw('EyeR'), Lq: rig.bones.EyeL.quaternion.toArray().map(v => +v.toFixed(3)), Rq: rig.bones.EyeR.quaternion.toArray().map(v => +v.toFixed(3)) });
  }
  const sk = mesh[0]?.skeleton; const bi = sk ? sk.bones.map((b, i) => [b.name, i]).filter(([n]) => /Eye/.test(n)) : null;
  return { out, bi, parent: rig.bones.EyeL.parent?.name };
});
console.log(JSON.stringify(r));
await h.finish();
