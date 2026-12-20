// Task ZC5: Zip v4 (the default; --zip v3 for v3) in the game: the play camera, close front and three-quarter, the seven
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
const Y = 2.4, FACE = { x: 272, y: 0, width: 300, height: 390 };
if (parts.includes('play')) {
  await page.evaluate(() => window.__arcade.simulate(1.5));
  await shot('play', Y, .2, 3.4, Y);
  await shot('close-front', Y, .06, 1.6, Y + Math.PI);
  await shot('close-3q', Y, .1, 1.9, Y + Math.PI - .7);
  await faceShot('body-front', 2.6, 0, 'Hips', .0);
  await faceShot('body-side', 2.6, 1.57, 'Hips', .0);
}
// his face toward the sun for the close pictures (the sun behind him washes the face out)
const sun = await page.evaluate(() => { let L = null; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && !L) L = o; }); if (!L) return null; L.updateMatrixWorld(true); L.target.updateMatrixWorld(true); const a = L.getWorldPosition(L.position.clone()), b = L.target.getWorldPosition(L.position.clone()); const d = a.sub(b); return [d.x, d.y, d.z]; });
const FACE_SUN = sun ? Math.atan2(-sun[0], -sun[2]) + +arg('sunoff', '.5') : Y + Math.PI - .5;
const sunPose = async () => { await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f + Math.PI, .14, 3.2, f); window.__arcade.simulate(.5); }, [x, z, FACE_SUN]);
  const fr = await page.evaluate(() => { const r = window.__vlDebug.zipRig.root, V = r.position.constructor; const f = new V(0, 0, -1).applyQuaternion(r.getWorldQuaternion(window.__vlDebug.camera.quaternion.clone())); return [f.x, f.z].map(v => +v.toFixed(2)); });
  console.log('sun', JSON.stringify(sun?.map(v => +v.toFixed(2))), 'his front', JSON.stringify(fr)); };
if (parts.includes('expr')) {
  await sunPose();
  for (const n of ['neutral', 'delight', 'wonder', 'joke', 'effort', 'loss', 'resolve']) {
    // (r2) no acting clip over the face: the idle's gesture stopped before each one
    await page.evaluate(n => { window.__vlZipV3.act(null); window.__vlZipV3.express(n, .3); window.__vlZipV3.look?.(null); }, n);
    await page.evaluate(() => window.__arcade.simulate(1.3));
    await faceShot(`x-${n}`, .62, .25, 'Head', .1, FACE);
    if (n === 'wonder') for (const t of [.4, 1.2]) { await page.evaluate(t => window.__arcade.simulate(t), t); await faceShot(`x-wonder-${t * 10}`, .62, .25, 'Head', .1, FACE); }
    if (n === 'effort' || n === 'resolve') await faceShot(`x-${n}-side`, .8, 1.2, 'Head', .05, FACE);
  }
  await faceShot('side-l', .8, -1.57, 'Head', .1, FACE); await faceShot('side-r', .8, 1.57, 'Head', .1, FACE);
  await page.evaluate(() => window.__vlZipV3.express(null, .3));
}
// (r2) the recorded reactions placed from AN3 (bow, startle, getup), at a near play camera, in the game (not the stage)
if (parts.includes('react')) {
  for (const r of ['bow', 'startle', 'getup']) {
    await page.evaluate(() => { const z = window.__vlZipV3; z.act(null); z.express(null); });
    await page.evaluate(([x, z, Y]) => { window.__arcade.pose(x, z, Y, .15, 3.0, Y + 1.2); window.__arcade.simulate(1); }, [x, z, Y]);
    await page.evaluate(r => window.__vlZipV3.react(r), r);
    await page.waitForTimeout(4000);   // (the file's fetch)
    for (const t of [0, .5, 1, 1.5, 2.5]) { await page.evaluate(d => window.__arcade.simulate(d), t === 0 ? .05 : t === .5 ? .45 : t === 2.5 ? 1 : .5); await page.screenshot({ path: `${OUT}/${P}-r-${r}-${t * 10}.png` }); }
    console.log('react', r, JSON.stringify(await page.evaluate(() => window.__vlZipV3.state().acting)));
  }
}
// (r2) the mouth's own shapes through the lip map (open at 1), close
if (parts.includes('mouth')) {
  await sunPose();
  for (const [n, w] of [['open', { open: 1 }], ['ee', { wide: 1, teeth: .3, open: .2 }], ['round', { round: 1, open: .15 }], ['fv', { teeth: 1 }], ['closed', { closed: 1 }]]) {
    await page.evaluate(w => { const z = window.__vlZipV3; z.act(null); z.express('neutral', .1); z.mouth({ open: 0, wide: 0, round: 0, closed: 0, teeth: 0, ...w }); }, w);
    await page.evaluate(() => window.__arcade.simulate(.6));
    await faceShot('m-' + n, .45, .15, 'Head', .05, FACE);
  }
  await page.evaluate(() => window.__vlZipV3.mouth(null));
}
if (parts.includes('eyes')) {
  await sunPose(); await page.evaluate(() => { window.__vlZipV3.feel('calm', .2); window.__vlZipV3.express('neutral', .2); window.__arcade.simulate(1); });
  for (const [n, lx, ly] of [['ahead', 0, 0], ['right', 1, 0], ['left', -1, 0], ['up', 0, 1], ['down', 0, -1], ['half-right', .4, 0]]) {
    await page.evaluate(([lx, ly]) => { window.__vlZipV3.look?.(lx, ly); window.__arcade.simulate(.8); }, [lx, ly]);
    await faceShot('look-' + n, .62, 0, 'Head', .1, FACE);
  }
  await page.evaluate(() => window.__vlZipV3.look?.(null));
  // a blink: step until the lids are shut
  for (let i = 0; i < 12; i++) { await page.evaluate(() => window.__arcade.simulate(.04)); if (i % 3 === 0) await faceShot('blink-' + i, .62, .2, 'Head', .1, FACE); }
  await faceShot('face-side', .8, -1.57, 'Head', .1, FACE);
  await faceShot('face-back', .9, 3.14, 'Head', .1, FACE);
  await faceShot('hands', 1.1, .35, 'Hips', -.05);
}
// the Warden's taking: his voice taken (lips pressed, the flinch, the ring dimmed), close and at the play camera
if (parts.includes('voice')) {
  await sunPose(); await page.evaluate(() => { window.__vlZipV3.express(null, .2); window.__vlZipV3.feel('calm', .2); window.__arcade.simulate(1); window.__vlZipV3.voice(true); });
  for (const t of [.15, .35, .7, 1.5]) { await page.evaluate(d => window.__arcade.simulate(d), t === .15 ? .15 : t - (t === .35 ? .15 : t === .7 ? .35 : .7)); await faceShot('taken-' + Math.round(t * 100), 1.1, .3, 'Chest', .2); }
  await page.evaluate(() => window.__vlZipV3.feel('sorrow', .6)); await page.evaluate(() => window.__arcade.simulate(1.5)); await faceShot('taken-sorrow', .62, .25, 'Head', .1, FACE);
  await page.evaluate(() => { window.__vlZipV3.voice(false); window.__vlZipV3.feel('calm', .3); window.__arcade.simulate(1); });
}
if (parts.includes('move')) {
  await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, 2.4, .2, 3.4, 2.4); window.__arcade.simulate(1); }, [x, z]);
  const legs = [['walk', ['KeyW', 'ShiftLeft', 'Shift'], 1.6], ['run', ['KeyW'], 1.6], ['turn', ['KeyS'], .9]];
  let k = 0;
  for (const [tag, keys, secs] of legs) for (let s2 = 0; s2 < secs - 1e-6; s2 += .15) {
    await page.evaluate(([keys]) => window.__arcade.simulate(.15, { keys }), [keys]);
    if (Math.round(s2 / .15) % 3 === 0) { await page.screenshot({ path: `${OUT}/${P}-move-${String(k).padStart(2, '0')}-${tag}.png` }); k++; }
  }
}
if (parts.includes('time')) {
  const ft = await page.evaluate(async () => {
    const A = window.__arcade; const D = window.__vlDebug;
    const ts = []; let last = performance.now();
    await new Promise(res => { const tick = now => { ts.push(now - last); last = now; A.simulate(1 / 60); D.renderer.render(D.scene, D.camera); if (ts.length < 240) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
    const a = ts.slice(20).sort((p, q) => p - q); return { median: a[a.length >> 1], p90: a[Math.floor(a.length * .9)], n: a.length };
  });
  console.log('frame time (rAF, simulate+render each frame)', JSON.stringify(ft));
}
const errs = await page.evaluate(() => (window.__vlErrors ?? []).slice?.(0, 5) ?? []);
console.log('took', ((Date.now() - t0) / 1000).toFixed(0), 's; page errors', JSON.stringify(errs));
await h.finish?.();
