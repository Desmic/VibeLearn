// Task SN2: the recorder, loaded first in SN2's own copies of the built page (tools/probes/sn2-build.sh), never in the game's.
// SN1's tap was a ScriptProcessor, read on the page's thread: while the page was held (the film's cast being built) it wrote the
// same 8192 samples over and over (F15's flutter, F10's crackles; tools/probes/sn2-repeat.py proves it from the files). This one
// is a MediaRecorder writing plain 32-bit samples from the browser's own audio thread, so a held page cannot touch it. Channel 0:
// what goes to the speakers, folded to mono. Channel 1: a ramp that says the audio clock's time at every sample (1 = 4096 s), so
// the events below stand at their exact sample and a gap in the recording would show.
(() => {
  window.__vlSfxLog = []; window.__vlSoundLog = [];
  const S = window.__sn2 = { parts: [], line: [], marks: [], ctx: null, rec: null };
  const conn = AudioNode.prototype.connect, taps = new WeakMap();
  const tapOf = c => {
    let t = taps.get(c); if (t) return t;
    const mix = c.createGain(); mix.channelCount = 1; mix.channelCountMode = 'explicit';
    const m = c.createChannelMerger(2), clock = c.createConstantSource(), out = c.createMediaStreamDestination(); out.channelCount = 2;
    const t0 = c.currentTime; clock.offset.setValueAtTime(t0 / 4096, t0); clock.offset.linearRampToValueAtTime((t0 + 4000) / 4096, t0 + 4000); clock.start();
    conn.call(mix, m, 0, 0); conn.call(clock, m, 0, 1); conn.call(m, out);
    const rec = new MediaRecorder(out.stream, { mimeType: 'audio/webm;codecs=pcm' });
    rec.ondataavailable = e => { if (e.data.size) S.parts.push(e.data); }; rec.start(1000);
    S.ctx = c; S.rec = rec; taps.set(c, t = mix); return t;
  };
  AudioNode.prototype.connect = function (d, ...r) { if (d instanceof AudioDestinationNode) { try { conn.call(this, tapOf(d.context)); } catch (e) { console.error('sn2 tap', e); } } return conn.call(this, d, ...r); };
  S.mark = n => S.marks.push({ t: S.ctx ? S.ctx.currentTime : 0, name: 'mark ' + n });
  let was = '';
  setInterval(() => { const c = S.ctx; if (!c) return; const r = window.__vlRun, f = window.__vlFilm, p = window.__vlPlay, k = `${f && f.playing ? 'film' : r ? r.phase + (r.step ? ':' + r.step : '') : 'load'}${p && p.seal && p.seal.state !== 'waiting' ? ' seal ' + p.seal.state + ' ' + p.seal.losses : ''}`;
    if (k !== was) { was = k; S.line.push({ t: c.currentTime, name: 'at ' + k }); } }, 50);
  S.stop = () => new Promise(ok => { if (!S.rec) return ok(null); S.rec.onstop = async () => { S.blob = new Blob(S.parts); ok({ size: S.blob.size, rate: S.ctx.sampleRate, sfx: window.__vlSfxLog, bed: window.__vlSoundLog, line: S.line, marks: S.marks }); }; S.rec.stop(); });
  S.piece = async (a, n) => { const u = new Uint8Array(await S.blob.slice(a, a + n).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
})();
