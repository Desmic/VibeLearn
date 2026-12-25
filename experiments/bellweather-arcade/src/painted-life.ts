import * as T from 'three';
import { footShade } from './kit/foot-shade';   // (task CT1)
import type { Overlay } from './kit/overlay';
import { mulberry32 } from './vendor/rng';
import { buildMira } from './companions';
import { buildTownsperson, type Townsperson } from './townsfolk-rig';
import type { BodyKit } from './kit/body-kit';
import { MIRA_LOOK } from './worlds/first-words-looks';
import { TOWN_LINES, TOWN_AFTER, TOWN_VOICES } from './worlds/bellweather-lines';
import { TOWN_FOLK } from './worlds/bellweather-folk';
import { buildRealPerson, realPeopleOn, type RealPerson } from './people/real-people';
import { MIRA_ACT, MIRA_SHIELD, PEOPLE_MESHY } from './people/people-acting';
import { buildFolkPerson, FOLK_CAST } from './people/town-people';   // (task PM2: the folk are the town's five, real people; PM3: a stroller's own walk)
import { useClipFiles } from './people/clip-library';
import { COURT_SIT, MORNING_LIFE, REPERTOIRES, CHAT_PHASES, CHAT_BEAT, PASSING_LOOK, RAIL_LOOK, PASS_WAVE } from './worlds/first-words-court-acting';   // (task AN4) the morning lived
import { ARRIVING, fearCast, fearEveryone } from './people/arrival';   // (task AN5) the Warden comes: each frightened in their own way

// Signs of life for `render=painted`: a few townsfolk in long coats and woven
// hats (original designs, echoing the reference's inhabitants), Mira waiting at
// the courtyard's outlook, and birds wheeling around the landmark island.
// Everything idles gently; nothing here changes learning, routes or saves.

type Solid = (x: number, z: number, r: number) => void;
/** (task WC1) the Warden's question over the square: `at` the asker; the first person stills `after` s in, each next `gap` s
 *  later, nearest first; `eased` once he has lifted their voices */
export interface HushCue { at: T.Vector3; after: number; gap: number; eased: boolean }

function birds(root: T.Object3D, center: T.Vector3, n: number) {
  const geo = new T.BufferGeometry();
  // a simple gull silhouette: two swept wing triangles
  geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -1, .25, .35, -.2, 0, -.1, 0, 0, 0, .2, 0, -.1, 1, .25, .35], 3));
  geo.computeVertexNormals();
  const mat = new T.MeshBasicMaterial({ color: '#fbf6ef', side: T.DoubleSide, fog: false });
  const flock: { m: T.Mesh, rad: number, h: number, sp: number, ph: number }[] = [];
  const r = mulberry32(31);
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(geo, mat); m.scale.setScalar(3 + r() * 2); root.add(m);
    flock.push({ m, rad: 30 + r() * 25, h: 40 + r() * 22, sp: .12 + r() * .06, ph: r() * Math.PI * 2 });
  }
  return (t: number) => {
    for (const b of flock) {
      const a = b.ph + t * b.sp;
      b.m.position.set(center.x + Math.cos(a) * b.rad, center.y + b.h + Math.sin(t * .7 + b.ph) * 2, center.z + Math.sin(a) * b.rad * .6);
      b.m.rotation.set(0, -a, 0);
      b.m.scale.y = .6 + Math.abs(Math.sin(t * 5 + b.ph)) * .9;
    }
  };
}

interface LifeOptions { clips: T.AnimationClip[]; kit?: BodyKit | null; camera: T.Camera; host: HTMLElement; onGreet?: (from: T.Vector3) => void;
  /** say a line aloud (voiced lines): returns how long it lasts, 0 if unvoiced */
  speak?: (voice: string, text: string, at: T.Vector3) => number;
  /** the shared world overlay, when there is one: the bubble then takes its turn with every other
   *  pinned bubble and prompt (they step aside for each other) instead of placing itself */
  overlay?: () => Overlay | null; }
interface Greeter { who: Townsperson | null; pos: () => T.Vector3; lines: string[]; voice: string; cool: number; timer: number; spoken: number; wave: boolean; turn?: (target: T.Vector3, dt: number) => void; }

// What the townsfolk say, and in whose voice, is data (worlds/bellweather-lines.ts).
const LINES = TOWN_LINES, AFTER = TOWN_AFTER;
// ...and they keep glancing at the sky where the ship went (over the town, toward the Blossom Isle).
const GONE = new T.Vector3(.6, 1.3, 10.5);   // (task CT1) where she walked out, at a person's height (worlds/first-words-town.ts TOWN_LOOKS.gone)

/** (task GI1) something has just opened: for a few seconds nobody passing by starts a line, and those near turn their eyes to it */
const opened = { until: 0, at: new T.Vector3() };
export const holdTongues = (secs: number, at: T.Vector3) => { opened.until = performance.now() + secs * 1000; opened.at.copy(at); };
/** (task SB3, D1222-32: people walked in front of a word just after it fell) while a fallen word is being read, whoever would step between the eye and its
 *  letters stops short and looks at them too; asked for anew every frame it holds */
const sight = { until: 0, eye: new T.Vector3(), a: new T.Vector3(), b: new T.Vector3() };
export const keepSight = (eye: T.Vector3, a: T.Vector3, b: T.Vector3) => { sight.until = performance.now() + 300; sight.eye.copy(eye); sight.a.copy(a); sight.b.copy(b); };
const watching = (p: { root: T.Object3D }) => performance.now() < opened.until && Math.hypot(p.root.position.x - opened.at.x, p.root.position.z - opened.at.z) < 14 ? opened.at : null;

export function buildPaintedLife(scene: T.Scene, solid: Solid, withBirds = true, opts: LifeOptions) {
  void useClipFiles('cmuCrowd', 'cmuTalk', 'cmuStory', 'cmuOther', 'meshyLife', 'talk', 'feel', 'sit');   // (task AN3) the recorded performers' standing, talking and leaning; (AN4) everyday life, the pair's listening
  const root = new T.Group(); root.name = 'painted-life'; scene.add(root);
  const greeters: Greeter[] = [];
  const folk: Townsperson[] = [];
  const idles = new Map<Townsperson, () => void>();   // (task AN3) each one's standing clip put back after the Warden's moment
  const lifeOn = new URLSearchParams(location.search).get('cmu') !== '0';   // cmu=0: without the recorded idles (A/B)
  const byKey = new Map<string, Townsperson>(), seated = new Set<Townsperson>();
  const place = (seed: number, x: number, z: number, faceY: number, base: 'Idle' | 'Talk', key: string, greets = true, repName?: string) => {
    const lines = LINES[key];
    // (task AN4) where they stand in the remade court, when not bellweather-folk.ts's spot
    const c = FOLK_CAST[key], rn = repName ?? c?.rep; if (c?.at) { [x, z] = c.at; faceY = c.face ?? faceY; }
    const p = buildFolkPerson(key, seed, opts.clips) ?? buildTownsperson(seed, opts.clips, opts.kit); p.root.position.set(x, .13, z); p.root.rotation.y = faceY; p.setBase(base);
    root.add(p.root); solid(x, z, .36); folk.push(p); byKey.set(key, p);
    // (task AN3) their own recorded standing (FOLK_CAST idle: a wait, arms folded, their half of a conversation, a lean);
    // (task AN4) a repertoire where they have one
    if (lifeOn && rn && REPERTOIRES[rn] && (p as RealPerson).idle) { const r = REPERTOIRES[rn]; (p as RealPerson).idle(r); idles.set(p, () => (p as RealPerson).idle(r)); if (rn === 'floor') seated.add(p); }
    else if (lifeOn && c?.idle) {
      const o = { speed: c.idlePace ?? 1, from: c.idleFrom ?? 0 }; (p as RealPerson).idle?.(c.idle, o); idles.set(p, () => (p as RealPerson).idle?.(c.idle!, o)); }
    if (!greets) return;
    const home = faceY;
    greeters.push({ who: p, pos: () => p.root.position, lines, voice: TOWN_VOICES[key] ?? 'folk0', cool: 0, timer: -1, spoken: 0, wave: true,
      turn: (target, dt) => { const want = Math.atan2(-(target.x - p.root.position.x), -(target.z - p.root.position.z)); rotateToward(p.root, want, dt * 2.5, home, 1.3); } });
  };
  // where they stand is data (worlds/bellweather-folk.ts: kept off the walks the player takes)
  for (const f of TOWN_FOLK.stand) place(f.seed, f.at[0], f.at[1], f.face, f.base, f.key);
  // (task AN4) the morning's new people: not greeters (they have no lines); they look at what passes
  for (const f of MORNING_LIFE) place(f.seed, f.at[0], f.at[1], f.face, 'Idle', f.key, false, f.rep);
  // (third pass) one seated on a seat (the stone round the tree): raised onto it by how far down their hips are in the clip
  // playing, as the court's sitters are (court-scene.ts): the hips' rest height, their standing height, the seat's top
  const benched: { p: Townsperson; top: number; hipsY: number; stand: number; home: [number, number] }[] = [];
  for (const f of MORNING_LIFE) { const p = byKey.get(f.key), h = p?.bones.Hips; if (!p || f.seat == null || !h) continue;
    p.root.updateMatrixWorld(true); seated.add(p);
    benched.push({ p, top: f.seat, hipsY: h.position.y || 1, stand: (h.getWorldPosition(new T.Vector3()).y - p.root.position.y) || .8, home: [p.root.position.x, p.root.position.z] }); }
  const SIT_HIPS = COURT_SIT.seatedHips as Record<string, number>;
  // (task AN5) on the seat and sitting now (not up off it in the repertoire's stand)
  const benchedHas = (p: Townsperson) => benched.some(b => b.p === p && (b.p.bones.Hips?.position.y ?? b.hipsY) < b.hipsY * .8);
  const seatTick = () => { for (const b of benched) {
    const h = b.p.bones.Hips!, sr = SIT_HIPS[b.p.acting?.name ?? ''] ?? SIT_HIPS[COURT_SIT.idle];
    const k = T.MathUtils.clamp((1 - h.position.y / b.hipsY) / (1 - sr), 0, 1);
    // (never more than 2 cm under the paving: a tall body on a low seat sits a little higher on it instead)
    b.p.root.position.y = .13 + k * Math.max(-.02, b.top + COURT_SIT.clear - .13 - b.stand * sr);
    // (task AN5) settled on the seat (not getting up or down): back onto their place on it, slowly (what the up and down
    // carried them by does not quite cancel)
    const nm = b.p.acting?.name ?? ''; if (k > .9 && nm in SIT_HIPS && nm !== 'SitToStandM' && nm !== 'StandToSitM' && !b.p.root.userData.fear) { const r = b.p.root.position; r.x += (b.home[0] - r.x) * .02; r.z += (b.home[1] - r.z) * .02; } } };
  // (task AN4) the pair by the outlook: the recorded conversation, then one tells while the other listens, then they swap
  const chatA = byKey.get('chatA') as RealPerson | undefined, chatB = byKey.get('chatB') as RealPerson | undefined;
  const chat = { i: -1, t: 0, secs: 0, beat: false, on: !!(lifeOn && chatA?.idle && chatB?.idle) };
  const STILL = [{ clip: '', hold: [1e9, 1e9] as [number, number], blend: [.7, .9] as [number, number] }];
  const chatNext = () => {
    // (second pass) a beat with both still between one turn and the next
    if (!chat.beat && chat.i >= 0) { chat.beat = true; chat.t = 0; chat.secs = CHAT_BEAT[0] + Math.random() * (CHAT_BEAT[1] - CHAT_BEAT[0]); chatA!.idle(STILL); chatB!.idle(STILL); return; }
    chat.beat = false;
    let i = Math.floor(Math.random() * CHAT_PHASES.length); if (i === chat.i) i = (i + 1) % CHAT_PHASES.length; const P = CHAT_PHASES[i];
    chat.i = i; chat.t = 0; chat.secs = P.secs[0] + Math.random() * (P.secs[1] - P.secs[0]); chatA!.idle(P.a); chatB!.idle(P.b); };
  // the one listening turns to the one telling (the teller part of the way); back toward their own facing in the recorded talk
  const chatHome = chatA && chatB ? [chatA.root.rotation.y, chatB.root.rotation.y] : [0, 0];
  const turnPair = (dt: number) => {
    if (!chatA || !chatB || chat.i < 0 || chatA.root.userData.town || chatB.root.userData.town /* (task CT1) */) return; const L = CHAT_PHASES[chat.i].listen;
    const to = (p: RealPerson, q: RealPerson) => Math.atan2(-(q.root.position.x - p.root.position.x), -(q.root.position.z - p.root.position.z));
    const mix = (h: number, w: number, k: number) => h + Math.atan2(Math.sin(w - h), Math.cos(w - h)) * k;
    rotateToward(chatA.root, L ? mix(chatHome[0], to(chatA, chatB), L === 'a' ? .85 : .4) : chatHome[0], dt * .9);
    rotateToward(chatB.root, L ? mix(chatHome[1], to(chatB, chatA), L === 'b' ? .85 : .4) : chatHome[1], dt * .9); };
  if (chat.on) { chatNext(); idles.set(chatA!, chatNext); idles.set(chatB!, () => {}); }
  // (task AN4) where each one's eyes rest when nothing passes (another person, or a point), on and off; and who looks at what passes
  const restLook = new Map<Townsperson, () => T.Vector3 | null>();
  const headOf = (q: Townsperson, v: T.Vector3) => q.head.getWorldPosition(v);
  for (const f of MORNING_LIFE) { const p = byKey.get(f.key); if (!p || !f.look) continue; const v = new T.Vector3(), L = f.look;
    restLook.set(p, () => typeof L === 'string' ? (byKey.get(L) ? headOf(byKey.get(L)!, v) : null) : v.set(L[0], L[1], L[2])); }
  { const r = byKey.get('reader'); if (r && FOLK_CAST.reader?.rep === 'rail') { const v = new T.Vector3(...RAIL_LOOK); restLook.set(r, () => v); } }
  if (chatA && chatB) { const va = new T.Vector3(), vb = new T.Vector3(); restLook.set(chatA, () => headOf(chatB, va)); restLook.set(chatB, () => headOf(chatA, vb)); }
  type Att = { on: number; rest: number; base: number; target: (() => T.Vector3) | null };
  const waveRest = new Map<Townsperson, number>(); let waves = 0;   // (task AN5) the passing waves
  // (probes, task AN5 r2) one by key; every stroller's next wave due at once (the next who passes someone waves)
  (window as unknown as { __vlLife?: unknown }).__vlLife = { person: (k: string) => byKey.get(k) ?? null, wave: () => { for (const k of waveRest.keys()) waveRest.set(k, 0); waveRest.clear(); for (const s of strollers) waveRest.set(s.p, 0); } };
  const att = new Map<Townsperson, Att>(), rr = (r: [number, number]) => r[0] + Math.random() * (r[1] - r[0]);
  /** (task SB3, D1222-32) would someone at (x, z) stand between the eye and the letters, or on them? */
  const inSight = (x: number, z: number) => { if (performance.now() > sight.until) return false; const E = sight.eye, mx = (sight.a.x + sight.b.x) / 2 - E.x, mz = (sight.a.z + sight.b.z) / 2 - E.z, L = Math.hypot(mx, mz) || 1, ux = mx / L, uz = mz / L;
    const t = (x - E.x) * ux + (z - E.z) * uz, off = Math.abs((x - E.x) * uz - (z - E.z) * ux), half = Math.abs((sight.b.x - sight.a.x) * uz - (sight.b.z - sight.a.z) * ux) / 2; return t > 0 && t < L + .8 && off < half * Math.min(1, t / L) + .65; };
  // Strollers keep to open ground away from the route; they pause to greet.
  const strollers: { p: Townsperson, a: T.Vector3, b: T.Vector3, speed: number, u: number, g: Greeter, walk?: { clip: string; pace: number; on: boolean }; reads?: boolean /* (task SB3) */ }[] = [];
  const stroll = (seed: number, a: [number, number], b: [number, number], speed: number, u: number, key: string) => {
    const lines = LINES[key];
    const p = buildFolkPerson(key, seed, opts.clips, { shadow: false }) ?? buildTownsperson(seed, opts.clips, opts.kit); p.setBase('Stroll'); root.add(p.root); folk.push(p);
    // the shadow map is baked once, so a walker's shadow would stay behind; walkers get a soft contact shade instead
    p.root.traverse(o => { o.castShadow = false; }); p.root.add(contactShade());
    const g: Greeter = { who: p, pos: () => p.root.position, lines, voice: TOWN_VOICES[key] ?? 'folk0', cool: 0, timer: -1, spoken: 0, wave: true };
    if (lines?.length) greeters.push(g);   // (task ST1) one with nothing to say (the child on the water) only walks
    // (task PM3) one walks their own way (FOLK_CAST walk: the thoughtful walk, a hand to the chin), acted over the stroll
    const c = FOLK_CAST[key], walk = c?.walk && (p as RealPerson).play ? { clip: c.walk, pace: c.walkPace ?? 1, on: false } : undefined;
    strollers.push({ p, a: new T.Vector3(a[0], .13, a[1]), b: new T.Vector3(b[0], .13, b[1]), speed, u, g, walk });
  };
  for (const f of TOWN_FOLK.stroll) stroll(f.seed, f.a, f.b, f.speed, f.u, f.key);
  // (task AN5) who the Warden's arrival may act here (people/arrival.ts): on the ground they stay there; on the seat they get up
  { const keyed: [string, Townsperson][] = [...byKey.entries(), ...TOWN_FOLK.stroll.map((f, i) => [f.key, strollers[i]?.p] as [string, Townsperson])].filter(e => e[1]);
    fearCast('morning', () => keyed.map(([key, p]) => ({ key, p: p as never, seated: benchedHas(p) ? 'seat' as const : seated.has(p) ? 'floor' as const : null, back: idles.get(p) }))); }
  // Mira waits at the outlook, turned toward the arriving player
  // Mira is built from the body kit (a person, with the shared clips) when it loaded; the old rig otherwise
  // (task SC2) on the city level she has no hat (THE-STORY; painting 41)
  const miraLook = new URLSearchParams(location.search).get('level') === 'city' ? { ...MIRA_LOOK, parts: MIRA_LOOK.parts.filter(p => !p.part.startsWith('hat.')) } : MIRA_LOOK;
  // (task PM1) on the city level she is the real Mira (the generated model, public/characters/mira.glb); `people=kit` the body kit's
  const realMira = new URLSearchParams(location.search).get('level') === 'city' && realPeopleOn();
  const mineIs = realMira ? new URLSearchParams(location.search).get('mine') : null, mineMeshy = mineIs === 'meshy';   // (task MV3) her `They're mine!` on the motion made from words (MIRA_SHIELD), for the owner's side by side
  if (realMira) void useClipFiles('mixamoStory', 'ual2Life', ...(mineMeshy ? ['meshyStory' as const] : []));   // (task AN5) the Warden's arrival, Mira's choice and the morning's gestures (only on the city level)
  const miraP: Townsperson | RealPerson | null = realMira ? buildRealPerson('mira', opts.clips, 97) : opts.kit ? buildTownsperson(97, opts.clips, opts.kit, miraLook) : null;
  const miraR = realMira ? miraP as RealPerson : null;
  const mira = miraP ? { root: miraP.root, animate: (_t: number, _s: number, _r: boolean) => {} } : buildMira(); mira.root.name = 'Mira'; mira.root.userData.fade = { halfW: .4, y0: 0, y1: 1.9, dither: !!miraP }; mira.root.position.set(5.3, .13, -10.95); mira.root.rotation.y = Math.PI - .5; root.add(mira.root); solid(5.3, -10.95, .38);
  const miraWas = mira.root.position.clone(); let miraV = 0;   // (task QM2, MF2-R2) her own speed over the ground
  mira.root.add(contactShade(mira.root.position));   // (task CT1, MF2-D3) her drawn shadow stays where she first stood
  const miraHome = mira.root.rotation.y; if (miraP) { miraP.speaker = 'Mira'; if (!miraR) miraP.face?.rest('warm'); }
  const miraTop = new T.Object3D(); miraTop.position.set(0, 2.05, 0); mira.root.add(miraTop);
  const miraG: Greeter = { who: miraP, pos: () => mira.root.position, lines: LINES.mira, voice: 'Mira', cool: 0, timer: -1, spoken: 0, wave: false,
    turn: (target, dt) => rotateToward(mira.root, Math.atan2(-(target.x - mira.root.position.x), -(target.z - mira.root.position.z)), dt * 2, miraHome, 1.6) };
  greeters.push(miraG);
  const still = folk.filter(p => !strollers.some(s => s.p === p));
  const flock = withBirds ? birds(root, new T.Vector3(-26, 34, -150), 9) : () => {};

  // Speech bubbles are DOM (crisp text at any render scale), anchored above heads.
  const bubble = document.createElement('div'); bubble.className = 'speech'; bubble.hidden = true; bubble.setAttribute('aria-live', 'polite'); opts.host.appendChild(bubble);
  let bubbleFor: Greeter | null = null, bubbleT = 0, bubbleHeld = 0, bubbleUp = 0;
  const voiceAt = new T.Vector3(), bubbleAt = new T.Vector3();
  const say = (g: Greeter, text: string) => { const TL = (window as unknown as { __vlTown?: { quiet: boolean; heard(s: number): void } }).__vlTown; if (TL?.quiet) return; TL?.heard(4); /* (task CT1) one voice at a time */ if (bubbleFor?.who) bubbleFor.who.saying = null; if (g.who) g.who.saying = g.voice; bubble.textContent = text; bubble.dataset.who = g.voice; bubble.hidden = false; bubbleFor = g; const dur = opts.speak?.(g.voice, text, voiceAt.copy(g.pos()).setY(g.pos().y + 1.7)) ?? 0; bubbleT = Math.max(3.6, dur + .8); bubbleHeld = bubbleUp = 0; };

  // (task PM1) the real Mira under the Warden (first-run.ts sets her cues: offering, speaking, stepping): she looks up at
  // him; her hands come up and the dome with them, and stay; she answers him; on her second answer she turns to Zip and
  // holds the look (a small smile that is not happy), then back to him; the dome falls and she walks out to him without
  // looking back; at the rim, both hands open to him; she is gone in his light. Before and after, the morning's Mira.
  const ms = { dome: false, walked: false, speaks: 0, speaking: false, turnT: -1, off: 0 };
  // (task MV3) from her second answer to the end of the scene the clip has her: where she stands and how she is turned are
  // kept here (`at`, `yaw`), since the run walks her out from its own step on (`late` puts her back after it)
  const sh = { on: false, t: 0, yaw: 0, to: 0, at: new T.Vector3() }, shAim = new T.Vector3();
  const shieldMira = (m: RealPerson, alarm: T.Vector3, dt: number) => {
    const r = m.root, S = MIRA_SHIELD;
    if (!sh.on) { sh.on = true; sh.t = 0; sh.at.copy(r.position); sh.yaw = r.rotation.y; sh.to = Math.atan2(-(alarm.x - r.position.x), -(alarm.z - r.position.z)) + S.turn; ms.off = 0; ms.dome = false; ms.walked = true; }
    sh.t += dt; r.position.copy(sh.at);
    sh.yaw += Math.atan2(Math.sin(sh.to - sh.yaw), Math.cos(sh.to - sh.yaw)) * Math.min(1, dt * S.rate); r.rotation.y = sh.yaw;
    m.motion('shield'); m.feel('resolve');
    // the clip turns the head to him by itself: the game's look adds only the height of his face (a point straight ahead of her body)
    if (sh.t < S.look) m.lookAt(zipHead);
    else { const d = Math.hypot(alarm.x - r.position.x, alarm.z - r.position.z); m.lookAt(shAim.set(r.position.x - Math.sin(sh.yaw) * d, alarm.y, r.position.z - Math.cos(sh.yaw) * d)); }
  };
  // (task MV3, `mine=library`, for the side by side only) the library version as it was staged: the run sets `stepping` once and the
  // story's tick clears it the same frame, so in the game as it stands she glides out in her standing clip and never reaches.
  // Here the walk is read from her moving, and the reach follows it for the run's 1.3 s
  const lib = { x: 0, z: 0, was: false, reach: -1 };
  const libraryCue = (cue: Record<string, unknown>, alarm: T.Vector3 | null, dt: number): Record<string, unknown> => {
    const p = mira.root.position, step = Math.hypot(p.x - lib.x, p.z - lib.z); lib.x = p.x; lib.z = p.z;
    if (!alarm || !(ms.dome || ms.walked)) { lib.was = false; lib.reach = -1; return cue; }
    const walking = step > .02 * dt && step < 1;
    if (lib.was && !walking && lib.reach < 0) lib.reach = 1.3;
    lib.was = walking; if (lib.reach > 0) lib.reach = Math.max(0, lib.reach - dt);
    return { ...cue, stepping: walking, offering: walking ? false : lib.reach > 0 || cue.offering };
  };
  const actMira = (m: RealPerson, cue: Record<string, unknown>, alarm: T.Vector3 | null, chatting: boolean, dt: number) => {
    if (!alarm && !cue.stepping && !cue.offering) {
      sh.on = false;
      if (ms.dome || ms.walked) { ms.dome = ms.walked = false; ms.speaks = 0; ms.turnT = -1; m.root.rotation.y -= ms.off; ms.off = 0; }
      m.motion(null); m.feel(chatting ? 'warm' : null);
      if (chatting) m.lookAt(zipHead); else if (miraG.timer < 0) m.lookAt(null);
      return;
    }
    if (cue.speaking && !ms.speaking) { ms.speaks++; if (ms.speaks === 2) ms.turnT = 0; }
    ms.speaking = !!cue.speaking;
    if (mineMeshy && alarm && (sh.on || ms.speaks === 2)) { shieldMira(m, alarm, dt); return; }
    if (cue.offering && !ms.walked && !cue.stepping) ms.dome = true;
    if (cue.stepping) { ms.walked = true; ms.dome = false; }
    if (ms.turnT >= 0) ms.turnT += dt;
    const toZip = ms.turnT >= 0 && ms.turnT < MIRA_ACT.lookSecs && !ms.walked;
    // her body turns part of the way to him for the look, and back (laid over whatever turned her)
    const r = m.root, base = r.rotation.y - ms.off, want = toZip ? Math.atan2(Math.sin(Math.atan2(-(zipHead.x - r.position.x), -(zipHead.z - r.position.z)) - base), Math.cos(Math.atan2(-(zipHead.x - r.position.x), -(zipHead.z - r.position.z)) - base)) * MIRA_ACT.turn : 0;
    ms.off += (want - ms.off) * Math.min(1, dt * 3); r.rotation.y = base + ms.off;
    m.motion(cue.stepping ? 'go' : ms.walked && cue.offering ? 'offer' : ms.walked ? 'go' : ms.dome ? 'dome' : null);
    m.lookAt(toZip ? zipHead : alarm ?? null);
    m.feel(toZip ? 'parting' : ms.dome || ms.walked || ms.speaks ? 'resolve' : 'afraid');
  };
  let t = 0, wasAlarm = false, miraWaved = false, zipMoved = 0; const zipHead = new T.Vector3(), tmp = new T.Vector3(), greetFrom = new T.Vector3();
  // (task WC1) the square going quiet: who stills in what order, since when, how far each one's idle has stopped
  let hushOrder: Townsperson[] = [], hushT = 0; const stillOf = new Map<Townsperson, number>(), downV = new Map<Townsperson, T.Vector3>();
  /** a point on the ground a step in front of them (where people look when they have no answer) */
  const downAt = (p: Townsperson) => { const v = downV.get(p) ?? new T.Vector3(); downV.set(p, v); const y = p.root.rotation.y; return v.set(p.root.position.x - Math.sin(y) * .9, p.root.position.y + .2, p.root.position.z - Math.cos(y) * .9); };
  /** (task AN4) a person's eyes: Zip or a walker passing near takes them for a moment (then not again for a while); otherwise
   *  their resting look (another person, a thing) on and off, their own glances between */
  const attHead = new T.Vector3(), walkerHead = new Map<Townsperson, T.Vector3>();
  function attend(p: Townsperson, dt: number, zip?: { pos: T.Vector3, speed: number }) {
    let a = att.get(p); if (!a) { a = { on: 0, rest: Math.random() * 3, base: Math.random() * 4, target: null }; att.set(p, a); }
    const L = PASSING_LOOK, at = p.root.position;
    if (a.on > 0) { a.on -= dt; const w = a.target?.(); if (a.on <= 0 || !w) { a.on = 0; a.target = null; a.rest = rr(L.rest); p.lookAt(null); } else p.lookAt(w); return; }
    a.rest -= dt;
    if (a.rest <= 0) {
      if (zip && Math.max(zip.speed, zipMoved) > .3 && Math.hypot(zip.pos.x - at.x, zip.pos.z - at.z) < L.near) a.target = () => zipHead;
      else for (const s of strollers) { if (s.p === p || Math.hypot(s.p.root.position.x - at.x, s.p.root.position.z - at.z) > L.walkerNear) continue;
        const v = walkerHead.get(s.p) ?? new T.Vector3(); walkerHead.set(s.p, v); a.target = () => headOf(s.p, v); break; }
      if (a.target) { a.on = rr(L.secs); p.lookAt(a.target()); return; }
    }
    // the resting look: on for a while, off for a while (their own glances)
    const rest = restLook.get(p); if (!rest) return;
    a.base -= dt; if (a.base < -rr([3, 6])) a.base = rr([4, 9]);
    const w = a.base > 0 ? rest() : null; p.lookAt(w ? attHead.copy(w) : null);
  }
  /** (task TS4, TS2-D2, D6, TS3-D5) one walking comes to the edge of a place people keep out of: they stop short of it, look at it a while, and go back the way
   *  they came; one who is in it already turns and leaves. True while they stand */
  const shy = new Map<Townsperson, number>(), shyAt = new T.Vector3();   // (task TS4)
  const shyOf = (s: typeof strollers[number], c: { at: T.Vector3; r: number }, dt: number) => {   // (task TS4)
    const place = (u: number) => { const y = u % 2, f = y < 1 ? y : 2 - y; shyAt.lerpVectors(s.a, s.b, f * f * (3 - 2 * f)); return Math.hypot(shyAt.x - c.at.x, shyAt.z - c.at.z); };   // (task TS4)
    const back = () => { shy.delete(s.p); s.p.lookAt(null); s.u = 2 * Math.floor(s.u / 2) + 2 - (s.u % 2); };   // (task TS4) (the same spot, walked the other way)
    const w = shy.get(s.p); if (w !== undefined) { if (w > dt) { shy.set(s.p, w - dt); return true; } back(); return false; }   // (task TS4)
    const now = place(s.u), next = place(s.u + .02); if (next >= c.r || next >= now) return false;   // (task TS4)
    if (now < c.r - .4) { back(); return false; } shy.set(s.p, rr([4, 8])); s.p.lookAt(new T.Vector3(c.at.x, 1.4, c.at.z)); return true;   // (task TS4)
  };   // (task TS4)
  const tick = (dt: number, reduced: boolean, zip?: { pos: T.Vector3, speed: number }) => {
    t += dt; seatTick();
    // (AN4 second pass) how fast he goes, from where he is (his own speed is the stick's; carried or set, he moves too)
    if (zip) { if (dt > 0) zipMoved += (Math.hypot(zip.pos.x - zipHead.x, zip.pos.z - zipHead.z) / dt - zipMoved) * Math.min(1, dt * 4); zipHead.copy(zip.pos).setY(zip.pos.y + 1.5); }
    // alarm (the Warden's ship overhead): everyone stops, turns and stares up at it
    const alarm = root.userData.alarm as T.Vector3 | null | undefined;
    // afterwards nobody strolls: people stand where they were, still watching the sky the ship left by
    const after = !!root.userData.after && !alarm;
    // (task WC1) the Warden's question (story.ts sets `hush`: the asker, when the first goes still and the gap to the next;
    // `eased` once he lifts their voices): nearest first, one by one, people stop, their idle holds and they look down;
    // then, as the voices go, their faces ease and turn up, eyes closing. Cleared when the voices come back.
    const hush = root.userData.hush as HushCue | null | undefined;
    if (hush) { if (!hushOrder.length) hushOrder = [...folk].sort((a, b) => a.root.position.distanceToSquared(hush.at) - b.root.position.distanceToSquared(hush.at)); hushT += dt; }
    else if (hushOrder.length) { hushOrder = []; hushT = 0; stillOf.clear(); }
    if (alarm) {
      // the first moment: the two nearest point up at it (an arm raised), the rest just stare
      if (!wasAlarm && lifeOn) ARRIVING.start(alarm, fearEveryone());   // (task AN5) each frightened in their own way, nearest first
      if (!wasAlarm) for (const p of idles.keys()) if (!seated.has(p)) (p as RealPerson).idle?.(null);   // (task AN3) nobody chats on under him (AN4: those on the ground stay there)
      if (!wasAlarm && !ARRIVING.on) [...folk].sort((a, b) => a.root.position.distanceToSquared(alarm) - b.root.position.distanceToSquared(alarm)).slice(0, 2).forEach((p, i) => setTimeout(() => p.wave(), 300 + i * 700));
      for (const p of folk) {
        const k = hush ? hushOrder.indexOf(p) : -1, stilled = k >= 0 && hushT >= hush!.after + k * hush!.gap;
        stillOf.set(p, T.MathUtils.damp(stillOf.get(p) ?? 0, stilled ? 1 : 0, 2.5, dt));
        // (task SC1) the sign of light at their collarbone goes white as they go still; their colour goes as their words do
        p.soul(stilled ? 1 : 0, stilled && hush!.eased ? .6 : 0);
        if (stilled && hush!.eased) { p.feel('eased'); p.lookAt(alarm); }
        else if (stilled) { p.feel('lost'); p.lookAt(downAt(p)); }
        else { p.feel('shocked'); p.lookAt(alarm); if (!seated.has(p) && !p.root.userData.fear) rotateToward(p.root, Math.atan2(-(alarm.x - p.root.position.x), -(alarm.z - p.root.position.z)), dt * 2.2); }
      }
      if (!miraR) { miraP?.lookAt(alarm); miraP?.feel('afraid'); }
      // (tests) how many have gone still at his question, of how many, and whether their faces have eased
      if (hush) root.userData.hushed = { still: [...stillOf.values()].filter(k => k > .5).length, of: folk.length, eased: hush.eased };
      wasAlarm = true;
    } else if (wasAlarm) { wasAlarm = false; ARRIVING.stop(); for (const p of folk) { p.lookAt(null); p.feel(after ? 'worried' : null); p.soul(0, 0); if (!p.root.userData.fear) idles.get(p)?.(); } }
    ARRIVING.tick(dt);   // (task AN5)
    // (task AN5) one walking past another who stands: both wave, now and then (PASS_WAVE)
    if (!alarm && !after && lifeOn) for (const s of strollers) {
      const r = (waveRest.get(s.p) ?? rr([2, 8])) - dt; waveRest.set(s.p, r); if (r > 0) continue;
      for (const q of byKey.values()) { if (seated.has(q) || Math.hypot(q.root.position.x - s.p.root.position.x, q.root.position.z - s.p.root.position.z) > PASS_WAVE.near) continue;
        for (const w of [s.p, q] as RealPerson[]) { w.over?.(PASS_WAVE.clip, { loop: true, speed: PASS_WAVE.pace, blend: .25 }); w.lookAt(headOf(w === s.p ? q : s.p, new T.Vector3())); setTimeout(() => w.over?.(null, { blend: .4 }), PASS_WAVE.secs * 1000); }
        waveRest.set(s.p, rr(PASS_WAVE.rest)); root.userData.waves = ++waves; root.userData.lastWave = [s.p.root.position.clone(), q.root.position.clone()]; break; }
    }
    // strollers advance unless greeting
    const clear = root.userData.clear as { at: T.Vector3; r: number } | null | undefined;   // (task TS4) a place people keep out of (first-run.ts: the thin place, while he is shut in)
    for (const s of strollers) {
      if (s.p.root.userData.town) { s.p.setBase('Idle'); continue; }   // (task CT1) the town has them
      if (!clear && shy.has(s.p)) { shy.delete(s.p); s.p.lookAt(null); }   // (task QM2, TS4-R3) the place is open again while one stood at its edge: they walk on looking where they go
      // (task SB3) the next stride (.35 m ahead) would put them before the letters: they stop and read; one already there walks on out of it, though the Warden's passing had them standing
      const ease = (u: number) => { const c = u % 2, k = c < 1 ? c : 2 - c; return k * k * (3 - 2 * k); }, len = s.a.distanceTo(s.b), put = (u: number) => inSight(s.a.x + (s.b.x - s.a.x) * ease(u), s.a.z + (s.b.z - s.a.z) * ease(u));
      const aside = !alarm && put(s.u), greeting = (s.g.timer >= 0 || !!alarm || after) && !aside;   // (task SB3)
      // (task ST1) while Mira is with him nobody walks through their picture: who is under way near them turns back to the far end of the walk and waits there
      const hers = !!mira.root.userData.herFloor && !!zip && Math.min(s.a.distanceTo(zip.pos), s.b.distanceTo(zip.pos)) < 5 || !!(window as unknown as { __vlFilm?: { playing?: boolean } }).__vlFilm?.playing && !!zip && Math.min(s.a.distanceTo(zip.pos), s.b.distanceTo(zip.pos)) < 5 /* (the film's last picture is of him: one walked by its lens) */, farA = !!zip && s.a.distanceTo(zip.pos) > s.b.distanceTo(zip.pos), c2 = s.u % 2;
      if (hers) { if (farA ? c2 < 1 : c2 >= 1) s.u = 2 - c2; }
      const waits = hers && (farA ? s.u % 2 > 1.97 || s.u % 2 < .03 : Math.abs(s.u % 2 - 1) < .03);
      const paused = waits || !greeting && !!clear && shyOf(s, clear, dt);   // (task TS4)
      const reads = !greeting && !paused && !alarm && !put(s.u) && put(s.u + .35 / len); if (reads !== !!s.reads) { s.reads = reads; s.p.lookAt(reads ? new T.Vector3().addVectors(sight.a, sight.b).multiplyScalar(.5) : null); }
      if (!greeting && !reduced && !paused /* (task TS4) */ && !reads) s.u += dt * s.speed / len;
      const cyc = s.u % 2, f = cyc < 1 ? cyc : 2 - cyc, e = f * f * (3 - 2 * f);
      s.p.root.position.lerpVectors(s.a, s.b, e);
      const moving = greeting || paused /* (task TS4) */ || reads /* (task SB3) */ ? 0 : Math.min(1, Math.min(f, 1 - f) * 6) * s.speed;
      s.p.setBase(moving > .05 ? 'Stroll' : 'Idle');
      if (s.walk) { const on = moving > .25 && !greeting; if (on !== s.walk.on) { s.walk.on = on; (s.p as RealPerson).play(on ? s.walk.clip : null, on ? { loop: true, speed: s.walk.pace, blend: .6 } : { blend: .5 }); } }
      if (after && s.g.timer < 0 && !aside /* (task SB3) */) { rotateToward(s.p.root, Math.atan2(-(GONE.x - s.p.root.position.x), -(GONE.z - s.p.root.position.z)), dt * 1.5); s.p.lookAt(watching(s.p) ?? GONE); }
      else if (greeting && zip) rotateToward(s.p.root, Math.atan2(-(zip.pos.x - s.p.root.position.x), -(zip.pos.z - s.p.root.position.z)), dt * 3);
      else if (reads) rotateToward(s.p.root, Math.atan2(-((sight.a.x + sight.b.x) / 2 - s.p.root.position.x), -((sight.a.z + sight.b.z) / 2 - s.p.root.position.z)), dt * 2);   // (task SB3)
      else { const dir = cyc < 1 ? 1 : -1; rotateToward(s.p.root, Math.atan2(-(s.b.x - s.a.x) * dir, -(s.b.z - s.a.z) * dir), dt * 4); }
      s.p.update(dt, moving, reduced, stillOf.get(s.p) ?? 0);
    }
    for (const p of still) {
      const greeting = greeters.some(g => g.who === p && g.timer >= 0);
      if (after && !greeting) p.lookAt(watching(p) ?? GONE);
      else if (!alarm && !after && !greeting && lifeOn) attend(p, dt, zip);
      p.update(dt, 0, reduced, stillOf.get(p) ?? 0);
    }
    if (chat.on && !alarm && (chat.t += dt) > chat.secs) chatNext();
    if (chat.on && !alarm && !after) turnPair(dt);
    // greetings: notice Zip nearby, look, wave, say a line; Zip answers
    for (const g of greeters) {
      g.cool -= dt;
      const gp = g.pos(), d = zip ? Math.hypot(gp.x - zip.pos.x, gp.z - zip.pos.z) : 99;
      if (g === miraG && mira.root.userData.welcoming) { miraWaved = true; continue; }   // (task MI1)
      if (g === miraG && mira.root.userData.quiet) {   // the story speaks for her; her hand still greets him, once, the first time he comes near (the recorded wave, no line)
        if (!miraWaved && !alarm && !root.userData.after && zip && d < 4.6 && !opts.host.matches('.card-open,.cutscene,.puzzle-mode') && miraWave(true)) { miraWaved = true; g.who?.lookAt(zipHead); opts.onGreet?.(g.who ? g.who.head.getWorldPosition(greetFrom) : greetFrom.copy(gp).setY(1.6)); }
        continue;
      }
      if (alarm) continue;
      if (g.timer < 0 && zip && d < (g.who ? 3.0 : 3.6) && g.cool <= 0 && performance.now() > opened.until /* (task GI1) */ && !opts.host.matches('.card-open,.cutscene,.puzzle-mode,.voice-over-bark')) {   // (task P1-V2: and not over a higher voice: it waits its turn, guide.ts)
        g.timer = 0; g.cool = g.spoken + 1 >= g.lines.length ? 150 : 22;   // (task TS1, AV4 B08: the last line came round every 22 s for as long as he stood near)
        g.who?.lookAt(zipHead);
        if (g.wave && g.spoken === 0 && !root.userData.after) g.who?.wave();
        // (task AN2) the real Mira's greeting: a wave, then open hands as she speaks
        if (g === miraG && miraR && g.spoken === 0 && !miraR.acting?.name) miraR.play(PEOPLE_MESHY.greet.clip, PEOPLE_MESHY.greet.opts);
        say(g, (root.userData.after || (window as unknown as { __vlTown?: { hurting: boolean } }).__vlTown?.hurting /* (task CT1) */) && g !== miraG ? AFTER[(greeters.indexOf(g) + g.spoken) % AFTER.length] : g.lines[Math.min(g.spoken, g.lines.length - 1)]); g.spoken++;
        opts.onGreet?.(g.who ? g.who.head.getWorldPosition(greetFrom) : greetFrom.copy(g.pos()).setY(1.6));
      }
      if (g.timer >= 0) {
        g.timer += dt; if (zip) { g.who?.lookAt(zipHead); g.turn?.(zip.pos, dt); }
        if (g.timer > 4.2 || d > 5.5) { g.timer = -1; g.who?.lookAt(null); }
      }
    }
    // bubble follows its speaker
    const ov = opts.overlay?.();
    if (bubbleFor && ov) {
      // (task P1-V2: held under a higher voice, it comes back after it; TS1: only when it had hardly been up, else it is over: it wrote itself
      // out a second time, or hung on for twenty seconds)
      if (!opts.host.matches('.voice-over-bark')) { bubbleT -= dt; bubbleUp += dt; } else if (bubbleUp > 1.5 || (bubbleHeld += dt) > 4) bubbleT = 0;
      const show = bubbleT > 0 && !opts.host.matches('.card-open,.cutscene,.puzzle-mode');
      if (bubble.hidden !== !show) bubble.hidden = !show;
      if (!ov.has('folk-bubble')) ov.pin('folk-bubble', bubble, () => bubbleFor ? (bubbleFor.who ? bubbleFor.who.headTop : miraTop).getWorldPosition(bubbleAt) : null, { rank: 6, lift: 10 });
      if (bubbleT <= 0) { if (bubbleFor.who) bubbleFor.who.saying = null; bubbleFor = null; bubble.hidden = true; ov.unpin('folk-bubble'); }
    } else if (bubbleFor) {
      if (!opts.host.matches('.voice-over-bark')) bubbleT -= dt;
      const anchor = bubbleFor.who ? bubbleFor.who.headTop : miraTop;
      anchor.getWorldPosition(tmp).project(opts.camera);
      const visible = bubbleT > 0 && !opts.host.matches('.card-open,.cutscene,.puzzle-mode') && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      if (bubble.hidden !== !visible) bubble.hidden = !visible;
      if (visible) { const w = opts.host.clientWidth, h = opts.host.clientHeight, bw = bubble.offsetWidth / 2 + 8, bh = bubble.offsetHeight; bubble.style.transform = `translate(${Math.min(w - bw, Math.max(bw, (tmp.x * .5 + .5) * w))}px, ${Math.max(118 + bh, (-tmp.y * .5 + .5) * h)}px) translate(-50%, -100%)`; }  // kept on screen, below the goal line
      if (bubbleT <= 0) { if (bubbleFor.who) bubbleFor.who.saying = null; bubbleFor = null; }
    }
    if (miraP) {
      // in conversation (a story card is open nearby) she talks and looks at Zip
      const cue = mineIs === 'library' ? libraryCue(mira.root.userData, alarm ?? null, dt) : mira.root.userData;
      const chatting = mira.root.visible && (cue.speaking || opts.host.matches('.card-open')) &&
        !!zip && Math.hypot(zip.pos.x - mira.root.position.x, zip.pos.z - mira.root.position.z) < 6;
      // The portal owns the walk and final look back once she leaves the court.
      if (miraR) actMira(miraR, cue, alarm ?? null, chatting, dt);
      else if (!cue.departing) {
        miraP.setBase(cue.stepping ? 'Stroll' : chatting && !cue.offering ? 'Talk' : 'Idle');
        if (cue.offering || (chatting && !alarm)) miraP.lookAt(zipHead);
        else if (miraG.timer < 0) miraP.lookAt(alarm ?? null);
        if (cue.offering) miraP.feel('warm');
      } else miraP.feel(cue.answering ? 'warm' : 'worried');
      if (miraR) miraP.setBase(cue.stepping && !sh.on ? 'Stroll' : chatting && !cue.offering && !alarm ? 'Talk' : 'Idle');
      { const way = Math.hypot(mira.root.position.x - miraWas.x, mira.root.position.z - miraWas.z); miraWas.copy(mira.root.position); if (dt > 0 && way < .5) miraV = T.MathUtils.damp(miraV, way / dt, 8, dt); }   // (task QM2, MF2-R2) half a metre in one frame is a cut
      if (mira.root.visible) { miraP.update(dt, sh.on ? 0 : cue.stepping ? miraV /* (task QM2, MF2-R2: was 1.35, so her feet slid) */ : cue.departing ? .75 : 0, reduced); if (sh.on) sh.at.copy(mira.root.position); }
    } else if (!reduced && mira.root.visible) mira.animate(t, 0, false);
    flock(t);
  };
  tick(0, false);
  // The paint HUD projects the animated heads, including strollers between greetings.
  /** (task AN3) Mira's greeting wave (board 3), for the story to call when she first sees Zip: the recorded wave, then open
   *  hands as she speaks (PEOPLE_MESHY.greet); false when this Mira is not the real one or she is acting something else */
  const miraWave = (silent = false) => { if (!miraR || (miraR.acting?.name && miraR.acting.name !== PEOPLE_MESHY.greet.opts.then)) return false; const G = PEOPLE_MESHY.greet; miraR.play(G.clip, silent ? { speed: G.opts.speed, blend: G.opts.blend } : G.opts); return true; };   // silent: the wave alone (no talking hands without words)
  /** (task MV3) after the story's own tick, which walks her: back to where the clip has taken her (nothing without `mine=meshy`) */
  const late = () => { if (sh.on) { mira.root.position.copy(sh.at); mira.root.rotation.y = sh.yaw; } };
  return Object.assign(tick, { bystanders: miraP ? [...folk, miraP] : folk, miraWave, late });
}

const contactShade = (from?: T.Vector3) => footShade({ from });   // (task CT1, TS4-R17: it was drawn solid, kit/foot-shade.ts says why; `from`: only once they have left that place, MF2-D3)

// Turn toward a heading, optionally never further than `limit` from home.
function rotateToward(o: T.Object3D, want: number, step: number, home?: number, limit?: number) {
  if (home !== undefined && limit !== undefined) { let off = ((want - home + Math.PI * 3) % (Math.PI * 2)) - Math.PI; off = T.MathUtils.clamp(off, -limit, limit); want = home + off; }
  let diff = ((want - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  o.rotation.y += T.MathUtils.clamp(diff, -step, step);
}
