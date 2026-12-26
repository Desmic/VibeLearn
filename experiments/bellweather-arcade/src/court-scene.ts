import * as T from 'three';
import { buildTownsperson, type Townsperson } from './townsfolk-rig';
import type { BodyKit } from './kit/body-kit';
import { createActing, applyPose, type Acting, type ActFrame } from './kit/acting';
import { createCloseIn } from './kit/close-in';
import { addFeelings, type FaceTarget } from './kit/face-rig';
import type { LensFocusPass } from './kit/lens-focus';
import type { Soundscape } from './kit/soundscape';
import { COURT_ACTORS, COURT_CLOSE_IN, COURT_ZIP, COURT_SIT, LOOKS, ACTING_FEELINGS, GLASS_LILY, type CourtActor } from './worlds/first-words-court-acting';
import { useClipFiles } from './people/clip-library';
import { ZIP_V3_WIND } from './worlds/zip-v3-feelings';
import { buildRealPerson, realPeopleOn } from './people/real-people';   // (task PM1: the old man of the glass flowers is a real person)
import { buildCourtPerson } from './people/town-people';   // (task PM2: the court's people are the town's five)
import type { ClipStage } from './stage-clips';
import { ownFov } from './kit/own-lens';   // (task ST1)
import { fearCast, ARRIVING } from './people/arrival';   // (task AN5) the Warden comes: each frightened in their own way

// The court's morning as a directed scene (task SC1, scene A; docs/DIRECTING.md). Five small scenes played by the town's
// people (worlds/first-words-court-acting.ts, kit/acting.ts); when the player slows near one of them the film comes in
// (kit/close-in.ts): the camera to their eye-line over Zip's shoulder, the rest of the court soft (kit/lens-focus.ts),
// the court's sound narrowed to theirs (kit/soundscape.ts person), and Zip turns to them and his patterns answer what
// they are going through. A thing Zip makes near one of them is taken: they look at it, laugh, keep it in their hands.
// Nothing is said, shown or counted.

export interface CourtScene {
  /** the film: how far in (0 … 1), and its lens's place and aim */
  readonly k: number; readonly pos: T.Vector3; readonly look: T.Vector3; readonly zoom: number;
  readonly actors: { id: string; p: Townsperson }[];
  /** who the film is on (null: nobody) */
  readonly on: string | null;
  readonly seen: Record<string, unknown>;
  /** (task AN2, probes) the ones who sit */
  readonly sitting: unknown;
  sitIdle(id: string, clip: string): boolean;
  /** (task SN1, for the probes) where each actor is in their performance (s) */
  readonly times?: Record<string, number>;
  /** (task SN1, for the probes) the actors' data as played (a probe may try another lens on it) */
  readonly data?: CourtActor[];
  tick(dt: number, reduced: boolean, zip: { pos: T.Vector3; speed: number }, busy: boolean): void;
  /** a thing Zip made, at `at` (its object, once it has grown): the nearest person takes it */
  offer(at: T.Vector3, obj: T.Object3D | null, radius: number): boolean;
  /** (scene B) the court under the Warden: 0 … 1 still; and how white and drained the people are */
  hush(still: number, white: number, drain: number): void;
  /** (after the Warden) those who went with his offer by choice: pale, at ease, making nothing (null: nobody) */
  after(ids: string[] | null): void;
  /** (task SC2) where everyone looks under the Warden (they turn to it); null: their own scenes again */
  gaze(at: T.Vector3 | null): void;
  /** (task SC2) those who go with him by choice walk a few steps toward `toward` (k: 0 … 1 of `walk` m) */
  follow(ids: string[], toward: T.Vector3, walk: number, k: number): void;
  release(): void;
  /** (task CS2) the film's coming in on a person waits this long (s): something in the play needs the player's own view */
  yieldLens(secs: number): void;
}

function glassLily(): T.Group {
  const g = new T.Group(), c = GLASS_LILY;
  const stem = new T.Mesh(new T.CylinderGeometry(.006, .008, c.h, 5).translate(0, c.h / 2, 0), new T.MeshStandardMaterial({ color: c.stem, roughness: .5 }));
  const cupGeo = new T.LatheGeometry([[0, 0], [.02, .006], [.042, .03], [.056, .062], [.05, .075]].map(([x, y]) => new T.Vector2(x, y)), 7).translate(0, c.h - .01, 0);
  const cup = new T.Mesh(cupGeo, new T.MeshStandardMaterial({ color: c.glass, roughness: .08, metalness: .1, transparent: true, opacity: .62, emissive: c.glass, emissiveIntensity: .35, side: T.DoubleSide, depthWrite: false }));
  const heart = new T.Mesh(new T.SphereGeometry(.014, 8, 6).translate(0, c.h + .02, 0), new T.MeshBasicMaterial({ color: new T.Color(c.heart).multiplyScalar(2.2), toneMapped: false }));
  g.add(stem, cup, heart); g.traverse(o => { o.castShadow = false; }); return g;
}

export function buildCourtScene(scene: T.Scene, o: {
  clips: T.AnimationClip[]; kit: BodyKit | null; camera: T.PerspectiveCamera;
  solid: (x: number, z: number, r: number) => void;
  /** how far the lens can see from `a` toward `b` */
  clear: (a: T.Vector3, b: T.Vector3) => number;
  /** Zip: his height to the eyes, and the hooks his body has (the v3 extras may be missing) */
  zipHead: number; zipRoot: () => T.Object3D;
  zipLook: (w: T.Vector3 | null) => void; zipFeel: (name: string | null, secs?: number) => void; zipWind: (w: [number, number, number] | null) => void;
  lens: () => LensFocusPass | null; sound: () => Soundscape | null;
  actors?: CourtActor[];
}): CourtScene {
  addFeelings(ACTING_FEELINGS as Record<string, Partial<Record<FaceTarget, number>>>);
  const root = new T.Group(); root.name = 'court-scene'; scene.add(root);
  type Actor = { d: CourtActor; p: Townsperson; act: Acting; f: ActFrame | null; eyes: T.Vector3; head: T.Vector3; at: T.Vector3; took: { t: number; obj: T.Object3D | null; at: T.Vector3 } | null; held: T.Object3D | null; lily: T.Object3D | null };
  const list = o.actors ?? COURT_ACTORS, actors: Actor[] = [];
  // (task AN2) the talking and sitting clips (Meshy, people/clip-library.ts), loaded for the court only
  void useClipFiles('talk', 'sit', 'cmuStory', 'meshyLife');   // (task AN3) + the recorded old man's tending and the chin-in-hand sitter
  for (const d of list) {
    const town = buildCourtPerson(d.id, d.seed, o.clips);
    const real = !!town || (d.id === 'glass' && realPeopleOn()); const p = town ?? (real ? buildRealPerson('elder', o.clips, d.seed) : buildTownsperson(d.seed, o.clips, o.kit)); p.root.position.set(d.at[0], .13, d.at[1]); p.root.rotation.y = d.face;
    // (AN2) one who stands by a seat stands a step in front of it (where the sit clip begins: body-motion.ts carry)
    if (d.sit?.start === 'standing') p.root.position.add(new T.Vector3(-Math.sin(d.face), 0, -Math.cos(d.face)).multiplyScalar(.33 * (d.scale ?? 1)));
    if (d.scale) p.root.scale.setScalar(d.scale);
    p.setBase('Idle'); p.headScale = real ? 1 : 1.12; root.add(p.root); o.solid(d.at[0], d.at[1], .34 * (d.scale ?? 1));
    p.root.userData.person = p; p.root.name = 'actor-' + d.id;
    const a: Actor = { d, p, act: createActing(d.perf, d.seed * .0137), f: null, eyes: new T.Vector3(), head: new T.Vector3(), at: p.root.position, took: null, held: null, lily: null };
    if (d.holds === 'glass-lily') { const l = glassLily(); l.rotation.x = Math.PI; l.position.set(0, .04, 0); l.scale.setScalar(.95); (p.bones.HandR ?? p.head).add(l); a.lily = l; }
    if (d.bed) for (let i = 0; i < d.bed.n; i++) { const l = glassLily(), s = i - (d.bed.n - 1) / 2; l.position.set(d.bed.at[0] + s * .05 + Math.sin(i * 2.3) * .03, .13, d.bed.at[1] + s * .17 + Math.cos(i * 1.7) * .04); l.rotation.set(Math.sin(i * 1.3) * .12, i, Math.cos(i * 2.1) * .1); l.scale.setScalar(.85 + (i % 3) * .12); root.add(l); }
    // the acting, over the clips (kit/acting.ts); the hands reach for a thing they are given
    p.act = (bones, dt) => {
      const f = a.f; if (!f) return;
      if (a.took && a.took.t < 3.2) {
        const k = Math.min(1, a.took.t / .5) * Math.min(1, (3.2 - a.took.t) / .6);
        applyPose(bones, f.pose, (1 - k) * (a.d.clipPose ?? 1), f.hips);
        applyPose(bones, { UpperArmL: [.75, 0, .25], LowerArmL: [.95, 0, 0], UpperArmR: [.75, 0, -.25], LowerArmR: [.95, 0, 0], Head: [-.22, 0, 0], Chest: [.05, 0, 0] }, k);
      } else applyPose(bones, f.pose, a.d.clipPose ?? 1, f.hips);
      void dt;
    };
    actors.push(a);
  }
  const byId = new Map(actors.map(a => [a.d.id, a]));
  // ── (task AN2) the ones who sit: the seat's height from the place (a ray down onto whatever is built there, found once the
  // court is dressed), the body raised or lowered onto it as their hips go down, and a change as Zip passes ──
  type Sitter = { a: Actor; seated: boolean; busy: boolean; seatY: number | null; tries: number; off: number; stand: number; hipsY: number; zipFar: boolean; since: number; turn: number; held: number; sr: number; pick: number; secs: number; clapAt: number };
  // (task ST1, G-OLDNUMBERS-2) how high this body's hips are over its feet when it stands, read before any clip has it: whoever began the morning seated had the old body's
  const restHips = (a: Actor) => { const h = a.p.bones.Hips; if (!h) return .8; a.p.root.updateMatrixWorld(true); return h.getWorldPosition(new T.Vector3()).y - a.p.root.getWorldPosition(new T.Vector3()).y; };
  const sitters: Sitter[] = actors.filter(a => a.d.sit).map(a => ({ a, seated: a.d.sit!.start === 'seated', busy: false, seatY: null, tries: 0, off: 0, stand: restHips(a) /* (task ST1, G-OLDNUMBERS-2) */, hipsY: a.p.bones.Hips?.position.y ?? 1, zipFar: true, since: 99, turn: 0, held: 0, sr: COURT_SIT.seatedHips[COURT_SIT.idle], pick: 0, secs: 0, clapAt: -99 }));
  // (task AN4, second pass) one dozing wakes when Zip comes near: a start (the recorded startle's upper body over the seat),
  // eyes to him a while, then sitting on awake (and not getting up at once: that was the waking)
  const woke = new Map<Actor, { t: number; at: T.Vector3; feel?: string }>();
  const overOf = (a: Actor) => (a.p as unknown as { over?: (n: string | null, o?: { speed?: number; loop?: boolean; blend?: number }) => void }).over;
  // (task PM3) what they do seated, in turn (the actor's idles: answering with the hands, a clap, sitting quietly)
  const idlesOf = (s: Sitter) => s.a.d.sit!.idles ?? [{ clip: COURT_SIT.idle, secs: 1e9 }];
  // (task AN4) drawn at random, never the same twice running, each held its time x COURT_SIT.secsVary (the first: the list's first)
  const seatedIdle = (s: Sitter, blend: number) => {
    const L = idlesOf(s); if (s.turn) { let k = Math.floor(Math.random() * L.length); if (L.length > 1 && (k === s.pick || L[k].clip === L[s.pick].clip)) k = (k + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; s.pick = k; } else s.pick = 0;
    const i = L[s.pick]; s.held = 0; s.secs = i.secs * (COURT_SIT.secsVary[0] + Math.random() * (COURT_SIT.secsVary[1] - COURT_SIT.secsVary[0]));
    s.sr = COURT_SIT.seatedHips[i.clip] ?? s.sr;
    if (i.secs > 0) s.a.p.play?.(i.clip, { loop: true, speed: i.pace ?? COURT_SIT.idlePace, blend, from: s.turn ? 0 : (s.a.d.seed % 7) / 7 });
    else s.a.p.play?.(i.clip, { speed: i.pace ?? 1, blend, then: COURT_SIT.idle, thenOpts: { loop: true, speed: COURT_SIT.idlePace, blend: .5 } });
  };
  const ray = new T.Raycaster(); ray.params.Points = { threshold: 0 }; ray.params.Line = { threshold: 0 };
  const findSeat = (x: number, z: number): number | null => {
    ray.set(new T.Vector3(x, 1.4, z), new T.Vector3(0, -1, 0)); ray.far = 1.3; ray.camera = o.camera;   // (a sprite's test needs the camera)
    let all: T.Intersection[] = []; try { all = ray.intersectObjects(scene.children.filter(c => c !== root && c.visible), true); } catch { return null; }
    const hits = all.filter(h => (h.object as T.Mesh).isMesh && h.object.visible && !/actor-|zip|Zip/.test(h.object.name + (h.object.parent?.name ?? '')));
    const h = hits.find(h => h.point.y > .25 && h.point.y < 1.0); return h ? h.point.y : hits.length ? null : null;
  };
  for (const s of sitters) if (s.seated) seatedIdle(s, .02);
  // (task AN5) who the Warden's arrival may act (people/arrival.ts): those seated get up from the seat and sit on it again after
  fearCast('court', () => actors.map(a => { const s = sitters.find(x => x.a === a); return { key: a.d.id, p: a.p as never, seated: s?.seated ? 'seat' as const : null, sitThen: s?.seated ? COURT_SIT.idle : null }; }));
  const sitTick = (s: Sitter, dt: number, zip: { pos: T.Vector3 }) => {
    const a = s.a, p = a.p, hips = p.bones.Hips; if (!hips) return;
    // the seat: once, after the court is built
    if (s.seatY == null && s.tries < 40) { s.tries++; const seat = s.seated ? a.at : tmp.copy(a.at).add(tmp2.set(Math.sin(a.d.face), 0, Math.cos(a.d.face)).multiplyScalar(.33 * (a.d.scale ?? 1)));
      s.seatY = findSeat(seat.x, seat.z); if (s.seatY == null && s.tries >= 40) s.seatY = .46; }
    // how far down the hips are (1: as seated in the clip), and the body raised onto this seat by that much
    // (task PM3) by the seated clip in use: each has its own hip height (standing and settled: the plain chair's, so a
    // standing idle's small dip of the hips does not lower them)
    if (!s.seated && !s.busy) s.sr = COURT_SIT.seatedHips[COURT_SIT.idle];
    const r = hips.position.y / s.hipsY, k = T.MathUtils.clamp((1 - r) / (1 - s.sr), 0, 1);
    if (s.seatY != null) s.off = s.seatY + COURT_SIT.clear * (a.d.scale ?? 1) - .13 - s.stand * s.sr;
    p.root.position.y = .13 + k * s.off;
    if (p.root.userData.fear) { s.sr = COURT_SIT.seatedHips[p.acting?.name ?? ''] ?? s.sr; return; }   // (task AN5) the Warden's arrival acts them
    // Zip passing: the one standing sits, the one sitting gets up (once each time he comes near from far)
    s.since += dt;
    const d = Math.hypot(zip.pos.x - a.at.x, zip.pos.z - a.at.z);
    if (d > (a.d.sit!.far ?? COURT_SIT.far)) s.zipFar = true;
    const act = p.acting ?? { name: null }, down = a.d.sit!.down ?? COURT_SIT.down;
    if (s.busy && act.name !== down && act.name !== COURT_SIT.up) { s.busy = false; if (s.seated) { s.turn = 0; seatedIdle(s, .6); } }
    // (task PM3) seated and settled: the next of what they do seated when this one's time is up (a clip once through: when it ends)
    if (s.seated && !s.busy) { const i = idlesOf(s)[s.pick]; s.held += dt;
      if ((i.secs > 0 && s.held > s.secs) || (i.secs <= 0 && act.name === COURT_SIT.idle && s.held > .5)) { s.turn++; seatedIdle(s, .6); } }
    if (s.seated && !s.busy && idlesOf(s)[s.pick]?.clip === COURT_SIT.doze.clip && act.name === COURT_SIT.doze.clip && d < COURT_SIT.doze.near) {
      s.turn++; s.pick = Math.max(0, idlesOf(s).findIndex(x => x.clip === COURT_SIT.idle)); s.held = 0; s.secs = 14; s.sr = COURT_SIT.seatedHips[COURT_SIT.idle] ?? s.sr;
      p.play?.(COURT_SIT.idle, { loop: true, speed: COURT_SIT.idlePace, blend: COURT_SIT.doze.blend });
      overOf(a)?.(COURT_SIT.doze.start, { speed: COURT_SIT.doze.startPace, loop: false, blend: .25 });
      woke.set(a, { t: 0, at: o.zipRoot().position.clone().setY(o.zipRoot().position.y + o.zipHead) });
      s.zipFar = false; s.since = 0;
    }
    if (!s.busy && s.zipFar && s.since > COURT_SIT.rest && d < (a.d.sit!.near ?? COURT_SIT.near)) {
      s.zipFar = false; s.since = 0; s.busy = true;
      if (s.seated) { s.seated = false; p.play?.(COURT_SIT.up, { speed: COURT_SIT.upPace, blend: .5, carry: true }); }
      else { s.seated = true; s.sr = COURT_SIT.seatedHips[down] ?? s.sr; p.play?.(down, { speed: COURT_SIT.downPace, blend: .45, carry: true, then: COURT_SIT.idle, thenOpts: { loop: true, speed: COURT_SIT.idlePace, blend: .6 } }); }
    }
  };
  // (task AN1) `?stage=clips`: the clip stage (src/stage-clips.ts) stands on the court, loaded only when asked for
  let stage: ClipStage | null = null;
  if (new URLSearchParams(location.search).get('stage') === 'clips') import('./stage-clips').then(m => { stage = m.buildClipStage(scene, o.clips); });
  // (task SN1) those played in step with another start together, and start again each time their lead does
  const leadLoop = new Map<string, number>();
  for (const a of actors) if (a.d.follows) { const l = byId.get(a.d.follows); if (l) { l.act.restart(); a.act.restart(); leadLoop.set(l.d.id, 0); } }
  /** where each actor's performance was last frame (for the slots) */
  const lastT = new Map<string, number>();
  // (task AN1) the clips under each performance: where it was last frame, and how many times it has gone round
  const clipT = new Map<string, number>(), turns = new Map<string, number>();
  const clipsAt = (a: Actor, t: number) => {
    const C = a.d.clips; if (!C || !a.p.play) return;
    const was = clipT.get(a.d.id); clipT.set(a.d.id, t); if (was == null) return;
    const wrapped = t < was - .5; let n = turns.get(a.d.id) ?? 0; if (wrapped) turns.set(a.d.id, ++n);
    for (const c of C) {
      if ((n % (c.every ?? 1)) !== (c.on ?? 0)) continue;
      if (wrapped ? c.at <= t : was < c.at && c.at <= t) a.p.play(c.stop ? null : c.clip ?? null, c.opts as never);
    }
  };
  const SLOT_NEAR = 2.6;
  const t0 = () => performance.now() / 1000;
  const ci = createCloseIn(COURT_CLOSE_IN, o.clear, (a, b) => !!(window as unknown as { __vlPlay?: { barsLens?: (a: T.Vector3, b: T.Vector3) => boolean } }).__vlPlay?.barsLens?.(a, b) /* (task CM2) */,
    // (task CM2) the others standing in the way of a lens there, or right by it
    (lens, sub) => { let c = 0; const ax = sub.at.x - lens.x, az = sub.at.z - lens.z, L2 = ax * ax + az * az || 1; for (const a of actors) { if (a.d.id === sub.id) continue; const x = a.at.x - lens.x, z = a.at.z - lens.z, u = Math.max(0, Math.min(1, (x * ax + z * az) / L2)); if (u < .85 && Math.hypot(x - ax * u, z - az * u) < (u < .4 ? .8 : .45)) c += .4; } return c; });
  const subjects = actors.map(a => ({ id: a.d.id, at: a.at, head: a.eyes, get facing() { return a.p.root.rotation.y; } }));
  let stageSide: number | null = null /* (task CM2, CM2-R10) which side of the staged close shot this talk takes: 1, -1, or 0, none */, madeT = 99 /* (task CM2, AS1-R14) s since something was made here */;
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), focus = new T.Vector4(), keep = new T.Vector4(), him = new T.Vector4() /* (task CM2) */;
  let pale = new Set<string>(), gazeAt: T.Vector3 | null = null; const home = new Map<string, T.Vector3>(), walking = new Set<string>();
  const downAt = (a: Actor, out: T.Vector3) => { const y = a.p.root.rotation.y; return out.set(a.at.x - Math.sin(y) * 1.1, .2, a.at.z - Math.cos(y) * 1.1); };
  let yieldT = 0, on: Actor | null = null, lastCue: string | null = null, soft = 0, drainK = 0, whiteK = 0, stillK = 0;

  /** where a named look is, for this actor */
  const lookAt = (a: Actor, name: string | null, out: T.Vector3): T.Vector3 | null => {
    if (!name) return null;
    const other = byId.get(name); if (other) return out.copy(other.eyes);
    const L = LOOKS[name]; if (L) return out.set(L[0], L[1], L[2]);
    const y = a.p.root.rotation.y, fx = -Math.sin(y), fz = -Math.cos(y), s = a.d.scale ?? 1;
    if (name === 'ground') return out.set(a.at.x + fx * 1.1, .15, a.at.z + fz * 1.1);
    if (name === 'hands') return out.set(a.at.x + fx * .45 * s, a.at.y + 1.0 * s, a.at.z + fz * .45 * s);
    if (name === 'flowers' && a.d.bed) return out.set(a.d.bed.at[0], .3, a.d.bed.at[1]);
    if (name === 'sleeve') return (a.p.bones.LowerArmL ?? a.p.head).getWorldPosition(out);
    if (name === 'zip') return out.copy(o.zipRoot().position).setY(o.zipRoot().position.y + o.zipHead);
    return null;
  };
  const looks = actors.map(() => new T.Vector3());
  const lensTo = new T.Vector3(), aimAt = new T.Vector3();

  const oldHand = (a: Actor) => (window as unknown as { __vlLeaves?: { hand(b: unknown): void } }).__vlLeaves?.hand(a.p.bones);   // (task AF1) his hand, up all morning, until he sets out
  const api: CourtScene = {
    get k() { return ci.k; }, pos: ci.pos, look: ci.look, get zoom() { return 1 - ci.k * (1 - COURT_CLOSE_IN.zoom); },
    actors: actors.map(a => ({ id: a.d.id, p: a.p })),
    get on() { return on?.d.id ?? null; },
    get data() { return actors.map(a => a.d); },
    get times() { return Object.fromEntries(actors.map(a => [a.d.id, +(a.f?.t ?? 0).toFixed(2)])); },
    /** (AN2, probes) the ones who sit: seated or not, the seat found, the clip */
    /** (probes) a sitter's seated clip now (e.g. 'Doze'), seated first if not */
    sitIdle(id: string, clip: string) { const s = sitters.find(x => x.a.d.id === id); if (!s) return false; const k = idlesOf(s).findIndex(x => x.clip === clip); if (k < 0) return false;
      if (!s.seated) { s.seated = true; s.busy = false; } s.turn = 0; s.pick = k; const i = idlesOf(s)[k]; s.held = 0; s.secs = i.secs || 9; s.sr = COURT_SIT.seatedHips[i.clip] ?? s.sr;
      s.a.p.play?.(i.clip, { loop: true, speed: i.pace ?? COURT_SIT.idlePace, blend: .6 }); s.zipFar = false; s.since = 0; return true; },
    get sitting(): unknown { return sitters.map(s => ({ id: s.a.d.id, seated: s.seated, seatY: s.seatY == null ? null : +s.seatY.toFixed(3), off: +s.off.toFixed(3), y: +s.a.p.root.position.y.toFixed(3), at: s.a.at.toArray().map(v => +v.toFixed(2)), clip: s.a.p.acting?.name ?? null })); },
    get seen() { return { ...ci.seen, focus: focus.toArray().map(v => +v.toFixed(2)), soft: +soft.toFixed(2), cam: ci.pos.toArray().map(v => +v.toFixed(2)), eyes: on?.eyes.toArray().map(v => +v.toFixed(2)) }; },
    tick(dt, reduced, zip, busy) {
      stage?.tick(dt, reduced);
      // the people: acting, eyes, faces
      actors.forEach((a, i) => {
        a.p.head.getWorldPosition(a.eyes); a.eyes.y += .07 * (a.d.scale ?? 1);
        const gone = pale.has(a.d.id);
        a.f = a.act.tick(reduced || gone ? 0 : dt * (1 - stillK));
        if (leadLoop.has(a.d.id) && a.f.loop !== leadLoop.get(a.d.id)) { leadLoop.set(a.d.id, a.f.loop); for (const b of actors) if (b.d.follows === a.d.id) b.act.restart(); }
        if (a.p.root.userData.fear && walking.has(a.d.id)) ARRIVING.letGo(a.d.id);
        const fear = !!a.p.root.userData.fear;   // (task AN5) acted by the Warden's arrival (people/arrival.ts turns them)
        if (gazeAt && !fear && !walking.has(a.d.id) && !a.d.sit) { const want = Math.atan2(-(gazeAt.x - a.at.x), -(gazeAt.z - a.at.z)), d = Math.atan2(Math.sin(want - a.p.root.rotation.y), Math.cos(want - a.p.root.rotation.y)); a.p.root.rotation.y += d * Math.min(1, dt * (whiteK > .5 ? .6 : 1.4)); }
        const sit = a.d.sit ? sitters.find(s => s.a === a) ?? null : null;
        if (sit) sitTick(sit, dt, zip);
        else if (!fear && (walking.has(a.d.id) || gone || gazeAt) && a.p.acting?.name && a.p.acting.name !== 'SadTurn') a.p.play?.(null);   // (AN2: the emptied turn is their own)
        else if (!gazeAt && !gone) clipsAt(a, a.f.t);
        const old = a.d.id === 'glass', still = 'graveStill';   // (task MR1) the old man does not smile through it, not even emptied
        if (walking.has(a.d.id)) { a.p.setBase('Stroll'); a.p.lookAt(gazeAt); a.p.feel(old ? still : 'eased'); a.p.update(dt, .55, reduced, 0); if (old) oldHand(a); return; }   // (task AF1)
        if (gone) { a.p.setBase('Idle'); a.p.lookAt(gazeAt); a.p.feel(old ? still : 'eased'); a.p.update(dt, 0, reduced, 1); if (old) oldHand(a); return; }   // (task AF1)
        if (gazeAt) { a.p.lookAt(whiteK > .5 || stillK < .5 ? gazeAt : downAt(a, looks[i])); a.p.feel(whiteK > .5 ? old ? still : 'eased' : stillK > .5 ? 'graveLost' : 'graveSee'); a.p.update(dt, 0, reduced, stillK); return; }
        if (a.took) { a.took.t += dt; if (a.took.t > 4.5) a.took = null; }
        const w = woke.get(a); if (w && (w.t += dt) > COURT_SIT.doze.look) woke.delete(a);
        const want = w ? looks[i].copy(w.at) : a.took && a.took.t < 3.4 ? looks[i].copy(a.took.at) : lookAt(a, a.f.look, looks[i]);
        a.p.lookAt(stillK > .5 ? null : want);
        a.p.feel(w?.feel ? w.feel : w && w.t < 1.4 ? 'shocked' : a.took && a.took.t > .3 && a.took.t < 3.6 ? 'laugh' : a.f.feel ?? a.d.rest ?? null);
        a.p.update(dt, 0, reduced, stillK);
      });
      // the film coming in
      yieldT = Math.max(0, yieldT - dt); ci.tick(dt, { pos: zip.pos, head: o.zipHead, speed: zip.speed, yaw: o.zipRoot().rotation.y, lens: o.camera.position, half: Math.atan(Math.tan(ownFov(o.camera as T.PerspectiveCamera) * Math.PI / 360) /* (task ST1) */ * COURT_CLOSE_IN.zoom * ((o.camera as T.PerspectiveCamera).aspect || 1.78)) /* (task CM2) */ }, subjects, busy || stillK > .05 || yieldT > 0);
      const half = Math.atan(Math.tan(ownFov(o.camera as T.PerspectiveCamera) * Math.PI / 360) * COURT_CLOSE_IN.zoom * ((o.camera as T.PerspectiveCamera).aspect || 1.78)); madeT += dt;   // (task CM2)
      const k = ci.k, sub = ci.subject ? byId.get(ci.subject.id) ?? null : null;
      if (sub !== on) {
        if (sub) { o.zipLook(sub.eyes); o.zipWind(ZIP_V3_WIND.dir.map(v => v * ZIP_V3_WIND.strength * COURT_ZIP.wind) as [number, number, number]); }
        else { o.zipLook(null); o.zipWind(null); o.zipFeel('calm', COURT_ZIP.feelSecs); lastCue = null; }
        stageSide = null;   // (task CM2)
        if (on) on.p.root.userData.shotSubject = false;
        if (sub) sub.p.root.userData.shotSubject = true;
        on = sub;
      }
      if (on && on.f) {
        // Zip answers: the head and chest come round to them, the patterns answer what they are going through
        if (k > .15) { const c = on.f.cue ?? 'calm'; if (c !== lastCue) { lastCue = c; o.zipFeel(c, COURT_ZIP.feelSecs); } }
        if (zip.speed < .3 && !reduced) { const z = o.zipRoot(), want = Math.atan2(-(on.at.x - z.position.x), -(on.at.z - z.position.z)), d = Math.atan2(Math.sin(want - z.rotation.y), Math.cos(want - z.rotation.y)); z.rotation.y += d * Math.min(1, dt * 1.6) * .7 * k; }
        o.zipLook(on.eyes);
      }
      // (task SN1) the close shot staged for the contact: to one side of the line from their face to Zip, a little up, and
      // aimed between their eyes and what their hands are doing (the glass flower leaving the hand, the sleeve)
      if (on && k > 0 && on.d.lens && !ci.flat /* (task CM2) */) {
        const L = on.d.lens; tmp.copy(ci.pos).sub(ci.head /* (task CM2: their head at rest, not each nod) */).setY(0); const len = tmp.length() || 1; tmp.divideScalar(len);
        tmp2.set(tmp.z, 0, -tmp.x);   // Zip's right as he faces them (the lens is behind him, looking at them)
        // (task CM2, CM2-R10) its own side, else the other, else the unstaged place, which holds them both: the first whose lens, short of the walls, has the two of them in the picture. Chosen once
        const staged = (s: number) => { lensTo.copy(ci.pos).addScaledVector(tmp2, L.side * s).setY(ci.pos.y + (L.lift ?? 0)); const full = lensTo.distanceTo(ci.head), c = o.clear(ci.head, lensTo); if (c < full - .1) lensTo.sub(ci.head).multiplyScalar(Math.max(.4, (c - .15) / full)).add(ci.head); return lensTo; };
        if (stageSide === null) stageSide = [1, -1].find(s => ci.holds(staged(s), half)) ?? 0;
        if (stageSide) ci.pos.lerp(staged(stageSide), k);
        if (L.aim && lookAt(on, L.aim, aimAt)) ci.look.lerp(aimAt.lerp(ci.head, 1 - (L.mix ?? .4)), k);
        ci.hold(half);   // (task CM2, CM2-R17: the staged lens and its aim put him out of the picture again)
      }
      // (task SN1) the empty places for a recorded breath or laugh: the court's sound leaves room for them
      for (const a of actors) { const t = a.f?.t ?? 0, was = lastT.get(a.d.id) ?? t; lastT.set(a.d.id, t);
        if (!on || !a.d.slots || stillK > .05 || Math.hypot(a.at.x - on.at.x, a.at.z - on.at.z) > SLOT_NEAR) continue;
        for (const sl of a.d.slots) if (was < sl.at && t >= sl.at) {
          const pitch = a.d.id === 'child' ? 410 : a.d.id === 'woman' ? 262 : a.d.id === 'friendB' ? 235 : 185;
          o.sound()?.slot(sl.id, sl.secs, sl.kind, pitch, T.MathUtils.clamp((a.at.x - on.at.x) * .4, -.6, .6));
        } }
      // the lens: their face kept, the rest soft
      const plain = madeT < 5 || !!(window as unknown as { __vlPlay?: { pieces?: { wheel?: { isOpen?: boolean } } } }).__vlPlay?.pieces?.wheel?.isOpen;   // (task CM2, TS4-R11, AS1-R14) while he looks for a word on the wheel, and at what has just been made, all of it is sharp
      soft += ((on && !plain ? COURT_CLOSE_IN.soft * k : 0) - soft) * Math.min(1, dt * 4);
      const lens = o.lens();
      if (lens) {
        if (on) { o.camera.updateMatrixWorld(); tmp.copy(on.eyes).project(o.camera); const ry = COURT_CLOSE_IN.focus, rx = ry / o.camera.aspect * 1.25; focus.set(tmp.x * .5 + .5, tmp.y * .5 + .5, rx * 1.4, ry * 1.6);
          // (task CM2, D1222-24) and he: half in their focus, his far edge went soft while his near one was sharp
          const zp = o.zipRoot().position; tmp.set(zp.x, zp.y + o.zipHead + .2, zp.z).project(o.camera); tmp2.set(zp.x, zp.y, zp.z).project(o.camera); const ht = Math.abs(tmp.y - tmp2.y) / 4; him.set((tmp.x + tmp2.x) / 4 + .5, (tmp.y + tmp2.y) / 4 + .5, ht * .5 / o.camera.aspect, ht); if (tmp.z > 1 || tmp2.z > 1) him.set(-9, -9, .01, .01); }
        // (the drain's keep is set by the Warden's scene; here only the soft)
        if (drainK <= .001) lens.set(soft, on ? focus : null, 0, null, soft > .001 && him.z > 0 ? him : null /* (task CM2) */);
      }
      // their sound, the court narrowed to it
      const s = o.sound();
      if (s) { if (on) { tmp2.copy(on.at).project(o.camera); s.person(on.d.sound.kind, k * COURT_CLOSE_IN.sound, { pan: T.MathUtils.clamp(tmp2.x * .6, -.7, .7), notes: on.d.sound.notes, every: on.d.sound.every }); } else s.person('hum', 0); }
      for (const a of actors) { const gone = pale.has(a.d.id); a.p.soul(gone ? 1 : whiteK, gone ? .85 : drainK); }
    },
    offer(at, obj, radius) {
      madeT = 0;   // (task CM2)
      let best: Actor | null = null, bd = 3.2;
      for (const a of actors) { const d = Math.hypot(a.at.x - at.x, a.at.z - at.z); if (d < bd) { bd = d; best = a; } }
      if (stillK > .1) return false;
      // (task AN4) one sitting near what was made stands, claps and sits again (ClapSit), then back to sitting (second pass:
      // whether or not anyone stands near enough to take it)
      const seen = at.clone().setY(at.y + .3);
      for (const s of sitters) if (s.seated && !s.busy && t0() - s.clapAt > COURT_SIT.clapRest && Math.hypot(s.a.at.x - at.x, s.a.at.z - at.z) < COURT_SIT.clapNear) {
        o.sound()?.clap(T.MathUtils.clamp((s.a.at.x - o.zipRoot().position.x) * .13, -.7, .7));
        s.clapAt = t0(); s.held = 0; s.sr = COURT_SIT.seatedHips[COURT_SIT.clap] ?? s.sr; woke.set(s.a, { t: COURT_SIT.doze.look - 4.5, at: seen, feel: 'laugh' });
        s.a.p.play?.(COURT_SIT.clap, { speed: 1, blend: .4, then: COURT_SIT.idle, thenOpts: { loop: true, speed: COURT_SIT.idlePace, blend: .6 } }); break; }
      if (!best) return false;
      const a = best; a.took = { t: 0, obj, at: seen };
      // a small thing: they keep it in their hands (a copy of it; the one made fades from where it stood)
      if (obj && radius < 1.3) setTimeout(() => {
        const keep = obj.clone(true); const s = .2 / Math.max(.08, radius); keep.scale.multiplyScalar(s); keep.position.set(0, .05, 0); keep.rotation.set(Math.PI, 0, 0);
        a.held?.removeFromParent(); (a.p.bones.HandR ?? a.p.head).add(keep); a.held = keep; obj.visible = false;
        if (a.lily) a.lily.visible = false;
      }, 650);
      return true;
    },
    hush(still, white, drain) { stillK = still; whiteK = white; drainK = drain; },
    after(ids) { pale = new Set(ids ?? []); for (const a of actors) if (a.lily) a.lily.visible = !pale.has(a.d.id); },
    gaze(at) { gazeAt = at; },
    follow(ids, toward, walk, k) {
      for (const a of actors) { if (!ids.includes(a.d.id)) continue; if (!home.has(a.d.id)) home.set(a.d.id, a.at.clone());
        const h = home.get(a.d.id)!, dx = toward.x - h.x, dz = toward.z - h.z, L = Math.hypot(dx, dz) || 1, e = k * k * (3 - 2 * k);
        a.p.root.position.set(h.x + dx / L * walk * e, h.y, h.z + dz / L * walk * e); a.p.root.rotation.y = Math.atan2(-dx, -dz);
        if (k > 0 && k < 1) walking.add(a.d.id); else walking.delete(a.d.id); }
    },
    release() { ci.release(); },
    yieldLens(secs) { yieldT = Math.max(yieldT, secs); },
  };
  (window as any).__vlCourtScene = api;   // (a look hook for the probes)
  void keep;
  return api;
}
