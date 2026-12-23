// (task PH1, follow-up) The hosted level when Auto is chosen and when something does not load. Served from this computer in a subfolder.
//   VL_LOOK: node tools/lock.mjs look ph1 -- node tools/probes/ph1-f2.mjs <hosted copy> <out>        both sizes, on the RTX
//   logic:   node tools/lock.mjs logic ph1 -- node tools/probes/ph1-f2.mjs <hosted copy> <out>       844x390 only
import http from 'node:http'; import { chromium } from 'playwright'; import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'; import path from 'node:path';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [copy, out] = process.argv.slice(2), root = path.resolve(copy), at = '/some/folder/', intel = process.env.VL_CHIP === 'intel', sleep = ms => new Promise(r => setTimeout(r, ms)), T0 = Date.now();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
mkdirSync(out, { recursive: true }); const log = (...a) => { const s = `${((Date.now() - T0) / 1000).toFixed(1).padStart(6)} ${a.join(' ')}`; console.log(s); appendFileSync(out + '/f2-log.txt', s + '\n'); };
const s = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, p.endsWith('/') ? 'index.html' : p.slice(at.length));
  if (!p.startsWith(at) || !f.startsWith(root + path.sep) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(d => s.listen(0, '127.0.0.2', d)); const url = `http://127.0.0.2:${s.address().port}${at}`;
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: [intel ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--no-default-browser-check',
  ...offlineChromeArgs.filter(a => !a.startsWith('--host-resolver-rules')), '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.2'] });
const SAID = () => { const l = document.getElementById('loading'); return { held: l?.dataset.held ?? null, hidden: l?.hidden, monitor: !!l?.querySelector('.no-picture'), text: l && !l.hidden ? l.innerText.replace(/\s+/g, ' ').trim() : '' }; };
async function visit(name, size, { hash = '', saved = null, block = null, init = null, mouse = false, at: where = url }, then) {
  const [width, height] = size.split('x').map(Number), touch = width < 1200 && !mouse, ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height }, screen: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(); page.setDefaultTimeout(180000);
  const logged = []; page.on('console', m => { if (m.type() === 'error') logged.push(m.text().slice(0, 160)); }); page.on('pageerror', e => logged.push('page error: ' + e.message.slice(0, 140)));
  if (saved) await page.addInitScript(v => { if (!sessionStorage.set) { sessionStorage.set = 1; localStorage.setItem('bellweather.graphics', v); } }, saved); if (init) await page.addInitScript(init); if (block) await page.route(block, r => r.abort());
  try { await page.goto(where + hash, { waitUntil: 'domcontentloaded' }); await then(page, async n => { const f = `${out}/f2-${n}-${size}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); log('still', path.basename(f)); }, logged); } catch (e) { log('STOPPED', name, size, e.message.slice(0, 200)); }
  await ctx.close(); await sleep(500);
}
const quality = page => page.evaluate(async () => { const m = await import('./src/quality.js'), q = m.quality(); return JSON.stringify({ choice: q.choice, tier: q.tier, hash: location.hash }); }), loaded = page => page.waitForFunction(() => window.__vlDebug && document.getElementById('loading')?.hidden, null, { timeout: 240000 });
const failed = (name, wait = '.no-picture') => async (page, still, logged) => { await page.waitForFunction(w => document.querySelector(w)?.checkVisibility(), wait, { timeout: 240000 }); await sleep(1200); log(name, JSON.stringify(await page.evaluate(SAID)), '| console:', logged.find(x => /could not start/.test(x)) ?? logged.at(-1)); await still(name);
  if (name === 'game-blocked') { await page.unroute('**/src/main.js'); const again = page.waitForNavigation(); await page.locator('#loading').click(); await again; await page.waitForSelector('.title-menu button', { state: 'visible' }); log(name, 'a touch on it opened the game again: the title is up'); } };
if (process.env.F2_ONLY === 'lost') {   // nothing of the game arrives: the phone link (PH1-R19), before and after a touch, and the hosted page (PH1-R21). PH1_BUILT: a vite build
  const { makeServer } = await import('../serve-phone.mjs'), ph = makeServer(process.env.PH1_BUILT ?? 'phone/here/dist'); await new Promise(d => ph.listen(0, '127.0.0.2', d));
  const main = /\/assets\/index-[^/]*\.js$/;
  await visit('phone-lost', '844x390', { at: `http://127.0.0.2:${ph.address().port}/`, block: main }, async (page, still) => { await page.waitForSelector('#loading[data-held]'); await sleep(800); log('phone, main file blocked', JSON.stringify(await page.evaluate(SAID))); await still('phone-lost');
    await page.unroute(main); const again = page.waitForNavigation(); await page.touchscreen.tap(600, 300); await again; await page.waitForSelector('.title-menu button', { state: 'visible' }); await sleep(1500); log('phone, a touch anywhere: the title is up'); await still('phone-again'); });
  for (const size of ['844x390', '1920x1080']) await visit('all', size, { block: /\/src\// }, failed('all-blocked', '#loading[data-held]'));
  await browser.close(); for (const x of [s, ph]) { x.close(); x.closeAllConnections(); } process.exit(0);
}
if (process.env.F2_ONLY === 'city') {   // the town's own files gone: the game does not call that a failure (PH1-D5)
  await visit('city', '844x390', { hash: '#quality=low', block: /\/city\/[^?]*\.(txt|jpg|json)$/ }, async (page, still, logged) => {
    await page.locator('.title-menu button').first().tap(); await page.waitForFunction(() => window.__vlRun?.playT > 3 || document.querySelector('.no-picture')?.checkVisibility(), null, { timeout: 300000 });
    log('town gone', JSON.stringify(await page.evaluate(SAID)), 'play', await page.evaluate(() => window.__vlRun?.playT), '| console:', logged.filter(x => !/Failed to load resource/.test(x)).slice(0, 4).join(' || ')); await still('town-gone'); });
  await browser.close(); s.close(); s.closeAllConnections(); process.exit(0);
}
if (process.env.F2_ONLY === 'auto') {   // the game's whole way from Auto to High, by itself, with the card's timer made to say 1 ms
  await visit('auto', '844x390', { mouse: true, hash: '#level&quality=auto&auto=measure', saved: 'auto', init: () => { const g = WebGL2RenderingContext.prototype.getQueryParameter; WebGL2RenderingContext.prototype.getQueryParameter = function (q, k) { return k === this.QUERY_RESULT ? 1e6 : g.call(this, q, k); }; } }, async page => {
    log('computer, Auto pressed:', await quality(page)); await page.waitForFunction(() => /auto=high/.test(location.hash), null, { timeout: 300000 }); await page.waitForLoadState('domcontentloaded'); await sleep(1500);
    log('measured fast; the game came back by itself:', await quality(page)); await page.goto('about:blank'); await page.goto(url, { waitUntil: 'domcontentloaded' }); log('opened again with no hash:', await quality(page)); });
  await browser.close(); s.close(); s.closeAllConnections(); process.exit(0);
}
for (const size of intel ? ['844x390'] : ['844x390', '1920x1080']) {
  await visit('game', size, { block: '**/src/main.js' }, failed('game-blocked'));
  await visit('world', size, { block: /\/(materials|atelier|crafted-portal)\// }, failed('world-blocked'));   // (what main.ts's buildWorld itself asks for)
}
await visit('all', '844x390', { block: /\/src\// }, failed('all-blocked', '#loading[data-held]'));
await visit('nogl', '844x390', { init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; } }, failed('no-3d'));
await visit('stray', '844x390', { hash: '#quality=low' }, async page => { await page.waitForSelector('.title-menu button', { state: 'visible' }); await page.evaluate(() => { Promise.reject(Error('a stray one')); setTimeout(() => { throw Error('another'); }); }); await sleep(800); log('stray errors while it loads', JSON.stringify(await page.evaluate(SAID)));
  await loaded(page); log('and it went on to load'); });
await visit('auto', '844x390', { hash: '#level&quality=auto&auto=measure', saved: 'auto' }, async page => { log('phone, Auto pressed:', await quality(page)); });
await visit('auto', '844x390', { hash: '#level&auto=high', saved: 'auto' }, async page => { log('phone, sent auto=high:', await quality(page)); });
await visit('auto', '844x390', { saved: 'auto' }, async page => { log('phone, Auto kept from before:', await quality(page)); });
if (!intel) {
  // a computer: what pressing Auto does (main.ts), measuring and coming back by itself
  await visit('auto', '1920x1080', { hash: '#level&quality=auto&auto=measure', saved: 'auto' }, async (page, still) => {
    await loaded(page).catch(() => loaded(page)); await sleep(2500); await loaded(page); log('computer, Auto pressed, after measuring:', await quality(page));
    await page.goto('about:blank'); await page.goto(url, { waitUntil: 'domcontentloaded' }); await loaded(page); log('computer, opened again with no hash:', await quality(page));
    await page.locator('.title-menu button', { hasText: 'Settings' }).click(); await sleep(1500); log('Settings shows:', await page.evaluate(() => document.querySelector('.gfx-option[aria-checked="true"]')?.textContent)); await still('auto-settings');
  });
  await visit('auto', '1920x1080', { hash: '#level&auto=high', saved: 'auto' }, async page => { log('computer, sent auto=high (what the game does when it measures High):', await quality(page)); });
}
await browser.close(); s.close(); s.closeAllConnections(); log('done'); process.exit(0);
