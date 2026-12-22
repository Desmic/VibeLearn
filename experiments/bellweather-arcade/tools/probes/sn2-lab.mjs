// Task SN2: the game's sound code run without the game. The real modules (sfx, soundscape, the run's sound, the film's sound) play into an
// offline audio context whose clock this script moves, in a small headless page with no picture; the result is a wav and its table.
//   node tools/probes/sn2-lab.mjs <src folder> <out folder> [scene ...]      scenes: cues film morning warden seal title gate
// The run, the film and the play are stand-ins that say the same times as src/worlds/first-words-run.ts and first-words-film.ts. It is
// for making and comparing sounds; what the game plays is proved by tools/probes/sn2-record.mjs.
import { chromium } from 'playwright'; import { stripTypeScriptTypes } from 'node:module'; import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { offlineChromeArgs } from '../lib/offline-chrome.mjs';
const [src, out, ...want] = process.argv.slice(2), S = path.resolve(src), scenes = want.length ? want : ['cues', 'film', 'morning', 'warden', 'seal', 'title', 'gate'];
const js = f => stripTypeScriptTypes(readFileSync(f, 'utf8'), { mode: 'transform' }).replace(/(from\s+|import\s+)(['"])(\.[^'"]+)\2/g, (_, a, q, p) => `${a}${q}${p}.js${q}`);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--disable-gpu', ...offlineChromeArgs] });
try { for (const scene of scenes) {
  const page = await browser.newPage(); page.on('pageerror', e => console.log('PAGE ERROR', e.message)); page.on('console', m => { if (m.type() !== 'debug') console.log('  ', m.text()); });
  await page.route('**/*', r => { const p = new URL(r.request().url()).pathname; if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<div id=app></div>' }); const f = path.join(S, p.replace(/^\/src\//, '').replace(/\.js$/, '.ts')); return existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: js(f) }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://lab.test/');
  const E = await page.evaluate(async scene => {
    const secs = { cues: 90, film: 74, morning: 60, warden: 100, seal: 62, title: 24, gate: 62 }[scene], R = 48000, O = new OfflineAudioContext(2, secs * R, R); let clock = 0;
    let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    Object.defineProperty(O, 'currentTime', { get: () => clock }); Object.defineProperty(O, 'state', { get: () => 'running' }); O.resume = async () => {}; window.AudioContext = function () { return O; };
    window.__vlSfxLog = []; window.__vlSoundLog = []; let raf = []; window.requestAnimationFrame = f => { raf.push(f); return raf.length; }; const timers = []; const app = document.getElementById('app');
    const line = [], mark = n => line.push({ t: clock, name: n }), at = (t, f) => timers.push({ t, f });
    const run = window.__vlRun = { phase: 'off', step: null, labDone: false, state: { quiet: 0 } }, film = window.__vlFilm = { playing: false, t: 0 };
    const play = window.__vlPlay = { seal: { state: 'waiting', losses: 0 }, things: [], riding: false, blocks: [], problems: [], inward: { open: false } };
    const { sfx, audio } = await import('/src/sfx.js'), { createSoundscape } = await import('/src/kit/soundscape.js'), { FIRST_WORDS_SOUND } = await import('/src/worlds/first-words-sound.js'), { FILM } = await import('/src/worlds/first-words-film.js'), { filmSound } = await import('/src/film/film-sound.js');
    const scape = createSoundscape(audio, FIRST_WORDS_SOUND, { music: true }); let place = 'town', mood = 'town', quietTo = 0, quietRate = 1, each = null; audio();
    const phase = (p, s = null) => { run.phase = p; run.step = s; mark('at ' + p + (s ? ':' + s : '')); };
    if (scene === 'cues') {
      scape.setPlace(null); let t = 1; const cue = (n, ...a) => { at(t, () => { mark('cue ' + n + ' ' + a.join(' ')); sfx[n]?.(...a); }); t += 3; }; sfx.route(null); place = mood = null; run.phase = 'mute';
      for (const m of ['cloth', 'stone', 'wings', 'water', 'wood', 'glass', 'light', 'thing']) cue('made', m); for (const i of [0, 1, 2]) cue('fracture', i); for (const i of [0, 2, 4]) cue('advance', i); for (const i of [1, 2, 3]) cue('setback', i);
      cue('paper'); cue('knock'); cue('block', 1); cue('dome'); cue('swell', .36); cue('cadence'); at(t, () => { mark('cue seven letters'); }); for (let i = 0; i < 7; i++) at(t + [0, .03, .05, .11, .14, .16, .3][i], () => (sfx.block ?? sfx.knock)(.6 + .06 * i));
    }
    if (scene === 'film' || scene === 'title') {
      const F = filmSound(), C = FILM.cast, B = C.birth, G = C.glass; let s0 = scene === 'title' ? 9 : 1.5; place = mood = null; app.classList.add('title-up');
      for (const t of [.6, .75, 2.2, 2.4, 2.6]) at(t, () => sfx.tick()); if (scene === 'title') at(s0 - .3, () => sfx.tap());
      at(s0, () => { mark('start'); app.classList.remove('title-up'); app.classList.add('vl-film'); place = mood = 'town'; F.room(60); }); const T0 = s0 + 5; at(s0 + 2.5, () => sfx.bell(4, .35));   // (the stray spark's bell, as story.ts calls it before the film plays)
      at(T0, () => { film.playing = true; mark('film plays'); }); const L = FILM.lab, f = (t, n, g) => at(T0 + t, () => { mark(n); g(); });
      each = () => { if (film.playing) film.t = clock - T0; }; f(L.clear, 'clear', () => F.roomEnd(.25)); f(L.key, 'key', () => F.key()); f(FILM.sky.open[0], 'sky', () => F.sky(14)); f(19, 'air', () => F.air(15)); f(C.city.stepper.word, 'word', () => F.word(988));
      f(G.speak, 'tower', () => { F.word(784); F.word(1175, .35); F.word(1568, .7); }); f(G.cheer, 'cheer', () => { F.laugh(); F.laugh(.25); }); f(G.alone, 'alone', () => F.held(6)); f(B.start, 'gather', () => F.gather(B.build + 1.2)); f(B.child.tie[1], 'child', () => F.laugh());
      f(66.2, 'handover', () => { film.playing = false; app.classList.remove('vl-film'); F.stop(1.2); phase('play'); });
    }
    if (scene === 'morning') phase('play');
    if (scene === 'warden') { phase('play'); const T = { stop: 0, come: 1.4, ask: 5.2, hush: 8.6, offer: 12.2, joke: 18.2, either: 22.4, stung: 25.2, dome: 27, take: 28.2, drain: 33, refuse: 36.8, give: 39.4, own: 39.8, mine: 40.15, look: 43.6, seen: 46, fall: 47.7, gone: 51.3, loss: 53.5, after: 56.3 };
      for (const [k, t] of Object.entries(T)) at(14 + t, () => { phase('scene', k); if (k === 'stop') { quietTo = 1; quietRate = 1 / 5.5; scape.hold(.1, 2.4); sfx.hum(1.2); } if (k === 'dome') sfx.chime(); if (k === 'fall') { quietTo = .62; quietRate = 1 / 4; scape.hold(.3, 4); } }); at(14 + 60.3, () => { phase('after'); quietTo = .55; scape.hold(.45, 3); }); }
    if (scene === 'seal') { phase('after'); quietTo = .3; const beat = 4.2; let t = 6; const go = (n, lose) => { at(t, () => { play.inward.open = true; play.seal.state = 'exchange'; mark('exchange'); }); for (let i = 1; i <= n; i++) at(t + i * beat, () => { if (i === n && lose) { play.seal.losses++; sfx.hmm(); sfx.whisper(); play.seal.state = 'between'; mark('lost'); } else sfx.whisper(); }); t += n * beat; if (!lose) { at(t + 1.5, () => { sfx.speak(1); sfx.fracture(0); play.seal.state = 'between'; mark('won'); }); t += 1.5; } t += 4; }; go(4, true); go(3, true); go(2, false); at(t, () => { play.inward.open = false; play.seal.state = 'won'; }); }
    if (scene === 'gate') { phase('after'); quietTo = .82; at(4, () => phase('gate')); at(14, () => { mark('answer'); quietTo = 0; quietRate = 1 / 2.8; }); at(21, () => { phase('end'); quietTo = 1; quietRate = 1 / 1.2; scape.hold(0, 1.2); }); let F; at(22, () => { F = filmSound(); mark('lab'); F.room(11); }); at(33, () => { F.stop(.8); run.labDone = true; mark('last picture'); quietTo = 0; quietRate = 1 / 2.5; scape.hold(1, 2.5); }); }
    timers.sort((a, b) => a.t - b.t); let k = 0; const dt = 1 / 60;
    // a pause for whatever is made ahead (the voices are worked out a piece at a time)
    if (scene !== 'cues') { scape.setPlace('town'); scape.tick(0); for (let i = 0; i < 1500 && 'folkReady' in scape && !scape.folkReady; i++) await new Promise(r => setTimeout(r, 10)); }
    while (clock < secs - .1) { clock += dt; while (k < timers.length && timers[k].t <= clock) timers[k++].f(); each?.(); const q = raf; raf = []; for (const f of q) f(clock * 1000); const s = run.state; s.quiet += Math.max(-dt * quietRate, Math.min(dt * quietRate, quietTo - s.quiet)); scape.setMood(mood); scape.setPlace(place); scape.quiet(s.quiet); scape.tick(dt); if (!(Math.round(clock * 60) % 600)) await new Promise(r => setTimeout(r, 0)); }
    const b = await O.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), i16 = new Int16Array(l.length); for (let i = 0; i < l.length; i++) i16[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
    const u = new Uint8Array(i16.buffer); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return { pcm: btoa(s), ev: [...window.__vlSfxLog.map(e => [e.t, 'sfx.' + e.name]), ...window.__vlSoundLog.map(e => [e.t, e.name]), ...line.map(e => [+e.t.toFixed(3), e.name])].sort((a, b) => a[0] - b[0]) };
  }, scene);
  const d = `${out}/${scene}`; mkdirSync(d, { recursive: true }); const pcm = Buffer.from(E.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(96000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(d + '/sound.wav', Buffer.concat([h, pcm])); writeFileSync(d + '/sound-events.json', JSON.stringify(E.ev)); await page.close();
  console.log(execFileSync('python', ['tools/probes/sn2-table.py', d], { encoding: 'utf8' }).trim());
} } finally { await browser.close(); }
