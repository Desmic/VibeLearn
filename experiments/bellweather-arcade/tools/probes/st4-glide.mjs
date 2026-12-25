// (task ST4) the glide home, held hard to one side or down: does he, or the lens, pass through rock? VL_CHIP=intel ... --keys a,s   (set down by hand on the still water, so the wait is short)
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: '844x390', query: { film: 0, run: 'wall' } }); const P = g.page;
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 90000); await g.wait(1500);
  for (let n = 0; n < 30 && !(await g.ev(() => !!window.__vlDream.line.isOpen)); n++) { await P.keyboard.press('Enter'); await g.wait(300); }
  await g.say(arg('word', 'red kite')); await g.until('waits', () => window.__vlRun.wall.log.some(x => x.what === 'waits'), 60000); await g.wait(3500);
  for (let i = 0; i < 90 && !(await g.ev(() => window.__vlRun.wall.log.some(x => x.what === 'comes'))); i++) { const w = await g.ev(() => window.__vlPlay.world.bodies.reduce((a, c) => !a || c.id > a.id ? c : a, null)?.obj.position.toArray()); await g.steer(w?.[0] ?? 3.2, w?.[2] ?? -56); }
  await g.until('rides', () => window.__vlWall.phase === 'ride', 40000); g.log('KIND', await g.ev(() => window.__vlWall.kind));
  await g.ev(async () => { const T = await import('three'), d = window.__vlDebug, R = window.__vlWall, solid = [], out = window.__glide = [], r = new T.Raycaster(), was = new T.Vector3(), p = new T.Vector3(), v = new T.Vector3(); r.layers.mask = -1; r.camera = d.camera; R.seat.set(150, -30, -1.6, 6);
    d.scene.traverseVisible(o => { if (o.isMesh && !o.isSkinnedMesh && !o.material.transparent && !o.material.isShaderMaterial && /isle|rock|hall|stone|city:|oa-|shell/.test(o.name)) solid.push(o); });
    const hit = (a, b) => { v.subVectors(b, a); const l = v.length(); if (l < .05) return ''; r.set(a, v.divideScalar(l)); r.far = l; let h = []; try { h = r.intersectObjects(solid, false); } catch { } return h[0]?.object.name ?? ''; };
    let n = 0; const f = () => { if (R.phase === 'ashore') { p.copy(R.seat.pos); p.y += .9; if (n++) out.push([+R.clock?.toFixed?.(2) || 0, ...p.toArray().map(x => +x.toFixed(1)), hit(was, p), hit(p, d.camera.position)]); was.copy(p); } requestAnimationFrame(f); }; f(); });
  await g.until('ashore', () => window.__vlWall.phase === 'ashore', 60000); const keys = arg('keys', 'a').split(',').filter(Boolean); for (const k of keys) await P.keyboard.down(k); let i = 0; while (await g.ev(() => window.__vlWall.active) && i++ < 60) { await g.wait(500); if (i % 2 === 0) await g.still('glide'); } for (const k of keys) await P.keyboard.up(k);
  const o = await g.ev(() => window.__glide); g.log('GLIDE keys', keys.join('+'), 'frames', o.length, 'he through', JSON.stringify(o.filter(x => x[4]).slice(0, 12)), 'lens cut off from him', o.filter(x => x[5]).length, JSON.stringify(o.filter(x => x[5]).filter((x, i) => i % 6 === 0).slice(0, 12))); g.log('PATH', JSON.stringify(o.filter((_, i) => i % 14 === 0).map(x => x.slice(1, 4))));
} catch (e) { console.log('STOPPED', e.message.slice(0, 400)); } finally { await g?.close(); back(); console.log('ST4 GLIDE ENDED'); process.exit(0); }
