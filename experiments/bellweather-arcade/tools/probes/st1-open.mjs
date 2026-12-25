// (task ST1) one look window that takes its orders from a folder, so several ideas can be tried in one opening: every <in>/<n>.mjs (export default
// async (g, still) => ...) is run once, in name order; its stills go to <out>. `quit` in the folder, 100 s without an order, or 11 min ends it.
//   VL_LOOK=1 VL_GPU=1 node tools/probes/st1-open.mjs <build>/out <in> <out> <size> [query]
import { openGame, takeLock } from './lib/player.mjs';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [root, dir, out, size, q = 'film=0'] = process.argv.slice(2); mkdirSync(dir, { recursive: true }); const back = await takeLock('st1');
let g; for (let i = 0; i < 90 && !existsSync(root + '/index.html'); i++) await new Promise(r => setTimeout(r, 1000)); /* (a build is being made) */ try {
  g = await openGame({ root, out, size, query: Object.fromEntries(new URLSearchParams(q)), prep: /film=1/.test(q) ? async page => page.addInitScript((await import('file:///E:/Projects/VibeLearn/_scratch_review/st1/hold.mjs')).HOLD) : undefined /* (the film waits until the page is ready) */ }); const done = new Set(), t0 = Date.now(); let last = Date.now(); writeFileSync(dir + '/open', '');
  while (Date.now() - t0 < 660000 && Date.now() - last < 100000 && !existsSync(dir + '/quit')) {
    const next = readdirSync(dir).filter(f => f.endsWith('.mjs') && !done.has(f)).sort()[0]; if (!next) { await g.wait(400); continue; }
    done.add(next); try { const r = await (await import(pathToFileURL(path.resolve(dir, next)).href)).default(g, n => g.still(n)); g.log(next, 'DONE', r ?? ''); } catch (e) { g.log(next, 'FAILED', String(e.stack ?? e).slice(0, 700)); } writeFileSync(`${dir}/${next}.done`, ''); last = Date.now(); }
} catch (e) { console.log('BROKE', String(e.stack ?? e).slice(0, 600)); } finally { await g?.close().catch(() => {}); back(); console.log('ST1 CLOSED'); }
