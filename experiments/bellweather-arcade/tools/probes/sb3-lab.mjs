// Task SB3: how large the lab's lines stand at a size (from gt1-end.mjs --gate). A still every 1.5 s while the lab plays.
// VL_PART=voices (or 844x390): the Warden's scene instead, a still every .45 s while the voices are taken.
//   VL_LOOK=1 node tools/probes/sb3-lab.mjs <build root> <out dir> <size>
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, readFileSync } from 'node:fs'; import { stripTypeScriptTypes } from 'node:module';
const [root, out, size = '1920x1080'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const voices = process.env.VL_PART === 'voices' || size === '844x390';
const back = await takeLock('sb3'); let g = null;
try {
  g = await openGame({ root, out, size, query: { film: 0, run: voices ? 'warden' : 'gate' } });
  if (voices) {
    await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); const t0 = Date.now(); let n = 0; await g.wait(38000);
    while (Date.now() - t0 < 130000 && await g.ev(() => window.__vlRun.phase === 'scene')) { await g.page.screenshot({ path: `${out}/v-${String(n++).padStart(2, '0')}-s${((Date.now() - t0) / 1000).toFixed(1)}.jpg`, type: 'jpeg', quality: 86 }); await g.wait(450); }
    g.log('voices', n);
  } else {
  let n = 0, seen = 0; const t0 = Date.now();
  while (Date.now() - t0 < 110000) {
    const r = await g.ev(() => { const l = window.__vlLab, ps = [...document.querySelectorAll('.vl-lab-text p')].filter(e => +getComputedStyle(e).opacity > .5); return { on: !!l?.playing, t: l?.t ?? 0, px: ps[0] ? getComputedStyle(ps[0]).fontSize : '', lines: ps.map(e => [e.textContent.slice(0, 40), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().right), Math.round(e.getBoundingClientRect().top)]) }; });
    if (r.on) { seen++; g.log(JSON.stringify(r)); await g.page.screenshot({ path: `${out}/l-${String(n++).padStart(2, '0')}-t${r.t.toFixed(1)}.jpg`, type: 'jpeg', quality: 88 }); } else if (seen) break;
    await g.wait(1500);
  }
  // the marks as src/kit/marks.ts draws them, on the court's bright teal, cream and red, at 40 px and 80 px (no game needed for them)
  const js = stripTypeScriptTypes(readFileSync('src/kit/marks.ts', 'utf8').replace(/^import .*$/gm, '').replace(/export function/g, 'function'));
  await g.ev(js => { const f = new Function('T', js + '; return markTexture;')({ CanvasTexture: class { constructor(c) { this.image = c; } }, SRGBColorSpace: '' });
    const c = document.createElement('canvas'); c.width = 844; c.height = 260; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; const x = c.getContext('2d'); [['#19a7b5', 0], ['#f3e3c6', 281], ['#c8342f', 562]].forEach(([col, at]) => { x.fillStyle = col; x.fillRect(at, 0, 282, 260);
      ['wingless', 'short', 'sink'].forEach((n, i) => { const im = f(n).image; x.drawImage(im, at + 6 + i * 92, 20, 80, 80); x.drawImage(im, at + 26 + i * 92, 150, 40, 40); }); }); document.body.append(c); }, js);
  await g.page.screenshot({ path: `${out}/marks.jpg`, type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 844, height: 260 } });
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { try { await g?.close(); } finally { await back?.(); } }
