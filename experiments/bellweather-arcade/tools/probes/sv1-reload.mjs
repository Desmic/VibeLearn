// Task SV1: does a browser keep the level through a reload, and does Continue put it back? What the game DOES only (the Intel chip, 844x390).
//   VL_CHIP=intel node tools/probes/sv1-reload.mjs <joined copy>/out <out folder>
// The browser's profile is the probe's own and is thrown away. It is given a save made here (over the gap, by the water), presses Continue, compares;
// touches the lily and says "frog" (one lock opens); opens the page again, presses Continue, compares with what stood before; then "Back to safe ground".
import { writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const [root, out] = process.argv.slice(2); if (!root || !out) { console.log('sv1-reload.mjs <build>/out <out folder>'); process.exit(2); }
const KEY = 'bellweather.first-level.save.v1', results = [];
const SAVE = { at: 'gap', when: 1, level: { v: 1, stood: [1.2, -28.2], page: 'read', solved: { dark: 'lit', door: 'rung', gap: 'stones' }, opened: 0, met: [['long', 2], ['bell', 1], ['light', 1]], borrowed: [], heard: ['meet me by the long bridge'] } };
const back = await takeLock('sv1-reload'); let g = null;
try {
  g = await openGame({ root, out, size: '844x390', query: { title: 1, film: null }, prep: page => page.addInitScript(([k, s]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [KEY, JSON.stringify(SAVE)]) });
  const { page, ev, log, wait } = g, check = (what, ok, saw) => { results.push(ok); log(ok ? 'ok  ' : 'FAIL', what, saw === undefined ? '' : JSON.stringify(saw)); };
  const now = () => ev(() => { const p = window.__vlPlay, r = window.__vlRun, a = window.__arcade.snapshot(); return { run: r.phase, play: p.phase, page: p.page.state, shell: p.trap.state, solved: p.problems.filter(x => x.solved).map(x => x.id), met: [...p.met].sort(), opened: p.inward.opened, active: p.inward.active, pool: p.inward.solved, seal: p.seal.state, heard: p.heard?.length ?? -1, zip: [a.position[0], a.position[2]].map(v => +v.toFixed(1)), mira: !!window.__vlMira && window.__vlMira.root?.visible }; });
  const saved = () => ev(k => JSON.parse(localStorage.getItem(k) || 'null'), KEY), near = (z, x, y, r) => Math.hypot(z[0] - x, z[1] - y) < r;
  const goOn = async () => {
    const b = page.locator('.title-screen [data-act=continue], .title-screen [data-act=resume]').first(); await b.waitFor({ state: 'visible', timeout: 60000 }); log('the row says', await b.innerText()); await g.still('title'); await b.click();
    const ok = await g.until('he is back', () => window.__vlRun.phase === 'after', 60000); await wait(5000); return ok;
  };
  check('the tab\'s name', (await page.title()) === 'Bellweather · The First Words', await page.title());
  check('Continue leads into the level', await goOn()); const a = await now(); await g.still('back-1');
  check('the way is as it was', ['dark', 'door', 'gap'].every(s => a.solved.includes(s)) && a.active && a.page === 'read' && a.play === 'words', a);
  check('his words', ['long', 'bell', 'light'].every(w => a.met.includes(w)), a.met); check('he stands by the water', near(a.zip, 1.2, -28.2, 1.5), a.zip);
  await g.goTo(1.2, -28.2); await wait(1500); await g.touchWord('lily'); await wait(3500); await g.sayGhost('frog'); await g.until('a lock is open', () => window.__vlPlay.inward.opened > 0, 20000); await wait(4000);
  const b = await now(), s = await saved(); await g.still('before'); check('it is written', s?.at === 'gap' && s.level.opened === b.opened, { at: s?.at, opened: s?.level?.opened });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForFunction(() => window.__vlPlay && window.__vlRun && document.getElementById('loading')?.hidden, null, { timeout: 180000 });
  check('Continue after the reload', await goOn()); const c = await now(); await g.still('back-2');
  for (const k of ['run', 'play', 'page', 'solved', 'met', 'opened', 'active', 'pool', 'seal']) check('the same: ' + k + (k === 'opened' ? ' (needs IN1\'s restore)' : ''), JSON.stringify(b[k]) === JSON.stringify(c[k]), [b[k], c[k]]);
  check('near where he was', near(c.zip, b.zip[0], b.zip[1], 7), [b.zip, c.zip]);
  check('the way on can be walked from there', await g.goTo(-.6, -29.6));
  await page.keyboard.press('Escape'); await wait(600); await ev(() => document.getElementById('restart').click()); await wait(1200); const d = await now(); check('"Back to safe ground" stays by the water', d.zip[1] < -20 && d.zip[1] > -31, d.zip);
} catch (e) { results.push(false); console.log('FAILED', e.message.slice(0, 500)); }
finally { try { await g?.close(); } finally { back(); } }
const bad = results.filter(r => !r).length, end = `SV1 RELOAD ${results.length - bad} of ${results.length} as they should be`; console.log(end); writeFileSync(out + '/result.txt', end + '\n'); process.exit(bad ? 1 : 0);
