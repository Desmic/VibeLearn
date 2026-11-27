import * as T from 'three';
import type { Guide } from './guide';
import type { Station } from './kit/station';
import { sfx } from './sfx';
import { HOLO, beam, glyph, holoMaterial, setHolo, sparks } from './kit/holo';
import { buildNeuralNet } from './kit/neural-net';
import { fedBy, ladderEngine } from './kit/ladder';
import { sayingsInWorld } from './kit/sayings';
import type { EchoContent } from './worlds/first-words-echo';
import type { CastFacts } from './kit/big-say';

// Zip's speech engine, projected as a hologram from his chest coil.
//   ring  = the context: the words the engine reads, in order
//   net   = the engine itself, a small neural network: each word in the ring sends light up
//           through its layers, and the streams meet in the guesses (kit/neural-net). Around it
//           the dormant web, mostly dark: the rest of Zip's voice, lit coil by coil
//   fan   = its guesses for the next word, brighter = more confident. Once the player has seen a cast's chances, a
//           guess is drawn sized by its chance even when they are asked to call it; a long-press on a guess (a tap
//           when not calling, a hover with a mouse) draws gold threads to the sayings in the town that fed it
//           ("read 3×"): what it was trained on is gold, on the town; what it reads now is teal, in the ring (task C)
//   loop  = the spoken word flowing back into the ring
// What it says comes from its next-word engine (kit/ladder.ts over kit/ngram.ts: what it has read);
// what the skiff does with it, the station's rules (derived from the same engine). Commit, then
// witness: after the word flies to the skiff the hologram folds into Zip's chest and the camera
// watches the skiff's scene (keyed by outcome class), then it opens again.

/** the machine's scenes, by outcome class (worlds/*: ladder.outcomes); `hear` returns how long it plays */
export type Hear = 'wobble' | 'sink' | 'hang' | 'home' | 'strain' | 'wake' | 'moon' | 'point';
interface Opts {
  guide: Guide; host: HTMLElement; camera: T.Camera; station: Station;
  zip: () => T.Vector3;
  /** the words Zip carries (absorbed or made), in order */
  carried: () => string[];
  carry: (word: string) => void;
  /** where spoken words fly to (the machine that listens) */
  target: () => T.Vector3;
  /** the machine reacts to what it heard; seconds the scene lasts */
  hear: (kind: Hear) => number;
  onThought?: (id: string) => void;
  /** a cast brought the next words into reach (ladder reach step name), once its scene has played */
  onReach?: (step: string) => void;
  /** a tap that is for the world, not the engine (a word that came on the wind): true if used */
  worldTap?: (ray: T.Raycaster) => boolean;
  /** extra awake share from finds out in the world (stray sparks of his voice) */
  bonus?: () => number;
  onComplete: () => void;
  /** a game, not the stop that wakes his voice (Mira's sentence, the opening): his net neither wakes further nor
   *  thinks aloud about itself, and the finished sentence plays this scene (default: 'wake') */
  game?: { scene: Hear };
  /** while a scene plays, where the camera should look as well as at the machine (Mira's game: the moon, as the skiff
   *  rears at it; run 37 never saw what the engine's "moon" meant) */
  lookFor?: (kind: Hear) => T.Vector3 | null;
  /** ...or a shot of its own to watch the scene from, cut to and back (run 41: a moon behind the engine's shot, turned
   *  to in place, tipped the view into the underside of the outlook's canopy: "staring at the underside of some building") */
  watchFrom?: (kind: Hear) => { pos: T.Vector3; look: T.Vector3 } | null;
  /** what the engine did on a cast, as its word is spoken (kit/big-say.ts reads it); `light` re-lights the path the
   *  engine took through the net */
  onSaid?: (c: CastFacts, light: () => void) => boolean | void;
}

export function buildEngine(scene: T.Scene, o: Opts) {
  const g = o.guide, st = o.station, c = o.station.spec.content as unknown as EchoContent, L = c.lines, LD = c.ladder;
  const N = c.slots, eng = ladderEngine(LD), MADE = new Set([LD.made]), SAY = c.sayings;
  const holo = new T.Group(); holo.name = 'engine-hologram'; holo.visible = false; scene.add(holo);
  const world = new T.Group(); scene.add(world);        // things that leave the hologram (spoken words)
  const fx = sparks(world, 48);

  // ── layout (local: x right, y up, the group faces the camera) ──
  const slotAt = (i: number) => slotAtN(N, i);
  const CORE = new T.Vector3(0, .78, 0);
  const frames = Array.from({ length: N }, (_, i) => { const m = glyph('', { height: .34, color: HOLO.dim, frame: true, intensity: 1.1 }); m.scale.x = .5 / (m.geometry as T.PlaneGeometry).parameters.width; m.position.copy(slotAt(i)); holo.add(m); return m; });
  const slotWords: (T.Mesh | null)[] = Array(N).fill(null);
  // a field of dark glass behind the hologram: light reads against it even under a bright sky
  const fieldTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d')!; const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, 'rgba(3,14,26,.86)'); gr.addColorStop(.72, 'rgba(5,24,40,.7)'); gr.addColorStop(.93, 'rgba(111,224,201,.35)'); gr.addColorStop(1, 'rgba(111,224,201,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const field = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ map: fieldTex, transparent: true, depthWrite: false, toneMapped: false }));
  field.scale.set(1.86, 1.42, 1); field.position.set(0, .6, -.4); field.renderOrder = 8; holo.add(field);
  const halo = new T.Mesh(new T.TorusGeometry(1.62, .009, 6, 96), holoMaterial({ color: HOLO.found, opacity: .45, scan: 0 })); halo.scale.set(1, .32, 1); halo.position.set(0, -.12, -.12); holo.add(halo);
  const halo2 = halo.clone(); halo2.scale.set(1.08, .36, 1); halo2.position.y = -.2; holo.add(halo2);
  // the engine: a neural net from the ring (inputs) to the guess fan (outputs). Desmic, 25 Oct: the
  // voice coming back "coil by coil" went unseen in five runs as words; asked for "an actual
  // representation of neural net, showing some activations … a sense of beauty and awe"
  const net = zipNet(N);
  holo.add(net.group);
  const expose = () => { (window as unknown as { __vlNet?: typeof net }).__vlNet = net; };   // tests: which nodes a ring lights, how much is awake (the open engine's)
  expose();
  let woken = false;   // the dormant web wakes a little at a time, and stays woken
  const coreGrp = new T.Group(); coreGrp.position.copy(CORE); holo.add(coreGrp);
  const coreHit = new T.Mesh(new T.SphereGeometry(.32, 8, 6), new T.MeshBasicMaterial({ visible: false })); coreGrp.add(coreHit);
  // the projection cone from Zip's chest to the ring
  const coneGeo = new T.CylinderGeometry(1, .05, 1, 28, 1, true); coneGeo.translate(0, .5, 0);
  const cone = new T.Mesh(coneGeo, holoMaterial({ color: HOLO.found, opacity: .1, edge: 1.4, intensity: 1.2 })); cone.frustumCulled = false; world.add(cone);
  // the loop conduit: from the core around to the next empty slot
  const loopMat = holoMaterial({ color: HOLO.found, opacity: .9, intensity: 2.2, scan: 0, flow: 1 });
  let loopMesh: T.Mesh | null = null, loopCurve: T.CatmullRomCurve3 | null = null;
  const buildLoop = (to: number, part = 1) => {
    if (loopMesh) { holo.remove(loopMesh); loopMesh.geometry.dispose(); }
    const end = slotAt(to).add(new T.Vector3(0, -.24, .02));
    loopCurve = new T.CatmullRomCurve3([CORE.clone().add(new T.Vector3(.22, 0, 0)), new T.Vector3(1.2, .95, .05), new T.Vector3(1.5, .15, .06), new T.Vector3(end.x + .4, end.y - .26, .05), end]);
    const pts = loopCurve.getSpacedPoints(48).slice(0, Math.max(2, Math.round(48 * part)));
    loopMesh = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .026, 6, false), loopMat); holo.add(loopMesh);
    return loopCurve;
  };
  // guesses: from the engine, for the words in the ring
  let fan: { m: T.Mesh; pct: T.Mesh; w: number; word: string; at: T.Vector3 }[] = [];
  const clearFan = () => { threads(null); for (const f of fan) { holo.remove(f.m, f.pct); } fan = []; };
  // ── threads: from a guess to the sayings that fed it (what the engine read, written on the town) ──
  let seenWhy = false;   // a cast has shown its chances: from now the fan is drawn sized by chance, even when calling
  const thr = { group: new T.Group(), word: null as string | null, pinned: false, info: null as null | { word: string; count: number; places: string[]; lines: string[] } };
  holo.add(thr.group); const thrWorld = new T.Group(); world.add(thrWorld);
  const drop = (g: T.Group) => { for (const ch of [...g.children]) { g.remove(ch); const m = ch as T.Mesh; m.geometry?.dispose(); } };
  /** draw the threads for one guess ('*': every guess in the fan), or none. In the hologram: "read 3×" under the guess;
   *  in the world, a gold thread from the guess to each place in the town whose sayings fed it; on the screen, each
   *  place's sayings pinned to the place (parked at the screen's edge, pointing to it, when it is out of view: they are
   *  written on the town, not in the engine; at 844x390 a hologram glyph that small could not be read) */
  const notes = new Map<string, HTMLElement>(), hidPct: T.Mesh[] = [];
  const unpinAll = () => { for (const [id, el] of notes) { g.overlay.unpin(id); el.remove(); } notes.clear(); };
  const note = (id: string, cls: string, html: string, at: () => T.Vector3 | null, opts: Parameters<typeof g.overlay.pin>[3]) => {
    const el = document.createElement('div'); el.className = cls; el.innerHTML = html; o.host.appendChild(el); notes.set(id, el); g.overlay.pin(id, el, at, opts); };
  function threads(word: string | null, pinned = false) {
    if (word === thr.word && pinned === thr.pinned) return;
    drop(thr.group); drop(thrWorld); unpinAll(); thr.word = word; thr.pinned = pinned; thr.info = null; sayingsInWorld.built?.glow([]);
    for (const f of hidPct.splice(0)) f.visible = true;
    if (!word || !SAY || !fan.length) return;
    const fed = fedBy(LD, ring().length ? ring() : last?.ring ?? [], eng), byPlace = new Map<string, { line: string; count: number }[]>();
    const placeOf = (line: string) => SAY.places.find(p => p.id === SAY.lines.find(l => l.line === line)?.place);
    for (const f of fan) {
      if (word !== '*' && f.word !== word) continue;
      const gs = fed.guesses.find(x => x.word === f.word); if (!gs) continue;
      const from = toWorld(f.at);
      if (f.pct.visible) { f.pct.visible = false; hidPct.push(f.pct); }   // its chance gives way to how often it was read
      note('thread-n-' + f.word, 'thread-count', `read ${gs.count}×`, () => toWorld(f.at), { rank: 9, keep: true, lift: -32 });   // (below the word: at -18 it hid the small ones)
      for (const l of gs.lines) {
        const p = placeOf(l.line); if (!p) continue;
        const list = byPlace.get(p.id) ?? []; if (!list.some(x => x.line === l.line)) list.push(l); byPlace.set(p.id, list);
      }
      for (const id of new Set(gs.lines.map(l => placeOf(l.line)?.id).filter((x): x is string => !!x))) {
        const at = sayingsInWorld.built?.anchor(id) ?? new T.Vector3(...SAY.places.find(p => p.id === id)!.at);
        const b = beam({ color: HOLO.made, radius: .018, flow: true }); b.set(from, at); thrWorld.add(b.mesh);
      }
    }
    for (const [id, ls] of byPlace) {
      const p = SAY.places.find(x => x.id === id)!, at = sayingsInWorld.built?.anchor(id) ?? new T.Vector3(...p.at);
      note('thread-p-' + id, 'thread-note', `${p.title ? `<b>${p.title}</b>` : ''}${ls.map(l => `<span>“${l.line}”${l.count > 1 ? ` ×${l.count}` : ''}</span>`).join('')}`, () => at, { rank: 9, keep: true, edge: true, lift: 14 });
    }
    sayingsInWorld.built?.glow([...byPlace.keys()]);
    thr.info = { word, count: fed.guesses.filter(x => word === '*' || x.word === word).reduce((a, x) => a + x.count, 0), places: [...byPlace.keys()], lines: [...byPlace.values()].flat().map(x => x.line) };
  }
  /** what each input of the net carries: the word in that slot, or nothing */
  const inputs = () => Array.from({ length: N }, (_, i) => { const w = st.state['s' + i] as string; return w && w !== 'none' ? w : null; });

  // ── HUD: a prompt and a tray of carried words (easy to tap on a phone) ──
  const tray = document.createElement('div'); tray.className = 'engine-tray'; tray.hidden = true;   // (in the page only while open: two engines, one tray)
  const promptEl = document.createElement('div'); promptEl.className = 'engine-prompt'; promptEl.hidden = true;
  const say = (html: string) => { promptEl.innerHTML = html; promptEl.hidden = false; };

  let leaving = false;
  let open = false, busy = false, t = 0;
  const misses = LD.reach.map(() => 0);   // casts at each reach step that did not move on (hints fade in: ladder data)
  const timers: { at: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => timers.push({ at: t + s, fn });
  const ring = () => Array.from({ length: N }, (_, i) => st.state['s' + i] as string).filter(w => w !== 'none');
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const toWorld = (v: T.Vector3) => holo.localToWorld(v.clone());
  /** predict, then cast: is the player being asked to call the engine's next word right now? */
  const predictable = () => Object.keys(st.engine.spec.actions).some(a => a.startsWith('predict.') && st.allowed(a));
  const guessed = () => { const w = st.state.guess as string; return w && w !== 'none' ? w : null; };

  const renderRing = (pop = -1) => {
    const r = ring();
    for (let i = 0; i < N; i++) {
      const w = r[i];
      if (slotWords[i] && slotWords[i]!.userData.word !== w) { holo.remove(slotWords[i]!); slotWords[i] = null; }
      if (w && !slotWords[i]) {
        const m = glyph(w, { height: .28, color: MADE.has(w) ? HOLO.made : HOLO.found, intensity: 2 }); const mw = (m.geometry as T.PlaneGeometry).parameters.width; if (mw > .49) m.scale.x = .49 / mw; m.userData.sx = m.scale.x; m.userData.word = w; m.position.copy(slotAt(i)).add(new T.Vector3(0, 0, .01)); m.userData.slot = i; holo.add(m); slotWords[i] = m;
        if (i === pop) { m.scale.set(.2, .2, 1); fx.burst(toWorld(slotAt(i)), 8, 1, MADE.has(w) ? HOLO.made : HOLO.found); }
      }
      setHolo(frames[i].material as T.Material, { color: w ? HOLO.found : HOLO.dim, intensity: w ? 1.3 : .9 });
    }
  };
  const renderTray = () => {
    const inRing = new Set(ring()), words = o.carried().filter(w => !inRing.has(w));
    tray.innerHTML = `<div class="engine-words">${words.length ? words.map(w => `<button class="holo-chip${MADE.has(w) ? ' made' : ''}" data-w="${w}" data-action="load.${w}" ${busy ? 'disabled' : ''}>${w}</button>`).join('') : (ring().length ? '<span class="holo-none">Every word you have is on the ring. Cast, or absorb more from the world.</span>' : '<span class="holo-none">No words yet. Absorb some from the world!</span>')}</div>
      <div class="engine-buttons"><button class="holo-cast" data-act="cast" data-action="cast" ${ring().length && !busy ? '' : 'disabled'}>Cast ✦</button>${ring().length ? `<button class="holo-quiet" data-act="clear" ${busy ? 'disabled' : ''} aria-label="Clear the ring">↺ Clear</button>` : ''}<button class="holo-quiet" data-act="close">Step away</button></div>`;
  };
  // while the ring is being edited, the engine's guess for what's in it now, dim, so a word in or
  // out visibly changes what it would say (run 14: "make the guess change when the ring changes").
  // Before the cast that ends with "toward" its guesses show without their chances: call one, or cast.
  const preview = () => {
    if (!open || busy) return; const words = ring(); if (!words.length) { clearFan(); net.rest(); return; }
    const ask = predictable() || !!guessed();
    showFan(words, null, ask); net.preview(inputs(), eng.fan(words).map(g => g[1]));
    if (ask) say(guessed() ? L.predicted.replace('{word}', guessed()!) : L.predict);
  };
  const refresh = (pop = -1) => { renderRing(pop); renderTray(); preview(); };

  const load = (w: string) => { if (busy) return; const r = st.act('load.' + w); if (!r.ok) { sfx.boing(); g.toast('The ring is full. Tap a word in it to take it out.', 1500); return; } sfx.place(); refresh(ring().length - 1); };
  const unload = (i: number) => { if (busy) return; const r = st.act('unload.' + i); if (r.ok) { sfx.tap(); fx.burst(toWorld(slotAt(i)), 6, .8); refresh(); } };
  const predict = (w: string) => {
    if (busy || !st.allowed('predict.' + w)) return false;
    const r = st.act('predict.' + w); if (!r.ok) return false;
    sfx.tap(); const f = fan.find(x => x.word === w); if (f) fx.burst(toWorld(f.at), 12, 1.2, HOLO.made);
    preview(); return true;
  };

  // ── casting: read → guess → speak → the machine reacts ──
  const cast = () => {
    if (busy || !open) return;
    const words = ring(); if (!words.length) { say(L.empty); sfx.boing(); return; }
    const call = guessed(), asked = predictable() || !!call;
    seenWhy = true;
    g.dropReacts();   // a new attempt: what Zip said about the last scene no longer applies
    const res = st.act('cast'); if (!res.ok) return;
    if (res.events.includes('nothing-loaded')) { say(L.empty); return; }
    const heard = eng.cast(words), said = heard.adds.length > 1 ? heard.adds.join(' ') : eng.says(words);
    const ruled = res.events.find(e => e.startsWith('outcome:'))?.slice(8);
    last = { ring: words, said, outcome: heard.outcome };
    if (ruled !== heard.outcome) console.error(`[engine] the rules say "${ruled}", the engine "${heard.outcome}" for "${words.join(' ')}"`);
    busy = true; renderTray(); say(L.reading); promptEl.classList.add('quiet');
    // what the engine did, for the Big Say: read from the cast itself (its words, its outcome, the call against its favourite)
    const key = words.join(' ') + '|' + st.state.phase, fav = eng.fan(words)[0]?.[0] ?? null;
    const facts: CastFacts = { station: st.spec.id, ring: words, adds: heard.adds, end: LD.engine.end, success: !!LD.outcomes[heard.outcome]?.success,
      firstOfRing: !castRings.has(key), call, callRight: !!call && call === eng.says(words), callNotFavourite: !!call && (call === LD.engine.unsure || call !== fav) };
    castRings.add(key);
    think(words, said, () => react(res.events, said, words, call), facts, asked);
  };
  /** the reading animation, the guess fan, and the spoken word flying to the machine */
  let bigSaid = false;   // a Big Say writes this cast's sentence across the sky: the finale's banner stands aside
  const castRings = new Set<string>();   // rings already cast at this engine (a first cast of a ring can wake something)
  const think = (words: string[], said: string, then: () => void, facts?: CastFacts, asked = false) => {
    // every word in the ring sends its light up through the net at once (it reads them all), and the
    // streams meet in the guesses; a different ring lights a different pattern
    clearFan();
    words.forEach((_, i) => later(i * .05, () => { sfx.tick(); const sw = slotWords[i]; if (sw) sw.scale.set((sw.userData.sx ?? 1) * 1.18, 1.18, 1); }));
    const first = said.split(' ')[0], gs = eng.fan(words), up = net.fire(inputs(), gs.map(g => g[1]), gs.findIndex(g => g[0] === first), .26);
    sfx.hum(1.2);
    // a called cast: its chances show, and the threads to what fed its word (all of them when it was unsure), a moment longer
    const why = asked && !!SAY;
    later(up, () => { showFan(words, first); if (why) threads(first === LD.engine.unsure ? '*' : first, true); });
    later(up + (why ? 2.2 : .9), () => { speak(said, then); if (facts) bigSaid = !!o.onSaid?.(facts, () => { const g2 = eng.fan(words); net.fire(inputs(), g2.map(g => g[1]), g2.findIndex(g => g[0] === first), .1); net.bloom(); }); });
  };
  const showFan = (words: string[], said: string | null, ask = false) => {
    clearFan(); const dim = said === null;   // a preview: what it would say, before casting
    const pick = guessed();
    eng.fan(words).forEach(([w, p], i) => {
      const top = dim ? ask && w === pick : w === said, at = FAN[i].clone();
      // asked to call it: no chances shown (the cast shows them). The very first call, every guess the same size; once
      // a cast has shown what the chances mean (and where they come from: the threads), sized by its chance
      const even = ask && !seenWhy, h = even ? .22 : .16 + .2 * p;
      const m = glyph(w === '.' ? 'END' : dim && !ask && i === 0 ? w + '?' : ask ? w + '?' : w, { height: h, color: top ? HOLO.made : HOLO.found, intensity: ask ? (top ? 2.4 : even ? 1.6 : .9 + 1.6 * p) : (.6 + 2.2 * p) * (dim ? .6 : 1) }); m.position.copy(at); m.userData.guess = w; holo.add(m);
      const pct = glyph(ask ? '' : `${Math.round(p * 100)}%`, { height: .11, color: top ? HOLO.made : HOLO.found, intensity: 1.2 }); pct.position.copy(at).add(new T.Vector3(0, -.2 - .08 * p, 0)); pct.visible = !ask; holo.add(pct);
      m.scale.setScalar(.1); fan.push({ m, pct, w: p, word: w, at });
    });
    // asked to call it, and it may not be sure here: "…um?" is a call too (calling the fizzle), off to one side
    const U = LD.engine.unsure;
    if (ask && st.engine.spec.actions['predict.' + U] && (st.allowed('predict.' + U) || pick === U)) {
      const at = FAN_UNSURE.clone(), m = glyph('…' + U + '?', { height: .2, color: pick === U ? HOLO.made : HOLO.found, intensity: pick === U ? 2.4 : 1.3 });
      m.position.copy(at); m.userData.guess = U; holo.add(m); const pct = glyph('', { height: .11 }); pct.visible = false; holo.add(pct);
      m.scale.setScalar(.1); fan.push({ m, pct, w: 0, word: U, at });
    }
    if (!dim) sfx.speak(2);
  };
  let flyer: { m: T.Mesh; from: T.Vector3; to: () => T.Vector3; t: number; dur: number; done: () => void; arc: number } | null = null;
  const speak = (said: string, then: () => void) => {
    const f = fan.find(x => x.word === said.split(' ')[0]);
    const m = glyph(said === '.' ? '·' : said.replace(/ \.$/, '.'), { height: .32, color: HOLO.made, intensity: 2.6 });
    m.position.copy(toWorld(f ? f.at : CORE)); world.add(m);
    clearFan(); net.rest(); sfx.speak(4); sfx.whoosh();
    flyer = { m, from: m.position.clone(), to: o.target, t: 0, dur: .8, arc: 1.2, done: () => { world.remove(m); fx.burst(o.target(), 14, 2, HOLO.made); then(); } };
  };
  // commit, then witness: the hologram folds into Zip's chest while the skiff plays its scene
  let witness = 0, witnessK = 0;
  let watchKind: Hear | null = null;
  const watch = (kind: Hear, then: () => void) => { const secs = o.hear(kind); witness = secs; watchKind = kind; promptEl.hidden = true; later(secs, () => { watchKind = null; then(); }); };
  const back = (html: string, wait = 1.2) => { say(html); promptEl.classList.remove('quiet'); later(wait, () => { busy = false; if (leaving) { leaving = false; close(true); return; } renderTray(); preview(); }); };
  const heardLine = (words: string[], said: string, line = L.heard) => line.replace('{heard}', [...words, said === LD.engine.unsure ? '…' + said : said].join(' ').replace(/ \.$/, '.').replace(/ (…um)$/, '$1'));
  const react = (events: string[], said: string, words: string[], call: string | null) => {
    const outcome = events.find(e => e.startsWith('outcome:'))?.slice(8) ?? 'nothing', scene = (LD.outcomes[outcome]?.scene ?? 'wobble') as Hear;
    if (call) o.onThought?.(call === said ? 'predict-right' : 'predict-wrong');
    if (events.includes('loop-breaks')) { watch('strain', () => breakLoop()); return; }
    if (events.includes('loop-repaired')) { o.hear('strain'); repairLoop(); return; }
    // a whole loop finished the command by itself: the sentence goes
    if (events.includes('machine-awake')) { later(.3, finale); return; }
    const kind = events.find(e => e.startsWith('decide:'))?.split(':')[3];
    const step = st.state.reach as number, reached = events.find(e => e.startsWith('reach:'))?.slice(6);
    // Zip notices once the scene shows it (said at the cast, "It's up" came while the hologram still hid the skiff)
    later(1.3, () => o.onThought?.('outcome:' + outcome));
    watch(scene, () => {
      if (reached) o.onReach?.(reached);
      if (kind === 'original-only') { back(L.again); return; }
      if (kind === 'newest-only') { back(L.newest); return; }
      if (kind === 'partial') { back(heardLine(words, said, L.partial)); return; }
      // building the command: what the skiff heard, and a hint once a step has been missed often enough
      if (!reached && st.state.phase === 'load') misses[step]++;
      const hint = (LD.reach[step]?.hints ?? []).filter(h => misses[step] >= h.after).pop();
      back(heardLine(words, said) + (hint ? `<br>${hint.line}` : ''));
    });
  };
  const breakLoop = () => {
    // the new word tries to flow back into the ring, but the Warden's bolt cracked the loop
    const curve = buildLoop(ring().length, .58); setHolo(loopMat, { color: HOLO.foe, intensity: 2.2 });
    const m = glyph(LD.made, { height: .27, color: HOLO.made, intensity: 2.4 }); holo.add(m);
    // run 36 ("just did what it told me"): the crack is seen before it is said. A broken link flares where the loop ends,
    // the word hits it and bounces back off it, and only then does the line say the loop is cracked
    let k = 0; const step = () => { k += .05; m.position.copy(curve.getPointAt(Math.min(.58, k))); if (k < .58) later(.03, step); else hit(); };
    const hit = () => {
      const at = curve.getPointAt(.6), tan = curve.getTangentAt(.6), nrm = new T.Vector3(-tan.y, tan.x, 0).normalize();
      const zig = new T.Line(new T.BufferGeometry().setFromPoints([-.1, -.05, 0, .05, .1].map((s, i) => at.clone().addScaledVector(tan, s * .9).addScaledVector(nrm, (i % 2 ? 1 : -1) * .07))), new T.LineBasicMaterial({ color: HOLO.foe, transparent: true, depthTest: false }));
      zig.renderOrder = 40; holo.add(zig); sfx.zap(); sfx.glitch(); fx.burst(toWorld(at), 22, 2.2, HOLO.foe);
      let b = 0; const back2 = () => { b = Math.min(1, b + .08); m.position.copy(curve.getPointAt(.58 - .14 * Math.sin(b * Math.PI / 2))); m.visible = b < .9 || Math.random() < .5; if (b < 1) later(.03, back2); else { holo.remove(m); o.carry(LD.made); } };
      back2();
      later(1.1, () => { o.onThought?.('loop-broken'); back(L.loopBroken, .4); later(2.4, () => { holo.remove(zig); zig.geometry.dispose(); }); });
    };
    later(.5, step);
  };
  const repairLoop = () => {
    // the player fed its own word back in: the loop mends, and its END flows round to the ring by itself
    g.hush();   // what was queued (the Warden's taunt about the crack) is stale now it is mended
    say(L.repaired); sfx.chime(); net.wakeTo(ZIP_AWAKE.loop + (o.bonus?.() ?? 0), 1.2);
    const curve = buildLoop(ring().length, 1); setHolo(loopMat, { color: HOLO.found, intensity: 2 });
    fx.burst(toWorld(curve.getPointAt(.58)), 26, 2.4, HOLO.found);
    const m = glyph('END', { height: .22, color: HOLO.made, intensity: 2.4 }); holo.add(m);
    let k = 0; const step = () => { k += .035; m.position.copy(curve.getPointAt(Math.min(1, k))); if (k < 1) later(.03, step); else {
      holo.remove(m); st.act('loop-run'); sfx.place(); fx.burst(toWorld(curve.getPointAt(1)), 12, 1.4, HOLO.made);
      // the engine reads the whole line once more by itself: nothing left to add
      later(.4, () => { if (L.selfRun) say(L.selfRun); later(1.3, () => { ring().forEach((_, i) => later(i * .08, () => { const sw = slotWords[i]; if (sw) sw.scale.set((sw.userData.sx ?? 1) * 1.25, 1.25, 1); sfx.tick(); })); later(1, finale); }); });
    } };
    later(.7, step);
  };
  const finale = () => {
    say(L.done);
    // the sentence is whole: the net blooms and a little more of the dark web wakes (his voice, coming back)
    net.bloom(); if (!o.game) { net.wakeTo(ZIP_AWAKE.skiff + (o.bonus?.() ?? 0), 2.6); o.onThought?.('engine-wake'); } sfx.chime();
    const ws = ring(); let i = 0;
    const next = () => {
      if (i >= ws.length) {
        // the payoff: the whole sentence shines over the skiff as it wakes, before any score
        o.hear(o.game?.scene ?? 'wake'); const adds = (last ? eng.cast(last.ring).adds : []).filter(w => w !== LD.engine.end); say((L.launch ?? L.done).replace('{sentence}', [...ws, ...adds].join(' '))); promptEl.classList.remove('quiet');
        const banner = glyph([...ws, ...adds].join(' '), { height: .46, color: HOLO.made, intensity: 2.8 }); banner.position.copy(o.target()).add(new T.Vector3(0, 2.1, 0)); tray.hidden = true; banner.lookAt(o.camera.position); banner.visible = !bigSaid; world.add(banner);
        fx.burst(o.target(), 40, 3, HOLO.made); holo.visible = false; cone.visible = false;
        shotLook.copy(o.target()).add(new T.Vector3(0, .5, 0)); shotPos.y += .8;   // look up at the skiff
        later(.8, () => fx.burst(o.target(), 30, 2.6, HOLO.found));
        later(3.2, () => { world.remove(banner); close(); o.onComplete(); });
        return;
      }
      const sw = slotWords[i]!, m = glyph(ws[i], { height: .24, color: HOLO.made, intensity: 2.6 }); m.position.copy(toWorld(sw.position)); world.add(m); sw.visible = false; i++;
      sfx.speak(2); flyer = { m, from: m.position.clone(), to: o.target, t: 0, dur: .5, arc: .6, done: () => { world.remove(m); fx.burst(o.target(), 8, 1.6, HOLO.made); next(); } };
    };
    later(.4, next);
  };

  tray.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.w) load(b.dataset.w);
    else if (b.dataset.act === 'cast') cast();
    // (always pressable: blind run 32 tried to step away while the engine was reading and nothing happened;
    // mid-cast, it steps away the moment the engine has said its word)
    else if (b.dataset.act === 'close') { if (busy) { leaving = true; b.textContent = 'Stepping away…'; } else close(true); }
    else if (b.dataset.act === 'clear' && !busy) { while (ring().length && st.act('unload.0').ok); sfx.whoosh(); fx.burst(toWorld(CORE), 10, 1); refresh(); }
  });
  const untap = g.onTap(ray => {
    if (!open) return false;
    if (o.worldTap?.(ray)) return true;   // a word on the wind, taken while the engine is open
    if (ray.intersectObject(coreHit, false).length) { cast(); return true; }
    // calling the engine's next word: tap a guess in the fan
    const gh = ray.intersectObjects(fan.map(f => f.m), false)[0]?.object.userData.guess as string | undefined;
    if (pressed) { pressed = false; return true; }   // the end of a long-press: it showed the threads, it is not a call
    if (gh && predict(gh)) return true;
    if (gh && !busy) { threads(thr.word === gh && thr.pinned ? null : gh, true); return true; }
    if (thr.pinned && !busy) threads(null);
    const hits = ray.intersectObjects(slotWords.filter(Boolean) as T.Mesh[], false); const s = hits[0]?.object.userData.slot;
    if (s !== undefined) { unload(s); return true; }
    return true;   // the engine is open: taps don't walk Zip away
  });

  // a long-press on a guess shows its threads (on a phone a tap on a guess is a call); with a mouse, hovering does
  const canvas = (o.host.querySelector('canvas') ?? document.querySelector('canvas')) as HTMLCanvasElement | null, hray = new T.Raycaster(), hndc = new T.Vector2();
  let pressed = false, pressT = 0, pressAt: { x: number; y: number } | null = null;
  const guessAt = (x: number, y: number) => { if (!canvas || !fan.length) return null; const r = canvas.getBoundingClientRect(); hndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); hray.setFromCamera(hndc, o.camera as T.PerspectiveCamera); return (hray.intersectObjects(fan.map(f => f.m), false)[0]?.object.userData.guess as string | undefined) ?? null; };
  canvas?.addEventListener('pointerdown', e => { if (!open || busy) return; pressed = false; pressAt = { x: e.clientX, y: e.clientY }; clearTimeout(pressT);
    pressT = window.setTimeout(() => { if (!pressAt || !open || busy) return; const w = guessAt(pressAt.x, pressAt.y); if (w) { pressed = true; threads(w, true); sfx.tap(); } }, LONG_PRESS); });
  canvas?.addEventListener('pointermove', e => {
    if (pressAt && Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) > 14) { clearTimeout(pressT); pressAt = null; }
    if (e.pointerType === 'mouse' && !e.buttons && open && !busy && !thr.pinned) threads(guessAt(e.clientX, e.clientY));
  });
  // (the guide's tap runs first on the same pointerup, and swallows a long-press's release while `pressed` is still set)
  const unpress = () => { clearTimeout(pressT); pressAt = null; pressed = false; };
  canvas?.addEventListener('pointerup', unpress); canvas?.addEventListener('pointercancel', unpress);

  const shotPos = new T.Vector3(), shotLook = new T.Vector3(), basePos = new T.Vector3(), baseLook = new T.Vector3(), center0 = new T.Vector3();
  const outShot: { pos: T.Vector3; look: T.Vector3; cut?: number } = { pos: new T.Vector3(), look: new T.Vector3() };
  let onClose: (() => void) | null = null;
  /** byUser: the player stepped away (the story takes back control) */
  const close = (byUser = false) => {
    open = false; holo.visible = false; cone.visible = false; tray.hidden = true; promptEl.hidden = true; tray.remove(); promptEl.remove(); o.host.classList.remove('puzzle-mode', 'engine-mode'); clearFan();
    for (const sw of slotWords) if (sw) sw.visible = true;
    if (byUser) { const f = onClose; onClose = null; f?.(); }
  };
  const fanScreen = () => fan.map(f => { const p = toWorld(f.at).project(o.camera); return { word: f.word, x: Math.round((p.x + 1) / 2 * innerWidth), y: Math.round((1 - p.y) / 2 * innerHeight), h: +(f.m.geometry as T.PlaneGeometry).parameters.height.toFixed(3) }; });
  let last: { ring: string[]; said: string; outcome: string } | null = null;
  const api = { get threads() { return thr.info; }, get fan() { return fanScreen(); }, get predicting() { return open && !busy && predictable(); }, get witnessing() { return witness > 0; }, get last() { return last; }, get busy() { return busy; } };
  (window as unknown as { __vlEngine?: unknown }).__vlEngine = api;
  return {
    get active() { return open; },
    get shot() {
      if (!open) return null;
      // a scene with a shot of its own: cut to it, and cut back when it is over (main.ts snaps on a new `cut`)
      const away = watchKind && witness > .3 && o.watchFrom ? o.watchFrom(watchKind) : null;
      if (away) { outShot.pos.copy(away.pos); outShot.look.copy(away.look); outShot.cut = WATCH_CUT; return outShot; }
      if (outShot.cut === WATCH_CUT) outShot.cut = WATCH_CUT + 1;
      // witnessing: the camera rises a little and watches the skiff
      const k = T.MathUtils.smootherstep(witnessK, 0, 1);
      outShot.pos.copy(shotPos).setY(shotPos.y + .6 * k);
      outShot.look.lerpVectors(shotLook, tmp2.copy(o.target()).setY(o.target().y - .4), k);
      const also = watchKind && o.lookFor ? o.lookFor(watchKind) : null;
      if (also) { outShot.look.lerp(also, k); outShot.pos.y -= .5 * k; }
      return outShot;
    },
    /** words were added to what Zip carries (one came on the wind): show them in the tray */
    refresh() { if (open && !busy) refresh(); else if (open) renderTray(); },
    /** open in front of Zip; the camera frames Zip from behind with the hologram and the machine beyond */
    open(center: T.Vector3, closed?: () => void) {
      onClose = closed ?? null; outShot.cut = undefined; expose(); o.host.append(promptEl, tray); (window as unknown as { __vlEngine?: unknown }).__vlEngine = api;
      holo.position.copy(center); center0.copy(center); holo.visible = cone.visible = true; open = true; busy = false; leaving = false;
      const aspect = innerWidth / innerHeight, d = Math.max(4.2, 2.75 / (2 * Math.tan(26 * Math.PI / 180) * aspect));
      // frame the hologram left of centre so the listening machine stays in view on the right
      shotPos.set(center.x - .2, center.y - .45, center.z + d); shotLook.set(center.x + .1, center.y + .1, center.z - 1);
      basePos.copy(shotPos); baseLook.copy(shotLook);
      holo.rotation.y = 0;
      o.host.classList.add('puzzle-mode', 'engine-mode'); tray.hidden = false;
      if (st.state.phase === 'loop') say(L.loopBroken); else say(L.open);
      promptEl.classList.remove('quiet');
      if (st.state.phase === 'loop') buildLoop(ring().length, .58);
      if ((st.state.reach as number) > 0 || st.state.phase !== 'load') seenWhy = true;
      if (!woken) { woken = true; net.setAwake(ZIP_AWAKE.start + (o.bonus?.() ?? 0)); if (!o.game) later(2.6, () => o.onThought?.('engine-open')); }
      refresh(); sfx.hum(1.5); fx.burst(toWorld(CORE), 20, 1.6);
      holo.scale.setScalar(.05);
    },
    close() { close(true); },
    tick(dt: number) {
      t += dt;
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      fx.tick(dt);
      if (holo.visible) { net.tick(dt); net.group.rotation.y = Math.sin(t * .35) * .06; }   // a slow sway: the sheets part in depth
      if (flyer) {
        flyer.t = Math.min(1, flyer.t + dt / flyer.dur); const k = flyer.t * flyer.t * (3 - 2 * flyer.t), to = flyer.to();
        flyer.m.position.lerpVectors(flyer.from, to, k); flyer.m.position.y += Math.sin(k * Math.PI) * flyer.arc;
        flyer.m.lookAt(o.camera.position); flyer.m.scale.setScalar(1 + Math.sin(k * Math.PI) * .4);
        if (flyer.t >= 1) { const d = flyer.done; flyer = null; d(); }
      }
      if (!open) return;
      // witnessing: fold toward Zip's chest (and back when the scene is over)
      witness = Math.max(0, witness - dt);
      witnessK = T.MathUtils.clamp(witnessK + (witness > .35 ? dt * 2.4 : -dt * 2.4), 0, 1);
      const fold = T.MathUtils.smootherstep(witnessK, 0, 1), z = o.zip();
      holo.position.lerpVectors(center0, tmp.set(z.x, z.y + 1.1, z.z), fold * .9);
      const want = Math.max(.04, 1 - fold * .96);
      holo.scale.setScalar(holo.scale.x < want ? Math.min(want, holo.scale.x + dt * 3.5) : want);
      halo.rotation.z = t * .15; halo2.rotation.z = -t * .1;
      for (const sw of slotWords) if (sw) { sw.scale.lerp(tmp.set(sw.userData.sx ?? 1, 1, 1), Math.min(1, dt * 8)); }
      for (const f of fan) f.m.scale.lerp(tmp.setScalar(1), Math.min(1, dt * 9));
      // the projection cone from Zip's chest to the bottom of the ring
      tmp.copy(z).setY(z.y + 1.0); tmp2.copy(holo.position).setY(holo.position.y - .45 * holo.scale.x);
      cone.visible = holo.scale.x > .2;
      cone.position.copy(tmp); const dir = tmp2.clone().sub(tmp), len = Math.max(.01, dir.length());
      cone.scale.set(1.25 * holo.scale.x, len, .5 * holo.scale.x); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    },
    dispose() { untap(); },
  };
}
/** the camera-cut ids of a scene's own shot (engine `watchFrom`) and of the cut back to the engine */
const WATCH_CUT = 901;
const SP = .53, slotAtN = (N: number, i: number) => new T.Vector3((i - (N - 1) / 2) * SP, -.07 * (i - (N - 1) / 2) ** 2, -.08 * (i - (N - 1) / 2) ** 2);
const FAN = [new T.Vector3(0, 1.52, 0), new T.Vector3(-.78, 1.36, 0), new T.Vector3(.78, 1.36, 0)];
/** where "it won't be sure" sits when the player is asked to call the next word (beside the fan, below its right arm) */
const FAN_UNSURE = new T.Vector3(1.32, 1.02, 0);
/** how long a press on a guess is held to show its threads (ms; a tap is shorter) */
const LONG_PRESS = 420;
/** Zip's speech engine as a neural net: the ring is its input, the guess fan its output, and behind
 *  it the dormant rest of his voice. The same net shows wherever his voice comes back (voice-moment). */
export const zipNet = (N = 5) => buildNeuralNet({
  inputs: Array.from({ length: N }, (_, i) => slotAtN(N, i).add(new T.Vector3(0, .24, -.02))),
  outputs: FAN.map(p => p.clone().add(new T.Vector3(0, -.42, -.02))),
  hidden: [6, 8, 6], width: 2.3, bow: .12, seed: 11,
  dormant: { rows: [6, 9, 11, 12, 11, 9, 6], width: 3.3, z: -.5, y: [-.3, 1.7] },
  colors: { lit: HOLO.found, hot: HOLO.made, crack: HOLO.foe },
  onWake: i => { if (i % 2 === 0) sfx.bell(i / 2, .5); },   // a rising bell scale as his voice lights
});
/** how much of Zip's voice is awake after each stop: the net wakes coil by coil */
export const ZIP_AWAKE = { start: .14, loop: .24, skiff: .5, loom: .7, chime: .82, /** each stray spark found */ find: .025 } as const;
