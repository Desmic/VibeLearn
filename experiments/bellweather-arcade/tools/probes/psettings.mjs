// Task P: the Graphics settings (frame rate, resolution) on a landscape phone and a laptop; choices kept after a reload.
//   flock /tmp/claude-0/game.lock node tools/probes/psettings.mjs <root build dir> <outdir>
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [root, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((qq, r) => { let p = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const base = 'http://localhost:' + srv.address().port;
const Q0 = '/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&title=0&story=0&voices=0&music=0&quality=';
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const res = {}, errs = [];
for (const [name, vp, q, phone, dpr, lazy] of [['phone-844x390', { width: 844, height: 390 }, 'medium', true, 2.75, true], ['laptop-1280x720', { width: 1280, height: 720 }, 'medium', false, 1.5, false]]) {
  const Q = Q0.replace('&quality=', lazy ? '&draw=lazy&quality=' : '&quality=');
  const ctx = await br.newContext({ viewport: vp, hasTouch: phone, isMobile: phone, deviceScaleFactor: dpr });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(String(e)));
  const open = async () => {
    await pg.goto(base + Q + q, { timeout: 300000 });
    await pg.waitForFunction(() => !!window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 300000 });
    await pg.click('#pause'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { const t = [...document.querySelectorAll('[role=tab],button')].find(b => /^Settings$/i.test(b.textContent.trim())); t?.click(); });
    await pg.waitForTimeout(400);
  };
  await open();
  await pg.screenshot({ path: path.join(out, name + '-settings.png') });
  // the rows themselves, scrolled into view
  await pg.evaluate(() => document.querySelector('.gfx-fine')?.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(out, name + '-rows.png') });
  const before = await pg.evaluate(() => ({ cap: window.__vlCap, res: window.__vlRes?.(), slider: (() => { const r = document.querySelector('.gfx-fine input[type=range]'); return r ? { min: r.min, max: r.max, value: r.value, disabled: r.disabled } : null; })(),
    rows: [...document.querySelectorAll('.gfx-fine .setting-row')].map(r => { const b = r.getBoundingClientRect(); return { text: r.textContent.trim().slice(0, 40), w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right) }; }),
    buttons: [...document.querySelectorAll('.setting-choice')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, w: Math.round(r.width), h: Math.round(r.height), on: b.getAttribute('aria-checked') }; }), vw: innerWidth }));
  // choose 60 and a lower resolution (by tapping/clicking the real controls), then reload: both kept
  await pg.locator('.setting-choice', { hasText: '60' }).click();
  const slider = pg.locator('.gfx-fine input[type=range]');
  if (!(await slider.isDisabled())) { await slider.focus(); await pg.keyboard.press('Home'); await pg.keyboard.press('ArrowRight'); }
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(out, name + '-chosen.png') });
  await pg.waitForTimeout(1500);
  const chosen = await pg.evaluate(() => ({ cap: window.__vlCap, res: window.__vlRes?.(), slider: document.querySelector('.gfx-fine input[type=range]')?.value, stored: Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('vl.setting.gfx')).map(k => [k, localStorage.getItem(k)])) }));
  await open();
  const after = await pg.evaluate(() => ({ cap: window.__vlCap, res: window.__vlRes?.(), slider: document.querySelector('.gfx-fine input[type=range]')?.value, on: [...document.querySelectorAll('.setting-choice')].find(b => b.getAttribute('aria-checked') === 'true')?.textContent }));
  res[name] = { before, chosen, afterReload: after };
  console.log(name, JSON.stringify(res[name]));
  await ctx.close();
}
fs.writeFileSync(path.join(out, 'settings.json'), JSON.stringify({ res, errs }, null, 1));
console.log('errors', JSON.stringify(errs.slice(0, 5))); await br.close(); srv.close();
