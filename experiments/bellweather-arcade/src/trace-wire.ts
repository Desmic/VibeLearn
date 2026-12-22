import * as T from 'three';
import { tracing, trace, traceApi, traceClock, tap, watchValues, watchSound, watchGl, watchFrames, watchErrors, watchClips, traceView, callers } from './kit/trace';
import { frozenBy, shotOwner } from './held';

// The flight recorder wired to the game (task DX1; the recorder itself is kit/trace.ts). Runs only with `?trace=1`: it listens at the
// objects everything already passes through (the voices, the named sounds, the guide's lines, the run, the play, the graphics
// context), from outside, so no feature carries a line for it and with the switch off nothing here runs at all.
//   window.__vlTrace   dump(), since(t), around(t, secs), last(secs), clear(), count
//   kinds: line (shown, ended) · voice (played, cut, no clip) · sound (asked for by name, and by whom) · source (any other sound
//   started) · music · shot · control · run · play · page · word · clip · frame · script · gpu · error · warn · input · at

export interface WireOpts {
  renderer: T.WebGLRenderer; scene: T.Scene; camera: T.Camera; host: HTMLElement;
  clock: () => { t: number; frame: number }; zip: () => T.Vector3;
  story: () => any; guide: () => any; title: () => boolean; paused: () => boolean; ride: () => boolean;
}

export function wireTrace(o: WireOpts) {
  if (!tracing) return;
  const W = window as any, v3 = new T.Vector3();
  W.__vlTrace = traceApi; traceClock(o.clock);
  const short = (s: unknown) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 140);
  watchErrors(o.renderer.domElement);
  trace('page', 'trace on', { address: location.search.slice(1), size: [innerWidth, innerHeight] });

  // ── the named sounds: what was asked for, what played instead (its own log says `asked>played`), who asked ──
  const S = W.__vlSfx; let asked: string | null = null, nested = 0;
  W.__vlSfxLog = { length: 0, push(e: { name: string }) { asked = e.name; } };
  if (S) for (const k of Object.keys(S)) {
    if (k === 'muted' || k === 'setMuted' || k === 'route') continue; const f = S[k]; if (typeof f !== 'function') continue;
    S[k] = (...a: unknown[]) => {
      if (nested) return f(...a);   // (one named sound made of others is one event)
      const by = callers(4, /^sfx\.js/); asked = null; nested++; let r: unknown; try { r = f(...a); } finally { nested--; }
      const [, to] = (asked ?? k).split('>'); trace('sound', to ? `${k} > ${to}` : k, { by, ...(a.length ? { args: a.map(x => typeof x === 'number' ? +x.toFixed(2) : short(x)) } : {}), ...(asked === null ? { silent: S.muted ? 'muted' : 'no audio yet' } : {}) });
      return r;
    };
  }
  // the bed's own events (birds, water, a phrase): they come by name, so their sources are not written down again
  W.__vlSoundLog = { length: 0, push(e: { name: string }) { trace('music', e.name); } };
  watchSound(by => nested > 0 || by.some(b => /^(kit\/(soundscape|instruments|voice)|sfx)\.js/.test(b)));
  const M = W.__vlScape;
  if (M) for (const k of ['setMood', 'setPlace', 'cue', 'theme', 'hold', 'addLayer', 'clearLayers', 'warm', 'drop', 'slot']) {
    let was = ''; tap(M, k, (a, r, by) => { const key = JSON.stringify(a); if (/^(setMood|setPlace|warm)$/.test(k)) { if (key === was) return; was = key; } trace('music', k, { args: a, ...(typeof r === 'boolean' ? { taken: r } : {}), by: by.slice(0, 3) }); });
  }

  // ── the voices ──
  const V = W.__vlVoice, missed = new Map<string, number>();
  if (V) {
    tap(V, 'has', (a, r, by) => { if (r) return; const id = a.join('|'), now = performance.now(); if (now - (missed.get(id) ?? -1e9) < 6000) return; missed.set(id, now);
      trace('voice', 'no clip', { who: a[0], text: short(a[1]), looked: V.lookedUp?.(a[0], a[1]) ?? null, by }); });
    const play = V.play.bind(V);
    V.play = (who: string, text: string, opts: any = {}) => {
      const by = callers(5, /^(kit\/voice)\.js/), look = V.lookedUp?.(who, text), at = performance.now();
      trace('voice', 'asked', { who, text: short(text), key: look?.key ?? null, channel: opts.channel ?? 'line', gain: opts.gain === undefined ? 1 : +opts.gain.toFixed(2), by });
      return play(who, text, opts).then((h: any) => {
        if (!h) { trace('voice', 'did not sound', { who, text: short(text), why: !look?.made ? 'no clip' : 'audio not started, or the clip would not load', key: look?.key ?? null }); return h; }
        trace('voice', 'plays', { who, text: short(text), key: look?.key ?? null, secs: +h.duration.toFixed(2), late: Math.round(performance.now() - at) });
        let over = false; const stop = h.stop; h.stop = () => { if (!over) { over = true; trace('voice', 'cut', { who, text: short(text), by: callers(4, /^kit\/voice\.js/) }); } stop(); };
        setTimeout(() => { if (!over) { over = true; trace('voice', 'ends', { who, text: short(text) }); } }, h.duration * 1000);
        return h;
      });
    };
  } else trace('voice', 'off', { why: 'the page was opened with voices=0' });

  // ── lines on screen: the guide's, a townsperson's greeting, the film's and the lab's ──
  const G = o.guide();
  if (G) { tap(G, 'bark', (a, r, by) => trace('line', 'asked', { who: a[0], text: short(a[1]), secs: a[2] || undefined, voiced: r || 0, by: by.slice(0, 4) }));
    tap(G, 'say', (a, _r, by) => trace('line', 'asked', { who: a[2]?.speaker ?? '', text: short(a[0]), card: true, by: by.slice(0, 4) }));
    tap(G, 'quiet', (a, _r, by) => { if (up.size) trace('line', 'quiet', { who: a[0] ?? 'everyone', by: by.slice(0, 3) }); }); }
  const up = new Map<string, { who: string; text: string; at: number; len: number }>(), greet = o.host.querySelector<HTMLElement>(':scope > .speech:not(.bark)');
  let greetWas = '';
  if (greet) new MutationObserver(() => { const t = greet.hidden ? '' : `${greet.dataset.who}|${greet.textContent}`; if (t === greetWas) return; if (greetWas) trace('line', 'ended', { who: greetWas.split('|')[0], text: greetWas.split('|')[1], why: t ? 'replaced' : 'timed out', where: 'greeting' }); if (t) trace('line', 'shown', { who: greet.dataset.who, text: greet.textContent, where: 'greeting' }); greetWas = t; }).observe(greet, { attributes: true, childList: true, characterData: true, subtree: true });
  const where = (at: (() => T.Vector3 | null) | null) => { const p = at?.(); if (!p) return 'top of the screen'; v3.copy(p).project(o.camera); return v3.z > 1 ? 'behind the lens' : [+((v3.x + 1) / 2).toFixed(2), +((1 - v3.y) / 2).toFixed(2)]; };
  const tickLines = () => {
    if (!G) return; const now = performance.now(), seen = new Set<string>(), list = (G.onScreen() as any[]).filter(l => l.kind !== 'label');
    for (const l of list) { const k = `${l.key}|${l.who}|${l.text}`; seen.add(k); if (up.has(k)) continue;
      up.set(k, { who: l.who, text: l.text, at: now, len: l.len }); trace('line', 'shown', { who: l.who, text: short(l.text), as: l.kind, on: where(l.at), secs: +l.len.toFixed(1) }); }
    for (const [k, l] of up) if (!seen.has(k)) { up.delete(k); const age = (now - l.at) / 1000, next = list.find(x => x.key === k.split('|')[0]) ?? list[0];
      trace('line', 'ended', { who: l.who, text: short(l.text), after: +age.toFixed(1), why: next ? `replaced by ${next.who}: ${short(next.text).slice(0, 40)}` : age < l.len - .3 ? 'cut before its time' : 'timed out' }); }
  };
  new MutationObserver(ms => { for (const m of ms) { for (const n of m.addedNodes) if ((n as HTMLElement).tagName === 'P' && (n as HTMLElement).querySelector('b')) trace('line', 'shown', { text: short(n.textContent), where: 'film or lab' }); } }).observe(o.host, { childList: true, subtree: true });

  // ── values that change: who has the lens, who has control, where the run and the play are ──
  const w = watchValues(), run = () => W.__vlRun, play = () => W.__vlPlay;
  let shotAt = 0, shotWas: string | null = null, cutWas: unknown, ctlAt = 0, ctlWas: string | null = null;
  const tickShot = () => { const s = o.story()?.shot ?? null, who = shotOwner(o.story()), now = performance.now(), cut = s?.cut;
    if (who !== shotWas) { trace('shot', who ? 'taken' : 'given back', { who: who ?? shotWas, ...(shotWas ? { from: shotWas, heldFor: +((now - shotAt) / 1000).toFixed(2) } : {}) }); shotWas = who; shotAt = now; }
    else if (who && cut !== undefined && cut !== cutWas) trace('shot', 'cut', { who });
    cutWas = cut; };
  const tickControl = () => { const film = W.__vlFilm?.playing ? 'the opening film' : W.__vlLab?.playing ? 'the lab shot' : null, why = o.paused() ? 'paused' : film ?? (o.title() ? 'the title' : o.ride() ? 'a ride' : frozenBy(o.story(), G)?.replace(/, ([\d.-]+ s in|step \w+)$/, '') ?? null), now = performance.now();
    if (why === ctlWas) return; trace('control', why ? 'taken from the player' : 'given back to the player', { by: why ?? ctlWas, ...(ctlWas ? { from: ctlWas, heldFor: +((now - ctlAt) / 1000).toFixed(2) } : {}) }); ctlWas = why; ctlAt = now; };
  w.add('run', 'phase', () => run()?.phase); w.add('run', 'step', () => run()?.phase === 'scene' ? run().step : null); w.add('run', 'page caught', () => run()?.caught);
  w.add('run', 'film board', () => W.__vlFilm?.playing ? W.__vlFilm.board : null);
  w.add('play', 'phase', () => play()?.phase); w.add('play', 'Mira\'s page', () => play()?.page.state, 3); w.add('play', 'shell', () => play()?.trap?.state);
  w.add('play', 'problem solved', () => play()?.problems.filter((p: any) => p.solved).map((p: any) => p.id + (p.how ? ` (${p.how})` : '')), 6);
  w.add('play', 'ring open', () => play()?.inward?.open); w.add('play', 'pool solved', () => play()?.inward?.solved, 6);
  w.add('play', 'seal', () => play()?.seal ? [play().seal.state, play().seal.exchange] : null, 3);
  w.add('play', 'seal says', () => play()?.seal?.duel?.exchange ? [play().seal.duel.said, play().seal.duel.last] : null);
  w.add('play', 'wheel open', () => play()?.pieces?.wheel?.isOpen); w.add('play', 'say line open', () => W.__vlDream?.line?.isOpen);
  w.add('word', 'words he has', () => play()?.met, 6); w.add('word', 'words borrowed', () => play()?.borrowed?.map((b: any) => b[0]), 6);
  // what he made (by word and how many), and the letters that fell when a word was dropped
  let made = new Map<string, number>(), fell = 0;
  const tickMade = () => { const P = play(); if (!P) return; const now = new Map<string, number>(); for (const t of P.things) now.set(t.word, (now.get(t.word) ?? 0) + t.members);
    for (const [k, n] of now) if (n !== (made.get(k) ?? 0)) trace('word', n > (made.get(k) ?? 0) ? 'made' : 'fewer', { word: k, now: n }); for (const k of made.keys()) if (!now.has(k)) trace('word', 'gone', { word: k }); made = now;
    const b = P.blocks.length; if (b > fell) trace('word', 'letters fell', { letters: b - fell }); fell = b; };
  let wired = false; const wirePlay = () => { const P = play(); if (wired || !P) return; wired = true;
    tap(P, 'say', (a, _r, by) => trace('word', 'said', { text: short(a[0]), phase: P.phase, by: by.slice(0, 2) })); tap(P, 'lose', () => trace('word', 'every word lost')); tap(P, 'regain', () => trace('word', 'every word back')); };
  // what the player pressed (walking keys left out: `at` says where he went)
  addEventListener('keydown', e => { if (!e.repeat && !/^(Key[WASD]|Arrow)/.test(e.code)) trace('input', 'key ' + e.code); }, true);
  addEventListener('pointerdown', e => trace('input', e.pointerType === 'touch' ? 'touch' : 'press', { x: Math.round(e.clientX), y: Math.round(e.clientY) }), true);
  document.addEventListener('visibilitychange', () => trace('page', document.hidden ? 'hidden' : 'shown'));

  // ── people's clips, only for who is in view ──
  const frustum = new T.Frustum(), mat = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 1);
  const nameOf = (r: T.Object3D) => { const p: string[] = []; for (let q: T.Object3D | null = r; q && p.length < 2; q = q.parent) if (q.name && !/^(Scene|Armature|root|rig|AuxScene)$/i.test(q.name)) p.push(q.name); return p.join(' < ') || 'someone'; };
  const inView = (r: T.Object3D) => { for (let q: T.Object3D | null = r; q; q = q.parent) if (!q.visible) return false; r.getWorldPosition(ball.center); ball.center.y += 1; return ball.center.distanceTo(o.camera.position) < 30 && frustum.intersectsSphere(ball); };
  const clips = watchClips(T.AnimationMixer.prototype, nameOf, inView);

  // ── frames, and what the card was given in them ──
  // (whose a new program is: the first drawn thing whose material uses it, by its name and its parents')
  const whose = (ps: object[]) => { const out: string[] = ps.map(() => ''), props = (o.renderer as any).properties;
    o.scene.traverse(q => { const ms = (q as T.Mesh).material; if (!ms) return; for (const m of Array.isArray(ms) ? ms : [ms]) props.get(m).programs?.forEach?.((p: any) => { const i = ps.indexOf(p.program); if (i < 0 || out[i]) return;
      const up: string[] = []; for (let r: T.Object3D | null = q; r && up.length < 3; r = r.parent) if (r.name && r !== o.scene) up.push(r.name); out[i] = `${up.join(' < ') || q.type}${m.name ? ` (${m.name})` : ''}`; }); });
    return out; };
  const frames = watchFrames(watchGl(o.renderer.getContext(), whose));
  let n = 0; const at = new T.Vector3(1e9, 0, 0);
  // (each part timed: a slow one is written down, so the recorder's own cost is never read as the game's)
  const parts: [string, () => void][] = [['view', () => { mat.multiplyMatrices(o.camera.projectionMatrix, o.camera.matrixWorldInverse); frustum.setFromProjectionMatrix(mat); wirePlay(); }],
    ['shot', tickShot], ['control', tickControl], ['values', () => w.tick()], ['lines', () => { if (n % 2 === 0) tickLines(); }], ['made', () => { if (n % 6 === 0) tickMade(); }], ['clips', () => clips.tick()],
    ['place', () => { if (n % 60 === 0 && at.distanceTo(o.zip()) > 1) { at.copy(o.zip()); trace('at', at.toArray().map(x => x.toFixed(1)).join(', ')); } }]];
  const each = () => { requestAnimationFrame(each); frames.tick(); n++;
    for (const [name, f] of parts) { const t0 = performance.now(); f(); const ms = performance.now() - t0; if (ms > 10) trace('page', 'the recorder itself took', { ms: Math.round(ms), part: name }); } };
  requestAnimationFrame(each);
  if (new URLSearchParams(location.search).get('tracehud') === '1') traceView(o.host);
}
