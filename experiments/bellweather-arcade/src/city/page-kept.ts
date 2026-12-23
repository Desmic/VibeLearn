import * as T from 'three';
import { AFTERMATH } from '../worlds/first-words-aftermath';
import { useClipFiles } from '../people/clip-library';

// Her page, kept (task AF1). He goes down to it, reads it, and does not put it back: from then on it is on him, tucked under the scarf at his
// back where the player sees it, and now and then, when he has stood a while, he takes it out and looks at it. When a loose page lifts ahead
// he looks after it as after a person. Nothing counts it, nothing asks for it, and it never holds the player: whoever walks on walks on,
// and it is in his hand in his stride.

interface PlayIn { page: { state: string }; phase: string; root: T.Object3D; trap?: { state: string }; inward?: { open: boolean }; riding?: boolean }
interface ZipIn { act?(n: string | null, o?: object): void; state?(): { acting?: string | null } }
export interface PageKeptOpts {
  scene: T.Scene; zip: () => T.Vector3; ground: () => number; play: () => PlayIn | null;
  /** nothing else has him or the lens now (no shot, no ring open, no line being typed) */
  free: () => boolean; look: (w: T.Vector3 | null) => void; less: () => boolean;
}
type Where = 'none' | 'ground' | 'hand' | 'back';

export function buildPageKept(o: PageKeptOpts) {
  const P = AFTERMATH.page, v3 = () => (window as unknown as { __vlZipV3?: ZipIn | null }).__vlZipV3, W = window as unknown as { __vlZipNotices?: { hold?(who: string): (() => void) | void } };
  void useClipFiles('mixamoStory');
  const range = (r: [number, number]) => r[0] + Math.random() * (r[1] - r[0]);
  let where: Where = 'none', src: T.Object3D | null = null, sheet: T.Mesh | null = null, bones: Record<string, T.Object3D> | null = null;
  let t = 0, stage: 'wait' | 'kneel' | 'read' | 'up' | 'stride' | 'idle' | 'look' = 'idle', stT = 0, still = 0, speed = 0, nextLook = 0, hand: T.Object3D | null = null, letGo: (() => void) | null = null;
  const was = new T.Vector3(1e9, 0, 0), p = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), m4 = new T.Matrix4(), head = new T.Vector3(), up = new T.Vector3(0, 1, 0), s = new T.Vector3();
  const from = { p: new T.Vector3(), q: new T.Quaternion(), s: 1, t: 1, secs: 1 };   // (the way from one hold to the next, in the new one's own frame)
  /** his own bones: the one body near him that wears a scarf */
  function body() {
    if (bones) return bones; let hips: T.Object3D | null = null, best = 3;
    o.scene.traverse(x => { if (!/^Scarf/.test(x.name) || !(x as T.Bone).isBone) return; let h: T.Object3D | null = x; while (h && h.name !== 'Hips') h = h.parent; if (!h) return; const d = h.getWorldPosition(p).distanceTo(o.zip()); if (d < best) { best = d; hips = h; } });
    if (!hips) return null; const B: Record<string, T.Object3D> = {}; (hips as T.Object3D).traverse(x => { if ((x as T.Bone).isBone) B[x.name] ??= x; }); return bones = B;
  }
  function make(like: T.Object3D) {   // the same sheet, in his hand's size, with a page's own bend
    const map = (like.children[0] as T.Mesh | undefined)?.material as T.MeshBasicMaterial | undefined, [w, h] = P.size, g = new T.PlaneGeometry(w, h, 6, 8), a = g.getAttribute('position');
    for (let i = 0; i < a.count; i++) { const x = a.getX(i) / w, y = a.getY(i) / h; a.setZ(i, -.055 * x * x * 4 + (y < -.1 ? (y + .1) ** 2 * .22 : 0) + (x > .2 && y < -.2 ? (x - .2) * (-.2 - y) * .5 : 0)); } g.computeVertexNormals();
    const mt = new T.MeshStandardMaterial({ map: map?.map ?? null, color: '#d9cdb4', roughness: .9, emissive: '#fff0cf', emissiveMap: map?.map ?? null, emissiveIntensity: .06 });
    const me = new T.Mesh(g, mt); me.name = 'mira-page-kept'; me.castShadow = true;
    const back = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#cdbf9f', roughness: .95, side: T.BackSide })); back.name = 'mira-page-kept-back'; me.add(back); return me;   // (its other side is bare paper)
  }
  /** hold it by `bone` from now on; it goes there in `secs` */
  function hold(bone: T.Object3D, to: Where, secs: number) { if (!sheet) return; bone.updateWorldMatrix(true, false); bone.attach(sheet); from.p.copy(sheet.position); from.q.copy(sheet.quaternion); from.s = sheet.scale.x; from.t = 0; from.secs = secs; where = to; }
  const handOf = () => { const B = body(); if (!B?.HandL || !B.HandR) return null; const l = B.HandL.getWorldPosition(p).y, r = B.HandR.getWorldPosition(p).y; return l > r + .04 ? B.HandL : B.HandR; };   // (the one the clip has raised)
  function take(secs: number) {
    const h = handOf(); if (!h || !src) return false; if (!sheet) { sheet = make(src); const c = src.children[0] ?? src; c.updateWorldMatrix(true, false); c.matrixWorld.decompose(p, q, s); sheet.position.copy(p); sheet.quaternion.copy(q); sheet.scale.setScalar(1.7); o.scene.add(sheet); sheet.updateMatrixWorld(); }
    src.visible = false; hand = h; hold(h, 'hand', secs); return true;
  }
  const tuck = (secs: number) => { const c = body()?.Chest; if (c) hold(c, 'back', secs); };
  const to = (n: typeof stage) => { stage = n; stT = 0; }, walks = () => speed > .6;
  const eyes = () => { if (sheet) o.look(sheet.getWorldPosition(p)); };
  function lay(dt: number) {   // where it is held, frame by frame
    if (!sheet || !sheet.parent) return; from.t = Math.min(1, from.t + dt / Math.max(.01, from.secs)); const e = from.t * from.t * (3 - 2 * from.t), k = 1 / (sheet.parent.getWorldScale(s).x || 1);
    if (where === 'back') { const B = P.back; p.set(...B.at).multiplyScalar(k); const f = o.less() ? 0 : Math.min(1, speed / 3); q.setFromEuler(eul.set(B.turn[0] + f * (.16 + .1 * Math.sin(t * 9.5)), B.turn[1] + f * .05 * Math.sin(t * 6.3), B.turn[2])); }
    else { // turned to his face, upright in the hand
      const H = body()?.Head; if (!H) return; H.getWorldPosition(head); sheet.getWorldPosition(p); m4.lookAt(head, p, up); q2.setFromRotationMatrix(m4); sheet.parent.getWorldQuaternion(q).invert(); q.multiply(q2);
      const b = P.hand.at; p.set(b[0], b[1], b[2]).multiplyScalar(k); }
    sheet.position.lerpVectors(from.p, p, e); sheet.quaternion.slerpQuaternions(from.q, q, e); sheet.scale.setScalar(from.s + (k - from.s) * e);
  }
  const eul = new T.Euler(); let after: T.Object3D | null = null, afterT = 0, scan = 0; const gone = new WeakSet<T.Object3D>();
  /** a loose page that lifts ahead: he looks after it */
  function loose(dt: number, play: PlayIn) {
    if (after) { afterT += dt; if (!after.parent || afterT > P.after) { after = null; o.look(null); } else o.look(after.getWorldPosition(p)); return; }
    if ((scan += dt) < .12 || where !== 'back') return; scan = 0;
    for (const c of play.root.children) if (c.name === 'mira-page-ground' && c !== src && c.visible && !gone.has(c) && c.position.y > o.ground() + .12) { gone.add(c); after = c; afterT = 0; if (stage === 'look') { v3()?.act?.(null); tuck(.5); to('idle'); } return; }
  }
  const api = {
    /** it is his now (the shell does not draw it back) */
    get has() { return where === 'hand' || where === 'back'; }, get where() { return where; }, get stage() { return stage; },
    /** where it is (world), for a look at it */ get at() { return sheet ? sheet.getWorldPosition(new T.Vector3()) : null; },
    /** (test, look) he takes it out now */ lookNow() { nextLook = 0; still = 99; },
    tick(dt: number) {
      const play = o.play(); if (!play || dt <= 0) return; t += dt; stT += dt; const z = o.zip(); speed += (Math.min(9, Math.hypot(z.x - was.x, z.z - was.z) / dt) - speed) * Math.min(1, dt * 9); was.copy(z); still = speed < .15 ? still + dt : 0;
      const st = play.page.state;
      if (st === 'ground') { src ??= play.root.getObjectByName('mira-page-ground') ?? null; if (where === 'none') where = 'ground'; }
      if (st === 'read' && where === 'ground' && src && stage === 'idle') { letGo = W.__vlZipNotices?.hold?.('page') || null; to('wait'); }
      const D = P.down;
      if (stage === 'wait') { o.look(src!.getWorldPosition(p));   // he has come on to it: if he stops, he goes down to it; if he goes on, it is in his hand
        if (speed < .3 && !o.less() && o.free()) { v3()?.act?.('KneelDown', { speed: D.kneel, blend: .25, then: 'KneelIdle', thenOpts: { loop: true, blend: .3 } }); to('kneel'); }
        else if (stT > 1.1 || o.less()) { if (take(P.stride)) to('stride'); } }
      else if (stage === 'kneel') { o.look(src!.getWorldPosition(p)); if (walks()) { if (take(P.stride)) to('stride'); } else if (stT > D.takes && take(.5)) to('read'); }
      else if (stage === 'read') { eyes(); if (walks()) to('stride'); else if (stT > D.reads) { if (/^Kneel/.test(v3()?.state?.().acting ?? '')) { v3()?.act?.('KneelUp', { speed: D.up, blend: .25 }); to('up'); } else to('stride'); }   /* (a gesture of his own has got him up already: he does not go down again) */ }
      else if (stage === 'up') { eyes(); if (walks() || stT > 1.45) to('stride'); }
      else if (stage === 'stride') { if (stT > P.stride + .1) { tuck(.6); o.look(null); letGo?.(); letGo = null; nextLook = t + range(P.look.still); to('idle'); } }
      else if (stage === 'look') { eyes(); if (walks() || !o.free() || stT > P.look.secs) { v3()?.act?.(null, { blend: .5 }); o.look(null); tuck(.6); letGo?.(); letGo = null; nextLook = t + range(P.look.rest); to('idle'); } else if (where === 'back' && stT > .55) { hand = handOf(); if (hand) hold(hand, 'hand', .5); } }
      else if (where === 'back' && t > nextLook && still > P.look.still[0] && o.free() && !after && !o.less()) { letGo = W.__vlZipNotices?.hold?.('page') || null; v3()?.act?.('TorchIdle', { loop: true, speed: .8, blend: .55 }); to('look'); }
      loose(dt, play); lay(dt);
    },
  };
  (window as unknown as { __vlPageKept?: unknown }).__vlPageKept = api;
  return api;
}
export type PageKept = ReturnType<typeof buildPageKept>;
