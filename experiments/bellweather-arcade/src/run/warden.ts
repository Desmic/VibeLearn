// The Warden's scene (split from first-run.ts by task SP1; first owner: AF1): his figure and the stage, Mira's dome, the words lifted off
// people, her light, the scene's shots, Mira directed, the steps, and what leaves the picture for him.
import * as T from 'three';
import { FIRST_RUN } from '../worlds/first-words-run';
import type { Directed } from '../people/real-people';
import { glyph, setHolo } from '../kit/holo';
import { inked } from '../city/quiet-signs';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import { buildWardenLeaves } from './warden-leaves';   // (task AF1)
import { buildPageKept } from '../city/page-kept';   // (task AF1)
import { buildShellSaysNo } from '../city/shell-says-no';   // (task AF1)
import { ZIP_FORM } from '../zip-rig';
import { ownFov } from '../kit/own-lens';   // (task ST1, SHOTS-1)
import type { Comes } from './morning-clock';   // (task MI1)
import type { RunCtx, Shot, V3 } from './run-ctx';   // (task SP1)

export interface RunWarden {
  sceneT: number;
  stepI: number;
  shotId: string | null;
  shotT: number;
  readonly D: (typeof FIRST_RUN)['stage']['dome'];
  readonly domeMat: T.ShaderMaterial;
  readonly dome: T.Mesh<T.SphereGeometry, T.ShaderMaterial, T.Object3DEventMap>;
  domeK: number;
  readonly domeTo: number;
  readonly tickLifts: (dt: number) => void;
  readonly glowBack: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial, T.Object3DEventMap>;
  stepK: number;
  readonly stepFrom: T.Vector3;
  readonly stepTo: T.Vector3;
  goneT: number;
  readonly miraFrom: T.Vector3;
  readonly miraTo: T.Vector3;
  walkK: number;
  readonly walkAt: number;
  readonly shotV: Shot;
  readonly placeShot: (id: string) => void;
  readonly drift: T.Vector3;
  jokeT: number;
  readonly lookV: T.Vector3;
  readonly faceWarden: () => number;
  readonly zipEyes: () => T.Vector3;
  readonly tickMira: (dt: number) => void;
  lineUp: boolean;
  lineEnd: number;
  readonly STEPS: (typeof FIRST_RUN)['steps'];
  readonly doStep: (id: string) => void;
  readonly upShot: (id: string | null) => void;
  readonly come: (why?: Comes | 'asked') => void;   // (task MI1)
  /** (task AF1) the minute after: stepped each frame before his figure is, and its own two pictures placed as they run */
  readonly tickAftermath: (dt: number) => void;   // (task AF1)
  readonly sceneShot: () => Shot;   // (task AF1)
}

export function buildWarden($: RunCtx): RunWarden {   // (task SP1)
  const o = $.o;   // (task SP1)
  const wHands = new T.Vector3();
  let sceneT = -1, stepI = 0, shotId: string | null = null, shotT = 0;
  const zipMark = new T.Vector3();

  // ── the Warden: far and still in the morning; at the stage for the scene ──
  if ($.W) { o.scene.add($.W.root); $.W.root.visible = false; $.W.show(0, true); $.W.act(0, .55); }
  const placeStage = () => { if (!$.W) return; $.W.root.position.copy($.wAt); $.W.root.rotation.y = Math.atan2(0 - $.wAt.x, 5 - $.wAt.z); $.W.show(1, true); $.W.act(0, .6); };
  o.anchor('Warden', () => $.W && $.W.shown > .5 ? $.W.head.getWorldPosition($.tmp2).setY($.tmp2.y + $.H * .15) : null);
  const handsAt = () => $.W ? ($.W.heart.getWorldPosition(wHands), wHands) : wHands.copy($.wHead);

  // ── Mira's dome: she makes it herself, over the two of them ──
  const D = $.S.dome;
  const domeMat = new T.ShaderMaterial({
    uniforms: { uCol: { value: new T.Color(D.color) }, uRim: { value: new T.Color(D.rim) }, uK: { value: 0 }, uT: { value: 0 }, uC: { value: new T.Vector3() } },
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = position; vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uCol, uRim, uC; uniform float uK, uT; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW;
      void main(){ float f = 1. - abs(dot(normalize(vN), vV)); float rim = pow(f, 2.2);
        float grow = smoothstep(uK * 1.6 - .12, uK * 1.6, 1. - vP.y / ${D.r.toFixed(2)} + .02);   // it rises from the ground up
        float cells = .5 + .5 * sin(vP.x * 26. + uT) * sin(vP.y * 24. - uT * .7) * sin(vP.z * 25.);
        // (round 2: it washed their faces to pale) the near shell, between the lens and them, is only its rim; the light is behind and round them
        // with the lens inside it (the reverse on her face) the whole shell is only a faint rim
        float shell = (gl_FrontFacing ? .18 : 1.) * (distance(cameraPosition, uC) < ${(D.r * 1.08).toFixed(2)} ? .12 : 1.);
        // (task AN5 r2) the shell where it passes close by the lens goes: seen edge-on from a lens on it, it lay across her face as a
        // flat band (the reverse on her decision)
        shell *= smoothstep(.25, .9, distance(cameraPosition, vW));
        vec3 c = (uCol * (.07 + .1 * cells) * smoothstep(.3, .9, f) + uRim * rim * .75) * shell; gl_FragColor = vec4(c * min(1., uK * 1.2) * (1. - grow), 1.); }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(D.r, 48, 20, 0, Math.PI * 2, 0, Math.PI * .5), domeMat); dome.visible = false; dome.renderOrder = 9; o.scene.add(dome);
  let domeK = 0, domeTo = 0;

  // ── the glyphs that lift off people, and come home ──
  const G = $.F.glyphs, WT = { height: .22, rise: .55, secs: 3.6, stagger: 1.5, color: '#f4f6fa', least: 22 /* (task SB3, V4-12: 12 was the height of the sheet, its letters 4) */, small: 500, share: .036 /* (task SB3, V3-04: and never under this share of the picture's height: specks on a large screen) */, few: 2 /* (task QM2, SB3-R13) `least` px high on the screen, never less; on a picture under `small` px high only `few` a person, or they lie on one another */ };
  const lifts: { m: T.Mesh; from: T.Vector3; head: () => T.Vector3; t: number; back: boolean; /** (task SB3) how much of it is left where another lies */ k?: number }[] = [];
  const heads = (but: string[] = []) => {
    const hs: (() => T.Vector3)[] = [];
    for (const a of $.court()?.actors ?? []) if (!but.includes(a.id)) { const v = new T.Vector3(); hs.push(() => a.p.head.getWorldPosition(v).setY(v.y + .44) /* (task SB3: they come from over the head, not across the face; was .18) */); }
    for (const f of o.folk) if (f.visible && Math.hypot(f.position.x, f.position.z - 4.5) < G.near) { const v = new T.Vector3(); hs.push(() => v.copy(f.position).setY(f.position.y + 2.02 * f.scale.y) /* (task SB3: was 1.75) */); }
    return hs;
  };
  const lift = (back: boolean, but: string[] = []) => heads(but).forEach((h, j) => { const per = o.host.clientHeight < WT.small ? Math.min(G.per, WT.few) : G.per; for (let i = 0; i < per; i++) {   // (task QM2, SB3-R13)
    const m = inked(glyph(G.words[(i * 5 + j * 3) % G.words.length], { height: WT.height, color: WT.color, intensity: 1.05, backing: false }) as T.Mesh); /* (task SB3: words, not dark cards) */ const mt = m.material as T.Material & { opacity: number }; mt.transparent = true; mt.opacity = 0; mt.depthWrite = false;
    m.onBeforeRender = (_r, _s, cam) => { m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); };   // (task QM2, SB3-R5) it faces the lens that draws it: copied as it moved, it was the last shot's, and a word stood mirrored for one picture after a cut
    m.visible = false; o.scene.add(m); lifts.push({ m, from: h().clone(), head: h, t: -(i / per) * WT.stagger - j * .16 - Math.random() * .3, back }); } });
  const liftAt = new T.Vector3();
  const tickLifts = (dt: number) => { const up: { x: number; y: number; w: number }[] = []; /* (task SB3) */ for (let i = lifts.length - 1; i >= 0; i--) { const L = lifts[i]; L.t += dt; if (L.t < 0) continue;
    const u = Math.min(1, L.t / WT.secs), e = u * u * (3 - 2 * u), mt = L.m.material as T.Material & { opacity: number }, to = handsAt();
    if (!L.back) liftAt.copy(L.from).setY(L.from.y + WT.rise * Math.min(1, u * 2.5)).lerp(to, Math.max(0, e - .28) / .72);
    else liftAt.copy(to).lerp(L.head(), e);
    // (task SB3, V3-04, V3-18, V4-12) all of them go to one place, and lay on one another there: one that would lie on another is out until it is clear of it, the newest first
    { const P = liftAt.clone().project(o.camera), H = o.host.clientHeight, g = (L.m.geometry as T.PlaneGeometry).parameters, tall = Math.max(WT.least, WT.share * H, WT.height * L.m.scale.y * H / (2 * (o.camera as T.PerspectiveCamera).position.distanceTo(liftAt) * Math.tan(T.MathUtils.degToRad((o.camera as T.PerspectiveCamera).fov / 2)))), at = { x: (P.x * .5 + .5) * o.host.clientWidth, y: (.5 - P.y * .5) * H, w: tall * g.width / g.height }, free = !up.some(q => Math.abs(q.x - at.x) < (q.w + at.w) * .45 && Math.abs(q.y - at.y) < tall * .75); if (free) up.push(at); L.k = Math.max(0, Math.min(1, (L.k ?? 0) + (free ? dt * 5 : -dt * 8))); }   // (task SB3)
    L.m.visible = true; L.m.position.copy(liftAt); L.m.quaternion.copy(o.camera.quaternion); setHolo(mt, { opacity: Math.sin(Math.PI * u) * .85 * (L.k ?? 1) /* (task SB3) */ }); /* (task SB3: it did not fade: this material's strength is its own) */ const cam = o.camera as T.PerspectiveCamera; L.m.scale.setScalar(Math.max(L.back ? .5 + .5 * e : 1 - .5 * e, Math.max(WT.least, WT.share * o.host.clientHeight) * 2 * cam.position.distanceTo(liftAt) * Math.tan(T.MathUtils.degToRad(cam.fov / 2)) / (Math.max(1, o.host.clientHeight) * WT.height)));   // (task QM2, SB3-R13) on a phone they were 5 to 8 px high
    if (u >= 1) { L.m.removeFromParent(); lifts.splice(i, 1); } } };

  // ── her light as she goes ──
  // (task SM1, MR1-D2) his light behind Mira: no core and no rim, one long fall from its middle (a hard gradient clipped to a white disc and took her with it)
  const glowTex = (() => { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!, d = x.createImageData(N, N); for (let i = 0; i < N * N; i++) { const r = Math.hypot((i % N) + .5 - N / 2, Math.floor(i / N) + .5 - N / 2) / (N / 2), a = Math.pow(Math.max(0, 1 - r * r), 2.6); d.data[i * 4] = 255; d.data[i * 4 + 1] = 246 - 14 * r; d.data[i * 4 + 2] = 228 - 50 * r; d.data[i * 4 + 3] = Math.round(255 * a); } x.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
  const glowBack = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowTex, color: new T.Color('#fff1d6'), transparent: true, depthWrite: false, opacity: 0 /* (laid over, not added: added to the sky it passed white, and the bloom of it washed over her) */, toneMapped: false })); glowBack.visible = false; glowBack.renderOrder = 8; o.scene.add(glowBack);   // (task MR1) the light behind her, she against it
  let miraSide = 1, stepK = -1; const stepFrom = new T.Vector3(), stepTo = new T.Vector3();   // (task MF2)
  let goneT = -1; const miraFrom = new T.Vector3(), miraTo = new T.Vector3(), miraSpot = new T.Vector3();
  let walkK = -1, walkAt = 0;   // (task MF2, R15) `walkAt`: when, on the scene's clock, she sets out
  const lessMotion = () => !!(document.getElementById('reduced') as HTMLInputElement | null)?.checked;   // (task MF2, R16)

  // ── the shots ──
  const shotV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 };
  const zipFrame = (off: V3) => { const z = o.zip(); $.toW.set($.wAt.x - z.x, 0, $.wAt.z - z.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); return $.tmp.copy(z).addScaledVector($.side, off[0]).addScaledVector($.toW, off[2]).setY(z.y + off[1]); };
  /** (task ST2) the lens keeps its heading and tilts until the top of the Warden's hood stands at `top` (0 the middle, 1 the edge): he is whole wherever Zip stood when it began */
  const crown = (top: number, lens: number) => { const p = shotV.pos, h = $.tmp.copy(shotV.look).sub(p).setY(0).normalize(), c = $.tmp2.copy($.wHead).sub(p), t = Math.atan2(c.y + 3, c.x * h.x + c.z * h.z) - Math.atan(top * Math.tan(lens * Math.PI / 360)); shotV.look.copy(p).addScaledVector(h, 6).setY(p.y + Math.tan(t) * 6); };
  /** (task ST2) at a cut, whoever stands in the picture nearer to the lens than the shot's `clear` (m) is out of it until the next one: a head stood before Mira as she was taken */
  const outOf: T.Object3D[] = []; let clearedFor: string | null = null;
  const clearFolk = (id: string | null) => {
    if (id === clearedFor) return; clearedFor = id; for (const r of outOf.splice(0)) r.traverse(y => unseen(y, false)); if (!id || id === 'old') return;
    { const s = leaves.shot(id); if (s) { shotV.pos.copy(s.pos); shotV.look.copy(s.look); } }
    const S = ($.F.shots as Record<string, { clear?: number; /** whoever the picture's side would cut, up to this far (m), is out of it */ edge?: number; /** the player's own things: this far from the lens (m) */ things?: number; lens?: number }>)[id], near = S?.clear ?? 1.3, stay: unknown[] = id === 'leaves' ? $.F.follow.ids.map(q => $.court()?.actors.find(a => a.id === q)?.p.root) : [], cam = o.camera as T.PerspectiveCamera, wide = Math.tan((S?.lens ?? ownFov(cam)) /* (task ST1, SHOTS-1) the field it will be drawn at: straight after the cut the camera still has the one before */ * Math.PI / 360) * cam.aspect, h = shotV.look.clone().sub(shotV.pos).setY(0).normalize(), at = new T.Vector3();
    const ask = (r: T.Object3D, near: number) => { if (!r.visible || r === o.mira || stay.includes(r) || outOf.includes(r)) return; r.getWorldPosition(at).sub(shotV.pos).setY(0); const f = at.dot(h), side = Math.abs(at.x * h.z - at.z * h.x); if ((at.length() < near && f > -.3 && side < Math.max(.2, f) * wide + .5) || (S?.edge && f > 0 && f < S.edge && Math.abs(side - f * wide) < 1.1 /* (task ST2) she bends into it */)) { outOf.push(r); r.traverse(y => unseen(y, true)); } };
    for (const a of $.court()?.actors ?? []) ask(a.p.root, near); o.scene.traverse(x => { if (x.name === 'Townsperson') ask(x, near); });
    if (S?.things) o.scene.traverse(x => { if (x.userData.saidThing) ask(x, S.things!); });
  };
  const placeShot = (id: string) => { place(id); clearFolk(id); };   // (task ST2)
  const place = (id: string) => {
    const s = ($.F.shots as Record<string, { pos?: V3; look?: V3; zip?: V3; mira?: V3; at?: V3; toWarden?: boolean; pair?: number; rev?: V3; lens?: number; /** (task SB3, AP1-24) */ aside?: number; /** (task ST2) */ over?: V3; crown?: number; own?: V3; behind?: V3; ahead?: [number, number]; face?: V3; aim?: V3; beside?: number; pov?: V3; /* (task MF2) */ turn?: number; dist?: number; up?: number; eye?: number }>)[id]; if (!s) return;
    $.setLens(s.lens ?? null);
    // (round 2) the reverse: from behind Zip's shoulder toward her face (`rev`: side, up, back from Zip), held, her place stays in it
    // (task AN5 r2) `side` toward the Warden (her face is turned to him) and `back` away from her: the lens behind Zip, not between them
    if (s.rev && o.mira) { const z = o.zip(), m = o.mira.position; $.tmp.set(z.x - m.x, 0, z.z - m.z).normalize(); $.side.set($.tmp.z, 0, -$.tmp.x); if ($.side.x * ($.wAt.x - z.x) + $.side.z * ($.wAt.z - z.z) < 0) $.side.negate(); shotV.pos.copy(z).addScaledVector($.side, s.rev[0]).addScaledVector($.tmp, s.rev[2]).setY(z.y + s.rev[1]); shotV.look.copy(m).add($.tmp2.set(...(s.at ?? [0, 1.25, 0]))); return; }
    // (task MR1) her own shot, the one from behind her as she goes, and his two near ones
    if (s.own && o.mira) { const m = o.mira.position, z = o.zip(); $.toW.set($.wAt.x - m.x, 0, $.wAt.z - m.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); if ($.side.x * (z.x - m.x) + $.side.z * (z.z - m.z) < 0) $.side.negate(); shotV.pos.copy(m).addScaledVector($.side, s.own[0]).addScaledVector($.toW, s.own[2]).setY(m.y + s.own[1]); shotV.look.copy(m).add($.tmp2.set(...s.at!)).addScaledVector($.side, s.beside ?? 0 /* (task MF2) */); return; }   // (task MR1)
    if (s.face && s.aim) { const on = (v: V3): V3 => [v[0] * miraSide, v[1], v[2]]; shotV.pos.copy(zipFrame(on(s.face))); shotV.look.copy(zipFrame(on(s.aim))); return; }   // (task MF2)
    if (s.over && o.mira) { const m = o.mira.position; shotV.pos.copy(zipFrame([s.over[0] * miraSide, s.over[1], s.over[2]])); shotV.look.copy(m).lerp($.wAt, .1); crown(s.crown!, s.lens!); return; }   // (task ST2) over his shoulder: him, her and the Warden in one picture
    if (s.pov && o.mira) { const z = o.zip(), m = o.mira.position; $.toW.set(m.x - z.x, 0, m.z - z.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); shotV.pos.copy(z).addScaledVector($.toW, s.pov[0]).addScaledVector($.side, s.pov[2] * miraSide).setY(z.y + s.pov[1]); shotV.look.copy(m).add($.tmp2.set(s.at![0] * miraSide, s.at![1], s.at![2])); return; }   // (task MF2)
    if (s.behind && o.mira) { const m = o.mira.position, z = o.zip(); $.toW.set($.wAt.x - m.x, 0, $.wAt.z - m.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); if ($.side.x * (z.x - m.x) + $.side.z * (z.z - m.z) > 0) $.side.negate(); shotV.pos.copy(m).addScaledVector($.side, s.behind[0]).addScaledVector($.toW, -s.behind[2]).setY(m.y + s.behind[1]); shotV.look.copy(m).addScaledVector($.toW, s.ahead![0]).setY(m.y + s.ahead![1]); if (s.crown) crown(s.crown, s.lens!); /* (task ST2) */ return; }   // (task MR1)
    if (s.face) { shotV.pos.copy(zipFrame(s.face)); shotV.look.copy(o.zip()).add($.tmp2.set(...s.at!)); return; }   // (task MR1)
    if (s.turn !== undefined && o.mira) { const z = o.zip(), m = o.mira.position, a = new T.Vector3(m.x - z.x, 0, m.z - z.z).normalize().multiplyScalar(1 - s.turn), b = new T.Vector3($.wAt.x - z.x, 0, $.wAt.z - z.z).normalize().multiplyScalar(s.turn); a.add(b).normalize(); shotV.pos.copy(z).addScaledVector(a, s.dist!).setY(z.y + s.up!); shotV.look.copy(z).setY(z.y + s.eye!); return; }   // (ZF1; its place from `give`: task MR1)
    if (s.pos) shotV.pos.set(...s.pos); else if (s.zip) shotV.pos.copy(zipFrame(s.zip));
    else if (s.mira && o.mira) { const m = o.mira.position; $.toW.set($.wAt.x - m.x, 0, $.wAt.z - m.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); shotV.pos.copy(m).addScaledVector($.side, s.mira[0]).addScaledVector($.toW, s.mira[2]).setY(m.y + s.mira[1]); }
    // (task SB3, AP1-24) off the robe, to the nearer side (the other one where Mira would stand over him there); once, as the shot begins
    if (s.pos && s.aside) { const z = o.zip(), m = o.mira?.visible ? o.mira.position : null, p = s.pos, k = s.aside, d = Math.max(3, z.z - p[2]), D = $.wAt.z - p[2], off = (z.x - p[0]) / d - ($.wAt.x - p[0]) / D;
      const at = (side: number) => (z.x / d - $.wAt.x / D - side * k) / (1 / d - 1 / D), apart = (x: number) => m ? Math.abs((z.x - x) / d - (m.x - x) / Math.max(1, m.z - p[2])) : 1;
      if (Math.abs(off) < k - .02) { const near = at(off >= 0 ? 1 : -1), far = at(off >= 0 ? -1 : 1); shotV.pos.x = apart(near) < .15 && apart(far) >= .15 && Math.abs(far) < 2.6 ? far : near; } }
    if (s.look) shotV.look.set(...s.look);
    else if (s.toWarden) shotV.look.copy($.wHead).lerp(handsAt(), .35);
    else if (s.mira && o.mira) shotV.look.copy(o.mira.position).add($.tmp2.set(...(s.at ?? [0, 1.3, 0])));
    else if (s.at) { const z = o.zip(); shotV.look.copy(z).add($.tmp2.set(...s.at)); }
    else if (s.pair !== undefined) { const z = o.zip(); shotV.look.copy(z).lerp(o.mira?.visible ? o.mira.position : z, .5).setY(z.y + s.pair); }
  };
  const drift = new T.Vector3();

  // ── Zip in the scene: facing him; the joke (he pats himself down and looks round his feet for it) ──
  let jokeT = -1; const lookV = new T.Vector3();
  const faceWarden = () => { const z = o.zip(); return Math.atan2(-($.wAt.x - z.x), -($.wAt.z - z.z)); };

  // (task MR1) Mira directed by the scene (src/people/real-people.ts Directed): the last word on what she does, looks at and feels
  const LOOK = { turn: .45 /* (task MF2: he is behind her now; was .22) */, rate: 2.6 }; let turnTo = 0, turned = 0;
  const direct = (d: Directed | null) => { if (o.mira) o.mira.userData.directed = d ?? undefined; turnTo = 0; if (!d) turned = 0; };
  const miraYaw = () => { const m = o.mira!.position; return Math.atan2(-($.wAt.x - m.x), -($.wAt.z - m.z)); };
  const zipEyes = () => { const z = o.zip(); return new T.Vector3(z.x, z.y + (ZIP_FORM.head > .5 ? ZIP_FORM.head : 1.38) - .24 /* (a look is measured from the neck: this is his eyes from hers) */, z.z); };
  /** the people of the street do not smile behind the scene */
  const crowd = (on: boolean) => o.scene.traverse(x => { if (x.name !== 'Townsperson' || !x.userData.person) return; if (!on) { const m = x.userData.directed?.motion; delete x.userData.directed; if (m) x.userData.person.motion(null); /* (task MF2) */ return; } let who = ''; x.traverse(y => { if ($.F.crowd.of[y.name]) who = y.name; }); const own = $.F.crowd.of[who], yaw = x.rotation.y; x.userData.directed = { feel: own?.feel ?? $.F.crowd.feel, ...(own?.motion ? { motion: own.motion } : {}) /* (task MF2) */, ...(own?.down ? { look: new T.Vector3(x.position.x - Math.sin(yaw) * .7, x.position.y + .3, x.position.z - Math.cos(yaw) * .7) } : {}) } satisfies Directed; if (own?.motion) x.userData.person.motion(own.motion); /* (task MF2) */ });
  /** her body follows her look a part of the way, after it */
  const tickMira = (dt: number) => { if (!o.mira?.userData.directed) return; turned += (turnTo - turned) * Math.min(1, dt * LOOK.rate); const z = o.zip(), m = o.mira.position, a = miraYaw(), b = Math.atan2(-(z.x - m.x), -(z.z - m.z)); o.mira.rotation.y = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * turned; };
  // (task MR1, W09, W02) a line and the cut after it: said to its end, taken down, then the cut
  let lineUp = false, lineEnd = 0;

  // ── (task AF1) the minute after: the reach, the old man, his going, her page, the shell's answers ──
  const eyesTo = (w: T.Vector3 | null) => o.zipLook?.(w), trapOf = () => ($.play() as unknown as { trap?: { state: string; close(lead?: () => number, from?: number): void; tick(dt: number): void; seam: T.Vector3; onNo?: unknown } } | null)?.trap ?? null;   // (task AF1)
  const leaves = buildWardenLeaves({ scene: o.scene, warden: $.W, zip: o.zip, ground: () => o.zip().y, trap: trapOf, person: id => $.court()?.actors.find(a => a.id === id)?.p.root ?? null, pulse: k => o.zipPulse?.(k), less: lessMotion });   // (task AF1)
  const kept = buildPageKept({ scene: o.scene, zip: o.zip, ground: () => o.zip().y, play: () => $.play() as unknown as ReturnType<Parameters<typeof buildPageKept>[0]['play']>, look: eyesTo, less: lessMotion,   // (task AF1)
    free: () => $.phase === 'after' && !$.near.on && !$.openNow() && !($.play() as unknown as { inward?: { open: boolean } } | null)?.inward?.open && !$.dream()?.line.isOpen });   // (task AF1)
  const saysNo = buildShellSaysNo({ scene: o.scene, camera: o.camera, ground: () => o.zip().y, look: eyesTo, walkable: o.walkable, less: lessMotion });   // (task AF1)
  const tickAftermath = (dt: number) => { leaves.tick(dt); const tr = trapOf(); if (tr && !tr.onNo) tr.onNo = saysNo.no; saysNo.tick(dt); kept.tick(dt); };   // (task AF1)
  const sceneShot = () => { const s = leaves.shot(shotId); if (s) { shotV.pos.copy(s.pos); shotV.look.copy(s.look); } return shotV; };   // (task AF1)

  // ── the scene's steps ──
  const STEPS = $.F.steps;
  const doStep = (id: string) => { tell('step', { id }); /* (task ZP1) */
    const z = o.zip(), lf = o.life();
    if (id === 'stop') {
      // the making stops half-formed: the play holds where it is; nothing can be said; the sound starts to leave
      $.state.hold = true; $.quietTo = 1; $.quietRate = 1 / 5.5; o.music?.hold?.(.1, 7) /* (task QM2, for MU1: was 2.4; the morning's last chord is written to thin over 7 s) */; o.quietAll(); o.clearGoal();
      (document.activeElement as HTMLElement | null)?.blur?.();
      const d = $.dream(); if (d?.line.isOpen) { $.typed = d.line.text.trim(); d.line.close(false); } if (!$.typed) $.typed = $.cutWord;   // (task MI1: his half word, carried to the drain)
      // (task PL4, WD1's pictures: the held making's likely-thing previews hung 1.4 m before the lens over his mask) they go now
      (d as unknown as { limits?: { close(): void } } | null)?.limits?.close();
      o.host.classList.add('cutscene'); $.sayCanvas(false);
      sfx.hum?.(1.2);
      // (task PL4, AV1) what the player made comes down low and aside behind him, and the sky's traffic and kites leave, before the low cut
      $.play()?.settle($.wAt); traffic(false);
    }
    if (id === 'come') {
      if (!$.cutDone) { $.cutDone = true; $.welcome?.cut(); $.hisPlay()?.settleHalf(); }   // (task MI1)
      // a cut: he is there, out over the lake. Zip is in the court's middle, facing him; Mira beside him
      placeStage();
      const [x0, x1, z0, z1] = $.S.box; if (!(z.x > x0 && z.x < x1 && z.z > z0 && z.z < z1)) o.teleport($.S.zip[0], $.S.zip[1], 0);
      else if (z.z > $.S.near) { if (o.walkable(z.x, $.S.near)) o.teleport(z.x, $.S.near, 0); else o.teleport($.S.zip[0], $.S.zip[1], 0); }   // (task MF2, R1)
      const zz = o.zip(); zipMark.copy(zz); o.teleport(zz.x, zz.z, faceWarden()); o.feel('afraid', 2); o.zipLook?.($.wHead);
      if (o.mira) { $.toW.set($.wAt.x - zz.x, 0, $.wAt.z - zz.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x);
        let best = 1; for (const sd of [1, -1]) { const x = zz.x + $.side.x * $.S.mira[0] * sd + $.toW.x * $.S.mira[1], q = zz.z + $.side.z * $.S.mira[0] * sd + $.toW.z * $.S.mira[1]; if (o.walkable(x, q)) { best = sd; break; } } miraSide = best;   // (task MF2)
        miraSpot.set(zz.x + $.side.x * $.S.mira[0] * best + $.toW.x * $.S.mira[1], zz.y, zz.z + $.side.z * $.S.mira[0] * best + $.toW.z * $.S.mira[1]);
        o.mira.position.copy(miraSpot); o.mira.rotation.y = Math.atan2(-($.wAt.x - miraSpot.x), -($.wAt.z - miraSpot.z)); o.mira.visible = true; o.mira.scale.setScalar(1); }
      if (lf) lf.alarm = $.wHead; $.state.gaze = $.wHead; $.state.keep = [o.mira].filter(Boolean) as T.Object3D[];
      $.W?.act(.15, .7);
    }
    if (id === 'ask') $.W?.act(.35, .75);
    if (id === 'hush') { $.state.still = 1; if (lf) lf.hush = { at: $.wHead, after: .4, gap: .35, eased: false }; }
    if (id === 'offer') $.W?.act(.85, .8);
    if (id === 'joke') { jokeT = 0; o.feel('happy', 1.6); $.express('joke', .3); }   // (supervisor, 20 Dec: ZC5's recorded bow was tried here and taken out: his line is "Hang on. I had it a minute ago.", a search of himself, and a bow reads as deference)
    if (id === 'either') { jokeT = -1; $.express(null); o.teleport(o.zip().x, o.zip().z, faceWarden()); o.zipLook?.($.wHead); $.W?.act(.9, .85); }
    if (id === 'come') crowd(true);   // (task MR1)
    if (id === 'free') crowd(false);
    if (id === 'stung') o.feel('sad', 3);   // (task MR1)
    if (id === 'dome') {
      // she makes it herself: her hands come up, and it rises from the ground over the two of them
      if (o.mira) { o.mira.userData.offering = true; $.later(1.1, () => { if (o.mira) o.mira.userData.offering = false; }); }
      dome.position.copy(o.zip()).lerp(o.mira?.position ?? o.zip(), .5).setY(o.zip().y); domeTo = 1; dome.visible = true; sfx.chime();
      $.state.keep = [o.mira, dome].filter(Boolean) as T.Object3D[];
    }
    if (id === 'take') { $.state.white = 1; lift(false); if (lf?.hush) (lf.hush as { eased: boolean }).eased = true; $.W?.act(1, .8); }
    if (id === 'drain') {
      $.drainTo = 1;
      // the thing she was making goes white; every word Zip had goes; Mira's page is left at his feet (the play's own loss)
      const d = $.dream(); if ($.typed && d) { d.line.open(); d.line.setText($.typed); }
      $.play()?.lose(); o.zipVoice?.(true); o.feel('afraid', 2);
    }
    // (supervisor, 21 Dec) his face through her choice: he was left on his resting smile in the foreground of the `give` shot
    if (id === 'refuse') { o.feel('shocked', 3.2); $.express('dread', .3); if (o.mira) o.zipLook?.(o.mira.position.clone().setY(o.mira.position.y + 1.4)); }   // (his eyes stay open and on her; `loss`, which bows and shuts them, waits until she is emptied) (ZF1: dread's eyes are the gaze's, turned to her face)
    // (task MR1, AV4 W12, W05) her line: directed here from the hand setting out to her look at him; the shot holds on her throughout
    if (id === 'give') { direct({ motion: 'mine', look: $.wHead, feel: 'resolve' }); o.feel('afraid', 3.6); $.express('dread', .3); }
    // (task MF2, D1222-46) she steps in front of him, and stands: her weight over both feet, one hand back toward him
    if (id === 'between' && o.mira) { const z = o.zip(), B = $.S.between; $.toW.set($.wAt.x - z.x, 0, $.wAt.z - z.z).normalize(); $.side.set($.toW.z, 0, -$.toW.x); stepFrom.copy(o.mira.position); stepTo.set(z.x + $.side.x * B.at[0] * miraSide + $.toW.x * B.at[1], stepFrom.y, z.z + $.side.z * B.at[0] * miraSide + $.toW.z * B.at[1]);   // (task MF2)
      for (let k = 0; k < 8 && !o.walkable(stepTo.x + $.toW.x * .2, stepTo.z + $.toW.z * .2); k++) stepTo.addScaledVector($.toW, -.12);   // (task MF2, R1) no further than there is ground
      direct({ motion: 'stand', look: $.wHead, feel: 'resolve' }); stepK = 0; if (lessMotion()) { o.mira.position.copy(stepTo); stepK = .999; } /* (R16: with less motion the cut finds her there) */ o.mira.userData.stepping = true; o.zipLook?.(stepTo.clone().setY(stepTo.y + 1.4)); }   // (task MF2)
    if (id === 'look') { direct({ motion: 'mine', look: zipEyes(), feel: 'parting' }); turnTo = LOOK.turn; }
    if (id === 'seen') { o.feel('afraid', 2.5); if (o.mira) o.zipLook?.(o.mira.position.clone().setY(o.mira.position.y + 1.4)); }   // (ZF1) the film sees him see it
    if (id === 'refuse') { if (o.mira) o.mira.userData.speaking = true; $.later(2.4 + .2, () => { if (o.mira) o.mira.userData.speaking = false; }); }   // (task MR1: `give` no longer turns her to Zip in the middle of her line)
    if (id === 'fall') { o.zipLook?.(null); /* (task MR1: his face shuts in its own shot, `loss`) */   // (ZF1) his head back from her to where she goes, bowed by `loss`: in the held reverse his face is seen, not the back of his head
      // the dome falls; she walks out toward him; the voices go home, but for those who went with him by choice
      direct(null); if (o.mira) o.mira.rotation.y = miraYaw(); domeTo = 0; $.drainTo = 0; $.state.white = 0;   /* (task MR1) */ $.state.still = 0; lift(true, $.F.follow.ids); $.quietTo = .62; $.quietRate = 1 / 4;
      if (lf) lf.hush = null; $.state.after = $.F.follow.ids; leaves.begin(); /* (task AF1: they set out in their own shot, `old`) */
      if (o.mira) { miraFrom.copy(o.mira.position); miraTo.copy(miraFrom).lerp($.tmp.set($.wAt.x, miraFrom.y, $.wAt.z), 0); miraTo.z = Math.max(miraFrom.z, Math.min($.S.walk.rim, miraFrom.z + $.S.walk.far)); /* (task MF2, R1: never backward) */ miraTo.x += ($.wAt.x - miraTo.x) * .25; walkK = 0;
        /* (task MF2, R15) she stands while the dome falls and sets out so that she is before him as the light comes: a short way starts later */
        const W2 = $.S.walk, D = miraFrom.distanceTo(miraTo), secs = D / W2.pace + Math.min(W2.ease, D / W2.pace); walkAt = Math.max(sceneT, STEPS.find(q => q.id === 'gone')!.at - W2.before - secs); }
      o.feel('sad', 4); $.W?.act(.6, .7); o.music?.hold?.(.3, 4);
    }
    if (id === 'gone') { goneT = 0; $.W?.act(.2, .6); leaves.reach(); }   // (task AF1)
    if (id === 'old') { $.state.follow = 0.001; o.zipLook?.(null); leaves.old(); }   // (task AF1)
    if (id === 'loss') { if (o.mira) o.mira.userData.offering = false; /* (task MF2, R15) */ o.zipLook?.(null); $.express('dread', .1); leaves.nothing(); }   // (task MR1, W07)   // (task AF1)
    if (id === 'after') { leaves.leave(); /* (task AF1) */ $.townLife?.after(); /* (task CT1) */ $.state.gaze = null; if (lf) lf.alarm = null; o.zipLook?.(null);
      // (task AN2) after the loss: Zip catches his breath, slowed (until he moves)
      // (task AF1) not in his going: at `free`
      // (task AG1) the Warden's trap: the pale shell closes over the court with him inside, its thin place where Mira's page lies
      { const tr = trapOf(); if (tr) tr.onNo = saysNo.no; } }   // (task AF1) (leaves.leave() has closed it, led by his hand)
    if (id === 'free') {
      // the player again: the play goes on (part 3), the court quiet, its sound thin
      $.express(null, 1.2); $.state.hold = false; $.phase = 'after'; sceneT = -1; upShot(null); $.setLens(null); $.quietTo = $.F.after.quiet; traffic(true); o.music?.hold?.(.45, 3); o.host.classList.remove('cutscene'); $.sayCanvas(true);
      ($.court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(9);   // (task CM2, AV5 P 237-242) nobody's talk takes the lens as the view is his again: it went wide, close on a passer-by, wide, and down to the letters
      if ($.W) $.W.root.visible = false; leaves.end(); (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('spent');   // (task AF1)
    }
  };
  /** (task PL4) the craft on their lanes and the kites on their lines: out of the Warden's scene, back after it */
  // (round 2) and the court garden's lift envelopes: from his low lens one lay across his mask in the question shot (found by
  // taking the scene's parts away one at a time: tools/probes/pl4-him4.mjs)
  const trafficNames = /^(city-life:city-craft-[ac]|city-kite-lines|kit-kite-lines|kit:kite(_lod1)?:|garden-envelopes$)/;
  const traffic = (on: boolean) => o.scene.traverse(x => { if (trafficNames.test(x.name)) x.visible = on; });
  // (round 2) the two shots that look up at him from low in the court see the court garden's stone and leaves (its arches)
  // from below, lying across his mask: those two shots go without them; the rest of the scene keeps the garden
  const upNames = /^garden-(stone|leaf)$/;
  // (task MF2, R9) the arch by the lake is a piece of its own since CM2 (`garden-arch`), so those two shots had it back across him; and it stood right behind her head in her look back and as she goes
  const archNames = /^garden-arch(-leaf)?$/;
  // (task MR1, W06, W13) no lamp's glow beside a face in a near shot (by the layer, since their owners set `visible` each frame)
  // (task MF2, W06) a soft halo is on a layer of its own (the late pass), so taking a lamp off layer 0 alone hid the lamp and left its light by his cheek: every layer goes, and comes back
  const unseen = (y: T.Object3D, off: boolean) => { if (off) { y.userData.layersWere ??= y.layers.mask; y.layers.mask = 0; } else if (y.userData.layersWere !== undefined) { y.layers.mask = y.userData.layersWere; delete y.userData.layersWere; } };   // (task MF2)
  const glowNames = /^(lamp-halos|city-life:halos|left-lantern|word-carrier-(bud|bloom))$/, nearShots = ['own', 'stung', 'seen', 'loss', 'mira', 'between', 'wide', 'back', 'walk', 'leaves' /* (task ST2) a bud of light glared beside the two of them, and beside him as he left */]; let glowsOff = false, airOff = false;
  const glows = (id: string | null) => { const off = !!id && nearShots.includes(id); if (off === glowsOff) return; glowsOff = off; o.scene.traverse(x => { if (glowNames.test(x.name)) x.traverse(y => unseen(y, off)); /* (task MF2) */ }); };
  // (task SM1, MR1-D3) and in her own near shot not the court's lights in the air either: one hung just behind her chin on a wide picture
  const airs = (id: string | null) => { const off = id === 'own'; if (off === airOff) return; airOff = off; o.scene.traverse(x => { if (/^oa-court-air/.test(x.name)) { unseen(x, off); /* (task MF2) */ } }); };
  // (task MF2, R25, R22) the light bridge's see-through deck lay across his robe beside her as a flat green slab; the writing over the Gate's bells drew the eye off Zip's face
  const awayIn: [RegExp, string[]][] = [[/^kit:light_bridge:kit_lightdeck/, ['low', 'either', 'wide', 'back', 'walk', 'leaves' /* (task ST2) a green slab at his feet as he goes */]], [/^(saying-bell-frame|kit:sign:.*)$/, ['seen']], [/^court-bed$/, ['low', 'either', 'wide', 'back', 'walk']] /* (task ST2) the lens stood in its flowers: they lay over his face as he came and as he made his offer */]; let awayFor = '';   // (task MF2)
  const aways = (id: string | null) => { const now = awayIn.map(([, l]) => +(!!id && l.includes(id))).join(''); if (now === (awayFor || '0'.repeat(awayIn.length))) return; awayFor = now; o.scene.traverse(x => { awayIn.forEach(([re], i) => { if (re.test(x.name)) x.traverse(y => unseen(y, now[i] === '1')); }); }); };   // (task MF2)
  const upShot = (id: string | null) => { if (!id) clearFolk(null); /* (task ST2) */ aways(id); /* (task MF2) */ glows(id); /* (task MR1) */ airs(id); /* (task SM1) */ const off = id === 'low' || id === 'him', arch = off || id === 'back' || id === 'walk' || id === 'leaves' || id === 'either' || id === 'wide' /* (task ST2) one lay across his face */; o.scene.traverse(x => { if (upNames.test(x.name)) x.visible = !off; else if (archNames.test(x.name)) x.visible = !arch; /* (task MF2, R9) */ }); };   // (task AF1)
  const come = (why?: Comes | 'asked') => { if ($.phase !== 'play') return; $.townLife?.stop(); /* (task CT1) */ $.stopMorning(why); /* (task MI1) */ $.phase = 'scene'; sceneT = 0; stepI = 0; };
  return {   // (task SP1)
    get sceneT() { return sceneT; }, set sceneT(v) { sceneT = v; }, get stepI() { return stepI; }, set stepI(v) { stepI = v; },
    get shotId() { return shotId; }, set shotId(v) { shotId = v; }, get shotT() { return shotT; }, set shotT(v) { shotT = v; }, D, domeMat, dome,
    get domeK() { return domeK; }, set domeK(v) { domeK = v; }, get domeTo() { return domeTo; }, tickLifts, glowBack,
    get stepK() { return stepK; }, set stepK(v) { stepK = v; }, stepFrom, stepTo, get goneT() { return goneT; }, set goneT(v) { goneT = v; }, miraFrom,
    miraTo, get walkK() { return walkK; }, set walkK(v) { walkK = v; }, get walkAt() { return walkAt; }, shotV, placeShot, drift,
    get jokeT() { return jokeT; }, set jokeT(v) { jokeT = v; }, lookV, faceWarden, zipEyes, tickMira,
    get lineUp() { return lineUp; }, set lineUp(v) { lineUp = v; }, get lineEnd() { return lineEnd; }, set lineEnd(v) { lineEnd = v; }, STEPS, doStep,
    upShot, come, tickAftermath, sceneShot,   // (task AF1)
  };
}
