// (task MU1) first in the page, in a recording run only (mu1-record.mjs; from sn2-tap.js): what goes to the speakers, in stereo, by a MediaRecorder on the browser's own audio thread,
// so a held page cannot spoil it; and beside it, four times a second, which piece of the score plays and where the level is.
(() => {
  const S = window.__mu1 = { recs: [], line: [] }, conn = AudioNode.prototype.connect, taps = new WeakMap();
  const tapOf = c => { let t = taps.get(c); if (t) return t; t = c.createMediaStreamDestination(); t.channelCount = 2; taps.set(c, t);
    const r = new MediaRecorder(t.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 }), R = { c, r, parts: [], wall: 0, at: 0 }; r.ondataavailable = e => { if (e.data.size) R.parts.push(e.data); }; r.onstart = () => { R.wall = Date.now(); R.at = c.currentTime; }; r.start(1000); S.recs.push(R); return t; };
  AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode) { try { conn.call(this, tapOf(d.context)); } catch (e) { console.error('mu1 tap', e); } } return conn.call(this, d, ...a); };
  const L = window.__vlLivingLog = []; L.push = e => Array.prototype.push.call(L, { wall: Date.now(), ...e });   // (SD1's own list: his steps, breaths, what he makes)
  let was = '';
  setInterval(() => { const q = window.__vlScore, r = window.__vlRun, f = window.__vlFilm, p = window.__vlPlay, L = S.recs.at(-1); if (!L) return;
    const x = { piece: q?.piece ?? null, section: q?.section ?? null, film: !!f?.playing, run: r?.phase ?? null, step: r?.step ?? null, mira: window.__vlMira?.state?.stage ?? null, page: p?.page?.state ?? null, shell: p?.trap?.state ?? null, ring: !!p?.inward?.open, seal: p?.seal ? p.seal.state + ' ' + p.seal.exchange : null, ride: window.__vlWall?.phase ?? (r?.wall?.riding ? 'rides' : null) }, k = JSON.stringify(x);
    if (k !== was) { was = k; S.line.push({ rec: S.recs.length - 1, wall: Date.now(), clock: +L.c.currentTime.toFixed(2), audio: L.c.state, level: q?.intensity ?? null, ...x }); } }, 250);
  S.stop = () => Promise.all(S.recs.map(R => new Promise(ok => { const end = () => { R.blob = new Blob(R.parts); ok({ size: R.blob.size, wall: R.wall, at: R.at, end: R.c.currentTime }); }; if (R.r.state === 'inactive') return end(); R.r.onstop = end; R.r.stop(); }))).then(recs => ({ recs, now: Date.now(), line: S.line, living: [...L], score: window.__vlScore ? { log: window.__vlScore.log, dropped: window.__vlScore.dropped } : null }));
  S.piece = async (i, a, n) => { const u = new Uint8Array(await S.recs[i].blob.slice(a, a + n).arrayBuffer()); let s = ''; for (let j = 0; j < u.length; j += 0x8000) s += String.fromCharCode.apply(null, u.subarray(j, j + 0x8000)); return btoa(s); };
})();
