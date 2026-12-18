import * as T from 'three';
import { softBeamMaterial, withRim } from './soft-beam';
import { nearFade } from './near-fade';
import { glyph } from './holo';
import { inputMode } from './input-mode';
import { fanEngine, fanStep, layFork, type FanFlightSpec, type FanGuess, type GateSpot } from './fan-gates';

interface FlightBank {
  readonly state: { touching:boolean; turns:number; meters:number; airborne:boolean };
  elevation(distance:number, side:number):number;
  ride(dt:number, distance:number, side:number, sideSpeed:number, speed:number, pos:T.Vector3, across:T.Vector3):
    { roll:number; kick:number; rise:number };
  dispose():void;
}

// A steered flight along a lane between two places: the reward between islands.
// The wind carries the craft along a lane (it can't be lost or flown away from); the stick slides it
// across the lane, left and right, up to nine metres either side, and forward/back speeds up or slows
// down. Wind rings sit off to one side or the other of the lane and give a speed burst; drones sweep
// searchlights you can dodge. Nothing here can be failed: hands off, the craft drifts back to the
// middle of the lane and lands. Skill shows in rings flown and drones avoided. On landing the camera
// rises and draws back to show the place before the rider steps off. A flight given `words` is
// different: those rings lie on the lane, paced to be read, so hands off flies the whole sentence.
// A flight given a `fan` (kit/fan-gates.ts) is the player sampling by hand: every next word of the sentence the
// craft speaks is a fork of wind gates, the engine's guesses, each as wide and bright as its chance. The one flown
// through is the word said; the sentence is written into the sky behind; the next fork is built from it. Hands off,
// the tailwind takes the likeliest gate (on time); a dim gate is a crosswind out past a side isle and back (a
// little later, never a fail). Warmth (`heat`) reshapes the chances the gates are sized by.
// Drones only see a rider who has had a fair chance: a light can catch the craft only DRONE_FAIR s after its drone
// came into view, and never in the first DRONE_FAIR s of the flight.
// Game-agnostic: the game gives the lanes, the drones, the words shown, the sounds, and a host for
// the goal line, beacon and toasts (kit/README: the guide implements it).
// (It steered by heading before, with the wind turning it back: flown in pushes, as blind testers
// fly, a two-second push swung it round in 30 m loops and it took 77 s to land, 2 rings of 7:
// flightprobe. And hands off, the wind's pull caught most rings anyway: nothing to do.)

/** what the flight needs from the game's HUD */
export interface FlightHost {
  setBeacon(p: T.Vector3 | null, arrowOnly?: boolean): void;
  setGoal(text: string): void;
  toast(text: string, ms: number): void;
  /** the goal arrow's tap does this instead of turning the view (null: back to normal) */
  setPointOverride(fn: (() => void) | null): void;
}
export interface FlightText {
  steerTouch: string; steerKeys: string;
  /** the first toast on a fan flight (steering picks the word) */
  steerFan?: string;
  /** the goal line while flying (the distance left is added) and the toast on arrival, unless start() names them */
  goal: string; arrive: string;
  ring: (n: number, streak: number) => string;
  spotted: string;
  /** a toast as a drone comes into view (optional) */
  droneAhead?: string;
}
export interface FlightSound { /** a gate flown through: its rank (0: the likeliest) */ gate?(rank: number): void; whoosh?(): void; ring?(streak: number): void; /** a word of the road lands (i from 0) */ word?(i: number): void; allRings?(): void; arrive?(): void; spotted?(): void }
interface Opts {
  host: FlightHost; text: FlightText; sound?: FlightSound;
  /** the default lane and its drones: [x, y, z, phase] */
  lane: T.Vector3[]; drones?: [number, number, number, number][];
  input: () => { x: number; y: number };
  /** the lens's vertical field of view (degrees) and aspect, to keep the rider inside a narrow (portrait) frame */
  view?: () => { fov: number; aspect: number };
  ride: (p: T.Vector3 | null, yaw: number, lean?: number) => void;
  /** a ring flown through (n so far) or missed: the story's commentary */
  onRing?: (n: number) => void; onMiss?: (n: number) => void;
  /** the craft starts down onto the landing (the arrival shot begins) */
  onLand?: () => void;
  /** caught in a searchlight (n times so far) */
  onSpotted?: (n: number) => void;
  /** a fan flight's gate flown through (rank 0: the likeliest); an odd one's detour (its side isle and quip) */
  onGate?: (word: string, rank: number, p: number) => void;
  onDetour?: (word: string, d: { isle: string; quip: string }) => void;
}
/** a first stretch where the rider learns to steer (task P1-G, blind run 48: "That flight was over before I figured out I could steer"):
 *  rings off the lane's middle, each a real turn away, flown slowly before anything else comes (a fan's forks, drones) */
export interface FlightPractice {
  /** each ring's place across the lane, metres to the right (+) or left (-); hands off, the craft drifts to the middle (0) */
  sides: number[];
  /** metres along the lane from take-off to the first ring, between rings, and of open sky after the last before the first fork */
  lead: number; gap: number; after: number;
  /** the craft's speed through the stretch (m/s; forward and back on the stick still speed it up and slow it down) */
  speed: number;
  /** the ring's colour and size (its radius, m) */
  color: string; r: number;
  /** the one prompt, shown as the stretch begins (a phone, keys), and toasts as a ring is flown through or passed */
  prompt: string; promptKeys: string; hit: (n: number, of: number) => string; miss: string;
}
export interface FanPick { word: string; rank: number; p: number; gates: number; /** steered into, not carried by the wind */ yours: boolean }
export interface FlightResult { rings: number; total: number; spotted: number;
  /** drones that had a fair chance to see the craft (it had control for DRONE_FAIR s before they could) */
  fair: number;
  /** each time it was caught: the rider's seconds of control, and how long that drone had been in view */
  spots: { control: number; seen: number }[];
  /** a fan flight with warmth gates: the warmth flown through */
  heat?: number;
  /** a fan flight: the sentence said (display words) and each fork's pick */
  said?: string[]; picks?: FanPick[];
  /** the steering stretch (a flight given `practice`): rings flown through, of how many */
  practice?: { hit: number; of: number } }

export function buildLaneFlight(scene: T.Scene, o: Opts) {
  const g = o.host, sfx = o.sound ?? {}, LANE = o.lane;
  const DRONES = (o.drones ?? []).map(p => ({ at: new T.Vector3(p[0], p[1], p[2]), ph: p[3] }));
  const root = new T.Group(); root.name = 'flight'; root.visible = false; scene.add(root);
  // wind rings
  const ringMat = new T.MeshBasicMaterial({ color: '#ffe3a1', transparent: true, opacity: .85, fog: false });
  const doneMat = new T.MeshBasicMaterial({ color: '#9fe0d0', transparent: true, opacity: .35, fog: false });
  const missMat = new T.MeshBasicMaterial({ color: '#b9b0c8', transparent: true, opacity: .25, fog: false });
  // the rings read from far off: a bright band with a soft halo (run 23: "Didn't even know there were wind rings")
  const haloMat = new T.MeshBasicMaterial({ color: '#fff1c2', transparent: true, opacity: .22, fog: false, depthWrite: false, blending: T.AdditiveBlending });
  // the lane being flown: the default one, or the one start() passes (run 27: a later hop was a cut,
  // "a little disappointing after the first one")
  let LN: T.Vector3[] | null = null;
  const ringGeo = new T.TorusGeometry(2.7, .2, 8, 40), haloGeo = new T.TorusGeometry(2.7, .55, 6, 40);
  // where each ring sits across the lane (metres to the right): the first and last on the line, the
  // rest swinging side to side, so a ring is something to steer for
  const ringSide = (i: number, n: number) => i === 0 || i === n - 1 ? 0 : (i % 2 ? 1 : -1) * (3.2 + (i * 1.37 % 1.6));
  const makeRings = (pts: T.Vector3[], from: T.Vector3, to: T.Vector3) => pts.map((p, i) => {
    const next = pts[i + 1] ?? to, prev = pts[i - 1] ?? from;
    const dir = next.clone().sub(prev).normalize(), side = ringSide(i, pts.length), across = new T.Vector3(-dir.z, 0, dir.x).normalize();
    const at = p.clone().addScaledVector(across, side);
    const m = new T.Mesh(ringGeo, ringMat); m.position.copy(at);
    const halo = new T.Mesh(haloGeo, haloMat); m.add(halo);
    m.lookAt(at.clone().add(dir)); root.add(m);
    return { m, halo, p: at, base: p.clone(), across, dir, side, u: 0, state: 'open' as 'open' | 'hit' | 'miss', burst: -1, bmat: null as T.MeshBasicMaterial | null };
  });
  // a ring that carries a word of the road lies ON the lane: the sentence is the road itself, so a hands-off
  // flight goes through every word in order (blind run 35: rings to the sides, 2 of 7 flown, "only half noticed")
  const placeRings = (nWords: number) => rings.forEach((r, i) => { r.side = i < nWords ? 0 : ringSide(i, rings.length); r.p.copy(r.base).addScaledVector(r.across, r.side); r.m.position.copy(r.p); });
  // the word road's pace: each word takes about this long to reach from the one before (1.6-2 s: long enough to
  // read the word ahead and the guesses it beat, short enough to stay a flight), whatever the lane's spacing
  const WORD_PACE = 1.85;
  // a word hangs in the top of its ring, over the rider's head (at the ring's centre the rider hid it from the chase camera;
  // higher, it sat under Zip's thought bubble on a phone)
  const WORD_LIFT = 1.8;
  let rings: ReturnType<typeof makeRings> = [], nWords = 0, dronesOn = true, landName = o.text.arrive, goalText = o.text.goal;
  // The word road (docs/WORD-ROAD-DESIGN-20261110.md): the sentence that woke the craft, one word to a ring,
  // laid out ahead one by one as it lifts off, each word joined by a thread to every word before it (each
  // next word is made from everything said so far). Flying through a word lights it and its threads.
  type Word = { m: T.Mesh; at: T.Vector3; born: number; lit: number; rang: boolean; altK: number; alts: { m: T.Mesh; p: number; off: T.Vector3 }[]; threads: { line: T.Mesh; mat: T.MeshBasicMaterial }[] };
  let words: Word[] = [];
  // (task K4: faded near the lens: a thread the chase camera passed close to filled the frame with white blades)
  const threadMat = () => nearFade(new T.MeshBasicMaterial({ color: '#ffe3a1', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }), 2.5, 9);
  // (glyph textures are cached by the holo kit and stay; the meshes' geometry and material are ours to free)
  const drop = (m: T.Mesh) => { root.remove(m); m.geometry.dispose(); (m.material as T.Material).dispose(); };
  const clearWords = () => { for (const w of words) { drop(w.m); for (const a of w.alts) drop(a.m); for (const th of w.threads) drop(th.line); } words = []; };
  const layWords = (list: string[], others: [string, number][][] = []) => {
    clearWords();
    list.slice(0, rings.length).forEach((text, i) => {
      const at = rings[i].p.clone().setY(rings[i].p.y + WORD_LIFT), m = glyph(text, { height: 1.5, color: '#ffc24d', intensity: 2.6, backing: /\w/.test(text) });   // deep gold on dark glass: bare, gold and cream both washed out on the pale sky and cloud sea (run 35: "only half noticed"); a full stop stays bare (a dark box round a dot)
      m.position.copy(at); m.scale.setScalar(.001); m.renderOrder = 9; root.add(m);
      const threads = words.map(prev => {
        // a gentle arc above the straight line, so many threads read as a weave, not a scribble
        const mid = prev.at.clone().lerp(at, .5); mid.y += 2 + prev.at.distanceTo(at) * .06;
        const geo = new T.TubeGeometry(new T.QuadraticBezierCurve3(prev.at, mid, at), 24, .045, 4, false), mat = threadMat();
        const line = new T.Mesh(geo, mat); line.frustumCulled = false; root.add(line); return { line, mat };
      });
      // the words it could have said instead, fainter and smaller by how likely each was; they drift off and fade
      const alts = (others[i] ?? []).map(([w, pr], k) => { const a = glyph(`${w} ${Math.round(pr * 100)}%`, { height: .8 + pr * 1.1, color: '#cfe8ff', intensity: .9 + pr * 2.4, backing: true }); a.scale.setScalar(.001); a.renderOrder = 8; root.add(a);
        // just over the word, one to each side, across the lane (a world-x offset put them ahead of or behind it where the
        // lane runs along x; further out to the sides they were cut by a phone's narrow view)
        return { m: a, p: pr, off: rings[i].across.clone().multiplyScalar((k ? -1 : 1) * 1.6).setY(1.25 + k * 1.0) }; });
      words.push({ m, at, born: t + .5 + i * .45, lit: 0, rang: false, altK: 0, threads, alts });
    });
  };
  // the wind's lane: a ribbon of motes drifting from ring to ring, so the way reads before the first
  // ring is reached (and a craft that strays sees where the lane went)
  const MOTES = 240, motePos = new Float32Array(MOTES * 3), moteGeo = new T.BufferGeometry(); moteGeo.setAttribute('position', new T.BufferAttribute(motePos, 3));
  const dot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d')!, gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,248,220,1)'); gr.addColorStop(.4, 'rgba(255,236,180,.55)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const motes = new T.Points(moteGeo, new T.PointsMaterial({ map: dot, size: .55, transparent: true, opacity: .8, depthWrite: false, fog: false, blending: T.AdditiveBlending })); motes.frustumCulled = false; root.add(motes);
  let lane: T.CatmullRomCurve3 | null = null, laneU = 0;
  const moteSeed = Array.from({ length: MOTES }, (_, i) => [(i * .618) % 1, Math.sin(i * 12.9) * .5, Math.cos(i * 7.3) * .5]);
  // a drone hangs DRONE_UP m over the lane; its light swings DRONE_SWING rad either side across the lane (about 2.6 m
  // at the lane, plus the light's own width), DRONE_RATE rad/s; the warning comes DRONE_WARN m before it
  const DRONE_UP = 4.2, DRONE_SWING = .55, DRONE_RATE = 1.5, DRONE_WARN = 46;
  // a drone's light can catch the craft only this long after the drone came into view (and the rider has flown this long):
  // run 47, "spotted by drones 3 times when I barely had time to do anything"
  const DRONE_FAIR = 3;
  // drones with sweeping searchlights
  // (bigger, with a blinking eye and a brighter beam: run 22 was "spotted by drones" with no drone seen)
  const drones = DRONES.map(d => {
    const grp = new T.Group(); grp.position.copy(d.at); root.add(grp);
    // (task H5: lit and rimmed, so on Low, with no glow, it reads as a round machine against the sky, not a flat ball)
    grp.add(new T.Mesh(new T.SphereGeometry(.95, 16, 12), withRim(new T.MeshLambertMaterial({ color: '#4a3a70', emissive: '#3a2466', emissiveIntensity: .5 }), '#d9b8ff', 2.2, 1.4)));
    for (const s of [-1, 1]) { const fin = new T.Mesh(new T.BoxGeometry(.9, .08, .5), new T.MeshLambertMaterial({ color: '#3b2766', emissive: '#7b4fd6', emissiveIntensity: .4 })); fin.position.set(s * 1.1, .1, 0); fin.rotation.z = s * .3; grp.add(fin); }
    const eye = new T.Mesh(new T.SphereGeometry(.36, 12, 10), new T.MeshBasicMaterial({ color: '#e2c6ff' })); eye.position.z = .75; grp.add(eye);
    // (task H5: a soft-edged beam in its own shader, brightest at the lamp: it was a hard wedge on Low)
    const cone = new T.Mesh(new T.ConeGeometry(4.5, 12, 20, 1, true), softBeamMaterial({ color: '#c89bff', opacity: .5, length: 12 }));
    cone.geometry.translate(0, -6, 0); const pivot = new T.Group(); pivot.add(cone); grp.add(pivot);
    return { ...d, grp, pivot, eye, axis: new T.Vector3(), home: d.at.clone(), fwd: new T.Vector3(1, 0, 0), across: new T.Vector3(0, 0, 1), onLane: d.at.clone(), u: 0, warned: false, armAt: Infinity, seenAt: 0, fair: false, caught: false, eyeMat: eye.material as T.MeshBasicMaterial };
  });
  // speed streaks around the craft
  // (task H5: soft and fading along their length: near the lens a hard white stick read as a white wedge on Low)
  const streakMat = softBeamMaterial({ color: '#ffffff', opacity: .8, length: 1.6, axis: new T.Vector3(0, 0, 1), edge: .8 });
  const streaks = Array.from({ length: 18 }, () => { const m = new T.Mesh(new T.BoxGeometry(.03, .03, 1.6).translate(0, 0, .8), streakMat); root.add(m); return { m, off: new T.Vector3((Math.random() - .5) * 8, (Math.random() - .5) * 5, Math.random() * 14) }; });

  // ── the fan: forks of wind gates (task B2) ──
  // a gate: a ring as wide as its chance, warm gold when likely, a pale cold violet when not; its word and chance over it
  const GATE_DIM = new T.Color('#a7a2e8'), GATE_BRIGHT = new T.Color('#ffd27a');
  // seconds from fork to fork (long enough to read 2-4 gates and slide across, short enough to stay a flight)
  const FORK_PACE = 2.7;
  // a dim gate's crosswind carries the craft this far out to its side isle, and back by the next fork
  const DETOUR = 9;
  // the most the rider may sit off the view's middle, sideways (radians)
  const FRAME_A = .2;   // (.15 kept odd gates out of a portrait view half the time)
  type GateMesh = { g: GateSpot; m: T.Mesh; halo: T.Mesh; label: T.Mesh; at: T.Vector3; mat: T.MeshBasicMaterial; hmat: T.MeshBasicMaterial; fade: number; burst: number };
  type Fork = { k: number; u: number; at: T.Vector3; across: T.Vector3; dir: T.Vector3; gates: GateMesh[]; born: number; open: boolean; heats?: { label: string; heat: number }[] };
  type Detour = { u0: number; u1: number; d: number; isle: T.Group };
  type Ribbon = { m: T.Mesh; mat: T.MeshBasicMaterial; age: number };
  let fan: { spec: FanFlightSpec; eng: ReturnType<typeof fanEngine>; heat: number; said: string[]; slots: number[]; forks: Fork[]; next: number; ended: boolean; steered: boolean; picks: FanPick[]; detours: Detour[]; pace: number } | null = null;
  let ribbons: Ribbon[] = [], liftK = -1, lean = 0;
  const bias = (uu: number) => { if (!fan) return 0; let b = 0; for (const d of fan.detours) if (uu > d.u0 && uu < d.u1) b += d.d * Math.sin(Math.PI * (uu - d.u0) / (d.u1 - d.u0)); return b; };
  const dropGate = (gm: GateMesh) => { for (const m of [gm.m, gm.label]) { root.remove(m); m.geometry.dispose(); (m.material as T.Material).dispose(); } gm.halo.geometry.dispose(); gm.hmat.dispose(); };
  const clearFan = () => {
    if (!fan) return;
    for (const f of fan.forks) for (const gm of f.gates) dropGate(gm);
    for (const d of fan.detours) { root.remove(d.isle); d.isle.traverse(o => { const m = o as T.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); }
    for (const r of ribbons) { root.remove(r.m); r.m.geometry.dispose(); r.mat.dispose(); } ribbons = [];
    fan = null;
  };
  // a word of the sentence written into the sky (it stays where it was said, joined by threads to every word before it)
  const sayWord = (text: string, at: T.Vector3, delay: number, lit = 0) => {
    const m = glyph(text, { height: 1.5, color: '#ffc24d', intensity: 2.6, backing: /\w/.test(text) }); m.position.copy(at); m.scale.setScalar(.001); m.renderOrder = 9; root.add(m);
    const threads = words.map(prev => { const mid = prev.at.clone().lerp(at, .5); mid.y += 2 + prev.at.distanceTo(at) * .06;
      const geo = new T.TubeGeometry(new T.QuadraticBezierCurve3(prev.at, mid, at), 24, .045, 4, false), mat = threadMat();
      const line = new T.Mesh(geo, mat); line.frustumCulled = false; root.add(line); return { line, mat }; });
    words.push({ m, at: at.clone(), born: t + delay, lit, rang: false, altK: 0, threads, alts: [] });
  };
  // (its own tangent and right: the tick's are still in use when a fork is passed)
  const ltg = new T.Vector3(), lright = new T.Vector3();
  const lanePoint = (uu: number, out: T.Vector3) => { lane!.getPointAt(T.MathUtils.clamp(uu, 0, 1), out); lane!.getTangentAt(T.MathUtils.clamp(uu, 0, 1), ltg); lright.set(-ltg.z, 0, ltg.x).normalize(); return out.addScaledVector(lright, bias(uu)); };
  // A gate's label: the word over its chance, on a dark pill edged in the gate's colour, unlit by the scene and untouched by
  // tone mapping (task B2 follow-up: on High a holo glyph washed out against the bright cloud sea at 1280x720)
  const tagCache = new Map<string, { tex: T.CanvasTexture; aspect: number }>();
  const gateTag = (word: string, pct: string, ink: string, height: number) => {
    const key = `${word}|${pct}|${ink}`; let t0 = tagCache.get(key);
    if (!t0) {
      const c = document.createElement('canvas'), x = c.getContext('2d')!, big = '700 76px Trebuchet MS, Arial, sans-serif', small = '700 50px Trebuchet MS, Arial, sans-serif';
      x.font = big; const ww = x.measureText(word).width; x.font = small; const pw = pct ? x.measureText(pct).width : 0;
      c.width = Math.min(1024, Math.ceil(Math.max(ww, pw) + 80)); c.height = pct ? 156 : 108;
      const r = 30, W = c.width - 8, H = c.height - 8; x.beginPath(); x.moveTo(4 + r, 4); x.arcTo(4 + W, 4, 4 + W, 4 + H, r); x.arcTo(4 + W, 4 + H, 4, 4 + H, r); x.arcTo(4, 4 + H, 4, 4, r); x.arcTo(4, 4, 4 + W, 4, r); x.closePath();
      x.fillStyle = 'rgba(10,14,34,.88)'; x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      const line = (t: string, font: string, y: number) => { x.font = font; x.lineWidth = 10; x.strokeStyle = '#0a0e22'; x.strokeText(t, c.width / 2, y); x.fillStyle = ink; x.fillText(t, c.width / 2, y); };
      line(word, big, pct ? 58 : c.height / 2 + 3); if (pct) line(pct, small, 118);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; t0 = { tex, aspect: c.width / c.height }; tagCache.set(key, t0);
    }
    const h = height * (pct ? 1 : .7), m = new T.Mesh(new T.PlaneGeometry(h * t0.aspect, h), new T.MeshBasicMaterial({ map: t0.tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    m.renderOrder = 9; return m;
  };
  const buildFork = (k: number, guesses: FanGuess[], heats?: { label: string; heat: number }[]) => {
    if (!fan) return;
    const uu = fan.slots[k], at = lanePoint(uu, new T.Vector3()), across = lright.clone(), dir = ltg.clone().setY(0).normalize();
    const spots = layFork(guesses, k), across0 = [...spots].sort((a, b) => a.side - b.side);
    const gates = spots.map(g => {
      // (a warmth gate: cold blue, warm gold, hot red)
      const hh = heats?.[g.rank]?.heat, col = hh === undefined ? GATE_DIM.clone().lerp(GATE_BRIGHT, Math.min(1, g.glow * 1.4)) : hh < 1 ? new T.Color('#8fd0ff') : hh > 1 ? new T.Color('#ff7a52') : GATE_BRIGHT.clone();
      const glow = hh === undefined ? g.glow : .6, mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .4 + .55 * Math.min(1, glow * 1.5), fog: false });
      const m = new T.Mesh(new T.TorusGeometry(g.r, .1 + .14 * glow, 8, 44), mat), p = at.clone().addScaledVector(across, g.side);
      m.position.copy(p); m.lookAt(p.clone().add(dir)); m.scale.setScalar(.001); root.add(m);
      const hmat = haloMat.clone(); hmat.opacity = .06 + .3 * glow; hmat.color.copy(mat.color);
      const halo = new T.Mesh(new T.TorusGeometry(g.r, .35 + .3 * glow, 6, 44), hmat); m.add(halo);
      // the word and its chance over the gate (deep gold on dark glass when likely, cool blue when not)
      // its word and chance on a dark pill, gold for a likely gate, violet for an odd one (a warmth gate: its own colour)
      const ink = hh === undefined ? (g.glow > .35 ? '#ffc94d' : '#c9b6ff') : hh < 1 ? '#9fd8ff' : hh > 1 ? '#ff9a70' : '#ffc94d';
      const label = gateTag(g.label, heats ? '' : `${Math.max(1, Math.round(g.p * 100))}%`, ink, 2.1 + .4 * glow);
      // (neighbours' labels stagger up and down: four side by side ran into each other)
      label.position.copy(p).setY(p.y + g.r + 1.3 + (across0.indexOf(g) % 2) * 2.4 * (spots.length > 2 ? 1 : 0)); label.scale.setScalar(.001); label.renderOrder = 9; root.add(label);
      return { g: { ...g, glow }, m, halo, label, at: p, mat, hmat, fade: 1, burst: -1 };
    });
    // (the first fork opens once the prompt's words are passed: together, the prompt sat over its labels)
    fan.forks.push({ k, u: uu, at, across, dir, gates, born: k === 0 ? t + 1.3 : t, open: true, heats });
  };
  // after a word is said: write the words the engine is sure of, then the next fork (or the sentence has ended)
  // the sentence being said (or the one just finished, with its full stop), in display words
  const sentence = () => { if (!fan) return ''; const E = fan.spec.end, w = fan.said, last = w[w.length - 1] === E, cut = w.lastIndexOf(E, last ? w.length - 2 : w.length - 1);
    return w.slice(cut + 1).filter(x => x !== E).map(x => fan!.eng.show(x)).join(' ') + (last ? '.' : ' …'); };
  // after a word is said: write the words the engine is sure of, then the next fork. A sentence that has ended with forks
  // still ahead is followed by the next, from the same prompt (same prompt, a new answer); when the forks run out, done
  const nextFork = (afterU: number) => {
    if (!fan) return;
    let off = 0; const k = fan.forks.length, E = fan.spec.end;
    const write = (ws: string[]) => ws.forEach(w => { fan!.said.push(w); const uu = Math.min(.97, afterU + ++off * .025), p = lanePoint(uu, new T.Vector3()); p.y += WORD_LIFT + 3.2; /* (high: on the way it would fill the lens as it passed) */ sayWord(fan!.eng.show(w), p, .35 + off * .3);
      if (w === E) o.host.toast(`“${sentence()}”`, 2400); });
    let st = fanStep(fan.eng, fan.spec, fan.said, fan.heat); write(st.sure);
    if (!st.fan.length && k < fan.slots.length) { write(fan.spec.prompt.map(w => w.toLowerCase())); st = fanStep(fan.eng, fan.spec, fan.said, fan.heat); write(st.sure); }
    if (!st.fan.length || k >= fan.slots.length) { fan.ended = true; return; }
    buildFork(k, st.fan);
  };
  // the wind's ribbon through a gate flown: a spiral of light carried on ahead along the way
  const ribbon = (from: T.Vector3, dir: T.Vector3, color: T.Color) => {
    const pts = Array.from({ length: 12 }, (_, i) => { const a = i * .9, rr = 1.1 * (1 - i / 14); return from.clone().addScaledVector(dir, i * 1.7).add(new T.Vector3(-dir.z * Math.cos(a) * rr, Math.sin(a) * rr, dir.x * Math.cos(a) * rr)); });
    const mat = nearFade(new T.MeshBasicMaterial({ color, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, fog: false }), 1.5, 6);
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .07, 5, false), mat); m.frustumCulled = false; root.add(m); ribbons.push({ m, mat, age: 0 });
  };
  // a small side isle behind a dim gate, with its sign (the game names it)
  const sideIsle = (name: string, at: T.Vector3) => {
    const grp = new T.Group(); grp.position.copy(at);
    const rock = new T.Mesh(new T.ConeGeometry(2.3, 4.2, 7), new T.MeshLambertMaterial({ color: '#8d8275', emissive: '#2a2230', emissiveIntensity: .35 })); rock.rotation.x = Math.PI; rock.position.y = -2.1; grp.add(rock);
    const top = new T.Mesh(new T.CylinderGeometry(2.5, 2.3, .45, 9), new T.MeshLambertMaterial({ color: '#86b86c', emissive: '#1f3320', emissiveIntensity: .3 })); grp.add(top);
    const tree = new T.Mesh(new T.IcosahedronGeometry(.9, 0), new T.MeshLambertMaterial({ color: '#f3b5cf', emissive: '#5a2a40', emissiveIntensity: .3 })); tree.position.set(.6, 1.2, -.3); grp.add(tree);
    const sign = glyph(name, { height: 1.1, color: '#ffe3a1', intensity: 2, backing: true }); sign.position.y = 2.7; sign.renderOrder = 9; grp.add(sign); grp.userData.sign = sign;
    root.add(grp); return grp;
  };
  // fly through a fork: the gate the craft is in (or the nearest: the wind never lets a word go unsaid)
  const passFork = (f: Fork) => {
    if (!fan) return;
    let best = f.gates[0], bd = 1e9; for (const gm of f.gates) { const d = Math.abs(side - gm.g.side) - gm.g.r; if (d < bd) { bd = d; best = gm; } }
    const g = best.g, many = f.gates.length > 1; f.open = false;
    if (f.heats) {
      // a warmth gate: the sky's chances are reshaped from here on (its word is a setting, not part of the sentence)
      fan.heat = f.heats[g.rank].heat; result.heat = fan.heat; fan.steered = false;
      for (const gm of f.gates) if (gm !== best) gm.fade = .999; best.burst = 0;
      boost = 1.6; liftK = 0; sfx.whoosh?.(); ribbon(best.at, f.dir.clone(), best.mat.color.clone()); o.onGate?.(g.label, g.rank, g.p);
      fan.next++; nextFork(f.u); return;
    }
    fan.said.push(g.word); fan.picks.push({ word: g.word, rank: g.rank, p: g.p, gates: f.gates.length, yours: fan.steered }); fan.steered = false;
    for (const gm of f.gates) if (gm !== best) gm.fade = .999; best.burst = 0;
    // (written once the chase camera is past the gate: written at once, in front of the lens, it filled the view)
    const wAt = best.at.clone().setY(best.at.y + g.r * .5 + 1.6); sayWord(g.label, wAt, .9, 1);
    sfx.gate?.(g.rank); o.onGate?.(g.word, g.rank, g.p);
    const fwdDir = f.dir.clone();
    if (g.rank === 0 || !many) {
      // the tailwind: a burst of speed, a little lift and the wind's ribbon
      result.rings++; streak++; boost = 1.6; liftK = 0; sfx.whoosh?.(); sfx.ring?.(streak); ribbon(best.at, fwdDir, GATE_BRIGHT); o.onRing?.(result.rings);
    } else {
      // a crosswind out to the side isle behind the gate, and back to the way by the next fork
      streak = 0; shake = .6; liftK = -1; sfx.whoosh?.(); ribbon(best.at, fwdDir.clone().addScaledVector(f.across, Math.sign(g.side || 1) * .5).normalize(), GATE_DIM);
      const u1 = fan.slots[f.k + 1] ?? Math.min(.9, f.u + .22), dsgn = Math.sign(g.side) || 1, um = (f.u + u1) / 2;
      const det = fan.spec.detours[g.word];
      const isleAt = lanePoint(um, new T.Vector3()).addScaledVector(lright, dsgn * (DETOUR + 5.5)); isleAt.y -= 1.8;
      fan.detours.push({ u0: f.u, u1, d: dsgn * DETOUR, isle: sideIsle(det?.isle ?? fan.eng.show(g.word), isleAt) });
      if (det) o.onDetour?.(g.word, det);
    }
    if (g.word === fan.spec.end) o.host.toast(`“${sentence()}”`, 2400);
    fan.next++; nextFork(f.u);
  };
  // the steering stretch (FlightPractice): its rings, the next one, where along the lane it ends
  type PRing = { m: T.Mesh; halo: T.Mesh; mat: T.MeshBasicMaterial; u: number; side: number; p: T.Vector3; state: 'open' | 'hit' | 'miss'; burst: number };
  let practice: { spec: FlightPractice; rings: PRing[]; next: number; end: number; hit: number; over: boolean } | null = null;
  const clearPractice = () => { if (!practice) return; for (const r of practice.rings) { root.remove(r.m); r.mat.dispose(); (r.halo.material as T.Material).dispose(); } practice = null; };
  let streak = 0, reveal: T.Vector3 | null = null;   // rings flown in a row: each rings a note higher, so a clean line plays a little tune
  let craft: T.Object3D | null = null, active = false, heading = 0, speed = 9, boost = 0, spotCool = 0, shake = 0, t = 0, next = 0, aimT = 0;
  let bank: FlightBank | undefined, bankShown=false;
  let u = 0, laneL = 1, side = 0, sideV = 0;   // how far along the lane (0..1), its length, and where across it
  let result: FlightResult = { rings: 0, total: LANE.length, spotted: 0, fair: 0, spots: [] }, controlT = 0, onDone: ((r: FlightResult) => void) | null = null, landing = new T.Vector3(), landT = -1;
  const tmp2 = new T.Vector3(), tmp3 = new T.Vector3(), leadV = new T.Vector3(), pos = new T.Vector3(), fwd = new T.Vector3(), camPos = new T.Vector3(), camLook = new T.Vector3(), tmp = new T.Vector3(), seat = new T.Vector3();
  const lengthLeft = () => (1 - u) * laneL + 3;
  const tg = new T.Vector3(), right = new T.Vector3();

  const api = {
    get active() { return active; },
    /** in the first stretch, where the rider learns to steer (a flight given `practice`); its goals wait until it is over */
    get practising() { return !!practice && !practice.over; },
    /** for probes: rings so far, the next ring, spotted count */
    get state() {
      // (for probes: each drone ahead within 40 m, how far ahead and how far to the right of the craft's path)
      const f = tmp2.set(Math.cos(heading), 0, -Math.sin(heading)), r = tmp3.set(-f.z, 0, f.x);
      const near = (dronesOn ? drones : []).map(d => { const v = d.grp.position.clone().sub(pos), ax = d.axis.clone(); if (ax.lengthSq() === 0) ax.set(0, -1, 0);
        const spot = d.grp.position.clone().addScaledVector(ax, DRONE_UP / Math.max(.2, -ax.y));
        return { ahead: +v.dot(f).toFixed(1), right: +v.dot(r).toFixed(1), beamSide: +spot.sub(d.onLane).dot(d.across).toFixed(2) }; }).filter(d => d.ahead > -4 && d.ahead < 40);
      // (a fan flight: the open fork's gates, where the likeliest is, the sentence so far, forks flown with a choice)
      const fk = fan?.forks[fan.next], fav = fk?.open ? fk.gates.find(gm => gm.g.rank === 0) : undefined;
      const gates = fk?.open ? fk.gates.map(gm => ({ word: gm.g.word, label: gm.g.label, p: +gm.g.p.toFixed(3), rank: gm.g.rank, side: +gm.g.side.toFixed(2), r: +gm.g.r.toFixed(2), open: true, at: gm.at.toArray().map(v => +v.toFixed(2)), ahead: +((fk.u - u) * laneL).toFixed(1) })) : [];
      const fanState = fan ? { gates, said: fan.said.map(w => fan!.eng.show(w)), decisions: fan.picks.filter(p => p.gates > 1).length, odd: fan.picks.filter(p => p.gates > 1 && p.rank > 0).length, yours: fan.picks.filter(p => p.gates > 1 && p.yours).length, heat: fan.heat, forks: fan.slots.length, ended: fan.ended, bias: +bias(u).toFixed(2) } : result.picks ? { gates: [], decisions: result.picks.filter(p => p.gates > 1).length, odd: result.picks.filter(p => p.gates > 1 && p.rank > 0).length, yours: result.picks.filter(p => p.gates > 1 && p.yours).length } : {};   // (landed: from the result)
      return { ...result, surf: bank?.state, distance: u*laneL, next: fan ? fan.next : next, landing: landT >= 0, side: +side.toFixed(2), ringSide: practice && !practice.over && practice.rings[practice.next] ? practice.rings[practice.next].side : fan ? (fav?.g.side ?? 0) : rings[next]?.side ?? 0, practising: !!practice && !practice.over, drones: near, control: +controlT.toFixed(1), ...fanState };
    },
    start(boat: T.Object3D, land: T.Vector3, done: (r: FlightResult) => void, opts: { lane?: T.Vector3[]; drones?: boolean; arrive?: string; goal?: string; reveal?: T.Vector3; /** the sentence to lay along the rings, one word each */ words?: string[]; /** for each word, the other guesses and their chances (shown faint, then gone) */ others?: [string, number][][];
      /** fly the fan instead of rings: the flight's engine and sentence (kit/fan-gates.ts), at this warmth (1: as read) */ fan?: FanFlightSpec; heat?: number;
      /** a first fork that sets the warmth: one even gate per setting (the first: the one the wind keeps, hands off) */ heatGates?: { label: string; heat: number }[];
      /** a first stretch to learn to steer in, before the fan's forks and the drones */ practice?: FlightPractice;
      bank?: (parent:T.Group, lane:T.CatmullRomCurve3, length:number)=>FlightBank } = {}) {
      craft = boat; scene.add(boat); root.visible = true; active = true; onDone = done; landing.copy(land); landT = -1; next = 0;
      if ((opts.lane ?? LANE) !== LN) { for (const r of rings) root.remove(r.m); LN = opts.lane ?? LANE; rings = makeRings(LN, boat.position.clone(), land.clone().setY(land.y + 3)); }
      const LNs = LN!;
      dronesOn = opts.drones ?? true; reveal = opts.reveal ?? null; landName = opts.arrive ?? o.text.arrive; goalText = opts.goal ?? o.text.goal; drones.forEach(d => (d.grp.visible = dronesOn));
      clearFan(); clearWords(); clearPractice(); controlT = 0; liftK = -1; lean = 0;
      result = { rings: 0, total: LNs.length, spotted: 0, fair: 0, spots: [] }; rings.forEach(r => { r.state = 'open'; r.m.material = ringMat; r.burst = -1; r.m.scale.setScalar(1); r.m.visible = !opts.fan; }); streak = 0;
      pos.copy(boat.position); heading = Math.atan2(-(LNs[0].z - pos.z), LNs[0].x - pos.x); speed = 7; aimT = 0; u = 0; side = 0; sideV = 0; laneU = 0; leadV.set(Math.cos(heading), 0, -Math.sin(heading)); sfx.whoosh?.();
      lane = new T.CatmullRomCurve3([pos.clone(), ...LNs, land.clone().setY(land.y + 3)]); laneL = lane.getLength();
      bank?.dispose();
      bank = opts.bank?.(root, lane, laneL); bankShown=false;
      // each drone hangs over the lane, its light swinging across it like a lighthouse's (runs 42-43: "spotted by drones
      // and never saw one": the lights swept in circles off to the side and caught every way of flying once, hands off
      // or steered, so being spotted was luck and the star for not being spotted could not be earned)
      const hang = (d: typeof drones[number], at: number) => { d.u = at; d.onLane.copy(lane!.getPointAt(at)); d.fwd.copy(lane!.getTangentAt(at)).setY(0).normalize(); d.across.set(-d.fwd.z, 0, d.fwd.x);
        d.home.copy(d.onLane).setY(d.onLane.y + DRONE_UP); d.grp.position.copy(d.home); d.grp.lookAt(tmp.copy(d.home).addScaledVector(d.fwd, -10)); };
      for (const d of drones) { let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const q = lane.getPointAt(k / 400).distanceToSquared(d.at); if (q < bd) { bd = q; best = k / 400; } }
        hang(d, best); d.warned = false; d.armAt = Infinity; d.fair = false; d.caught = false; }
      nWords = opts.fan ? 0 : Math.min(opts.words?.length ?? 0, rings.length); placeRings(nWords);
      if (!opts.fan) layWords(opts.words ?? [], opts.others);
      // each ring's place along the lane (by distance flown)
      rings.forEach((r, i) => { let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const d = lane!.getPointAt(k / 400).distanceToSquared(LNs[i]); if (d < bd) { bd = d; best = k / 400; } } r.u = best; });
      if (opts.fan) {
        // the fan's forks, evenly along the lane: the first after a few seconds' flight, the last well before the landing
        const pr = opts.practice, pEnd = pr ? (pr.lead + (pr.sides.length - 1) * pr.gap + pr.after) / laneL : 0;
        const spec = opts.fan, n = Math.max(1, spec.forks + (opts.heatGates?.length ? 1 : 0)), uA = Math.max(Math.min(.3, 34 / laneL), pEnd), uB = Math.max(uA + .1, 1 - 34 / laneL);
        const slots = Array.from({ length: n }, (_, k) => n === 1 ? (uA + uB) / 2 : uA + (uB - uA) * k / (n - 1));
        fan = { spec, eng: fanEngine(spec), heat: opts.heat ?? 1, said: spec.prompt.map(w => w.toLowerCase()), slots, forks: [], next: 0, ended: false, steered: false, picks: [], detours: [], pace: T.MathUtils.clamp((n > 1 ? (uB - uA) / (n - 1) : uB - uA) * laneL / FORK_PACE, 8, 15) };
        // the words already said, written in the sky between the take-off and the first fork
        fan.said.forEach((w, i) => { const p = lanePoint(uA * (.25 + i * .1), new T.Vector3()); p.y += WORD_LIFT + 3.2; /* (high, as the sure words: low, it filled the lens just after take-off) */ sayWord(fan!.eng.show(w), p, .4 + i * .3, 1); });
        const hg = opts.heatGates;
        if (hg?.length) buildFork(0, hg.map((h, i) => ({ word: h.label.toLowerCase(), label: h.label, p: 1 / hg.length, rank: i })), hg); else nextFork(uA * .5);
        result.total = slots.length;
        // a drone hangs between two forks, never over one (a pick and a dodge at the same moment was a coin toss)
        const mids = slots.slice(1).map((x, i) => (x + slots[i]) / 2);
        if (mids.length) for (const d of drones) hang(d, mids.reduce((a, b) => Math.abs(b - d.u) < Math.abs(a - d.u) ? b : a));
      }
      if (opts.practice) {
        const pr = opts.practice, rs = pr.sides.map((sd, i) => {
          const uu = (pr.lead + i * pr.gap) / laneL, c = lane!.getPointAt(uu), tg0 = lane!.getTangentAt(uu), ac = new T.Vector3(-tg0.z, 0, tg0.x).normalize(), p = c.addScaledVector(ac, sd);
          if (bank) p.y += bank.elevation(uu*laneL, sd);
          const mat = new T.MeshBasicMaterial({ color: pr.color, transparent: true, opacity: .9, fog: false }), m = new T.Mesh(new T.TorusGeometry(pr.r, .22, 8, 40), mat);
          const halo = new T.Mesh(new T.TorusGeometry(pr.r, .6, 6, 40), Object.assign(haloMat.clone(), { opacity: .3 })); (halo.material as T.MeshBasicMaterial).color.set(pr.color); m.add(halo);
          m.position.copy(p); m.lookAt(p.clone().add(tg0.setY(0).normalize())); root.add(m);
          return { m, halo, mat, u: uu, side: sd, p: p.clone(), state: 'open' as const, burst: -1 };
        });
        practice = { spec: pr, rings: rs, next: 0, end: (pr.lead + (pr.sides.length - 1) * pr.gap + pr.after * .5) / laneL, hit: 0, over: false }; result.practice = { hit: 0, of: rs.length };
        g.setBeacon(rs[0].p.clone().setY(rs[0].p.y - 1.2), true); g.toast(inputMode.touch ? pr.prompt : pr.promptKeys, 6500);
      } else
      g.setBeacon(fan ? null : rings[0].p.clone().setY(rings[0].p.y - 1.2), true); if (!opts.practice) g.toast(fan && o.text.steerFan ? o.text.steerFan : inputMode.touch ? o.text.steerTouch : o.text.steerKeys, 3200);
      // the goal arrow in the air slides the craft across to the next ring, not the camera (run 23: "the
      // turn-to-goal button never actually points me at the goal")
      g.setPointOverride(() => { aimT = 1; sfx.whoosh?.(); });   // held until that ring is flown or passed
    },
    get shot() {
      if (!active) return null;
      // (rate: the lens follows the shot quicker than a cutscene's 4/s; at 4 it trailed the craft out of the frame on the bends)
      return { pos: camPos, look: camLook, roll: lean, rate: landT >= 0 ? 4 : 7 };
    },
    tick(dt: number) {
      t += dt; if (!active || !craft) return;
      drones.forEach(d => { d.eye.visible = Math.sin(t * 5 + d.ph) > -.6; d.grp.position.y = d.home.y + Math.sin(t * 1.3 + d.ph) * .25; d.pivot.rotation.set(0, 0, DRONE_SWING * Math.sin(t * DRONE_RATE + d.ph)); });
      rings.forEach((r, i) => {
        // a ring flown through blooms outward and fades (it only went grey before: nothing to see)
        if (r.burst >= 0) { r.burst += dt; const k = Math.min(1, r.burst / .55); r.m.scale.setScalar(1 + k * .8); r.bmat!.opacity = .9 * (1 - k);
          if (k >= 1) { r.burst = -1; r.m.scale.setScalar(1); r.m.material = doneMat; r.bmat!.dispose(); r.bmat = null; } }
        if (r.state === 'open') { r.m.rotation.z += dt * .8; r.halo.visible = i === next; r.halo.scale.setScalar(1 + Math.sin(t * 3) * .06); } else r.halo.visible = false; });
      // the road's words: each lands in turn with a note; a word flown through flares and lights its threads
      words.forEach((w, i) => {
        const age = t - w.born;
        if (age < 0) { w.m.visible = false; return; }
        w.m.visible = true; if (!w.rang) { w.rang = true; sfx.word?.(i); }
        const pop = Math.min(1, age / .35), lit = w.lit > 0 ? (w.lit = Math.max(0, w.lit - dt * .8)) : 0;
        w.m.scale.setScalar((pop < 1 ? T.MathUtils.smootherstep(pop, 0, 1) * 1.15 : 1) * (1 + lit * .45)); w.m.lookAt(camPos);
        // the words it could have said instead show as this word comes up ahead, and drift away once it is flown
        const want = i === next && rings[i]?.state === 'open' && age > .6 ? 1 : 0;
        w.altK += ((want ? 1 : 0) - w.altK) * Math.min(1, dt * (want ? 2.5 : 1.6));
        const gone = rings[i]?.state !== 'open';
        for (const a of w.alts) { const k = w.altK; a.m.visible = k > .01; a.m.scale.setScalar(Math.max(.001, k)); a.m.position.copy(w.at).add(a.off).addScaledVector(a.off, gone ? (1 - k) * 1.2 : 0); a.m.lookAt(camPos); }
        const base = fan || rings[i]?.state === 'hit' ? .36 : .14;
        for (const th of w.threads) th.mat.opacity = Math.min(1, pop) * (base + lit * .6);
      });
      // the fan's gates: they open as their fork comes up, spin with their wind (the likely ones steadily, the odd ones
      // fitfully), and once a word is flown its gate blooms and the others fold away
      if (fan) {
        for (const f of fan.forks) for (const gm of f.gates) {
          if (gm.fade <= 0) continue;
          const pop = T.MathUtils.smootherstep(Math.min(1, (t - f.born) / .5), 0, 1), glow = gm.g.glow;
          if (gm.fade < 1) gm.fade = Math.max(0, gm.fade - dt * 1.6);
          let sc = pop * gm.fade;
          if (gm.burst >= 0) { gm.burst += dt; const k = Math.min(1, gm.burst / .6); sc = 1 + k * .7; gm.mat.opacity = .9 * (1 - k); gm.hmat.opacity = .4 * (1 - k); if (k >= 1) gm.fade = 0; }
          gm.m.scale.setScalar(Math.max(.001, sc)); gm.m.rotation.z += dt * (.4 + 1.6 * glow) * (glow < .3 ? 1 + Math.sin(t * 7 + gm.g.rank) * .8 : 1);
          gm.halo.visible = f.open; gm.halo.scale.setScalar(1 + Math.sin(t * 3 + gm.g.rank) * .05 * (1 + glow));
          // (a label folds away over the last few metres: read by then, and by the lens it filled a phone's view)
          const near = f.open ? T.MathUtils.smoothstep((f.u - u) * laneL, 3, 11) : 0;   // (and stays folded once its fork is flown: the passed-by labels grew back by the lens)
          gm.label.scale.setScalar(Math.max(.001, pop * near * (gm.burst >= 0 ? 0 : gm.fade))); gm.label.lookAt(camPos);
          if (gm.fade <= 0) { gm.m.visible = gm.label.visible = false; }
        }
        for (const d of fan.detours) (d.isle.userData.sign as T.Mesh).lookAt(camPos);
      }
      for (let i = ribbons.length - 1; i >= 0; i--) { const r = ribbons[i]; r.age += dt; r.mat.opacity = .9 * Math.max(0, 1 - r.age / 1.1); if (r.age > 1.1) { root.remove(r.m); r.m.geometry.dispose(); r.mat.dispose(); ribbons.splice(i, 1); } }
      // the motes drift along the lane from where the craft is to the end
      if (lane) { let bu = laneU, bd = 1e9; for (let k = -10; k <= 10; k++) { const u = T.MathUtils.clamp(laneU + k * .005, 0, 1), d = lane.getPoint(u).distanceToSquared(pos); if (d < bd) { bd = d; bu = u; } } laneU = bu;
        const from = Math.min(1, laneU + .035), span = 1 - from;   // from a little ahead of the craft (motes by the lens would be blots)
        for (let i = 0; i < MOTES; i++) { const sd = moteSeed[i], u = from + ((sd[0] + t * .025) % 1) * span, q = lane.getPoint(Math.min(1, u)); motePos[i * 3] = q.x + sd[1]; motePos[i * 3 + 1] = q.y - 1 + sd[2]; motePos[i * 3 + 2] = q.z + sd[1] * sd[2]; }
        moteGeo.attributes.position.needsUpdate = true; }
      if (landT >= 0) {
        // glide down onto the landing pad
        streaks.forEach(s => (s.m.visible = false));   // (left where the flight ended, they'd hang by the lens as it swings round)
        landT = Math.min(1, landT + dt / 3.4); pos.lerp(tmp.copy(landing).setY(landing.y + .9), Math.min(1, dt * 1.8));
        craft.position.copy(pos); craft.rotation.set(0, heading, 0);
        seat.copy(pos).setY(pos.y + .1); o.ride(seat, Math.atan2(-Math.cos(heading), Math.sin(heading)));
        // the arrival: the chase camera rises and draws back to show the whole place, the way on
        // beyond it, before the rider steps off (a place should arrive like a place, not a cut)
        // (toward what the place is about, when the game says; else on the way the craft was going)
        const a = reveal ? tmp2.copy(reveal).sub(landing).setY(0).normalize() : tmp2.set(Math.cos(heading), 0, -Math.sin(heading)), k = T.MathUtils.smootherstep(landT, .08, .75);
        const far = reveal ? Math.min(14, Math.hypot(reveal.x - landing.x, reveal.z - landing.z)) : 10;
        camLook.copy(pos).lerp(tmp.copy(landing).addScaledVector(a, far * .7).setY(landing.y + 2.4), k);
        camPos.copy(pos).add(tmp.set(-Math.cos(heading) * 6, 3, Math.sin(heading) * 6)).lerp(tmp.copy(landing).addScaledVector(a, -8).add(tmp3.set(-a.z * 3.5, 6.5, a.x * 3.5)), k);
        if (landT >= 1) { bank?.dispose(); bank=undefined; active = false; root.visible = false; if (fan) { result.said = fan.said.map(w => fan!.eng.show(w)); result.picks = fan.picks; } clearWords(); clearFan(); clearPractice(); o.ride(null, 0); g.setBeacon(null); g.setPointOverride(null); onDone?.(result); }
        return;
      }
      const inp = o.input();
      // across the lane: the stick slides the craft (eased, so a tap is a nudge and a hold a sweep);
      // hands off it drifts back to the middle; the goal arrow slides it to the next ring
      const ring = !fan && next < rings.length ? rings[next] : null;
      if (inp.x) aimT = 0;   // the stick takes over from the arrow
      controlT += dt;
      // a fan flight: the open fork, its likeliest gate, and the gate the craft is lined up with (if any)
      const fork = fan?.forks[fan.next]?.open ? fan.forks[fan.next] : null, forkAhead = fork ? (fork.u - u) * laneL : 1e9;
      const fav = fork?.gates.find(gm => gm.g.rank === 0) ?? null, inGate = fork?.gates.find(gm => Math.abs(gm.g.side - side) < gm.g.r) ?? null;
      if (fan && inp.x) fan.steered = true;
      // (on the word road the drift back is firmer: a slide off the lane loses one word at most, not the road)
      const onRoad = !!ring && next < nWords;
      // (hands off on a fan flight: the tailwind's line, through the likeliest gate, unless the player has steered the craft
      // into another since the last fork: then it holds that line; drifting across one on the way to the likeliest is not a pick)
      // (the steering stretch: the stick slides it, the arrow aims it at the next ring, hands off it drifts to the middle, past the ring)
      const pring = practice && !practice.over ? practice.rings[practice.next] ?? null : null;
      const wantV = pring ? (aimT > 0 ? T.MathUtils.clamp((pring.side - side) * 3, -8, 8) : inp.x ? inp.x * 7.5 : -side * .6) : fan ? (aimT > 0 && fav ? T.MathUtils.clamp((fav.g.side - side) * 3, -8, 8) : inp.x ? inp.x * 7.5 : fork && forkAhead < 46 ? (((fan.steered ? inGate : null) ?? fav)!.g.side - side) * 1.3 : -side * .6)
        : aimT > 0 && ring ? T.MathUtils.clamp((ring.side - side) * 3, -8, 8) : inp.x ? inp.x * 7 : -side * (onRoad ? 1.3 : .35);
      sideV += (wantV - sideV) * Math.min(1, dt * 5);
      side = T.MathUtils.clamp(side + sideV * dt, -9, 9); if (Math.abs(side) >= 9) sideV = 0;
      boost = Math.max(0, boost - dt); spotCool = Math.max(0, spotCool - dt); shake = Math.max(0, shake - dt);
      // on the word road the wind keeps the words' pace (no burst: each word gets its second), forward/back still nudge it
      const pace = onRoad ? T.MathUtils.clamp((ring!.u - (next ? rings[next - 1].u : 0)) * laneL / WORD_PACE, 7, 16) : 0;
      const crossing = fan ? fan.detours.some(d => u > d.u0 && u < d.u1) : false;
      speed += ((pring || (practice && !practice.over) ? practice!.spec.speed + inp.y * 3 : fan ? (fan.ended ? 10 : fan.pace) + inp.y * 3 + (boost > 0 ? 4 : 0) - (crossing ? 1.5 : 0) - (spotCool > 1 ? 2 : 0) : onRoad ? pace + inp.y * 3.5 : boost > 0 ? 14 : spotCool > 1 ? 6 : 9.5 + inp.y * 3.5) - speed) * Math.min(1, dt * 2);
      // a ring just ahead and nearly lined up draws the craft in the last little way (a generous catch,
      // as a wind ring should be; a miss by a craft's width is a catch, a miss by a lane's half is not)
      if (ring) { const ahead = (ring.u - u) * laneL; if (ahead > 0 && ahead < 8 && Math.abs(ring.side - side) < 2.4) side += (ring.side - side) * Math.min(1, dt * 3); }
      if (pring) { const ahead = (pring.u - u) * laneL; if (ahead > 0 && ahead < 8 && Math.abs(pring.side - side) < practice!.spec.r * .6) side += (pring.side - side) * Math.min(1, dt * 3); }
      if (fork && forkAhead > 0 && forkAhead < 8) { const c = fork.gates.find(gm => (fan!.steered || gm.g.rank === 0) && Math.abs(gm.g.side - side) < gm.g.r + .5); if (c) side += (c.g.side - side) * Math.min(1, dt * 3); }
      u = Math.min(1, u + speed * dt / laneL);
      lane!.getPointAt(u, pos); lane!.getTangentAt(u, tg); right.set(-tg.z, 0, tg.x).normalize(); pos.addScaledVector(right, side + bias(u));
      const ride = bank?.ride(dt, u*laneL, side+bias(u), sideV, speed, pos, right);
      if (ride && ride.kick>0) speed+=dt*ride.kick*6;
      if (bank && !bankShown && u*laneL>=40) {
        bankShown=true;
        g.toast('Surf up the right wall. Cut left to jump!', 3200);
      }
      // a little lift through a likely gate's tailwind
      if (liftK >= 0) { liftK += dt; pos.y += Math.sin(Math.PI * Math.min(1, liftK / .9)) * 1.1; if (liftK >= .9) liftK = -1; }
      fwd.set(tg.x, 0, tg.z).normalize().multiplyScalar(speed).addScaledVector(right, sideV).normalize();
      heading = Math.atan2(-fwd.z, fwd.x);
      craft.position.copy(pos); if (shake > 0) craft.position.x += Math.sin(t * 60) * .08 * shake;
      craft.rotation.set(0, heading, 0); craft.rotateX(T.MathUtils.clamp(sideV * .065 + (ride?.roll ?? 0), -.86, .5)); craft.rotateZ(T.MathUtils.clamp(tg.y * .8, -.3, .3));
      seat.copy(pos).setY(pos.y + .1); o.ride(seat, Math.atan2(-fwd.x, -fwd.z), -(ride?.roll ?? 0)*.62);
      // rings: flown through as the craft passes it, or passed by
      if (fork && forkAhead <= 0) passFork(fork);
      // the steering stretch: a ring flown through bursts and rings; one passed by greys; then the forks (and the drones) come
      if (practice) {
        for (const r of practice.rings) if (r.burst >= 0) { r.burst += dt; const k = Math.min(1, r.burst / .55); r.m.scale.setScalar(1 + k * .8); r.mat.opacity = .9 * (1 - k); if (k >= 1) { r.burst = -1; r.m.visible = false; } }
          else if (r.state === 'open') r.m.rotation.z += dt * .8;
        if (pring) {
          const along = (u - pring.u) * laneL;
          if (along > -1.5 && pos.distanceTo(pring.p) < practice.spec.r + .45) { pring.state = 'hit'; pring.burst = 0; practice.hit++; result.practice = { hit: practice.hit, of: practice.rings.length }; streak++; boost = 1.2; sfx.ring?.(streak); g.toast(practice.spec.hit(practice.hit, practice.rings.length), 1100); practice.next++; aimT = 0; }
          else if (along > 1.5) { pring.state = 'miss'; pring.mat.color.set('#b9b0c8'); pring.mat.opacity = .3; (pring.halo.material as T.MeshBasicMaterial).opacity = .05; streak = 0; if (!bank) g.toast(practice.spec.miss, 1100); practice.next++; aimT = 0; }
          const nx = practice.rings[practice.next]; if (nx) g.setBeacon(nx.p.clone().setY(nx.p.y - 1.2), true);
        }
        if (!practice.over && u >= practice.end) { practice.over = true; streak = 0; if (fan) fan.steered = false; if (fan && o.text.steerFan) g.toast(o.text.steerFan, 3200); }
      }
      if (fan && !(practice && !practice.over)) { const f2 = fan.forks[fan.next]; g.setBeacon(f2?.open ? (f2.gates.find(gm => gm.g.rank === 0)?.at ?? landing) : landing, true); }
      if (ring) {
        const along = (u - ring.u) * laneL;
        if (along > -1.5 && pos.distanceTo(ring.p) < 3.1) { if (words[next]) words[next].lit = 1; ring.state = 'hit'; ring.bmat = ringMat.clone(); ring.m.material = ring.bmat; ring.burst = 0; result.rings++; streak++; boost = 1.6; sfx.ring?.(streak);
          if (streak === rings.length) setTimeout(() => sfx.allRings?.(), 350);
          g.toast(o.text.ring(result.rings, streak), 900); o.onRing?.(result.rings); next++; aimT = 0; }
        else if (along > 1.5) { ring.state = 'miss'; streak = 0; ring.m.material = missMat; next++; o.onMiss?.(next - result.rings); aimT = 0; }
        if (next < rings.length) g.setBeacon(rings[next].p.clone().setY(rings[next].p.y - 1.2), true); else g.setBeacon(landing, true);
      } else if (!fork && (1 - u) * laneL < 10) { landT = 0; sfx.arrive?.(); g.toast(landName, 1400); o.onLand?.(); }
      // drones: flying through a searchlight gets you spotted (a jolt, not a fail). One comes into view with a warning
      // and its eye turns red while it is close, so the light is something to watch and slide out of
      for (const d of dronesOn ? drones : []) {
        // (how far ahead along the lane: a straight-line measure warned of every drone at once where the lane curls)
        const ahead = (d.u - u) * laneL, close = ahead > -3 && ahead < DRONE_WARN;
        d.eyeMat.color.set(close && t >= d.armAt && !d.caught ? '#ff5a6e' : '#e2c6ff');
        if (close && !d.warned) { d.warned = true; d.armAt = t + DRONE_FAIR; d.seenAt = t; if (o.text.droneAhead && ahead > 8) g.toast(o.text.droneAhead, 1500); }
        if (t >= d.armAt && ahead > -3 && !d.fair) { d.fair = true; result.fair++; }
      }
      for (const d of dronesOn ? drones : []) {
        d.axis.set(0, -1, 0).applyQuaternion(d.pivot.getWorldQuaternion(new T.Quaternion()));
        tmp.copy(pos).sub(d.grp.position); const dist = tmp.length();
        if (spotCool <= 0 && t >= d.armAt && !d.caught && dist < 12.5 && tmp.normalize().dot(d.axis) > Math.cos(.36)) { spotCool = 2; shake = .8; result.spotted++; d.caught = true;   /* (it has seen you and reports: one drone, one spot at most) */ result.spots.push({ control: +controlT.toFixed(1), seen: +(t - d.seenAt).toFixed(1) }); sfx.spotted?.(); g.toast(o.text.spotted, 1100); o.onSpotted?.(result.spotted); }
      }
      // (a fan flight: the sentence so far, as it is said)
      g.setGoal(fan ? `“${sentence()}” · ${Math.round(lengthLeft())} m` : `${goalText} · ${Math.round(lengthLeft())} m`);
      // chase camera behind the craft, along the lane (so a slide across reads as a slide), a little
      // wider when fast; looking down the lane ahead, so the next ring and the bend are in view
      // (a narrow, portrait view sits further back, so the rider and the gates to either side both fit)
      const vw = o.view?.(), halfH = vw ? Math.atan(Math.tan(vw.fov * Math.PI / 360) * vw.aspect) : .7;
      const back = (6.2 + (speed - 9) * .12) * T.MathUtils.clamp(.62 / halfH, 1, 1.5);
      leadV.lerp(tmp.set(tg.x, 0, tg.z).normalize(), Math.min(1, dt * 2.5));
      const vl = Math.hypot(leadV.x, leadV.z) || 1, vx = leadV.x / vl, vz = leadV.z / vl;
      camPos.copy(pos).add(tmp.set(-vx * back, 0, -vz * back)).addScaledVector(right, -side * .25).setY(pos.y + 2.3);
      lane!.getPointAt(Math.min(1, u + 10 / laneL), camLook).addScaledVector(right, side * .6 + bias(Math.min(1, u + 10 / laneL)) + sideV * .18); camLook.y = Math.min(camLook.y, pos.y + 1) + .2;
      if (ride) camLook.y+=ride.rise*.72+ride.kick*.34;
      // the rider stays well inside the frame: where the lane bends hard (the hops' wide S, just after take-off) the look ten
      // metres down the lane swung the craft to the frame's edge, on a 16:9 screen off it (RTX at 1280x720). The look turns
      // back toward the craft until it is within FRAME_A of the view's middle (about half a portrait phone's half-width)
      { const lx = camLook.x - camPos.x, lz = camLook.z - camPos.z, aL = Math.atan2(lx, lz), aC = Math.atan2(pos.x - camPos.x, pos.z - camPos.z);
        let d = aC - aL; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
        const lim = Math.min(FRAME_A, halfH * .5);   // (at most half the half-width)
        if (Math.abs(d) > lim) { const a = aL + d - Math.sign(d) * lim, rh = Math.hypot(lx, lz); camLook.x = camPos.x + Math.sin(a) * rh; camLook.z = camPos.z + Math.cos(a) * rh; } }
      // the view leans into a slide, as a rider would (the shot's roll; main.ts turns the lens by it)
      lean += (T.MathUtils.clamp(-sideV * .022, -.16, .16) - lean) * Math.min(1, dt * 3);
      streaks.forEach(s => { s.m.visible = true; s.off.z -= speed * dt * .6; if (s.off.z < -2) s.off.z += 16; s.m.position.copy(pos).addScaledVector(fwd, s.off.z).add(tmp.set(-fwd.z * s.off.x, s.off.y, fwd.x * s.off.x)); s.m.lookAt(s.m.position.clone().add(fwd)); }); streakMat.uniforms.uOpacity.value = boost > 0 ? 1.1 : .4;
    },
  };
  (window as unknown as { __vlFlight?: typeof api }).__vlFlight = api;   // test hook (flightprobe, flowcheck)
  return api;
}
