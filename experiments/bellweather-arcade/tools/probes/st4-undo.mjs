// (task ST4: this whole file) RING-2, RING-4: the thing that waits is taken back: the ring goes, E does nothing, his next word waits; "bigger" said to that one; and "ride" by its name.
//   VL_LOOK=1 node tools/probes/st4-undo.mjs --root <build>/out --out <folder> --size 1920x1080 [--then "blue boat"] [--ride "ride the boat"]
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, run: 'wall' } })); const P = g.page;
  const S = () => g.ev(() => { let m = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'waiting-mark') m = o; }); return { log: window.__vlRun.wall.log.map(x => x.what).filter(x => !x.startsWith('lens')), ring: !!m?.children.some(c => c.visible), him: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), things: window.__vlPlay.things.map(t => t.word) }; });
  const n = async w => (await S()).log.filter(x => x === w).length, wide = () => g.ev(() => { const d = window.__vlDebug; let m = null; d.scene.traverse(o => { if (o.name === 'waiting-mark') m = o; }); let best = null; const root = window.__vlPlay.things; d.scene.traverse(o => { if (o.name?.startsWith?.('made') || o.userData?.word) { const s = Math.hypot(o.position.x - m.position.x, o.position.y - m.position.y, o.position.z - m.position.z); if (s < 3 && (!best || s < best[0])) best = [s, o.scale.x, o.name || o.userData.word]; } }); return { ring: m.position.toArray().map(v => +v.toFixed(2)), best, n: root.length }; });
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 60000); await g.wait(2500);
  await g.say('red kite'); await g.until('waits', () => window.__vlRun.wall.log.some(x => x.what === 'waits'), 32000); await g.wait(8000); await g.still('waits'); g.log('WAITS', JSON.stringify(await S()));
  await g.say('undo'); for (let i = 0; i < 4; i++) { await g.wait(500); await g.still('undone' + i); } g.log('UNDONE', JSON.stringify(await S()));
  await P.keyboard.press('KeyE'); await g.wait(2500); await g.still('E'); g.log('AFTER E', JSON.stringify(await S()));
  await g.say(arg('then', 'blue kite')); for (let i = 0; i < 30 && (await n('waits')) < 2; i++) await g.wait(1000); await g.wait(8000); await g.still('boat'); g.log('NEXT WORD', JSON.stringify(await S()), JSON.stringify(await wide()));
  await g.say('bigger'); await g.wait(3500); await g.still('bigger'); g.log('BIGGER', JSON.stringify(await S()), JSON.stringify(await wide()));
  await g.say('many'); await g.wait(2500); await g.still('many'); g.log('MANY', JSON.stringify(await S()));
  await g.say(arg('ride', 'ride it')); await g.wait(4000); await g.still('ride'); g.log('RIDE by name', JSON.stringify(await S()), 'on', await g.ev(() => window.__vlWall.active));
} catch (e) { console.error(e); } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST4 UNDO ENDED'); }
