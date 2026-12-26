// (task JG1, the whole file) The leap in the first level: src/kit/leap.ts and src/kit/leap-ask.ts joined to the walk, the ground, his body and the lens.
// Nothing imports it until its lines are in src/main.ts (tools/probes/jg1-wire.py has them).
// Address: leap=0 off; leapthumb=both|flick|edge|second; leapkeys=space|walk|own; leapwing=both|flakes|scarf; leapfeel=height:1.4,glide.sink:.9 (any of LEAP_FEEL)
import { onZipChest } from '../zip-chest';   // (task ZP1, G-WORDS-1)
import * as T from 'three';
import { buildLeap, buildGround, type LeapFeel, type LeapMoment } from '../kit/leap';
import { createLeapAsk, type KeyWay, type ThumbWay } from '../kit/leap-ask';
import { useClipFiles } from '../people/clip-library';
import type { LeapWorld } from '../kit/leap';
import { LEAP_BAR /* (task ST1) */, LEAP_BODY, LEAP_CALM, LEAP_COURT, LEAP_FEEL, LEAP_FLOOR, LEAP_HOLDS, LEAP_HOME, LEAP_POSTS, LEAP_RAILS } from '../worlds/first-words-leap';
import { OA_BEDS, OA_BED_SOIL /* (task ST1) */ } from '../worlds/first-words-city';
import { STRIDE_SPEEDS } from '../worlds/first-words-stride';
import { bareGround, onStone } from './bare-isle';   // (task ST1, W1226-ST4-02)

type Near = (x: number, z: number, R: number) => { circles: { x: number; z: number; r: number }[]; fill?: { x: number; z: number; r: number }[]; boxes: { minX: number; maxX: number; minZ: number; maxZ: number }[]; regions: { x: number; z: number; r: number }[] };
interface W { __vlPlay?: { phase: string; problems?: { id: string; solved: boolean }[]; things?: { at: number[] }[]; blocks?: [string, number, number, number][] }; __vlRun?: { phase: string }; __vlFilm?: { playing: boolean }; __vlShell?: { shut: boolean; centre: T.Vector3; radius: number }; __vlDream?: { line: { isOpen: boolean } }; __vlWheel?: { busy: boolean };
  __vlZipV3?: { act(n: string | null, o?: object): void; state(): { acting?: string | null } /* (task ST1) */ }; __vlZipNotices?: { hold(w: string): () => void }; __vlHands?: { held(b: number): number }; __vlHigh?: { ground: { top(x: number, z: number, feet: number): number | null; free(x: number, z: number, feet: number): boolean; roof(x: number, z: number, feet: number): number | null } }; __vlExtraFloor?: (x: number, z: number) => number | null; __vlLeapTurned?: (by: 'dark' | 'gap' | 'edge', at: { x: number; y: number; z: number }) => void; __vlLeap?: unknown; __vlLeapMoment?: (what: LeapMoment, hard: number) => void }

/** half a fresh letter's height (m): src/kit/letter-blocks.ts */
const LETTER = .28;
export function buildLeapPlace(o: { scene: T.Scene; camera: T.PerspectiveCamera; zip: T.Object3D; contact: T.Object3D; near: Near; standY: () => number; feetOff: number; walk: number; stick: () => { x: number; y: number } | null; free: () => boolean; look: (dx: number, dy: number) => void }) {
  const q = new URLSearchParams(location.search), w = window as unknown as W; if (q.get('leap') === '0') return null;
  const feel: LeapFeel = structuredClone(LEAP_FEEL); for (const p of (q.get('leapfeel') ?? '').split(',').filter(Boolean)) { const [k, v] = p.split(':'), ks = k.split('.'); let f = feel as unknown as Record<string, unknown>; for (const s of ks.slice(0, -1)) f = f[s] as Record<string, unknown>; f[ks[ks.length - 1]] = Number(v); }
  feel.glide.speed = Math.max(feel.glide.speed, STRIDE_SPEEDS.run);   // (opening never brakes a running Zip)
  const thumb = (q.get('leapthumb') ?? 'both') as ThumbWay, keys = (q.get('leapkeys') ?? 'space') as KeyWay, wing = q.get('leapwing') ?? 'both';
  const done = (id: string) => !!w.__vlPlay?.problems?.find(p => p.id === id)?.solved, problemsOn = () => w.__vlPlay?.phase === 'words';
  let regions: { x: number; z: number; r: number }[] | null = null; const discs = () => (regions ??= o.near(1e6, 1e6, .1).regions);
  // (task ST1, W1226-ST4-02) the ground he leaps from: the court, or the bare isle's stone while he stands on it, with the stone's own top and the round he may walk
  let isle: { spot: NonNullable<ReturnType<typeof bareGround>> /* (task ST1) */; floor: number; ground: ReturnType<typeof buildGround> } | null = null; const floor = () => isle?.floor ?? LEAP_FLOOR;
  // tops that are somebody else's: the letters he walks over (main lifts his ground where he is), the high place (HP1), a bridge or another floor laid for now (RD1: its height, or null)
  const own: NonNullable<LeapWorld['under']> = (x, z, feet) => { const h = o.standY() + o.feetOff; return !leap.up && Math.abs(h - floor()) > .02 /* (task ST1, BACK-3) a floor laid under him counts below the court's height too: a sagging span */ && h <= feet + .01 && Math.hypot(x - o.zip.position.x, z - o.zip.position.z) < .35 ? h : null; };
  // the letters lying about: on foot the play lifts him on to one (`own`), in the air he comes down on them himself (read once a frame)
  let letters: [string, number, number, number][] = []; const onLetter = (x: number, z: number, feet: number) => { let t: number | null = null; if (leap.up || onTop) for (const [, bx, by, bz] of letters) { const h = Math.max(.08, Math.min(LETTER, by - floor())); /* (task ST3) half of this letter: a long word's are smaller, and he stood .11 m over them */ if (by + h <= feet + .01 && Math.abs(x - bx) < h * 1.24 && Math.abs(z - bz) < h * 1.24) t = Math.max(t ?? -1e9, by + h); } return t; };
  const tops = (x: number, z: number, feet: number) => { let t = own(x, z, feet); for (const h of [onLetter(x, z, feet), w.__vlHigh?.ground.top(x, z, feet), w.__vlExtraFloor?.(x, z)]) if (h !== null && h !== undefined && h <= feet + .01) t = Math.max(t ?? -1e9, h); return t; };
  // (task ST1, A1) the morning's low rail across the arch: on foot its solid stops him, in the air only its own height does. Whoever comes over it is not set down behind it
  // (he could not walk out, and the door shuts there): the wind that guards the edge takes him back into the court, sooner than past the open rails
  const rail = () => (w as { __wl2?: { wayDoor: { railed: { box: { minX: number; maxX: number; minZ: number; maxZ: number }; top: number } | null } } }).__wl2?.wayDoor.railed ?? null;
  const overRail = (x: number, z: number, feet: number, r: number, h: number) => { const R = rail(); return !!R && feet < LEAP_FLOOR + h && x > R.box.minX - r && x < R.box.maxX + r && z > R.box.minZ - r && z < R.box.maxZ + r; };
  const court = buildGround({
    floor: LEAP_FLOOR, rects: [LEAP_COURT], discs, solids: (x, z, R) => { const s = o.near(x, z, R), b = rail()?.box; return b ? { ...s, boxes: s.boxes.filter(k => k !== b) } : s; } /* (task ST1) */, posts: LEAP_POSTS, ...LEAP_BODY, home: LEAP_HOME,
    low: [...LEAP_RAILS, ...OA_BEDS.map(b => ({ x: [Math.max(-9, b.x[0]), b.x[1]] as [number, number], z: [b.z[0], b.z[1]] as [number, number], top: LEAP_FLOOR + b.h + OA_BED_SOIL /* (task ST1, G-CONTACT-4) */ }))],
    more: { top: tops, free: (x, z, feet) => !overRail(x, z, feet, LEAP_BODY.body, rail()?.top ?? 0) /* (task ST1) */ && (w.__vlHigh?.ground.free(x, z, feet) ?? true) },
    holds: () => problemsOn() ? LEAP_HOLDS.filter(h => !done(h.until)) : [], calm: () => LEAP_CALM.filter(c => done(c.until)),
    roof: (x, z, feet) => { const s = w.__vlShell; if (!s?.shut) return w.__vlHigh?.ground.roof(x, z, feet) ?? null; const d = Math.hypot(x - s.centre.x, z - s.centre.z), R = s.radius; return d < R ? LEAP_FLOOR + Math.max(0, Math.sqrt(R * R - d * d) - 1.1) : LEAP_FLOOR; },
  });
  // (task ST1, W1226-ST4-02) whoever asks about the ground is told of the one he is on
  const on = () => isle?.ground ?? court, world: typeof court = { get floor() { return on().floor; }, outside: (x, z) => on().outside(x, z), near: (x, z, f, px, pz) => on().near(x, z, f, px, pz), under: (x, z, f) => on().under(x, z, f), free: (x, z, f) => on().free(x, z, f), roof: (x, z, f) => on().roof?.(x, z, f) ?? null, wind: (x, z, f) => on().wind?.(x, z, f) ?? null, shore: (x, z) => on().shore?.(x, z) ?? null, ahead: (x, z, f, vx, vz) => on().ahead?.(x, z, f, vx, vz) ?? null /* (task ST1) */ };
  function ground() {
    const spot = onStone.on ? bareGround(o.zip.position) ?? isle?.spot ?? null /* (task ST1, LEAP-1) out over the water he is still that stone's, or he stood on air */ : null; if ((isle?.spot ?? null) === spot) return; const b = spot?.bounds, x = b ? (b[0] + b[1]) / 2 : 0, z = b ? (b[2] + b[3]) / 2 : 0, disc = b ? (regions = null, discs().find(d => Math.hypot(d.x - x, d.z - z) < .5)) : undefined; if (spot && !disc) return;
    isle = spot ? { spot, floor: spot.y, ground: buildGround({ floor: spot.y, rects: [], discs: () => [disc!], solids: (px, pz, R) => o.near(px, pz, R), ...LEAP_BODY, home: LEAP_HOME, low: [], more: { top: tops, free: () => true } }) } : null; leap.down(floor(), o.zip.position); onTop = false;
  }
  // (task ST1) up on a rail's top and pushed at something that stops him (the arch's stone side, a bed's own wall, a post): he goes along the top to the nearest spot from which
  // that push takes him down; where there is none he hops down over it, to the nearest ground that way. Nobody is held up there
  const RAIL = LEAP_RAILS.map(r => ({ ...r, x: [r.x[0] - .12, r.x[1] + .12], z: [r.z[0] - .12, r.z[1] + .12] })); let heldT = 0;
  function offRail(step: number, dt: number, s: number, ok: (x: number, z: number) => boolean) {
    const z = o.zip.position, on = (x: number, y: number) => RAIL.some(r => Math.abs(r.top - s) < .02 && x > r.x[0] && x < r.x[1] && y > r.z[0] && y < r.z[1]); if (!on(z.x, z.z)) return;
    const l = Math.hypot(st.push.x, st.push.z) || 1, ux = st.push.x / l, uz = st.push.z / l, spot = (r: number, d: number): [number, number] => [z.x + ux * r - uz * d, z.z + uz * r + ux * d];
    for (let r = .08; r < 1.3; r += .08) for (const d of [r, -r]) if ([0, .15, .3, .5].every(a => { const [x, y] = spot(a, d); return world.under(x, y, s + feel.step) !== null && world.outside(x, y).d <= 0 && ok(x, y); })) { const [x, y] = spot(0, Math.sign(d) * Math.min(step, r)); z.x = x; z.z = y; return; }
    if (on(...spot(.5, 0)) || (heldT += dt) < .2) return;   // (what stops him along the rail only stops him)
    let best = 1e9, to: [number, number] | null = null;
    for (const clear of [true, false]) {   // (with nothing tall on the way, else over it: shut in between planters)
      for (let r = .5; r < (clear ? 4 : 6); r += .25) for (let d = clear ? -1.5 : -3; d <= (clear ? 1.5 : 3); d += .3) { const c = r + Math.abs(d); if (c >= best) continue; const [x, y] = spot(r, d), u = world.under(x, y, Math.max(s - .2, floor() + .55)); if (u === null || !world.free(x, y, u) || world.outside(x, y).d > 0) continue; if (!clear || [.25, .5, .75].every(k => world.free(z.x + (x - z.x) * k, z.z + (y - z.z) * k, s + .7))) { best = c; to = [x, y]; } }
      if (to) break;
    }
    if (to) { heldT = 0; leap.bring(to[0], to[1], .45 + best * .12); }
  }
  const V = () => w.__vlZipV3, log: { t: number; what: string; at: number[] }[] = []; let clock = 0, gust = 0, letGo: (() => void) | null = null, lean = '';
  const act = (n: string, opts: object) => V()?.act(n, opts);
  const leap = buildLeap({ feel, world, stand: LEAP_FLOOR, onMoment(what, hard) {
    log.push({ t: +clock.toFixed(2), what, at: [o.zip.position.x, o.zip.position.y + o.feetOff, o.zip.position.z].map(v => +v.toFixed(2)) }); if (log.length > 400) log.shift(); w.__vlLeapMoment?.(what, hard);
    if (what === 'turned') { gust = 1; const p = o.zip.position; w.__vlLeapTurned?.(problemsOn() && !done('dark') && p.z < -1 && p.z > -9 ? 'dark' : !done('gap') && p.z < -11.5 && p.z > -20 ? 'gap' : 'edge', { x: p.x, y: p.y + o.feetOff, z: p.z }); return; }
    if (what !== 'land') letGo ??= w.__vlZipNotices?.hold('leap') ?? null;
    if (what === 'rise') act('LeapUp', { hold: true, blend: .07, speed: 1.35 }); else if (what === 'glide') { lean = 'LeapGlide'; act(lean, { hold: true, loop: true, blend: .22 }); } else if (what === 'fall') act('LeapFall', { hold: true, loop: true, blend: .2 });
    else { letGo?.(); letGo = null; if (st.going && hard < .5) act('LeapLandRun', { blend: .06 }); else act('LeapLand', { blend: .06, speed: 1.7 - hard * .7 }); }
  } });
  const st = { push: { x: 0, z: 0 }, going: false };
  const may = () => o.free() && w.__vlRun?.phase !== 'scene' && !w.__vlFilm?.playing && !w.__vlDream?.line.isOpen && !w.__vlWheel?.busy;
  // a press that begins on a letter, a made thing or himself is theirs, not a leap's (52 px round where it stands on the screen)
  const at = new T.Vector3(), onThing = (x: number, y: number) => { const near = (px: number, py: number, pz: number) => { at.set(px, py, pz).project(o.camera); return at.z < 1 && Math.hypot((at.x + 1) / 2 * innerWidth - x, (1 - at.y) / 2 * innerHeight - y) < 52; }, z = o.zip.position;
    if (x < innerWidth * .46 && y > innerHeight * .56) return true;   // (the stick's own corner, .stick-zone in style.css: after a key it is hidden until this very touch, which is the walking thumb's)
    return near(z.x, z.y + .75, z.z) || near(z.x, z.y + .3, z.z) || onZipChest(x, y, z, o.camera, document.documentElement, 52) /* (task ZP1, G-WORDS-1) the light he wears is his line's, however close the lens */ || !!w.__vlPlay?.blocks?.some(b => near(b[1], b[2], b[3])) || !!w.__vlPlay?.things?.some(t => near(t.at[0], t.at[1] + .3, t.at[2])); };
  const ask = createLeapAsk({ stick: o.stick, may, onThing, air: () => leap.up, going: () => st.going || leap.up, ahead: () => world.near(o.zip.position.x, o.zip.position.z, leap.pose.stand, st.push.x, st.push.z), thumb, keys, look: o.look, pad: { button: 3, held: b => w.__vlHands?.held(b) ?? 0 } });
  void useClipFiles('zipLeap');

  // ── what opens (three ideas; leapwing=) ──
  const look = buildWing(o.scene, o.zip, wing);
  // ── the wind made visible: petals that go its way ──
  const N = 70, petals = new T.InstancedMesh(new T.PlaneGeometry(.075, .045), new T.MeshBasicMaterial({ color: '#ffd3dc', side: T.DoubleSide, transparent: true, opacity: .9 }), N), P = Array.from({ length: N }, (_, i) => ({ p: new T.Vector3(), life: -i / N * 1.4, s: i * 1.7 })), m4 = new T.Matrix4(), e = new T.Euler(), qt = new T.Quaternion(), one = new T.Vector3(), v = new T.Vector3();
  petals.frustumCulled = false; petals.visible = false; o.scene.add(petals); let petalK = 0;
  // streaks of it, long and thin, along the way it blows; both are there before it takes him: they look ahead along his glide
  const S = 26, streaks = new T.InstancedMesh(new T.PlaneGeometry(.022, 1), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, transparent: true, opacity: .42, depthWrite: false }), S), Z = Array.from({ length: S }, (_, i) => ({ p: new T.Vector3(), life: -i / S * .9 })), up = new T.Vector3(0, 1, 0), way = new T.Vector3(); streaks.frustumCulled = false; streaks.visible = false; o.scene.add(streaks);
  const AHEAD = 4.5; let windX = 0, windZ = 0;
  function streak(dt: number, ax: number, az: number) {
    streaks.visible = petalK > .02; if (!streaks.visible) return; const y = o.zip.position.y;
    Z.forEach((a, i) => { a.life += dt; if (a.life > .9) { a.life = Math.random() * .1; a.p.set(ax + (Math.random() - .5) * 6, y - 1 + Math.random() * 3.4, az + (Math.random() - .5) * 6); }
      const f = a.life <= 0 ? null : gust > 0 ? { x: leap.pose.vx * 1.5, z: leap.pose.vz * 1.5, up: .6 } : world.wind!(a.p.x, a.p.z, a.p.y + o.feetOff), s = f ? Math.hypot(f.x, f.z) : 0; if (f && s > .5) { a.p.x += f.x * dt; a.p.z += f.z * dt; a.p.y += f.up * dt * .4; way.set(f.x, f.up * .4, f.z).normalize(); }
      const k = s > .5 ? petalK * Math.max(0, Math.sin(Math.PI * Math.min(1, a.life / .9))) : 0; streaks.setMatrixAt(i, m4.compose(a.p, qt.setFromUnitVectors(up, way), one.set(k, k * (.35 + s * .16), 1))); }); streaks.instanceMatrix.needsUpdate = true;
  }
  function blow(dt: number) {
    const z = o.zip.position, l = Math.hypot(leap.pose.vx, leap.pose.vz), go = (leap.state === 'glide' || leap.state === 'bring') && l > .5 ? AHEAD / l : 0, ax = z.x + leap.pose.vx * go, az = z.z + leap.pose.vz * go, here = leap.up ? world.wind!(z.x, z.z, z.y + o.feetOff) : null, front = go ? world.wind!(ax, az, z.y + o.feetOff) : null, w1 = [here, front].find(f => f && Math.hypot(f.x, f.z) > .5);
    const e1 = Math.min(1, dt * 5); windX += ((here?.x ?? 0) - windX) * e1; windZ += ((here?.z ?? 0) - windZ) * e1; streak(dt, w1 === here ? z.x : ax, w1 === here ? z.z : az);
    gust = Math.max(0, gust - dt / 1.4);   // (it has turned him: for a breath everything loose goes with him)
    const near = gust > 0 || !!w1 || (leap.up && world.outside(z.x, z.z).d > .15); petalK += ((near ? 1 : 0) - petalK) * Math.min(1, dt * 3); petals.visible = petalK > .02; if (!petals.visible) return;
    const W0 = world.wind!(z.x, z.z, z.y);
    P.forEach((a, i) => { a.life += dt;
      if (a.life > 1.5) { a.life = Math.random() * .3; const d = W0 && (W0.x || W0.z) ? v.set(-W0.x, 0, -W0.z).normalize().multiplyScalar(2.5) : v.set(0, 0, 0); a.p.set(z.x + d.x + (Math.random() - .5) * 5, z.y - .6 + Math.random() * 2.6, z.z + d.z + (Math.random() - .5) * 5); }
      if (a.life > 0) { const f = gust > 0 ? { x: leap.pose.vx * 1.6, z: leap.pose.vz * 1.6, up: 1.2 } : world.wind!(a.p.x, a.p.z, a.p.y + o.feetOff); if (f) { a.p.x += f.x * dt * .8; a.p.z += f.z * dt * .8; a.p.y += f.up * dt * .5; } a.p.y += Math.sin(clock * 3 + a.s) * dt * .4; }
      const k = petalK * Math.max(0, Math.min(1, a.life * 5, (1.5 - a.life) * 3)); petals.setMatrixAt(i, m4.compose(a.p, qt.setFromEuler(e.set(clock * 3 + a.s, a.s, clock * 2 + a.s * 2)), one.setScalar(k))); }); petals.instanceMatrix.needsUpdate = true;
  }

  let took = false, wasUp = false, lastX = 0, lastZ = 0, onTop = false, vx = 0, vz = 0, asked: { pressed: boolean; held: boolean; low?: boolean } = { pressed: false, held: false }, moved = 0;
  const face = (dx: number, dz: number, dt: number, rate: number) => { const a = (Math.atan2(-dx, -dz) - o.zip.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI; o.zip.rotation.y += a * Math.min(1, dt * rate); };
  function shadow() { const p = o.zip.position, u = world.under(p.x, p.z, leap.pose.y + .03); o.contact.visible = u !== null; if (u !== null) { o.contact.position.set(p.x, u + .003, p.z); const thin = Math.abs(u - LEAP_BAR.top) < .01 || Math.abs(u - LEAP_BAR.wood.top) < .01 || onLetter(p.x, p.z, u + .02) === u; o.contact.scale.setScalar(thin ? .3 : Math.max(.45, 1 - (leap.pose.y - u) * .28)); }   /* (task ST1, G-CONTACT-6) on a bar or a letter it is no wider than what it lies on */ }
  function tick(dt: number) {
    regions = null; const z = o.zip.position, was = leap.up;
    const p = leap.tick(dt, { x: z.x, z: z.z, vx, vz, push: st.push, on: may() }, asked);
    if (p.up || was) { z.x = p.x; z.z = p.z; if (Math.hypot(p.vx, p.vz) > .4 && p.state !== 'back') face(p.vx, p.vz, dt, p.state === 'glide' ? 5 : 8); }
    if ((p.up && p.vy < 0 && p.state !== 'bring' && p.state !== 'back' || p.landed || !p.up && p.stand > LEAP_FLOOR + .5 /* (task ST1, MORN-2) walked there along the railing's top */) && overRail(z.x, z.z, p.y, .3, 1.2)) {   // (task ST1, A1)
      const B = rail()!.box, d = z.x - (B.minX + B.maxX) / 2; gust = 1; if (Math.abs(d) < .45) leap.bring(z.x, B.maxZ + .9, .7); else leap.bring(z.x - d + Math.sign(d) * 1.6, LEAP_BAR.north, .5);   // (task ST1, MORN-1) behind the arch's stone sides he goes along their back to the railing's own end, never through them
    }   // 1.2: over the drawn bar's top, along which he may come walking (task ST1, AP1-06; was 1.02)
    if (isle && p.up && p.state !== 'bring' && p.state !== 'back' && p.y < isle.floor + (p.vy < 0 && isle.ground.outside(z.x, z.z).d < 1 ? Math.max(.1, -p.vy * dt * 1.5) : -.4) /* (task ST1, LEAP-2) over the stone's drawn rim, before his feet go into it */) { const s = isle.ground.shore?.(z.x, z.z); if (s) { gust = 1; leap.bring(s.x, s.z, .8, .3 + 2.4 * Math.max(0, isle.floor - p.y)); /* (LEAP-2: the lower he is, the higher it lifts him, over the rim) */ } }   // (task ST1, W1226-ST4-02) past the stone's edge the wind has him before the water does
    onTop = !p.up && p.stand > o.standY() + o.feetOff + .04; if (p.up || onTop || was) z.y = p.y - o.feetOff;
    if (onTop && Math.abs(p.stand - LEAP_BAR.top) < .01) { const e = Math.min(1, dt * 10); if (z.z < -11.6) z.z += (LEAP_BAR.north - z.z) * e * (1 - Math.min(1, Math.abs(st.push.z))); else if (z.x > 8.6) z.x += (LEAP_BAR.east - z.x) * e * (1 - Math.min(1, Math.abs(st.push.x))); }   // (task ST1, AP1-06) on the drawn bar, not beside it, unless he is pushed off it
    if (onTop && Math.abs(p.stand - LEAP_BAR.wood.top) < .01 && z.x > 8.6) z.x += (LEAP_BAR.wood.x - z.x) * Math.min(1, dt * 10) * (1 - Math.min(1, Math.abs(st.push.x)));   // (task ST1, G-CONTACT-7) the wooden bar
    if (p.state === 'glide') { const n = p.bank > .3 ? 'LeapGlideR' : p.bank < -.3 ? 'LeapGlideL' : Math.abs(p.bank) < .15 ? 'LeapGlide' : lean; if (n !== lean) { lean = n; act(n, { hold: true, loop: true, blend: .3 }); } }
    if (p.up || onTop) shadow(); else o.contact.scale.setScalar(1);
    blow(dt); look.tick(dt, p.open, p.bank, p.vy, windX, windZ); lastX = z.x; lastZ = z.z;
  }
  let said: typeof ask.read | null = null;   // (a probe asks in the player's place)
  const away = () => o.standY() + o.feetOff < floor() - 1;   // (task ST4) he stands on ground far under the leap's own floor (the bare isle): the leap leaves him to it, or it lifts him to the court's height
  const release = () => { look.tick(1, 0, 0, 0); gust = petalK = 0; petals.visible = streaks.visible = false; /* (task ST1, STONE-1) what he opened goes with the leap, not left in the air */ if (!leap.up && !onTop) return; leap.down(floor()); onTop = false; letGo?.(); letGo = null; if (V()?.state().acting?.startsWith('Leap')) V()?.act(null, { blend: .15 }); /* (task ST1, LEAP-3) only its own pose: a ride may have begun his already */ };
  const api = {
    /** in the walk, once the push is known (world x and z) and before he goes anywhere: true when the leap has moved him itself */
    begin(dt: number, dx: number, dz: number, share: number) {
      clock += dt; letters = w.__vlPlay?.blocks ?? []; const l = Math.hypot(dx, dz), z = o.zip.position; st.push = l > .05 ? { x: dx / l * share, z: dz / l * share } : { x: 0, z: 0 }; st.going = l > .05; asked = (said ?? ask.read)(dt); took = false; moved = 0;
      if ((leap.up || onTop) && Math.hypot(z.x - lastX, z.z - lastZ) > .5) release();   // (somebody has put him elsewhere)
      ground(); /* (task ST1) */ if (away()) { release(); wasUp = false; return false; }   // (task ST4)
      if (!leap.up && !onTop && !wasUp) { const h = o.standY() + o.feetOff; leap.ground(Math.abs(h - floor()) > .02 /* (task ST1, BACK-3) */ ? h : floor()); } wasUp = leap.up;   // (a letter or a made thing has lifted or lowered him: he leaps from there. Not on the frame after a landing: the lift is still the old spot's)
      if (!leap.up && !onTop) return false;
      took = true; const x0 = z.x, z0 = z.z;
      if (!leap.up) { const k = o.walk * leap.pose.walkK, s = leap.pose.stand, nx = z.x + st.push.x * k * dt, nz = z.z + st.push.z * k * dt, ok = (x: number, y: number) => { const u = world.under(x, y, s + feel.step); if (u === null) return true; const l = Math.hypot(x - z.x, y - z.z) || 1, a = world.under(x + (x - z.x) / l * LEAP_BODY.body, y + (y - z.z) / l * LEAP_BODY.body, s + feel.step) ?? u; return world.free(x, y, Math.max(u, a, s - .01)); };   // (task ST1, G-CONTACT-7) what begins half a body ahead and is one step up does not stop him: he steps on to it
        if (ok(nx, nz)) { z.x = nx; z.z = nz; } else if (ok(nx, z.z)) z.x = nx; else if (ok(z.x, nz)) z.z = nz; if (st.going && s > floor() + .25 && Math.hypot(z.x - x0, z.z - z0) < k * dt * share * .2) offRail(k * dt * share, dt, s, ok); else heldT = 0; /* (task ST1) */ if (st.going) face(dx, dz, dt, 10); vx = (z.x - x0) / dt; vz = (z.z - z0) / dt; }
      tick(dt); moved = Math.hypot(z.x - x0, z.z - z0); if (leap.up) moved = Math.max(moved, .7 * dt);   // (his feet are planted on the ground under .5 m/s: src/zip/zip-motion.ts)
      return true;
    },
    get moved() { return moved; },
    /** after the walk has moved him (`x`, `z`: where he was): the leap may take him from here */
    end(dt: number, x: number, z: number) { if (took || dt <= 0 || away()) return; vx = (o.zip.position.x - x) / dt; vz = (o.zip.position.z - z) / dt; if (Math.hypot(vx, vz) > 6) vx = vz = 0; tick(dt); },   // (task ST4)
    /** he opens and comes down on (x, z) in `secs` by himself, from wherever he is; `up` is false again when he stands there. false: there is no ground there */
    bring: (x: number, z: number, secs: number) => leap.bring(x, z, secs),
    /** somebody else has him */
    release, down: release,
    get walkK() { return leap.pose.walkK; },
    /** round the lens's own work: his height as the lens should take it, and how much farther off it stands. null: nothing to change */
    get lens() { const p = leap.pose; return p.up || onTop || Math.abs(p.lensY - p.stand) > .004 || p.lensOut > .01 ? { y: p.lensY - o.feetOff, out: p.lensOut } : null; },
    /** his own height again, whatever wrote it since the walk */
    keep() { if (leap.up || onTop) o.zip.position.y = leap.pose.y - o.feetOff; },
    get up() { return leap.up; }, get from() { return leap.from; }, get state() { return leap.state; }, get pose() { return { ...leap.pose }; }, get onTop() { return onTop; }, get asks() { return { ...ask.ways, ...ask.heard }; }, use: ask.use, test: (f: typeof ask.read | null) => { said = f; }, feel, log, world, may, onThing, near: o.near, wing: look.use,
  };
  w.__vlLeap = api; return api;
}
export type LeapPlace = NonNullable<ReturnType<typeof buildLeapPlace>>;

/** what he opens: `flakes` his own skin lifted into two wings from his back, `scarf` the scarf wide between his hands and his heels, `both` the wings, and the scarf long behind him as a rudder */
function buildWing(scene: T.Scene, zip: T.Object3D, first: string) {
  const root = new T.Group(); root.visible = false; scene.add(root); let kind = first, chest: T.Object3D | null = null, t = 0, k = 0, roll = 0; const hands: Record<string, T.Object3D> = {};
  // the flakes: long hexagons in rows like a bird's, pearl at the root and teal at the tips
  const shape = new T.Shape(); shape.moveTo(0, -.5); shape.lineTo(.5, -.28); shape.lineTo(.5, .28); shape.lineTo(0, .5); shape.lineTo(-.5, .28); shape.lineTo(-.5, -.28); shape.closePath();
  const geo = new T.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2); const ROWS = 4, COLS = 17, mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .35, metalness: .05, emissive: '#2fb9b0', emissiveIntensity: .12 }), ROWS * COLS * 2); mesh.castShadow = true; mesh.frustumCulled = false; root.add(mesh);
  const spot: { x: number; y: number; z: number; ry: number; w: number; l: number; s: number; at: number }[] = [], pearl = new T.Color('#f3ece2'), teal = new T.Color('#3fb8b0'), c = new T.Color();
  for (const s of [-1, 1]) for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) { const u = (i + .5 + (r % 2) * .5) / COLS, long = 1 - .55 * r / ROWS, span = .08 + u * 1.12 * (1 - r * .04), sweep = .10 * u + .30 * u * u, chord = (.40 - .24 * u) * (1 - r / ROWS); spot.push({ x: s * span, y: .05 + .22 * Math.sin(u * 2.4) * (1 - u * .35) + (ROWS - r) * .006, z: sweep + chord - .06, ry: -s * (.12 + .85 * u * u), w: .085 - .02 * u, l: .30 * long * (1 - .35 * u) + .05, s, at: u }); mesh.setColorAt(spot.length - 1, c.copy(pearl).lerp(teal, Math.min(1, .75 * u * u + .55 * r / ROWS))); }
  // the scarf
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8, color: '#e8762f' });
  const grid = (nx: number, nz: number) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1, nx, nz), mat); m.castShadow = true; m.frustumCulled = false; root.add(m); return m; }, sail = grid(18, 10), tail = grid(3, 24);
  const m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), s3 = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), inv = new T.Matrix4(), ease = (v: number) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const find = () => { zip.traverse(o => { if (o.name === 'Chest') chest = o; if (o.name === 'HandL' || o.name === 'HandR') hands[o.name] = o; if (o.name === 'ZipScarf') { const m = (o as T.Mesh).material as T.MeshStandardMaterial; if (m?.color && m.color.getHex() !== 0xffffff) mat.color.copy(m.color); } }); return chest; };
  return {
    use(n: string) { kind = n; },
    tick(dt: number, open: number, bank: number, vy: number, windX = 0, windZ = 0) {
      t += dt; k += (open - k) * Math.min(1, dt * 14); if (k < .01 && open === 0) { root.visible = false; return; }
      const C = (chest ?? find()) as T.Object3D | null; if (!C) return; root.visible = true;
      C.updateWorldMatrix(true, false); C.getWorldPosition(root.position); root.rotation.set(0, zip.rotation.y, 0); roll += (-bank * .55 - roll) * Math.min(1, dt * 6); root.rotateZ(roll); root.translateY(.05); root.translateZ(.04); root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert();
      mesh.visible = kind !== 'scarf'; sail.visible = kind === 'scarf'; tail.visible = kind === 'both'; const u = ease(k);
      if (mesh.visible) { spot.forEach((f, i) => { const g = ease(k * 1.9 - f.at * .9), wave = Math.sin(t * 5 - f.at * 3.2) * .035 * f.at + Math.min(.12, Math.max(-.1, -vy * .03)) * f.at * f.at; p.set(f.x * g, f.y * g + wave * g, f.z * g + (1 - g) * .05); e.set(.12 - .1 * f.at, f.ry * g, f.s * (.32 - .75 * f.at) * g); m4.compose(p, q.setFromEuler(e), s3.set(f.w * (.2 + .8 * g), 1, f.l * (.15 + .85 * g))); mesh.setMatrixAt(i, m4); }); mesh.instanceMatrix.needsUpdate = true; }
      if (sail.visible && hands.HandL && hands.HandR) { hands.HandL.getWorldPosition(a).applyMatrix4(inv); hands.HandR.getWorldPosition(b).applyMatrix4(inv); const P = sail.geometry.attributes.position as T.BufferAttribute; for (let j = 0, n = 0; j <= 10; j++) for (let i = 0; i <= 18; i++, n++) { const g = i / 18, h = j / 10, wide = 1 + .1 * Math.sin(h * 3) - .45 * h * h; P.setXYZ(n, (a.x + (b.x - a.x) * g) * wide * u, (a.y + (b.y - a.y) * g) * (1 - h * .8) + u * (.34 * Math.sin(Math.PI * g) * Math.sin(Math.PI * (.12 + h * .8)) + .02 * Math.sin(t * 9 + h * 8 + g * 5) * h) + .04, (a.z + (b.z - a.z) * g) * (1 - h) + h * (.95 + .08 * Math.cos(g * 12.6)) * u); } P.needsUpdate = true; sail.geometry.computeVertexNormals(); }
      if (tail.visible) { const cy = Math.cos(zip.rotation.y), sy = Math.sin(zip.rotation.y), side = (windX * cy - windZ * sy) * .09, gust = 1 + Math.hypot(windX, windZ) * .22; const P = tail.geometry.attributes.position as T.BufferAttribute; for (let j = 0, n = 0; j <= 24; j++) for (let i = 0; i <= 3; i++, n++) { const h = j / 24; P.setXYZ(n, (i / 3 - .5) * (.10 + .16 * Math.sin(h * 2.6)) + ((bank * .5 + side) * h * h + Math.sin(t * 4.2 * Math.sqrt(gust) - h * 5) * .07 * h * gust) * u, .06 + .07 * h + Math.sin(t * 5.5 * Math.sqrt(gust) - h * 6.5) * .06 * h * gust * u, .02 + h * 1.55 * u); } P.needsUpdate = true; tail.geometry.computeVertexNormals(); }
    },
  };
}
