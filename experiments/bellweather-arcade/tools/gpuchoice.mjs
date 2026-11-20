// Task I2: the Graphics entry for the fast card, for a spoofed Intel and a spoofed NVIDIA card (window.__vlGpu), on
// Windows Chrome (user agent), the launcher download, and the "card changed" toast + re-measure on the next visit.
//   node gpuchoice.mjs <outdir>
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2] ?? '/tmp/claude-0/I-gpu'; fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join('dist', p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const Q = '/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&title=0&story=0&quality=low&voices=0&music=0';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const report = {};
const openSettings = async pg => {
  await pg.evaluate(() => document.getElementById('pause').click()); await pg.waitForTimeout(600);
  await pg.evaluate(() => { const t = [...document.querySelectorAll('.menu-tab,[role=tab]')].find(e => /setting/i.test(e.textContent)); t?.click(); }); await pg.waitForTimeout(400);
};
for (const [key, name] of [['intel', 'Intel(R) UHD Graphics'], ['nvidia', 'NVIDIA GeForce RTX 3060 Laptop GPU']]) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, userAgent: UA, acceptDownloads: true });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(n => { window.__vlGpu = n; }, name);
  await pg.goto(base + Q); await pg.waitForFunction(() => window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 180000 });
  await openSettings(pg);
  // the Graphics box sits low in the Settings tab: bring the card line into view
  await pg.evaluate(() => document.querySelector('.gfx-gpu')?.scrollIntoView({ block: 'center' }));
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(out, `menu-${key}-844.png`) });
  const r = { card: await pg.textContent('.gfx-gpu'), entry: await pg.$('.gpu-fast') ? await pg.textContent('.gpu-fast') : null, errs };
  if (r.entry) {
    await pg.click('.gpu-fast'); await pg.waitForTimeout(300);
    r.panel = await pg.evaluate(() => { const p = document.getElementById('gpu-choice'); return { hidden: p.hidden, link: p.querySelector('.gpu-settings-link')?.getAttribute('href'), steps: [...p.querySelectorAll('li')].map(l => l.textContent), flag: !!p.querySelector('.gpu-copy:not(.gpu-launcher)'), launcher: p.querySelector('.gpu-launcher-text')?.textContent ?? null, text: p.textContent.slice(0, 400) }; });
    for (const [sel, nm] of [['.gpu-settings-link', 'panel-top'], ['.gpu-launcher', 'panel-launcher']]) { await pg.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(out, `${nm}-${key}-844.png`) }); }
    await pg.setViewportSize({ width: 1280, height: 720 }); await pg.waitForTimeout(800);
    await pg.evaluate(() => document.querySelector('.gpu-settings-link')?.scrollIntoView({ block: 'start' })); await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(out, `panel-${key}-1280.png`) });
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 10000 }), pg.click('.gpu-launcher')]);
    const f = path.join(out, 'downloaded-' + dl.suggestedFilename()); await dl.saveAs(f);
    const raw = fs.readFileSync(f, 'utf8'); r.download = { name: dl.suggestedFilename(), crlf: raw.split('\r\n').length - 1, lfOnly: (raw.match(/(?<!\r)\n/g) ?? []).length, sameAsPanel: raw.trimEnd().split('\r\n').join('\n') === r.panel.launcher };
  }
  report[key] = r; await ctx.close();
}
// the next visit on another card: Intel remembered, now NVIDIA → Auto again, measured, and "Now on …" once
{
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, userAgent: UA });
  const pg = await ctx.newPage(); const navs = []; pg.on('framenavigated', f => { if (f === pg.mainFrame()) navs.push(f.url().replace(/^.*render=painted&?/, '')); });
  await pg.goto(base + '/index.html'); await pg.evaluate(() => { localStorage.setItem('bellweather.gpu', 'Intel(R) UHD Graphics'); localStorage.setItem('bellweather.graphics', 'low'); localStorage.setItem('bellweather.graphics.auto2', 'medium'); });
  await pg.addInitScript(() => { window.__vlGpu = 'NVIDIA GeForce RTX 3060 Laptop GPU'; });
  await pg.goto(base + Q.replace('&quality=low', ''));
  let toast = null; const t0 = Date.now();
  while (Date.now() - t0 < 240000 && !toast) { await pg.waitForTimeout(1000); toast = await pg.evaluate(() => document.querySelector('.gpu-toast')?.textContent ?? null).catch(() => null); }
  await pg.screenshot({ path: path.join(out, 'toast-844.png') });
  const after = await pg.evaluate(() => ({ choice: localStorage.getItem('bellweather.graphics'), auto2: localStorage.getItem('bellweather.graphics.auto2'), gpu: localStorage.getItem('bellweather.gpu'), pending: localStorage.getItem('bellweather.gpu.toast'), autoBench: window.__vlAutoBench ?? null }));
  // and the visit after that: no toast, no reload
  await pg.reload(); await pg.waitForFunction(() => window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 180000 }); await pg.waitForTimeout(1500);
  const again = await pg.evaluate(() => !!document.querySelector('.gpu-toast'));
  report.changed = { navs, toast, after, toastOnNextVisit: again };
  await ctx.close();
}
console.log(JSON.stringify(report, null, 1));
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
await b.close(); srv.close();
