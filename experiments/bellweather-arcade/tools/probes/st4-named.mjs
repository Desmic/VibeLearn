// (task ST4: this whole file) "ride the boat": the thing that waits, meant by its name. Each line of --lines is said in turn; "=n" after it: wait until the n-th thing hangs over the water.
//   VL_LOOK=1 node tools/probes/st4-named.mjs --root <build>/out --out <folder> --size 1920x1080 --lines "red kite=1;ride the boat=2;paint the boat red;ride the boat"
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, run: 'wall' } }));
  // (what waits is found by the ring: the scene's thing nearest to it that is as large as a thing)
  const S = () => g.ev(() => ({ log: window.__vlRun.wall.log.map(x => x.what).filter(x => !/^lens|restless/.test(x)), on: window.__vlWall.active, kind: window.__vlWall.kind, him: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), things: window.__vlPlay.things.map(t => t.word + ' ' + t.at.join(',')), heard: window.__vlPlay.talk?.log?.slice?.(-1)?.map?.(l => [l.said, l.as.do, l.as.target ?? null, l.as.act ?? null]) }));
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 60000); await g.wait(2500);
  for (const L of arg('lines').split(';')) { const [line, n] = L.split('='); await g.say(line); if (n) { for (let i = 0; i < 30 && (await S()).log.filter(x => x === 'waits').length < +n; i++) await g.wait(1000); await g.wait(7000); await g.still(line.replace(/\W+/g, '-')); } else for (let i = 0; i < 4; i++) { await g.wait(900); await g.still(line.replace(/\W+/g, '-') + i); } g.log('SAID', line, JSON.stringify(await S())); }
} catch (e) { console.error(e); } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST4 NAMED ENDED'); }
