// (supervisor, 23 Dec) Can the laptop's second graphics chip (the Intel one) run the level well enough for checks that are about
// what the game DOES and not how it looks? Opens the build once on the chip asked for, straight into play, and prints: which chip
// drew it, how long the load took, frames a second and how fast the game's own clock ran against the wall clock, and one still.
// It takes no game lock: on `intel` it does not touch the RTX's memory. Never a timing of the game: it only answers "usable or not".
//   node tools/probes/sup-chip-try.mjs <build>/out <outdir> [844x390] [low|medium|high] [intel|rtx]
import { chromium } from 'playwright';
import { existsSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [root, out, size = '844x390', quality = 'low', chip = 'intel'] = process.argv.slice(2);
if (!root || !out) { console.error('usage: node tools/probes/sup-chip-try.mjs <build>/out <outdir> [size] [quality] [intel|rtx]'); process.exit(2); }
const folder = path.resolve(root), [width, height] = size.split('x').map(Number), touch = width < 1200, T0 = Date.now();
const secs = () => ((Date.now() - T0) / 1000).toFixed(1);
mkdirSync(out, { recursive: true });
const { GAME } = await import(pathToFileURL(folder + '/src/game.js').href), q = new URLSearchParams(GAME.testEntry.replace(/&sea=0|&grass=0/g, ''));
for (const [k, v] of Object.entries({ quality, level: 'city', city: 1, portal: 1, hud: 'world', dream: 1, title: 0, adaptive: 0, simlife: 1, music: 1, voices: 1, film: 0, trace: 1 })) q.set(k, v);
const pick = chip === 'rtx' ? ['--force_high_performance_gpu'] : ['--force_low_power_gpu'];
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: [...pick, ...(process.env.SUP_NOTHROTTLE ? ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'] : []), '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', ...offlineChromeArgs] });
try {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  await ctx.setOffline(true);
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== 'http://gpu.test') return r.abort(); const f = path.resolve(folder, '.' + (u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname))); return f.startsWith(folder + path.sep) && existsSync(f) && statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  page.on('pageerror', e => console.log(secs(), 'PAGE ERROR', e.message.slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error' || /context (lost|restored)/.test(m.text())) console.log(secs(), 'console:', m.text().slice(0, 200)); });
  await page.addInitScript(() => localStorage.setItem('bellweather.gpuhint', '1'));
  await page.goto('http://gpu.test/?' + q, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__vlPlay && window.__vlRun && window.__vlDebug && document.getElementById('loading')?.hidden, null, { timeout: 300000 });
  const card = await page.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(); return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); });
  console.log(secs(), 'loaded on', card);
  for (const label of ['first 15 s', 'next 15 s', 'third 15 s', 'fourth 15 s', 'fifth 15 s']) {
    const r = await page.evaluate(() => new Promise(done => { const a0 = window.__arcade.snapshot().elapsed, t0 = performance.now(); let n = 0, worst = 0, last = t0; const f = t => { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < 15000) requestAnimationFrame(f); else done({ fps: +(n / ((t - t0) / 1000)).toFixed(1), worstMs: Math.round(worst), gameSecs: +(window.__arcade.snapshot().elapsed - a0).toFixed(1), wallSecs: +((t - t0) / 1000).toFixed(1) }); }; requestAnimationFrame(f); }));
    console.log(secs(), label, JSON.stringify(r));
  }
  await page.screenshot({ path: path.join(out, `chip-${chip}-${quality}-${size}.jpg`), type: 'jpeg', quality: 85 });
  console.log(secs(), 'still saved');
} finally { for (const c of browser.contexts()) await c.close().catch(() => {}); await browser.close().catch(() => {}); console.log(secs(), 'browser closed'); }
