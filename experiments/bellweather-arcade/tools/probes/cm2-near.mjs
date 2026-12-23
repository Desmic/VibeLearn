// Task CM2: his first word aloud, seen near (D1222-05, -36, -37). His words are given back as the seal's opening gives them (onSealOpen), without the seal's talk; then one thing is said.
//   VL_LOOK=1 node tools/probes/cm2-near.mjs <size> <label> [words]
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [size = '844x390', name = 'n', words = 'a red kite'] = process.argv.slice(2), S0 = 'E:/Projects/VibeLearn/_scratch_review/cm2', out = `${S0}/runs/${name}-${size.split('x')[0]}`; mkdirSync(out, { recursive: true }); process.env.TMP = process.env.TEMP = S0 + '/tmp';
const back = await takeLock('cm2'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-a/out`, out, size, query: { film: 0, run: 'warden', pf3: 'seal' }, stills: false });
  await g.until('scene over', () => window.__vlRun.phase === 'after', 150000);
  await g.ev(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.5, -38, 0, v.pitch, v.zoom, 0); }); await g.wait(1500); g.log('opens', await g.ev(() => typeof window.__vlPlay.onSealOpen)); await g.ev(() => window.__vlPlay.onSealOpen()); await g.wait(8500);
  let n = 0, on = true; const snap = async () => { const s = await g.ev(() => ({ t: window.__arcade.snapshot().elapsed, near: window.__vlRun.near?.info ?? null, phase: window.__vlRun.phase })); await g.page.screenshot({ path: `${out}/e-${String(n++).padStart(4, '0')}-near-t${s.t.toFixed(1)}.jpg`, type: 'jpeg', quality: 88 }); return s; };
  const loop = (async () => { while (on) { await snap().catch(() => 0); await g.wait(200); } })(); await g.wait(800); await g.say(words); await g.wait(8000); g.log('near', JSON.stringify(await g.ev(() => window.__vlRun.near ?? null)).slice(0, 900)); await g.say('a big house'); await g.wait(6000); on = false; await loop;
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
