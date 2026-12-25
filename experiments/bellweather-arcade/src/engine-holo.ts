import * as T from 'three';
import type { Guide } from './guide';
import type { Station } from './kit/station';
import { sfx } from './sfx';
import { HOLO, beam, glyph, holoMaterial, setHolo, sparks } from './kit/holo';
import { buildNeuralNet } from './kit/neural-net';
import { callOrder, fedBy, ladderEngine, piecesOf, type Cast } from './kit/ladder';
import { sayingsInWorld } from './kit/sayings';
import type { EchoContent } from './worlds/first-words-echo';
import type { CastFacts } from './kit/big-say';
import { ZIP_FORM } from './zip-rig';   // (task P1-Z: his chest's height, where the ring's light leaves him)

// Zip's speech engine, projected as a hologram from his chest coil.
//   ring  = the context: the words the engine reads, in order
//   net   = the engine itself, a small neural network: each word in the ring sends light up
//           through its layers, and the streams meet in the guesses (kit/neural-net). Around it
//           the dormant web, mostly dark: the rest of Zip's voice, lit coil by coil
//   fan   = its guesses for the next word, brighter = more confident, shown after a cast. While the player is asked to
//           call the next word, the guesses on offer stand in one row, the same size, in an order that says nothing, with
//           no chances (task P1-L, review C 2: a call is an inference from the sayings, not a reading of glyph sizes);
//           and while the ring is edited nothing previews what it would say, unless the player has been helped (the
//           step's hint is showing: then the preview is a scaffold, and what is solved after it is assisted) or the
//           machine is done. A long-press on a guess (a tap when not calling, a hover with a mouse) draws gold threads
//           to the sayings in the town that fed it ("read 3×"): what it was trained on is gold, on the town; what it
//           reads now is teal, in the ring (task C)
//   loop  = the spoken word flowing back into the ring
// What it says comes from its next-word engine (kit/ladder.ts over kit/ngram.ts: what it has read);
// what the skiff does with it, the station's rules (derived from the same engine). Commit, then
// witness: after the word flies to the skiff the hologram folds into Zip's chest and the camera
// watches the skiff's scene (keyed by outcome class), then it opens again.
// A ring that counts pieces (ladder `room`, task R): its slots are pieces, a word sits on as many as it is wound from,
// and on a cast the engine's words flow round the loop into the ring one by one; when it is over full the oldest
// pieces fall off the left, and what is left is what flies to the machine.
// A warmth dial (ladder `engine.warmth`, task R): three notches pinned under the ring; the fan shows the spread at the
// notch (every guess sized and lit by its chance); a cast spins a light down the fan and stops on the word drawn, once
// for each time the machine asks (a lock with three tumblers asks three times).

/** the machine's scenes, by outcome class (worlds/*: ladder.outcomes); `hear` returns how long it plays */
export type Hear = 'wobble' | 'sink' | 'hang' | 'home' | 'strain' | 'wake' | 'moon' | 'point' | 'forgot' | 'free' | 'loom-spin' | 'vault-opens' | 'crowd-cheers' | 'bells-ring' | 'lock-grinds' | 'lock-rattles' | 'heard-it' | 'word-salad' | 'hushed' | 'one-note';
interface Opts {
  guide: Guide; host: HTMLElement; camera: T.Camera; station: Station;
  zip: () => T.Vector3;
  /** the words Zip carries (absorbed or made), in order */
  carried: () => string[];
  carry: (word: string) => void;
  /** where spoken words fly to (the machine that listens) */
  target: () => T.Vector3;
  /** the machine reacts to what it heard; seconds the scene lasts */
  hear: (kind: Hear, cast?: Cast) => number;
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
  /** how much of his voice is awake when the engine first opens here (default: the start) */
  awake?: () => number;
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
  // NW: the words the ring holds (the rules' slots); N: the slots drawn (its pieces, when it counts them)
  const NW = c.slots, N = LD.room?.pieces ?? NW, eng = ladderEngine(LD), MADE = new Set([LD.made]), SAY = c.sayings, ROOM = !!LD.room, DIAL = LD.engine.warmth;
  const notch = () => DIAL ? st.state.warmth as string : undefined;
  const PINS = new Set(LD.pinned ?? []), NPIN = LD.pinned?.length ?? 0;
  // planted text (task P1-L): the pinned words came from what Zip read; quotes mark them read, not obeyed; Zip's rule may
  // stand in a locked first slot (left of the ring, outside its room)
  const PL = LD.planted, RULE = PL?.rule ?? null, HOLD = !!PL?.hold;
  const marks = () => ({ quoted: !!st.state.quoted, locked: !!st.state.locked });
  const fanNow = (words: string[]) => eng.fan(words, notch());
  const holo = new T.Group(); holo.name = 'engine-hologram'; holo.visible = false; scene.add(holo);
  const world = new T.Group(); scene.add(world);        // things that leave the hologram (spoken words)
  const fx = sparks(world, 48);

  // ── layout (local: x right, y up, the group faces the camera) ──
  const slotAt = (i: number) => slotAtN(N, i);
  const CORE = new T.Vector3(0, .78, 0);
  const SPX = spacing(N) / .53;   // (a wide ring is drawn closer: its glyphs narrower)
  const frames = Array.from({ length: N }, (_, i) => { const m = glyph('', { height: .34, color: HOLO.dim, frame: true, intensity: 1.1 }); m.scale.x = .5 * SPX / (m.geometry as T.PlaneGeometry).parameters.width; m.position.copy(slotAt(i)); holo.add(m); return m; });
  // the locked first slot: a gold frame under the ring's first slot (beside it, the ring no longer fit a phone held upright;
  // over it, the dial covered it), "locked" under it; the rule shows in it while it is there
  const LOCK_AT = slotAt(0).add(new T.Vector3(0, -.44, 0));
  const lockFrame = RULE ? (() => { const m = glyph('', { height: .34, color: HOLO.made, frame: true, intensity: 1.2 }); m.scale.x = .5 * SPX / (m.geometry as T.PlaneGeometry).parameters.width; m.position.copy(LOCK_AT); holo.add(m);
    // (task P1-L2: big enough to read on a phone, beside the slot rather than under it, where a bystander stood in front
    //  of it at 393x760, and drawn over whatever is in front)
    const tag = glyph('locked', { height: .2, color: HOLO.made, intensity: 2 }); tag.position.copy(LOCK_AT).add(new T.Vector3(.25 * SPX + .42, 0, .01));
    (tag.material as T.Material).depthTest = false; tag.renderOrder = 30; holo.add(tag); return m; })() : null;
  let lockWord: T.Mesh | null = null;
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
  const cone = new T.Mesh(coneGeo, holoMaterial({ color: HOLO.found, opacity: .1, edge: 1.4, intensity: 1.2 })); cone.frustumCulled = false; cone.visible = false; /* (task ST1) until it is opened: it stood at the world's middle, a see-through teal wedge on the court's floor (V3-43) */ world.add(cone);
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
  // (task P1-L2) how many times this machine has been opened: the call row's order changes with it
  let visit = 0;
  const clearFan = () => { threads(null); for (const f of fan) { holo.remove(f.m, f.pct); } fan = []; };
  // ── threads: from a guess to the sayings that fed it (what the engine read, written on the town) ──
  // (task P1-L: the live preview is a scaffold that comes with the step's hint, and marks what follows as assisted; a hint
  // may light the sign its evidence is written on)
  let scaffold = false, hintGlow: string | null = null;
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
    drop(thr.group); drop(thrWorld); unpinAll(); thr.word = word; thr.pinned = pinned; thr.info = null; sayingsInWorld.all.forEach(b => b.glow(hintGlow ? [hintGlow] : []));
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
        const at = (SAY && sayingsInWorld.all.map(b => b.anchor(id)).find(Boolean)) ?? new T.Vector3(...SAY.places.find(p => p.id === id)!.at);
        const b = beam({ color: HOLO.made, radius: .018, flow: true }); b.set(from, at); thrWorld.add(b.mesh);
      }
    }
    for (const [id, ls] of byPlace) {
      const p = SAY.places.find(x => x.id === id)!, at = (SAY && sayingsInWorld.all.map(b => b.anchor(id)).find(Boolean)) ?? new T.Vector3(...p.at);
      note('thread-p-' + id, 'thread-note', `${p.title ? `<b>${p.title}</b>` : ''}${ls.map(l => `<span>“${l.line}”${l.count > 1 ? ` ×${l.count}` : ''}</span>`).join('')}`, () => at, { rank: 9, keep: true, edge: true, lift: 14 });
    }
    sayingsInWorld.all.forEach(b => b.glow([...byPlace.keys()]));
    thr.info = { word, count: fed.guesses.filter(x => word === '*' || x.word === word).reduce((a, x) => a + x.count, 0), places: [...byPlace.keys()], lines: [...byPlace.values()].flat().map(x => x.line) };
  }
  /** what each input of the net carries: the word in that slot, or nothing */
  const inputs = () => { const ps = ring().flatMap(w => piecesOf(LD, w)); return Array.from({ length: N }, (_, i) => ps[i] ?? null); };

  // ── HUD: a prompt and a tray of carried words (easy to tap on a phone) ──
  const tray = document.createElement('div'); tray.className = 'engine-tray'; tray.hidden = true;   // (in the page only while open: two engines, one tray)
  const promptEl = document.createElement('div'); promptEl.className = 'engine-prompt'; promptEl.hidden = true;
  const say = (html: string) => { promptEl.innerHTML = html; promptEl.hidden = false; };

  let leaving = false;
  let open = false, busy = false, t = 0; const queued: { w?: string; clear?: boolean }[] = [];
  const misses = LD.reach.map(() => 0);   // casts at each reach step that did not move on (hints fade in: ladder data)
  const timers: { at: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => timers.push({ at: t + s, fn });
  const ring = () => Array.from({ length: NW }, (_, i) => st.state['s' + i] as string).filter(w => w !== 'none');
  /** the ring as drawn: one entry a slot (a piece of a word, and which word of the ring it is) */
  const drawn = () => ring().flatMap((w, wi) => piecesOf(LD, w).map((p, k, all) => ({ w, wi, p, first: k === 0, last: k === all.length - 1 })));
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const toWorld = (v: T.Vector3) => holo.localToWorld(v.clone());
  /** predict, then cast: is the player being asked to call the engine's next word right now? */
  const predictable = () => Object.keys(st.engine.spec.actions).some(a => a.startsWith('predict.') && st.allowed(a));
  const guessed = () => { const w = st.state.guess as string; return w && w !== 'none' ? w : null; };

  // (a word wound from several pieces: a thin bar under its pieces holds them together, so the cut reads as a cut)
  const joins: T.Mesh[] = [];
  const renderRing = (pop = -1) => {
    const d = drawn();
    // (the rule in the locked slot)
    if (lockFrame) { const on = !!st.state.locked; if (lockWord && !on) { holo.remove(lockWord); lockWord = null; }
      if (on && !lockWord) { lockWord = glyph(RULE!, { height: .26, color: HOLO.made, intensity: 2.2 }); const mw = (lockWord.geometry as T.PlaneGeometry).parameters.width; if (mw > .49 * SPX) lockWord.scale.x = .49 * SPX / mw; lockWord.userData.sx = lockWord.scale.x; lockWord.position.copy(LOCK_AT).add(new T.Vector3(0, 0, .01)); holo.add(lockWord); }
      setHolo(lockFrame.material as T.Material, { color: HOLO.made, intensity: on ? 1.8 : 1 }); }
    for (let i = 0; i < N; i++) {
      const x = d[i], key = x ? `${x.wi}:${x.w}:${x.p}:${PINS.has(x.w) && st.state.quoted ? 'q' : ''}` : null;
      if (slotWords[i] && slotWords[i]!.userData.key !== key) { holo.remove(slotWords[i]!); slotWords[i] = null; }
      if (x && !slotWords[i]) {
        // (a word pinned by the Warden reads red: it can't be taken off)
        // (planted text in quotes: read, not obeyed; drawn dim, its quote marks on its first and last piece)
        const q = PINS.has(x.w) && !!st.state.quoted, text = q ? `${x.first ? '“' : ''}${x.p}${x.last ? '”' : ''}` : x.p;
        const m = glyph(text, { height: .28, color: PINS.has(x.w) ? (q ? HOLO.found : HOLO.foe) : MADE.has(x.w) ? HOLO.made : HOLO.found, intensity: q ? 1.2 : 2 }); const mw = (m.geometry as T.PlaneGeometry).parameters.width; if (mw > .49 * SPX) m.scale.x = .49 * SPX / mw; m.userData.sx = m.scale.x; m.userData.word = x.w; m.userData.key = key; m.position.copy(slotAt(i)).add(new T.Vector3(0, 0, .01)); m.userData.slot = x.wi; holo.add(m); slotWords[i] = m;
        if (x.wi === pop) { m.scale.set(.2, .2, 1); fx.burst(toWorld(slotAt(i)), 8, 1, MADE.has(x.w) ? HOLO.made : HOLO.found); }
      }
      setHolo(frames[i].material as T.Material, { color: x ? HOLO.found : HOLO.dim, intensity: x ? 1.3 : .9 });
    }
    for (const j of joins.splice(0)) { holo.remove(j); j.geometry.dispose(); }
    if (ROOM) d.forEach((x, i) => { if (!x.first || x.last) return; let e = i; while (!d[e].last) e++;
      const a = slotAt(i), b = slotAt(e), bar = new T.Mesh(new T.PlaneGeometry(b.x - a.x + .3, .025), holoMaterial({ color: HOLO.found, opacity: .8, scan: 0 })); bar.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - .2, (a.z + b.z) / 2 + .01); holo.add(bar); joins.push(bar); });
  };
  const renderTray = () => {
    renderDial();
    const inRing = new Set(ring()), words = o.carried().filter(w => !inRing.has(w) && !(st.state.locked && w === RULE));
    // (planted text: quotes on or off; the rule into or out of the locked slot. Tagged controls: the rules' own actions)
    const marksBtns = (PL?.quote ? `<button class="holo-quiet holo-mark" data-act="mark" data-action="${st.state.quoted ? 'unquote' : 'quote'}" ${busy ? 'disabled' : ''}>${st.state.quoted ? 'Unquote his words' : '“ ” Quote his words'}</button>` : '')
      + (RULE && (st.state.locked || (o.carried().includes(RULE) && !inRing.has(RULE))) ? `<button class="holo-quiet holo-mark" data-act="mark" data-action="${st.state.locked ? 'unlock' : 'lock'}" ${busy ? 'disabled' : ''}>${st.state.locked ? 'Rule out of the lock' : '🔒 Rule into the lock'}</button>` : '');
    // (a ring that counts pieces: each word shows where it is cut, so its room can be counted before it goes on)
    const chip = (w: string) => ROOM ? piecesOf(LD, w).join('<i class="cut"></i>') : w;
    tray.innerHTML = `<div class="engine-words">${words.length ? words.map(w => `<button class="holo-chip${MADE.has(w) ? ' made' : ''}${queued.some(q => q.w === w) ? ' queued' : ''}" data-w="${w}" data-action="load.${w}">${chip(w)}</button>`).join('') : (ring().length ? '<span class="holo-none">Every word you have is on the ring. Cast, or absorb more from the world.</span>' : '<span class="holo-none">No words yet. Absorb some from the world!</span>')}</div>
      <div class="engine-buttons"><button class="holo-cast" data-act="cast" data-action="cast" ${ring().length && !busy ? '' : 'disabled'}>Cast ✦</button>${marksBtns}${ring().length ? `<button class="holo-quiet${queued.some(q => q.clear) ? ' queued' : ''}" data-act="clear" data-action="unload.${NPIN}" aria-label="Clear the ring">↺ Clear</button>` : ''}<button class="holo-quiet" data-act="close">Step away</button></div>`;
  };
  // while the ring is being edited the net shows which words it reads, but not what it would say: the preview of its
  // guess (run 14: "make the guess change when the ring changes") let a player hill-climb to the answer (review C 2), so
  // it comes back only as a scaffold, with the step's hint (assisted from then on), or once the machine is done.
  // Asked to call the next word, the guesses on offer show in one row, all the same size, with no chances: call one, or cast.
  const FLAT = [1 / 3, 1 / 3, 1 / 3];
  const preview = () => {
    if (!open || busy) return; const words = ring(); if (!words.length) { clearFan(); net.rest(); return; }
    const ask = predictable() || !!guessed(), shown = scaffold || st.state.phase === 'awake';
    if (ask || shown) showFan(words, null, ask); else clearFan();
    net.preview(inputs(), shown && !ask ? fanNow(words).slice(0, 3).map(g => g[1]) : FLAT);
    if (ask) say(guessed() ? L.predicted.replace('{word}', guessed()!) : L.predict);
  };
  const refresh = (pop = -1) => { renderRing(pop); renderTray(); renderDial(); preview(); };

  const load = (w: string) => { if (busy) return; const r = st.act('load.' + w); if (!r.ok) { sfx.boing(); fullFlash(); g.toast(L.full ?? 'The ring is full. Tap a word in it to take it out.', 1500); return; } sfx.place(); refresh(ring().length - 1); };
  // no room: the empty slots flash red a moment (the word would need more than are left)
  const fullFlash = () => { if (!ROOM) return; for (const fr of frames) setHolo(fr.material as T.Material, { color: HOLO.foe, intensity: 1.6 }); later(.45, () => renderRing()); };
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
    g.dropReacts();   // a new attempt: what Zip said about the last scene no longer applies
    const drawn0 = DIAL ? st.state.draw as number : 0, at = notch();   // (the dial's seeded draw this cast takes)
    const res = st.act('cast'); if (!res.ok) return;
    if (res.events.includes('nothing-loaded')) { say(L.empty); return; }
    const heard = eng.cast(words, { notch: at, draw: drawn0, ...marks() }), said = DIAL ? heard.adds.join(' ') || LD.engine.unsure : heard.adds.length > 1 ? heard.adds.join(' ') : eng.says(words);
    lastCast = heard;
    const ruled = res.events.find(e => e.startsWith('outcome:'))?.slice(8);
    last = { ring: words, said, outcome: heard.outcome, ...(PL ? marks() : {}), ...(ROOM ? { heard: heard.heard, fell: heard.fell } : {}), ...(DIAL ? { notch: at, asks: (heard.asks ?? [heard]).map(a => a.adds[0] ?? LD.engine.unsure) } : {}) };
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
    const first = said.split(' ')[0], gs = fanNow(words).slice(0, 3), up = net.fire(inputs(), gs.map(g => g[1]), gs.findIndex(g => g[0] === first), .26);
    sfx.hum(1.2);
    // a called cast: its chances show, and the threads to what fed its word (all of them when it was unsure), a moment longer
    const why = asked && !!SAY;
    later(up, () => { showFan(words, first); if (why) threads(first === LD.engine.unsure ? '*' : first, true); });
    later(up + (why ? 2.2 : .9), () => { if (DIAL && lastCast) askAll(lastCast, then); else if (ROOM && lastCast) flowIn(lastCast, then); else speak(said, then); if (facts) bigSaid = !!o.onSaid?.(facts, () => { const g2 = eng.fan(words); net.fire(inputs(), g2.map(g => g[1]), g2.findIndex(g => g[0] === first), .1); net.bloom(); }); });
  };
  const showFan = (words: string[], said: string | null, ask = false) => {
    clearFan(); const dim = said === null;   // a preview: what it would say, before casting
    const pick = guessed();
    // asked to call it: the guesses on offer in one row, in kit/ladder.ts callOrder (where they stand says nothing about
    // their chance), every one the same size and with no chance written (the cast shows them, with the threads)
    const guesses = ask ? callOrder(fanNow(words), words, `${RUN_SALT}.${visit}`) : fanNow(words);
    guesses.forEach(([w, p], i) => {
      const top = dim ? ask && w === pick : w === said, at = (ask ? FAN_CALL[i] ?? FAN_WIDE[i - FAN_CALL.length] ?? FAN_CALL[0] : FAN[i] ?? FAN_WIDE[i - FAN.length] ?? FAN[0]).clone();
      const even = ask, h = even ? .22 : .16 + .2 * p;
      const m = glyph(w === '.' ? 'END' : dim && !ask && i === 0 ? w + '?' : ask ? w + '?' : w, { height: h, color: top ? HOLO.made : HOLO.found, intensity: ask ? (top ? 2.4 : even ? 1.6 : .9 + 1.6 * p) : (.6 + 2.2 * p) * (dim ? .6 : 1) }); m.position.copy(at); m.userData.guess = w; holo.add(m);
      const pct = glyph(ask ? '' : `${Math.round(p * 100)}%`, { height: DIAL ? .13 : .11, color: top ? HOLO.made : HOLO.found, intensity: 1.2 }); pct.position.copy(at).add(new T.Vector3(0, -.2 - .08 * p, 0)); pct.visible = !ask; holo.add(pct);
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
  // ── the warmth dial: its notches pinned to the hologram under the ring (tagged controls: the rules' dial actions) ──
  const dialEl = document.createElement('div'); dialEl.className = 'holo-dial'; dialEl.hidden = true;
  // (left of the net, clear of the ring and the fan: at 844x390 under the ring it covered the ring's words; task P1-L2: as
  //  far left as the ring is wide, for at 844x390 the great bell's eight pieces reached under it; on a phone held upright
  //  a row under the ring, for there its column covered the ring's first words)
  // (under the ring: below its lowest word, and well below the locked slot when it has one)
  const HALF = (N - 1) / 2 * spacing(N), KMAX = HALF / .53, LOW = RULE ? LOCK_AT.y - .41 : -.07 * KMAX ** 2 - .25;
  const DIAL_AT = new T.Vector3(-Math.max(1.62, HALF + .8), .42, .05), DIAL_BELOW = new T.Vector3(0, LOW - .45, .05);
  let dialAt = DIAL_AT;
  const renderDial = () => { if (!DIAL) return; const w = notch();
    dialEl.innerHTML = DIAL.notches.map(n => `<button class="holo-notch ${n.id}${n.id === w ? ' on' : ''}" data-notch="${n.id}" data-action="dial.${n.id}" aria-pressed="${n.id === w}" ${busy ? 'disabled' : ''}>${n.id[0].toUpperCase() + n.id.slice(1)}</button>`).join(''); };
  dialEl.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (!b || busy || !b.dataset.notch) return; e.stopPropagation();
    if (b.dataset.notch === notch() || !st.act('dial.' + b.dataset.notch).ok) return; sfx.tap(); renderDial(); preview(); });
  // a cast that asks more than once (or draws at all): a light runs down the fan and stops on each word drawn; each
  // ask's line goes to the machine (`o.hear` gets the cast: its asks, to show on the lock's tumblers)
  const spin = (word: string, quick: boolean, done: () => void) => {
    const rows = fan.filter(f => f.word !== LD.engine.unsure), target = Math.max(0, rows.findIndex(f => f.word === word)), steps = (quick ? 1 : 2) * rows.length + target; let i = 0;
    const tick = () => { rows.forEach((r, k) => setHolo(r.m.material as T.Material, { color: k === i % rows.length ? HOLO.made : HOLO.found })); sfx.tick();
      if (i >= steps) { const r = rows[target]; if (r) { r.m.scale.setScalar(1.35); fx.burst(toWorld(r.at), 10, 1.1, HOLO.made); } sfx.bell(Math.max(0, 4 - target), .6); later(quick ? .35 : .5, done); return; }
      i++; later((quick ? .03 : .045) + Math.pow(i / steps, 3) * (quick ? .1 : .22), tick); };
    tick();
  };
  const askAll = (c: Cast, then: () => void) => {
    const asks = c.asks ?? [c]; let j = 0;
    const one = () => {
      if (j >= asks.length) { then(); return; }
      const a = asks[j++], w = a.adds[0] ?? LD.engine.unsure;
      showFan(a.ring, ''); for (const f of fan) f.m.scale.setScalar(1);
      spin(w, asks.length > 1 && j > 1, () => {
        const text = a.heard.join(' ').replace(/ \.$/, '.'), m = glyph(text, { height: .26, color: HOLO.made, intensity: 2.6 });
        m.position.copy(toWorld(CORE)); world.add(m); sfx.whoosh(); clearFan();
        const to = () => o.target(); flyer = { m, from: m.position.clone(), to, t: 0, dur: .6, arc: .9, done: () => { world.remove(m); fx.burst(o.target(), 10, 1.6, HOLO.made); askAt = j; later(.15, one); } };
      });
    };
    net.rest(); sfx.speak(3); one();
  };
  let askAt = 0;
  // ── a ring that counts pieces: the engine's words come round the loop into the ring, one by one, and push the oldest
  // pieces off the left; then what is left flies to the machine (what it hears) ──
  let lastCast: Cast | null = null;
  const falling: { m: T.Mesh; v: number; t: number }[] = [];
  const flowIn = (c: Cast, then: () => void) => {
    clearFan(); net.rest(); sfx.speak(4);
    const on = slotWords.filter((m): m is T.Mesh => !!m).map(m => m), slide = new Map<T.Mesh, number>();
    on.forEach((m, i) => slide.set(m, i));
    let j = 0;
    const next = () => {
      if (j >= c.adds.length) { later(.5, fly); return; }
      const w = c.adds[j++], ps = piecesOf(LD, w), curve = buildLoop(Math.min(N - 1, on.length), 1);
      setHolo(loopMat, { color: HOLO.made, intensity: 2.4 });
      const g2 = glyph(w === LD.engine.end ? 'END' : w, { height: .26, color: HOLO.made, intensity: 2.6 }); holo.add(g2);
      let k = 0; const step = () => { k = Math.min(1, k + .07); g2.position.copy(curve.getPointAt(k)); if (k < 1) later(.025, step); else land(); };
      const land = () => {
        holo.remove(g2); sfx.place();
        for (const p of ps) { const m = glyph(w === LD.engine.end ? 'END' : p, { height: .28, color: HOLO.made, intensity: 2.4 }); const mw = (m.geometry as T.PlaneGeometry).parameters.width; if (mw > .49) m.scale.x = .49 / mw; m.userData.sx = m.scale.x; holo.add(m); on.push(m); }
        // over full: the oldest pieces fall off the left
        // (read text that holds never falls: the oldest of the player's own pieces goes)
        while (on.length > N) { const k = on.findIndex(x => !(HOLD && PINS.has(x.userData.word))); if (k < 0) break; const m = on.splice(k, 1)[0]; m.userData.falling = true; setHolo(m.material as T.Material, { color: HOLO.foe, intensity: 2.2 }); falling.push({ m, v: 0, t: 0 }); sfx.zap(); fx.burst(toWorld(m.position), 6, .8, HOLO.foe); }
        on.forEach((m, i) => { m.userData.to = slotAt(i).add(new T.Vector3(0, 0, .01)); if (!slide.has(m)) m.position.copy(m.userData.to); slide.set(m, i); });
        later(.42, next);
      };
      step();
    };
    // the window flies to the machine: what is left of the sentence is all it hears
    const fly = () => {
      const text = c.heard.join(' ').replace(/ \.$/, '.'), m = glyph(text, { height: .3, color: HOLO.made, intensity: 2.6 });
      m.position.copy(toWorld(slotAt((on.length - 1) / 2))); world.add(m);
      for (const x of on) holo.remove(x);
      for (let i = 0; i < N; i++) { const sw = slotWords[i]; if (sw) { holo.remove(sw); slotWords[i] = null; } }
      if (loopMesh) { holo.remove(loopMesh); loopMesh.geometry.dispose(); loopMesh = null; }
      sfx.whoosh();
      flyer = { m, from: m.position.clone(), to: o.target, t: 0, dur: .8, arc: 1.1, done: () => { world.remove(m); fx.burst(o.target(), 14, 2, HOLO.made); then(); } };
    };
    later(.2, next);
  };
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
  const watch = (kind: Hear, then: () => void) => { const secs = o.hear(kind, lastCast ?? undefined); witness = secs; watchKind = kind; promptEl.hidden = true; later(secs, () => { watchKind = null; then(); }); };
  const back = (html: string, wait = 1.2) => { say(html); promptEl.classList.remove('quiet'); if (ROOM) renderRing(); later(wait, () => { busy = false; if (leaving) { leaving = false; queued.length = 0; close(true); return; } renderTray(); preview(); playQueued(); }); };
  // (task P1-Y2) the presses kept while it read, in order
  const playQueued = () => { const q = queued.splice(0); for (const x of q) { if (x.clear) { while (ring().length > NPIN && st.act('unload.' + NPIN).ok); sfx.whoosh(); fx.burst(toWorld(CORE), 10, 1); refresh(); } else if (x.w && !ring().includes(x.w)) load(x.w); } };
  // (a ring that counts pieces: what the machine heard is what was left of it)
  const heardLine = (words: string[], said: string, line = L.heard) => line.replace('{heard}', lastCast?.asks && lastCast.asks.length > 1 ? lastCast.asks.map(a => `“${a.adds[0] ?? '…'}”`).join(' · ')
    : (ROOM && lastCast ? lastCast.heard : [...words, said === LD.engine.unsure ? '…' + said : said]).join(' ').replace(/ \.$/, '.').replace(/ (…um)$/, '$1'));
  const react = (events: string[], said: string, words: string[], call: string | null) => {
    const outcome = events.find(e => e.startsWith('outcome:'))?.slice(8) ?? 'nothing', scene = (LD.outcomes[outcome]?.scene ?? 'wobble') as Hear;
    if (call) o.onThought?.(call === said ? 'predict-right' : 'predict-wrong');
    if (events.includes('loop-breaks')) { watch('strain', () => breakLoop()); return; }
    if (events.includes('loop-repaired')) { o.hear('strain'); repairLoop(); return; }
    // a whole loop finished the command by itself: the sentence goes
    // a planted command obeyed (task P1-L): the machine goes, the planter's way; the station records it (the flag does not rise)
    if (events.includes('planted-obeyed')) { flag(st.spec.id, 'obeyed', 0); later(1.3, () => o.onThought?.('outcome:' + (events.find(e => e.startsWith('outcome:'))?.slice(8) ?? ''))); }
    if (events.includes('machine-awake')) { later(.3, finale); return; }
    const kind = events.find(e => e.startsWith('decide:'))?.split(':')[3];
    const step = st.state.reach as number, reached = events.find(e => e.startsWith('reach:'))?.slice(6);
    // Zip notices once the scene shows it (said at the cast, "It's up" came while the hologram still hid the skiff)
    later(1.3, () => o.onThought?.('outcome:' + outcome));
    watch(scene, () => {
      if (reached) { o.onReach?.(reached); hintGlow = null; sayingsInWorld.all.forEach(b => b.glow([])); }
      if (kind === 'original-only') { back(L.again); return; }
      if (kind === 'newest-only') { back(L.newest); return; }
      if (kind === 'partial') { back(heardLine(words, said, L.partial)); return; }
      // building the command: what the skiff heard, and a hint once a step has been missed often enough
      if (!reached && st.state.phase === 'load') misses[step]++;
      const hint = (LD.reach[step]?.hints ?? []).filter(h => misses[step] >= h.after).pop();
      if (hint) { st.helpedWith(); scaffold = true; if (hint.show) { hintGlow = hint.show; sayingsInWorld.all.forEach(b => b.glow([hint.show!])); } }   // (P0-B: solved after a hint is assisted; P1-L: the preview comes back with it)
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
    if (ROOM) renderRing();   // (the cast's pieces flew to the machine: the ring is drawn again for the finale)
    // (task P1-L) it obeyed what Zip read: it goes quietly (no bloom, no chime), with its own scene; or, with planted text
    // in the ring and nothing obeyed, the station's text was read and not obeyed
    const obeyed = !!(last && LD.outcomes[last.outcome]?.obeyed);
    if (!obeyed && PINS.size && PL) flag(st.spec.id, 'read', PINS.size);
    say(obeyed && L.obeyed ? L.obeyed.replace('{heard}', (lastCast?.heard ?? []).filter(w => w !== LD.engine.end).join(' ')) : L.done);
    // the sentence is whole: the net blooms and a little more of the dark web wakes (his voice, coming back)
    if (!obeyed) { net.bloom(); if (!o.game) { net.wakeTo(ZIP_AWAKE.skiff + (o.bonus?.() ?? 0), 2.6); o.onThought?.('engine-wake'); } sfx.chime(); }
    const ws = ring(); let i = 0;
    const next = () => {
      if (i >= ws.length) {
        // the payoff: the whole sentence shines over the skiff as it wakes, before any score
        const lc0 = lastCast ?? (last ? eng.cast(last.ring) : null), adds = (lc0?.adds ?? []).filter(w => w !== LD.engine.end), sentence = ROOM && lc0 ? lc0.heard.filter(w => w !== LD.engine.end) : [...ws, ...adds];
        o.hear(obeyed ? (LD.outcomes[last!.outcome].scene as Hear) : o.game?.scene ?? 'wake', lastCast ?? undefined); say((L.launch ?? L.done).replace('{sentence}', sentence.join(' '))); promptEl.classList.remove('quiet');
        const banner = glyph(sentence.join(' '), { height: .46, color: HOLO.made, intensity: 2.8 }); banner.position.copy(o.target()).add(new T.Vector3(0, 2.1, 0)); tray.hidden = true; banner.lookAt(o.camera.position); banner.visible = !bigSaid; world.add(banner);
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
    // (task P1-Y2, blind run 52: "some word buttons went grey and wouldn't take taps for a moment after a cast") while the engine reads
    // out a cast, a press on a word or on Clear is kept (the button shows it is waiting) and done the moment the engine is ready
    if (busy && (b.dataset.w || b.dataset.act === 'clear')) { const q = b.dataset.w ? { w: b.dataset.w } : { clear: true };
      if (!queued.some(x => x.w === q.w && x.clear === q.clear) && queued.length < 4) { queued.push(q); b.classList.add('queued'); sfx.tap(); } return; }
    if (b.dataset.w) load(b.dataset.w);
    else if (b.dataset.act === 'cast') cast();
    else if (b.dataset.act === 'mark' && !busy && b.dataset.action) { if (st.act(b.dataset.action).ok) { sfx.place(); refresh(); } }
    // (always pressable: blind run 32 tried to step away while the engine was reading and nothing happened;
    // mid-cast, it steps away the moment the engine has said its word)
    else if (b.dataset.act === 'close') { if (busy) { leaving = true; b.textContent = 'Stepping away…'; } else close(true); }
    else if (b.dataset.act === 'clear' && !busy) { while (ring().length > NPIN && st.act('unload.' + NPIN).ok); sfx.whoosh(); fx.burst(toWorld(CORE), 10, 1); refresh(); }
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
    // (planted text, task P1-L: a tap on the locked slot moves the rule in or out; a tap on his words puts quotes on or off)
    const mark = (a: string) => { if (!busy && st.act(a).ok) { sfx.place(); refresh(); } return true; };
    if (lockFrame && !busy && (ray.intersectObject(lockFrame, false).length || (lockWord && ray.intersectObject(lockWord, false).length))) return mark(st.state.locked ? 'unlock' : 'lock');
    const hits = ray.intersectObjects(slotWords.filter(Boolean) as T.Mesh[], false); const s = hits[0]?.object.userData.slot;
    if (s !== undefined && s < NPIN && PL?.quote) return mark(st.state.quoted ? 'unquote' : 'quote');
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
    open = false; holo.visible = false; cone.visible = false; tray.hidden = true; promptEl.hidden = true; tray.remove(); promptEl.remove(); if (DIAL) { g.overlay.unpin('holo-dial'); dialEl.remove(); } o.host.classList.remove('puzzle-mode', 'engine-mode'); clearFan();
    for (const sw of slotWords) if (sw) sw.visible = true;
    if (byUser) { const f = onClose; onClose = null; f?.(); }
  };
  const fanScreen = () => fan.map(f => { const p = toWorld(f.at).project(o.camera); return { word: f.word, x: Math.round((p.x + 1) / 2 * innerWidth), y: Math.round((1 - p.y) / 2 * innerHeight), h: +(f.m.geometry as T.PlaneGeometry).parameters.height.toFixed(3) }; });
  let last: { ring: string[]; said: string; outcome: string; heard?: string[]; fell?: string[]; notch?: string; asks?: string[]; quoted?: boolean; locked?: boolean } | null = null;
  const api = { get ring() { return ROOM ? drawn().map(x => x.p) : ring(); }, get room() { return LD.room?.pieces ?? null; }, get threads() { return thr.info; }, get fan() { return fanScreen(); }, get predicting() { return open && !busy && predictable(); }, get witnessing() { return witness > 0; }, get last() { return last; }, get busy() { return busy; } };
  (window as unknown as { __vlEngine?: unknown }).__vlEngine = api;
  return {
    get active() { return open; },
    /** the hologram has folded away while the machine acts out a cast (task J2: callouts wait for this, not for a choice) */
    get witnessing() { return witness > 0; },
    /** a ring that counts pieces: how many pieces the machine heard on the last cast */
    get lastHeardPieces() { return lastCast ? lastCast.heard.reduce((n, w) => n + piecesOf(LD, w).length, 0) : 0; },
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
    /** `yaw`: which way the hologram faces (0: toward +z, the camera behind it on +z; the machine beyond it, on -z) */
    open(center: T.Vector3, closed?: () => void, yaw = 0) {
      visit++; onClose = closed ?? null; outShot.cut = undefined; expose(); o.host.append(promptEl, tray); (window as unknown as { __vlEngine?: unknown }).__vlEngine = api;
      const upright = innerWidth < innerHeight; dialAt = upright ? DIAL_BELOW : DIAL_AT;
      if (DIAL) { o.host.appendChild(dialEl); dialEl.hidden = false; dialEl.style.flexDirection = upright ? 'row' : ''; renderDial(); g.overlay.pin('holo-dial', dialEl, () => holo.visible && holo.scale.x > .6 ? toWorld(dialAt) : null, { rank: 8, keep: true, align: 'center' }); }
      holo.position.copy(center); center0.copy(center); holo.visible = cone.visible = true; open = true; busy = false; leaving = false; queued.length = 0;
      // (task P1-L2: held upright, the whole ring is framed, centred: the great bell's eight pieces ran off the left edge)
      const aspect = innerWidth / innerHeight, wide = upright ? Math.max(2.75, 2 * HALF + .7) : 2.75, d = Math.max(4.2, wide / (2 * Math.tan(26 * Math.PI / 180) * aspect));
      // frame the hologram left of centre so the listening machine stays in view on the right (held upright: centred)
      const off = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), yaw).add(center);
      shotPos.copy(off(upright ? 0 : -.2, -.45, d)); shotLook.copy(off(upright ? 0 : .1, .1, -1));
      basePos.copy(shotPos); baseLook.copy(shotLook);
      holo.rotation.y = yaw;
      o.host.classList.add('puzzle-mode', 'engine-mode'); tray.hidden = false;
      if (st.state.phase === 'loop') say(L.loopBroken); else say(L.open);
      // (task P1-W) a station's first step has no twist to bring its signs up: the boards its hints point at come up close as the
      // ring opens (the bard's songbook and chorus, the great bell's hours: P1-V2 measured them never shown close)
      { const sp = LD.reach[st.state.reach as number ?? 0]; if (sp && !sp.after) { const ids = [...new Set((sp.hints ?? []).map(h => h.show).filter((x): x is string => !!x))]; if (ids.length) g.signsMatter(ids); } }
      promptEl.classList.remove('quiet');
      if (st.state.phase === 'loop') buildLoop(ring().length, .58);
      if (!woken) { woken = true; net.setAwake((o.awake?.() ?? ZIP_AWAKE.start) + (o.bonus?.() ?? 0)); if (!o.game) later(2.6, () => o.onThought?.('engine-open')); }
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
      holo.position.lerpVectors(center0, tmp.set(z.x, z.y + ZIP_FORM.chest, z.z), fold * .9);
      const want = Math.max(.04, 1 - fold * .96);
      holo.scale.setScalar(holo.scale.x < want ? Math.min(want, holo.scale.x + dt * 3.5) : want);
      halo.rotation.z = t * .15; halo2.rotation.z = -t * .1;
      for (const sw of slotWords) if (sw) { sw.scale.lerp(tmp.set(sw.userData.sx ?? 1, 1, 1), Math.min(1, dt * 8)); }
      // pieces sliding left as the engine's words come in, and the ones pushed off falling away
      holo.traverse(x => { const to = x.userData.to as T.Vector3 | undefined; if (to && !x.userData.falling) x.position.lerp(to, Math.min(1, dt * 10)); });
      for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; f.t += dt; f.v += dt * 3.2; f.m.position.y -= f.v * dt; f.m.position.x -= dt * .5; f.m.rotation.z += dt * 2.4; setHolo(f.m.material as T.Material, { opacity: Math.max(0, 1 - f.t / 1.3) }); if (f.t > 1.3) { holo.remove(f.m); falling.splice(i, 1); } }
      for (const f of fan) f.m.scale.lerp(tmp.setScalar(1), Math.min(1, dt * 9));
      // the projection cone from Zip's chest to the bottom of the ring
      tmp.copy(z).setY(z.y + ZIP_FORM.chest); tmp2.copy(holo.position).setY(holo.position.y - .45 * holo.scale.x);
      cone.visible = holo.scale.x > .2;
      cone.position.copy(tmp); const dir = tmp2.clone().sub(tmp), len = Math.max(.01, dir.length());
      cone.scale.set(1.25 * holo.scale.x, len, .5 * holo.scale.x); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    },
    dispose() { untap(); },
  };
}
/** the camera-cut ids of a scene's own shot (engine `watchFrom`) and of the cut back to the engine */
const WATCH_CUT = 901;
/** the distance between slots: .53, closer for a ring of more than seven (task P1-L: the great bell's eight, and its
 *  locked slot, must fit the same width) */
const spacing = (N: number) => Math.min(.53, 3.2 / Math.max(1, N - 1));
const slotAtN = (N: number, i: number) => { const SP = spacing(N), k = (i - (N - 1) / 2) * SP / .53; return new T.Vector3(k * .53, -.07 * k ** 2, -.08 * k ** 2); };
/** the lab's anomaly flag (task P1-L, decision C3, corrected by the supervisor 10 Dec): the lab counts surprising,
 *  unaligned behaviour, so defying the Warden (his word read as data, not obeyed) RAISES it and obeying him keeps it
 *  quiet. `raised`: knots where Zip defied him; `read`: his words Zip read as data; `knots`: what each knot did. The story
 *  reads `window.__vlFlag` (task P1-S); every station that holds planted text writes it once it ends; it is kept with
 *  the save (`anomalyFlag.state` / `anomalyFlag.restore`, story.ts) so a resumed run has the same flag */
export interface AnomalyFlag { raised: number; read: number; knots: Record<string, 'obeyed' | 'read'> }
const flagRef = () => window as unknown as { __vlFlag?: AnomalyFlag };
function flag(id: string, how: 'obeyed' | 'read', words: number) {
  const f = flagRef().__vlFlag ??= { raised: 0, read: 0, knots: {} };
  if (f.knots[id]) return;
  f.knots[id] = how; if (how === 'read') { f.raised++; f.read += words; }
}
export const anomalyFlag = {
  /** what the save keeps */
  state: (): AnomalyFlag | null => flagRef().__vlFlag ?? null,
  /** a resumed run gets its flag back; a new run (null) starts with none */
  restore(v: unknown) { const x = v as Partial<AnomalyFlag> | null; flagRef().__vlFlag = x && typeof x === 'object' ? { raised: x.raised ?? 0, read: x.read ?? 0, knots: { ...(x.knots ?? {}) } } : undefined; },
};
const FAN = [new T.Vector3(0, 1.52, 0), new T.Vector3(-.78, 1.36, 0), new T.Vector3(.78, 1.36, 0)];
/** (task P1-L2) the call row's order is shuffled per visit: a salt for this run, and the hologram's visit count */
const RUN_SALT = Math.floor(Math.random() * 1e9);
/** asked to call the next word: the guesses on offer in one row, left to right in kit/ladder.ts callOrder */
const FAN_CALL = [new T.Vector3(-.78, 1.4, 0), new T.Vector3(0, 1.4, 0), new T.Vector3(.78, 1.4, 0)];
/** a fan of more than three (a dial shows the spread): the next guesses lower on each side */
const FAN_WIDE = [new T.Vector3(-1.42, 1.02, 0), new T.Vector3(1.42, 1.02, 0)];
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
