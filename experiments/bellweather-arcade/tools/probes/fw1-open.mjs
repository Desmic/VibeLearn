// (task FW1) one look window that takes its orders from a folder (ST1's way), with a recorder in the page: when each line, sign, open line, offered words and
// shot begins, in the game's own seconds of play. Every <in>/<n>.mjs (export default async (g, still, tools) => ...) is run once, in name order.
//   VL_LOOK=1 VL_GPU=1 node tools/probes/fw1-open.mjs <build>/out <in> <out> <size> [query]      (film=1: the film from 58 s, then the hand-over)
import { openGame, takeLock } from './lib/player.mjs';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [root, dir, out, size, q = 'film=0'] = process.argv.slice(2); mkdirSync(dir, { recursive: true }); mkdirSync(out, { recursive: true }); const back = await takeLock('fw1');
// VL_READY=<file>: the build may still be on its way when the turn comes; give the turn back after 3 minutes
if (process.env.VL_READY) { const t0 = Date.now(); while (!existsSync(process.env.VL_READY)) { if (Date.now() - t0 > 180000) { back(); console.log('NO BUILD; FW1 CLOSED'); process.exit(1); } await new Promise(r => setTimeout(r, 500)); } }
const REC = () => {
  window.__fw1log = []; const was = {}; const say = (k, v) => { const s = JSON.stringify(v ?? null); if (was[k] === s) return; was[k] = s; const r = window.__vlRun; window.__fw1log.push({ t: r?.playT ?? -1, k, v }); };
  setInterval(() => { const d = window.__vlDream, p = window.__vlPlay, S = window.__vlSigns?.state, A = window.__vlFirstAsk, g = window.__vlGuide, H = window.__vlHudWorld; if (!d || !window.__vlRun) return;
    say('phase', window.__vlRun.phase); say('open', d.line.isOpen); say('sent', d.log.length); say('sign', S?.now ?? null); say('fan', (p?.fan ?? []).filter(k => !k.startsWith('b:')).map(k => k.slice(2)).join(' ')); say('shot', !!p?.makingShot);
    say('barking', !!g?.barking); say('air', (H?.air?.drawn ?? []).filter(x => x.alpha > .1 && x.kind !== 'label').map(x => x.text ?? x.key).join(' | ')); say('thumb', !!H?.ghost); say('breath', (S?.breath ?? 0) > .1); if (A) say('ask', A.stage); say('mira', window.__vlMira?.floor ?? null); say('mic', (d.line.mic?.r ?? 0) > 0);
  }, 50);
  setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__ha1go && f.t > 28) f.seek(20); }, 200);
};
const TOOLS = {
  /** from the film's last seconds to control, with a strip across the hand-over */
  hand: async (g, still, from = 58, n = 0) => { await g.page.waitForFunction(() => window.__vlFilm?.playing && window.__vlFilm.t > 20, null, { timeout: 180000 }); await g.wait(4000); await g.ev(a => { window.__ha1go = 1; window.__vlFilm.seek(a); }, from); g.log('FILM FROM', from);
    if (n) { await g.page.waitForFunction(() => { const f = window.__vlFilm; return !f.playing || f.t >= 62.9; }, null, { timeout: 120000 }); for (let i = 0; i < n; i++) await still('hand' + String(i).padStart(2, '0')); }
    await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 120000 }); g.log('HANDED'); },
  /** what the screen shows for so many seconds, as JPEGs named by the play's clock: <out>/<name>/<nnn>-t<s>.jpg, at most `fps` of them a second. Returns a function that ends it early */
  cast: async (g, name, secs = 3, fps = 10, width = 960) => { const c = await g.page.context().newCDPSession(g.page), dir = `${out}/${name}`; mkdirSync(dir, { recursive: true }); let n = 0, last = -1, over = false; const t0 = Date.now();
    c.on('Page.screencastFrame', async f => { c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); const t = f.metadata.timestamp; if (over || t - last < 1 / fps - .02) return; last = t; const m = n++; const p = await g.ev(() => window.__vlRun?.playT ?? -1).catch(() => -1); writeFileSync(`${dir}/${String(m).padStart(3, '0')}-t${(+p).toFixed(1)}.jpg`, Buffer.from(f.data, 'base64')); });
    await c.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: width, maxHeight: width }); const end = async () => { if (over) return; over = true; await c.send('Page.stopScreencast').catch(() => {}); await c.detach().catch(() => {}); g.log('CAST', name, n, 'frames in', ((Date.now() - t0) / 1000).toFixed(1), 's'); };
    const done = g.wait(secs * 1000).then(end); return { done, end }; },
  /** wait until the play's clock says so */
  at: async (g, t) => { await g.page.waitForFunction(t => (window.__vlRun?.playT ?? 0) >= t, t, { timeout: 180000 }); },
  dump: async g => { const l = await g.ev(() => window.__fw1log); writeFileSync(out + '/said.txt', l.map(x => `${String(x.t).padStart(7)}  ${x.k.padEnd(8)} ${typeof x.v === 'string' ? x.v : JSON.stringify(x.v)}`).join('\n') + '\n'); return l; },
};
let g; try {
  g = await openGame({ root, out, size, query: Object.fromEntries(new URLSearchParams(q)), prep: page => page.addInitScript(REC) }); const done = new Set(), t0 = Date.now(); let shots = 0; const jpg = async n => { const t = await g.ev(() => window.__vlRun?.playT ?? 0).catch(() => 0), f = `${out}/s-${String(++shots).padStart(2, '0')}-${n}-t${(+t).toFixed(1)}.jpg`; await g.page.screenshot({ type: 'jpeg', quality: 88, path: f }); g.log('still', path.basename(f)); return f; };   // (task FW1, 26 Dec: drive E is short, stills are JPEG)
  let last = Date.now(); writeFileSync(dir + '/open', '');
  while (Date.now() - t0 < 660000 && Date.now() - last < 60000 && !existsSync(dir + '/quit')) {
    const next = readdirSync(dir).filter(f => f.endsWith('.mjs') && !done.has(f)).sort()[0]; if (!next) { await g.wait(400); continue; }
    done.add(next); try { const r = await (await import(pathToFileURL(path.resolve(dir, next)).href)).default(g, jpg, TOOLS); g.log(next, 'DONE', r ?? ''); } catch (e) { g.log(next, 'FAILED', String(e.stack ?? e).slice(0, 700)); } await TOOLS.dump(g).catch(() => {}); writeFileSync(`${dir}/${next}.done`, ''); last = Date.now(); }
} catch (e) { console.log('BROKE', String(e.stack ?? e).slice(0, 600)); } finally { await g?.close().catch(() => {}); back(); console.log('FW1 CLOSED'); }
