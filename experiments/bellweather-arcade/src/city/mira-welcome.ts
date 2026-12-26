import * as T from 'three';
import type { RealPerson } from '../people/real-people';
import { layHand, type HandHold, type HandShape } from '../kit/motion-layers';
import { findPath, type Walk, type XZ } from '../kit/nav';
import { airWriting } from '../kit/air-writing';
import { festivalLetter } from './festival';
import { sayGround } from '../kit/say-line';   // (task MI1) where his open line stands
import { couldNotLoad } from '../lost-screen';   // (task MI1)
import { sfx } from '../sfx';
import { stallBoxes } from '../run/first-ask';   // (task ST1, G-LENS-4)
import { cameraSolids } from '../facade';   // (task MI1, MI1-R17)
import { figureGap } from '../kit/framing';   // (task MI1, MI1-R16)
import { meshFirstHit } from '../kit/tri-bvh';   // (task MI1, MI1-R17)
import { isBlocked } from '../kit/utter';   // (task MI1, MI1-R24)
import { DREAM_WORDS } from '../worlds/first-words-dream-words';   // (task MI1, MI1-R24)
import { PLAY_ACTS } from '../worlds/first-words-play';
import { MIRA_LOOK, MIRA_PAGE, MIRA_SAYS as SAY, MIRA_TIMES as TM, MIRA_WRITES as WR } from '../worlds/first-words-mira';

// A minute with Mira before the Warden comes (task MI1): she comes to him with a line of her own half written and leaves it
// hanging; his word finishes it, and what stands there is what neither of them meant. She keeps one. He starts the next and she
// spoils it. Her letter goes in the wind of it (the chase is the play's own); it goes back into her hands and she reads as far
// as it goes. Then nobody wants anything for a little while. The player walks and types all through: nothing here holds him.
// The scene is one routine (`scene`), read from top to bottom; every wait in it ends by itself.   (task MI1)

type Shot = { pos: T.Vector3; look: T.Vector3; cut: number; rate: number; raw: true; shake: number; asDrawn?: true /* (task ST1, C2) main.ts: let go half way in, the view stays as the picture stood */ };
interface Body { id: number; hoverH: number; obj: T.Object3D; mode: string; radius: number; height: number; home: T.Vector3; vel: T.Vector3; frozen: boolean }
interface PlayApi { phase: string; page: { state: string; catching: { held: boolean } | null /* (task ST1) */ }; world: { bodies: Body[] }; makingShot: boolean; riding?: boolean; pieces?: { close(): void } /* (task ST1) */; closeLine(): void; hers?(f: () => void): void; rowWords?: number; openLine(): void; loosePage(from?: T.Vector3): void; act(a: string): void; say(t: string): void;
  onSaid: ((t: string) => void) | null; onPageCaught: ((how: string, word: string) => void) | null; root: T.Object3D }
export interface MiraWelcomeOpts {   // (task MI1)
  scene: T.Scene; camera: T.Camera; mira: T.Object3D; zip: () => T.Vector3; walkable: (x: number, z: number) => boolean;
  zipLook?: (w: T.Vector3 | null) => void; feel?: (name: string | null, secs?: number) => void;
}
type Step = Generator<void, void | boolean, number>;

const ARTICLES = new Set(['a', 'an', 'the', 'some', 'my', 'one', 'dozen', 'tiny', 'of']), HAILS = new Set(['hi', 'hello', 'hey', 'oh', 'and', 'you', 'i', 'im', 'love', 'its', 'is', 'thanks', 'thank', 'come', 'here']);   // (task MI1)
const wordsOf = (s: string) => s.toLowerCase().replace(/[’']/g, '').split(/[^\p{L}\p{N}-]+/u).filter(Boolean);   // (task MI1)

export function buildMiraWelcome(o: MiraWelcomeOpts) {   // (task MI1)
  const play = (window as unknown as { __vlPlay?: PlayApi }).__vlPlay!, guide = (window as unknown as { __vlGuide?: { bark(who: string, text: string, secs?: number, opts?: unknown): number; quiet(who?: string): void; barkOf(who: string): string } }).__vlGuide!;
  const m = o.mira, who = m.userData.person as RealPerson | undefined, cam = o.camera as T.PerspectiveCamera, walk = o.walkable as Walk;
  const line = () => (window as unknown as { __vlDream?: { line: { isOpen: boolean; text: string; setText(s: string): void }; limits?: { close?(): void } | null } }).__vlDream?.line;
  /** the line the scene opened for him is shut again if he left it empty: an open line has the keys, and W, A, S and D were written on it */
  const shutEmpty = () => { const l = line(); if (!l?.isOpen || l.text.trim() || openFor < 3 /* (one he has only just opened himself is his) */) return; play.closeLine(); (window as unknown as { __vlDream?: { limits?: { close?(): void } | null } }).__vlDream?.limits?.close?.(); };   // (task MI1)
  const group = new T.Group(); group.name = 'mira-welcome'; o.scene.add(group);
  const air = airWriting({ face: MIRA_LOOK.face, edge: MIRA_LOOK.edge }); group.add(air.root);
  const HERS = MIRA_LOOK.hers, HIS = MIRA_LOOK.his;
  let on = false, floor = false, given = false, refused = false, blown = false, dead = false, clock = 0, stage = 'waiting', last: 'none' | 'writing' | 'whole' = 'none', hangs = false, away = 0, townUntil = 0, going = -1;   // (task MI1)
  const v = new T.Vector3(), v2 = new T.Vector3(), headAt = new T.Vector3(), zipHead = new T.Vector3();

  // ── her: walking, turning, eyes ──
  let path: XZ[] = [], faceAt: T.Vector3 | null = null, look: T.Vector3 | null = null, feel: string | null = 'warm';   // (task MI1)
  const directed = { motion: null, look: null as T.Vector3 | null, feel: null as string | null };
  /** (the ground counts her own place at the rail as taken: she steps clear of it first) */
  const clear = (): XZ => { const x = m.position.x, z = m.position.z; if (o.walkable(x, z)) return [x, z]; for (let r = .3; r < 2.6; r += .2) for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI, p: XZ = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (o.walkable(p[0], p[1])) return p; } return [x, z]; };   // (task MI1)
  const goTo = (x: number, z: number) => { const c = clear(), p = findPath(walk, c, [x, z]); path = p ? [c, ...p] : []; if (path.length) who?.play(null); };   // (task MI1)
  const near = () => Math.hypot(m.position.x - o.zip().x, m.position.z - o.zip().z);
  function tickHer(dt: number) {   // (task MI1)
    let want: number | null = null;
    if (path.length) {
      const [x, z] = path[0], dx = x - m.position.x, dz = z - m.position.z, d = Math.hypot(dx, dz), left = path.length > 1 ? 9 : d, go = Math.min(d, dt * Math.min(TM.walk, .5 + left * 1.6));
      if (d < .06) path.shift(); else { m.position.x += dx / d * go; m.position.z += dz / d * go; want = Math.atan2(-dx, -dz); }
    } else if (faceAt) want = Math.atan2(-(faceAt.x - m.position.x), -(faceAt.z - m.position.z));
    if (want !== null) { const a = Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y)); m.rotation.y += Math.sign(a) * Math.min(Math.abs(a), dt * Math.min(4.2, .5 + Math.abs(a) * 4)); }
    m.userData.stepping = path.length > 0; m.userData.herFloor = floor || stage === 'comes';   /* (task ST1) the walkers keep out of their picture (painted-life.ts), and walk again when the page is loose or given */
    zipHead.copy(o.zip()).setY(o.zip().y + 1.35); directed.look = look ?? zipHead; directed.feel = feel; m.userData.directed = directed;
  }

  // ── her hands: one writes where the nib is; one or both hold the paper ──
  const shape = (X: 'L' | 'R'): HandShape => { const b = who!.bones, f = (b['Fingers' + X]?.position.clone() ?? new T.Vector3(0, -1, 0)).add(b['FingerTips' + X]?.position ?? new T.Vector3()).normalize(); return { fingers: f, palm: new T.Vector3(X === 'R' ? -1 : 1, 0, 0), reach: .062 }; };   // (task MI1)
  const hold: Record<'L' | 'R', HandHold> = { L: { on: 'Chest', at: [-.17, -.02, -.33], fingers: [.45, .35, -.82], palm: [.75, .5, .35], elbow: [-.6, -.8, .1] }, R: { on: 'Chest', at: [.3, .16, -.36], fingers: [-.1, .75, -.65], palm: [-.75, -.2, -.6], elbow: [.7, -.7, .1] } };
  const READ: Record<'L' | 'R', HandHold> = { L: { on: 'Chest', at: [-.15, .02, -.34], fingers: [.4, .45, -.8], palm: [.85, .3, .3], elbow: [-.7, -.8, .15] }, R: { on: 'Chest', at: [.15, .02, -.34], fingers: [-.4, .45, -.8], palm: [-.85, .3, .3], elbow: [.7, -.8, .15] } };
  const GIVE: HandHold = { on: 'Chest', at: [.12, .02, -.5], fingers: [0, .05, -1], palm: [0, 1, .1], elbow: [.6, -.9, .1] };
  let kL = 0, kR = 0, toL = 0, toR = 0, handL = hold.L, handR = hold.R, writes = false; const shapes = who ? { L: shape('L'), R: shape('R') } : null, wasAct = who?.act ?? null;
  const at: Record<'L' | 'R', [number, number, number]> = { L: [...hold.L.at], R: [...hold.R.at] }, aim: Record<'L' | 'R', HandHold> = { L: { ...hold.L }, R: { ...hold.R } };
  const hands = (bones: Record<string, T.Bone>, dt: number) => {   // (task MI1)
    if (!shapes) return; kL += (toL - kL) * Math.min(1, dt * 5); kR += (toR - kR) * Math.min(1, dt * 5);
    for (const X of ['L', 'R'] as const) {
      const k = X === 'L' ? kL : kR, H = X === 'L' ? handL : handR; if (k < .01) continue; const to = v.set(...H.at);
      if (X === 'R' && writes) { bones.Chest.updateWorldMatrix(true, false); v2.copy(air.nib); bones.Chest.worldToLocal(v2); to.x += T.MathUtils.clamp(v2.x * .16, -.22, .2); to.y += T.MathUtils.clamp(v2.y * .12, -.04, .16); }
      const e = Math.min(1, dt * 9); for (let i = 0; i < 3; i++) at[X][i] += (to.getComponent(i) - at[X][i]) * e;
      Object.assign(aim[X], H, { at: at[X] }); layHand(bones['UpperArm' + X], bones['LowerArm' + X], bones['Hand' + X], bones[H.on], aim[X], shapes[X], k * k * (3 - 2 * k));
    }
  };

  // ── her letter: the festival's own, carried small; and the sheet it opens into ──
  const tray = new T.Group(); group.add(tray); festivalLetter(tray as unknown as T.Scene); const fold = tray.children[0]; fold.name = 'mira-letter-carried';   // (task MI1)
  { const silk = fold.children.find(c => (c as T.Mesh).frustumCulled === false); if (silk) silk.visible = false; }   // (its ribbon flies only when it does)
  const sheetTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d')!, tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;   // (task MI1)
    const draw = () => { g.fillStyle = '#fff1cf'; g.fillRect(0, 0, 512, 640); g.fillStyle = 'rgba(190,130,60,.10)'; g.fillRect(0, 318, 512, 5); g.fillRect(254, 0, 4, 640);
      g.fillStyle = '#17607c'; g.font = `400 82px "${MIRA_LOOK.face}", Georgia, serif`; g.textAlign = 'left'; MIRA_PAGE.forEach((s, i) => g.fillText(s, 52, 128 + i * 96));
      // where the pen was put down again and again, and nothing came
      const x = 52 + g.measureText(MIRA_PAGE[MIRA_PAGE.length - 1]).width + 26; for (const [a, b, r] of [[0, 0, 5], [9, -5, 4], [4, 7, 3.4], [15, 3, 3]]) { g.beginPath(); g.arc(x + a, 312 + b, r, 0, 7); g.fill(); }
      // a kite in the margin, with no string
      g.strokeStyle = '#c0452e'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(356, 430); g.lineTo(424, 492); g.lineTo(372, 590); g.lineTo(312, 506); g.closePath(); g.moveTo(356, 430); g.lineTo(372, 590); g.moveTo(312, 506); g.lineTo(424, 492); g.stroke(); tex.needsUpdate = true; };
    draw(); void document.fonts.load(`400 82px "${MIRA_LOOK.face}"`).then(draw).catch(() => { /* the fallback face stays */ }); return tex; })();
  const sheet = new T.Group(); group.add(sheet); sheet.visible = false; const halves = [1, -1].map(s => { const geo = new T.PlaneGeometry(.3, .19); const uv = geo.attributes.uv as T.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * .5 + (s > 0 ? .5 : 0));   // (task MI1)
    geo.translate(0, s * .095, 0); const h = new T.Mesh(geo, new T.MeshBasicMaterial({ map: sheetTex, side: T.DoubleSide, toneMapped: false, color: '#f4ecdf' })); h.frustumCulled = false; sheet.add(h); const back = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#e9d9b4', side: T.BackSide, transparent: true, opacity: .84, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); back.renderOrder = 1; back.frustumCulled = false; h.add(back); return h; });
  let letterIn: 'left' | 'hands' | 'air' | 'none' = 'none', openK = 0, openTo = 0, fly: { from: T.Vector3; to: () => T.Vector3; k: number; secs: number; end: () => void } | null = null;
  const inHand = new T.Vector3(), chestQ = new T.Quaternion(), yQ = new T.Quaternion(), tilt = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
  function tickPaper(dt: number) {   // (task MI1)
    openK += (openTo - openK) * Math.min(1, dt * 3.4); yQ.setFromAxisAngle(UP, m.rotation.y);
    if (who) { const b = who.bones; b.Chest.updateWorldMatrix(true, false); if (letterIn === 'left') b.HandL.getWorldPosition(inHand).add(v.set(.03, .06, -.09).applyQuaternion(yQ)); else b.Chest.localToWorld(inHand.set(0, .07, -.4)); }
    if (fly) { fly.k = Math.min(1, fly.k + dt / fly.secs); const u = fly.k * fly.k * (3 - 2 * fly.k); fold.position.lerpVectors(fly.from, fly.to(), u); fold.position.y += Math.sin(u * Math.PI) * .35; fold.quaternion.copy(cam.quaternion); fold.rotateZ(Math.sin(u * 6) * .3); fold.scale.setScalar(.36); if (fly.k >= 1) { const f = fly; fly = null; f.end(); } }
    const open = openK > .06; fold.visible = !!fly || ((letterIn === 'left' || letterIn === 'hands') && !open); sheet.visible = letterIn === 'hands' && open && !fly;
    if (!fly && fold.visible) { fold.position.copy(inHand); fold.quaternion.copy(yQ).multiply(tilt.setFromEuler(new T.Euler(-.5, letterIn === 'left' ? .5 : 0, .1))); fold.scale.setScalar(.36); }
    if (sheet.visible) { sheet.position.copy(inHand); chestQ.copy(yQ).multiply(tilt.setFromEuler(new T.Euler(-.72, 0, 0))); sheet.quaternion.copy(chestQ); halves[0].rotation.x = (1 - openK) * 2.9; halves[1].rotation.x = 0; }
  }
  const zipChest = () => v2.copy(o.zip()).setY(o.zip().y + 1.05);

  // ── what was made, and the one she keeps ──
  let seen = new Set<number>(), pet: { b: Body; k: number; from: T.Vector3; s0: number; s1: number } | null = null, mother: Body[] = [], child: Body[] = [], brood: Body[] = [], drift = -1;   // (task MI1)
  const mark = () => { seen = new Set(play.world.bodies.map(b => b.id)); }, fresh = () => play.world.bodies.filter(b => !seen.has(b.id) && !b.frozen);
  const starts = new Map<number, T.Vector3>(), taken = new Set<number>();   // (task MI1) `taken`: one that he rode: it is his now, and drifts no more
  function tickThings(dt: number) {   // (task MI1)
    if (pet) pet.b.obj.visible = !(lensOn && (shot === 'page' || shot === 'toPage') && cam.position.distanceTo(pet.b.obj.position) < 1.15);
    if (pet && !play.world.bodies.includes(pet.b)) pet = null;
    if (pet && who) { pet.k = Math.min(1, pet.k + dt / .75); const u = pet.k; who.bones.UpperArmL.getWorldPosition(v).add(v2.set(-.02, .09, .02).applyQuaternion(yQ)); pet.b.obj.position.lerpVectors(pet.from, v, u); pet.b.obj.position.y += Math.sin(u * Math.PI) * .7 + (u >= 1 ? Math.abs(Math.sin(clock * 2.1)) * .012 : 0); pet.b.obj.scale.setScalar(pet.s0 + (pet.s1 - pet.s0) * u); }
    if (drift < 0) for (const [b, to] of slides) { const e = Math.min(1, dt * 1.6); b.obj.position.x += (to.x - b.obj.position.x) * e; b.obj.position.z += (to.z - b.obj.position.z) * e; if (Math.hypot(to.x - b.obj.position.x, to.z - b.obj.position.z) < .04) slides.delete(b); /* (task ST1) there: it is his again */ }
    if (drift >= 0) { drift += dt; [...mother, ...child, ...brood].forEach((b, i) => { if (!play.world.bodies.includes(b) || b === pet?.b || taken.has(b.id)) return; if (play.riding && starts.has(b.id) && b.obj.position.distanceTo(o.zip()) < 2.2) { taken.add(b.id); return; } const lag = i < mother.length ? 0 : i < mother.length + child.length ? .8 : 1.4 + (i - mother.length) * .28, t = Math.max(0, drift - lag); if (t <= 0) return;
      if (!starts.has(b.id)) { starts.set(b.id, b.obj.position.clone()); b.mode = 'owned'; } const s = starts.get(b.id)!, e = t * t / (t + 2.2), n = i - mother.length;
      b.obj.position.set(s.x + e * 2.1, s.y + e * .95 + Math.sin(t * 1.1 + i) * .18, s.z + (-3 + (n >= 0 ? (n % 5) * 1.1 - 2.2 : 0) - s.z) * Math.min(1, e / 9)); b.obj.rotation.z = Math.sin(t * .8 + i) * .07; }); }
  }

  /** what floats or flies of the twelve comes in about her, low enough to see with her in one picture */
  function gather(list: Body[]) {   // (task MI1)
    fwd.set(m.position.x - o.zip().x, 0, m.position.z - o.zip().z).normalize(); right.set(-fwd.z, 0, fwd.x);
    list.filter(b => b.mode === 'hover' || b.mode === 'float').forEach((b, i, all) => { const a = (i / all.length - .5) * 2.6, r = 1.5 + (i % 3) * .45; b.home.copy(m.position).addScaledVector(fwd, Math.cos(a) * r * .8).addScaledVector(right, Math.sin(a) * r * 1.3); b.hoverH = 1.5 + (i * .37 % 1) * 1.1; b.home.y = m.position.y + b.hoverH; b.obj.position.lerp(b.home, .55); });
  }
  /** a thing stands `far` m past her and `off` to the open side, on the ground it finds */
  const slides = new Map<Body, T.Vector3>();   // (task MI1) on their way to another place, on foot
  function beyond(list: Body[], far: number, off: number, slide = false) {   // (task MI1)
    fwd.set(m.position.x - o.zip().x, 0, m.position.z - o.zip().z).normalize(); right.set(-fwd.z, 0, fwd.x);
    for (const b of list) { const low = b.mode === 'ground' || b.mode === 'follow', k = far + b.radius * .5; b.home.copy(m.position).addScaledVector(fwd, k).addScaledVector(right, -side * off); if (!low) b.home.y = b.obj.position.y; if (slide) slides.set(b, b.home.clone()); else { b.obj.position.x = b.home.x; b.obj.position.z = b.home.z; } if (b.mode === 'follow') b.mode = 'ground'; }
  }

  /** (task ST1) what he made and left in her picture glides out of it, to the side it is nearer: the floor between them and behind her is hers. `but`: what belongs there. A follower stays where it is put till her minute is over */
  const parted: Body[] = [];
  function apart(but: Body[] = []) {
    fwd.set(m.position.x - o.zip().x, 0, m.position.z - o.zip().z).normalize(); right.set(-fwd.z, 0, fwd.x);
    for (const b of play.world.bodies) {
      if (b === pet?.b || b.frozen || b.mode === 'owned' || but.includes(b) || slides.has(b)) continue;
      const dx = b.obj.position.x - m.position.x, dz = b.obj.position.z - m.position.z, along = dx * fwd.x + dz * fwd.z, off = dx * right.x + dz * right.z, room = 1.9 + b.radius; if (along < -3.4 || along > 7 || Math.abs(off) > room) continue;
      for (const s of off >= 0 ? [1, -1] : [-1, 1]) { const x = b.obj.position.x + right.x * (s * (room + .3) - off), z = b.obj.position.z + right.z * (s * (room + .3) - off); if (!o.walkable(x, z)) continue;
        b.home.set(x, b.obj.position.y, z); slides.set(b, b.home.clone()); if (b.mode === 'follow') { b.mode = 'ground'; parted.push(b); } break; }
    }
  }
  const rejoin = () => { for (const b of parted.splice(0)) if (play.world.bodies.includes(b) && b.mode === 'ground') b.mode = 'follow'; };   // (task ST1)

  // ── what he says: heard before the play hears it ──
  let asks: 'gap' | 'start' | null = null, said: string | null = null, named = 0, nameT = -1, viaSay = false, byHer = false, wheel = false, hush = false, called = false;   // (task MI1)
  const pureAct = (w: string[]) => w.length > 0 && w.every(x => (PLAY_ACTS as Record<string, string>)[x]);
  function callName() { named++; nameT = 3.2; sfx.whisper?.(); called = true; }   // (task MI1)
  /** what the play is to hear, or null: it was for her */
  function hear(s: string): string | null {   // (task MI1)
    if (dead || play.phase !== 'all') return s; const w = wordsOf(s); if (!w.length) return s;
    if (w.includes('mira') && (w[w.length - 1] === 'mira' || w.every(x => x === 'mira' || HAILS.has(x))) && last === 'none' && near() < Math.max(TM.hears, stage === 'waiting' ? 30 : 0)) { callName(); return null; }
    if (pureAct(w) || w[0] === 'undo' || w[0] === 'unsay') return s;
    if (asks === 'gap') { while (w.length > 1 && ARTICLES.has(w[0])) w.shift(); said = w.join(' ').slice(0, 22); wheel = false; return `${WR.firstSaid} ${w.join(' ')}`; }
    if (asks === 'start') { said = w.join(' ').slice(0, 26); wheel = false; }
    return s;
  }
  const say0 = play.say, said0 = play.onSaid, caught0 = play.onPageCaught, bark0 = guide.bark; let caught = false, fell = false;
  const mySay = (s: string) => { const t = hear(s); if (t === null) return; viaSay = true; try { say0.call(play, t); } finally { viaSay = false; } };
  /** what she makes herself: marked, so nothing counts it as his and the town is not told of it */
  const herSay = (s: string) => { const f = () => say0.call(play, s); byHer = true; try { if (play.hers) play.hers(f); else f(); } finally { byHer = false; } };   // (task MI1)
  const mySaid = (s: string) => { (said0 as ((t: string) => void) | null)?.(s); if (viaSay || byHer || dead) return; const w = wordsOf(s); if (asks && w.length && !pureAct(w)) { said = w.join(' ').slice(0, 22); wheel = true; } };   // (task MI1) (his wheel)
  const myCaught = (h: string, w: string) => { caught0?.(h, w); caught = true; fell = h === 'falls'; if (on && stage === 'chase') floor = true; };
  const myBark = (id: string, text: string, secs?: number, opts?: unknown) => { if (hush && id !== 'Mira' || id === 'Zip' && viaSay && api.armed) return 0; /* (no remark on the word that calls the Warden) */ const s = bark0.call(guide, id, text, secs, opts); if (id !== 'Mira') townUntil = Math.max(townUntil, clock + (s || secs || 0)); return s; };   // (task MI1) (Zip's remarks and the crowd's wait while she plays)
  play.say = mySay; play.onSaid = mySaid; play.onPageCaught = myCaught; try { guide.bark = myBark; } catch { /* a fixed guide: they speak over her */ }

  // ── his hands: which letters he struck himself, a walking key held on an empty line, a drag to look about ──
  let openFor = 0;   // (task MI1) s his line has been open
  let struck = 0, repeats = false, looked = 99; const downs = new Map<number, { x: number; y: number; drag: boolean }>();   // (task MI1)
  const onKey = (e: KeyboardEvent) => {   // (task MI1)
    repeats = e.repeat; if (dead || !e.repeat || play.phase !== 'all' || !/^Key[WASD]$/.test(e.code) || e.ctrlKey || e.altKey || e.metaKey) return;
    const l = line(), f = document.activeElement as HTMLElement | null; if (!l?.isOpen || !f?.classList.contains('say-input') || !/^[wasd]*$/i.test(l.text.trim())) return;
    // held down, with nothing on the line but such keys: he is walking. What it wrote goes, and the game has the key
    e.preventDefault(); e.stopImmediatePropagation(); l.setText(''); f.blur(); window.dispatchEvent(new KeyboardEvent('keydown', { code: e.code, key: e.key }));
  };
  const onInput = (e: Event) => { if ((e.target as HTMLElement | null)?.classList?.contains('say-input') && !repeats && /^insert(Text|CompositionText)$/.test((e as InputEvent).inputType)) struck++; };   // (task MI1)
  const onPress = (e: PointerEvent) => { downs.set(e.pointerId, { x: e.clientX, y: e.clientY, drag: false }); }, onLift = (e: PointerEvent) => { downs.delete(e.pointerId); };   // (task MI1)
  const onDrag = (e: PointerEvent) => { const d = downs.get(e.pointerId); if (d && !d.drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 && !wheelBusy()) d.drag = true; };   // (task MI1)
  let wheelT = 0; const onHand = () => { wheelT = 0; };   // (task ST1) how long an open wheel has been left alone
  const LISTENS: [string, (e: never) => void][] = [...['pointerdown', 'pointermove', 'keydown', 'wheel'].map(n => [n, onHand] as [string, () => void]), /* (task ST1) */ ['keydown', onKey], ['input', onInput], ['pointerdown', onPress], ['pointermove', onDrag], ['pointerup', onLift], ['pointercancel', onLift]];   // (task MI1)
  for (const [n, f] of LISTENS) window.addEventListener(n, f as EventListener, true);

  // ── the lens: leans in while he stands still, lets go as he walks ──
  const lens: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: undefined as unknown as number, rate: 2.2, raw: true, shake: 0, asDrawn: true /* (task ST1) */ }; let shot: 'hang' | 'face' | 'toPage' | 'page' | 'quiet' | 'rest' | 'chase' | null = null, still = 9, side = 1, stood = 9;   // (task MI1) (task ST1) `stood`: s he has stood by his own choice
  const was = new T.Vector3(1e9, 0, 0), fwd = new T.Vector3(), right = new T.Vector3();
  let lensOn = false;
  // (task ST1, AG1226-02) the catch is seen wherever he is: when it begins out of his picture the lens looks that way, and is his again once the page is beside him (3.4 s). It waits for him to stand and to have no drag on the picture, and lets go as he walks: the keys go by the player's own view (C2, C4)
  let looks = false, asked = false; const toPageDir = new T.Vector3();
  const unseen = (p: T.Vector3) => { v.copy(p).project(cam); return v.z >= 1 || Math.abs(v.x) > .86 || Math.abs(v.y) > .86; };
  function tickLook() {
    const C = stage === 'chase' && !caught ? play.page.catching : null; if (!C) { asked = looks = false; return; }
    if (!asked && still && looked && !play.makingShot && flown) { asked = true; looks = !lensOn && !api.aloft && unseen(flown); if (looks) shot = 'chase'; }
    if (looks && (api.aloft || !still || !looked || (C.held && flown && Math.hypot(flown.x - o.zip().x, flown.z - o.zip().z) < 1.25))) looks = false;   // (his own drag ends it at once)
  }
  // (task MI1, MI1-R16, R17) nothing stands between a lens and her: not he, not a made thing, a person or a wall. A shot has a few ways to be taken; it keeps the one it has until that one is shut
  type Stands = { x: number; z: number; r: number; y0: number; y1: number }; let walls: { o: T.Mesh | null; b: T.Box3 }[] | null = null; const sRay = new T.Ray(), sHit = new T.Vector3(), eye = new T.Vector3(), her = new T.Vector3();
  const standing = (): Stands[] => [...play.world.bodies.filter(b => b !== pet?.b && b.obj.visible).map(b => ({ x: b.obj.position.x, z: b.obj.position.z, r: b.radius * .7 + .05, y0: b.obj.position.y - .1, y1: b.obj.position.y + Math.max(.2, b.height) })), ...folk().map(f => ({ x: f.x, z: f.z, r: .3, y0: f.y, y1: f.y + 1.7 }))];   // (task MI1)
  function shut(p: T.Vector3, q: T.Vector3, S: Stands[]): boolean {   // (task MI1) from what is to be seen to the lens
    if (S.some(s => figureGap(p.x, p.y, p.z, q.x, q.y, q.z, s.x, s.z, s.y0, s.y1, .02, 1.01) < s.r || (Math.hypot(q.x - s.x, q.z - s.z) < s.r + .15 && q.y > s.y0 && q.y < s.y1))) return true;
    walls ??= cameraSolids.map(c => ({ o: (c as T.Mesh).isMesh ? c as T.Mesh : null, b: new T.Box3().setFromObject(c) })).filter(w => !w.b.isEmpty()).concat(stallBoxes().map(b => ({ o: null, b })));   // (task ST1, G-LENS-4) the stall stands before her too
    const L = p.distanceTo(q); sRay.origin.copy(p); sRay.direction.copy(q).sub(p).normalize();
    return walls.some(({ o: w, b }) => { if (!w && b.containsPoint(p)) return false; const h = sRay.intersectBox(b, sHit); if (!h || (!b.containsPoint(p) && h.distanceTo(p) > L)) return false; if (!w) return true; const d = meshFirstHit(w, sRay, 0, L, .02); return typeof d === 'number' && d < L; });
  }
  /** m by which the line from a lens to her passes him (he covers her under about half a metre) */
  const pastHim = (q: T.Vector3, x = m.position.x, z = m.position.z) => { const h = o.zip(); return figureGap(q.x, q.y, q.z, x, m.position.y + 1.2, z, h.x, h.z, h.y, h.y + 1.85, .02, .98); };   // (task MI1)
  const WAYS: [number, number][] = [[1, 0], [1, .45], [1, .9], [-1, 0], [-1, .45], [-1, .9], [1, 1.5], [-1, 1.5]]; let way = 0, wayOf: 'hang' | 'face' | 'toPage' | 'page' | 'quiet' | 'rest' | 'chase' | null = null, wayT = 0, flown: T.Vector3 | null = null; const ahead = new T.Vector3();   // (task ST1) `flown`: her page on the wind   // (task MI1) (mend 25 Dec) which side of him; m further out
  function aimWay(i: number) {   // (task MI1) (mend 25 Dec) the shot, taken the i-th way
    const z = o.zip(), y = m.position.y, S = side * WAYS[i][0], w = WAYS[i][1]; fwd.set(m.position.x - z.x, 0, m.position.z - z.z).normalize(); right.set(-fwd.z, 0, fwd.x);
    if (shot === 'hang') { lens.pos.copy(z).addScaledVector(fwd, -1.8 - w * .2 /* (task ST1) was -1.45: near enough to thin him to specks */).addScaledVector(right, S * (.95 + w)).setY(y + 1.8); lens.look.lerpVectors(z, m.position, .86).setY(y + 1.72); lens.rate = 2; }
    else if (shot === 'face') { lens.pos.copy(m.position).addScaledVector(fwd, -1.08 /* (task ST1) was -1.55: he stood half in the picture, cut by its edge; now the lens is past him and close on her */).addScaledVector(right, S * (.75 + w)).setY(y + 1.58); lens.look.copy(m.position).addScaledVector(right, S * .06).setY(y + 1.47); lens.rate = 2.4; }
    else if (shot === 'toPage') { lens.pos.copy(m.position).addScaledVector(fwd, -.35 - w * .3).addScaledVector(right, S * (1.25 + w * .3)).setY(y + 1.78); lens.look.copy(m.position).addScaledVector(fwd, -.25).setY(y + 1.25); lens.rate = 2; }
    else if (shot === 'page') { lens.pos.copy(m.position).addScaledVector(fwd, 1.0).addScaledVector(right, S * (.74 + w * .3)).setY(y + 1.72); lens.look.copy(sheet.position).addScaledVector(right, -S * .04).setY(sheet.position.y + .08); lens.rate = 1.8; }
    else if (shot === 'chase' && flown) {   // (task ST1) he stands near, and past him her page goes: the lens looks where everybody looks (V2-01: it had looked at a post)
      // (task ST1, GW1225-06) once something has the page and brings it to his side the lens keeps the way it looks: the page is brought to the picture's side, and the picture turned after the page, half way round the court
      if (!play.page.catching?.held || toPageDir.lengthSq() < .5) { ahead.copy(flown).sub(z).setY(0); if (ahead.length() < 1.6 && toPageDir.lengthSq() > .5) ahead.copy(toPageDir); else if (ahead.length() < .6) ahead.copy(fwd); toPageDir.copy(ahead.normalize()); } else ahead.copy(toPageDir);
       right.set(-ahead.z, 0, ahead.x); lens.pos.copy(z).addScaledVector(ahead, -2.5 - w * .5).addScaledVector(right, WAYS[i][0] * (.75 + w)).setY(y + 1.75);
      if (play.page.catching?.held) lens.look.copy(z).addScaledVector(ahead, 2).lerp(flown, .3); else lens.look.lerpVectors(z, flown, .6); lens.look.setY(y + 1.5 + Math.max(0, flown.y - y - 1.5) * .5); lens.rate = 2.2; }
    else { const c = WAYS[i][0], out = .7 + w * 1.9; v.lerpVectors(z, m.position, .5); lens.pos.set(v.x - 3, y + 1.75, v.z + c * out); lens.look.set(v.x + 6, y + 2.6, v.z + (c > 0 ? -1.2 : .2) - c * (out - .7) * .8); lens.rate = 1.1; }   // (the lake behind the two of them)
  }
  /** what is wrong with taking it that way (0: nothing) */
  function wrong(i: number, S: Stands[]): number { aimWay(i); const p = lens.pos; let n = i * .05; if (pastHim(p) < .5) n += 3; { const h = o.zip(); if (Math.hypot(p.x - h.x, p.z - h.z) < 1.5) n += 2; } if (shot === 'chase' && flown && shut(flown, p, S)) n += 3; if (shot === 'chase' && shut(her.copy(o.zip()).setY(o.zip().y + .9), p, S)) n += 3; /* (task ST1) nor anybody before him */   // (task ST1) (nearer than that he is thinned to specks before the lens)
     if (shut(her.copy(m.position).setY(m.position.y + 1.5), p, S)) n += 1.5; if (shut(shot === 'page' || shot === 'toPage' ? her.copy(sheet.position) : her.setY(m.position.y + 1), p, S)) n++; if (shot === 'quiet' && shut(her.copy(o.zip()).setY(o.zip().y + 1.2), p, S)) n++; return n; }   // (task MI1) (mend 25 Dec)
  function takeIt(dt: number) { if (shot !== wayOf || (wayT += dt) > .5) { wayOf = shot; wayT = 0; const S = standing(), all = WAYS.map((_, i) => wrong(i, S)), best = all.indexOf(Math.min(...all)); if (all[way] - all[best] > .6) way = best; } aimWay(way); }   // (task MI1) (mend 25 Dec)
  function tickLens(dt: number) {   // (task MI1)
    const z = o.zip(), speed = dt > 0 ? Math.hypot(z.x - was.x, z.z - was.z) / dt : 0; was.copy(z); still = speed > .6 ? 0 : still + dt;
    // (task ST1, W1226-RD1-01) carried or set down by the game (a ride, the menu's way back) he gets 2 s to take a step of his own; a walking key or the stick held is not standing
    stood = play.riding || speed > 6 ? -1.4 : performance.now() - ((window as { __vlPushed?: number }).__vlPushed ?? -1e9) < 100 || (window as unknown as { __vlLeap?: { up?: boolean } }).__vlLeap?.up /* (task ST1, WELCOME-1) nor is a leap */ ? 0 : stood + dt;
    looked = [...downs.values()].some(d => d.drag) || performance.now() - ((window as { __vlLooked?: number }).__vlLooked ?? -1e9) < 100 /* (task ST1, CAM-2) the turn keys and a pad's stick, as a drag */ ? 0 : looked + dt; if (shot === 'rest' && (!still || !looked)) shot = null;
    tickLook(); if (shot !== 'chase') toPageDir.set(0, 0, 0);   // (task ST1)
    lensOn = looks || !!shot && !api.aloft /* (her shots are taken from the paving) */ && still > .7 && looked > TM.looks /* (task MI1: the look is his) */ && !play.makingShot && near() < (last === 'none' ? 6.5 : TM.far) /* (MI1-R15: while her last line hangs, from further off too) */; m.userData.shotSubject = lensOn || undefined; /* (she is what it looks at: never thinned out before it) */ if (lensOn && shot !== 'rest') takeIt(dt);   // ('rest': it stays where it is, while she steps aside)
  }

  // ── the routine's words ──
  function* wait(s: number): Step { while (s > 0) s -= yield; }   // (task MI1)
  function* until(f: () => boolean, max: number): Step { while (!f()) { max -= yield; if (max <= 0) return false; } return true; }
  const speak = (t: string, s: number) => bark0.call(guide, 'Mira', t, s) || s;
  const act = (n: string, opts?: Parameters<RealPerson['play']>[1]) => who?.play(n, opts);
  const body = (n: string | null) => { act(n as string, n ? { blend: .35 } : undefined); };
  let people: T.Object3D[] | null = null; const folk = () => { if (!people) { people = []; o.scene.traverse(x => { if (x.userData.person && x !== m) people!.push(x); }); } return people.filter(x => x.visible).map(x => x.getWorldPosition(new T.Vector3())); };   // (task MI1)
  /** a place to stand by him, in the player's own view, clear of the town's people; one a step off (`off` over 1) is also where he does not cover her, and nothing else does (MI1-R16) */
  function placeBy(ahead: number, off: number): XZ {   // (task MI1)
    const z = o.zip(); cam.getWorldDirection(fwd).setY(0).normalize(); right.set(-fwd.z, 0, fwd.x); const taken = play.world.bodies.filter(b => b !== pet?.b && b.mode !== 'hover' && b.mode !== 'float');
    const own = v2.copy(z).addScaledVector(fwd, -4).setY(z.y + 2).clone(), S = off > 1 ? standing() : [], open = (x: number, q: number) => off <= 1 || (pastHim(own, x, q) > .6 && !shut(her.set(x, m.position.y + 1.4, q), own, S));   // (task MI1) `own`: about where his own lens stands
    // (task ST1) nobody right behind her outline, and never with her feet in the channel; the second is kept to the last try
    const wet = (window as unknown as { __vlSteps?: { onWater(x: number, z: number): boolean } | null }).__vlSteps, crowd = folk(), alone = (x: number, q: number) => { const a = Math.atan2(x - own.x, q - own.z), far = Math.hypot(x - own.x, q - own.z); return !crowd.some(f => { const d = Math.hypot(f.x - own.x, f.z - own.z), t = Math.atan2(f.x - own.x, f.z - own.z) - a; return d > far && d < far + 7 && Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < .15; }); };
    for (const [seen, clean, dry] of [[true, true, true], [true, false, true], [false, false, true], [false, false, false]]) for (const [a, s] of [[1, 1], [1, -1], [1.15, .4], [1.15, -.4], [.7, 1.4], [.7, -1.4], [.2, 1.8], [.2, -1.8], [1.5, 0], [.6, .9], [.6, -.9]]) { const x = z.x + fwd.x * ahead * a + right.x * off * s, q = z.z + fwd.z * ahead * a + right.z * off * s; if (o.walkable(x, q) && (!seen || open(x, q)) && (!clean || alone(x, q)) && (!dry || !wet?.onWater(x, q)) && !taken.some(b => Math.hypot(b.obj.position.x - x, b.obj.position.z - q) < b.radius * .7 + .45) && !folk().some(f => Math.hypot(f.x - x, f.z - q) < 1.5)) { side = s > 0 ? -1 : 1; return [x, q]; } }
    return [m.position.x, m.position.z];
  }
  function* comeBy(ahead: number, off: number, max = 26): Step {   // (task MI1)
    let t = 0; const goal = placeBy(ahead, off), z0 = o.zip().clone(); goTo(goal[0], goal[1]); faceAt = null;
    let again = .4; const far = () => near() > ahead + 2.2;   // (task ST1) no way found at first (somebody stood in it) is not having arrived: she wrote her line from the rail, 17 m off. She looks for one again till she is there
    while ((path.length || far()) && t < max) { const dt: number = yield; t += dt; if (!path.length && (again -= dt) < 0) { again = .4; const g3 = placeBy(ahead, off); goTo(g3[0], g3[1]); } if (o.zip().distanceTo(z0) > 1.6) { z0.copy(o.zip()); const g2 = placeBy(ahead, off); goTo(g2[0], g2[1]); } }
    path = []; faceAt = o.zip();
  }
  /** letters stand on his line and he touched them lately */
  let lineWas = '', lineT = 99; const typing = () => !!line()?.isOpen && !!line()!.text.trim() && lineT < TM.stale;   // (task MI1)
  const wheelBusy = () => !!(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy;
  /** she waits for his word; if he wanders off she brings the line after him; nothing said: null */
  function* listen(kind: 'gap' | 'start', secs: number): Generator<void, string | null, number> {   // (task MI1)
    asks = kind; said = null; named = 0; let left = secs, follows = 0, opened = false, t = 0, fidget = 5;
    while (said === null) {
      const dt: number = yield; t += dt; wheelT = wheelBusy() ? wheelT + dt : 0; if (wheelT > TM.stale) { wheelT = 0; play.pieces?.close(); } /* (task ST1) an open wheel holds her line back only while his hand is on it: left alone as long as letters may stand, it shuts and her line comes */ const busy = typing() || wheelBusy(); if (!busy) left -= dt; if (left <= 0 || refused) break;
      if (!opened && t > (kind === 'gap' ? 1.6 : .5) && still > .6 && stood > .6 /* (task ST1) */ && !play.makingShot && !wheelBusy()) { opened = true; left = Math.max(left, 6); /* (task ST1, WELCOME-2) time to write on it, however late it opened */ play.openLine(); }
      if (named) { named = 0; if (kind === 'gap') { feel = 'curious'; speak(SAY.plenty, 2.2); body('HeadShake'); } }
      if (near() > TM.follow && follows < TM.follows && still > .5) { follows++; shot = null; yield* comeBy(2.3, 1.3, 12); shot = 'hang'; }
      if ((fidget -= dt) < 0 && !busy) { fidget = 6; body(kind === 'gap' ? 'ShrugSmall' : 'Listen'); }
    }
    asks = null; shutEmpty(); return said;
  }

  function* scene(): Step {   // (task MI1)
    // she leaves the rail with a line half written, and writes at it as she comes
    stage = 'comes'; letterIn = 'left'; toL = 1; feel = 'curious'; look = air.at;
    if (who) { wasAct0 = true; who.act = hands; } m.userData.welcoming = true;
    const settle = placeBy(2.4, 1.35); goTo(settle[0], settle[1]); yield* wait(.8);
    writes = true; toR = 1; air.write([{ text: WR.coming, color: HERS }]); yield* wait(2.4); toR = 0; writes = false;
    yield* comeBy(2.4, 1.35);
    yield* until(() => !play.makingShot && !typing() && !wheelBusy(), 12); yield* until(() => clock >= townUntil, TM.manners);   // (task MI1: somebody's last words are heard out)
    // the line, left hanging
    stage = 'gap'; floor = true; hush = true; guide.quiet('Zip'); look = null; feel = 'warm'; faceAt = o.zip(); o.zipLook?.(headAt); shot = 'hang'; apart(); /* (task ST1) */ yield* wait(.5);
    speak(SAY.come, 3); yield* wait(1.3); air.add({ text: WR.first, color: HERS }, true); writes = true; toR = 1; look = air.at; yield* wait(1); look = null; feel = 'curious'; toR = .0; writes = false;
    mark(); let word = yield* listen('gap', TM.patience); const byWheel = word !== null && wheel, joined = byWheel && (play.rowWords ?? 1) > 1;   // (task MI1: a joined row stays as he made it)
    if (refused) { yield* blow(); return yield* after(); }   // (task MI1) he has gone from her: no game
    if (word === null) { word = WR.own; writes = true; toR = 1; air.add({ text: word + 's', color: HERS }); yield* wait(.7); toR = 0; writes = false; herSay(`${WR.firstSaid} ${word}`); }
    else { air.add({ text: word, color: HIS }); if (byWheel && !joined) { yield* wait(.6); const f = () => { play.act('smaller'); play.act('many'); }; if (play.hers) play.hers(f); else f(); } yield* wait(.35); if (!joined && !/s$/.test(word)) air.add({ text: 's', color: HERS }); }
    // twelve of them, and her face as they land
    stage = 'mine'; feel = 'shocked'; yield* wait(.9); brood = fresh(); const pick = brood.slice().sort((a, b) => a.obj.position.distanceTo(m.position) - b.obj.position.distanceTo(m.position))[0]; v.set(0, 0, 0); for (const b of brood) v.add(b.obj.position); if (brood.length) look = v.clone().divideScalar(brood.length);
    gather(brood.filter(b => b !== pick)); yield* wait(.6); look = null; faceAt = o.zip(); feel = 'happy'; body('LaughSmall'); shot = 'face'; yield* wait(1.5);
    air.fade(.9); if (pick && (!joined || brood.length > 2)) { look = pick.obj.position; pick.mode = 'owned'; const s0 = pick.obj.scale.x, big = Math.max(pick.radius * 2, pick.height, .2); pet = { b: pick, k: 0, from: pick.obj.position.clone(), s0, s1: s0 * Math.min(1, .3 / big) }; sfx.pop(); yield* wait(.8); look = null; sfx.bell?.(); speak(SAY.mine, 2); yield* wait(2.1); }
    look = null;
    // and the other way round
    stage = 'start'; feel = 'warm'; shot = 'hang'; speak(SAY.swap, 2.4); body('PointFwd'); yield* wait(1.2);
    mark(); let start = yield* listen('start', TM.patience2); if (refused) { yield* blow(); return yield* after(); }
    if (start === null) start = brood.length ? word : WR.own;
    const ws = wordsOf(start).filter(x => !(PLAY_ACTS as Record<string, string>)[x]), head = ws[ws.length - 1] ?? word, many = /[^s]s$/.test(head) || ws.length > 1 && /^(two|three|four|five|six|ten|dozen|many)$/.test(ws[0]);
    air.write([{ text: start, color: said === null ? HERS : HIS }]); feel = 'curious'; look = air.at; yield* wait(1);
    writes = true; toR = 1; air.add({ text: many ? WR.many : WR.one, color: HERS }); feel = 'warm'; yield* until(() => air.written, 2.5); toR = 0; writes = false;
    const kin = new Set(play.world.bodies.map(b => b.id)); herSay(`${WR.motherSaid} ${many ? head.replace(/s$/, '') : head}`);
    stage = 'mother'; shot = null; yield* wait(.5); mother = play.world.bodies.filter(b => !kin.has(b.id)); child = play.world.bodies.filter(b => !seen.has(b.id) && !mother.includes(b)); beyond(mother, 3.4, 1.9); beyond(child, 2.1, 2.3); if (mother[0]) look = mother[0].obj.position; feel = 'shocked'; body('Startle'); yield* wait(1.3);
    feel = 'happy'; look = null; shot = 'face'; body('LaughBig'); yield* wait(1.9);
    yield* blow(); return yield* after();
  }
  /** the wind of it has her letter: the chase is his, and the morning's clock ends it */
  function* blow(): Step {   // (task MI1)
    asks = null; blown = true;
    if (play.page.state === 'waiting') { play.world.bodies.length && (play.world as unknown as { blow?(d?: T.Vector3): void }).blow?.(v.set(-.4, 0, 1)); letterIn = 'none'; toL = 0; hush = false; /* (Zip's word for it is heard) */ play.loosePage(inHand.clone()); sfx.whoosh(); }
    else { letterIn = 'none'; toL = 0; }
    hush = false; air.fade(1); shot = null; stage = 'chase'; feel = 'shocked'; body('ReachUp'); const env = play.root.getObjectByName('Mira’s festival letter') ?? null; look = env?.position ?? null; floor = false; o.zipLook?.(null); flown = env?.position ?? null; if (flown) shot = 'chase'; /* (task ST1) while he stands; it lets go as he walks or looks round */ yield* wait(2.6); feel = 'curious';
    faceAt = env?.position ?? o.zip(); while (!caught) yield; shot = null; flown = null;
  }
  function* after(): Step {   // (task MI1)
    // back into her hands
    floor = true; away = 0; refused = false; feel = 'happy'; if (fell) { letterIn = 'hands'; look = inHand; handL = READ.L; handR = READ.R; toL = toR = 1; sfx.paper(); } yield* wait(1); o.zipLook?.(null); faceAt = o.zip(); look = null; yield* until(() => !guide.barkOf('Zip'), 4.2); hush = true;
    stage = 'back'; for (let i = 0; i < 3 && (i === 0 || near() > 1.9) && !refused; i++) { yield* comeBy(1.3, .55, 14); yield* until(() => still > .5, 6); }
    if (near() > TM.follow || refused) { letterIn = fell ? 'left' : 'none'; toL = fell ? 1 : 0; handL = hold.L; toR = 0; hush = false; stage = 'hold'; faceAt = o.zip(); look = null; yield* wait(.6); return yield* stay(); }   // (task MI1) he does not want company: the page is his already, and she lets him be
    beyond(mother, 4.6, 2.6, true); beyond(child, 3.6, 3.4, true); apart([...mother, ...child]);   // (task ST1)
    faceAt = o.zip(); feel = 'warm'; o.zipLook?.(headAt);
    if (!fell) { handR = GIVE; toR = 1; yield* wait(.8); letterIn = 'air'; fly = { from: zipChest().clone(), to: () => inHand, k: 0, secs: .9, end: () => { letterIn = 'hands'; } }; sfx.paper(); yield* wait(1.05); } else yield* wait(.4);
    handL = READ.L; handR = READ.R; toL = toR = 1; shot = 'toPage'; look = sheet.position; feel = null; yield* wait(.5); openTo = 1; sfx.paper(); yield* wait(.8);
    stage = 'reads'; shot = 'page'; yield* wait(1.1); speak(SAY.page, 4.6); yield* wait(1.3); shot = 'toPage'; yield* wait(.9); shot = 'face'; yield* wait(2.6); feel = 'lost'; yield* wait(1.9);   // (over her shoulder to the page, then her: it stops, and she stays with where it stops)
    feel = 'sad'; yield* wait(1.2); openTo = 0; sfx.paper(); feel = 'warm'; look = null; yield* wait(.35); speak(SAY.nearly, 1.8); yield* wait(2.2);
    // nobody wants anything
    stage = 'quiet'; const lake = new T.Vector3(40, 3.2, m.position.z - 6); toR = 0; handL = hold.L; letterIn = 'left'; faceAt = lake; look = lake; feel = 'eased'; shot = 'quiet'; drift = 0; o.zipLook?.(lake); yield* wait(1.4); feel = null; body('BreatheLook');
    const big = mother[0]; if (big) look = big.obj.position; yield* wait(TM.quiet);
    // the page is his to hold; she has another line already
    stage = 'hold'; faceAt = o.zip(); look = null; feel = 'warm'; o.zipLook?.(headAt); shot = near() < 3 ? 'hang' : null; yield* wait(.9); handR = GIVE; toR = 1; speak(SAY.hold, 2.6); yield* wait(.9);
    letterIn = 'air'; fly = { from: inHand.clone(), to: zipChest, k: 0, secs: .9, end: () => { letterIn = 'none'; } }; toL = 0; sfx.paper(); yield* wait(1.4); toR = 0; yield* wait(.8);
    return yield* stay();
  }
  /** the page is given: the floor is his. She stays near and wants nothing, until the clock lets her last line hang; it may come down once (his first word lands whole) */
  function* stay(): Step {   // (task MI1)
    given = true; floor = false; hush = false; rejoin(); /* (task ST1) */ o.zipLook?.(null); feel = 'eased'; look = null; let t = 0, turn = 3, hid = 0, since = 0;
    if (lensOn) { shot = 'rest'; yield* comeBy(2.2, 1.35, 5); } shot = null;   // (task MI1, MI1-R16) she steps out from before him while the lens waits; the way it looks becomes his own view (main.ts, viewFromShot)
    for (;;) {
      stage = 'near'; while (!hangs) { const dt: number = yield; t += dt; if (near() > 3.6 && near() < 14 && still > 1.4 && !api.aloft) { yield* comeBy(2.2, 1.35, 9); } else if (still > 1) faceAt = o.zip();
        since += dt; hid = still > 1.2 && !api.aloft && looked > 1.2 && !play.makingShot && near() <= 3.6 && pastHim(eye.copy(cam.position)) < .4 ? hid + dt : 0; if (hid > .6 && since > 6) { hid = since = 0; yield* comeBy(2.2, 1.35, 6); }   // (task MI1, MI1-R16) he has come to stand before her in the player's own view: she steps aside
        if ((turn -= dt) < 0) { turn = 5; const b = play.world.bodies[play.world.bodies.length - 1]; look = look || !b ? null : b.obj.position; } }
      stage = 'last'; look = null; if (near() > 4 && !api.aloft) yield* comeBy(2.2, 1.35, 7); yield* until(() => clock >= townUntil, TM.manners); if (!hangs) continue;
      shutEmpty(); faceAt = o.zip(); handR = hold.R; toR = 1; writes = true; last = 'writing'; shot = 'hang'; /* (as her first line was seen) */ air.write([{ text: WR.last, color: HERS }], true); look = air.at; yield* wait(.4); yield* until(() => air.written, 4); look = null; feel = 'curious'; toR = 0; writes = false; last = 'whole';
      { let seen = 0; while (hangs) { seen += yield; if (seen > 2.6 && shot) shot = null; } }   // (it waits for him, however long: Desmic, 23 Dec) (task ST1) her line is seen being written, then the picture is his own again, with him in it; the line stays where he can read it (inPicture)
      last = 'none'; shot = null; air.fade(.9); feel = 'happy'; yield* wait(1);
    }
  }
  /** a saved morning is taken up again: she stands by him, and it goes on from there. `chase`: the wind takes her page (again); `back`: it is caught, and she comes for it; `given`, `hanging`: it is his, and the clock has her last line */   // (task SV1)
  let owed: 'chase' | 'back' | 'given' | 'hanging' | null = null;   // (task SV1)
  function* again(from: NonNullable<typeof owed>): Step {   // (task SV1)
    const [x, z] = placeBy(2.2, 1.35), h = o.zip(); m.position.x = x; m.position.z = z; m.rotation.y = Math.atan2(-(h.x - x), -(h.z - z)); faceAt = h; who?.play(null);   // (task SV1)
    if (who) { wasAct0 = true; who.act = hands; } m.userData.welcoming = true;   // (task SV1)
    if (from === 'chase') { letterIn = 'left'; toL = 1; yield* wait(1.4); yield* blow(); return yield* after(); }   // (task SV1)
    return yield* from === 'back' ? after() : stay();   // (task SV1)
  }   // (task SV1)
  let held = false;   // (task MI1)
  const boxAt = (p: T.Vector3) => { v.copy(p).project(cam); if (v.z >= 1) return null; const H = innerHeight, x = (v.x * .5 + .5) * innerWidth, y = (.5 - v.y * .5) * H, k = H / (2 * Math.max(.5, cam.position.distanceTo(p)) * Math.tan(cam.fov * Math.PI / 360)), s = air.size; return { x0: x - s.w * k / 2, y0: y - s.h * k / 2, x1: x + s.w * k / 2, y1: y + s.h * k / 2, k }; };   // (task MI1)
  let lift = 0; const base = new T.Vector3();   // (task MI1) `base`: her line's place before it is lifted
  /** her writing stands over his open line, never on it */
  function clearOfHis(dt: number) {   // (task MI1)
    const B = sayGround.box, A = air.root.visible ? boxAt(air.at) : null; let to = 0;
    if (A && B && A.x1 > B.x0 - 8 && A.x0 < B.x1 + 8 && A.y1 > B.y0 - 6 && A.y0 < B.y1 + 6) to = Math.min((A.y1 - B.y0 + 10) / A.k, Math.max(0, (A.y0 - 8) / A.k));
    lift += (to - lift) * Math.min(1, dt * 5); air.at.y += lift;
  }
  /** (task SB3, V2-12: "a dozen tiny lamps", just finished, was cut in half by the top of a phone's picture) any part of her writing that is in the picture brings the whole of it in */
  let inDown = 0;   // (task SB3) m
  function wholeInPicture(dt: number) {   // (task SB3)
    const A = air.root.visible && stage !== 'last' ? boxAt(air.at) : null, top = Math.max(10, innerHeight * .03); let to = 0; if (A && A.x1 > 0 && A.x0 < innerWidth && A.y0 < top && A.y1 > -innerHeight * .35) to = (top - A.y0) / A.k;
    inDown += (to - inDown) * Math.min(1, dt * (to > inDown ? 14 : 4)); air.at.y -= inDown;
  }
  /** (task ST1, AP1-07a: "a dozen tiny" lost its first or last word whenever the view turned) and the sides: any part of it in the picture brings it in whole. One quite out of it is left alone */
  let inSide = 0;   // (task ST1) m
  function sidesInPicture(dt: number) {   // (task ST1)
    let to = 0; if (air.root.visible && stage !== 'last') { const D = -v2.copy(air.at).applyMatrix4(cam.matrixWorldInverse).z, half = D * Math.tan(cam.fov * Math.PI / 360) * cam.aspect, s = air.span, l = v2.x - s.l, r = v2.x + s.r, edge = half * .9; if (D > .5 && r > -half && l < half) to = l < -edge ? -edge - l : r > edge ? edge - r : 0; }
    inSide += (to - inSide) * Math.min(1, dt * (Math.abs(to) > Math.abs(inSide) ? 24 : 4)); air.at.addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 0), inSide);
  }
  /** her last line is where he can read it, wherever he looks: near the picture's edge it slides in, all of it (MI1-D12: only its middle did) */
  function inPicture() {   // (task MI1)
    v.copy(air.at).project(cam); const lo = .1, hi = .62, D = cam.position.distanceTo(air.at), d = T.MathUtils.clamp(D, 3, 7), back = v.z >= 1, s = air.span;
    const half = (back ? D * .84 : -v2.copy(air.at).applyMatrix4(cam.matrixWorldInverse).z) * Math.tan(cam.fov * Math.PI / 360) * cam.aspect; let x0 = Math.max(-.5, s.l / half - .94), x1 = Math.min(.5, .94 - s.r / half); if (x0 > x1) x0 = x1 = (x0 + x1) / 2;   // (task MI1, MI1-D12) m across half the picture where it stands; how far its place may go to each side
    if (v.z < 1 && v.x >= x0 && v.x <= x1 && v.y >= lo && v.y <= hi) return;
    v.set(back ? 0 : T.MathUtils.clamp(v.x, x0, x1), back ? .42 : T.MathUtils.clamp(v.y, lo, hi), .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position); air.at.copy(v);
  }
  let run: Step | null = null, wasAct0 = false;

  const api = {   // (task MI1)
    /** she has the floor: from her line hanging to the wind, and from the catch to the page given */
    get floor() { return floor && !dead; }, /** nobody else speaks now (the town answers with gestures) */ get hush() { return hush && !dead; },
    get given() { return given; }, get last() { return last; }, get named() { return called; }, get ready() { return !!who?.ready; }, get near() { return near(); }, get lens(): Shot | null { return lensOn && (!dead || held) ? lens : null; },
    /** the letter is hers until the wind takes it: the play does not let it go by itself */
    get keeps() { return !dead && !blown; },
    get state() { return { stage, floor, hush, given, last, refused, dead, asks, shot: lensOn ? shot : null, text: air.root.visible ? air.text : '', near: +near().toFixed(2), at: [+m.position.x.toFixed(2), +m.position.z.toFixed(2)], walking: path.length > 0, pet: !!pet, mother: mother.length, brood: brood.length, letter: letterIn, open: +openK.toFixed(2), named: nameT > 0, fell, feel, directed: !!m.userData.directed, stepping: !!m.userData.stepping }; },
    get lineAt() { return air.root.position; },
    /** where her writing stands in the picture (px of the window), or null when there is none: other lettering keeps out of it */
    get box() { return air.root.visible && on ? boxAt(air.root.position) : null; },   // (task MI1)
    /** her page is open and being read: no other lettering in this picture */
    get reads() { return !dead && (stage === 'reads' || (stage === 'back' && openTo > 0)); },   // (task MI1)
    /** letters he struck himself on the line that is open */
    get hand() { return struck; },   // (task MI1)
    /** he is off the paving: on a stone, a rail or a bed, or in the air (city/leap-place.ts); the clock is told */
    get aloft() { const p = (window as unknown as { __vlLeap?: { pose?: { up?: boolean; stand?: number } } }).__vlLeap?.pose; return !!p && (!!p.up || (p.stand ?? 0) > .3); },   // (task MI1, HP1-R2)
    /** (the run says it each frame) what he makes now calls the Warden */
    armed: false,   // (task MI1)
    /** what is made under her last line stands beside her, on the open side of the picture (made far off, the people hid it) */
    get beside(): { x: number; y: number; z: number } | null { if (last !== 'whole' || dead || !lensOn || !api.armed || near() > 6.5 /* (too far off to see it) */) return null; const p = m.position, dx = lens.look.x - lens.pos.x, dz = lens.look.z - lens.pos.z, d = Math.hypot(dx, dz) || 1; return { x: p.x + (dz * 1.35 + dx * 1.1) / d, y: p.y + 1, z: p.z + (-dx * 1.35 + dz * 1.1) / d }; },   // (task MI1)
    // ── what the morning's clock says (task MI1) ──
    setOut() { if (on || dead) return; on = true; run = scene(); run.next(); },
    hang() { hangs = true; }, down() { hangs = false; },
    /** a saved morning is taken up again (run/morning.ts): as soon as her model can act */   // (task SV1)
    takeUp(from: NonNullable<typeof owed>) { if (on || dead) return; owed = from; stage = from === 'chase' ? 'chase' : from === 'back' ? 'back' : 'near'; if (from !== 'chase') blown = caught = true; given = from === 'given' || from === 'hanging'; },   // (task SV1)
    tick(dt: number) {   // (task MI1)
      if (dead) { if (going >= 0 && dt > 0) { going += dt; if (last !== 'none') inPicture(); /* (MI1-D12: the lens may still move) */ air.tick(dt, cam); } return; }   // (the scene's first moments: her line stands white)
      if ((window as unknown as { __vlPeopleLost?: Set<string> }).__vlPeopleLost?.has('mira') && !document.getElementById('loading')?.dataset.held) couldNotLoad();   // (task MI1, MI1-R21: put up again when a lost picture came back and took it down) (the morning cannot go on without her)
      if (dt <= 0) return; if (!line()?.isOpen || !line()!.text.trim()) struck = 0; dt = Math.min(dt, .1); openFor = line()?.isOpen ? openFor + dt : 0; clock += dt; { const s = line()?.isOpen ? line()!.text : ''; if (s !== lineWas) { lineWas = s; lineT = 0; } else lineT += dt; }
      if (floor && !refused && near() > TM.follow) { away += dt; if (away > TM.away) refused = true; } else if (!refused) away = 0;
      if (stage === 'comes' && near() < 3) hush = true;   // (no new voice starts as she reaches him)
      if (nameT > 0) { nameT -= dt; if (!on || !path.length) { if (!on) { m.userData.directed = { look: zipHead.copy(o.zip()).setY(o.zip().y + 1.35), feel: 'curious' }; if (nameT <= 0) delete m.userData.directed; } } }
      if (owed && !on && who?.ready) { on = true; run = again(owed); owed = null; run.next(); }   // (task SV1)
      if (!on) { was.copy(o.zip()); return; }
      headAt.copy(m.position).setY(m.position.y + 1.45);
      if (run && run.next(dt).done) run = null;
      const keep = look, f = feel; if (nameT > 0 && asks !== 'gap') { look = null; feel = 'curious'; if (!path.length && stage !== 'reads' && stage !== 'quiet') faceAt = o.zip(); }
      tickHer(dt); if (nameT > 0 && asks !== 'gap') { look = keep; feel = f; }
      if (stage !== 'near' && stage !== 'last') { const z = o.zip(), k = stage === 'comes' ? 1 : .8; air.at.set(z.x + (m.position.x - z.x) * k, m.position.y + 2.72, z.z + (m.position.z - z.z) * k); } else air.at.copy(base).lerp(v.copy(m.position).setY(m.position.y + 2.72), Math.min(1, dt * 3));
      if (stage === 'last') inPicture(); base.copy(air.at); sidesInPicture(dt); /* (task ST1) */ clearOfHis(dt); /* (task MI1, MI1-R25) her last line too */ wholeInPicture(dt);   // (task SB3)
      tickPaper(dt); tickThings(dt); tickLens(dt); air.tick(dt, cam);
    },
    /** he has come (or the run is over): everything of hers is let go where it is. `half`: the letters he had on his line: they stand on the end of hers, and all of it is white
     *  until `cut()`. Returns the word that was cut (his, or the one she had begun herself) */
    release(half = ''): string {   // (task MI1)
      if (dead) return ''; const end = half.trim().split(/\s+/).pop()!.slice(0, 14), cutWord = isBlocked(DREAM_WORDS, half) || isBlocked(DREAM_WORDS, end) ? '' : half.trim(); /* (MI1-R24: a word the guard stops is never lettered on her line) */ dead = true; floor = false; run = null; path = []; hush = false; asks = null;
      if (play.say === mySay) play.say = say0; if (play.onSaid === mySaid) play.onSaid = said0; if (play.onPageCaught === myCaught) play.onPageCaught = caught0; if (guide.bark === myBark) guide.bark = bark0;
      for (const [n, f] of LISTENS) window.removeEventListener(n, f as EventListener, true); delete m.userData.shotSubject;   // (task MI1)
      m.userData.stepping = false; m.userData.welcoming = m.userData.herFloor = false; delete m.userData.directed; if (who) { if (wasAct0) who.act = wasAct; if (on) { who.play(null); who.over(null); } } o.zipLook?.(null);
      if (pet) { pet.b.obj.visible = true; pet.b.mode = 'ground'; pet = null; } if (drift >= 0) for (const b of [...mother, ...child, ...brood]) if (b.mode === 'owned' && play.world.bodies.includes(b)) { b.mode = 'float'; b.home.copy(b.obj.position); }
      tray.visible = sheet.visible = false; going = 0; if (last !== 'none' && !lensOn) { shot = 'hang'; wayOf = null; takeIt(0); lensOn = true; } /* (MI1-R15: she is in the picture as he comes, wherever he stood or looked) */ held = lensOn && last !== 'none';   // (the lens stays where it was until the cut)
      if (last !== 'none' && air.root.visible) { if (cutWord) air.add({ text: end, color: HIS }); air.finish(); air.whiten(); } else air.fade(.5);
      return cutWord;
    },
    /** the scene's first cut: her line is gone with it */
    cut() { held = false; if (going < 0) return; going = -1; air.root.visible = false; air.dispose(); group.removeFromParent(); },   // (task MI1)
  };
  (window as unknown as { __vlMira?: unknown }).__vlMira = api;   // (task MI1) (probes)
  return api;
}
