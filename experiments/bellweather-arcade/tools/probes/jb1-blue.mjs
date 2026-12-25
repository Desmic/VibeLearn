// (task JB1) why he stands blue at the runnel (-2.4, 5.6): the same place with FG1's three switches off one by one, and LT1's light off (light=0).   node jb1-blue.mjs <build>/out <out> 844x390
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size] = process.argv.slice(2), back = await takeLock('jb1');
try { for (const light of [1, 0]) { const g = await openGame({ root, out: out + '/light' + light, size, query: { film: 0, light } });
  try { await g.wait(5000); await g.page.keyboard.press('Escape'); await g.wait(400); await g.goTo(-3, 3.4, 9000); await g.goTo(-2.6, 6, 9000); await g.wait(2500); await g.still('as-it-is');
    for (const k of ['stand', 'hold', 'apart']) { await g.ev(k => { const u = window.__vlFigureLight[k]; u.was = u.value; u.value = 0; }, k); await g.wait(500); await g.still(k + '-off'); await g.ev(k => { const u = window.__vlFigureLight[k]; u.value = u.was; }, k); }
    await g.wait(300); await g.still('all-on-again'); g.log('him', await g.ev(() => JSON.stringify({ at: window.__arcade.snapshot().position, light: window.__vlLight?.scene }).slice(0, 200))); } finally { await g.close(); } } } catch (e) { console.log('BROKE', String(e).slice(0, 300)); } finally { back(); }
