// Task DU1: do the three shapes of the tide read apart on a phone? Each at the start of its tell, at the end of it, and as it is about to reach him.
//   VL_LOOK=1 node tools/probes/du1-shapes.mjs --root ../../_scratch_review/du1/game-a/out --out ../../_scratch_review/du1/shapes [--size 844x390]
// The player's own camera, no still is posed but the tide's place in its run is set by the script (REMOTE). Ends with one JPEG sheet, 3 x 3.
import { openGame, takeLock } from './lib/player.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const size = arg('size', '844x390'), sheet = resolve(arg('sheet', `quality/du1/shapes-${size}.jpg`)), back = await takeLock('du1'); let g;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size, query: { film: 0, music: 0, voices: 0, pf3: 'seal', contest: 1, zip: 'v5' } });
  await g.until('past the pool', () => window.__vlPlay.phase === 'words' && window.__arcade.snapshot().position[2] < -30, 90000);
  const shut = () => g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); }); await shut();
  await g.goTo(2.5, -42.6, 40000); await shut(); await g.face(2.5, -47); await g.wait(1500); await g.note('on the paving');
  await g.ev(() => { window.__vlPlay.contest.byHand = true; }); const files = [], parts = [['gather', .45], ['gather', 1], ['run', .5]];   // (task DU1)
  for (const [id, height] of [['low', 0], ['high', 2.5], ['pull', 0]]) for (const [part, k] of parts) {
    g.log('REMOTE the tide is put at', id, part, k); await g.ev(a => window.__vlPlay.contest.tide.set(a), { id, part, k, height }); await g.wait(900); const s = await g.still(`${id}-${part}-${k}`); files.push([`${id}: ${part === 'gather' ? k < 1 ? 'the tell begins' : 'the tell is whole' : 'it comes'}`, s.file]); }
  await g.ev(() => window.__vlPlay.contest.tide.set(null));
  // the sheet, put together in the browser that is open anyway
  const p = await g.page.context().newPage(), w = size === '844x390' ? 633 : 640, [sw, sh] = size.split('x').map(Number), h = Math.round(w * sh / sw);
  await p.setViewportSize({ width: w * 3, height: (h + 22) * 3 }); await p.setContent(`<meta name="viewport" content="width=device-width"><body style="margin:0;background:#111;color:#eee;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,${w}px)">${files.map(([n, f]) => `<div><div style="height:22px">${n}</div><img width=${w} height=${h} style="display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}"></div>`).join('')}`);
  await p.waitForTimeout(500); mkdirSync(dirname(sheet), { recursive: true }); writeFileSync(sheet, await p.screenshot({ type: 'jpeg', quality: 86 })); await p.close(); g.log('SHEET', sheet);
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('DU1 SHAPES ENDED', process.exitCode ?? 0); }
