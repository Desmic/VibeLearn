// Task ZC1 (part 2): Zip v3 in the game (?zip=v3) or today's Zip (--zip ''), photographed from the same camera places: the play camera at the start, close front and three-quarter, each feeling, the voice taken, an ability's mark, a run and a stop; with his height beside the townspeople, the follow-through's bends and the page's errors.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/zipv3shot.mjs --viewport 844x390 --input touch --out <report dir> --pics quality/zc1 --prefix 20-high-844 [--zip v3|''] [--feelings 1]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Zip v3 look', outDefault: '/tmp/zipv3', tool: 'zipv3shot', lane: 'art' });
const { page } = h;
const OUT = arg('pics', arg('out', '/tmp/zipv3')), P = arg('prefix', 'zip'), zipMode = arg('zip', 'v3'), doFeel = arg('feelings', '1') === '1';
const t0 = Date.now();
await h.open('&title=0&capture=1' + (zipMode ? '&zip=' + zipMode : '') + arg('extra', ''));
await page.waitForTimeout(3000);
await page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}' });
await page.evaluate(() => window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; }));
const info = await page.evaluate(() => {
  const D = window.__vlDebug, sc = D.scene, zr = D.zipRig?.root, Box = D.camera.position.constructor;
  const box = o => { let lo = 1e9, hi = -1e9; o.updateMatrixWorld(true); o.traverse(m => { if (!m.isMesh || !m.visible) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (const y of [b.min.y, b.max.y]) for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) { const v = new Box(x, y, z).applyMatrix4(m.matrixWorld); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } }); return hi - lo; };
  const folk = [];
  sc.traverse(o => { if (!o.isSkinnedMesh) return; let z = o; while (z) { if (z === zr) return; z = z.parent; } let r = o; while (r.parent && r.parent !== sc && !r.parent.isScene && r.parent.type !== 'Scene' && !(r.parent.children.length > 8)) r = r.parent; folk.push(r); });
  // (heights by the head bone over the feet: the people's boxes carry hats, kites and unposed geometry)
  const headH = r => { let hb = null, lo = 1e9; r.updateMatrixWorld(true); r.traverse(o => { if (o.isBone && /^Head$/i.test(o.name) && !hb) hb = o; if (o.isBone && /^Foot/i.test(o.name)) { const v = new Box(); o.getWorldPosition(v); lo = Math.min(lo, v.y); } }); if (!hb) return 0; const v = new Box(); hb.getWorldPosition(v); return v.y - lo; };
  const all = [...new Set(folk)].slice(0, 40).map(r => [r.name || r.type, +box(r).toFixed(3), +headH(r).toFixed(3)]);
  const uniq = all.map(a => a[1]).filter(x => x > .8 && x < 2.6).sort((a, b) => a - b);
  return { zip: zr ? box(zr) : null, folk: uniq, folkMedian: uniq.length ? uniq[uniq.length >> 1] : null, v3: !!window.__vlZipV3, all, zipHead: zr ? headH(zr) : null, at: window.__arcade.snapshot().position };
});
console.log('folk heights', JSON.stringify(info.all));
console.log('head over feet: zip', info.zipHead?.toFixed(3), 'people median', (() => { const a = info.all.map(x => x[2]).filter(x => x > .5).sort((a, b) => a - b); return a.length ? a[a.length >> 1].toFixed(3) + ' ratio ' + (info.zipHead / a[a.length >> 1]).toFixed(3) : null; })());
console.log('heights', JSON.stringify({ zip: info.zip?.toFixed(3), folkMedian: info.folkMedian?.toFixed(3), n: info.folk.length, ratio: info.zip && info.folkMedian ? (info.zip / info.folkMedian).toFixed(3) : null, v3: info.v3 }));
h.check('the asked Zip is in the game', zipMode !== 'v3' || info.v3, JSON.stringify(info.at));
const [x, , z] = info.at;
const shot = async (name, yaw, pitch, zoom, face) => {
  await page.evaluate(([x, z, y, p, zm, f]) => window.__arcade.pose(x, z, y, p, zm, f), [x, z, yaw, pitch, zoom, face]);
  await page.evaluate(() => window.__arcade.simulate(.3));
  await page.screenshot({ path: `${OUT}/${P}-${name}.png` });
};
// the play camera behind him, and close (front, three-quarter); his face toward yaw+pi is toward the lens
const Y = 2.4;
await page.evaluate(() => window.__arcade.simulate(1.5));
await shot('play', Y, .2, 3.4, Y);
await shot('close-front', Y, .06, 1.6, Y + Math.PI);
await shot('close-3q', Y, .1, 1.9, Y + Math.PI - .7);
// (task ZC4) --zc4 1: his expressions side by side (the play camera's distance and the close lens), the first making
// (delight held, the locks thrown and settling), the same framing after the loss, a walk into a run and a turn back
// (from the play camera and from his side), and one frame-time read. The older sections are skipped.
const zc4 = arg('zc4', '0') === '1';
if (info.v3 && zc4) {
  const X = ['neutral', 'delight', 'wonder', 'joke', 'effort', 'loss', 'resolve'];
  for (const n of X) {
    await page.evaluate(n => { window.__vlZipV3.express(n, .3); }, n);
    await page.evaluate(() => window.__arcade.simulate(1.3));
    await shot(`x-${n}-play`, Y, .14, 3.2, Y + Math.PI - .5);
    await shot(`x-${n}-close`, Y, .06, 1.5, Y + Math.PI - .25);
  }
  // a blink at 3 m: the frame in the middle of one
  await page.evaluate(() => { window.__vlZipV3.express('neutral', .2); window.__arcade.simulate(1); });
  // the first making: the play camera behind and to one side of him, his face toward the lens's side
  const framing = async (tag, n, times) => {
    await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 2.4, .16, 3.4, 2.4 + Math.PI - .9), [x, z]);
    await page.evaluate(() => window.__arcade.simulate(1.2));
    await page.evaluate(n => window.__vlZipV3.express(n, .35), n);
    let t = 0;
    for (const at of times) { await page.evaluate(d => window.__arcade.simulate(d), Math.max(.05, at - t)); t = at; await page.screenshot({ path: `${OUT}/${P}-${tag}-t${String(Math.round(at * 100)).padStart(3, '0')}.png` }); }
    return page.evaluate(() => window.__vlZipV3.state());
  };
  const mk = await framing('making', 'delight', [.1, .25, .4, .6, .9, 1.4, 2.4]);
  console.log('making', JSON.stringify({ expr: mk.expression, crown: mk.crown.map(v => +v.toFixed(2)) }));
  const ls = await framing('loss', 'loss', [.5, 1.5, 3.0]);
  console.log('loss', JSON.stringify({ expr: ls.expression }));
  await page.evaluate(() => window.__vlZipV3.express(null, .5));
  // a walk into a run and a turn back: held keys (Shift walks); frames from the play camera and from his side
  await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, 2.4, .2, 3.4, 2.4); window.__arcade.simulate(1); }, [x, z]);
  const legs = [['walk', ['KeyW', 'ShiftLeft', 'Shift'], 1.6], ['run', ['KeyW'], 1.6], ['turn', ['KeyS'], .9]];
  let k = 0;
  for (const [tag, keys, secs] of legs) {
    for (let s2 = 0; s2 < secs - 1e-6; s2 += .15) {
      const sp = await page.evaluate(([keys]) => { const a = window.__vlDebug.zipRig.root.position.clone(); window.__arcade.simulate(.15, { keys }); return window.__vlDebug.zipRig.root.position.distanceTo?.(a) / .15; }, [keys]);
      if (Math.round(s2 / .15) % 2 === 0) {
        await page.screenshot({ path: `${OUT}/${P}-move-${String(k).padStart(2, '0')}-${tag}-play.png` });
        console.log('move', k, tag, 'speed', sp?.toFixed?.(2));
        k++;
      }
    }
  }
  // frame time: rAF intervals for 4 s, drawing every frame
  const ft = await page.evaluate(async () => {
    const A = window.__arcade; const D = window.__vlDebug;
    const ts = []; let last = performance.now();
    await new Promise(res => { const tick = now => { ts.push(now - last); last = now; A.simulate(1 / 60); D.renderer.render(D.scene, D.camera); if (ts.length < 240) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
    const a = ts.slice(20).sort((p, q) => p - q); return { median: a[a.length >> 1], p90: a[Math.floor(a.length * .9)], n: a.length };
  });
  console.log('frame time (rAF, simulate+render each frame)', JSON.stringify(ft));
}
if (info.v3 && doFeel && !zc4) {
  for (const f of ['calm', 'joy', 'curiosity', 'sorrow', 'courage', 'fear']) {
    await page.evaluate(f => window.__vlZipV3.feel(f, .4), f);
    await page.evaluate(() => window.__arcade.simulate(1.0));
    await shot('feel-' + f, Y, .04, 1.6, Y + Math.PI - .5);
  }
  // (task ZC3) the face itself, close: each feeling, the eyes' four turns. The game's camera keeps its distance, so
  // these frames are drawn once from a lens put in front of his face (ang: 0 straight on, + toward his right)
  const faceShot = async (name, _y, _p, dist, ang, bone = 'Head', dy = .12) => {
    await page.evaluate(([dist, ang, bone, dy]) => {
      const D = window.__vlDebug, r = D.zipRig, cam = D.camera, V = cam.position.constructor;
      r.root.updateMatrixWorld(true);
      const h = new V(); r.bones[bone].getWorldPosition(h); h.y += dy;
      const q = r.root.getWorldQuaternion(cam.quaternion.clone());
      const f = new V(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize();         // his front (the file's -Z)
      const side = new V(f.z, 0, -f.x);
      const dir = f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize();
      cam.position.copy(h).addScaledVector(dir, dist); cam.position.y += .02;
      const fov = cam.fov; cam.fov = 30; cam.updateProjectionMatrix(); cam.lookAt(h);
      D.renderer.render(D.scene, cam); cam.fov = fov; cam.updateProjectionMatrix();
    }, [dist, ang, bone, dy]);
    await page.screenshot({ path: `${OUT}/${P}-${name}.png` });
  };
  const FZ = +arg('facedist', '.75');
  for (const f of ['calm', 'joy', 'curiosity', 'sorrow', 'courage', 'surprise']) {
    await page.evaluate(f => window.__vlZipV3.feel(f, .2), f);
    await page.evaluate(() => { window.__vlZipV3.look?.(0, 0); window.__arcade.simulate(1.0); });
    await faceShot('face-' + f, 0, 0, FZ, .3);
  }
  await page.evaluate(() => window.__vlZipV3.feel('calm', .2));
  for (const [n, lx, ly] of [['right', 1, 0], ['left', -1, 0], ['up', 0, 1], ['down', 0, -1]]) {
    await page.evaluate(([lx, ly]) => { window.__vlZipV3.look?.(lx, ly); window.__arcade.simulate(.8); }, [lx, ly]);
    await faceShot('face-look-' + n, 0, 0, FZ, 0);
  }
  await page.evaluate(() => window.__vlZipV3.look?.(null));
  await faceShot('face-3q', 0, 0, FZ * 1.2, .8);
  await faceShot('face-side', 0, 0, FZ * 1.2, -1.57);
  await faceShot('face-back', 0, 0, FZ * 1.4, 3.14);
  await faceShot('face-neck', 0, 0, FZ, -.6);
  await faceShot('hands', 0, 0, 1.1, .35, 'Hips', -.05);
  await faceShot('hand-left', 0, 0, .45, -.9, 'HandL', -.04);
  await page.evaluate(() => { window.__vlZipV3.feel('calm', .4); window.__vlZipV3.voice(true); });
  await page.evaluate(() => window.__arcade.simulate(1.5));
  await shot('voice-taken', Y, .06, 1.6, Y + Math.PI - .3);
  await page.evaluate(() => { window.__vlZipV3.voice(false); window.__vlZipV3.unlock('first-word'); });
  await page.evaluate(() => window.__arcade.simulate(1.5));
  await shot('ability-first-word', Y, .1, 1.9, Y + Math.PI + .9);
  const st = await page.evaluate(() => window.__vlZipV3.state());
  h.check('the voice comes back and the ability stays', !st.muted && st.unlocked.includes('first-word'), JSON.stringify(st.unlocked));
}
// a run and a stop: the crown and the scarf trail the run, then settle
if (info.v3 && !zc4) {
  await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 2.4, .2, 3.4, 2.4), [x, z]);
  const idle = await page.evaluate(() => { window.__arcade.simulate(1.5); return window.__vlZipV3.state(); });
  const run = await page.evaluate(([x, z]) => { window.__arcade.simulate(1.2, { walkTo: [x - 6, z - 6] }); return window.__vlZipV3.state(); }, [x, z]);
  await page.screenshot({ path: `${OUT}/${P}-run.png` });
  const after = await page.evaluate(() => { window.__arcade.simulate(2.5); return window.__vlZipV3.state(); });
  // a walk: the rig driven at a walking pace in place (the stick's light tilt is about 1.3 m/s), framed from the side
  await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, 1.2, .15, 3.0, 2.4); const r = window.__vlDebug.zipRig; for (let i = 0; i < 40; i++) r.update(.05, 1.3, false); window.__arcade.draw?.(); }, [x, z]);
  await page.screenshot({ path: `${OUT}/${P}-walk.png` });
  const mx = a => Math.max(...a).toFixed(3);
  console.log('bends (rad)', JSON.stringify({ idle: { crown: mx(idle.crown), scarf: mx(idle.scarf) }, run: { crown: mx(run.crown), scarf: mx(run.scarf) }, settled: { crown: mx(after.crown), scarf: mx(after.scarf) } }));
  h.check('the scarf answers the breeze at rest', Math.max(...idle.scarf) > .02, mx(idle.scarf));
  h.check('the crown and scarf move with the run', Math.max(...run.scarf) > Math.max(...idle.scarf) || Math.max(...run.crown) > Math.max(...idle.crown) + .01, `${mx(run.scarf)} ${mx(run.crown)}`);
}
const errs = await page.evaluate(() => (window.__vlErrors ?? []).slice?.(0, 5) ?? []);
console.log('took', ((Date.now() - t0) / 1000).toFixed(0), 's; page errors', JSON.stringify(errs));
await h.finish?.();
