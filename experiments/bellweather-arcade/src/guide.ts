import * as T from 'three';
import { rayAll } from './kit/late-pass';
import { feelingFor } from './kit/face-rig';
import { ZIP_FORM } from './zip-rig'; const zipHeadK = () => ZIP_FORM.headTop / 1.75;   // (task P1-Z: Zip's anchors scale with his height; P1-Z4: read when used, the sculpt's form is set once its parts load)
const NONE = { talk: 0, feel: null };
const cleanLen = (t: string) => t.replace(/<[^>]+>/g, '').length;
import { sfx } from './sfx';
import { createOverlay, type Rect } from './kit/overlay';
/** a speaker's face, for their card to keep clear of: its middle `drop` m under the speaker's anchor, `r` m round */
export interface Face { drop: number; r: number }
import type { Voice } from './kit/voice';
import { inputMode } from './kit/input-mode';
import { tapGuard } from './kit/tap-guard';
import { sayingsInWorld } from './kit/sayings';
import { buildSignInset } from './sign-inset';
/** (task GL1) the level of a townsperson's line said in passing (speakAt), and the named cast whose lines keep their own */
const PASSING_GAIN = .2, NAMED_VOICES = new Set(['Mira', 'Zip', 'Warden', 'Elder']);

// Player guidance shared by every beat and every future subject's game:
// one goal line, one beacon in the world (with an edge arrow when it is off
// screen), first-time control hints, one context button, and one card for
// short lines and choices. Rule of thumb: never more than one thing to read.
// 3 Oct (F15 play-test: "cards pull attention away from the world"): anything
// that belongs to a thing in the world is pinned to it through the shared
// overlay (kit/overlay.ts). A speaker with an anchor talks in a speech bubble
// over their head; townsfolk and villains can bark without stopping play;
// tutorial prompts sit on the thing to touch; the thing the action button
// will use gets target brackets (and tapping them works too); little rewards
// pop up over Zip. The bottom card is left for speakers with no place.

export type TapHandler = (ray: T.Raycaster) => boolean;
export interface Choice { label: string; act: () => void; kind?: 'primary' | 'quiet';
  /** a lone choice that must wait for the player's tap (by default a lone choice that sends no rules action carries on
   *  by itself once read) */
  stay?: boolean;
  /** a plain 'go on' (not a real choice): no button; the line advances with a tap anywhere, Space or Enter, like a top game's dialogue box */
  advance?: boolean;
  /** the rules action this choice sends (docs/TEST-CONTRACT.md: every control that sends a rules action says which) */
  action?: string }
export interface ChipOpt { words: string[]; selectable?: boolean; tones?: ('rail' | 'tray' | 'read' | 'empty')[] }
/** a line in passing: `anon` no name over it; `ambient` not the scene's own line (chatter, a song, a loop): it waits its turn */
/** (task P1-Y) a place the walk eases to a stop at: Zip stands at `stand` m from (x, z) facing it, when a push (or the arrow's walk
 *  help) heads for it from within `near` m and `cone` radians; held `hold` s while the same push is held */
export interface ArriveSpot { id: string; x: number; z: number; near: number; cone: number; stand: number; ease: number; hold: number }
export interface BarkOpts { tone?: 'warden' | 'static' | 'zip'; anon?: boolean; ambient?: boolean }

export function buildGuide(scene: T.Scene, host: HTMLElement, camera: T.Camera, canvas: HTMLElement) {
  // goal line
  const goal = document.createElement('div'); goal.className = 'goal-line'; goal.hidden = true; goal.setAttribute('aria-live', 'polite'); host.appendChild(goal);
  // optional stars (task P1-G, blind run 48: "the objectives kept flickering … I wasn't sure which one was real"): a machine's
  // or a flight's star goals, once, small, in a place of their own (under the pause button), never in the goal line's
  const starGoals = document.createElement('div'); starGoals.className = 'star-goals'; starGoals.hidden = true; starGoals.setAttribute('aria-live', 'polite'); host.appendChild(starGoals);
  let starGoalsT = 0, goalAge = 0;
  // beacon: a soft light column plus a floating marker
  const beacon = new T.Group(); beacon.visible = false; scene.add(beacon);
  // (31 Oct: blind runs 30 and 31 found the stray sparks' tall beams "really helpful" and the goal arrow
  // "less so": the goal gets a tall beam of its own, seen from across an isle, a few pixels wide at any distance)
  const beamTex = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const c = cv.getContext('2d')!, g = c.createLinearGradient(0, 128, 0, 0);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 4, 128);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; })();
  const beamGeo = new T.PlaneGeometry(1, 26); beamGeo.translate(0, 13, 0);
  const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ map: beamTex, color: '#ffd98a', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }));
  beam.position.y = .1; beacon.add(beam);
  // (the gem draws through walls: "Turn toward the goal" faces the goal itself, so it must be seen there, behind a wall too)
  const gem = new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: '#ffd36b', fog: false, depthTest: false, transparent: true })); gem.position.y = 2.4; gem.renderOrder = 30; beacon.add(gem);
  // drawn, so it points the same way in every font (it was never added to the page before 3 Oct: the comment swallowed the call)
  // the arrow to an off-screen goal; tapping it turns the camera there (testers kept tapping it, runs 12-13)
  const edge = document.createElement('button'); edge.className = 'beacon-edge'; edge.hidden = true; edge.dataset.action = 'face-goal'; edge.setAttribute('aria-label', 'Turn toward the goal');
  let arriveFn: (() => ArriveSpot[]) | null = null;
  let onPoint: (() => void) | null = null, pointOverride: (() => void) | null = null, wayFn: ((from: [number, number], to: [number, number]) => [number, number]) | null = null, wayPt: [number, number] | null = null, wayT = 0;
  edge.addEventListener('pointerdown', e => e.stopPropagation());
  edge.addEventListener('click', e => { e.stopPropagation(); (pointOverride ?? onPoint)?.(); }); edge.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" style="display:block;margin:8px"><path d="M5 3 L17 10 L5 17 L8 10 Z" fill="#1c4972"/></svg>'; host.appendChild(edge);
  // control hints
  const hint = document.createElement('div'); hint.className = 'control-hint'; hint.hidden = true; host.appendChild(hint);
  // context button
  const act = document.createElement('button'); act.className = 'context-act'; act.hidden = true; host.appendChild(act);
  // card
  const card = document.createElement('div'); card.className = 'story-card'; card.hidden = true; card.setAttribute('role', 'dialog'); host.appendChild(card);
  // the shared world overlay, and the named things that can speak or be pointed at
  const overlay = createOverlay(host, camera);
  // a sign close up while Zip reads it, and in his ring when a sign matters there (task P1-V2, src/sign-inset.ts)
  const signInset = buildSignInset(host, overlay);
  const anchors = new Map<string, () => T.Vector3 | null>();
  // (task P1-W: the Gate's card covered the Gate's own face on an upright phone) a speaker's face: `drop` m under its anchor,
  // `r` m round (data, given with the anchor; a person's by default). Their card keeps clear of it on screen: above it when
  // there is room (the goal line steps aside for speech, so the card may rise to just under the pause button), else beside it
  const faces = new Map<string, Face>(), FACE: Face = { drop: .35, r: .22 }, faceV = new T.Vector3(), faceP = new T.Vector3();
  const faceBox = (who: string, at: () => T.Vector3 | null): Rect[] => {
    const a = at(); if (!a) return []; const f = faces.get(who) ?? FACE, W = host.clientWidth, H = host.clientHeight; faceV.copy(a).setY(a.y - f.drop);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) { faceP.set(faceV.x + dx * f.r, faceV.y + dy * f.r, faceV.z + dz * f.r).project(camera); if (faceP.z > 1) return [];
      const x = (faceP.x + 1) / 2 * W, y = (1 - faceP.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }   // (as the overlay places pins)
    return [{ x0, y0, x1, y1 }];
  };
  const cardTop = () => host.clientWidth < 600 ? 62 : 70;   // (under the pause button)
  // ── One voice at a time (task P1-V; review B 4 and 9, critic run 3: "too much text at once"). Everything that talks or
  // labels takes the floor here, one at a time, by rank: story speech (a card or bubble, a line of a scene) > a lab cut-in >
  // a loud callout > Zip's thought > a bark in passing > a toast; the goal line yields to all of them. A higher item that
  // starts puts a lower one that is showing on hold (a thought or a passing line waits and comes back, a toast goes); a
  // lower one waits while a higher one shows. An item asked for in the world waits while a flight, a ring or a film has the
  // screen, and one asked for inside them belongs there. Waiting items expire when they are stale. The entry points stay
  // say, bark, think, toast and setGoal, so the story's data does not change. ──
  type Scene = 'world' | 'flight' | 'ring' | 'film';
  const RANK = { speech: 6, cutin: 5, callout: 4, thought: 3, bark: 2, toast: 1 } as const;
  type VoiceKind = keyof typeof RANK;
  const KINDS = Object.keys(RANK) as VoiceKind[];
  /** seconds a waiting bark in passing or toast stays worth showing */
  const BARK_STALE = 6, TOAST_STALE = 3;
  // (a line cut into by a newer one comes back after it only if it still has this long to run: a scene's lines are timed)
  const BARK_RESUME = 1.5, BACK_AFTER = .4;
  let floorFreeT = 0;
  const voiceSrc: Partial<Record<'cutin' | 'callout', () => boolean>> = {};
  let sceneSrc: (() => Scene | null) | null = null;
  const sceneNow = (): Scene => sceneSrc?.() ?? (host.classList.contains('cutscene') ? 'film' : host.matches('.engine-mode') ? 'ring' : 'world');
  // the townsfolk's greeting bubble (painted-life.ts) is a passing line of its own: found once it exists
  let folkEl: HTMLElement | null = null, folkLook = -1;
  const folkUp = () => { if (!folkEl && voiceClock - folkLook > 1) { folkLook = voiceClock; folkEl = host.querySelector<HTMLElement>(':scope > .speech:not(.bark)'); } return !!folkEl && !folkEl.hidden && folkEl.style.visibility !== 'hidden' && !overBark; };
  // barks: short lines said in passing (no buttons, no pause), one on screen at a time (three bubbles: one shows, a line
  // cut into waits in another)
  type Bark = { el: HTMLDivElement; t: number; who: string; rank: 'speech' | 'bark'; held: boolean; voiced: boolean; text: string; spoke: boolean; tone?: string; at?: () => T.Vector3 | null };
  const barks: Bark[] = [0, 1, 2].map(() => { const el = document.createElement('div'); el.className = 'speech bark'; el.hidden = true; el.setAttribute('aria-live', 'polite'); host.appendChild(el); return { el, t: 0, who: '', rank: 'speech', held: false, voiced: false, text: '', spoke: false } as Bark; });
  /** passing lines of lower rank waiting for the floor (stale after BARK_STALE s) */
  const barkQueue: { who: string; text: string; sec: number; opts: BarkOpts; at: number; scene: Scene }[] = [];
  const toastQueue: { text: string; ms: number; at: number; scene: Scene }[] = [];
  let cardAt: (() => T.Vector3 | null) | null = null; const voicedAt: { at: T.Vector3; until: number }[] = [];
  let signLit: string | null = null, signText = '', bannerHold: ((then: () => void) => void) | null = null;
  let voiceClock = 0, voiceBusy = false, voiceSpeech = false, overBark = false, nextTally: { got: number; of: number; name: string } | null = null;
  // tutorial prompts on the thing itself ("tap" on a word), and target brackets on what the action button will use
  const prompts = new Map<string, HTMLDivElement>();
  const brackets = document.createElement('button'); brackets.className = 'target-brackets'; brackets.hidden = true; brackets.setAttribute('aria-hidden', 'true'); brackets.tabIndex = -1; host.appendChild(brackets);
  let bracketAt: T.Vector3 | null = null;
  const head = (p: T.Vector3 | null, out: T.Vector3, y = 1.95) => p ? out.copy(p).setY(p.y + y * zipHeadK()) : null;   // (task P1-Z: the heights were his at 1.75 m)
  // where Zip's thoughts must not sit: the middle third of the view (what the camera is on), and the goal's marker
  const avoidGoal = new T.Vector3();
  const thoughtAvoid = () => {
    const W = host.clientWidth, H = host.clientHeight, out = [{ x0: W / 3, y0: H / 3, x1: W * 2 / 3, y1: H * 2 / 3 }];
    if (beacon.visible) { const p = overlay.project(avoidGoal.copy(beacon.position).setY(beacon.position.y + .6)); if (p && p.x > 0 && p.x < W && p.y > 0 && p.y < H) out.push({ x0: p.x - 34, y0: p.y - 40, x1: p.x + 34, y1: p.y + 40 }); }
    return out;
  };
  const zipHead = new T.Vector3(), zipFeet = new T.Vector3(), toastAt = new T.Vector3(), actAt = new T.Vector3();
  let goalT = 0;
  // voiced lines (kit/voice.ts): a speaker's line plays from where they stand (panned, quieter far away)
  let voice: Voice | null = null, zipClarity = 1;
  let plain: string | null = null; const plainFx = (who?: string) => plain !== null && who === plain ? { fx: 'none' as const } : {};   // (task GT1, G02) the speaker whose clips play as recorded, with no effect on them
  // each speaker's latest line: their face talks and feels it (kit/face-rig.ts via townsfolk-rig.ts)
  const lines = new Map<string, { text: string; at: number; len: number; silent: boolean; feel: string | null }>();
  let cardWho = '';
  const said = (who: string, text: string) => {
    const silent = !voice?.has(who, text), len = silent ? 1 + cleanLen(text) * .055 : voice!.duration(who, text);
    lines.set(who, { text, at: performance.now() / 1000, len, silent, feel: feelingFor(voice?.direction(text) ?? '') ?? lineFeel?.(who, text) ?? null });
  };
  let lineFeel: ((who: string, text: string) => string | null) | null = null;
  const camPos = new T.Vector3();
  const placeVoice = (at: T.Vector3 | null | undefined) => {
    if (!at) return { pan: 0, gain: 1 };
    const p = overlay.project(at), w = host.clientWidth || 1;
    camPos.setFromMatrixPosition(camera.matrixWorld);
    return { pan: p ? (p.x / w) * 2 - 1 : 0, gain: Math.max(.35, Math.min(1, 1.25 - at.distanceTo(camPos) / 22)) };
  };

  let looked = false, moved = false, hintT = 0, hintStage: 'off' | 'on' = 'off';
  let down: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 30) looked = true; });
  canvas.addEventListener('pointerup', () => { down = null; });

  // taps on things in the world: a short press that did not turn the camera
  const taps: TapHandler[] = [], ray = rayAll(new T.Raycaster()), ndc = new T.Vector2();   // (rayAll: see-through things live on the late layer, kit/late-pass.ts)
  const tapSources: (() => { at: T.Vector3; r: number }[])[] = [], tapC = new T.Vector3(), tapV = new T.Vector3();
  let tapFrom: { x: number; y: number; t: number } | null = null;
  canvas.addEventListener('pointerdown', e => { tapFrom = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  const tapAt = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect(); ndc.set((clientX - r.left) / r.width * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera as T.PerspectiveCamera);
    for (let i = taps.length - 1; i >= 0; i--) if (taps[i](ray)) break;
  };
  canvas.addEventListener('pointerup', e => {
    if (!tapFrom || Math.hypot(e.clientX - tapFrom.x, e.clientY - tapFrom.y) > 14 || performance.now() - tapFrom.t > 600) return;
    tapAt(e.clientX, e.clientY);
  });
  // The Stream: thoughts beneath words. Zip's float over his head; another
  // awake mind (the Warden) is heard at the top of the screen, in purple.
  // Thought bubbles never block play.
  // Queued, one at a time, and held while a card is open.
  const thought = document.createElement('div'); thought.className = 'thought'; thought.hidden = true; host.appendChild(thought);
  // a thought that waited too long (a card, the engine, a flight) has lost its moment: Zip's
  // "Words have a taste" belongs to the first word, not to landing on the next island
  const THOUGHT_STALE = 40, REACT_LIFT = 96; let thoughtClock = 0, offerGone = 99;
  const thoughts: { text: string; who: 'zip' | 'warden'; at: number; engine?: boolean; react?: boolean; keep?: boolean; anywhere?: boolean; scene?: Scene }[] = [], thoughtSeen = new Set<string>(), shownLog: string[] = []; let roomHeld = false, thoughtsHeld = false, thoughtEngine = false, thoughtReact = false, thoughtWho: 'zip' | 'warden' = 'zip', thoughtT = 0, thoughtGap = 0, thoughtShown = 0, thinker: (() => T.Vector3) | null = null;
  // toasts and star results
  const toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.hidden = true; host.appendChild(toastEl);
  // (an 'answer' is a toast that answers the player's own tap or key, task P1-V2: "Tap a word first", "The ring is full")
  type ToastRank = 'speech' | 'bark' | 'toast' | 'answer';
  const TOAST_RANK: Record<ToastRank, number> = { speech: RANK.speech, bark: RANK.bark, toast: RANK.toast, answer: RANK.thought + .5 };
  let toastTimer = 0, toastRank: ToastRank = 'toast', lastInput = -1e9;
  // the player's own input, for answers: a toast asked for within ANSWER_MS of a tap or a key answers it
  const ANSWER_MS = 600, input = () => { lastInput = performance.now(); };
  window.addEventListener('pointerup', input, true); window.addEventListener('keydown', input, true);
  // ── the floor (task P1-V): what of each rank is on screen now ──
  const isRibbon = () => card.classList.contains('ribbon');
  const barkUp = (b: Bark) => b.t > 0 && !b.held && !b.el.hidden;
  const showingKind = (k: VoiceKind): boolean => {
    switch (k) {
      // (a stars banner is a board of progress, not a line: a callout may stand with it, P0-C; the lower voices wait under it)
      case 'speech': return (cardOpen && !isRibbon()) || barks.some(b => barkUp(b) && b.rank === 'speech') || (!toastEl.hidden && toastRank === 'speech');
      case 'cutin': return !!voiceSrc.cutin?.();
      case 'callout': return !!voiceSrc.callout?.();
      case 'thought': return thoughtT > 0 && !thought.hidden;
      case 'bark': return barks.some(b => barkUp(b) && b.rank === 'bark') || folkUp() || (!toastEl.hidden && toastRank === 'bark');
      case 'toast': return !toastEl.hidden && (toastRank === 'toast' || toastRank === 'answer');
    }
  };
  /** something that outranks `k` is on screen, so `k` waits (the stars banner holds the voices under a callout too) */
  const above = (k: VoiceKind) => (RANK[k] < RANK.callout && cardOpen) || KINDS.some(x => RANK[x] > RANK[k] && showingKind(x)) || (RANK[k] <= RANK.thought && !toastEl.hidden && toastRank === 'answer');
  /** an item asked for in scene `s`: show it now, let it wait (asked in the world, a flight, ring or film is up), or drop it
   *  (asked inside a flight, ring or film that has ended) */
  const sceneFate = (s: Scene): 'show' | 'wait' | 'drop' => { const now = sceneNow(); return s === now ? 'show' : s === 'world' ? 'wait' : now === 'world' ? 'drop' : 'wait'; };
  const endBark = (b: Bark) => { if (b.who && b.voiced) voice?.stopSpeaker(b.who); b.t = 0; b.el.hidden = true; b.who = ''; b.held = false; b.voiced = false; };
  const heldAt = new Map<Bark, number>();
  /** a new line takes the floor: the passing line showing gives way (`who`'s own lines end) */
  const giveWay = (who: string) => {
    for (const x of barks) if (x.t > 0 && (x.who === who || (!x.held && x.t < BARK_RESUME && !readHold?.(x.who, x.text)))) endBark(x);
    for (const x of barks) if (x.t > 0 && !x.held) holdBark(x);
  };
  /** a line put on hold: hidden, its voice and its speaker's mouth stop until it comes back (backBark) */
  const holdBark = (x: Bark) => { x.held = true; x.el.hidden = true; heldAt.set(x, voiceClock); if (x.voiced) { voice?.stopSpeaker(x.who); x.voiced = false; } const L = lines.get(x.who); if (L && L.text === x.text) L.len = 0; };
  const backBark = (x: Bark) => { x.held = false; x.el.hidden = false; heldAt.delete(x); said(x.who, x.text); speakBark(x); };
  // (task P1-H2b) the hold: a painted line still owed its reading time or its voice (asked of the in-world layer, `hud=world`, the
  // only one that sets `readHold`) is kept up past its own time, and a line said meanwhile waits for the floor (READ_WAIT_STALE s at
  // most); a thought still owed is not put away for the one-button offer. Unset (the default interface), nothing here changes.
  let readHold: ((who: string, text: string) => boolean) | null = null, readBusy: (() => boolean) | null = null;
  const READ_WAIT_STALE = 20, readWaiting: { who: string; text: string; sec: number; opts: BarkOpts; rank: 'speech' | 'bark'; at: () => T.Vector3 | null; when: number }[] = [], readWaitLog: { text: string; secs: number; dropped: boolean }[] = [];
  const speechOwed = () => !!readHold && (barks.some(b => barkUp(b) && readHold!(b.who, b.text)) || (cardOpen && !isRibbon() && readHold(cardWho, cardText))
    || (thoughtT > 0 && !thought.hidden && readHold(thoughtWho === 'warden' ? 'Warden' : 'Zip', thought.textContent ?? '')) || !!readBusy?.());
  const showBark = (who: string, text: string, sec: number, opts: BarkOpts, rank: 'speech' | 'bark', at: () => T.Vector3 | null): number => {
    if (speechOwed() && !barks.some(b => b.t > 0 && b.who === who && b.text === text)) { readWaiting.push({ who, text, sec, opts, rank, at, when: voiceClock }); return 0; }
    // one passing line on screen: the speaker's own earlier one ends; another's gives way and comes back after this one if it
    // still has a while to run (a line held up while Zip stands by, Mira's unfinished sentence), else it ends
    giveWay(who);
    const b = barks.find(x => x.t <= 0) ?? barks.reduce((a, x) => x.t < a.t ? x : a); if (b.t > 0) endBark(b);
    b.who = who; b.rank = rank; b.held = false; b.voiced = false; b.text = text; b.spoke = false; b.tone = opts.tone; b.at = at; b.t = sec || 2.2 + text.length * .055; b.el.className = 'speech bark' + (opts.tone ? ' ' + opts.tone : '');
    // (a line that starts under an open card waits for it: one voice at a time)
    if (cardOpen && !isRibbon()) { b.held = true; heldAt.set(b, voiceClock); }
    b.el.hidden = b.held;
    b.el.innerHTML = ''; if (who !== 'Zip' && !opts.anon) { const n = document.createElement('b'); n.className = 'who'; n.textContent = who; b.el.appendChild(n); }
    b.el.appendChild(document.createTextNode(text)); if (!b.held) said(who, text); barkLog.push(who + ': ' + text); if (barkLog.length > 30) barkLog.shift();
    overlay.pin('bark-' + barks.indexOf(b), b.el, at, { rank: 9, edge: true, lift: 12 });
    if (!toastEl.hidden && TOAST_RANK[toastRank] <= RANK[rank]) { toastEl.hidden = true; clearTimeout(toastTimer); }   // a toast gives way to any line it does not outrank
    return b.held ? 0 : speakBark(b);
  };
  /** a passing line's voice, the first time it shows (seconds it lasts, 0 when silent) */
  const speakBark = (b: Bark) => {
    if (b.spoke || !voice?.has(b.who, b.text)) return 0;
    b.spoke = true; b.voiced = true; void voice.play(b.who, b.text, { channel: 'bark', clarity: b.tone === 'static' ? 0 : zipClarity, ...(b.tone === 'static' ? {} : plainFx(b.who)) /* (task GT1, G02) */, ...placeVoice(b.at?.()) });
    const d = voice.duration(b.who, b.text); b.t = Math.max(b.t, d + .5); return d;
  };
  const showToast = (text: string, ms: number, rank: ToastRank) => {
    toastRank = rank; toastEl.textContent = text; toastEl.hidden = false; toastEl.classList.remove('stars');
    toastEl.classList.remove('pop'); void toastEl.offsetWidth; toastEl.classList.add('pop');
    if (thinker) overlay.pin('toast', toastEl, () => thinker ? toastAt.copy(thinker()).setY(thinker().y + 2.3) : null, { rank: 7, lift: 0 }); else overlay.unpin('toast');
    clearTimeout(toastTimer); const hide = () => { if (readHold?.('Zip', toastEl.textContent ?? '')) toastTimer = window.setTimeout(hide, 100); else toastEl.hidden = true; }; toastTimer = window.setTimeout(hide, ms);
  };
  /** a toast waits while anything else speaks (at most TOAST_STALE s, then it has lost its moment); a line with no place
   *  in the world shown as a toast keeps its line's rank */
  const toastAs = (text: string, ms: number, rank: 'speech' | 'bark' | 'toast') => {
    // an answer to the player's own tap goes ahead of the queue (only story speech holds it): a thought or a passing line
    // showing waits under it, as under a reaction (task P1-V2)
    if (rank === 'toast' && performance.now() - lastInput < ANSWER_MS && !(cardOpen && !isRibbon())) { showToast(text, ms, 'answer'); return; }
    if (rank !== 'speech' && (above(rank) || (!toastEl.hidden && !!readHold?.('Zip', toastEl.textContent ?? '')))) { toastQueue.push({ text, ms, at: voiceClock, scene: sceneNow() }); if (toastQueue.length > 3) toastQueue.shift(); return; }
    showToast(text, ms, rank);
  };
  // for tests: seconds spent with 0, 1, 2 … talking items on screen at once, and the pairs seen together
  const voiceTime: number[] = [0, 0, 0, 0, 0, 0, 0], voicePairs: Record<string, number> = {};
  // floating labels pinned to world points (note text, "tap me" prompts)
  const labels = new Map<string, { el: HTMLDivElement; at: T.Vector3 }>();

  let actFn: (() => void) | null = null;
  let goalAction: (() => void) | undefined;
  // A finger acts on lift-off: the prompt rides on a point in the world and the phone's own click
  // comes later, after the world handlers have had the touch, and can land on the canvas behind it
  // (a blind tester's "Speak" and "Shield Mira!" taps did nothing, 6 Oct). Mouse and keyboard use the click.
  const actTap = tapGuard();   // one tap, one press (a late synthesized click undid "Take the note": run 40)
  // a finger that lands on the button and drags is looking around (main.ts turns the camera), not pressing it
  let pressAt = { x: 0, y: 0 }; const slid = (e: PointerEvent) => Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) > 12;
  act.addEventListener('pointerdown', e => { actTap.down(); pressAt = { x: e.clientX, y: e.clientY }; if (e.pointerType !== 'mouse') e.stopPropagation(); });
  act.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || act.hidden) return; e.stopPropagation(); actTap.touched(); if (slid(e)) return; sfx.tap(); actFn?.(); });
  act.addEventListener('click', e => { e.stopPropagation(); if (!actTap.click(e as MouseEvent & { pointerType?: string })) return; sfx.tap(); actFn?.(); });
  brackets.addEventListener('pointerdown', e => { pressAt = { x: e.clientX, y: e.clientY }; });
  brackets.addEventListener('pointerup', e => { e.stopPropagation(); if (brackets.hidden || cardOpen || (e.pointerType !== 'mouse' && slid(e))) return; sfx.tap(); actFn?.(); });
  const fw = new T.Vector3(), markerV = new T.Vector3();
  let cardText = '', cardChoices = 0;
  let cardOpen = false, beaconArrowOnly = false, advanceOff: (() => void) | null = null, edgeSide = 1;
  // a line that carries on by itself: seconds left (game time; -1 none), what its lone choice said, and lines that went
  // by themselves (tests: a "read on" that has already gone needs no tap)
  // things in the world the one button must not cover (a word that keeps its own "Tap" beside it: task U), as screen boxes
  let actAvoid: (() => T.Vector3[]) | null = null;
  const actAvoidRects = () => { if (!actAvoid) return []; const out: { x0: number; y0: number; x1: number; y1: number }[] = [];
    for (const w of actAvoid()) { const p = overlay.project(w); if (p) out.push({ x0: p.x - 48, y0: p.y - 52, x1: p.x + 48, y1: p.y + 40 }); } return out; };
  const barkLog: string[] = [], starsLog: string[] = [], tallyLog: { title: string; got: number; of: number; name: string }[] = [];   // lines said in passing, stars banners shown: latest last (tests)
  let lineT = -1, lineGo: (() => void) | null = null; const passedLog: { label: string; at: number }[] = [];
  const chipRow = (o: ChipOpt, picked: Set<number>, onToggle?: () => void) => {
    const row = document.createElement('div'); row.className = 'rail-chips';
    o.words.forEach((w, i) => {
      const tone = o.tones?.[i] ?? 'rail';
      const el = document.createElement(o.selectable && tone !== 'empty' ? 'button' : 'span');
      el.className = 'chip ' + tone + (picked.has(i) ? ' picked' : ''); el.textContent = w;
      if (o.selectable && tone !== 'empty') { el.setAttribute('aria-pressed', String(picked.has(i))); el.addEventListener('click', ev => { ev.stopPropagation(); picked.has(i) ? picked.delete(i) : picked.add(i); el.classList.toggle('picked'); el.setAttribute('aria-pressed', String(picked.has(i))); onToggle?.(); }); }
      row.appendChild(el);
    });
    return row;
  };

  const api = {
    get cardOpen() { return cardOpen; },
    /** a speaker's card or bubble is up (not a stars banner): story speech, which every other voice gives way to */
    get speechCard() { return cardOpen && !isRibbon(); },
    /** the open line carries on by itself in this many seconds (-1: it waits, or none is open); for tests */
    get lineLeft() { return cardOpen ? +lineT.toFixed(2) : -1; },
    /** the lone choices of lines that carried on by themselves, oldest first (tests: a "read on" already gone) */
    get passed() { return passedLog; },
    /** who is speaking on the open card ('' when none, or no speaker) */
    get speaker() { return cardOpen ? cardWho : ''; },
    /** (task P1-H2b) the in-world layer's hold: (who, words) => that painted line is still owed its reading time or its voice */
    set readHold(fn: ((who: string, text: string) => boolean) | null) { readHold = fn; },
    /** (task P1-H2b) the layer has a line of its own still owed (Zip's goal thought): a line said meanwhile waits for it too */
    set readBusy(fn: (() => boolean) | null) { readBusy = fn; },
    /** (task P1-H2b, tests) lines that waited for the floor: their words, seconds waited, dropped as stale */
    get readWaits() { return readWaitLog.slice(); },
    /** what talks on screen now, for a layer that letters it in the world instead (task P1-H1, `hud=world`): the open speaker's
     *  line (and how many real choices it carries), each passing line showing, Zip's or the Warden's thought, each world label;
     *  each with its speaker, words, anchor, the speaker's face on screen and the line's spoken length (s). Read-only. */
    onScreen(): { key: string; kind: 'speech' | 'bark' | 'thought' | 'label'; who: string; text: string; at: (() => T.Vector3 | null) | null; face: Rect[]; len: number; choices: number; tone?: string }[] {
      const out: ReturnType<typeof api.onScreen> = [], len = (who: string, text: string) => { const L = lines.get(who); return L && L.text === text ? L.len : 1 + cleanLen(text) * .055; };
      if (cardOpen && !isRibbon() && !card.hidden) out.push({ key: 'card', kind: 'speech', who: cardWho, text: cardText, at: cardAt, face: cardAt && cardWho ? faceBox(cardWho, cardAt) : [], len: len(cardWho, cardText), choices: cardChoices });
      barks.forEach((b, i) => { if (barkUp(b)) out.push({ key: 'bark-' + i, kind: b.rank === 'bark' ? 'bark' : 'speech', who: b.who, text: b.text, at: b.at ?? null, face: b.at && b.who !== 'Zip' ? faceBox(b.who, b.at) : [], len: len(b.who, b.text), choices: 0, tone: b.tone }); });
      if (thoughtT > 0 && !thought.hidden && thinker) { const who = thoughtWho === 'warden' ? 'Warden' : 'Zip', text = thought.textContent ?? ''; out.push({ key: 'thought', kind: 'thought', who, text, at: who === 'Zip' ? () => thinker ? head(thinker(), zipHead, 1.75) : null : null, face: [], len: len(who, text), choices: 0 }); }
      for (const [id, l] of labels) if (!l.el.hidden && l.el.style.visibility !== 'hidden') out.push({ key: 'label-' + id, kind: 'label', who: '', text: l.el.textContent ?? '', at: () => l.at, face: [], len: 1 + cleanLen(l.el.textContent ?? '') * .055, choices: 0 });
      return out;
    },
    // a new goal reads in full for a few seconds, then settles into a small, quiet line
    /** Supply the action only when its button conveys the whole goal, including any destination. */
    setGoal(text: string | null, coveredBy?: () => void) {
      goalAction = text ? coveredBy : undefined;
      const key = (x: string) => x.replace(/\d+/g, '#'), was = key(goal.textContent ?? ''); goal.hidden = !text; goal.textContent = text ?? ''; if (text && key(text) !== was) { goalT = 6; goalAge = 0; goal.classList.remove('quiet'); }
    },
    get actionCoversGoal() { return !!goalAction && actFn === goalAction && !cardOpen && !act.hidden && !act.disabled && act.offsetWidth > 0; },
    /** seconds the objective has stood unchanged (a count ticking on is the same objective) */
    get goalAge() { return goal.hidden ? 0 : goalAge; },
    /** optional stars: a heading and the goals, shown `secs` s in their own small place (task P1-G) */
    starGoals(head: string, goals: string[], secs: number) {
      starGoals.replaceChildren(Object.assign(document.createElement('b'), { textContent: head }), ...goals.map(x => Object.assign(document.createElement('span'), { textContent: '☆ ' + x })));
      starGoals.hidden = false; starGoalsT = secs;
    },
    get starGoalsUp() { return starGoalsT > 0; },
    /** the shared world overlay (pins UI to things in the world) */
    overlay,
    /** name a thing that can speak or be pointed at ('Mira', 'Warden', 'Gate', …) */
    anchor(name: string, at: (() => T.Vector3 | null) | null, face?: Face) { if (at) anchors.set(name, at); else anchors.delete(name); if (face) faces.set(name, face); },
    /** a directed shot's subject that speech and prompts must not cover (kit/overlay.ts keepClear), but for its own lines
     *  (`speaker`); null: no longer */
    keepClear(id: string, at: (() => T.Object3D | null) | null, speaker?: string) { overlay.keepClear(id, at, speaker ? pin => barks.some((b, i) => b.who === speaker && b.t > 0 && pin === 'bark-' + i) : undefined); },
    /** a line said in passing over a speaker's head: no buttons, play carries on */
    // (anon: no name over the line; the voice is still the speaker's. ambient: a line in passing that is not the scene's,
    // the town's chatter, a song, a voice on a loop: it waits its turn under every other voice, task P1-V)
    bark(who: string, text: string, sec = 0, opts: BarkOpts = {}): number {
      const at = who === 'Zip' ? () => thinker ? head(thinker(), zipHead, 1.75) : null : anchors.get(who);
      const rank = opts.ambient ? 'bark' : 'speech';
      if (!at) { toastAs(text, Math.max(1200, (sec || 2.4 + text.length * .05) * 1000), rank); return 0; }
      if (rank === 'bark' && (above('bark') || barks.some(b => b.t > 0 && !b.held))) { barkQueue.push({ who, text, sec, opts, at: voiceClock, scene: sceneNow() }); return 0; }
      return showBark(who, text, sec, opts, rank, at);
    },
    get barking() { return barks.some(b => b.t > 0); },
    /** the last lines said in passing, "Who: text", latest last (tests) */
    get barked() { return barkLog.slice(); },
    /** the titles of the stars banners shown so far, latest last (tests: a banner that carried on by itself was shown) */
    get starred() { return starsLog.slice(); },
    /** the stars banners that ended a stop: title and the stop's stars shown on it (tests) */
    get tallies() { return tallyLog.slice(); },
    /** the sign Zip is reading now (its place id and words; lit, no box), or null (tests) */
    get reading() { return signLit ? { place: signLit, text: signText } : null; },
    /** the signs shown close up now, and when (tests, task P1-V2) */
    get signs() { return signInset.state; },
    /** signs that matter in Zip's ring now: their close-ups come up as a twist's do (sign-inset.ts) */
    signsMatter(ids: string[]) { signInset.matter(ids); },
    /** what a speaker is saying in passing now ('' when nothing) */
    // (a line waiting for the floor is still the speaker's line: the story does not say it again)
    barkOf(who: string) { const b = barks.find(x => x.who === who && x.t > 0 && (x.held || !x.el.hidden)); return b ? b.el.textContent ?? '' : readWaiting.find(q => q.who === who)?.text ?? ''; },
    /** end passing lines at once (one speaker's, or everyone's): bubble and voice, and any of theirs still waiting */
    quiet(who?: string) { for (const b of barks) if (b.t > 0 && (!who || b.who === who)) { if (b.who) voice?.stopSpeaker(b.who); b.t = 0; b.el.hidden = true; b.who = ''; b.held = false; b.voiced = false; }
      for (let i = barkQueue.length - 1; i >= 0; i--) if (!who || barkQueue[i].who === who) barkQueue.splice(i, 1);
      for (let i = readWaiting.length - 1; i >= 0; i--) if (!who || readWaiting[i].who === who) readWaiting.splice(i, 1); },   // (task PF3: a line waiting to be read was still shown, late)
    /** what a speaker's face does now: how much the mouth moves (the voice's loudness, or a flap
     *  while an unvoiced line is on screen) and the feeling of their line (null: none) */
    cue(who: string): { talk: number; feel: string | null; mouth?: ReturnType<Voice['mouth']> } {
      const L = lines.get(who); if (!L) return NONE;
      const age = performance.now() / 1000 - L.at, onCard = cardOpen && cardWho === who;
      let talk = voice?.level(who) ?? 0;
      // no clip, or no sound to play it on (before the first tap, sound off): the mouth still moves for the line
      if ((L.silent || !voice?.playing(who)) && age < L.len - .5) talk = .45 + .35 * Math.abs(Math.sin(age * 11.3) * Math.sin(age * 4.1 + 1));
      return { talk, feel: onCard || age < L.len + 1.5 ? L.feel : null, mouth: voice?.mouth(who) ?? null };
    },
    /** a feeling for lines the voice direction doesn't give one (the world's own table) */
    set lineFeel(f: ((who: string, text: string) => string | null) | null) { lineFeel = f; },
    /** give the guide a voice: lines with a recorded clip are spoken */
    setVoice(v: Voice | null) { voice = v; },
    /** how clear Zip's (robot) voice is: 0 broken … 1 clean */
    set zipClarity(k: number) { zipClarity = k; },
    set plainVoice(who: string | null) { plain = who; },   // (task GT1, G02)
    /** say a line aloud from a point in the world without a bubble (townsfolk greetings): seconds it lasts, 0 if unvoiced */
    speakAt(speaker: string, text: string, at: T.Vector3) { said(speaker, text); if (!voice?.has(speaker, text)) return 0; const position = placeVoice(at);
      // (AV3 put the folk1 testing-tower line at .2, about 14 dB down; task GL1: Astra then heard the next passer, ~259 s, about
      // 14 dB more forward than it) every townsperson's line said in passing sits at that one level (the named cast keep theirs)
      if (!NAMED_VOICES.has(speaker)) position.gain *= PASSING_GAIN;
      void voice.play(speaker, text, { channel: 'bark', ...position }); const d = voice.duration(speaker, text); voicedAt.push({ at: at.clone(), until: voiceClock + d }); if (voicedAt.length > 6) voicedAt.shift(); return d; },
    /** who is speaking now and where (read-only, task P1-V2 for the court's lamps): the world point of each line on screen
     *  (a speaker's bubble, a passing line) and of each voiced line said without a bubble while it plays; a fresh array */
    speakingAt(): T.Vector3[] {
      const out: T.Vector3[] = [];
      if (cardOpen && !isRibbon() && cardAt) { const p = cardAt(); if (p) out.push(p.clone()); }
      for (const b of barks) if (barkUp(b) && b.at) { const p = b.at(); if (p) out.push(p.clone()); }
      for (const v of voicedAt) if (v.until > voiceClock) out.push(v.at.clone());
      return out;
    },
    /** a tutorial prompt on a thing in the world: a pulsing ring and one verb ("Tap"), no card */
    prompt(id: string, at: (() => T.Vector3 | null) | null, verb = 'Tap') {
      let el = prompts.get(id);
      if (!at) { if (el) { overlay.unpin('prompt-' + id); el.remove(); prompts.delete(id); } return; }
      if (!el) { el = document.createElement('div'); el.className = 'tap-prompt'; el.innerHTML = '<i aria-hidden="true"></i><span></span>'; host.appendChild(el); prompts.set(id, el); }
      el.querySelector('span')!.textContent = verb;
      overlay.pin('prompt-' + id, el, at, { rank: 9.5, align: 'center', keep: true });   // the lesson outranks chatter: others step aside
    },
    // arrowOnly: no light column (the target is its own marker, e.g. a wind ring)
    setBeacon(p: T.Vector3 | null, arrowOnly = false) { beacon.visible = !!p; beaconArrowOnly = arrowOnly; if (p) beacon.position.copy(p); },
    /** where the goal beacon is (null when none): the camera can glance at a new goal */
    get goalText() { return goal.hidden ? '' : goal.textContent ?? ''; },
    voiceGuide(show: boolean) { edge.classList.toggle('voice-guide', show); },
    get beaconAt(): T.Vector3 | null { return beacon.visible ? beacon.position : null; },
    /** where the goal's marker shows (tests: is it on screen, near the centre) */
    get markerAt(): T.Vector3 | null { return beacon.visible ? markerV.copy(beacon.position).setY(beacon.position.y + (beaconArrowOnly ? 1.2 : gem.position.y)) : null; },
    /** what tapping the goal arrow does (the game turns its camera toward the goal) */
    onPoint(fn: () => void) { onPoint = fn; },
    /** (task P1-H2) what "Turn toward the goal" does, asked for another way (a tap on Zip, `hud=world`) */
    point() { (pointOverride ?? onPoint)?.(); },
    /** (task P1-X) the point the screen-edge arrow points along, from Zip toward the goal (the game's walk data: the way round a drop) */
    setWay(fn: ((from: [number, number], to: [number, number]) => [number, number]) | null) { wayFn = fn; wayT = 0; },
    /** (task P1-Y) where walking help eases Zip to a stop (the isle's unread boards); the game's walk asks each frame */
    setArrive(fn: (() => ArriveSpot[]) | null) { arriveFn = fn; },
    get arriveSpots(): ArriveSpot[] { return arriveFn ? arriveFn() : []; },
    /** while set, the goal arrow does this instead (in the skiff's flight it turns the skiff, not the camera) */
    setPointOverride(fn: (() => void) | null) { pointOverride = fn; },
    /** pulse the goal arrow a moment (a new goal behind the player: the arrow shows it, the camera stays put) */
    nudge() { edge.classList.remove('nudge'); void edge.offsetWidth; edge.classList.add('nudge'); setTimeout(() => edge.classList.remove('nudge'), 2600); },
    startControlHints() { hintStage = 'on'; hintT = 0; },
    /** move the target brackets with a moving thing */
    setActionAt(at: T.Vector3) { if (bracketAt) bracketAt.copy(at); },
    /** the one context action; `at` is the thing it acts on (it gets target brackets, which can be tapped too) */
    // The action is a contextual prompt beside the thing it acts on (one verb + one control):
    // a tap target on phones, "E" on keyboards. With no thing named, it rides over Zip.
    // `snug` (task P1-X): a small button saying only `short` (the full label stays its name), its bottom `lift()` px over the anchor
    setAction(label: string | null, fn?: () => void, at?: T.Vector3 | null, action?: string, snug?: { lift: () => number | null; short: string }) {
      act.hidden = !label || cardOpen; actFn = fn ?? null;
      if ((act.dataset.action ?? '') !== (action ?? '')) { if (action) act.dataset.action = action; else delete act.dataset.action; }
      const shown = label && snug ? snug.short : label; act.classList.toggle('snug', !!(label && snug));
      if ((act.dataset.label ?? '') !== (label ?? '') || act.dataset.shown !== (shown ?? '')) { act.dataset.label = label ?? ''; act.dataset.shown = shown ?? ''; act.innerHTML = shown ? `<kbd aria-hidden="true">E</kbd><span>${shown.replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;')}</span>` : ''; act.setAttribute('aria-label', label ?? ''); }
      bracketAt = label && at ? (bracketAt ?? new T.Vector3()).copy(at) : null;
      if (!bracketAt) { brackets.hidden = true; overlay.unpin('brackets'); } else { brackets.hidden = cardOpen; overlay.pin('brackets', brackets, () => bracketAt, { rank: 2, align: 'center' }); }
      const sl = bracketAt && snug ? snug.lift : null;
      if (label) overlay.pin('act', act, () => bracketAt ?? (thinker ? head(thinker(), actAt, 2.15) : null), { rank: 9.8, keep: true, edge: true, get lift() { return sl?.() ?? (bracketAt ? 44 : 8); }, avoid: actAvoidRects }); else overlay.unpin('act');
    },
    /** points in the world the one button steps aside from (null: none), e.g. a word with its own "Tap" beside the button's thing */
    avoidAct(fn: (() => T.Vector3[]) | null) { actAvoid = fn; },
    /** the action key (E): use the offered action, if there is one */
    actNow() { if (!act.hidden && actFn && !cardOpen) { sfx.tap(); actFn(); return true; } return false; },
    // One short line (speaker optional), optional chips, and 1-4 choices.
    // `via`: the anchor the voice comes from when it isn't the speaker's own (Mira over the relay)
    say(text: string, choices: Choice[] = [], opts: { speaker?: string; chips?: ChipOpt; picked?: Set<number>; pictures?: boolean; at?: () => T.Vector3 | null; via?: string } = {}) {
      if (opts.speaker) api.quiet(opts.speaker);   // a speaker who starts talking ends their own passing line (no two bubbles for one person)
      giveWay(opts.speaker ?? ''); if (!toastEl.hidden && toastRank !== 'speech') { toastEl.hidden = true; clearTimeout(toastTimer); }   // (one voice: the line in passing waits, a toast goes)
      card.classList.remove('ribbon', 'timed');   // (a stars banner cut short by a line leaves none of its look behind)
      cardWho = opts.speaker ?? ''; cardText = text; cardChoices = choices.length === 1 && !choices[0].action && !choices[0].stay ? 0 : choices.filter(c => !c.advance).length; if (opts.speaker) said(opts.speaker, text);
      cardOpen = true; host.classList.add('card-open'); act.hidden = true; brackets.hidden = true; card.hidden = false; card.innerHTML = '';
      // a speaker who is somewhere in the world talks in a bubble over their head
      let at = opts.at ?? (opts.via ? anchors.get(opts.via) : opts.speaker ? opts.speaker === 'Zip' ? (() => thinker ? head(thinker(), zipHead, 1.75) : null) : anchors.get(opts.speaker) : undefined);
      if (at && !at()) at = undefined;   // the speaker isn't in the world right now: the card at the bottom
      card.classList.toggle('bubble', !!at && !opts.chips); cardAt = at && !opts.chips ? at : null;
      if (at && !opts.chips) { const who = opts.via ? '' : opts.speaker ?? '', fa = at; overlay.pin('card', card, at, { rank: 10, edge: true, keep: true, lift: 14, ...(who ? { avoid: () => faceBox(who, fa), aboveFirst: true, top: cardTop() } : {}) }); } else overlay.unpin('card');
      if (voice && opts.speaker && voice.has(opts.speaker, text)) void voice.play(opts.speaker, text, { channel: 'line', fx: opts.via ? 'radio' : undefined, clarity: zipClarity, ...placeVoice(at?.()) });
      else voice?.stopLine();
      if (opts.chips) card.appendChild(chipRow(opts.chips, opts.picked ?? new Set()));
      const p = document.createElement('p');
      if (opts.speaker && opts.speaker !== 'Zip') { const b = document.createElement('b'); b.className = 'who'; b.textContent = opts.speaker; if (!card.classList.contains('bubble')) b.textContent += ': '; p.appendChild(b); }
      p.appendChild(document.createTextNode(text)); card.appendChild(p);
      const row = document.createElement('div'); row.className = 'story-choices' + (opts.pictures ? ' pictures' : ''); card.appendChild(row);
      advanceOff?.(); advanceOff = null; lineT = -1; card.classList.remove('timed');
      // A line that only says "go on" (a lone choice that sends no rules action, or a plain "read on") carries on by
      // itself once it has been heard or read (its voice, else about 200 words a minute), and a tap anywhere carries on
      // sooner (run 47: "I just tapped the big buttons"; Vision 2.0: few confirmation taps). `stay`: it waits for the tap.
      if (choices.length === 1 && !choices[0].action && !choices[0].stay) {
        const c = choices[0], n = cleanLen(text) / 5.5, spoken = !!(voice && opts.speaker && voice.has(opts.speaker, text));
        lineT = Math.max(2.6, spoken ? voice!.duration(opts.speaker!, text) + .9 : 1.4 + n * .3);
        lineGo = () => { if (lineT < 0) return; lineT = -1; passedLog.push({ label: c.label, at: performance.now() }); if (passedLog.length > 40) passedLog.shift(); advanceOff?.(); advanceOff = null; card.classList.remove('timed'); c.act(); };
        card.classList.add('timed'); const dr = document.createElement('i'); dr.className = 'line-drain'; dr.style.setProperty('--wait', `${(lineT * 1000) | 0}ms`); card.appendChild(dr);
        choices = [{ ...c, advance: true, act: () => { lineT = -1; card.classList.remove('timed'); c.act(); } }];
      }
      if (choices.length === 1 && choices[0].advance) {
        // a line to read, not a decision: a small bobbing arrow, and the whole screen advances it
        const c = choices[0], opened = performance.now(); let done = false;
        const go = (e?: Event) => { if (done) return; if (e?.type === 'pointerup' && (performance.now() - opened < 280 || (e.target as Element)?.closest?.('button,input,label,.menu'))) return; /* a stray world tap from the moment the card opened doesn't skip it */ e?.stopPropagation(); done = true; advanceOff?.(); advanceOff = null; sfx.tap(); c.act(); };
        const b = document.createElement('button'); b.className = 'advance'; b.setAttribute('aria-label', c.label);
        b.innerHTML = `<span class="sr">${c.label}</span><span aria-hidden="true">▾</span>`; b.addEventListener('click', go); row.appendChild(b); row.classList.add('advance-row');
        const onKey = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter' || (e.code === 'KeyE' && !e.repeat)) { e.preventDefault(); go(e); } };
        host.addEventListener('pointerup', go); window.addEventListener('keydown', onKey);
        advanceOff = () => { host.removeEventListener('pointerup', go); window.removeEventListener('keydown', onKey); };
        b.focus({ preventScroll: true });
        return;
      }
      // real choices: tap on phones; on keyboards each carries its number key (1, 2, …)
      choices.forEach((c, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd aria-hidden="true">${i + 1}</kbd>`; b.appendChild(document.createTextNode(c.label)); if (c.kind) b.className = c.kind; if (c.action) b.dataset.action = c.action; b.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); c.act(); }); row.appendChild(b); });
      const opened = performance.now();
      const onNum = (e: KeyboardEvent) => { const n = +e.key; if (n >= 1 && n <= choices.length && performance.now() - opened > 200) { e.preventDefault(); advanceOff?.(); advanceOff = null; sfx.tap(); choices[n - 1].act(); } };
      window.addEventListener('keydown', onNum); advanceOff = () => window.removeEventListener('keydown', onNum);
      if (choices[0] && !inputMode.touch) (row.firstChild as HTMLButtonElement).focus({ preventScroll: true });
    },
    setThinker(fn: () => T.Vector3) { thinker = fn; },
    /** `react`: a direct reaction to what the player just did, shown at once: it goes ahead of the queue, puts back a
     *  thought that is showing, and is not held by the one-button offer (it rides higher, clear of the button).
     *  `anywhere`: it may show inside the engine too, and goes first (it is about the player, not the scene: the Peal) */
    think(text: string | string[], who: 'zip' | 'warden' = 'zip', opts: { react?: boolean; anywhere?: boolean; keep?: boolean } = {}) {
      const engine = host.matches('.engine-mode') || !!opts.anywhere, add = (Array.isArray(text) ? text : [text]).map(x => ({ text: x, who, at: thoughtClock, engine, react: !!opts.react, keep: !!opts.keep, anywhere: !!opts.anywhere, scene: sceneNow() }));
      if (!opts.react) { thoughts.push(...add); return; }
      const lead = opts.anywhere ? 0 : thoughts.findIndex(x => !x.react); thoughts.splice(lead < 0 ? thoughts.length : lead, 0, ...add);
      if (thoughtT > 0 && !thoughtReact && thoughtShown < 1.5) { thoughts.splice(thoughts.indexOf(add[add.length - 1]) + 1, 0, { text: thought.textContent ?? '', who: thoughtWho, at: thoughtClock, engine: thoughtEngine, scene: sceneNow() }); thoughtT = 0; thought.hidden = true; }
      else if (thoughtT > 0 && !thoughtReact) { thoughtT = 0; thought.hidden = true; }   // read long enough: it gives way, not put back (it came back minutes later, stale)
      thoughtGap = 0;
    },
    /** a new attempt: reactions to the last one that are still queued or showing are dropped (they described another scene) */
    dropReacts() { for (let i = thoughts.length - 1; i >= 0; i--) if (thoughts[i].react && !thoughts[i].keep) thoughts.splice(i, 1); if (thoughtT > 0 && thoughtReact) { thoughtT = 0; thought.hidden = true; } },
    /** `keep`: a line that must be heard waits out any conversation instead of going stale (the Peal's first line) */
    thinkOnce(id: string, text: string | string[], who: 'zip' | 'warden' = 'zip', opts: { react?: boolean; anywhere?: boolean; keep?: boolean } = {}) { if (thoughtSeen.has(id)) return false; thoughtSeen.add(id); api.think(text, who, opts); return true; },
    get thinking() { return thoughtT > 0 || thoughts.length > 0; },
    // A pickup itself holds ordinary queued thoughts. They cannot take the floor until it goes away.
    get waitingForPickup() {
      return !act.hidden && !act.disabled && !!act.dataset.action?.startsWith('absorb.') && thoughtT <= 0
        && thoughts.length > 0 && thoughts.every(q => q.who === 'zip' && !q.react && !q.engine);
    },
    /** drop queued thoughts and hide the current one (a cutscene starts); `skip` ids will never play */
    /** hold Zip's thoughts (a short directed shot): the one showing hides and waits, as under a card */
    holdThoughts(on: boolean) { thoughtsHeld = on; },
    /** a loud callout needs its place (a landscape phone, 10 Dec): the goal line, toasts and world labels step out of
     *  sight (style.css `.callout-room`) and Zip's thought waits, until it has played */
    makeRoom(on: boolean) { roomHeld = on; host.classList.toggle('callout-room', on); },
    // ── one voice at a time (task P1-V) ──
    /** tell the floor when a lab cut-in or a loud callout is on screen */
    voiceFrom(kind: 'cutin' | 'callout', showing: (() => boolean) | null) { if (showing) voiceSrc[kind] = showing; else delete voiceSrc[kind]; },
    /** where the screen is, as the story knows it: a flight or a film (null: the world, or a ring while Zip's engine is open) */
    sceneFrom(fn: (() => Scene | null) | null) { sceneSrc = fn; },
    /** the screen now: 'world', 'flight', 'ring' or 'film' (an item asked for in the world waits out the others) */
    get scene() { return sceneNow(); },
    /** whether an item asked for in scene `s` may show now ('show'), waits ('wait') or has lost its place ('drop') */
    sceneFate,
    /** something that outranks `kind` is on screen now: an item of that kind waits */
    // (task P1-H2b, the hold: a loud callout or a lab cut-in waits while Zip's painted thought is still owed its reading time)
    voiceAbove(kind: VoiceKind) { return above(kind) || (kind === 'callout' && thoughtT > 0 && !thought.hidden && !!readHold?.(thoughtWho === 'warden' ? 'Warden' : 'Zip', thought.textContent ?? '')); },
    /** an item of `kind` is on screen now */
    speaking(kind: VoiceKind) { return showingKind(kind); },
    /** for tests: what speaks now by rank, what waits, and seconds spent with 0, 1, 2 … voices on screen at once */
    get voices() { return { now: KINDS.filter(showingKind), scene: sceneNow(), barksWaiting: barkQueue.length + barks.filter(b => b.held && b.t > 0).length, toastsWaiting: toastQueue.length,
      time: voiceTime.map(v => +v.toFixed(1)), pairs: Object.fromEntries(Object.entries(voicePairs).map(([k, v]) => [k, +v.toFixed(1)])) }; },
    /** for tests: the queue and what shows */
    get thoughtState() { return { shown: shownLog.slice(), queue: thoughts.map(x => x.text.slice(0, 40)), showing: thought.hidden ? null : (thought.textContent ?? '').slice(0, 60), held: thoughtsHeld, card: cardOpen, barks: barks.filter(b => !b.el.hidden && b.t > 0).length, thinker: !!thinker, inEngine: host.matches('.engine-mode') }; },
    hush(skip: string[] = []) { thoughts.length = 0; thoughtT = 0; thought.hidden = true; for (const id of skip) thoughtSeen.add(id); },
    /** things that can be used, for a tap on one to walk Zip up to it (each source gives its ones in use now) */
    addTapTargets(fn: () => { at: T.Vector3; r: number }[]) { tapSources.push(fn); },
    /** the usable thing a tap's ray passes closest to (within about a metre of it, under 25 m away), if any */
    tapTargetFor(r: T.Raycaster) {
      let best: { at: T.Vector3; r: number } | null = null, bd = 1e9;
      for (const src of tapSources) for (const th of src()) {
        const c = tapC.copy(th.at); c.y += .8; const along = tapV.subVectors(c, r.ray.origin).dot(r.ray.direction);
        if (along < 0 || along > 25) continue;
        const d = r.ray.distanceToPoint(c); if (d < Math.max(.9, th.r * .55) && d < bd) { bd = d; best = th; }
      }
      return best;
    },
    /** a tap that arrived some other way (the walking stick's zone passes quick taps on) */
    tapAt,
    onTap(fn: TapHandler) { taps.push(fn); return () => { const i = taps.indexOf(fn); if (i >= 0) taps.splice(i, 1); }; },
    // little rewards and reactions pop up over Zip (in the world); with no Zip on screen, mid-screen
    toast(text: string, ms = 1800) { toastAs(text, ms, 'toast'); },
    // 1-3 stars with the reason for each one earned or missed
    stars(title: string, rows: [boolean, string][], then?: () => void, opts: { stay?: boolean; note?: string; again?: { label: string; fn: () => void } } = {}) {
      const n = rows.filter(r => r[0]).length; starsLog.push(title); if (starsLog.length > 20) starsLog.shift();
      // a banner across the top of the view (the world stays in sight), carrying on by itself
      lineT = -1; cardOpen = true; host.classList.add('card-open'); act.hidden = true; card.hidden = false; card.innerHTML = '';
      overlay.unpin('card'); card.classList.remove('bubble'); card.classList.add('ribbon');
      const h = document.createElement('div'); h.className = 'star-row'; card.appendChild(h);
      // (the banner that ends a stop shows the stop's stars, named, not its last machine's: task P1-V, review B 9, "Rank S"
      // over one star of three)
      const tally = nextTally; nextTally = null; if (tally) { tallyLog.push({ title, ...tally }); if (tallyLog.length > 10) tallyLog.shift(); }
      const lit = tally ? Array.from({ length: tally.of }, (_, i) => i < tally.got) : rows.map(r => r[0]);
      if (tally) { h.classList.add('stop'); const n = document.createElement('small'); n.textContent = tally.name; h.appendChild(n); }
      lit.forEach((on, i) => { const s = document.createElement('span'); s.textContent = '★'; s.className = on ? 'on' : ''; s.style.animationDelay = `${i * (tally ? .12 : .25)}s`; h.appendChild(s); if (on) setTimeout(() => sfx.star(i), (tally ? 120 : 250) * i + 120); });
      const p = document.createElement('p'); p.className = 'star-title'; p.textContent = title; card.appendChild(p);
      const ul = document.createElement('ul'); ul.className = 'star-list';
      for (const [ok, why] of rows) { const li = document.createElement('li'); li.textContent = (ok ? '★ ' : '☆ ') + why; li.className = ok ? 'on' : ''; ul.appendChild(li); }
      card.appendChild(ul);
      // what the stars are for, when it isn't obvious (a lab tester didn't understand them, run 12)
      if (opts.note) { const q = document.createElement('p'); q.className = 'star-note'; q.textContent = opts.note; card.appendChild(q); }
      // (task P1-V: what comes after the banner may wait for the stop's rank and its line to play first: bannerHold)
      let gone = false; const go = () => { if (gone) return; gone = true; clearTimeout(auto); card.classList.remove('ribbon', 'timed'); api.close(); if (then) { if (bannerHold) bannerHold(then); else then(); } };
      // A banner to read, not a button to press (runs 41, 43: "a lot of tapping 'Brilliant!' and popups"; run 42's
      // tester saw it go before its tap): it carries on by itself once it has been read, and a tap on it carries on
      // sooner. A button only when there is a choice (`again`) or it must wait (`stay`).
      if (opts.again || opts.stay) {
        const row = document.createElement('div'); row.className = 'story-choices'; card.appendChild(row);
        const b = document.createElement('button'); b.className = 'primary'; b.textContent = n === rows.length && n >= 3 ? 'Brilliant!' : 'Continue'; b.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); go(); }); row.appendChild(b);
        if (opts.again) { const a = document.createElement('button'); a.textContent = opts.again.label; a.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); gone = true; clearTimeout(auto); opts.again!.fn(); }); row.appendChild(a); }
      } else card.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); go(); }, { once: true });
      const wait = 4200 + rows.length * 800;
      const auto = opts.stay || opts.again ? 0 : window.setTimeout(go, wait);
      card.classList.toggle('timed', !opts.stay && !opts.again); card.style.setProperty('--wait', `${wait}ms`);
    },
    /** the next stars banner ends a stop: its star row shows the stop's stars (`got` of `of`, under its `name`) */
    bannerTally(t: { got: number; of: number; name: string } | null) { nextTally = t; },
    /** what follows a stars banner goes through this (loud.ts: a stop's rank plays before the story goes on) */
    set bannerHold(fn: ((then: () => void) => void) | null) { bannerHold = fn; },
    label(id: string, text: string | null, at?: T.Vector3) {
      // A sign speaks once (task P1-V, review B 4: "signs echo their text as bubbles beside the sign"): Zip reading a sign
      // (main.ts asks for the 'saying' label while he faces one, for a read's worth of time) lights the sign's own gold edge;
      // no second box carries its words. (A ring that draws threads to the signs owns their light while it is open.)
      if (id === 'saying') {
        const ring = host.matches('.engine-mode,.puzzle-mode'), place = text && thinker ? sayingsInWorld.near(thinker())?.place.id ?? null : null;
        if (place !== signLit && !ring) { for (const b of sayingsInWorld.all) b.glow(place ? [place] : []); }
        signLit = ring ? null : place; signText = signLit ? text ?? '' : ''; signInset.read(signLit); return;
      }
      let l = labels.get(id);
      if (!text) { if (l) { overlay.unpin('label-' + id); l.el.remove(); labels.delete(id); } return; }
      if (!l) { const el = document.createElement('div'); el.className = 'world-label'; host.appendChild(el); l = { el, at: new T.Vector3() }; labels.set(id, l); }
      if (l.el.textContent !== text) l.el.textContent = text; if (at) l.at.copy(at);
    },
    close() { lineT = -1; card.classList.remove('timed'); voice?.stopLine(); advanceOff?.(); advanceOff = null; cardOpen = false; host.classList.remove('card-open'); card.hidden = true; card.classList.remove('bubble', 'ribbon'); overlay.unpin('card'); if (actFn && act.textContent) act.hidden = false; if (bracketAt) brackets.hidden = false; },
    tick(dt: number, zipSpeed: number, t: number) {
      if (zipSpeed > .2) moved = true;
      // hints: walking first, then looking; each goes once done, all after 30 s
      if (hintStage !== 'off') { hintT += dt; if ((looked && moved) || hintT > 14) hintStage = 'off'; }
      const hintOff = hintStage === 'off' || cardOpen; if (hint.hidden !== hintOff) hint.hidden = hintOff;
      // phones: the hint sits by the thumb stick until Zip walks; keyboards: it stands at Zip's feet
      const touch = inputMode.touch;
      const hintText = touch ? (!moved ? 'Hold and drag here to walk' : 'Drag the view to look around') : (!moved ? 'W A S D to walk' : 'Drag to look around');
      if (hint.textContent !== hintText) hint.textContent = hintText;   // no needless writes: each one costs a layout on phones
      if (hint.classList.contains('at-stick') !== (touch && !moved)) hint.classList.toggle('at-stick', touch && !moved);
      if (touch && !moved) { if (overlay.has('hint')) { overlay.unpin('hint'); } }
      else if (thinker && !overlay.has('hint')) overlay.pin('hint', hint, () => thinker ? zipFeet.copy(thinker()).setY(thinker().y - .1) : null, { rank: 5, lift: -14 });
      voiceClock += dt;
      // (a new goal reads in full for its few seconds once it can be seen: it yields to every voice, task P1-V)
      if (goalT > 0 && !voiceBusy && (goalT -= dt) <= 0) goal.classList.add('quiet');
      goalAge += dt; if (starGoalsT > 0 && (starGoalsT -= dt) <= 0) starGoals.hidden = true;
      if (lineT > 0 && cardOpen && (lineT -= dt) <= 0) { if (readHold?.(cardWho, cardText)) lineT = 1e-3; else lineGo?.(); }
      // passing lines (task P1-V): one shows; a passing line of lower rank waits, its time paused, while a higher voice
      // speaks; a line put on hold comes back once the floor is free, unless it has waited longer than BARK_STALE
      const speechCard = cardOpen && !isRibbon();
      // (a held line comes back once the floor has been free a moment, not in the instant between two lines of a
      // dialogue: task P1-V2)
      floorFreeT = speechCard ? 0 : floorFreeT + dt;
      for (const b of barks) if (b.t > 0) {
        if (b.held) { if (voiceClock - (heldAt.get(b) ?? voiceClock) > BARK_STALE) endBark(b); continue; }
        const wait = above(b.rank); if (b.el.hidden !== wait) b.el.hidden = wait;
        if (!wait && (b.t -= dt) <= 0) { if (readHold?.(b.who, b.text)) b.t = 1e-3; else endBark(b); }
      }
      // (task P1-H2b) a line that waited for the floor takes it once the line before has been read
      if (readWaiting.length && !speechOwed() && !speechCard) {
        const q = readWaiting.shift()!, secs = voiceClock - q.when, dropped = secs > READ_WAIT_STALE;
        readWaitLog.push({ text: q.text, secs: +secs.toFixed(2), dropped }); if (readWaitLog.length > 40) readWaitLog.shift();
        if (!dropped) showBark(q.who, q.text, q.sec, q.opts, q.rank, q.at);
      }
      if (!barks.some(b => b.t > 0 && !b.held)) {
        const back = barks.filter(b => b.t > 0 && b.held).sort((a, b) => (heldAt.get(b) ?? 0) - (heldAt.get(a) ?? 0))[0];
        if (back) { if (!speechCard && floorFreeT >= BACK_AFTER && !above(back.rank)) backBark(back); }
        else {
          for (let i = barkQueue.length - 1; i >= 0; i--) if (voiceClock - barkQueue[i].at > BARK_STALE || sceneFate(barkQueue[i].scene) === 'drop') barkQueue.splice(i, 1);
          const i = barkQueue.findIndex(q => sceneFate(q.scene) === 'show');
          if (i >= 0 && !above('bark')) { const q = barkQueue.splice(i, 1)[0], at = q.who === 'Zip' ? () => thinker ? head(thinker(), zipHead, 1.75) : null : anchors.get(q.who); if (at) showBark(q.who, q.text, q.sec, q.opts, 'bark', at); }
        }
      }
      // toasts: the least of the voices; one showing goes when another speaks, one asked for meanwhile waits TOAST_STALE s
      if (!toastEl.hidden && toastRank === 'toast' && above('toast')) { toastEl.hidden = true; clearTimeout(toastTimer);
        // (task P1-H2b, the hold: a toast put away before it could be read waits for its turn instead, while it is still fresh)
        if (readHold?.('Zip', toastEl.textContent ?? '')) toastQueue.unshift({ text: toastEl.textContent ?? '', ms: 1800, at: voiceClock, scene: sceneNow() }); }
      if (toastEl.hidden && toastQueue.length) {
        for (let i = toastQueue.length - 1; i >= 0; i--) if (voiceClock - toastQueue[i].at > TOAST_STALE || sceneFate(toastQueue[i].scene) === 'drop') toastQueue.splice(i, 1);
        const i = toastQueue.findIndex(q => sceneFate(q.scene) === 'show');
        if (i >= 0 && !above('toast')) { const q = toastQueue.splice(i, 1)[0]; showToast(q.text, q.ms, 'toast'); }
      }
      // beacon pulse and the edge arrow when the target is off screen
      gem.rotation.y += dt * 2; gem.position.y = 2.4 + Math.sin(t * 2.4) * .12;
      // close up, the column would fill the screen: fade it and keep the gem small
      const near = T.MathUtils.smoothstep(Math.hypot(camera.position.x - beacon.position.x, camera.position.z - beacon.position.z), 4.5, 10);
      (beam.material as T.MeshBasicMaterial).opacity = (.45 + .15 * Math.sin(t * 2)) * near;
      { const d = Math.hypot(camera.position.x - beacon.position.x, camera.position.z - beacon.position.z); beam.rotation.y = Math.atan2(camera.position.x - beacon.position.x, camera.position.z - beacon.position.z); beam.scale.x = Math.max(.14, d * .009); } const film = host.classList.contains('cutscene');   // a cutscene is a film: no goal marker in it
      beam.visible = near > .02 && !beaconArrowOnly && !film; gem.visible = !beaconArrowOnly && !film; gem.scale.setScalar(.6 + .4 * near);
      if (beacon.visible) {
        const v = beacon.position.clone(); if (!beaconArrowOnly) v.y = 1.2; v.project(camera);
        const off = v.z > 1 || Math.abs(v.x) > .92 || Math.abs(v.y) > .9;
        const eh = !off || cardOpen || film; if (edge.hidden !== eh) edge.hidden = eh;
        if (off) {
          // the arrow is a compass for the thumb (blind runs 35-37: "the little arrow pointing at the goal confused
          // me"): it pointed in the camera's own space, so a goal below the view pointed down even when it was ahead.
          // Now up means "push the stick up to walk there", right means right, down means behind, from where Zip
          // stands; it sits on the screen's edge that way (off the stick's zone and the action button).
          camera.getWorldDirection(fw); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize();
          // (task P1-X) where the way goes: the goal, or the way's first turn when the straight line crosses a drop (setWay)
          const from = thinker ? thinker() : camera.position; if (wayFn && (wayT -= dt) <= 0) { wayT = .4; wayPt = wayFn([from.x, from.z], [beacon.position.x, beacon.position.z]); }
          const dx = (wayFn && wayPt ? wayPt[0] : beacon.position.x) - from.x, dz = (wayFn && wayPt ? wayPt[1] : beacon.position.z) - from.z;
          const ahead = dx * fw.x + dz * fw.z, right = dx * -fw.z + dz * fw.x;
          // nearly straight behind, keep the side it last leaned to (no flipping with each small turn: 5 Oct)
          if (ahead < 0 && Math.abs(right) > -ahead * .25) edgeSide = Math.sign(right);
          const a = ahead < 0 && Math.abs(right) < -ahead * .25 ? Math.atan2(ahead, edgeSide * Math.abs(ahead) * .25) : Math.atan2(ahead, right);
          const ex = Math.cos(a) * .86, ey = Math.sin(a) * .86;
          let L = (ex * .5 + .5) * 100, Tp = (-ey * .5 + .5) * 100;
          // never over the thumb stick (lower-left 46% x 44%, style.css .stick-zone) nor the action button (low right):
          // run 24, an arrow on the stick took the thumb
          if (L < 56 && Tp > 51) { if (a < -Math.PI * .6 || a > Math.PI * .9) Tp = 51; else L = 58; }
          if (Tp > 78) Tp = 78; if (L > 92) L = 92; if (L < 8) L = 8; if (Tp < 10) Tp = 10;
          // A diagonal behind Zip otherwise lands on his chest in the shoulder camera.
          if (edge.classList.contains('voice-guide') && Tp >= 50 && L < 56) L = 8;
          edge.style.left = `${L}%`; edge.style.top = `${Tp}%`;
          edge.style.transform = `translate(-50%,-50%) rotate(${-a}rad)`;
        }
      } else if (!edge.hidden) edge.hidden = true;
      // thought bubble
      thoughtClock += dt;
      while (thoughts.length && thoughts[0].who === 'zip' && !thoughts[0].keep && thoughtClock - thoughts[0].at > THOUGHT_STALE) thoughts.shift();
      // a thought had looking at the engine belongs there: it shows while the engine is open, and is
      // dropped once it closes (run 27: "One coil lit. The rest of me is still dark." played mid-flight)
      const inEngine = host.matches('.engine-mode');
      // (an `anywhere` thought may show in the engine view too, but is not an engine-only thought: run 41's Peal line was dropped here)
      for (let i = thoughts.length - 1; i >= 0; i--) if (thoughts[i].engine && !thoughts[i].anywhere && !inEngine) thoughts.splice(i, 1);
      if (inEngine && thoughtT > 0 && !thoughtEngine) { thoughtT = 0; thought.hidden = true; }   // one from before stops as the engine opens
      // Zip's thoughts wait while the one-button offer shows and for 1 s after: over his head they sat on the button and
      // on the words at his side (run 34, phone: wt-gather-5, wt-bells); one that is showing hides and waits, as under a card
      offerGone = act.hidden ? offerGone + dt : 0;
      // a thought never shows with a speech bubble (run 38, landscape: "speech bubbles, thought bubbles, the satchel bar and
      // the goal" all at once): while someone is talking, a thought waits (and one showing hides and waits, as under a card)
      // (task P1-V: and while any higher voice speaks, a cut-in or a callout too, on every screen; a passing line of lower
      // rank waits for the thought instead)
      const speaking = above('thought');
      // (a thought kept waiting more than 8 s is dropped: "Let's collect some" after all three were collected is stale)
      if (offerGone < 1 && !inEngine) for (let i = thoughts.length - 1; i >= 0; i--) if (thoughts[i].who === 'zip' && !thoughts[i].keep && thoughtClock - thoughts[i].at > 8) thoughts.splice(i, 1);
      const offerHold = offerGone < 1 && !inEngine, zipHeld = (who: 'zip' | 'warden' | undefined, react = false) => (offerHold && who === 'zip' && !react && !(thoughtT > 0 && readHold?.('Zip', thought.textContent ?? ''))) || speaking;
      if (thoughtT > 0) { if (!cardOpen && !thoughtsHeld && !roomHeld && !zipHeld(thoughtWho, thoughtReact)) { thoughtT -= dt; thoughtShown += dt; } if (thoughtT <= 0) { if (!thought.hidden && readHold?.(thoughtWho === 'warden' ? 'Warden' : 'Zip', thought.textContent ?? '')) thoughtT = 1e-3; else { thought.hidden = true; thoughtGap = .35; } } }
      // (one asked for in the world waits out a flight or a film: task P1-V)
      else { thoughtGap -= dt; const ti = inEngine ? thoughts.findIndex(x => x.engine) : thoughts.findIndex(x => x.anywhere || sceneFate(x.scene ?? 'world') !== 'wait'); if (thoughts.length && ti >= 0 && !cardOpen && !thoughtsHeld && !roomHeld && !zipHeld(thoughts[ti]?.who, thoughts[ti]?.react) && thoughtGap <= 0 && thinker && !readBusy?.()) { const s = thoughts.splice(ti, 1)[0]; thoughtWho = s.who; thoughtEngine = !!s.engine; thoughtReact = !!s.react; thought.className = 'thought' + (s.who === 'warden' ? ' warden' : ''); thought.textContent = s.text; shownLog.push(s.text.slice(0, 60)); if (shownLog.length > 40) shownLog.shift(); thoughtT = 2.4 + s.text.length * .05; thoughtShown = 0; if (s.who === 'warden') { if (voice?.has('Warden', s.text)) { void voice.play('Warden', s.text, { channel: 'bark', fx: 'villain-inner' }); thoughtT = Math.max(thoughtT, voice.duration('Warden', s.text) + .6); } else sfx.whisper(); } else if (voice?.has('Zip', s.text)) { void voice.play('Zip', s.text, { channel: 'bark', clarity: zipClarity }); thoughtT = Math.max(thoughtT, voice.duration('Zip', s.text) + .6); } else sfx.hmm(); } }
      if (thoughtT > 0 && thinker) {
        const hide = cardOpen || thoughtsHeld || roomHeld || zipHeld(thoughtWho, thoughtReact); if (thought.hidden !== hide) thought.hidden = hide;
        // Zip thinks over his head (and from the screen edge when off screen); the Warden is a voice at the top
        if (thoughtWho === 'warden') {
          overlay.unpin('thought');
          // below the engine's own notice when one is up (run 33: the two sat on top of each other and the notice was skimmed)
          let y = Math.max(190, 120 + thought.offsetHeight);
          thought.style.transform = `translate(${host.clientWidth / 2}px, ${y}px) translate(-50%, -100%)`;
          // measured where it lands, so its offset parent does not matter
          const note = document.querySelector<HTMLElement>('.engine-prompt:not([hidden])');
          if (note) { const gap = note.getBoundingClientRect().bottom + 14 - thought.getBoundingClientRect().top; if (gap > 0) { y += gap; thought.style.transform = `translate(${host.clientWidth / 2}px, ${y}px) translate(-50%, -100%)`; } }
        }
        // with his engine open, over his head sat on the ring's words (Task D frames, phone): his thoughts sit just above the
        // tray, to the right of the ring where there is room (run 46: "thought bubbles sat over the middle of the screen")
        else if (inEngine && document.querySelector('.engine-tray:not([hidden])')) {
          overlay.unpin('thought');
          const tr = document.querySelector<HTMLElement>('.engine-tray')!.getBoundingClientRect(), hr = host.getBoundingClientRect(), W = host.clientWidth, H = host.clientHeight, bw = thought.offsetWidth, bh = thought.offsetHeight;
          // (a phone held upright has no room beside the ring: then above the tray if that clears the middle third, else
          // at the top, under the engine's own notice)
          const side = W - bw / 2 - 12 >= W * 2 / 3 + bw / 2 + 6, overTray = tr.top - hr.top - 12;
          const note = document.querySelector<HTMLElement>('.engine-prompt:not([hidden])'), top = (note ? note.getBoundingClientRect().bottom - hr.top : 110) + 14 + bh;
          const x = side ? W * 5 / 6 : W / 2, y = side || overTray - bh >= H * 2 / 3 ? overTray : top;
          thought.style.setProperty('--tail', '0px');
          thought.style.transform = `translate(${Math.min(x, W - bw / 2 - 12)}px, ${y}px) translate(-50%, -100%)`;
        }
        // beside his head, out of the middle of the view and off the goal (run 46: "The robot thought bubbles sat over the
        // middle of the screen a lot"); a reaction shown beside the offer rides higher, clear of the button
        else overlay.pin('thought', thought, () => thinker ? head(thinker(), zipHead, 1.9) : null, { rank: 8, edge: true, keep: true, lift: thoughtReact && !act.hidden ? REACT_LIFT : 18, avoid: thoughtAvoid });
      }
      for (const [id, l] of labels) if (!overlay.has('label-' + id)) overlay.pin('label-' + id, l.el, () => l.at, { rank: 3 });
      signInset.tick(dt);
      // the floor, for the page (style.css: the goal line yields to every voice, the townsfolk's greeting to any higher one)
      // and for tests (seconds with 0, 1, 2 … voices on screen at once)
      { const on = KINDS.filter(showingKind), busy = on.length > 0, ob = above('bark');
        if (busy !== voiceBusy) { voiceBusy = busy; host.classList.toggle('voice-busy', busy); }
        // (task P1-G: the goal line steps aside only for a speaker or a lab cut-in, which take the screen's middle; a thought by
        // Zip's head, a line in passing or a toast leave the one objective where it is. On blind run 48's path it was hidden
        // a third of the time, and on Blossom Isle for 25 s on end while the notes were read)
        { const sp = showingKind('speech') || showingKind('cutin'); if (sp !== voiceSpeech) { voiceSpeech = sp; host.classList.toggle('voice-speech', sp); } }
        if (ob !== overBark) { overBark = ob; host.classList.toggle('voice-over-bark', ob); }
        voiceTime[Math.min(6, on.length)] += dt; if (on.length > 1) { const k = on.join('+'); voicePairs[k] = (voicePairs[k] ?? 0) + dt; } }
      overlay.tick(dt);
    },
  };
  return api;
}
export type Guide = ReturnType<typeof buildGuide>;
