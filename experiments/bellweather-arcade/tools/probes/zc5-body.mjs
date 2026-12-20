// Task ZC5 r3: Zip v4's body in the game's light, things turned off one at a time (as built; no colour map; no normal
// map; no living patterns; no rim/fill; all off), at the play camera's 3/4 and close on arms, hands and feet, and from
// behind walking and running. --where court (the morning court, as pf2look opens it) | terrace (the old opening).
//   bash tools/probes/zc5-run.sh tools/probes/zc5-body.mjs --viewport 844x390 --input touch --out <dir> --pics <dir> --where court
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Zip v4 body', outDefault: '/tmp/zc5b', tool: 'zc5-body', lane: 'art' });
const { page } = h; const OUT = arg('pics', '/tmp/zc5b'), WHERE = arg('where', 'court'), P = arg('prefix', WHERE), parts = arg('parts', 'ab,close,back').split(',');
const COURT = '&level=city&city=1&portal=1&hud=world&dream=1&simlife=1&adaptive=0&voices=0&music=0&film=0';
await h.open('&title=0&capture=1' + (WHERE === 'court' ? COURT : '') + arg('extra', ''));
await page.waitForTimeout(WHERE === 'court' ? 12000 : 3000);
await page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.bark,.bubble,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}' });
await page.evaluate(() => window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; }));
const at = await page.evaluate(() => window.__arcade.snapshot().position); const [x, , z] = at;
const sun = await page.evaluate(() => { let L = null; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && !L) L = o; }); L.updateMatrixWorld(true); L.target.updateMatrixWorld(true); const d = L.getWorldPosition(L.position.clone()).sub(L.target.getWorldPosition(L.position.clone())); return Math.atan2(-d.x, -d.z); });
console.log('at', JSON.stringify(at), 'sun yaw', sun.toFixed(2));
// the lens put on a bone at (dist, ang: 0 before him, + toward his right), drawn once
const lens = async (name, dist, ang, bone = 'Chest', dy = 0, fovv = 30) => {
  await page.evaluate(([dist, ang, bone, dy, fovv]) => {
    const D = window.__vlDebug, r = D.zipRig, cam = D.camera, V = cam.position.constructor;
    r.root.updateMatrixWorld(true); const hp = new V(); r.bones[bone].getWorldPosition(hp); hp.y += dy;
    const f = new V(0, 0, -1).applyQuaternion(r.root.getWorldQuaternion(cam.quaternion.clone())); f.y = 0; f.normalize();
    const side = new V(f.z, 0, -f.x); const dir = f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize();
    cam.position.copy(hp).addScaledVector(dir, dist); cam.position.y += .15; const fov = cam.fov; cam.fov = fovv; cam.updateProjectionMatrix(); cam.lookAt(hp);
    D.renderer.render(D.scene, cam); cam.fov = fov; cam.updateProjectionMatrix();
  }, [dist, ang, bone, dy, fovv]);
  await page.screenshot({ path: `${OUT}/${P}-${name}.png`, clip: { x: 0, y: 0, width: 844, height: 390 } });   // (a clip: a whole-page shot draws a frame again)
};
// one switch on the body (and the head, to compare at the neck)
const set = w => page.evaluate(w => {
  const r = window.__vlDebug.zipRig; window.__zc5keep ??= new Map();
  r.root.traverse(m => { if (!m.isSkinnedMesh || !/ZipBody|ZipHead/.test(m.name)) return;
    const K = window.__zc5keep; if (!K.has(m)) K.set(m, { mat: m.material, uv1: m.geometry.attributes.patternField?.array.slice() });
    const k = K.get(m); m.material = k.mat; if (k.uv1) { m.geometry.attributes.patternField.array.set(k.uv1); m.geometry.attributes.patternField.needsUpdate = true; }
    if (w === 'asbuilt') return;
    const M = m.material = k.mat.clone();
    if (w === 'nomap' || w === 'flat') { M.map = null; M.color.set('#e8d6c8'); }
    if (w === 'nonormal' || w === 'flat') M.normalMap = null;
    if (w === 'nopat' || w === 'flat') { const a = m.geometry.attributes.patternField; for (let i = 0; i < a.count; i++) a.array[i * 2] += 50; a.needsUpdate = true; }
    if (w === 'norim' || w === 'flat') { M.onBeforeCompile = () => {}; M.customProgramCacheKey = () => 'zc5-plain-' + w; }
    M.needsUpdate = true; });
}, w);
const face = sun + Math.PI + .6;   // his front lit, the lens on his 3/4
if (parts.includes('ab')) {
  await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f + Math.PI, .14, 3.2, f); window.__arcade.simulate(1.2); window.__vlZipV3.act(null); }, [x, z, face]);
  for (const w of ['asbuilt', 'nomap', 'nonormal', 'nopat', 'norim', 'flat']) { await set(w); await page.evaluate(() => window.__arcade.simulate(.05)); await lens('ab-' + w, 2.4, .5, 'Hips', .25); }
  await set('asbuilt');
  // the same with the low sun behind him (the old terrace's case)
  await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f, .14, 3.2, f + Math.PI); window.__arcade.simulate(.6); }, [x, z, sun]);
  for (const w of ['asbuilt', 'nopat', 'norim', 'nonormal']) { await set(w); await page.evaluate(() => window.__arcade.simulate(.05)); await lens('backlit-' + w, 2.4, .3, 'Hips', .25); }
  await set('asbuilt');
}
if (parts.includes('close')) {
  await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f + Math.PI, .14, 3.2, f); window.__arcade.simulate(1); window.__vlZipV3.act(null); }, [x, z, face]);
  await lens('close-chest', 1.0, .4, 'Chest', .0); await lens('close-armR', .8, 1.1, 'LowerArmR', 0); await lens('close-handR', .5, .9, 'HandR', 0);
  await lens('close-handL', .5, -.9, 'HandL', 0); await lens('close-feet', 1.0, .5, 'FootR', .05); await lens('close-back', 1.1, 3.0, 'Spine', .1);
  await lens('close-thigh', .9, .4, 'UpperLegR', -.1);
}
if (parts.includes('back')) {
  // from behind at the play camera: standing, walking, running (keys held; the camera behind him)
  await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f, .2, 3.4, f); window.__arcade.simulate(.8); }, [x, z, sun + Math.PI]);
  await page.evaluate(() => { document.activeElement?.blur?.(); });   // (the say line keeps the keys otherwise)
  await page.screenshot({ path: `${OUT}/${P}-back-stand.png` });
  await page.keyboard.down('Shift'); await page.keyboard.down('w'); await page.evaluate(() => window.__arcade.simulate(.9)); await page.screenshot({ path: `${OUT}/${P}-back-walk.png` });   // (Shift walks)
  await page.keyboard.up('Shift'); await page.evaluate(() => window.__arcade.simulate(1.4)); await page.screenshot({ path: `${OUT}/${P}-back-run.png` });   // (the keyboard's own pace is his jog)
  await page.keyboard.up('w');
}
h.check('body pictures taken', true, OUT);
await h.finish?.();
