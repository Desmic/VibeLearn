// Task UI1: the title (its rows, its tears, the settings pressed before and after the city is built, the start) and the pause card (every page). Look run, muted, on the RTX.
//   VL_LOOK=1 node tools/probes/ui1-look.mjs <WxH> [--title | --pause]     build: _scratch_review/ui1/game-a; stills: _scratch_review/ui1/<part>-<w>
import { chromium } from 'playwright'; import { takeLock, openGame, LEVEL } from './lib/player.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const S = 'E:/Projects/VibeLearn/_scratch_review/ui1', root = path.resolve(S + '/game-a/out'), size = process.argv[2] ?? '844x390', [w, h] = size.split('x').map(Number), only = process.argv.includes('--title') ? 'title' : process.argv.includes('--pause') ? 'pause' : null;
process.env.TMP = process.env.TEMP = S + '/tmp'; fs.mkdirSync(S + '/tmp', { recursive: true });
const small = p => p.evaluate(() => [...document.querySelectorAll('#menu button,#menu input,.title-menu button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return [b.id || b.getAttribute('aria-label') || b.textContent.trim().slice(0, 16), Math.round(r.width), Math.round(r.height), Math.round(r.bottom) > innerHeight ? 'BELOW' : '']; }).filter(r => r[1] < 40 || r[2] < 40 || r[3]));
const fit = p => p.evaluate(() => [...document.querySelectorAll('#menu .menu-panel:not([hidden]),#menu .menu-card,.title-monitor')].map(c => [c.id || c.className, c.scrollWidth - c.clientWidth, c.scrollHeight - c.clientHeight]));
const back = await takeLock('ui1');
try {
  if (only !== 'pause') {
    const out = `${S}/title-${w}`; fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) fs.unlinkSync(out + '/' + f);   // (its own stills of the last run)
    const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
    const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    await new Promise(r => srv.listen(0, '127.0.0.1', r));
    const { GAME } = await import(pathToFileURL(path.join(root, 'src/game.js')).href), q = new URLSearchParams(GAME.testEntry); q.delete('film'); for (const [k, v] of Object.entries(LEVEL)) q.set(k, v); q.delete('title');
    const b = await chromium.launch({ headless: false, channel: 'chrome', args: ['--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
    try {
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1200, isMobile: w < 1200 }), p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
      const shot = n => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 });
      await p.goto(`http://127.0.0.1:${srv.address().port}/?${q}`, { waitUntil: 'commit' }); await p.locator('.title-screen [data-act=start]').waitFor({ timeout: 90000 });
      await p.evaluate(() => document.querySelector('.title-menu [data-act=graphics]').click()); await p.waitForTimeout(200); await shot('01-settings-pressed-early');
      await p.waitForFunction(() => !document.getElementById('menu').hidden, null, { timeout: 180000 }); await p.waitForTimeout(900); await shot('02-settings-from-title'); console.log('from title', JSON.stringify([await small(p), await fit(p)]));
      for (let i = 0; i < 30; i++) { await p.keyboard.press('ArrowDown'); if (await p.evaluate(() => document.activeElement.getAttribute('aria-label') === 'Music')) break; } for (let i = 0; i < 7; i++) await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250); await shot('02-settings-music'); await p.locator('#menu label:has(#sound)').click(); await p.waitForTimeout(250); await shot('02-settings-sound-off'); await p.locator('#menu label:has(#sound)').click();
      await p.evaluate(() => document.getElementById('menu-back').click()); await p.waitForTimeout(500); await shot('03-back'); for (let i = 0, k = 0; i < 250 && k < 5; i++) { if (await p.evaluate(() => document.querySelector('.title-screen').classList.contains('watched'))) { await shot('03-eyes-' + k++); await p.waitForTimeout(180); } else await p.waitForTimeout(15); } console.log('rows', JSON.stringify([await small(p), await fit(p)]));
      await p.keyboard.press('ArrowUp'); await p.waitForTimeout(2500); await shot('04-title'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); await shot('05-credits'); await p.keyboard.press('ArrowDown');
      let n = 0, seen = 0; for (const t0 = Date.now(); Date.now() - t0 < 40000 && n < 14;) { const g = await p.evaluate(() => document.querySelector('.title-screen')?.className ?? ''); if (/glitch|watched/.test(g)) { await shot(`06-tear-${String(n++).padStart(2, '0')}${/watched/.test(g) ? '-eyes' : ''}`); if (/watched/.test(g)) seen++; if (seen > 6) break; } else await p.waitForTimeout(15); }
      console.log('tears', n, 'eyes', seen);
      await p.keyboard.press('Enter'); for (let i = 0; i < 26; i++) { await shot(`07-start-${String(i).padStart(2, '0')}`); await p.waitForTimeout(20); }
      await c.close();
      const c2 = await b.newContext({ viewport: { width: w, height: h } }), p2 = await c2.newPage(); await p2.goto(`http://127.0.0.1:${srv.address().port}/?${q}`, { waitUntil: 'commit' }); await p2.locator('.title-screen [data-act=start]').waitFor({ timeout: 90000 }); await p2.waitForTimeout(2500);
      await p2.evaluate(() => { const n = document.querySelector('.title-menu'), x = n.firstElementChild.cloneNode(); x.textContent = 'Continue: the Bell Court'; n.firstElementChild.classList.remove('at'); n.children[0].textContent = 'Start a new training run'; n.prepend(x); }); await p2.screenshot({ path: out + '/08-five.jpg', type: 'jpeg', quality: 88 }); console.log('five', JSON.stringify(await fit(p2)));
    } finally { await b.close(); srv.close(); }
  }
  if (only !== 'title') {
    const out = `${S}/pause-${w}`; fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (f.endsWith('.jpg')) fs.unlinkSync(out + '/' + f);   // (its own stills of the last run)
    const g = await openGame({ root, out, size, query: { film: 0 }, trace: false });
    try {
      const p = g.page, shot = n => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 });
      await g.wait(20000); await p.evaluate(() => document.getElementById('pause').click()); await g.wait(900); await shot('1-game'); g.log('game', await small(p), await fit(p));
      // the pages with the KEYS first (UI1-R3: clicked ones hid that a page reached by keys came up unpainted)
      await p.keyboard.press('ArrowLeft'); for (let i = 2, n = await p.locator('.menu-tab').count(); i <= n; i++) { await p.keyboard.press('ArrowDown'); await g.wait(400); const t = await p.evaluate(() => document.querySelector('.menu-card').dataset.tab); await shot(`${i}-${t}-by-keys`); g.log(t, await small(p), await fit(p)); }
      await p.evaluate(() => document.getElementById('menu-tab-settings').click()); await p.locator('#menu-tab-settings').focus(); await p.keyboard.press('ArrowRight');
      for (let i = 0; i < 20; i++) { await p.keyboard.press('ArrowDown'); if (await p.evaluate(() => document.activeElement.getAttribute('aria-label') === 'Music')) break; }
      for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowLeft'); await g.wait(200); await shot('5-keys-music'); g.log('at', await p.evaluate(() => [document.activeElement.getAttribute('aria-label'), document.activeElement.value]));
      const box = await p.locator('#menu input[aria-label=Voices]').boundingBox(); await p.mouse.click(box.x + box.width * .3, box.y + box.height * .85); await p.locator('#reduced').click(); await p.locator('#sound').click(); await g.wait(300); await shot('6-pointer'); g.log('voices', await p.evaluate(() => [document.querySelector('#menu input[aria-label=Voices]').value, document.getElementById('reduced').checked]));
      await p.keyboard.press('Escape'); await g.wait(600); await shot('7-resumed'); g.log('resumed', await p.evaluate(() => [window.__arcade.snapshot().paused, document.getElementById('menu').hidden]));
    } finally { await g.close(); }
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { back(); }
