// Task MU1 (MU1-D2, LW1-D4): the sound is lost under the real game, and what comes back by itself. Two ways of losing it (--how):
//   kill     as fs1-device.mjs's `kill`: the audio process of this probe's OWN Chrome is stopped. The same context should go on (sfx.ts moves it off the device and back)
//   closed   a browser without setSinkId whose context is closed: sfx.ts makes a new one. First with the soundscape's renew() held off (the gap), then with it
// The real sound clock, no stand-in.   VL_CHIP=intel node tools/probes/mu1-lost.mjs --root <build>/out --out <folder> --how kill|closed
// Every second: does the clock go, where does the context play, and is there a signal (peak) from the score, the town and his steps. Peaks only say "something" or "nothing".
import { writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, HOW = arg('how', 'kill');
const back = await takeLock('mu1'); let g = null;
const prep = page => page.addInitScript(how => {
  if (how === 'closed') delete AudioContext.prototype.setSinkId;
  window.__vlLivingLog = []; const into = window.__mu1Into = new Map(); let n = 0;
  const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); this.addEventListener('error', () => (window.__mu1Errors ??= []).push(+(performance.now() / 1000).toFixed(1))); } };
  const was = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...r) { if (n < 30000 && this instanceof GainNode && to instanceof GainNode) { n++; if (!into.has(to)) into.set(to, new Set()); into.get(to).add(this); } return was.call(this, to, ...r); };
}, HOW);
const shut = () => g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); });
const hold = async (k, ms) => { await g.page.keyboard.down(k); await g.wait(ms); await g.page.keyboard.up(k); };
const rows = [];
const look = async (label, secs) => { for (let i = 0; i < secs; i++) { const r = await g.ev(() => window.__mu1Look()); rows.push({ label, at: +g.ts(), ...r }); g.log(label, r); } };
const walk = async (label, secs, keys) => Promise.all([look(label, secs), (async () => { for (const k of keys) { await hold(k, 1500); await g.wait(1200); } })()]);
try {
  g = await openGame({ root: arg('root'), out: arg('out'), query: { film: 0, voices: 0 }, stills: false, prep });
  await g.until('the play is there', () => window.__vlPlay?.phase === 'all', 60000); await g.wait(6000); await shut();
  await g.ev(async () => {
    const S = await import('/src/sfx.js'), M = await import('/src/worlds/first-words-score.js'), L = await import('/src/city/living-sounds.js');
    const first = S.audio()?.ctx ?? null, taps = { score: [], town: [], steps: [] }, of = {};
    const t = src => { const a = src.context.createAnalyser(); a.fftSize = 16384; src.connect(a); return a; };
    // (who feeds whom: the score goes into the music's bus, that and the town's buses into the soundscape's one way out). Tapped again whenever a part is another one
    const tap = c => { const s = M.scoreForProbe(), k = L.livingProbe.sounds, I = window.__mu1Into, on = x => !!x && x.out.context === c;
      if (!on(s)) { taps.score = []; taps.town = []; of.score = null; } else if (of.score !== s) { of.score = s; const music = [...I].find(([, f]) => f.has(s.out))?.[0], out = music && [...I].find(([, f]) => f.has(music))?.[0]; taps.score = [t(s.out)]; taps.town = out ? [...I.get(out)].filter(x => x !== music).map(t) : []; }
      if (!on(k)) { taps.steps = []; of.steps = null; } else if (of.steps !== k) { of.steps = k; taps.steps = [t(k.out)]; } };
    window.__mu1Look = async () => { const c = S.audio()?.ctx, p = { score: 0, town: 0, steps: 0 }, n0 = window.__vlLivingLog.filter(e => e.what === 'step').length, d = new Float32Array(16384); let went = false;
      for (let i = 0; i < 4; i++) { if (c) tap(c); const b = c?.currentTime ?? 0; await new Promise(r => setTimeout(r, 250)); if (!c || c.currentTime <= b) continue; went = true; for (const k in p) for (const q of taps[k]) { q.getFloatTimeDomainData(d); for (const v of d) p[k] = Math.max(p[k], Math.abs(v)); } }
      const V = window.__vlScore; return { state: c?.state, clock: +(c?.currentTime ?? 0).toFixed(1), goes: went, sink: c?.sinkId?.type ?? c?.sinkId, same: c === first, score: +p.score.toFixed(4), town: +p.town.toFixed(4), stepsHeard: +p.steps.toFixed(4), stepsSaid: window.__vlLivingLog.filter(e => e.what === 'step').length - n0, tapped: [taps.score.length, taps.town.length, taps.steps.length].join(' '), piece: V?.piece, section: V?.section, dropped: V?.dropped, errors: window.__mu1Errors ?? [] }; };
    window.__mu1Close = async () => { await S.audio().ctx.close(); };
  });
  await look('before', 12); await walk('before, he walks', 6, ['s', 'w']);
  if (HOW === 'kill') {
    const cdp = await g.page.context().browser().newBrowserCDPSession(), { processInfo } = await cdp.send('SystemInfo.getProcessInfo'), id = processInfo.find(x => /audio/i.test(x.type))?.id;
    if (!id) g.log('NO AUDIO PROCESS FOUND: nothing was stopped', processInfo.map(x => x.type));
    else { g.log('REMOTE the audio process', id, 'of this Chrome is stopped; no key and no touch for 40 s'); process.kill(id); await look('lost, nothing touched', 40); await walk('lost, he walks', 14, ['s', 'w', 's', 'w']); await look('at the end', 6); }
  } else {
    g.log('REMOTE setSinkId is there:', await g.ev(() => 'setSinkId' in AudioContext.prototype), '| the context is closed, the soundscape is not told');
    await g.ev(() => { const s = window.__vlScape; window.__mu1Renew = s.renew; s.renew = () => {}; return window.__mu1Close(); }); await look('closed, soundscape not told', 10); await walk('closed, not told, he walks', 6, ['s', 'w']);
    g.log('REMOTE closed once more, the soundscape is told'); await g.ev(() => { window.__vlScape.renew = window.__mu1Renew; return window.__mu1Close(); }); await look('closed, told, nothing touched', 25); await walk('closed, told, he walks', 14, ['s', 'w', 's', 'w']); await look('at the end', 6);
  }
  writeFileSync(arg('out') + '/lost.json', JSON.stringify(rows)); const sum = (l, k) => rows.filter(r => r.label === l && r[k] > .0005).length + ' of ' + rows.filter(r => r.label === l).length;
  for (const l of [...new Set(rows.map(r => r.label))]) g.log('SUM', l, { clock: rows.filter(r => r.label === l && r.goes).length, same: rows.filter(r => r.label === l && r.same).length, score: sum(l, 'score'), town: sum(l, 'town'), steps: sum(l, 'stepsHeard'), said: rows.filter(r => r.label === l).reduce((a, r) => a + r.stepsSaid, 0) }); g.log('score log', await g.ev(() => window.__vlScore?.log?.slice(-12)));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); back(); }
