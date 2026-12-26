// (task ST4) is one word always ridden the same way? The said thing's box, as city/wall-ride.ts fitThing takes it, sampled while it waits. Logic lane: VL_CHIP=intel
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4', undefined, { logic: true }); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: '844x390', query: { film: 0, run: 'wall' } }));
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 90000); await g.wait(1500);
  for (let n = 0; n < 30 && !(await g.ev(() => !!window.__vlDream.line.isOpen)); n++) { await g.page.keyboard.press('Enter'); await g.wait(300); }
  await g.say(arg('word', 'red kite')); await g.until('waits', () => window.__vlRun.wall.log.some(x => x.what === 'waits'), 60000);
  g.log('KEYS', await g.ev(() => { const b = window.__vlPlay.world.bodies.at(-1); return JSON.stringify([Object.keys(b), Object.keys(b.thing ?? {}), b.props ?? b.thing?.props]); }));
  for (let i = 0; i < 16; i++) { g.log('BOX', await g.ev(() => { const b = window.__vlPlay.world.bodies.at(-1), o = b.obj ?? b.thing?.obj, B = new (window.__vlDebug.scene.getObjectByProperty('isMesh', true).geometry.boundingBox?.constructor ?? Object)(); if (!o) return 'no object';
      o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(), box = B.clone(), one = B.clone(), parts = []; box.makeEmpty();
      o.traverse(c => { if (!c.isMesh || !c.visible || c.material?.blending === 2) return; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); if (c.isInstancedMesh) { c.computeBoundingBox(); one.copy(c.boundingBox); } else one.copy(c.geometry.boundingBox); const own = [one.max.x - one.min.x, one.max.y - one.min.y, one.max.z - one.min.z].map(v => +v.toFixed(2)); box.union(one.applyMatrix4(inv.clone().multiply(c.matrixWorld))); parts.push([c.name || c.type, ...own, one.max.x - one.min.x, one.max.y - one.min.y, one.max.z - one.min.z].map(v => typeof v === 'number' ? +v.toFixed(2) : v)); });
      const d = [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z].map(v => +v.toFixed(2)), s = [...d].sort((a, b) => a - b); return JSON.stringify({ d, thin: +(s[0] / s[1]).toFixed(3), parts: parts.slice(0, 8) }); })); await g.wait(400); }
} catch (e) { console.log('STOPPED', e.message.slice(0, 300)); } finally { await g?.end?.(); await g?.close?.(); back(); console.log('ST4 KITE ENDED'); process.exit(0); }
