// Task ZF1 (from zc5-shot.mjs): delight, joke and wonder close on his face. Was: Task ZC5: Zip v4 (the default; --zip v3 for v3) in the game: the play camera, close front and three-quarter, the seven
// expressions on a close lens put before his face (and at the play camera's distance), a blink caught, the eyes' turns,
// a walk into a run, and one frame-time read.
//   bash tools/probes/zc5-run.sh node tools/probes/zc5-shot.mjs --viewport 844x390 --input touch --out <dir> --pics quality/zc5 --prefix v4 [--zip v3]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Zip v4 look', outDefault: '/tmp/zc5', tool: 'zc5-shot', lane: 'art' });
const { page } = h;
const OUT = arg('pics', arg('out', '/tmp/zc5')), P = arg('prefix', 'v4'), zipMode = arg('zip', ''), parts = arg('parts', 'play,expr,eyes,move,time').split(',');
const t0 = Date.now();
await h.open('&title=0&capture=1' + (zipMode ? '&zip=' + zipMode : '') + arg('extra', ''));
await page.waitForTimeout(3000);
await page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}' });
await page.evaluate(() => window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; }));
const info = await page.evaluate(() => {
  const D = window.__vlDebug, r = D.zipRig; const names = []; r?.root.traverse(o => { if (o.isSkinnedMesh) names.push(o.name + ':' + o.geometry.index.count / 3); });
  return { v3: !!window.__vlZipV3, at: window.__arcade.snapshot().position, meshes: names, renderer: D.renderer.getContext().getParameter(0x1F01) };
});
console.log('zip', JSON.stringify(info));
console.log('gpu', await page.evaluate(() => { const g = window.__vlDebug.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'no ext'; }));
h.check('a v3-family Zip is in the game', info.v3, JSON.stringify(info.meshes));
const [x, , z] = info.at;
const shot = async (name, yaw, pitch, zoom, face) => {
  await page.evaluate(([x, z, y, p, zm, f]) => window.__arcade.pose(x, z, y, p, zm, f), [x, z, yaw, pitch, zoom, face]);
  await page.evaluate(() => window.__arcade.simulate(.3));
  await page.screenshot({ path: `${OUT}/${P}-${name}.png` });
};
// a lens put before his face (ang: 0 straight on, + toward his right), drawn once
const faceShot = async (name, dist, ang, bone = 'Head', dy = .1, clip = null) => {
  await page.evaluate(([dist, ang, bone, dy]) => {
    const D = window.__vlDebug, r = D.zipRig, cam = D.camera, V = cam.position.constructor;
    r.root.updateMatrixWorld(true);
    const h = new V(); r.bones[bone].getWorldPosition(h); h.y += dy;
    const q = r.root.getWorldQuaternion(cam.quaternion.clone());
    const f = new V(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize();
    const side = new V(f.z, 0, -f.x);
    const dir = f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize();
    cam.position.copy(h).addScaledVector(dir, dist); cam.position.y += .02;
    const fov = cam.fov; cam.fov = 30; cam.updateProjectionMatrix(); cam.lookAt(h);
    D.renderer.render(D.scene, cam); cam.fov = fov; cam.updateProjectionMatrix();
  }, [dist, ang, bone, dy]);
  await page.screenshot({ path: `${OUT}/${P}-${name}.png`, ...(clip ? { clip } : {}) });
};
const x0 = x, z0 = z;
// his face toward the sun for the close pictures (the sun behind him washes the face out)
const sun = await page.evaluate(() => { let L = null; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && !L) L = o; }); if (!L) return null; L.updateMatrixWorld(true); L.target.updateMatrixWorld(true); const a = L.getWorldPosition(L.position.clone()), b = L.target.getWorldPosition(L.position.clone()); const d = a.sub(b); return [d.x, d.y, d.z]; });
const FACE_SUN = sun ? Math.atan2(-sun[0], -sun[2]) + +arg('sunoff', '.5') : Y + Math.PI - .5;
const sunPose = async () => { await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f + Math.PI, .14, 3.2, f); window.__arcade.simulate(.5); }, [x, z, FACE_SUN]);
  const fr = await page.evaluate(() => { const r = window.__vlDebug.zipRig.root, V = r.position.constructor; const f = new V(0, 0, -1).applyQuaternion(r.getWorldQuaternion(window.__vlDebug.camera.quaternion.clone())); return [f.x, f.z].map(v => +v.toFixed(2)); });
  console.log('sun', JSON.stringify(sun?.map(v => +v.toFixed(2))), 'his front', JSON.stringify(fr)); };

await sunPose();
for (const n of ['neutral', 'delight', 'joke', 'wonder']) {
  await page.evaluate(n => { window.__vlZipV3.act(null); window.__vlZipV3.express(n, .3); window.__vlZipV3.look?.(null); }, n);
  await page.evaluate(() => window.__arcade.simulate(2));
  await faceShot(`x-${n}`, .62, .35, 'Head', .02);
}
await h.finish();
