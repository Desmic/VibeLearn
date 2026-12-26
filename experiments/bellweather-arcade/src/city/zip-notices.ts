// (task ZP1) Zip notices. He sees what was made, what opened, what failed, what was given to him and who is speaking, and his eyes
// rest on real places when nothing happens. Looks and gestures only: he says nothing here. What he shows is data
// (worlds/first-words-zip-notices.ts); this file hears the level's announcements (`on`), chooses, and acts it on his body.
//
// Who has him: nothing arbitrates looks and faces between the packages (the last caller wins), so this listener is the one who
// gives way. It stands in front of his body's calls (lookAt, feel, express, act, react), passes every call of the others through
// untouched, and remembers what they asked for. While somebody else holds his eyes, his face or his body it does not touch them,
// and when it is done it puts back what was there. (PROVISIONAL: a second, weaker look of ZM1's own would replace this.)
//
//   __vlZipNotices.notice(what, at)  something to notice from outside: his eyes go there (a name of NOTICE_MOMENTS shows that)
//   __vlZipNotices.hold(who)         he is held: everything of his is let go at once, and nothing is shown until every holder has
//                                    let go. Returns the function that lets go (called twice does nothing).
import * as T from 'three';
import { useClipFiles } from '../people/clip-library';
import type { ActOpts } from '../zip/zip-motion';
import { NOTICE_CLOSE, NOTICE_FILES, NOTICE_GAP, NOTICE_HANDS, NOTICE_HEARS, NOTICE_MADE, NOTICE_MARK, NOTICE_MOMENTS, NOTICE_OWN, NOTICE_PAGE, NOTICE_POOL, NOTICE_REST, NOTICE_STILL, type NoticeAct, type NoticeAnswer, type NoticeTurn } from '../worlds/first-words-zip-notices';
import { ZIP_IDLES } from '../worlds/zip-takes';   // (task ZT1)
import { STRIDE_SPEEDS } from '../worlds/first-words-stride';   // (task FT1 decides how fast he moves)

/** the part of a made thing this reads (play.ts Thing) */
export interface NoticedThing { word: string; kind: string; props: Record<string, number | undefined>; facts?: Record<string, number>; natures?: string[]; gone?: boolean;
  members?: { holder: T.Object3D; s?: { hi: number } }[] }
export interface Choice { id: string; time: 'first' | 'again' | 'glance'; turn: NoticeTurn | null }

/** which answer a making gets. Pure: the times each has been given are the caller's (`given`), and it is counted here.
 *  `act`: what was done to a thing already made; `low`: he is hurt, or has just stood beside a grave thing */
export function chooseNotice(t: NoticedThing, given: Map<string, number>, o: { act?: string; low?: boolean } = {}): Choice {
  if (t.natures?.includes(NOTICE_STILL.nature)) return { id: 'still', time: 'first', turn: { low: true, secs: NOTICE_STILL.secs, beats: [{ at: 0, feel: NOTICE_STILL.feel }] } };
  const fits = (a: NoticeAnswer) => (a.act ?? '') === (o.act ?? '') && ((!a.words && !a.kinds) || !!a.words?.includes(t.word.toLowerCase()) || !!a.kinds?.includes(t.kind)) && Object.entries(a.when ?? {}).every(([k, v]) => (t.props[k] ?? t.facts?.[k] ?? 0) >= v);
  const a = NOTICE_MADE.find(fits); if (!a) return { id: 'none', time: 'glance', turn: null };
  const n = given.get(a.id) ?? 0, turn = n === 0 ? a.first : n === 1 ? a.again ?? null : null;
  if (o.low && turn && !turn.low) return { id: a.id, time: 'glance', turn: null };   // (not counted: he owes it its answer)
  given.set(a.id, n + 1); return { id: a.id, time: !turn ? 'glance' : n ? 'again' : 'first', turn };
}

interface Rig { lookAt(w: T.Vector3 | null): void; pulse?(k?: number): void }
interface Body { feel(n: string | null, s?: number): void; express(n: string | null, s?: number): void; act(n: string | null, o?: ActOpts): void; react(n: string): void; unlock(id: string): void; body?: { skin?: { wave(c: T.Color, w: { speed?: number; width?: number; k?: number; fade?: number }): void } } | null; state(): { acting?: string | null } }
export interface ZipNoticesOpts {
  /** the level's announcements (src/level.ts, task SP1): `on(name, hear)` */
  on(name: string, hear: (told: any) => void): unknown;
  scene: T.Scene; camera: T.Camera; rig: Rig; body: Body;
  zip(): T.Vector3; zipYaw(): number;
  /** the letters standing on his open line now (0: open and empty; -1: shut); whether what stands there is a lone walking key; whether the microphone is on */
  typed(): number; lone?(): boolean; listening?(): boolean;
  /** a scene, the film or the title has him: nothing here is shown */
  busy(): boolean;
  /** a ring of words is open round him, and has the lens: only a moment that says so (`ring`) is shown */
  ring?(): boolean;
}

export function buildZipNotices(o: ZipNoticesOpts) {
  const R = NOTICE_REST, H = NOTICE_HEARS, holders = new Set<symbol>(), given = new Map<string, number>(), momentAt = new Map<string, { at: number; n: number }>(), log: string[] = [];
  let clock = 0, still = 0, speed = 0, hurt = false, riding = false, hushTill = -1, pageTill = -1, pageLoose = false, sharedAt = -1e9, lastMade: NoticedThing | null = null, madeAt = -1e9, side = 1, rides = 0, firstDone = false, wasBusy = false;
  const was = o.zip().clone(), v = new T.Vector3(), spot = new T.Vector3(), note = (s: string) => { log.push(`${clock.toFixed(2)} ${s}`); if (log.length > 200) log.shift(); };
  void useClipFiles(...NOTICE_FILES);

  // ── his body, with the others' calls passed through and remembered ──
  let mine = false;
  const raw = { look: o.rig.lookAt.bind(o.rig), feel: o.body.feel.bind(o.body), express: o.body.express.bind(o.body), act: o.body.act.bind(o.body), react: o.body.react.bind(o.body) };
  const theirs = { look: false, lookAt: -1e9, feel: null as string | null, face: false, bodyTill: -1 }, own = { look: false, feel: false, act: null as string | null, then: null as string | null, cut: -1 };
  o.rig.lookAt = w => { if (!mine) { theirs.look = !!w; theirs.lookAt = clock; if (w) own.look = false; } raw.look(w); };
  o.body.feel = (n, s) => { if (!mine) { theirs.feel = n; own.feel = false; } raw.feel(n, s); };
  o.body.express = (n, s) => { if (!mine) theirs.face = !!n; raw.express(n, s); };
  const taken = (n: string | null) => { if (mine) return; own.act = null; own.cut = -1; theirs.bodyTill = n ? clock + 3 : -1; };
  o.body.act = (n, a) => { taken(n); raw.act(n, a); };
  // (task FW1, JB1's walk) with the lens close to him his start bent him right out of the picture, two seconds of nothing but hair: then he backs away on his feet instead
  o.body.react = n => { taken(n); const c = NOTICE_CLOSE, w = c.instead[n]; if (w && o.camera.getWorldPosition(new T.Vector3()).distanceTo(o.zip()) < c.lens) raw.act(w, {}); else raw.react(n); };
  const by = (f: () => void) => { mine = true; try { f(); } finally { mine = false; } };
  /** somebody else's look, still standing (one left behind and never taken back is let lapse) */
  const looked = () => theirs.look && clock - theirs.lookAt < 12;

  /** where his head can be turned to: a place behind him is looked for over the shoulder, always the same one until he turns */
  function eyesTo(p: T.Vector3 | null, turn = H.turn) {
    if (looked()) { own.look = false; return; }
    if (!p) { if (own.look) { own.look = false; by(() => o.rig.lookAt(null)); } return; }
    const z = o.zip(), y = o.zipYaw(), f = Math.atan2(-Math.sin(y), -Math.cos(y)), dx = p.x - z.x, dz = p.z - z.z, rel = Math.atan2(Math.sin(Math.atan2(dx, dz) - f), Math.cos(Math.atan2(dx, dz) - f));
    if (Math.abs(rel) < 2.4) side = rel < 0 ? -1 : 1;
    if (Math.abs(rel) > turn) { const d = Math.max(1.5, Math.hypot(dx, dz)), a = f + side * turn; v.set(z.x + Math.sin(a) * d, p.y, z.z + Math.cos(a) * d); } else v.copy(p);
    own.look = true; by(() => o.rig.lookAt(v));
  }
  /** (let go of even while somebody else holds his face: they keep the face, and get back the feeling that was under it) */
  function feel(n: string | null, s = .5) { if (theirs.face && n) return; own.feel = !!n; by(() => o.body.feel(n ?? theirs.feel, s)); }
  function doAct(a: NoticeAct) {
    if (riding || speed > STRIDE_SPEEDS.walk / 3 || clock < theirs.bodyTill || (a.rise && !own.act)) return;
    own.act = a.clip; own.then = a.then ?? null; own.cut = a.secs ? clock + a.secs : -1;
    by(() => o.body.act(a.clip, { speed: a.speed, from: a.from, loop: a.loop, blend: .3, ...(a.then ? { then: a.then, thenOpts: { loop: true, blend: .3 } } : {}) }));
  }
  /** (only what is his to end: a making starts his casting hand without passing through here, and that one was cut) */
  const endAct = (blend = .45) => { if (own.act) { const on = o.body.state().acting; const his = on === own.act || on === own.then; own.act = null; own.cut = -1; if (his) by(() => o.body.act(null, { blend })); } };

  // ── one thing at a time ──
  type At = () => T.Vector3 | null;
  let now: { id: string; turn: NoticeTurn; at: At; t: number; shift: number; k: number; held: number; eyes: 'thing' | 'player' | 'down' | 'up' | 'free' | 'behind'; maker?: At } | null = null, listens = -1, heardOut = false, typedWas = 0, typedAt = -1e9;
  // (the player's letters: `heeds` his face is his listening one; `burst` its bright first moment; `besideTill` a look round in the middle of an answer)
  let talked = false, heeds = false, burst = false, burstAt = -1e9, litAt = -1e9, besideTill = -1; const keyLight = new T.Color(H.light);
  let owed: { id: string; at: At; till: number } | null = null, lostAt = 1e9, read = false, loneAt = -1e9;
  const I = ZIP_IDLES; let idleAt = -1, idleN = 0;   // (task ZT1)
  let rest: { id: string; at: At; till: number } | null = null, restNext = 0, restN = 0;
  const lens = () => o.camera.getWorldPosition(spot).setY(spot.y + H.up);
  function placeOf(t: NoticedThing): At { const at = new T.Vector3(); let has = false; return () => { const m = t.members?.[0]; if (m && !t.gone) { m.holder.getWorldPosition(at); at.y += Math.max(.15, Math.min(3, (m.s?.hi ?? 1) * m.holder.scale.y * .6)); has = true; } return has ? at : null; }; }
  /** everything of his is let go: his eyes, his face, his body as they were */
  function letGo() { now = null; rest = null; listens = -1; heeds = false; besideTill = -1; eyesTo(null); if (own.feel) feel(null, .6); endAct(.3); }
  function show(id: string, turn: NoticeTurn, at: At, shift = 0, maker?: At) { rest = null; listens = -1; besideTill = -1; if (heeds) { heeds = false; if (own.feel) feel(null, .3); } if (now) { endAct(.3); if (own.feel) feel(null, .3); } now = { id, turn, at, t: 0, shift, k: 0, held: 0, eyes: 'thing', maker }; note(`show ${id}`); }
  /** a letter reaches him: light goes out from his ring over the whole of him, large for the first of a line, a ripple for each after it */
  function felt(first: boolean) {
    if (clock < hushTill || (!first && clock - litAt < H.letterEvery)) return; litAt = clock; const w = first ? H.key : H.letter;
    o.body.body?.skin?.wave(keyLight, { ...w, k: w.k * (hurt ? H.hurt : 1) }); o.rig.pulse?.(first ? 1 : .4);
  }
  const free = () => !holders.size && !wasBusy && clock > pageTill;
  const low = () => hurt || clock < hushTill;
  function moment(id: string, at: At = () => null) {
    const m = NOTICE_MOMENTS[id] ?? NOTICE_MOMENTS.glance, w = momentAt.get(id) ?? { at: -1e9, n: 0 };
    if (!free() || (m.times !== undefined && w.n >= m.times) || (m.every !== undefined && clock - w.at < m.every) || (low() && !m.low && id !== 'glance' && id in NOTICE_MOMENTS)) return false;
    momentAt.set(id, { at: clock, n: w.n + 1 }); show(id, m, at); return true;
  }

  // ── what the level tells ──
  const on = o.on;
  on('said', () => { listens = -1; heardOut = true; });
  // `by`: where its maker stands, when it is not his (Mira makes things too): he is the guest then. No gesture of his own to wait for, and he looks round at them
  on('made', ({ thing, by: maker }: { thing: NoticedThing; by?: At }) => {
    const close = clock - madeAt < NOTICE_GAP; madeAt = clock; lastMade = thing; if (!free()) return;
    const at = placeOf(thing), grave = !!thing.natures?.includes(NOTICE_STILL.nature), big = (thing.members?.length ?? 1) > 2 || ['bridges', 'climbs', 'blocks'].includes(thing.kind);
    // the first thing of all has the run's own delight, and a lens that comes round to both of them: he looks up from it into the lens
    if (!maker && !firstDone && !grave && !hurt) { firstDone = true; sharedAt = clock; show('first', { secs: 6, beats: [{ at: 3.3, eyes: 'player' }] }, at); return; }
    if (!maker) firstDone = true;
    const c = close && !grave ? null : chooseNotice(thing, given, { low: low() });
    if (grave) hushTill = clock + NOTICE_STILL.hush;
    if (!c?.turn) { show(`glance ${thing.word}`, { secs: 2.4, beats: [] }, at); return; }
    show(`${c.id} ${c.time} ${thing.word}`, c.turn, at, grave || maker ? NOTICE_HANDS.act : big ? NOTICE_HANDS.big : NOTICE_HANDS.small, maker);
  });
  on('acted', ({ thing, act }: { thing: NoticedThing; act: string }) => {
    if (!free() || act === 'ride') return; if (thing.natures?.includes(NOTICE_STILL.nature)) { show('still', { secs: 3, beats: [] }, placeOf(thing)); return; }
    const c = chooseNotice(thing, given, { act, low: low() }); show(`${c.id} ${c.time} ${thing.word}`, c.turn ?? { secs: 2.4, beats: [] }, placeOf(thing), NOTICE_HANDS.act);
  });
  on('lost', () => { letGo(); owed = null; hurt = true; lostAt = clock; given.clear(); });
  on('regained', () => { hurt = false; });
  on('voiceBack', () => { hurt = false; });
  on('firstAloud', () => { o.body.unlock(NOTICE_MARK); });
  on('met', () => { if (!now) moment('given'); });
  on('heard', () => { moment('given'); });
  on('step', () => { if (!wasBusy) letGo(); owed = null; wasBusy = true; });   // (a scene: the play's clock stands, so it is told here; the first tick after it finds him free)
  on('pageLoose', () => { letGo(); pageLoose = true; });   // (his eyes are on the page: the play moves them each tick; his face and body may still answer what they make to catch it)
  on('pageCaught', () => { pageLoose = false; moment('caught'); });
  on('sealMeets', ({ at }: { at: T.Vector3 }) => { const p = at.clone(); if (now && !now.turn.ring) letGo(); moment('again', () => p); });   // (the Warden's stone has spoken to him)
  on('pageRead', () => { pageLoose = false; owed = null; read = true; letGo(); pageTill = clock + NOTICE_PAGE; });
  on('tried', ({ thing }: { thing?: NoticedThing }) => { moment('tried', thing ? placeOf(thing) : undefined); });
  on('solved', ({ thing }: { thing?: NoticedThing }) => { sharedAt = -1e9; moment('solved', thing ? placeOf(thing) : undefined); });
  on('crossed', () => { moment('crossed'); });
  on('rideBegan', () => { letGo(); riding = true; if (o.body.state().acting && clock >= theirs.bodyTill - 2.7) by(() => o.body.act(null, { blend: .25 }));   // (what was still going on on the ground: he jumped for joy all the way round on the cloud, afraid)
    moment(rides++ ? 'ride' : 'rideFirst'); });
  on('rideEnded', ({ why }: { why?: string }) => { riding = false; letGo(); if (why !== 'scene') moment('rideDone'); });
  on('leaving', () => { owed = null; letGo(); });
  on('playTick', ({ dt }: { dt: number }) => tick(dt));

  /** how far off his nose a place is (rad) */
  const offNose = (x: number, q: number) => { const z = o.zip(), y = o.zipYaw(), a = Math.atan2(x - z.x, q - z.z) - Math.atan2(-Math.sin(y), -Math.cos(y)); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
  /** a real place to rest his eyes on, that he can see from where he stands and how he faces */
  function restOn(): { id: string; at: At } | null {
    const z = o.zip(), off = offNose;
    for (let i = 0; i < R.order.length; i++) { const id = R.order[(restN + i) % R.order.length];
      if (id === 'wall') { let best = 9, bz = 0; for (let q = -R.wall.spread; q <= R.wall.spread; q += 20) { const d = Math.abs(off(R.wall.x, z.z + q) - .35); if (d < best) { best = d; bz = z.z + q; } } if (best < R.reach - .35) { restN += i + 1; const at = new T.Vector3(R.wall.x, R.wall.up, bz); return { id, at: () => at }; } }
      if (id === 'made' && lastMade && !lastMade.gone) { const at = placeOf(lastMade), p = at(); if (p && off(p.x, p.z) < R.reach) { restN += i + 1; return { id, at }; } }
      if (id === 'tree') { const im = o.scene.getObjectByName(R.tree.name) as T.InstancedMesh | undefined; if (!im?.isInstancedMesh) continue; if (!im.boundingSphere) im.computeBoundingSphere();
        const at = im.boundingSphere!.center.clone().applyMatrix4(im.matrixWorld); if (off(at.x, at.z) < R.reach) { restN += i + 1; return { id, at: () => at }; } } }
    return null;
  }

  function tick(dt: number) {
    if (!(dt > 0)) return; clock += dt; const z = o.zip(), step = Math.hypot(z.x - was.x, z.z - was.z); speed += (step / dt - speed) * Math.min(1, dt * 12); was.copy(z); still = speed < .2 || riding ? still + dt : 0;
    const busy = o.busy() || (!!o.ring?.() && !now?.turn.ring); if (busy && !wasBusy) { if (now?.turn.owed && !own.act) owed = { id: now.id, at: now.at, till: clock + now.turn.owed }; letGo(); } wasBusy = busy; if (busy) return;
    if (holders.size || clock < pageTill) return;
    if (own.cut > 0 && clock >= own.cut && !(now && now.k < now.turn.beats.length && now.turn.beats[now.k].act && now.turn.beats[now.k].at + now.shift - now.t < .1 + dt)) endAct();
    if (own.act && speed > STRIDE_SPEEDS.walk * .4) { own.act = null; own.cut = -1; }   // (his feet have taken his body back)
    // the player speaks: he turns his head and waits
    const n = o.typed(); let letter = false; if (n !== typedWas) { if (typedWas >= 0 && n >= 0) { typedAt = clock; letter = n > typedWas; if (!typedWas && n === 1) loneAt = clock; } typedWas = n; }   // (a letter, a tapped word, a swipe, a paste: all are the player. A line that opens with words already on it is nobody)
    const stepKey = n === 1 && clock - loneAt < H.lone && !!o.lone?.(); if (stepKey) letter = false;
    const talking = (n >= H.letters && !stepKey && clock - typedAt < H.pause) || !!o.listening?.(); if (!talking || pageLoose) { listens = -1; heardOut = false; }
    const began = talking && !talked; talked = talking; if (began || letter) felt(began);
    // he is in the middle of showing something: a mere glance is dropped for the player; anything more goes on, and he looks round at them out of it
    if (began && now && clock >= hushTill) { if (now.turn.beats.length) besideTill = clock + H.beside; else { note(`cut ${now.id}`); now = null; if (own.feel) feel(null, .3); } note('feels a key'); }
    if (owed && !now) { const w = owed; if (clock > w.till) owed = null; else if (still > .3 && !talking) { owed = null; show(w.id, NOTICE_MOMENTS[w.id], w.at); } }
    if (now?.turn.leave && speed > STRIDE_SPEEDS.walk * .4) { note(`left ${now.id}`); now = null; eyesTo(null); if (own.feel) feel(null, .6); }
    if (now) {
      const N = now, S = STRIDE_SPEEDS, next = N.turn.beats[N.k], waits = !!N.turn.waits && !!next?.act && N.t >= next.at + N.shift && speed > S.walk / 3 && N.held < N.turn.waits; if (waits) N.held += dt; else N.t += dt * (N.turn.beats.length ? 1 : 1 + Math.max(0, Math.min(1, (speed - S.walk) / (S.run - S.walk))));   // (a plain glance is half as long at a run)
      while (!waits && now === N && N.k < N.turn.beats.length && N.t >= N.turn.beats[N.k].at + (N.turn.beats[N.k].act || N.k ? N.shift : Math.min(N.shift, .5))) { const b = N.turn.beats[N.k++];
        if (b.feel) feel(b.feel, .45); if (b.act) doAct(b.act); if (b.eyes === 'player') { if (N.maker) { /* (to whoever made it, as often as they do) */ } else if (clock - sharedAt < H.share && N.id !== 'first' && !N.turn.always /* (task FW1) */) continue; else sharedAt = clock; } if (b.eyes) N.eyes = b.eyes; }
      const p = N.at(), y = o.zipYaw();
      if (clock < besideTill) eyesTo(lens(), H.round); else eyesTo(N.eyes === 'player' ? (N.maker ? N.maker() ?? p : lens()) : N.eyes === 'free' ? null : N.eyes === 'down' ? spot.set(z.x - Math.sin(y) * .9, z.y + (riding ? -2 : .1), z.z - Math.cos(y) * .9) : N.eyes === 'behind' ? spot.set(z.x + Math.sin(y) * 3, z.y + 1.4, z.z + Math.cos(y) * 3) : p && N.eyes === 'up' ? spot.copy(p).setY(p.y + 1.2) : p);
      if (N.t > N.turn.secs + N.shift) { note(`done ${N.id}`); now = null; eyesTo(null); if (own.feel) feel(null, 1); endAct(); restNext = clock + R.between[0]; }
      return;
    }
    if (talking && !pageLoose && !heardOut) { if (listens < 0) { listens = clock; rest = null; heeds = true; burst = !low() && clock - burstAt > H.again; if (burst) burstAt = clock; if (clock >= hushTill) feel(burst ? 'surprise' : 'curiosity', .12); note('listens'); }
      if (burst && clock - listens > H.burst) { burst = false; feel('curiosity', .35); }
      if (clock - listens < H.most) { eyesTo(lens(), H.round); return; } heardOut = true; }
    if (heeds) { heeds = false; burst = false; if (own.feel) feel(null, .6); }
    // himself, given back by the pool; and, after the loss, his own hands
    if (!pageLoose && !riding && !looked() && still > NOTICE_POOL.after && !low()) { const P = NOTICE_POOL, x = Math.max(P.x[0], Math.min(P.x[1], z.x)), q = Math.max(P.z[0], Math.min(P.z[1], z.z)), d = Math.hypot(x - z.x, q - z.z);
      if (d > .05 && d < P.near && offNose(x, q) < P.off) { const w = new T.Vector3(x + (x - z.x) / d * .35, P.y, q + (q - z.z) / d * .35); if (moment('mirror', () => w)) return; } }
    if (hurt && read && !pageLoose && !riding && !looked() && still > NOTICE_OWN.after && clock - lostAt > NOTICE_OWN.since && moment('hands')) return;
    // (task ZT1) nothing to do: a small act of his own. Not hurt, not looked at, not while a line is being said to him or a thing he made is new
    if (still === 0 || (window as unknown as { __vlMira?: { floor: boolean } }).__vlMira?.floor) idleAt = -1;   // (task ST1, GW1225-11) nor while Mira is with him: after the catch he sat down on the ground as she came with her page, and from afar it read as a fall
    if (idleAt < 0) idleAt = clock + I.after;
    if (clock > idleAt && still > I.after && !hurt && !low() && !pageLoose && !riding && !looked() && !theirs.face && !talking && clock - typedAt > I.after && clock - madeAt > I.after && clock > theirs.bodyTill) {   // (task ZT1)
      const pick = I.acts.map((_, i) => I.acts[(idleN + i) % I.acts.length]).find(a => still > (a.still ?? 0) && (!a.made || firstDone));   // (task ZT1)
      if (pick) { idleN = I.acts.indexOf(pick) + 1; idleAt = clock + pick.turn.secs + I.gap[0] + Math.random() * (I.gap[1] - I.gap[0]); eyesTo(null); show(pick.id, pick.turn, () => null); return; } }   // (task ZT1)
    // an ordinary pause
    if (rest) { if (clock > rest.till || still === 0) { rest = null; eyesTo(null); restNext = clock + R.between[0] + Math.random() * (R.between[1] - R.between[0]); } else eyesTo(rest.at()); return; }
    if (own.look) eyesTo(null);
    if (pageLoose || still < R.after || clock < restNext || looked() || riding) return;
    const s = restOn(); restNext = clock + 1; if (!s) return; note(`rests on ${s.id}`);
    if (s.id === 'wall' && !low() && moment('firstWall', s.at)) return;
    rest = { ...s, till: clock + R.look[0] + Math.random() * (R.look[1] - R.look[0]) };
  }

  const api = {
    notice(what: string, at?: T.Vector3 | null) { const p = at ? at.clone() : null; return moment(what, () => p); },
    hold(who: string) { const h = Symbol(who); letGo(); holders.add(h); note(`held by ${who}`); return () => { if (holders.delete(h)) note(`let go by ${who}`); }; },
    /** (probes) */
    get state() { return { clock: +clock.toFixed(2), showing: now?.id ?? null, eyes: now && clock < besideTill ? 'player' : now?.eyes ?? (listens >= 0 && !heardOut ? 'player' : rest?.id ?? null), look: own.look, feel: own.feel, act: own.act, held: [...holders].map(h => h.description), theirs: { ...theirs, look: looked() }, hurt, still: +still.toFixed(1), owed: owed?.id ?? null }; },
    get log() { return log.slice(); },
    dispose() { letGo(); Object.assign(o.rig, { lookAt: raw.look }); Object.assign(o.body, { feel: raw.feel, express: raw.express, act: raw.act, react: raw.react }); },
  };
  (window as unknown as { __vlZipNotices?: typeof api }).__vlZipNotices = api;
  return api;
}
export type ZipNotices = ReturnType<typeof buildZipNotices>;
