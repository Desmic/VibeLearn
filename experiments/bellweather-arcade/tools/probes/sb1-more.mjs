// Task SB1, second round: the bell sign with a line by it, and the Gate with Zip's answer and the lab's last lines. A look run:
//   VL_LOOK=1 node tools/probes/sb1-more.mjs <build>/out <out dir> 844x390 sign,gate
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'sign,gate'] = process.argv.slice(2), DO = todo.split(',');
const back = await takeLock('sb1');
const where = g => g.ev(() => window.__vlHudWorld.standing().map(s => ({ who: s.who, text: s.text, box: s.box, at: s.at, hard: s.hard })));
async function run(name, query, play) { if (!DO.includes(name)) return; let g; try { g = await openGame({ root, out: `${out}/${name}`, size, query }); await play(g); } catch (e) { console.error(name, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); } }
try {
  await run('sign', { film: 0 }, async g => {
    await g.wait(3000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.page.keyboard.press('F8'); await g.wait(6000);
    for (const [x, z] of [[1.7, 2.2], [1.7, -3.4], [1.7, 2.2], [1.7, -3.4]]) { await g.goTo(x, z, 8000); await g.lookAt(1.7, -5); for (let i = 0; i < 4; i++) { await g.still('sign'); g.log('at', JSON.stringify(await where(g))); await g.wait(700); } if (z < 0) { await g.say('rock'); for (let i = 0; i < 4; i++) { await g.still('rock'); g.log('at', JSON.stringify(await where(g))); await g.wait(700); } } }
  });
  await run('gate', { film: 0, run: 'gate' }, async g => {
    for (let i = 0; i < 110; i++) { const q = await where(g).catch(() => []), lab = await g.ev(() => document.getElementById('app').classList.contains('vl-lab')); if (q.length || lab) { await g.still(lab ? 'lab' : 'gate'); g.log('at', JSON.stringify(q)); } await g.wait(400); if (await g.ev(() => window.__vlRun?.labDone)) break; }
  });
} finally { back(); process.exit(process.exitCode ?? 0); }
