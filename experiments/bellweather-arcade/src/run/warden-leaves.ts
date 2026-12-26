import * as T from 'three';
import type { CourtWarden } from '../warden-figure';
import { AFTERMATH } from '../worlds/first-words-aftermath';
import { useClipFiles } from '../people/clip-library';
import { behind, viewBack } from '../kit/view-back';   // (task ST2)
import { buildCourtEmptied } from '../city/court-emptied';   // (task ST2)

// The scene's last minute, told by camera and acting (task AF1; docs/DIRECTING.md): Zip reaches for her, too late, and his mouth opens on
// nothing; the old man takes the rest he was offered and his hand, up all morning, comes down; the Warden goes, and the shell comes up
// behind his hand from both sides and meets where he leaves it thin; her page comes to rest there. In the same picture his ring stands
// behind Zip's own. Nothing is said, nothing asks the player for anything. Which way he goes is one value (AFTERMATH.exit).

type V3 = [number, number, number];
type Bones = Record<string, T.Object3D | undefined>;
interface TrapIn { state: string; close(lead?: () => number, from?: number): void; tick(dt: number): void; seam: T.Vector3 }
interface ZipIn { act?(n: string | null, o?: object): void; express?(n: string | null, s?: number): void; wind?(w: V3 | null): void }
export interface WardenLeavesOpts {
  scene: T.Scene; warden: CourtWarden | null; zip: () => T.Vector3; ground: () => number; trap: () => TrapIn | null;
  /** one of the court's people, by id: where they stand */
  person: (id: string) => T.Object3D | null; pulse?: (k: number) => void; less: () => boolean;
}
export interface LeavesShot { pos: T.Vector3; look: T.Vector3 }

export function buildWardenLeaves(o: WardenLeavesOpts) {
  const A = AFTERMATH, asked = new URLSearchParams(location.search).get('exit'), exit = asked === 'lake' || asked === 'north' ? asked : A.exit, X = A.exits[exit];
  const W = o.warden, v3 = () => (window as unknown as { __vlZipV3?: ZipIn | null }).__vlZipV3, sm = T.MathUtils.smoothstep;
  void useClipFiles('mixamoStory');
  const emptied = buildCourtEmptied({ scene: o.scene, zip: o.zip, ground: o.ground });   // (task ST2) the court without its colour, from here until his words come back
  let armed = false, oldT = -1, goT = -1, k = 0, wind = false, shone = false, faded = false, trapT = NaN, yaw: number | null = null;
  const timers: { at: number; f: () => void }[] = []; let t = 0; const later = (s: number, f: () => void) => { timers.push({ at: t + s, f }); };
  const about = new T.Vector3(), oldAt = new T.Vector3(), shot: LeavesShot = { pos: new T.Vector3(), look: new T.Vector3() }, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const way = X.way.map(w => new T.Vector3(...w.to)), at = (s: number, out: T.Vector3) => {   // (even through its points: Hermite, the pause at the thin place kept by two near ones)
    const n = X.way.length; let i = 0; while (i < n - 2 && s >= X.way[i + 1].at) i++; const t0 = X.way[i].at, t1 = X.way[i + 1].at, u = Math.min(1, Math.max(0, (s - t0) / (t1 - t0))), h = t1 - t0;
    const slope = (j: number, d: T.Vector3) => { const p = Math.max(0, j - 1), q = Math.min(n - 1, j + 1); return d.subVectors(way[q], way[p]).divideScalar(X.way[q].at - X.way[p].at); };
    const u2 = u * u, u3 = u2 * u; out.copy(way[i]).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(way[i + 1], -2 * u3 + 3 * u2);
    return out.addScaledVector(slope(i, a), (u3 - 2 * u2 + u) * h).addScaledVector(slope(i + 1, b), (u3 - u2) * h); };
  let page: T.Object3D | null = null, pageSheet: T.Object3D | undefined; const pageFrom = new T.Vector3(), pageTo = new T.Vector3(), rest = new T.Euler();
  function tickPage() {   // his air lifts it from where she left it; it goes over the paving and lies down where the shell is thin
    if (!page) return; const P = X.page, u = Math.min(1, Math.max(0, (goT - P.lift) / (P.rest - P.lift))), e = u * u * (3 - 2 * u), loose = Math.sin(u * Math.PI);
    const dx = pageTo.x - pageFrom.x, dz = pageTo.z - pageFrom.z, l = Math.hypot(dx, dz) || 1, sway = Math.sin(u * 7.5) * .45 * loose;
    page.position.set(pageFrom.x + dx * e - dz / l * sway, pageFrom.y + (pageTo.y - pageFrom.y) * e + loose * P.high, pageFrom.z + dz * e + dx / l * sway);
    if (pageSheet) pageSheet.rotation.set(rest.x + loose * (.8 + .4 * Math.sin(goT * 5.1)), rest.y, rest.z + loose * .6 * Math.sin(goT * 3.1));
    if (u >= 1) { page.position.copy(pageTo); pageSheet?.rotation.copy(rest); page = null; }
  }
  const api = {
    exit, /** (task ST2) */ emptied,
    /** the dome falls: from here the old man's raised hand is this scene's (it hangs there until he sets out) */
    begin() { armed = true; },
    /** the light begins to take her: he reaches, too late */
    reach() { const R = A.reach; later(R.late, () => v3()?.act?.(R.clip, { from: R.from, speed: R.pace, blend: .2, hold: true, still: .5 })); },
    /** his near shot: the mouth opens on nothing; then it has happened, and the hand comes down */
    nothing() { const R = A.reach; later(R.call, () => v3()?.express?.('call', .2)); later(R.loss, () => v3()?.express?.('loss', .9)); later(R.sinks, () => v3()?.act?.(null, { blend: 1.1 })); },
    /** the old man sets out */
    old() { armed = true; oldT = 0; const p = o.person(A.old.id); if (p) p.getWorldPosition(oldAt); },
    /** his raised arm over whatever his body does (call it after his own update, each frame) */
    hand(bones: Bones) { if (!armed) return; const O = A.old, d = oldT < 0 ? 1 : 1 - sm(oldT, O.hold, O.hold + O.secs); if (d <= 0) return;
      for (const [n, r] of Object.entries(O.arm)) bones[n]?.quaternion.multiply(handQ.setFromEuler(handE.set(r[0] * d, r[1] * d, r[2] * d))); },
    /** the Warden goes, and the shell closes behind his hand */
    leave() {
      goT = 0; k = 0; shone = faded = wind = false; yaw = null; about.copy(o.zip());
      const trap = o.trap(); page = o.scene.getObjectByName('mira-page-ground') ?? null; if (page) { pageFrom.copy(page.position); pageSheet = page.children[0]; if (pageSheet) rest.copy(pageSheet.rotation); }
      trap?.close(() => k, X.shell.from); if (page) { pageTo.copy(page.position); page.position.copy(pageFrom); if (pageTo.distanceTo(pageFrom) < .1) page = null; }
      if (W) { W.root.visible = true; W.show(1, true); W.act(.35, .55); W.go(X.faces === 'way' ? 1 : -.35); }
    },
    /** this shot's picture, or null: not one of these */
    shot(id: string | null): LeavesShot | null {
      if (id === 'old') { const O = A.old, d = Math.max(0, oldT) * O.push; shot.pos.set(...O.lens).add(oldAt); shot.look.set(...O.look).add(oldAt); shot.pos.lerp(shot.look, d / 4); return shot; }
      if (id === 'leaves') { const L = X.lens, u = Math.min(1, Math.max(0, goT) / 8), e = u * (2 - u); shot.pos.set(...L.from).add(about); shot.look.set(...L.look).lerp(c.set(...L.lookEnd), o.less() ? 0 : e).add(about); return shot; }
      return null;
    },
    get lensOf(): Record<string, number> { return { old: A.old.fov, leaves: X.lens.fov }; },
    get running() { return goT >= 0; },
    get state() { return { exit, go: +goT.toFixed(2), shell: +k.toFixed(3), old: +oldT.toFixed(2), warden: W?.root.position.toArray().map(q => +q.toFixed(2)), palm: W?.palm(X.hand.side)?.toArray().map(q => +q.toFixed(2)) ?? null, shown: W ? +W.shown.toFixed(2) : 0 }; },
    /** the player has him again: all of it is let go of */
    end() { if (shell) ((shell.material as T.ShaderMaterial).uniforms.uFace.value as T.Vector4).w = 0; /* (task SB3, AS1226-06) */ viewBack.yaw = behind(o.zip(), emptied.thin); /* (task ST2) the view is given back toward the thin place, not out to sea */ goT = -1; k = 1; W?.go(0); W?.hand('L', 0); W?.hand('R', 0); W?.ringLight(0); if (wind) { wind = false; v3()?.wind?.(null); } tickLast(); },
    tick(dt: number) {
      emptied.tick(dt);   // (task ST2)
      t += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].f; timers.splice(i, 1); f(); }
      if (oldT >= 0) oldT += dt; if (goT < 0) return; goT += dt; const S = X.shell, u = Math.min(1, Math.max(0, (goT - S.start) / (S.shut - S.start))); k = u >= 1 ? 1 : u * u * (3 - 2 * u) * .999;
      if (W) {
        at(goT, W.root.position); at(goT + .25, c).sub(W.root.position);
        const want = X.faces === 'court' ? Math.atan2(about.x - W.root.position.x, about.z - W.root.position.z) : c.x * c.x + c.z * c.z > .004 ? Math.atan2(c.x, c.z) : yaw ?? W.root.rotation.y;
        if (yaw === null) yaw = want; yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * Math.min(1, dt * 1.2); W.root.rotation.y = yaw;
        W.hand(X.hand.side, goT > X.hand.up && goT < X.hand.down ? 1 : 0); if (goT > X.fade && !faded) { faded = true; W.show(0); }
        const R = A.rings, r = (goT - R.at) / R.secs, on = r > 0 && r < 1 ? Math.sin(r * Math.PI) : 0; W.ringLight(on * R.his); if (r > .3 && !shone) { shone = true; o.pulse?.(R.zip); }
      }
      { const Q = A.wind, on = goT > Q.from && goT < Q.to; if (on !== wind) { wind = on; v3()?.wind?.(on ? Q.pull : null); } }
      // (the play is held through the scene, and the shell is the play's: it is stepped from here unless something steps it already)
      const trap = o.trap(), m = (shell ??= o.scene.getObjectByName('warden-trap') as T.Mesh | undefined), uT = (m?.material as T.ShaderMaterial | undefined)?.uniforms.uT;
      if (W && m) { W.head.getWorldPosition(c); ((m.material as T.ShaderMaterial).uniforms.uFace.value as T.Vector4).set(c.x, c.y, c.z, 1 - sm(goT, X.fade, X.fade + 1.2)); }   // (task SB3, AS1226-06)
      if (trap && uT) { if (uT.value === trapT) trap.tick(dt); trapT = uT.value; }
      tickPage();
    },
  };
  let shell: T.Mesh | undefined; const handQ = new T.Quaternion(), handE = new T.Euler();
  function tickLast() { if (page) { page.position.copy(pageTo); pageSheet?.rotation.copy(rest); page = null; } }
  (window as unknown as { __vlLeaves?: unknown }).__vlLeaves = api;
  return api;
}
export type WardenLeaves = ReturnType<typeof buildWardenLeaves>;
