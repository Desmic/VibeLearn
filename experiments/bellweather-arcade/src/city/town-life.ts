// The town's life in the running play (task CT1). kit/who-answers.ts says who does what, from the data of worlds/first-words-town.ts;
// this acts it on the bodies already standing in the court: a clip or the arms alone, a face, a look, a few steps, a thing in a hand,
// and the line in the air over them. It makes no people and owns none: one who is acting is borrowed from whoever moves them the rest
// of the time (court-scene.ts, painted-life.ts, story.ts) and given back as they were.
//   made(thing) / acted(thing, act)   what he made, what he did to it: one answer for the two when they come in one breath
//   tick(dt, now, o)                  every frame of the morning, `now` in its own seconds; `hush`: somebody else has the floor
//   after() / opened()                the Warden has gone; the shell has opened
//   facts                             when a want was asked and answered, for the morning's clock
import * as T from 'three';
import type { RealPerson } from '../people/real-people';
import { fearEveryone } from '../people/arrival';
import { loadProp, propNow } from '../kit/kit';
import { footShade, FOOT_SHADE } from '../kit/foot-shade';
import { openWave, type OpenWave } from '../kit/open-wave';
import { createWhoAnswers, type MadeThing, type Person, type Said } from '../kit/who-answers';
import { TOWN, TOWN_BED, TOWN_BELL, TOWN_AFTERMATH, TOWN_HOLD, TOWN_HURT, TOWN_HUSH, TOWN_LOOKS, TOWN_SPEAKERS, TOWN_TIMES, type Deed, type Hurt } from '../worlds/first-words-town';
import { COURT_ACTORS, LOOKS } from '../worlds/first-words-court-acting';

type V2 = [number, number];
/** a thing as the play hands it over: what the chooser reads, and its body */
export interface TownThing { id: number; read: Omit<MadeThing, 'at' | 'act' | 'fresh'>; at: () => T.Vector3; body: () => T.Object3D | null; /** it leaves the play, whole: its body is the taker's from then on */ take: () => void }
export interface TownLifeOpts {
  scene: T.Scene; zip: () => T.Vector3; camera: T.Camera;
  /** people of the street who are in neither the court's list nor the morning's */
  more: () => { id: string; p: RealPerson }[];
}
interface Guide { anchor(n: string, at: () => T.Vector3 | null): void; bark(who: string, text: string, sec?: number, o?: { ambient?: boolean }): number; readonly barking: boolean }
interface Gate { held: boolean; clip: [string | null, unknown] | null; idle: [unknown, unknown] | null; /** what they last were given to do by themselves */ last: [unknown, unknown] | null; play: RealPerson['play']; over: RealPerson['over']; idles: RealPerson['idle']; motion: RealPerson['motion'] }
interface Part { /** (task FW1) sent home by a scene: not back along the way they came */ sent?: boolean; /** points still to walk; those walked, to go back by; when (its own seconds) they set off beside the opening bed */ path: T.Vector3[]; trail: T.Vector3[]; ran?: number; stilled?: boolean; /** the arms are set for what they hold */ holds?: boolean; water?: T.InstancedMesh; /** when the water began to run, and last ran (its own seconds) */ wet?: [number, number] | null; id: string; p: RealPerson; seat: 'seat' | 'floor' | null; deed: Deed; t: number; secs: number; stage: 'wait' | 'go' | 'do' | 'back'; act0: RealPerson['act']; home: T.Vector3; yaw0: number; from: T.Vector3; to: T.Vector3; goT: number; walk: boolean; target: TownThing | null; prop: T.Object3D | null; lasting: boolean; delay: number }

const HEAD = 1.35;
const lam = (c: string) => new T.MeshLambertMaterial({ color: c });
/** small things of theirs. The loaf and the can are AS3's (props/life); the cup is built here, nobody has painted one */
const HELD: Record<string, () => T.Object3D | null> = {
  loaf: () => propNow('loaf'),
  'watering can': () => propNow('watering-can'),
  cup: () => { const g = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.036, .028, .07, 14), lam('#f1e3cf')), t = new T.Mesh(new T.CircleGeometry(.032, 14), lam('#7a4a2c')); t.rotation.x = -Math.PI / 2; t.position.y = .036; g.add(b, t); return g; },
};

export function buildTownLife(o: TownLifeOpts) {
  const who = createWhoAnswers<Deed>(TOWN), W = window as unknown as { __vlGuide?: Guide; __vlCourtScene?: { sitIdle?(id: string, clip: string): boolean } };
  const parts = new Map<string, Part>(), gates = new Map<RealPerson, Gate>(), log: Record<string, unknown>[] = [];
  let now = 0, clock = 0, spokeAt = -99, rangAt = -99, hush = false, hurt: { t: number; done: Set<string>; spoke: number; open: number } | null = null, gift: { obj: T.Object3D; who: string; off: T.Vector3; show: number } | null = null;
  let staged: { id: string; rest: Deed } | null = null, holding = false, answeredAt = -1e9, answeredBy: string | null = null, answeredWith: string | null = null, tellsWhen: (() => boolean) | null = null, tellsHim = -1;   // (task FW1) somebody a scene has: when a deed of theirs ends they stay where they are, at `rest`, and do not go home; `holding`: the town begins nothing; `tellsWhen`: an answer waits for its picture
  let waiting: { thing: TownThing; act?: string; fresh: boolean; t: number } | null = null, lines: { at: number; l: Said }[] = [], heldBack = 0;
  const flying: { obj: T.Object3D; t: number; from: T.Vector3; s0: number; s1: number; /** measured as it leaves the ground: until then it may still be growing or shrinking */ size: (() => number) | null; off: T.Vector3; to: RealPerson; done: () => void }[] = [];
  const v = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), turnTo = new T.Quaternion(), drop = new T.Matrix4();
  for (const n of ['loaf', 'watering-can']) loadProp(n, '/props/life/').catch(() => {});

  // ── the bed that opens: closed before he has seen it (so at once), open for good after the loss ──
  let bed: OpenWave | null = null;
  function findBed() {
    if (bed || hurt || now > 3) return; const got: { mesh: T.InstancedMesh; sink: number }[] = []; o.scene.traverse(x => { const sink = TOWN_BED.meshes[x.name]; if (sink !== undefined && (x as T.InstancedMesh).isInstancedMesh) got.push({ mesh: x as T.InstancedMesh, sink }); });
    if (got.length) { bed = openWave(got, TOWN_BED); bed.close(); }
  }

  // ── who is here, by the names the data gives them ──
  const joined: { id: string; p: RealPerson }[] = []; let cast = new Map<string, { p: RealPerson; seat: 'seat' | 'floor' | null }>(), castAt = -9;
  const people = () => {
    if (clock - castAt > .5) { castAt = clock; cast = new Map([...fearEveryone().map(f => [f.key, { p: f.p as unknown as RealPerson, seat: f.seated ?? null }] as const), ...[...o.more(), ...joined].map(m => [m.id, { p: m.p, seat: null }] as const)]); }
    return cast;
  };
  const list = (): Person[] => [...people()].filter(([, c]) => c.p.root.visible).map(([id, c]) => ({ id, at: [c.p.root.position.x, c.p.root.position.z] as V2 }));
  /** somebody in front of the lens is taken out of the picture whole (occluders.ts), and it knows only what was on them then: what they hold goes with them */
  const shown = (p: RealPerson) => { if (!p.root.visible) return false; let any = false, on = false; p.root.traverse(c => { if ((c as T.SkinnedMesh).isSkinnedMesh) { any = true; if (c.visible) on = true; } }); return on || !any; };
  const headOf = (p: RealPerson, out: T.Vector3) => p.head.getWorldPosition(out);

  // ── borrowing a body: while it is held, what its owner asks of it is only remembered ──
  function gate(p: RealPerson): Gate {
    const had = gates.get(p); if (had) return had;
    const G: Gate = { held: false, clip: null, idle: null, last: null, play: p.play.bind(p), over: p.over.bind(p), idles: p.idle.bind(p), motion: p.motion.bind(p) };
    p.play = (n, x) => { G.clip = n && x?.loop ? [n, x] : null; if (!G.held) G.play(n, x); };
    p.over = (n, x) => { if (!G.held) G.over(n, x); };
    p.idle = (n, x) => { G.last = n ? [n, x] : null; if (G.held) G.idle = [n, x]; else G.idles(n, x); };
    p.motion = n => { if (!G.held) G.motion(n); };
    gates.set(p, G); return G;
  }
  const lookTo = (q: Part, out: T.Vector3): T.Vector3 | null => {
    const n = q.deed.look, r = q.p.root, y = r.rotation.y, s = r.scale.x || 1; if (!n) return null;
    if (n === 'thing') { const has = flying.find(f => f.to === q.p)?.obj ?? (gift?.who === q.id ? gift.obj : null); if (has) return has.getWorldPosition(out); }
    if (n === 'thing' && staged?.id === q.id && clock < tellsHim) return out.copy(o.zip()).setY(o.zip().y + HEAD);   // (task FW1, AP1-01) what they think of it they tell him, to his face: seen from behind him and them, theirs shows
    if (n === 'thing') return q.target ? out.copy(q.target.at()).setY(q.target.at().y + .5) : null;
    if (n === 'zip') return out.copy(o.zip()).setY(o.zip().y + HEAD);
    if (n === 'lens') return o.camera.getWorldPosition(out);   // (task FW1) whoever is behind the picture
    if (n === 'behind-him') { const z = o.zip(); out.subVectors(z, r.position).setY(0).normalize(); return out.multiplyScalar(2.2).add(z).setY(z.y + 4.4); }
    if (n === 'hands') return out.set(r.position.x - Math.sin(y) * .42 * s, r.position.y + .95 * s, r.position.z - Math.cos(y) * .42 * s);
    if (n === 'feet') return out.set(r.position.x - Math.sin(y) * 1.1, r.position.y + .05, r.position.z - Math.cos(y) * 1.1);
    if (n === 'flowers') { const b = COURT_ACTORS.find(a => a.id === q.id)?.bed; return b ? out.set(b.at[0], .4, b.at[1]) : out.set(r.position.x - Math.sin(y) * .8, .3, r.position.z - Math.cos(y) * .8); }
    const other = people().get(n); if (other) return headOf(other.p, out);
    const L = TOWN_LOOKS[n] ?? LOOKS[n]; return L ? out.set(...L) : null;
  };
  const turn = (r: T.Object3D, x: number, z: number, k: number) => { const w = Math.atan2(-(x - r.position.x), -(z - r.position.z)), d = Math.atan2(Math.sin(w - r.rotation.y), Math.cos(w - r.rotation.y)); r.rotation.y += Math.sign(d) * Math.min(Math.abs(d), k); return Math.abs(d); };

  function give(q: Part, kind: string) {
    if (kind === 'thing' && gift?.who === q.id) return;   // (it is in her hand already, and stays there)
    const make = HELD[kind.split(',')[0]], hand = q.p.bones.HandR; if (!make || !hand) return;
    const prop = make(), n = kind.split(',')[0], r = q.p.root; if (!prop) return; q.prop = prop;
    // after the loss it lies on the paving beside them; a can lies as it fell
    if (q.lasting) { const y = r.rotation.y, side = .42, on = .18; o.scene.add(prop); prop.position.set(r.position.x + Math.cos(y) * side - Math.sin(y) * on, r.position.y, r.position.z - Math.sin(y) * side - Math.cos(y) * on); prop.rotation.set(0, y + .6, n === 'watering can' ? Math.PI / 2 : 0); const low = new T.Box3().setFromObject(prop).min.y; prop.position.y += r.position.y - low; return; }
    if (n === 'loaf') { o.scene.add(prop); carry(q); across(q); return; }   // (across both palms: on one hand it would slide off the other)
    hand.add(prop); prop.scale.multiplyScalar(1 / (hand.getWorldScale(v).x || 1));
    if (n !== 'watering can') { prop.position.set(0, .08, .05); return; }
    // the clip turns her palm up, so the arm and the hand are set again after it. In `act`, which runs only when the body does: from farther
    // off a body is not posed every frame, and the arm's turn would be added to one that already has it (AS3-R17)
    const C = TOWN_HOLD.can, K = new T.Quaternion(...C.hand), X = new T.Vector3(1, 0, 0), OUT = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), C.out), a = new T.Quaternion(), b2 = new T.Quaternion(), w = new T.Vector3();
    prop.position.fromArray(C.at); prop.rotation.set(C.turn[0], C.turn[1], C.turn[2]); q.p.curl(null, C.curl); q.holds = true; q.wet = null;
    q.p.act = b => { const body = b.Hips.parent!; b.UpperArmR.quaternion.premultiply(OUT); body.worldToLocal(b.HandR.getWorldPosition(w));   // how far ahead of her hips the wrist is says how much she pours: no clock
      const pours = T.MathUtils.smoothstep(b.Hips.position.z - w.z, C.ahead[0], C.ahead[1]); if (pours > C.wet) q.wet = [q.wet?.[0] ?? q.t, q.t];
      b.UpperArmR.quaternion.premultiply(b2.setFromAxisAngle(X, C.lift * pours)); b.LowerArmR.quaternion.slerp(b2.identity(), C.elbow * pours); b.LowerArmR.updateWorldMatrix(true, false);
      b.HandR.quaternion.copy(b.LowerArmR.getWorldQuaternion(a)).invert().multiply(body.getWorldQuaternion(b2)).multiply(b2.setFromAxisAngle(X, C.tip * pours)).multiply(K); };
    q.water = new T.InstancedMesh(new T.SphereGeometry(.011, 6, 5), new T.MeshBasicMaterial({ color: '#a9ecf2' }), 16); q.water.frustumCulled = false; q.water.count = 0; o.scene.add(q.water);
  }
  /** the baker's two arms under the loaf: held to her, then out a little, then back; in and out of the clip without a jump */
  function carry(q: Part) {
    const L = TOWN_HOLD.loaf, x = new T.Quaternion(), y = new T.Quaternion(); q.holds = true;
    q.p.act = b => { const t = q.t, k = T.MathUtils.smoothstep(Math.min(t, q.secs - t), 0, L.ease), g = T.MathUtils.smoothstep(t, 1.4, 2.6) * (1 - T.MathUtils.smoothstep(t, q.secs - 2, q.secs - 1));
      for (const n of Object.keys(L.held) as (keyof typeof L.held)[]) b[n]?.quaternion.slerp(x.fromArray(L.held[n]).slerp(y.fromArray(L.give[n]), g), k); };
  }
  /** water falls from the spout while the arm is out */
  function pour(q: Part) {
    const W2 = q.water!, C = TOWN_HOLD.can, y = q.p.root.rotation.y; let n = 0; q.prop!.updateWorldMatrix(true, false); q.prop!.localToWorld(v.fromArray(C.spout));
    for (let i = 0; i < 16; i++) { const age = ((q.t * 1.7 + i / 16) % 1) * .6, born = q.t - age, fall = v.y - 4.9 * age * age; if (!q.wet || born < q.wet[0] || born > q.wet[1] || fall < q.p.root.position.y) continue;
      const w = .012 * Math.sin(i * 2.4); W2.setMatrixAt(n++, drop.makeTranslation(v.x - Math.sin(y) * age * .5 + w, fall, v.z - Math.cos(y) * age * .5 + .012 * Math.cos(i * 2.4))); }
    W2.count = n; W2.instanceMatrix.needsUpdate = true;
  }
  /** what they hold is gone, and the arms and fingers are their own again */
  function letGo(q: Part) {
    if (q.prop) { q.prop.removeFromParent(); q.prop = null; }
    if (q.water) { q.water.removeFromParent(); q.water.geometry.dispose(); (q.water.material as T.Material).dispose(); q.water.dispose(); q.water = undefined; }
    if (q.holds) { q.holds = false; q.p.curl(null, null); q.p.act = null; }
  }
  /** what lies across both palms is put there every frame, long side from hand to hand */
  function across(q: Part) {
    const L = q.p.bones.FingersL, R = q.p.bones.FingersR; if (!q.prop || !L || !R) return; L.getWorldPosition(v); R.getWorldPosition(v3);
    q.prop.position.addVectors(v, v3).multiplyScalar(.5); q.prop.position.y += TOWN_HOLD.loaf.up; q.prop.rotation.set(0, Math.atan2(-(v3.z - v.z), v3.x - v.x), 0);
  }
  function begin(id: string, deed: Deed, target: TownThing | null, delay = 0, lasting = false) {
    const c = people().get(id); if (!c || !c.p.root.visible) return false;
    const was = parts.get(id); if (was) { if (was.lasting && !lasting) return false; if (was.deed.opens !== undefined && !lasting && bed?.state === 'closed') return false; /* (she is on her way to it) */ release(was, true); }
    const r = c.p.root, home = was ? was.home : r.position.clone(), yaw0 = was ? was.yaw0 : r.rotation.y;
    const q: Part = { id, p: c.p, seat: c.seat, deed, t: 0, secs: deed.secs ?? 3.4, stage: 'wait', act0: c.p.act, home, yaw0, from: r.position.clone(), to: r.position.clone(), goT: 0, walk: false, target, prop: null, lasting, delay, path: [], trail: was && !lasting ? was.trail : [] };
    if (was) { q.act0 = was.act0; q.stilled = was.stilled; } parts.set(id, q); return true;
  }
  function act(q: Part) {
    const G = gate(q.p), d = q.deed, sits = q.seat !== null && !(q.lasting && q.seat === 'floor' && d.clip), body = !sits && !!d.clip; G.held = true;
    q.p.root.userData.town = true; if (d.clip || d.over) q.p.act = null;
    // after the loss nobody goes on through the morning's own pieces; they have them back when it lets them go
    if (q.lasting && !sits) { G.idles(null); q.stilled = true; }
    const last = q.lasting || !!d.loop;
    // (one who has walked up and has only the arms to do stands still under them)
    if (q.walk && !body && !sits) G.play(null, { blend: .35 });
    if (body) G.play(d.clip!, last ? { loop: true, blend: .6 } : { blend: .35 });
    else if (sits && q.lasting && q.seat === 'seat' && d.clip) { G.held = false; if (!W.__vlCourtScene?.sitIdle?.(q.id, d.clip)) G.play(d.clip, { loop: true, speed: .7, blend: .6 }); G.held = true; }
    const arms = d.over ?? (sits && !q.lasting ? d.clip : undefined); if (arms) G.over(arms, { loop: last, blend: .35, speed: q.lasting ? .5 : 1 });
    // after the loss, no clip named means they have stopped: the morning's own is not left running under it
    if (q.lasting) { if (!sits && !d.clip) G.play('Idle', { loop: true, blend: .6 }); if (!arms) G.over(null, { blend: .5 }); }
    if (d.hand) give(q, d.hand);
  }
  function setOff(q: Part, to: T.Vector3) { if (!q.p.root.getObjectByName(FOOT_SHADE)) q.p.root.add(footShade({ from: q.home }));   // (their drawn shadow stays where they stood)
    q.from.copy(q.p.root.position); q.to.copy(to); q.goT = 0; }
  /** put back as they were: their own clip, their own pose, their place */
  function release(q: Part, soon = false) {
    const G = gate(q.p); letGo(q);
    if (!soon) { parts.delete(q.id); q.p.root.position.x = q.home.x; q.p.root.position.z = q.home.z; delete q.p.root.userData.town; }
    G.held = false; delete q.p.root.userData.directed; G.over(null, { blend: .5 });
    if (q.seat === null || q.lasting) G.play(null, { blend: .6 });
    if (soon) return;
    if (q.stilled && !G.idle) G.idle = G.last;
    q.p.act = q.act0; if (G.idle) { G.idles(...(G.idle as Parameters<RealPerson['idle']>)); G.idle = null; } if (G.clip) G.play(...(G.clip as Parameters<RealPerson['play']>));
  }
  function live(q: Part, dt: number) {
    const r = q.p.root, d = q.deed; q.t += dt;
    if (q.stage === 'wait') {
      if (q.t < q.delay || r.userData.fear) return; q.t = 0; q.stage = 'do';
      const step = q.seat || q.lasting ? 0 : d.step ?? 0;
      if (step && q.target) {
        const a = q.target.at(); v.set(a.x - r.position.x, 0, a.z - r.position.z); const far = v.length(), go = step > 0 ? Math.min(step, far - .9) : step;
        if (go > .15 || go < 0) { setOff(q, v.normalize().multiplyScalar(go).add(r.position)); if (go > 0) { q.stage = 'go'; q.walk = true; const G = gate(q.p); G.held = true; r.userData.town = true; if (q.p.act) q.p.act = null; G.play('Stroll', { loop: true, speed: .9, blend: .25 }); } }
      }
      if (d.way && !q.seat && !q.lasting) { q.path = d.way.map(([x, z]) => new T.Vector3(x, r.position.y, z)); setOff(q, q.path.shift()!); q.stage = 'go'; q.walk = true; const G = gate(q.p); G.held = true; r.userData.town = true; if (q.p.act) q.p.act = null; G.play(d.gait ?? 'Stroll', { loop: true, speed: d.gaitK ?? 1, blend: .25 }); }
      if (q.stage === 'do') act(q);
    }
    const look = lookTo(q, v2);
    r.userData.directed = { ...(look ? { look: (r.userData.lookV ??= new T.Vector3()).copy(look) } : {}), ...(d.feel ? { feel: d.feel } : {}) }; if (look) q.p.lookAt(look);
    const far = q.from.distanceTo(q.to);
    if ((q.stage === 'go' || q.stage === 'back' || (q.stage === 'do' && !q.walk)) && far > .02 && q.goT < 1) {
      q.goT = Math.min(1, q.goT + dt * (q.stage === 'do' ? .9 : (d.way ? d.pace ?? TOWN_TIMES.walk : TOWN_TIMES.walk) / far)); const e = q.stage === 'do' ? q.goT * q.goT * (3 - 2 * q.goT) : q.goT;
      r.position.x = q.from.x + (q.to.x - q.from.x) * e; r.position.z = q.from.z + (q.to.z - q.from.z) * e;
    }
    if (q.stage === 'go') { turn(r, q.to.x, q.to.z, dt * 5); if (q.goT >= 1) { if (d.way) q.trail.push(q.to.clone()); if (q.path.length) { setOff(q, q.path.shift()!); return; } q.stage = 'do'; q.t = 0; act(q); } return; }
    if (q.stage === 'back') { if (q.path.length) { turn(r, q.to.x, q.to.z, dt * 5); if (q.goT >= 1) setOff(q, q.path.shift()!); return; } if (far > .1) turn(r, q.goT < .8 ? q.to.x : r.position.x - Math.sin(q.yaw0), q.goT < .8 ? q.to.z : r.position.z - Math.cos(q.yaw0), dt * 4); if (q.goT >= 1) { const left = Math.atan2(Math.sin(q.yaw0 - r.rotation.y), Math.cos(q.yaw0 - r.rotation.y)); r.rotation.y += Math.sign(left) * Math.min(Math.abs(left), dt * 3); if (Math.abs(left) < .03) release(q); } return; }
    if (q.prop && !q.lasting && d.hand === 'loaf') across(q); if (q.water && q.prop) pour(q); if (q.prop && !q.lasting) { q.prop.visible = shown(q.p); if (q.water) q.water.visible = q.prop.visible; }
    if (d.opens !== undefined && q.t > d.opens) bed?.start();
    // beside the opening bed: they stand till it begins, go along with it, and are glad at the end of it
    if (d.along && bed && q.ran !== -1) {
      if (q.ran === undefined) { if (bed.state === 'closed' && q.t < 12) { turn(r, look!.x, look!.z, dt * 4); q.secs = q.t + d.secs!; return; } if (bed.state === 'opening') { q.ran = q.t; setOff(q, v.set(d.along[0], r.position.y, d.along[1])); gate(q.p).play(d.gait ?? 'Stroll', { loop: true, speed: d.gaitK ?? 1, blend: .2 }); } else q.ran = -1; }
      if (q.ran !== undefined && q.ran >= 0) { const k = Math.min(1, (q.t - q.ran) / Math.max(1, bed.secs)); r.position.x = q.from.x + (q.to.x - q.from.x) * k; r.position.z = q.from.z + (q.to.z - q.from.z) * k; q.goT = 1; turn(r, q.to.x, q.to.z, dt * 6);
        if (k < 1) return; q.ran = -1; q.trail.push(q.to.clone()); gate(q.p).play(d.then ?? null, { blend: .25 }); }
    }
    // they turn to what they look at, if it is well to the side; one who sits turns the head alone
    if (d.toHim && !q.seat) turn(r, o.zip().x, o.zip().z, dt * 3);
    else if (look && !q.seat && !['hands', 'feet', 'flowers'].includes(d.look!)) { const w = Math.atan2(-(look.x - r.position.x), -(look.z - r.position.z)), off = Math.abs(Math.atan2(Math.sin(w - r.rotation.y), Math.cos(w - r.rotation.y))); if (off > .5) turn(r, look.x, look.z, dt * (q.lasting ? 1.2 : 2.6)); }
    if (!q.lasting && q.t > q.secs) { letGo(q); if (staged?.id === q.id) rests(q); else { if (q.sent) q.trail = []; home(q); } }   // (task FW1)
  }
  /** (task FW1) a scene has them: they stay where they are, at ease */
  function rests(q: Part) { const G = gate(q.p); q.trail = []; q.path = []; q.deed = staged!.rest; q.t = 0; q.secs = q.deed.secs ?? 1e9; q.stage = 'do'; q.walk = false; q.from.copy(q.p.root.position); q.to.copy(q.from); q.goT = 1; G.held = true; G.over(q.deed.over ?? null, { blend: .5 }); G.play(q.deed.clip ?? null, { loop: true, blend: .5 }); }   // (task FW1)
  /** back to where they stood, walking if it is more than a step */
  function home(q: Part) {
    const r = q.p.root, G = gate(q.p); if (q.seat) { release(q); return; }
    q.lasting = false; const back = [...q.trail].reverse().filter((p, i) => i || p.distanceTo(r.position) > .4); q.trail = []; q.path = back.length ? [...back.slice(1), q.home] : []; setOff(q, back[0] ?? q.home); q.stage = 'back'; G.over(null, { blend: .5 }); const far = r.position.distanceTo(v.copy(q.home).setY(r.position.y));
    if (far > .15) G.play(q.deed.way ? q.deed.gait ?? 'Stroll' : 'Stroll', { loop: true, speed: q.deed.way ? q.deed.gaitK ?? 1 : .9, blend: .35 }); else { G.play(null, { blend: .6 }); q.goT = 1; r.position.x = q.home.x; r.position.z = q.home.z; }
  }

  // ── what is said: one voice at a time, over the head of the one who says it, after his own line has gone ──
  const speak = (say: Said[], wait = 0) => { for (const l of say) lines.push({ at: clock + wait + (l.after ?? 0), l }); lines.sort((a, b) => a.at - b.at); };
  function tickLines(dt: number) {
    const n = lines[0]; if (!n || clock < n.at) { heldBack = 0; return; }
    const g = W.__vlGuide, c = people().get(n.l.who); if (!g || !c) { lines.shift(); return; }
    if (g.barking) { heldBack += dt; if (heldBack > 4) { lines = []; heldBack = 0; who.withdraw(); } else for (const x of lines) x.at += dt; who.speaking(now + .5); return; }
    lines.shift(); heldBack = 0; who.heard(); const p = c.p, at = new T.Vector3();
    g.anchor(TOWN_SPEAKERS[n.l.who] ?? n.l.who, () => p.root.visible ? p.headTop.getWorldPosition(at).setY(at.y + .2) : null);
    const secs = Math.max(TOWN_TIMES.line, TOWN.line(n.l.text), n.l.stands ?? 0 /* (task FW1) */); g.bark(TOWN_SPEAKERS[n.l.who] ?? n.l.who, n.l.text, secs, { ambient: !n.l.stands /* (task FW1) */ }); who.speaking(now + secs); spokeAt = clock + secs; if (staged?.id === n.l.who && p.root.userData.shotSubject) tellsHim = clock + TOWN_TIMES.tells; /* (task FW1) */
    log.push({ t: +now.toFixed(1), who: n.l.who, text: n.l.text, ...(hurt ? { hurt: +hurt.t.toFixed(1) } : {}) });
  }

  /** it goes from where it stands into her hands, growing small on the way, and is there for the rest of the morning */
  function handOver(id: string, thing: TownThing) {
    const c = people().get(id), b = thing.body(); if (!c || !b) return;
    thing.take(); const obj = b; o.scene.attach(obj);
    const off = new T.Vector3(), s0 = obj.scale.x;   // off: from its own point to the middle of its underside, at the size she holds it, facing as it is
    // a long low thing (a word that is still only its letters) may be longer, or nobody could read it
    const measure = () => { const q0 = obj.quaternion.clone(); obj.rotation.set(0, 0, 0); obj.updateMatrixWorld(true); const box = new T.Box3().setFromObject(obj), dim = box.getSize(new T.Vector3()); obj.quaternion.copy(q0); obj.userData.flat = dim.z < .3 * Math.max(dim.x, dim.y); const size = Math.max(.05, ...dim.toArray()), column = obj.userData.flat && dim.x < dim.y * .35 /* letters one on another */, keep = column || dim.y < size * .75 ? TOWN_TIMES.keepLong : TOWN_TIMES.keepSize, s1 = obj.scale.x * keep / size;
      box.getCenter(off).setY(box.min.y).sub(obj.position).multiplyScalar(s1 / obj.scale.x); if (column) off.y += .12; /* lower, so its top is not before her eyes */ return s1; };
    flying.push({ obj, t: -.9, from: obj.position.clone(), s0, s1: s0, size: measure, off, to: c.p, done: () => {
      gift = { obj, who: id, off, show: 1 }; tickGift(); } });
  }
  /** a word that is still only its letters is flat, and seen from the side it is a line in the air: in her hand it is turned to be read */
  const facing = (b: T.Object3D, y: number) => b.userData.flat ? Math.atan2(o.camera.position.x - b.position.x, o.camera.position.z - b.position.z) : y + Math.PI;
  /** upright, turned the way she is: on her hand, and while she shows it to him before her chest, wherever the clip takes the hand */
  function tickGift() {
    const p = gift && people().get(gift.who)?.p; if (!gift || !p) return; const y = p.root.rotation.y, b = gift.obj;
    (p.bones.HandR ?? p.head).getWorldPosition(v3); const r = p.root.position, shows = !!parts.get(gift.who)?.deed.toHim, s = p.root.scale.x || 1;
    gift.show += ((shows ? 1 : 0) - gift.show) * .08; const k = gift.show, h = Math.min(v3.y, r.y + 1.0 * s);
    v2.set(v3.x - Math.sin(y) * .14, h + .04, v3.z - Math.cos(y) * .14); v3.set(r.x - Math.sin(y) * .46 * s, r.y + .98 * s, r.z - Math.cos(y) * .46 * s); b.position.lerpVectors(v2, v3, k); const f = facing(b, y); b.position.sub(v2.copy(gift.off).applyAxisAngle(UP, f)); b.rotation.set(0, f, 0); b.visible = shown(p);
  }
  function tickFlying(dt: number) {
    for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; if (f.t >= 0 && f.size) { f.s1 = f.size(); f.size = null; } const k = Math.max(0, Math.min(1, f.t / 1.3)), e = k * k * (3 - 2 * k);
      { const r = f.to.root, y = r.rotation.y, w = facing(f.obj, y); v.set(r.position.x - Math.sin(y) * .46, r.position.y + .98, r.position.z - Math.cos(y) * .46).sub(v2.copy(f.off).applyAxisAngle(UP, w)); if (f.t > 0) f.obj.quaternion.slerp(turnTo.setFromAxisAngle(UP, w), Math.min(1, dt * 4)); } f.obj.position.lerpVectors(f.from, v, e); f.obj.position.y += Math.sin(e * Math.PI) * .35; f.obj.scale.setScalar(f.s0 + (f.s1 - f.s0) * e);
      if (k >= 1) { flying.splice(i, 1); f.done(); } }
  }

  function answer(m: { thing: TownThing; act?: string; fresh: boolean }) {
    const a = m.thing.at(), t: MadeThing = { ...m.thing.read, props: { ...m.thing.read.props }, facts: { ...m.thing.read.facts }, at: [a.x, a.z], act: m.act, fresh: m.fresh };
    const h = who.made(t, list(), now, { hush });
    log.push({ t: +now.toFixed(1), made: t.word, kind: t.kind, act: m.act ?? null, at: [+a.x.toFixed(1), +a.z.toFixed(1)], by: h?.first.reply.who ?? null, reply: h?.first.reply.id ?? null, said: h?.first.say.length ?? 0, wait: +(h?.first.wait ?? 0).toFixed(1), want: h?.want ?? null, settled: h?.settled ?? false, hush });
    answeredAt = now; answeredBy = h?.first.reply.who ?? null; answeredWith = h?.first.reply.id ?? null;   // (task FW1)
    if (!h) return; const r = h.first.reply;
    begin(r.who, r.do, m.thing); (r.with ?? []).forEach((w, i) => begin(w.who, w.do, m.thing, .15 + i * .2)); h.others.forEach((x, i) => { if (!parts.has(x.who)) begin(x.who, x.do, m.thing, .5 + i * .6); });
    speak(h.first.say, h.first.wait); if (r.keeps) handOver(r.who, m.thing);
    if ((h.settled && !TOWN_HUSH.includes(r.id)) || r.id === 'odd-new') {
      const near = list().filter(p => !parts.has(p.id) && Math.hypot(p.at[0] - a.x, p.at[1] - a.z) < 9).sort((p, q) => Math.hypot(p.at[0] - a.x, p.at[1] - a.z) - Math.hypot(q.at[0] - a.x, q.at[1] - a.z)).slice(0, TOWN_TIMES.cheer);
      near.forEach((p, i) => begin(p.id, { over: ['CheerHands', 'WaveBoth', 'NodYes'][i % 3], feel: ['laugh', 'beam', 'fond'][i % 3], look: 'thing', secs: 2.8, seen: '' }, m.thing, .9 + i * .35)); }
  }

  /** the first minute after: bodies first, and hardly a word */
  function tickHurt(dt: number) {
    const H = hurt!; H.t += dt;
    if (H.open < 0) for (const h of TOWN_AFTERMATH) {
      if (H.done.has(h.who)) continue; const c = people().get(h.who); if (!c) { if (H.t > 6) H.done.add(h.who); continue; }
      if (c.p.root.userData.fear) continue; H.done.add(h.who); begin(h.who, h.now, null, 0, true);
    } else if (H.t - H.open < TOWN_HURT.ease) {   // the bodies loosen one after another, back to standing
      const all = [...parts.values()].filter(q => q.lasting), k = (H.t - H.open) / TOWN_HURT.ease; if (all.length > TOWN_AFTERMATH.length * (1 - k)) home(all[0]);
    } else for (const q of [...parts.values()]) if (q.lasting) home(q);
    if (H.t < TOWN_HURT.still || H.t - H.spoke < TOWN_HURT.gap || lines.length) return;
    const z = o.zip(); for (const h of TOWN_AFTERMATH as Hurt[]) { const c = h.say && !H.done.has('said:' + h.who) ? people().get(h.who) : null; if (!c || Math.hypot(z.x - c.p.root.position.x, z.z - c.p.root.position.z) > (h.near ?? 3)) continue;
      H.done.add('said:' + h.who); H.spoke = H.t; speak([h.say!]); for (const w of h.with ?? []) { const q = parts.get(w.who); if (q) { const was = q.deed; q.deed = { ...was, look: w.do.look, feel: w.do.feel }; gate(q.p).over(w.do.over ?? null, { blend: .5, speed: .6 }); setTimeout(() => { q.deed = was; if (parts.get(w.who) === q && was.over) gate(q.p).over(was.over, { loop: true, speed: .5, blend: .6 }); }, (w.do.secs ?? 4) * 1000); } } break; }
  }

  const api = {
    made(thing: TownThing) { if (hurt) return; if (who.withdraw()) { lines = []; log.push({ t: +now.toFixed(1), withdrawn: true }); } waiting = { thing, fresh: true, t: 0 }; },
    acted(thing: TownThing, a: string) {
      if (hurt) return; if (waiting && waiting.thing.id === thing.id) { waiting.act = a; waiting.thing = thing; return; }
      waiting = { thing, act: a, fresh: false, t: 0 };
    },
    /** `t`: the morning's seconds; `hush`: somebody else has the floor; `ask` false: nobody asks or does anything unasked (his page is in the wind) */
    tick(dt: number, t: number, x: { hush?: boolean; ask?: boolean; /** (task FW1) a scene has the court: nobody begins anything, no want lapses */ wait?: boolean } = {}) {
      clock += dt; now = t; hush = !!x.hush; holding = !!x.wait; if (holding) x = { ...x, ask: false };   // (task FW1)
      findBed(); bed?.tick(dt);
      if (hurt) tickHurt(dt);
      else {
        if (waiting && (waiting.t += dt) > TOWN_TIMES.merge && (!tellsWhen || tellsWhen()) /* (task FW1) */) { const m = waiting; waiting = null; answer(m); }
        if (hush && lines.length) { lines = []; who.withdraw(); }
        const z = o.zip(), P = list(); who.tick(now, dt, [z.x, z.z], P, { hush: hush || x.ask === false });
        const d = waiting || lines.length || x.ask === false || W.__vlGuide?.barking ? null : who.due(now, [z.x, z.z], P, { hush });
        if (d) { log.push({ t: +now.toFixed(1), turn: d.id, who: d.who, said: d.say?.length ?? 0 }); begin(d.who, d.do, null); for (const w of d.with ?? []) begin(w.who, w.do, null, w.do.wait ?? .4); speak(d.say ?? []); }
      }
      for (const q of [...parts.values()]) live(q, dt); tickFlying(dt); tickGift(); tickLines(dt);
    },
    /** the Warden is over the lake: nothing more of the morning; everybody is their owner's again */
    stop() { if (bed?.state === 'opening') bed.finish(); for (const c of people().values()) gate(c.p); lines = []; waiting = null; staged = null; tellsWhen = null; /* (task FW1) */ who.drop(now); for (const q of [...parts.values()]) { q.p.root.position.x = q.home.x; q.p.root.position.z = q.home.z; release(q); } },
    // ── (task FW1) for a scene of the run's own (run/first-ask.ts) ──
    /** somebody stands at `at`, turned to `face`, instead of at home, and is the scene's until `free` */
    stage(id: string, at: V2, face: V2, d: Deed) { if (!begin(id, d, null)) return false; staged = { id, rest: d }; const q = parts.get(id)!, r = q.p.root; r.position.x = at[0]; r.position.z = at[1]; r.rotation.y = Math.atan2(-(face[0] - at[0]), -(face[1] - at[1])); if (!r.getObjectByName(FOOT_SHADE)) r.add(footShade({ from: q.home })); q.from.copy(r.position); q.to.copy(r.position); live(q, 0); return true; },   // (task FW1)
    /** what they do now; and after it (else what they were at) */
    lead(id: string, d: Deed, rest?: Deed) { if (staged?.id !== id) return false; staged.rest = rest ?? (d.secs && d.secs > 1e6 ? d : staged.rest); return begin(id, d, null); },   // (task FW1)
    /** the scene has done with them: home, by `way` */
    free(id: string, way: V2[], d: Deed) { if (staged?.id !== id) return; staged = null; const q = parts.get(id); if (!q) return; const h = q.home; if (begin(id, { ...d, way: [...way, [h.x, h.z]] }, null)) { const n = parts.get(id)!; n.sent = true; n.trail = []; } },   // (task FW1)
    going(id: string) { const q = parts.get(id); return !!q && (q.stage === 'go' || q.stage === 'wait' && !!q.deed.way); }, acting(id: string) { const q = parts.get(id); return !!q && !(staged?.id === id && q.deed === staged.rest); },   // (task FW1)
    /** whoever a scene's lens is on: drawn however near it they stand (occluders.ts took them out as one in the way) */
    drawn(id: string, on: boolean) { const u = people().get(id)?.p.root.userData; if (u) if (on) u.shotSubject = true; else delete u.shotSubject; },   // (task FW1)
    where(id: string, out: T.Vector3) { const c = people().get(id); return c ? out.copy(c.p.root.position) : null; },   // (task FW1)
    /** a want asked for now, its line standing at least `secs`; or open without a word (something was made before anybody asked) */
    ask(id: string, secs: number) { const t = who.ask(id, now); if (!t) return false; log.push({ t: +now.toFixed(1), turn: t.id, who: t.who, said: t.say?.length ?? 0, staged: true }); staged ? api.lead(t.who, t.do) : begin(t.who, t.do, null); speak((t.say ?? []).map(l => ({ ...l, stands: secs }))); return true; },   // (task FW1)
    wants(id: string) { return !!who.ask(id, now, false); },   // (task FW1)
    turnNow(id: string) { const t = who.turn(id, now); if (!t || !people().has(t.who)) return false; log.push({ t: +now.toFixed(1), turn: t.id, who: t.who, said: t.say?.length ?? 0, staged: true }); begin(t.who, t.do, null); speak(t.say ?? []); return true; },   // (task FW1)
    /** a want met now by the reply that ends it (nobody made its last part) */
    whole(id: string) { const r = who.whole(id, now); if (!r) return false; log.push({ t: +now.toFixed(1), reply: r.id, staged: true }); begin(r.who, r.do, null); (r.with ?? []).forEach((w, i) => begin(w.who, w.do, null, .15 + i * .2)); speak(r.say ?? []); answeredAt = now; answeredBy = r.who; answeredWith = r.id; return true; },   // (task FW1)
    get answeredWith() { return answeredWith; }, get settled() { return who.settled; },   // (task FW1)
    get talking() { return lines.length > 0 || clock < spokeAt || !!W.__vlGuide?.barking; }, get open() { return who.open; }, get answeredAt() { return answeredAt; }, get answeredBy() { return answeredBy; }, set answerWhen(f: (() => boolean) | null) { tellsWhen = f; },   // (task FW1)
    /** somebody who came later, by the name the data has for them (`singer`) */
    join(id: string, p: RealPerson) { joined.push({ id, p }); castAt = -9; },
    /** a bell rung high up, for the whole court to hear (the high place): bodies only, one after another, whoever is not busy; not after the loss */
    rang() { if (hurt || hush || clock - rangAt < 12) return; rangAt = clock; log.push({ t: +now.toFixed(1), rang: true }); TOWN_BELL.forEach((b, i) => { if (!parts.has(b.who)) begin(b.who, b.do, null, .3 + i * .45); }); },
    /** her last line hangs: whatever was asked is let go */
    drop() { who.drop(now); },
    after() { if (!hurt) api.stop(); hurt = { t: 0, done: new Set(), spoke: -99, open: -1 }; bed?.finish(); },
    opened() { if (hurt && hurt.open < 0) hurt.open = hurt.t; },
    get facts() { return who.facts; },
    /** the loss has come and the bodies are still its own */
    get hurting() { return !!hurt; },
    /** nobody else of the street starts a line now */
    get quiet() { return hurt ? hurt.open < 0 || lines.length > 0 : /* (shut in with him nobody passes the time of day) */ hush || !!waiting || lines.length > 0 || !!who.open || holding /* (task FW1) */ || clock - spokeAt < 6; },
    /** somebody of the street has spoken by themselves (painted-life.ts) */
    heard(secs: number) { who.speaking(now + secs); },
    get busy() { return parts.size > 0 || lines.length > 0; },
    get kept() { return gift?.who ?? null; },
    /** (probes) */
    get log() { return log; },
    get state() { return { bed: bed ? { state: bed.state, t: +bed.t.toFixed(2), secs: +bed.secs.toFixed(2), flowers: bed.count } : null, now: +now.toFixed(1), hush, open: who.open, settled: who.settled, facts: who.facts, hurt: hurt ? { t: +hurt.t.toFixed(1), open: hurt.open } : null, people: [...people().keys()], at: Object.fromEntries([...people()].map(([id, c]) => [id, [+c.p.root.position.x.toFixed(2), +c.p.root.position.z.toFixed(2)]])), gift: gift ? { who: gift.who, at: gift.obj.getWorldPosition(new T.Vector3()).toArray().map(n => +n.toFixed(2)), ...(() => { const B = new T.Box3().setFromObject(gift.obj), d = B.getSize(new T.Vector3()), c = B.getCenter(new T.Vector3()), r = people().get(gift.who)!.p.root.position; return { size: +Math.max(d.x, d.y, d.z).toFixed(2), under: +(B.min.y - r.y).toFixed(2), out: +Math.hypot(c.x - r.x, c.z - r.z).toFixed(2) }; })() } : null,
      acting: [...parts.values()].map(q => ({ who: q.id, stage: q.stage, clip: q.p.acting?.name ?? null, over: q.p.overing ?? null, seat: q.seat, want: [q.deed.clip ?? null, q.deed.over ?? null], at: [+q.p.root.position.x.toFixed(2), +q.p.root.position.z.toFixed(2)] })) }; },
  };
  findBed(); (window as unknown as { __vlTown?: unknown }).__vlTown = api;
  return api;
}
export type TownLife = ReturnType<typeof buildTownLife>;
