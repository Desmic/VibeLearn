// (task LD1) The pictures of many strokes drawn on the card against drawn in main memory: how far apart their pixels are.
//   VL_LOOK=1 node tools/probes/ld1-strokes.mjs <build> <out folder>
// Draws each with a build's own out/ modules in the installed Chrome, once with willReadFrequently and once without.
import { writeFileSync, mkdirSync } from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const [root, out] = process.argv.slice(2), back = await takeLock('ld1'); let g; mkdirSync(out, { recursive: true });
try { g = await openGame({ root: root + '/out', out, size: '844x390', query: { film: 0 }, stills: false });
  const r = await g.ev(async () => {
    const S = await import('/src/surfaces.js'), P = await import('/src/city/paint.js?ld1'), gc = HTMLCanvasElement.prototype.getContext, rows = [];
    const draw = async (soft, make) => { HTMLCanvasElement.prototype.getContext = function (k, o) { return gc.call(this, k, k === '2d' ? { ...o, willReadFrequently: soft } : o); };
      try { const c = make(), t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = gc.call(t, '2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); return x.getImageData(0, 0, t.width, t.height).data; } finally { HTMLCanvasElement.prototype.getContext = gc; } };
    for (const [n, f] of [['mineralSurface 117', () => S.mineralSurface(117).image], ['pavingTile', [2047, 2048].map(z => () => P.pavingTile(z).image)[1]]]) { const a = await draw(false, f);
      if (n === 'pavingTile') { const P2 = await import('/src/city/paint.js?again'); f2 = () => P2.pavingTile(2048).image; }
      const b = await draw(true, n === 'pavingTile' ? f2 : f); let max = 0, sum = 0, over = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); sum += d; if (d > max) max = d; if (d > 4) over++; } rows.push([n, a.length, 'largest', max, 'mean', +(sum / a.length).toFixed(3), 'over 4', over]); }
    return rows; var f2; });
  console.log(r); writeFileSync(out + '/strokes.json', JSON.stringify(r)); } catch (e) { console.error(e); } finally { await g?.close(); back(); }
