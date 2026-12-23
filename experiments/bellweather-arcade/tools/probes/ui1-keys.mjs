// Task UI1: does it work, not how it looks: Escape and the arrow keys on the title, its settings, and the pause card; what of the play's own interface stays drawn under the card.
//   VL_CHIP=intel node tools/probes/ui1-keys.mjs [<build>/out]     prints PASS or FAIL a line; stills: _scratch_review/ui1/keys
import { chromium } from 'playwright'; import { takeLock, openGame, LEVEL } from './lib/player.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const S = 'E:/Projects/VibeLearn/_scratch_review/ui1', root = path.resolve(process.argv[2] ?? S + '/game-a/out'), out = S + '/keys-' + JSON.parse(fs.readFileSync(root + '/build.json', 'utf8')).id;   // (each build its own folder: UI1-R review, stills-10)
 fs.mkdirSync(out, { recursive: true }); process.env.TMP = process.env.TEMP = S + '/tmp';
if (process.env.VL_CHIP !== 'intel') throw Error('start it with VL_CHIP=intel');
let bad = 0; const say = (ok, ...a) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
const where = p => p.evaluate(() => { const m = document.getElementById('menu'), a = document.activeElement, pn = document.querySelector('.menu-panel:not([hidden])'); return { open: !m.hidden, page: pn?.id.replace('menu-panel-', ''), head: m.querySelector('h1').textContent, lab: m.classList.contains('from-title'), on: a.getAttribute('aria-label') || a.id || a.closest('label')?.textContent.trim() || a.textContent.trim().slice(0, 20) }; });
const back = await takeLock('ui1');
try {
  const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const { GAME } = await import(pathToFileURL(path.join(root, 'src/game.js')).href), q = new URLSearchParams(GAME.testEntry); q.delete('film'); for (const [k, v] of Object.entries({ ...LEVEL, quality: 'low' })) q.set(k, v); q.delete('title');
  const b = await chromium.launch({ headless: false, channel: 'chrome', args: ['--force_low_power_gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => { say(false, 'page error', e.message); });
    const key = async (k, ms = 250) => { await p.keyboard.press(k); await p.waitForTimeout(ms); }, shot = n => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 });
    await p.goto(`http://127.0.0.1:${srv.address().port}/?${q}`, { waitUntil: 'commit' }); await p.locator('.title-screen [data-act=graphics]').waitFor(); let early = { open: false, page: '', lab: false }; await p.waitForTimeout(300); await p.keyboard.press('Escape'); /* once, early (UI1-R23) */ const said = await p.evaluate(() => [document.querySelector('.title-screen')?.textContent.includes('waiting for the world to load'), !window.__vlDebug]); say(said[0] && said[1], 'one Escape at once, before the city is built: the monitor says it waits', said); await shot('t0-waits'); for (let i = 0; i < 600 && !early.open; i++) { await p.waitForTimeout(400); early = await where(p); } say(early.lab && early.page === 'settings' && early.head === 'Settings', 'Escape while the city is still loading: the settings, when they can open', early); await shot('t0-early');
    await p.waitForFunction(() => !document.getElementById('menu').hidden); await p.waitForTimeout(3000); await key('Escape', 500); let w = await where(p); say(!w.open, 'Escape closes the settings opened from the title', w);
    await key('Escape', 500); w = await where(p); await shot('t1-escape'); say(!w.open || w.page === 'settings', 'Escape on the title: the settings, or nothing', w);
    if (!w.open || w.page !== 'settings') { if (w.open) await key('Escape', 400); await p.evaluate(() => document.querySelector('.title-menu [data-act=graphics]').click()); await p.waitForTimeout(500); }
    const down = [(await where(p)).on]; for (let i = 0; i < 24; i++) { await key('ArrowDown', 70); down.push((await where(p)).on); } say(new Set(down).size > 8, 'Down walks the settings from the title', down);
    await p.locator('#menu .gpu-fast').focus(); await p.waitForTimeout(200); await shot('t2-fast-row'); await p.locator('#menu-back').focus(); const up = []; for (let i = 0; i < 24; i++) { await key('ArrowUp', 70); up.push((await where(p)).on); } say(new Set(up).size > 8 && up.includes('menu-back'), 'Up walks them back, Back among them', up);
    await shot('t2-settings'); for (let i = 0; i < 24 && (await where(p)).on !== 'menu-back'; i++) await key('ArrowUp', 70); await key('Enter', 500); w = await where(p); say(!w.open, 'Enter on Back closes it', w);
    await p.evaluate(() => document.querySelector('.title-menu [data-act=start]').click()); for (let i = 0; i < 9; i++) { await key('Escape', 230); w = await where(p); if (w.open) break; } say(!w.open, 'Escape while the monitor goes off after Start does nothing', w); await shot('t3-start');
  } finally { await b.close(); srv.close(); }
  for (const pages of [null, 'old']) {
    const g = await openGame({ root, out: out + (pages ? '/old' : '/play'), size: '844x390', query: { film: 0, pages }, trace: false });
    try {
      const p = g.page, key = async (k, ms = 250) => { await p.keyboard.press(k); await p.waitForTimeout(ms); }, shot = n => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 }), t = pages ?? 'p';
      for (let i = 0; i < 20 && !(await where(p)).open; i++) { await g.wait(3000); await key('Escape', 900); } say((await where(p)).open, `[${t}] Escape opens the card`, await where(p)); if (!(await where(p)).open) continue;   // (it does not open while the level's first shot still holds)
      // what is still drawn over the picture, under the card
      const seen = await p.evaluate(() => { const m = document.getElementById('menu'), r = []; for (const e of document.querySelectorAll('#app *')) { if (m.contains(e) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const b = e.getBoundingClientRect(); if (b.width < 3 || b.height < 3 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue; if (e.tagName === 'CANVAS' || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) r.push(`${e.tagName}.${e.className || e.id} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)} "${(e.textContent || '').trim().slice(0, 24)}"`); } return r; });
      say(seen.length <= 1, `[${t}] only the world's picture under the card`, seen);
      say((await p.locator('.menu-tab').count()) === (pages ? 4 : 2), `[${t}] the pages`, await p.locator('.menu-tab').allTextContents());
      // the pages by keys FIRST: each must come up painted
      await key('ArrowLeft'); const n = await p.locator('.menu-tab').count();
      for (let i = 0; i < n; i++) { if (i) await key('ArrowDown', 400); const s = await p.evaluate(() => { const pn = document.querySelector('.menu-panel:not([hidden])'), tab = document.querySelector('.menu-tab[aria-selected=true]'), bare = x => !x.style.backgroundImage.startsWith('url'); return { page: pn.id, bare: [tab, ...pn.querySelectorAll('input,button:not(.journal-card):not(.quiet)')].filter(x => x.offsetParent && bare(x)).map(x => x.getAttribute('aria-label') || x.textContent || x.parentElement.textContent.trim()) }; }); await shot(`${t}-keys-${i}`); say(!s.bare.length, `[${t}] painted when reached by keys`, s); }
      if (!pages) { await key('ArrowRight'); for (let i = 0; i < 20; i++) { if ((await where(p)).on === 'Music') break; await key('ArrowDown', 60); } for (let i = 0; i < 9; i++) await key('ArrowLeft', 40); say(await p.evaluate(() => document.activeElement.value === '0.55'), 'Music by the keys', await where(p));
        const words = () => p.evaluate(() => { const l = document.getElementById('sound').parentElement; return l.textContent.trim() + getComputedStyle(l, '::after').content; }); const a = await words(); await p.locator('#sound').click(); await p.waitForTimeout(200); const z = await words(); await shot('p-sound-off'); say(a !== z && !/on\b/.test(z), 'the sound words follow the switch', [a, z]); await p.locator('#sound').click(); }
      await key('Escape', 600); say(!(await where(p)).open, `[${t}] Escape resumes`);
      const again = await p.evaluate(() => { const c = document.querySelector('.say-line'); return c ? getComputedStyle(c).visibility : 'none there'; }); console.log('say line after resuming:', again);
    } finally { await g.close(); }
  }
} catch (e) { console.error(e); bad++; } finally { back(); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exitCode = bad ? 1 : 0;
