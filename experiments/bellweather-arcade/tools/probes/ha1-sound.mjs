// (task HA1) The arrival's sound as the game plays it, film time <from> to <to>, recorded in the page (sn2-tap.js; nothing is heard on the PC).
//   VL_LOOK=1 node tools/probes/ha1-sound.mjs <build>/out <out> <from> <to>   -> <out>/sound.wav, sound.txt (level, peak and events of each second)
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
// (on 23 Dec Chrome could not open the PC's sound device and nothing was recorded: this run's Chrome gets a silent stand-in for it)
const launch = chromium.launch.bind(chromium); chromium.launch = o => launch({ ...o, args: [...(o.args ?? []), '--disable-audio-output'] });
const [root, out, from = '44', to = '56'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const back = await takeLock('ha1'); let g = null;
try {
  g = await openGame({ root, out, size: '844x390', query: { film: 1 }, trace: false, prep: page => (page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__ha1go && f.t > 28) f.seek(20); }, 200); }), page.addInitScript({ path: 'tools/probes/sn2-tap.js' })) });
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 5, 90000); await g.wait(8000);
  await g.ev(t => { window.__ha1go = 1; window.__vlFilm.seek(t); const S = window.__sn2; let n = Math.ceil(t); const f = () => { const x = window.__vlFilm.t; if (x >= n) { S.mark('film ' + x.toFixed(2)); n = Math.floor(x) + 1; } requestAnimationFrame(f); }; f(); }, +from - 1);
  await g.page.waitForFunction(t => window.__vlFilm.t >= t, +to, { timeout: 120000 });
  const E = await g.ev(() => window.__sn2.stop()), parts = []; g.log('recorded', String(E.size));
  for (let a = 0; a < E.size; a += 6e6) parts.push(Buffer.from(await g.ev(([a, n]) => window.__sn2.piece(a, n), [a, 6e6]), 'base64'));
  writeFileSync(out + '/sound.webm', Buffer.concat(parts)); writeFileSync(out + '/events.json', JSON.stringify(E));
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e.message)); back(); }
if (!process.exitCode) console.log(execFileSync('python', ['tools/probes/sn2-unpack.py', out + '/sound.webm', out], { encoding: 'utf8' }));
