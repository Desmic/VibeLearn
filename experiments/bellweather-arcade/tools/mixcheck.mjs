// Mix check: measures the real audio output in the browser (an analyser on the master bus)
// and checks the layers sit where they should against the voices: ambience well under,
// music under, nothing clipping. Game-agnostic: needs __vlScape (kit/soundscape.ts) and
// __vlVoice (kit/voice.ts) on the page (docs/TEST-CONTRACT.md).
// Written themes (task P1-M, when the soundscape has them): a theme sits under the voices too, rests the random phrases
// while it plays, and waits for a spoken line to end before it starts. The voice is measured over its own clip (from
// when it starts playing, for as long as it lasts); before task P1-M it was a fixed 3 s from the request, which counted
// the clip's decode and the silence after a short line as voice.
//   bash tools/build.sh && node tools/mixcheck.mjs
import { harness } from './harness.mjs';
const h = await harness({ title: 'Mix check', outDefault: '/tmp/mixcheck', tool: 'mixcheck', lane: 'sound' });
const { page, check, GAME } = h;
// reference voice: the first spoken story line that has a clip
const LINES = GAME.stories.flatMap(s => Object.values(s.dialogues).flatMap(d => Object.values(d))).filter(l => l.speaker).map(l => [l.speaker, l.text]).slice(0, 40);
await h.segment('mix', async () => {
  await h.toPlay();
  await page.evaluate(async () => {
    const a = window.__vlAudio(); const an = a.ctx.createAnalyser(); an.fftSize = 2048; a.master.connect(an);
    const buf = new Float32Array(2048); window.__mixReset = () => { window.__mix = { peak: 0, sum: 0, n: 0 }; }; window.__mixReset();
    setInterval(() => { an.getFloatTimeDomainData(buf); let p = 0, s = 0; for (const v of buf) { p = Math.max(p, Math.abs(v)); s += v * v; } window.__mix.peak = Math.max(window.__mix.peak, p); window.__mix.sum += s / buf.length; window.__mix.n++; }, 40);
  });
 const take = async (setup, ms, a) => { await page.evaluate(setup, a); await page.waitForTimeout(ms); const v = await page.evaluate(() => window.__mix); return { peak: v.peak, rms: 10 * Math.log10(v.sum / Math.max(1, v.n)) }; };
  const amb = await take(() => { window.__vlScape.music = false; window.__mixReset(); }, 8000);
  const mus = await take(() => { window.__vlScape.music = true; window.__mixReset(); window.__vlScape.testPhrase(); }, 4000);
  const ref = await page.evaluate(async L => { await window.__vlVoice.ready; return L.find(([s, t]) => window.__vlVoice.has(s, t)) ?? null; }, LINES);
  if (!ref) { h.report.add('unresolved', 'the mix can be measured', { detail: 'no voiced story line found to compare against' }); return; }
  // the voice over its own clip: from when it is heard, for its length
  const voiceTake = async r => {
    const ms = await page.evaluate(async r => { window.__vlVoice.play(r[0], r[1]); const t0 = performance.now(); while (!window.__vlVoice.playing(r[0]) && performance.now() - t0 < 5000) await new Promise(f => setTimeout(f, 10)); window.__mixReset(); return window.__vlVoice.duration(r[0], r[1]) * 1000; }, r);
    await page.waitForTimeout(Math.max(500, ms - 100)); const v = await page.evaluate(() => window.__mix); return { peak: v.peak, rms: 10 * Math.log10(v.sum / Math.max(1, v.n)), ms };
  };
  const voi = await voiceTake(ref);
  const f = x => `peak ${x.peak.toFixed(3)}, rms ${x.rms.toFixed(1)} dBFS`;
  check('a voice line is audible (reference)', voi.peak > .1, f(voi));
  check('ambience sits 12–25 dB under the voices', voi.rms - amb.rms >= 12 && voi.rms - amb.rms <= 25, `${(voi.rms - amb.rms).toFixed(1)} dB under · ${f(amb)}`);
  check('music sits under the voices, still heard', mus.peak < voi.peak && voi.rms - mus.rms >= 4 && voi.rms - mus.rms <= 18, `${(voi.rms - mus.rms).toFixed(1)} dB under · ${f(mus)}`);
  // written themes (P1-M): the first theme's last arrangement under the voices; the phrases rest under it
  const themes = await page.evaluate(() => window.__vlScape.themes ?? null);
  let thm = null;
  if (!themes || !Object.keys(themes).length) h.report.add('unresolved', 'written themes are measured', { detail: 'the soundscape has no written themes (__vlScape.themes)' });
  else {
    const [name, arrs] = Object.entries(themes)[0], arr = arrs[arrs.length - 1];   // (its last arrangement: the fullest, by the data's order)
    const rest = await page.evaluate(async ([n, a]) => {
      const S = window.__vlScape; S.music = true; while (S.playingTheme) await new Promise(f => setTimeout(f, 100));
      window.__mixReset(); S.theme(n, a); const t0 = performance.now(); while (!S.playingTheme && performance.now() - t0 < 4000) await new Promise(f => setTimeout(f, 20));
      const before = S.phraseLog.length; S.testPhrase(false); S.testPhrase(true); return { playing: S.playingTheme, phrased: S.phraseLog.length - before };
    }, [name, arr]);
    await page.waitForTimeout(3500); const v = await page.evaluate(() => window.__mix); thm = { peak: v.peak, rms: 10 * Math.log10(v.sum / Math.max(1, v.n)) };
    check('a written theme rests the random phrases while it plays', rest.playing === name && rest.phrased === 0, JSON.stringify(rest));
    check('a written theme sits under the voices, still heard', thm.peak < voi.peak && voi.rms - thm.rms >= 4 && voi.rms - thm.rms <= 18, `${name}/${arr}: ${(voi.rms - thm.rms).toFixed(1)} dB under · ${f(thm)}`);
    // a theme asked for while a line is being spoken starts only once the line has ended (the music's dip after it included)
    const other = Object.keys(themes).find(k => k !== name) ?? name;
    const w = await page.evaluate(async ([r, o, a]) => {
      const S = window.__vlScape, V = window.__vlVoice, ctx = window.__vlAudio().ctx; while (S.playingTheme) await new Promise(f => setTimeout(f, 100));
      V.play(r[0], r[1]); const t0 = performance.now(); while (!V.playing(r[0]) && performance.now() - t0 < 5000) await new Promise(f => setTimeout(f, 10));
      const asked = ctx.currentTime, ends = asked + V.duration(r[0], r[1]), n = S.themeLog.length; S.theme(o, a);
      while (S.themeLog.length === n && performance.now() - t0 < 20000) await new Promise(f => setTimeout(f, 50));
      const e = S.themeLog[n]; return e ? { theme: e.theme, asked: +asked.toFixed(2), lineEnds: +ends.toFixed(2), started: e.t, dropped: e.dropped ?? null } : null;
    }, [ref, other, themes[other][0]]);
    check('a written theme asked for during a spoken line waits for the line to end', !!w && !w.dropped && w.started >= w.lineEnds - .05, JSON.stringify(w));
  }
  const peaks = [amb.peak, mus.peak, voi.peak, thm?.peak ?? 0];
  check('nothing clips', Math.max(...peaks) < .95, `max peak ${Math.max(...peaks).toFixed(3)}`);
});
await h.finish();
