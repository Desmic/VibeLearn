import * as T from 'three';
import { FIRST_RUN, EARLY } from './worlds/first-words-run';   // (task TS3)
import { PLAY_SOURCES } from './worlds/first-words-play';   // (task TS3)
import { PIECE_TRAP } from './worlds/first-words-pieces';   // (task TS4)
import { FILM } from './worlds/first-words-film';   // (task HT1)
import { WARDEN_COURT } from './worlds/first-words-court-acting';
import type { CourtWarden } from './warden-figure';
import type { CourtScene } from './court-scene';
import type { Directed } from './people/real-people';   // (task MR1)
import type { LensGlide } from './kit/lens-glide';   // (task HT1)
import { glyph, setHolo } from './kit/holo';   // (task SB3: setHolo)
import { inked } from './city/quiet-signs';   // (task SB3)
import { sfx } from './sfx';
import { ZIP_FORM } from './zip-rig';

// The first level as one run (task SC2; docs/FIRST-LEVEL-BUILD.md, docs/DIRECTING.md), from the first word to the end:
//  - the hand-over: Zip at the court pool, the say line open, the first word the player's; part 1 of the play (src/city/play.ts,
//    used only through window.__vlPlay) with the morning's people alive round it; far over the lake, a pale still figure;
//  - the Warden comes when Mira's page has been caught and the player starts the next making (or at FIRST_RUN.come.latest):
//    that making stops half-formed; he asks "What is it for?"; nobody can answer; Zip answers with a joke that is something he
//    does; "You do not know either."; Mira makes her dome over the two of them; the words lift off people as pale glyphs and
//    their faces ease; colour leaves all but Zip and Mira; what she was making goes white and every word Zip had goes (the
//    play's lose()); Mira refuses for the town, lets the dome fall, walks out to him and is gone in his light; the voices go
//    home but for two who followed him by choice and stay pale, at ease, making nothing;
//  - after: the court quiet, the sound back thinly; part 3 of the play; when the third open problem is crossed, the Gate
//    asks "What are you after?", Zip: "I'll let you know."; the lab's two lines over a dark screen. The end of the run for now.
// Nothing asks the player to do anything during the scene. The scene's data is worlds/first-words-run.ts.

type V3 = [number, number, number];
export interface FirstRunOpts {
  scene: T.Scene; camera: T.Camera; host: HTMLElement;
  zip: () => T.Vector3; zipYaw: () => number; teleport: (x: number, z: number, yaw: number) => void; walkable: (x: number, z: number) => boolean;
  /** a line of the story's script (the story's bark: id, line, seconds, tone); returns how long it is voiced */
  bark: (id: string, at: string, sec?: number, tone?: string) => number;
  anchor: (name: string, at: (() => T.Vector3 | null) | null) => void;
  clearGoal: () => void; quietAll: () => void;
  /** the painted town's cues (painted-life.ts root.userData: alarm, hush) and its people */
  life: () => Record<string, unknown> | undefined; folk: T.Object3D[];
  mira: T.Object3D | null; warden: CourtWarden | null;
  feel: (name: string | null, secs?: number) => void; zipLook?: (w: T.Vector3 | null) => void; zipVoice?: (taken: boolean) => void;
  music?: { hold?: (level: number, secs: number) => void };
  /** (task WO1) a pulse of light through his ring */
  zipPulse?: (k: number) => void;
  isle: { landing: T.Vector3; gateAt: T.Vector3; cameraBlockers: T.Object3D[] }; enterIsland: (b: T.Object3D[]) => void;
}
type Shot = { pos: T.Vector3; look: T.Vector3; cut: number; rate: number; raw: true; shake: number };

export function buildFirstRun(o: FirstRunOpts) {
  const F = FIRST_RUN, S = F.stage, H = WARDEN_COURT.height, P = new URLSearchParams(location.search);
  const W = o.warden;
  const wAt = new T.Vector3(...S.warden), wHead = new T.Vector3(S.warden[0], S.warden[1] + H * .83, S.warden[2]), wHands = new T.Vector3();
  const court = () => (window as unknown as { __vlCourtScene?: CourtScene }).__vlCourtScene ?? null;
  const play = () => (window as unknown as { __vlPlay?: { phase: string; things: unknown[]; lose(): void; onPageCaught: unknown; onCrossed: unknown; onSealOpen: unknown; openLine(): void; settle(away: T.Vector3): void; settleTick(dt: number): void } }).__vlPlay ?? null;
  const dream = () => (window as unknown as { __vlDream?: { line: { isOpen: boolean; text: string; open(): void; close(sent?: boolean): void; setText(t: string): void } } }).__vlDream ?? null;
  let typed = '';   // what she had begun to say when he came: it goes white with the rest at the drain
  let phase: 'off' | 'play' | 'scene' | 'after' | 'gate' | 'end' = 'off';
  let t = 0, playT = 0, caught = false, thingsAt = 0, sceneT = -1, stepI = 0, cut = 100, shotId: string | null = null, shotT = 0;
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), zipMark = new T.Vector3(), toW = new T.Vector3(), side = new T.Vector3();
  const timers: { at: number; fn: () => void }[] = []; const later = (s: number, fn: () => void) => timers.push({ at: t + s, fn });

  // ── the Warden: far and still in the morning; at the stage for the scene ──
  if (W) { o.scene.add(W.root); W.root.visible = false; W.show(0, true); W.act(0, .55); }
  const placeFar = () => { if (!W) return; W.root.position.set(...F.far.at); W.root.rotation.y = Math.atan2(-F.far.at[0], -(F.far.at[2] - 5)); W.root.scale.setScalar(1); W.show(F.far.show); };
  const placeStage = () => { if (!W) return; W.root.position.copy(wAt); W.root.rotation.y = Math.atan2(0 - wAt.x, 5 - wAt.z); W.show(1, true); W.act(0, .6); };
  o.anchor('Warden', () => W && W.shown > .5 ? W.head.getWorldPosition(tmp2).setY(tmp2.y + H * .15) : null);
  const handsAt = () => W ? (W.heart.getWorldPosition(wHands), wHands) : wHands.copy(wHead);

  // ── Mira's dome: she makes it herself, over the two of them ──
  const D = S.dome;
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
  const G = F.glyphs, WT = { height: .22, rise: .55, secs: 3.6, stagger: 1.5, color: '#f4f6fa' };
  const lifts: { m: T.Mesh; from: T.Vector3; head: () => T.Vector3; t: number; back: boolean }[] = [];
  const heads = (but: string[] = []) => {
    const hs: (() => T.Vector3)[] = [];
    for (const a of court()?.actors ?? []) if (!but.includes(a.id)) { const v = new T.Vector3(); hs.push(() => a.p.head.getWorldPosition(v).setY(v.y + .44) /* (task SB3: they come from over the head, not across the face; was .18) */); }
    for (const f of o.folk) if (f.visible && Math.hypot(f.position.x, f.position.z - 4.5) < G.near) { const v = new T.Vector3(); hs.push(() => v.copy(f.position).setY(f.position.y + 2.02 * f.scale.y) /* (task SB3: was 1.75) */); }
    return hs;
  };
  const lift = (back: boolean, but: string[] = []) => heads(but).forEach((h, j) => { for (let i = 0; i < G.per; i++) {
    const m = inked(glyph(G.words[(i * 5 + j * 3) % G.words.length], { height: WT.height, color: WT.color, intensity: 1.05, backing: false }) as T.Mesh); /* (task SB3: words, not dark cards) */ const mt = m.material as T.Material & { opacity: number }; mt.transparent = true; mt.opacity = 0; mt.depthWrite = false;
    m.visible = false; o.scene.add(m); lifts.push({ m, from: h().clone(), head: h, t: -(i / G.per) * WT.stagger - j * .16 - Math.random() * .3, back }); } });
  const liftAt = new T.Vector3();
  const tickLifts = (dt: number) => { for (let i = lifts.length - 1; i >= 0; i--) { const L = lifts[i]; L.t += dt; if (L.t < 0) continue;
    const u = Math.min(1, L.t / WT.secs), e = u * u * (3 - 2 * u), mt = L.m.material as T.Material & { opacity: number }, to = handsAt();
    if (!L.back) liftAt.copy(L.from).setY(L.from.y + WT.rise * Math.min(1, u * 2.5)).lerp(to, Math.max(0, e - .28) / .72);
    else liftAt.copy(to).lerp(L.head(), e);
    L.m.visible = true; L.m.position.copy(liftAt); L.m.quaternion.copy(o.camera.quaternion); setHolo(mt, { opacity: Math.sin(Math.PI * u) * .85 }); /* (task SB3: it did not fade: this material's strength is its own) */ L.m.scale.setScalar(L.back ? .5 + .5 * e : 1 - .5 * e);
    if (u >= 1) { L.m.removeFromParent(); lifts.splice(i, 1); } } };

  // ── her light as she goes ──
  // (task SM1, MR1-D2) his light behind Mira: no core and no rim, one long fall from its middle (a hard gradient clipped to a white disc and took her with it)
  const glowTex = (() => { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!, d = x.createImageData(N, N); for (let i = 0; i < N * N; i++) { const r = Math.hypot((i % N) + .5 - N / 2, Math.floor(i / N) + .5 - N / 2) / (N / 2), a = Math.pow(Math.max(0, 1 - r * r), 2.6); d.data[i * 4] = 255; d.data[i * 4 + 1] = 246 - 14 * r; d.data[i * 4 + 2] = 228 - 50 * r; d.data[i * 4 + 3] = Math.round(255 * a); } x.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
  const glowBack = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowTex, color: new T.Color('#fff1d6'), transparent: true, depthWrite: false, opacity: 0 /* (laid over, not added: added to the sky it passed white, and the bloom of it washed over her) */, toneMapped: false })); glowBack.visible = false; glowBack.renderOrder = 8; o.scene.add(glowBack);   // (task MR1) the light behind her, she against it
  let miraSide = 1, stepK = -1; const stepFrom = new T.Vector3(), stepTo = new T.Vector3();   // (task MF2)
  let goneT = -1; const miraFrom = new T.Vector3(), miraTo = new T.Vector3(), miraSpot = new T.Vector3();
  let walkK = -1;

  // ── what the court does (read by main.ts each frame): still, white, drain, quiet, the keep, those who stay pale ──
  const state = { hold: false, still: 0, white: 0, drain: 0, quiet: 0, keep: [] as T.Object3D[], after: null as string[] | null, gaze: null as T.Vector3 | null, follow: 0 };
  let drainTo = 0, quietTo = 0, quietRate = .2;

  // ── the shots ──
  const shotV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 };
  const leanV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: undefined as unknown as number /* (no cut: it eases in) */, rate: 2.2, raw: true, shake: 0 }; let kitesAway = false, leanOn = false, leanClock = 0, leanStill = 9; const leanWas = new T.Vector3();
  const zipFrame = (off: V3) => { const z = o.zip(); toW.set(wAt.x - z.x, 0, wAt.z - z.z).normalize(); side.set(toW.z, 0, -toW.x); return tmp.copy(z).addScaledVector(side, off[0]).addScaledVector(toW, off[2]).setY(z.y + off[1]); };
  // (task AN5 r2) a shot's own lens (`lens`: the vertical field, degrees; a longer lens from further back), the game's own put back after
  const cam = o.camera as T.PerspectiveCamera; let lens0 = 0;
  const setLens = (deg: number | null) => { if (!cam.isPerspectiveCamera) return; if (deg) { if (!lens0) lens0 = cam.fov; if (cam.fov !== deg) { cam.fov = deg; cam.updateProjectionMatrix(); } } else if (lens0) { cam.fov = lens0; cam.updateProjectionMatrix(); lens0 = 0; } };
  const placeShot = (id: string) => {
    const s = (F.shots as Record<string, { pos?: V3; look?: V3; zip?: V3; mira?: V3; at?: V3; toWarden?: boolean; pair?: number; rev?: V3; lens?: number; own?: V3; behind?: V3; ahead?: [number, number]; face?: V3; aim?: V3; beside?: number; pov?: V3; /* (task MF2) */ turn?: number; dist?: number; up?: number; eye?: number }>)[id]; if (!s) return;
    setLens(s.lens ?? null);
    // (round 2) the reverse: from behind Zip's shoulder toward her face (`rev`: side, up, back from Zip), held, her place stays in it
    // (task AN5 r2) `side` toward the Warden (her face is turned to him) and `back` away from her: the lens behind Zip, not between them
    if (s.rev && o.mira) { const z = o.zip(), m = o.mira.position; tmp.set(z.x - m.x, 0, z.z - m.z).normalize(); side.set(tmp.z, 0, -tmp.x); if (side.x * (wAt.x - z.x) + side.z * (wAt.z - z.z) < 0) side.negate(); shotV.pos.copy(z).addScaledVector(side, s.rev[0]).addScaledVector(tmp, s.rev[2]).setY(z.y + s.rev[1]); shotV.look.copy(m).add(tmp2.set(...(s.at ?? [0, 1.25, 0]))); return; }
    // (task MR1) her own shot, the one from behind her as she goes, and his two near ones
    if (s.own && o.mira) { const m = o.mira.position, z = o.zip(); toW.set(wAt.x - m.x, 0, wAt.z - m.z).normalize(); side.set(toW.z, 0, -toW.x); if (side.x * (z.x - m.x) + side.z * (z.z - m.z) < 0) side.negate(); shotV.pos.copy(m).addScaledVector(side, s.own[0]).addScaledVector(toW, s.own[2]).setY(m.y + s.own[1]); shotV.look.copy(m).add(tmp2.set(...s.at!)).addScaledVector(side, s.beside ?? 0 /* (task MF2) */); return; }   // (task MR1)
    if (s.face && s.aim) { const on = (v: V3): V3 => [v[0] * miraSide, v[1], v[2]]; shotV.pos.copy(zipFrame(on(s.face))); shotV.look.copy(zipFrame(on(s.aim))); return; }   // (task MF2)
    if (s.pov && o.mira) { const z = o.zip(), m = o.mira.position; toW.set(m.x - z.x, 0, m.z - z.z).normalize(); side.set(toW.z, 0, -toW.x); shotV.pos.copy(z).addScaledVector(toW, s.pov[0]).addScaledVector(side, s.pov[2] * miraSide).setY(z.y + s.pov[1]); shotV.look.copy(m).add(tmp2.set(...s.at!)); return; }   // (task MF2)
    if (s.behind && o.mira) { const m = o.mira.position, z = o.zip(); toW.set(wAt.x - m.x, 0, wAt.z - m.z).normalize(); side.set(toW.z, 0, -toW.x); if (side.x * (z.x - m.x) + side.z * (z.z - m.z) > 0) side.negate(); shotV.pos.copy(m).addScaledVector(side, s.behind[0]).addScaledVector(toW, -s.behind[2]).setY(m.y + s.behind[1]); shotV.look.copy(m).addScaledVector(toW, s.ahead![0]).setY(m.y + s.ahead![1]); return; }   // (task MR1)
    if (s.face) { shotV.pos.copy(zipFrame(s.face)); shotV.look.copy(o.zip()).add(tmp2.set(...s.at!)); return; }   // (task MR1)
    if (s.turn !== undefined && o.mira) { const z = o.zip(), m = o.mira.position, a = new T.Vector3(m.x - z.x, 0, m.z - z.z).normalize().multiplyScalar(1 - s.turn), b = new T.Vector3(wAt.x - z.x, 0, wAt.z - z.z).normalize().multiplyScalar(s.turn); a.add(b).normalize(); shotV.pos.copy(z).addScaledVector(a, s.dist!).setY(z.y + s.up!); shotV.look.copy(z).setY(z.y + s.eye!); return; }   // (ZF1; its place from `give`: task MR1)
    if (s.pos) shotV.pos.set(...s.pos); else if (s.zip) shotV.pos.copy(zipFrame(s.zip));
    else if (s.mira && o.mira) { const m = o.mira.position; toW.set(wAt.x - m.x, 0, wAt.z - m.z).normalize(); side.set(toW.z, 0, -toW.x); shotV.pos.copy(m).addScaledVector(side, s.mira[0]).addScaledVector(toW, s.mira[2]).setY(m.y + s.mira[1]); }
    if (s.look) shotV.look.set(...s.look);
    else if (s.toWarden) shotV.look.copy(wHead).lerp(handsAt(), .35);
    else if (s.mira && o.mira) shotV.look.copy(o.mira.position).add(tmp2.set(...(s.at ?? [0, 1.3, 0])));
    else if (s.at) { const z = o.zip(); shotV.look.copy(z).add(tmp2.set(...s.at)); }
    else if (s.pair !== undefined) { const z = o.zip(); shotV.look.copy(z).lerp(o.mira?.visible ? o.mira.position : z, .5).setY(z.y + s.pair); }
  };
  const drift = new T.Vector3();

  // ── Zip in the scene: facing him; the joke (he pats himself down and looks round his feet for it) ──
  let jokeT = -1; const lookV = new T.Vector3();
  const faceWarden = () => { const z = o.zip(); return Math.atan2(-(wAt.x - z.x), -(wAt.z - z.z)); };

  // (task MR1) Mira directed by the scene (src/people/real-people.ts Directed): the last word on what she does, looks at and feels
  const LOOK = { turn: .45 /* (task MF2: he is behind her now; was .22) */, rate: 2.6 }; let turnTo = 0, turned = 0;
  const direct = (d: Directed | null) => { if (o.mira) o.mira.userData.directed = d ?? undefined; turnTo = 0; if (!d) turned = 0; };
  const miraYaw = () => { const m = o.mira!.position; return Math.atan2(-(wAt.x - m.x), -(wAt.z - m.z)); };
  const zipEyes = () => { const z = o.zip(); return new T.Vector3(z.x, z.y + (ZIP_FORM.head > .5 ? ZIP_FORM.head : 1.38) - .24 /* (a look is measured from the neck: this is his eyes from hers) */, z.z); };
  /** the people of the street do not smile behind the scene */
  const crowd = (on: boolean) => o.scene.traverse(x => { if (x.name !== 'Townsperson' || !x.userData.person) return; if (!on) { const m = x.userData.directed?.motion; delete x.userData.directed; if (m) x.userData.person.motion(null); /* (task MF2) */ return; } let who = ''; x.traverse(y => { if (F.crowd.of[y.name]) who = y.name; }); const own = F.crowd.of[who], yaw = x.rotation.y; x.userData.directed = { feel: own?.feel ?? F.crowd.feel, ...(own?.motion ? { motion: own.motion } : {}) /* (task MF2) */, ...(own?.down ? { look: new T.Vector3(x.position.x - Math.sin(yaw) * .7, x.position.y + .3, x.position.z - Math.cos(yaw) * .7) } : {}) } satisfies Directed; if (own?.motion) x.userData.person.motion(own.motion); /* (task MF2) */ });
  /** her body follows her look a part of the way, after it */
  const tickMira = (dt: number) => { if (!o.mira?.userData.directed) return; turned += (turnTo - turned) * Math.min(1, dt * LOOK.rate); const z = o.zip(), m = o.mira.position, a = miraYaw(), b = Math.atan2(-(z.x - m.x), -(z.z - m.z)); o.mira.rotation.y = a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * turned; };
  // (task MR1, W09, W02) a line and the cut after it: said to its end, taken down, then the cut
  let lineUp = false, lineEnd = 0;

  // ── the scene's steps ──
  const STEPS = F.steps;
  const doStep = (id: string) => {
    const z = o.zip(), lf = o.life();
    if (id === 'stop') {
      // the making stops half-formed: the play holds where it is; nothing can be said; the sound starts to leave
      state.hold = true; quietTo = 1; quietRate = 1 / 5.5; o.music?.hold?.(.1, 2.4); o.quietAll(); o.clearGoal();
      (document.activeElement as HTMLElement | null)?.blur?.();
      const d = dream(); if (d?.line.isOpen) { typed = d.line.text.trim(); d.line.close(false); }
      // (task PL4, WD1's pictures: the held making's likely-thing previews hung 1.4 m before the lens over his mask) they go now
      (d as unknown as { limits?: { close(): void } } | null)?.limits?.close();
      o.host.classList.add('cutscene'); sayCanvas(false);
      sfx.hum?.(1.2);
      // (task PL4, AV1) what the player made comes down low and aside behind him, and the sky's traffic and kites leave, before the low cut
      play()?.settle(wAt); traffic(false);
    }
    if (id === 'come') {
      // a cut: he is there, out over the lake. Zip is in the court's middle, facing him; Mira beside him
      placeStage();
      const [x0, x1, z0, z1] = S.box; if (!(z.x > x0 && z.x < x1 && z.z > z0 && z.z < z1)) o.teleport(S.zip[0], S.zip[1], 0);
      else if (z.z > S.near) { if (o.walkable(z.x, S.near)) o.teleport(z.x, S.near, 0); else o.teleport(S.zip[0], S.zip[1], 0); }   // (task MF2, R1)
      const zz = o.zip(); zipMark.copy(zz); o.teleport(zz.x, zz.z, faceWarden()); o.feel('afraid', 2); o.zipLook?.(wHead);
      if (o.mira) { toW.set(wAt.x - zz.x, 0, wAt.z - zz.z).normalize(); side.set(toW.z, 0, -toW.x);
        let best = 1; for (const sd of [1, -1]) { const x = zz.x + side.x * S.mira[0] * sd + toW.x * S.mira[1], q = zz.z + side.z * S.mira[0] * sd + toW.z * S.mira[1]; if (o.walkable(x, q)) { best = sd; break; } } miraSide = best;   // (task MF2)
        miraSpot.set(zz.x + side.x * S.mira[0] * best + toW.x * S.mira[1], zz.y, zz.z + side.z * S.mira[0] * best + toW.z * S.mira[1]);
        o.mira.position.copy(miraSpot); o.mira.rotation.y = Math.atan2(-(wAt.x - miraSpot.x), -(wAt.z - miraSpot.z)); o.mira.visible = true; o.mira.scale.setScalar(1); }
      if (lf) lf.alarm = wHead; state.gaze = wHead; state.keep = [o.mira].filter(Boolean) as T.Object3D[];
      W?.act(.15, .7);
    }
    if (id === 'ask') W?.act(.35, .75);
    if (id === 'hush') { state.still = 1; if (lf) lf.hush = { at: wHead, after: .4, gap: .35, eased: false }; }
    if (id === 'offer') W?.act(.85, .8);
    if (id === 'joke') { jokeT = 0; o.feel('happy', 1.6); express('joke', .3); }   // (supervisor, 20 Dec: ZC5's recorded bow was tried here and taken out: his line is "Hang on. I had it a minute ago.", a search of himself, and a bow reads as deference)
    if (id === 'either') { jokeT = -1; express(null); o.teleport(o.zip().x, o.zip().z, faceWarden()); o.zipLook?.(wHead); W?.act(.9, .85); }
    if (id === 'come') crowd(true);   // (task MR1)
    if (id === 'free') crowd(false);
    if (id === 'stung') o.feel('sad', 3);   // (task MR1)
    if (id === 'dome') {
      // she makes it herself: her hands come up, and it rises from the ground over the two of them
      if (o.mira) { o.mira.userData.offering = true; later(1.1, () => { if (o.mira) o.mira.userData.offering = false; }); }
      dome.position.copy(o.zip()).lerp(o.mira?.position ?? o.zip(), .5).setY(o.zip().y); domeTo = 1; dome.visible = true; sfx.chime();
      state.keep = [o.mira, dome].filter(Boolean) as T.Object3D[];
    }
    if (id === 'take') { state.white = 1; lift(false); if (lf?.hush) (lf.hush as { eased: boolean }).eased = true; W?.act(1, .8); }
    if (id === 'drain') {
      drainTo = 1;
      // the thing she was making goes white; every word Zip had goes; Mira's page is left at his feet (the play's own loss)
      const d = dream(); if (typed && d) { d.line.open(); d.line.setText(typed); }
      play()?.lose(); o.zipVoice?.(true); o.feel('afraid', 2);
    }
    // (supervisor, 21 Dec) his face through her choice: he was left on his resting smile in the foreground of the `give` shot
    if (id === 'refuse') { o.feel('shocked', 3.2); express('dread', .3); if (o.mira) o.zipLook?.(o.mira.position.clone().setY(o.mira.position.y + 1.4)); }   // (his eyes stay open and on her; `loss`, which bows and shuts them, waits until she is emptied) (ZF1: dread's eyes are the gaze's, turned to her face)
    // (task MR1, AV4 W12, W05) her line: directed here from the hand setting out to her look at him; the shot holds on her throughout
    if (id === 'give') { direct({ motion: 'mine', look: wHead, feel: 'resolve' }); o.feel('afraid', 3.6); express('dread', .3); }
    // (task MF2, D1222-46) she steps in front of him, and stands: her weight over both feet, one hand back toward him
    if (id === 'between' && o.mira) { const z = o.zip(), B = S.between; toW.set(wAt.x - z.x, 0, wAt.z - z.z).normalize(); side.set(toW.z, 0, -toW.x); stepFrom.copy(o.mira.position); stepTo.set(z.x + side.x * B.at[0] * miraSide + toW.x * B.at[1], stepFrom.y, z.z + side.z * B.at[0] * miraSide + toW.z * B.at[1]);   // (task MF2)
      for (let k = 0; k < 8 && !o.walkable(stepTo.x + toW.x * .2, stepTo.z + toW.z * .2); k++) stepTo.addScaledVector(toW, -.12);   // (task MF2, R1) no further than there is ground
      direct({ motion: 'stand', look: wHead, feel: 'resolve' }); stepK = 0; o.mira.userData.stepping = true; o.zipLook?.(stepTo.clone().setY(stepTo.y + 1.4)); }   // (task MF2)
    if (id === 'look') { direct({ motion: 'mine', look: zipEyes(), feel: 'parting' }); turnTo = LOOK.turn; }
    if (id === 'seen') { o.feel('afraid', 2.5); if (o.mira) o.zipLook?.(o.mira.position.clone().setY(o.mira.position.y + 1.4)); }   // (ZF1) the film sees him see it
    if (id === 'refuse') { if (o.mira) o.mira.userData.speaking = true; later(2.4 + .2, () => { if (o.mira) o.mira.userData.speaking = false; }); }   // (task MR1: `give` no longer turns her to Zip in the middle of her line)
    if (id === 'fall') { o.zipLook?.(null); /* (task MR1: his face shuts in its own shot, `loss`) */   // (ZF1) his head back from her to where she goes, bowed by `loss`: in the held reverse his face is seen, not the back of his head
      // the dome falls; she walks out toward him; the voices go home, but for those who went with him by choice
      direct(null); if (o.mira) o.mira.rotation.y = miraYaw(); domeTo = 0; drainTo = 0; state.white = 0;   /* (task MR1) */ state.still = 0; lift(true, F.follow.ids); quietTo = .62; quietRate = 1 / 4;
      if (lf) lf.hush = null; state.after = F.follow.ids; state.follow = 0.001;
      if (o.mira) { miraFrom.copy(o.mira.position); miraTo.copy(miraFrom).lerp(tmp.set(wAt.x, miraFrom.y, wAt.z), 0); miraTo.z = Math.max(miraFrom.z, Math.min(S.walk.rim, miraFrom.z + S.walk.far)); /* (task MF2, R1: never backward) */ miraTo.x += (wAt.x - miraTo.x) * .25; walkK = 0; o.mira.userData.stepping = true; }
      o.feel('sad', 4); W?.act(.6, .7); o.music?.hold?.(.3, 4);
    }
    if (id === 'gone') { goneT = 0; W?.act(.2, .6); }
    if (id === 'loss') { o.zipLook?.(null); express('dread', .1); later(.45, () => express('loss', .9)); }   // (task MR1, W07)
    if (id === 'after') { if (W) W.show(0); state.gaze = null; if (lf) lf.alarm = null; o.zipLook?.(null);
      // (task AN2) after the loss: Zip catches his breath, slowed (until he moves)
      (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('spent');
      // (task AG1) the Warden's trap: the pale shell closes over the court with him inside, its thin place where Mira's page lies
      (play() as unknown as { trap?: { close(): void } } | null)?.trap?.close(); }
    if (id === 'free') {
      // the player again: the play goes on (part 3), the court quiet, its sound thin
      express(null, 1.2); state.hold = false; phase = 'after'; sceneT = -1; upShot(null); setLens(null); quietTo = F.after.quiet; traffic(true); o.music?.hold?.(.45, 3); o.host.classList.remove('cutscene'); sayCanvas(true);
      (court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(9);   // (task CM2, AV5 P 237-242) nobody's talk takes the lens as the view is his again: it went wide, close on a passer-by, wide, and down to the letters
      if (W) W.root.visible = false;
    }
  };
  /** the say line's own canvas (kit/say-line.ts) is not drawn while the play is held: hide it for the scene */
  const sayCanvas = (on: boolean) => { for (const c of o.host.querySelectorAll<HTMLElement>('.say-line')) c.style.visibility = on ? '' : 'hidden'; };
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
  const glowNames = /^(lamp-halos|city-life:halos|left-lantern|word-carrier-bud)$/, nearShots = ['own', 'stung', 'seen', 'loss']; let glowsOff = false, airOff = false;
  const glows = (id: string | null) => { const off = !!id && nearShots.includes(id); if (off === glowsOff) return; glowsOff = off; o.scene.traverse(x => { if (glowNames.test(x.name)) x.traverse(y => unseen(y, off)); /* (task MF2) */ }); };
  // (task SM1, MR1-D3) and in her own near shot not the court's lights in the air either: one hung just behind her chin on a wide picture
  const airs = (id: string | null) => { const off = id === 'own'; if (off === airOff) return; airOff = off; o.scene.traverse(x => { if (/^oa-court-air/.test(x.name)) { unseen(x, off); /* (task MF2) */ } }); };
  const upShot = (id: string | null) => { glows(id); /* (task MR1) */ airs(id); /* (task SM1) */ const off = id === 'low' || id === 'him', arch = off || id === 'back' || id === 'walk'; o.scene.traverse(x => { if (upNames.test(x.name)) x.visible = !off; else if (archNames.test(x.name)) x.visible = !arch; /* (task MF2, R9) */ }); };
  const come = () => { if (phase !== 'play') return; phase = 'scene'; sceneT = 0; stepI = 0; };

  // ── the end: the Gate at Blossom, then the lab over a dark screen ──
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;z-index:60;background:#fff';
  o.host.appendChild(veil);
  const labBox = document.createElement('div'); labBox.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.1em;pointer-events:none;z-index:61;font:500 clamp(15px,2.6vh,22px)/1.4 "Trebuchet MS",sans-serif;color:#e9e4da;letter-spacing:.02em;text-align:center';
  o.host.appendChild(labBox);
  let gateT = -1, asked = false, sealOpenAt = -1;
  // the veil's opacity is driven by the run's own clock (CSS transitions do not run in every capture mode)
  let veilK = 0, veilTo = 0, veilRate = 1 / .9; const labLines: { el: HTMLElement; k: number; secs?: number /* (task GT1) */ }[] = [];
  const setVeil = (to: number, secs: number, colour?: string) => { if (colour) veil.style.background = colour; veilTo = to; veilRate = 1 / Math.max(.05, secs); };
  // (task GT1, AV4-G01: the Gate was a cut to a bright wide that then held 15 s with nothing moving) the crossing and the arrival are one
  // sequence (F.gate), and the player is held in it: he walks on into the light, the light goes down on him walking up to the Gate, the
  // lens goes with him, comes round to his face, and stands behind him for the two of them when it speaks
  const GW = F.gate; let gateHeld = false, crossT = -1, endT = -1, inLab = false, gateId = '', gateCut = 0;   // (task GT1)
  const gateV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 60, raw: true, shake: 0 }, crossDir = new T.Vector3(), crossFrom = new T.Vector3(), gA = new T.Vector3(), gB = new T.Vector3();   // (task GT1)
  const stroll = { on: false, to: new T.Vector3(), speed: 1, free: false };   // (task GT1) a walk of his own: his place moved at `speed` on his walking clip, his feet held by his own foot lock
  const legs = (on: boolean, speed = 1) => (window as unknown as { __vlZipV3?: { act?: (n: string | null, o?: object) => void } | null }).__vlZipV3?.act?.(on ? 'Walk' : null, on ? { loop: true, speed: speed * GW.walk.pace, blend: .35 } : { blend: .5 });   // (task GT1)
  const strollTo = (x: number, z: number, speed: number, free: boolean) => { stroll.on = true; stroll.to.set(x, 0, z); stroll.speed = speed; stroll.free = free; legs(true, speed); };   // (task GT1)
  const tickStroll = (dt: number) => { if (!stroll.on) return; const z = o.zip(), dx = stroll.to.x - z.x, dz = stroll.to.z - z.z, d = Math.hypot(dx, dz), step = Math.min(d, stroll.speed * dt), nx = z.x + dx / (d || 1) * step, nz = z.z + dz / (d || 1) * step;   // (task GT1)
    if (d < .02 || (!stroll.free && !o.walkable(nx, nz))) { stroll.on = false; legs(false); return; } z.x = nx; z.z = nz; };   // (task GT1)
  const glideFrom = (secs: number, rise = 0) => (play() as unknown as { glide?: LensGlide } | null)?.glide?.start(secs, rise);   // (task GT1)
  const holdPlayer = () => { gateHeld = true; o.host.classList.add('cutscene'); sayCanvas(false); (document.activeElement as HTMLElement | null)?.blur?.(); const d = dream(); if (d?.line.isOpen) d.line.close(false); };   // (task GT1)
  /** the held lens of the crossing, the arrival, his answer's wide and the last picture; null when none of them is on */ // (task GT1)
  const gateNow = (): Shot | null => {   // (task GT1)
    if (inLab) return gateV; const z = o.zip();   // (task GT1: the lab holds the lens itself)
    const set = (id: string, lens: number, cutIt: boolean) => { if (gateId !== id) { gateId = id; if (cutIt) gateCut = ++cut; else gateCut = cut; } gateV.cut = gateCut; setLens(lens); };   // (task GT1)
    const mix = (out: T.Vector3, a: V3, b: V3, k: number, from?: T.Vector3) => { out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); if (from) out.add(from); return out; };   // (task GT1)
    const eased = (t0: number, secs: number) => { const u = Math.min(1, Math.max(0, t0 / secs)); return u * (2 - u); };   // (task GT1)
    if (endT >= 0) { const L = GW.last, k = eased(endT, L.secs); mix(gateV.pos, L.pos, L.end, k); mix(gateV.look, L.look, L.lookEnd, k); set('last', L.lens, true); return gateV; }   // (task GT1)
    if (answerT > 1) { const W2 = GW.wide; if (gateId !== 'wide') { wideAt = answerT; glideFrom(GW.out); } const k = eased(answerT - wideAt, W2.secs); mix(gateV.pos, W2.pos, W2.end, k); gateV.look.set(...W2.look); set('wide', W2.lens, true); return gateV; }   // (task GT1)
    if (gateT >= 0) { let s = GW.shots[0]; for (const x of GW.shots) if (gateT >= x.at) s = x; const k = Math.min(1, (gateT - s.at) / s.secs), from = s.by === 'zip' ? gA.set(z.x, z.y, z.z) : undefined;   // (task GT1)
      mix(gateV.pos, s.pos, s.end, k, from); if (s.lookZip) gateV.look.set(...s.lookZip).add(gB.copy(z)); else mix(gateV.look, s.look!, s.lookEnd ?? s.look!, k); set(s.id, s.lens, true); return gateV; }   // (task GT1)
    if (crossT >= 0) { const C = GW.cross; side.set(-crossDir.z, 0, crossDir.x); gateV.pos.copy(crossFrom).lerp(z, .8).addScaledVector(crossDir, -C.back).addScaledVector(side, C.side).setY(z.y + C.up); gateV.look.copy(z).addScaledVector(crossDir, 5).setY(z.y + C.lookUp); set('cross', C.lens, true); return gateV; }   // (task GT1)
    return null; };   // (task GT1)
  let answerT = -1, wideAt = 0;   // (task GT1) s since his answer began
  const toGate = () => {
    if ((play() as unknown as { endRide?(then: () => void): boolean } | null)?.endRide?.(toGate)) return;   // (task PL1, CR3a-03) if he is riding he is set down first, then this again; no ride begins after it
    const C = GW.cross, z = o.zip(); holdPlayer(); if (near.on) { near.on = false; near.drift = false; near.pending = false; faceUntil = 0; setLens(null); clearOf(null); }   // (task GT1)
    crossDir.set(C.to[0] - z.x, 0, C.to[1] - z.z).normalize(); crossFrom.copy(z); crossT = 0; openAt = -1; glideFrom(C.glide); strollTo(C.to[0], C.to[1], C.speed, false);   // (task GT1)
    o.teleport(z.x, z.z, Math.atan2(-crossDir.x, -crossDir.z)); later(C.at, () => setVeil(1, C.white, '#fff'));   // (task GT1)
    later(C.at + C.white + .1, () => {   // (task GT1)
      o.enterIsland(o.isle.cameraBlockers); clearIsle(); const Wk = GW.walk;   // (task GT1)
      o.scene.traverse(x => { if (x.userData.fade && Math.hypot(x.position.x - o.isle.gateAt.x, x.position.z - o.isle.gateAt.z) < .1) x.userData.shotSubject = true; });   // (task GT1) the Gate is in the picture in all of these: it never thins out for the lens
      o.teleport(Wk.from[0], Wk.from[1], Math.atan2(-(Wk.to[0] - Wk.from[0]), -(Wk.to[1] - Wk.from[1]))); crossT = -1; phase = 'gate'; gateT = 0; strollTo(Wk.to[0], Wk.to[1], Wk.speed, true);   // (task GT1)
      o.zipLook?.(o.isle.gateAt.clone().setY(o.zip().y + 2.9)); later(GW.light.at, () => setVeil(0, GW.light.down)); later(GW.shots[1].at - .3, () => express('wonder', .8)); later(GW.shots[2].at, () => express(null, 1.4));   // (task GT1)
    });
  };
  /** (task GT1, AV4-G03) the lab's shot over: not black but him, gone through the Gate and going on, not knowing; the world's sound back, the name over the picture as it holds */
  const lastPicture = () => { const L = GW.last; const ll = document.querySelector<HTMLElement>('.vl-lab-layer'); if (ll) ll.style.display = 'none'; inLab = false; endT = 0;   // (task GT1)
    o.host.classList.add('cutscene'); o.teleport(L.from[0], L.from[1], Math.atan2(-(L.to[0] - L.from[0]), -(L.to[1] - L.from[1]))); o.zipLook?.(null); strollTo(L.to[0], L.to[1], L.speed, true);   // (task GT1)
    setVeil(0, L.up); quietTo = 0; quietRate = 1 / 2.5; o.music?.hold?.(1, 2.5);   // (task GT1)
    const n = document.createElement('div'); n.style.cssText = 'opacity:0;font-family:Fraunces,Georgia,serif;font-weight:600;color:#fffaf0;text-shadow:0 2px 22px #ffcf7a99,0 2px 5px #0009;line-height:1.15'; n.innerHTML = `<div style="position:fixed;inset:0;z-index:-1;background:linear-gradient(#1a1030d9,#1a103099 24%,#1a103000 56%)"></div><div style="font-size:clamp(34px,11vh,104px)">${L.name[0]}</div><div style="font-size:clamp(15px,4.2vh,40px);letter-spacing:.04em;margin-top:.25em">${L.name[1]}</div>`;   // (task GT1)
    later(L.nameAt, () => { labBox.style.justifyContent = 'flex-start'; labBox.style.paddingTop = '9vh'; labBox.appendChild(n); labLines.push({ el: n, k: 0, secs: L.nameIn }); }); };   // (task GT1)
  /** (task PL4) nothing of the old game at the Gate: the notice boards and their lights, the satchel's pedestal, the relay,
   *  the face and the painted view in the arch, Mira's left lantern, the stray sparks; the arch itself and the isle stay */
  const clearIsle = () => {
    const isle = o.scene.getObjectByName('blossom-isle-greybox');
    // kept: the ground and rock under it (its first two), the trees, the hedges, the arch's group; the rest is the old game's
    const kids = isle?.children ?? [];
    const keep = (x: T.Object3D, i: number) => i < 2 || (x.userData.fade && (x.userData.fade.y1 === 3.2 || x.userData.fade.halfW === 1.9)) || ((x as T.Mesh).isMesh && ((x as T.Mesh).geometry as T.BoxGeometry).parameters?.width === 8);
    kids.forEach((c, i) => { if (!keep(c, i)) c.visible = false; });
    o.scene.traverse(x => { if (/^(left-lantern|finds|light-flight|gate-puzzle)$/.test(x.name)) x.visible = false; });
  };
  const ask = () => { if (asked) return; asked = true;
    // (task WO1) if he has said nothing since his voice came back, this answer is the first thing he says aloud
    const s = o.bark('gate_ask', 'start', 2.4); later(Math.max(2.4, s) + .5, () => { const first = aloudArmed, gAt = o.isle.gateAt.clone().setY(o.zip().y); aloud(gAt, () => { const a = o.bark('gate_ask', 'answer', 2.4); void first; answerT = 0; o.zipLook?.(null);   // (task GT1)
      later(Math.max(GW.dark, a + 3), () => { setVeil(1, .9, '#000'); /* (task GT1) */ phase = 'end'; quietTo = 1; quietRate = 1 / 1.2; o.music?.hold?.(0, 1.2);
        // (round 2, FL1) the lab's own shot (a monitor in a dim room, the two lines in it) in place of the text over black
        const LAB = (window as unknown as { __vlLab?: { play?: (id?: string) => void; onDone?: (() => void) | null; playing?: boolean } }).__vlLab;
        if (LAB?.play && !/[?&]lab=0\b/.test(location.search)) { later(1, () => { inLab = true; LAB.onDone = () => { labDone = true; lastPicture(); }; LAB.play!(); }); /* (task GT1) */ return; }
        F.end.lab.forEach(([who, text], i) => later(2 + i * F.end.each, () => { const p = document.createElement('div'); p.innerHTML = `<span style="opacity:.55;font-size:.78em;letter-spacing:.12em;text-transform:uppercase">${who}</span><br>${text}`; p.style.opacity = '0'; labBox.appendChild(p); labLines.push({ el: p, k: 0 }); })); }); }, gAt); }); };

  let labDone = false;
  // (round 2, ZC4) Zip's named faces, and a near lens on his face for the two moments that need it read (the first making;
  // the loss after the Warden takes the words): ~1.3 m off, face-on, about two seconds, then the lens goes back
  const express = (n: string | null, s?: number) => (window as unknown as { __vlZipV3?: { express?: (n: string | null, s?: number) => void } | null }).__vlZipV3?.express?.(n, s);
  const faceV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 }; let faceUntil = 0; const faceTo = new T.Vector3();
  const faceShot = (toward: T.Vector3, secs = 2.2) => { if (near.on) { near.on = false; near.drift = false; setLens(null); clearOf(null); } faceV.rate = 3; faceTo.copy(toward); faceUntil = performance.now() / 1000 + secs; faceV.cut = ++cut; };
  const faceNow = () => {
    // The first creation moves. Play holds its two-shot on the game clock until Zip walks away.
    if (phase === 'play') {
      const maker = play() as { frameMaking?: (shot: Shot) => boolean } | null;
      return maker?.frameMaking?.(faceV) ? faceV : null;
    }
    if (performance.now() / 1000 > faceUntil) { if (near.on) { near.on = false; near.drift = false; faceV.rate = 3; setLens(null); clearOf(null); } return null; }
    if (near.on && near.drift && Math.hypot(o.zip().x - near.from.x, o.zip().z - near.from.z) > .4) { near.on = false; near.drift = false; faceV.rate = 3; faceUntil = 0; setLens(null); clearOf(null); return null; }   // a step leaves the drift
    if (near.on) return nearNow();   // null when a drift found no clear line
    const z = o.zip();
    tmp.set(faceTo.x - z.x, 0, faceTo.z - z.z); if (tmp.lengthSq() < .01) tmp.set(0, 0, -1); tmp.normalize(); side.set(tmp.z, 0, -tmp.x);
    faceV.pos.copy(z).addScaledVector(tmp, 1.25).addScaledVector(side, .35).setY(z.y + 1.0); faceV.look.copy(z).setY(z.y + .92); return faceV; };
  // (task CS2) the near shot as he speaks aloud (F.aloud.near): a three-quarter on his face from where he stands, the side with
  // nothing between the lens and his face (WO1's lens stood 1.25 m along the line to what he spoke to: at the seal the door's dark
  // slab filled a third of the frame and the kite he made crossed the lens; at the Gate he was in profile). Looked for
  // round him at sixteen bearings, each with his body
  // turned to give the lens a three-quarter, scored by rays from the lens to his face and across the frame at his depth (what
  // stands nearer than he does), by the made things near the line of sight, and by how far he must turn; with `bg` (the Gate)
  // only the bearings that keep it behind him. His eyes on the upper third, his face on the side third away from where he looks.
  const near = { on: false, pending: false, held: false, since: 0, az: 0, face: 0, lens: 30, eyeH: 1.38, t0: 0, d0: 0, d1: 0, drift: false, from: new T.Vector3(), secs: 0, toward: new T.Vector3(), bg: null as T.Vector3 | null, pos: new T.Vector3(), look: new T.Vector3(), info: null as Record<string, unknown> | null };
  // (resumed, 22 Dec) no cut here: the cut comes with the shot's first frame (commitNear); a drift on screen holds until then
  const nearShot = (toward: T.Vector3, secs: number, bg: T.Vector3 | null = null) => { near.held = near.on && near.drift && !near.pending; near.toward.copy(toward); near.bg = bg ? bg.clone() : null; near.pending = true; near.since = performance.now(); near.on = true; near.drift = false; near.secs = secs; faceUntil = performance.now() / 1000 + secs; };
  // (task CS2 item 4) the silence after the seal, when he has stood a while: a cut to his face from the clearest side, a little
  // further off than the near shot, and a push in too slow to be noticed (F.aloud.drift). (b7, b9: gliding in without a cut and
  // without turning him, the lens looked through the door's posts, or found no clear side and stood at his back for 17 s.)
  // A step leaves it; when he speaks in it the lens goes on in on the same line, with no second cut
  const driftShot = (secs: number) => { near.held = false; near.bg = null; near.pending = true; near.since = performance.now(); near.on = true; near.drift = true; near.from.copy(o.zip()); near.secs = secs; faceUntil = performance.now() / 1000 + secs; faceV.rate = 3; };
  // (b3: the court's isle cast its rays at every triangle of every instance and the page stood still 8 s; b7: 12 s at the seal;
  // b8: still .5 s at the Gate) what stands round him: plain meshes of up to NEAR_TRIS triangles by their triangles, larger
  // ones only when their box is small (a heavy prop), instanced ones as one sphere per instance big enough to hide a face.
  // (resumed) and none of it in one frame: the look round is a job that yields after each ray and runs a few ms a frame while
  // he has not yet spoken, so the shot is ready before it is needed; one asked for sooner gets a larger share for `NEAR_WAIT`
  // ms at most (the game's own camera goes on meanwhile) and then takes the best bearing looked at so far. (b9: 3.4 s of rays
  // at the seal, each through every triangle of thirty meshes) the triangles that stand within reach of the shot are gathered
  // once, in the world's own places, and the rays cross only those
  const NEAR_TRIS = 60000, NEAR_WAIT = 450, NEAR_IDLE = 3, NEAR_BUSY = 9, ray = new T.Ray(), rv = new T.Vector3(), rw = new T.Vector3();
  type NearMode = 'say' | 'gate' | 'drift';
  interface NearJob { mode: NearMode; from: T.Vector3; aspect: number; f0: number; lens: number; dist: number; H: number; Wd: number; eyeH: number; eye: T.Vector3; bearings: number[]; hits: Map<number, number>; done: boolean; gen: Generator<void>; ms: number; worst: number; slices: number; born: number; balls: T.Sphere[]; boxes: T.Box3[]; solids: number; tris: number[] }
  const jobs: Partial<Record<NearMode, NearJob>> = {}, next: Partial<Record<NearMode, NearJob>> = {}, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const blocked = (j: NearJob, from: T.Vector3, to: T.Vector3, short: number) => { rv.subVectors(to, from); const L = rv.length() - short; if (L <= .05) return false; ray.set(from, rv.normalize());
    for (const b of j.balls) if (ray.intersectSphere(b, rw) && rw.distanceTo(from) < L) return true;
    for (const b of j.boxes) if (ray.intersectBox(b, rw) && rw.distanceTo(from) < L) return true;
    // (Moller-Trumbore, either side of the triangle; three numbers a corner, corner and two edges)
    const q = j.tris, dx = rv.x, dy = rv.y, dz = rv.z, ox = from.x, oy = from.y, oz = from.z;
    for (let i = 0; i < q.length; i += 9) { const e1x = q[i + 3], e1y = q[i + 4], e1z = q[i + 5], e2x = q[i + 6], e2y = q[i + 7], e2z = q[i + 8];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-9 && det < 1e-9) continue;
      const sx = ox - q[i], sy = oy - q[i + 1], sz = oz - q[i + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue;
      const cx = sy * e1z - sz * e1y, cy = sz * e1x - sx * e1z, cz = sx * e1y - sy * e1x, v = (dx * cx + dy * cy + dz * cz) / det; if (v < 0 || u + v > 1) continue;
      const at = (e2x * cx + e2y * cy + e2z * cz) / det; if (at > .05 && at < L) return true; }
    return false; };
  /** a mesh's triangles that reach into the disc of radius r about z, above his ankles, into the job's list */
  function* gather(j: NearJob, m: T.Mesh, r: number): Generator<void> {
    const g = m.geometry, p = g.attributes.position as T.BufferAttribute, ix = g.index, n = ix ? ix.count : p.count, w = m.matrixWorld, z = j.from, V = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; j.solids++;
    for (let i = 0; i + 2 < n; i += 3) { if (i % 6000 === 5997) yield;
      for (let k = 0; k < 3; k++) V[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(w); const [a, b, c] = V;
      if (Math.max(a.y, b.y, c.y) < z.y + .15 || Math.min(a.y, b.y, c.y) > z.y + 4 || Math.min(a.x, b.x, c.x) > z.x + r || Math.max(a.x, b.x, c.x) < z.x - r || Math.min(a.z, b.z, c.z) > z.z + r || Math.max(a.z, b.z, c.z) < z.z - r) continue;
      j.tris.push(a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z); } }
  function* lookRound(j: NearJob): Generator<void> {
    const z = j.from, r = j.dist + j.Wd * .6 + 1 + (j.mode !== 'gate' ? F.aloud.near.back : 0), cl = (o.camera as T.Camera).layers, rs = new T.Sphere(), rb = new T.Box3(), rm = new T.Matrix4(), rh = new T.Vector3();
    const stack: T.Object3D[] = [o.scene]; let n = 0;
    while (stack.length) { const x = stack.pop()!; if (!x.visible) continue; if (++n % 60 === 0) yield;
      // (b4: the rays crossed his own skinned body and the court's people, each triangle skinned on the CPU: 8 s) skinned
      // figures are left out: they move, and he is one of them
      const m = x as T.Mesh; if (m.isMesh && !(m as T.SkinnedMesh).isSkinnedMesh && x.layers.test(cl)) { const mt = m.material as T.Material & { opacity?: number };
        if (mt && !Array.isArray(mt) && mt.visible !== false && !(mt.transparent && (mt.opacity ?? 1) < .5) && mt.blending !== T.AdditiveBlending && mt.depthWrite !== false) {
          const im = m as unknown as T.InstancedMesh, g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const gs = g.boundingSphere;
          // only an instanced mesh whose whole bounds reach him, and whose pieces can be big enough to hide a face, is walked
          if (gs && im.isInstancedMesh) { if (!im.boundingSphere) { im.computeBoundingSphere(); yield; } rs.copy(im.boundingSphere!).applyMatrix4(m.matrixWorld);
            if (rs.center.distanceTo(z) < rs.radius + r && gs.radius * m.matrixWorld.getMaxScaleOnAxis() * 4 > .22) for (let i = 0; i < im.count; i++) { if (i % 1500 === 1499) yield; im.getMatrixAt(i, rm); rm.premultiply(m.matrixWorld); rs.copy(gs).applyMatrix4(rm); if (rs.radius > .22 && rs.center.distanceTo(z) < rs.radius + r) j.balls.push(rs.clone()); } }
          else if (gs) { rs.copy(gs).applyMatrix4(m.matrixWorld);
            if (rs.center.distanceTo(z) < rs.radius + r) { const tris = (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3;
              if (tris <= NEAR_TRIS) yield* gather(j, m, r); else { if (!g.boundingBox) g.computeBoundingBox(); rb.copy(g.boundingBox!).applyMatrix4(m.matrixWorld); if (rb.getSize(rh).length() < 6) j.boxes.push(rb.clone()); } } } } }
      for (const c of x.children) stack.push(c); }
    const N = F.aloud.near, { eye, dist, H, Wd } = j, chest = new T.Vector3(z.x, z.y + (ZIP_FORM.chest > .3 ? ZIP_FORM.chest : j.eyeH * .7), z.z);
    const P = new T.Vector3(), R = new T.Vector3(), U = new T.Vector3(), tgt = new T.Vector3(), far = (dist + 1.2) / dist;
    for (const az of j.bearings) {
      P.set(z.x + Math.sin(az) * dist, z.y + N.up, z.z + Math.cos(az) * dist);
      R.set(Math.cos(az), 0, -Math.sin(az));   // the lens's right, looking back at him
      // the lens's place does not depend on the side he turns to: its rays are cast once, and a lens with his face hidden casts no more
      let hits = 0;
      // his face and chest, both ways (a lens inside a wall sees nothing from inside it)
      let hid = blocked(j, P, eye, .3); yield; if (!hid) { hid = blocked(j, eye, P, .05); yield; }
      if (hid) { j.hits.set(az, 14); continue; }
      if (blocked(j, P, chest, .3)) hits += 2; yield;
      // across the frame at his depth: anything nearer than he is
      for (const [a, b] of [[-.42, .3], [.42, .3], [-.42, -.3], [.42, -.3], [-.22, 0], [.22, 0], [0, .4], [0, -.4]]) {
        tgt.copy(eye).addScaledVector(R, a * Wd); tgt.y += b * H; if (blocked(j, P, tgt, .45)) hits += 1; yield; }
      // (b7: the seal's open door stood beside him and filled the frame's right third, no nearer than he was) the frame's
      // edges a step beyond him: nothing of the place standing in them
      U.subVectors(eye, P).setY(0).normalize();
      for (const [a, b] of [[-.46, .3], [-.46, 0], [-.46, -.3], [.46, .3], [.46, 0], [.46, -.3]]) {
        tgt.copy(eye).addScaledVector(U, 1.2).addScaledVector(R, a * Wd * far); tgt.y += b * H * far; if (blocked(j, P, tgt, 0)) hits += 1; yield; }
      // (b9: a door 2 m behind him filled the frame from its middle to its right edge, and no ray above reached it) what stands
      // large close behind him: the frame looked across at `back` m past him, half a mark each
      if (j.mode !== 'gate') { const deep = (dist + N.back) / dist;
        for (const [a, b] of [[-.4, .2], [-.24, .2], [-.08, .3], [.08, .3], [.24, .2], [.4, .2], [-.4, -.12], [-.24, -.12], [.24, -.12], [.4, -.12]]) {
          tgt.copy(eye).addScaledVector(U, N.back).addScaledVector(R, a * Wd * deep); tgt.y += b * H * deep; if (blocked(j, P, tgt, 0)) hits += .5; yield; } }
      j.hits.set(az, hits);
    }
  }
  const startJob = (mode: NearMode, bg: T.Vector3 | null) => {
    const N = F.aloud.near, D = F.aloud.drift, z = o.zip().clone(), cam = o.camera as T.PerspectiveCamera, y0 = o.zipYaw(), f0 = Math.atan2(-Math.sin(y0), -Math.cos(y0));   // his facing as a bearing (x = sin, z = cos)
    const eyeH = ZIP_FORM.head > .5 ? ZIP_FORM.head : N.eye, lens = mode === 'drift' ? D.lens : mode === 'gate' ? N.gateLens : N.lens, dist = mode === 'drift' ? D.dist : mode === 'gate' ? N.gateDist : N.dist, H = 2 * dist * Math.tan(lens * Math.PI / 360);
    const bearings: number[] = [];
    if (mode === 'gate' && bg) { const b = Math.atan2(z.x - bg.x, z.z - bg.z); for (const d of N.gateOff) bearings.push(b + d, b - d); }
    else { for (let i = 0; i < 16; i++) bearings.push(f0 + i * Math.PI / 8);
      // the least turn first, so a look cut short has seen the likeliest
      const off = (a: number) => Math.abs(Math.abs(wrap(a - f0)) - N.turn); bearings.sort((a, b) => off(a) - off(b)); }
    const j: NearJob = { mode, from: z, aspect: cam.aspect || 1.78, f0, lens, dist, H, Wd: H * (cam.aspect || 1.78), eyeH, eye: new T.Vector3(z.x, z.y + eyeH, z.z), bearings, hits: new Map(), done: false, gen: null as unknown as Generator<void>, ms: 0, worst: 0, slices: 0, born: performance.now(), balls: [], boxes: [], solids: 0, tris: [] };
    j.gen = lookRound(j); return j;
  };
  const jobFits = (j: NearJob | undefined) => !!j && Math.hypot(j.from.x - o.zip().x, j.from.z - o.zip().z) < .3 && Math.abs(j.from.y - o.zip().y) < .3 && Math.abs(j.aspect - (o.camera as T.PerspectiveCamera).aspect) < .02;
  const runJob = (j: NearJob, budget: number) => { if (j.done) return; const t0 = performance.now(); let e = 0; do { const n = j.gen.next(); if (n.done) j.done = true; e = performance.now() - t0; } while (!j.done && e < budget); j.ms += e; j.worst = Math.max(j.worst, e); j.slices++; };
  const nearWas = new T.Vector3(); let nearStill = 0;
  /** each frame: the look round goes on a few ms at a time, for the shot asked for, else for the one the moment will need */
  const tickNear = (dt: number) => {
    const z = o.zip(); if (nearWas.distanceToSquared(z) > 1e-5) { nearStill = 0; nearWas.copy(z); } else nearStill += dt;
    const armed = phase === 'after' && aloudArmed, gate = phase === 'gate' && veilTo === 0 ? o.isle.gateAt : null;
    if (armed && !near.on && !quietSkip && veilTo === 0 && voiceAt >= 0 && t - voiceAt > A.stir[0] - .5 && nearStill > A.drift.still && sealOpenAt >= 0) driftShot(Math.max(4, A.silent - (t - sealOpenAt) + 1));
    const asked: NearMode | null = near.on && near.pending ? (near.drift ? 'drift' : near.bg ? 'gate' : 'say') : null;
    const mode: NearMode | null = asked ?? (gate ? 'gate' : armed ? (jobFits(jobs.say) && jobs.say!.done && !(jobFits(jobs.drift) && jobs.drift!.done && performance.now() - jobs.drift!.born < 4000) ? 'drift' : 'say') : null); if (!mode) return;
    if (!jobFits(jobs[mode])) { if (!asked && nearStill < .2) return; jobs[mode] = startJob(mode, asked ? near.bg : gate); next[mode] = undefined; }
    const j = jobs[mode]!; if (!j.done) { runJob(j, asked && !near.drift ? NEAR_BUSY : NEAR_IDLE); return; }
    // a look a few seconds old (a door still swinging, someone's stall lifted) is taken again beside it
    if (asked || performance.now() - j.born < 4000) return;
    if (!jobFits(next[mode])) next[mode] = startJob(mode, gate);
    runJob(next[mode]!, NEAR_IDLE); if (next[mode]!.done) { jobs[mode] = next[mode]; next[mode] = undefined; }
  };
  /** the lens `d` m off him on the shot's bearing, his eyes on the upper third, his face on the third away from where he looks */
  const aimNear = (d: number) => { const N = F.aloud.near, H = 2 * d * Math.tan(near.lens * Math.PI / 360), Wd = H * ((o.camera as T.PerspectiveCamera).aspect || 1.78), rx = Math.cos(near.az), rz = -Math.sin(near.az), sd = Math.sin(near.face) * rx + Math.cos(near.face) * rz > 0 ? 1 : -1;
    near.pos.set(Math.sin(near.az) * d, N.up, Math.cos(near.az) * d); near.look.set(rx * sd * Wd * N.third, near.eyeH - H * N.high, rz * sd * Wd * N.third); };
  let quietSkip = false, voiceAt = -1;
  const commitNear = (j: NearJob) => {
    const N = F.aloud.near, D = F.aloud.drift, z = o.zip(), { eye, eyeH, dist, H, Wd } = j, y0 = o.zipYaw(), f0 = Math.atan2(-Math.sin(y0), -Math.cos(y0));
    // (b4: play's things are a summary, `at` its first member's place) each as a body of .6 m about that place
    const things = ((play() as unknown as { things?: { at?: number[] }[] } | null)?.things ?? []).filter(x => Array.isArray(x.at)).map(x => ({ p: new T.Vector3(x.at![0], x.at![1], x.at![2]), r: .6 }));
    let best: { cost: number; az: number; face: number; pos: T.Vector3; right: T.Vector3; hits: number } | null = null;
    const P = new T.Vector3(), R = new T.Vector3();
    // the light on his face (the sun's heading): a face turned from it is grey in the shot
    let sun: number | null = null; if (!near.bg) o.scene.traverse(x => { const l = x as T.DirectionalLight; if (sun === null && l.isDirectionalLight && l.castShadow && l.visible) sun = Math.atan2(l.position.x - l.target.position.x, l.position.z - l.target.position.z); });
    for (const [az, rays] of j.hits) for (const sd of [1, -1]) {
      const face = az + sd * N.turn, turnCost = near.bg ? 0 : Math.abs(wrap(face - f0)) * N.turnCost;
      P.set(z.x + Math.sin(az) * dist, z.y + N.up, z.z + Math.cos(az) * dist); R.set(Math.cos(az), 0, -Math.sin(az));
      let hits = rays;
      // the things he has made: none on the line of sight or by the lens (their xz: a flier rises after it is made)
      for (const th of things) { const ax = eye.x - P.x, aq = eye.z - P.z, L2 = ax * ax + aq * aq, u = Math.max(0, Math.min(1, ((th.p.x - P.x) * ax + (th.p.z - P.z) * aq) / L2));
        const d = Math.hypot(P.x + ax * u - th.p.x, P.z + aq * u - th.p.z); if (d < th.r + .45 && u < .92) hits += 3; }
      // (task CM2, D1222-05: "the first word's close shot shows only him") what he has just said stands in the open side of the picture, the side he looks to, if a lens can have both
      let both = 0; const last = near.bg || near.drift ? null : things[things.length - 1];
      if (last) { const ux = (z.x - P.x) / dist, uz = (z.z - P.z) / dist, lx = last.p.x - P.x, lz = last.p.z - P.z, deep = lx * ux + lz * uz, half = Wd / 2 / dist, sg = Math.sin(face) * R.x + Math.cos(face) * R.z > 0 ? 1 : -1;
        if (deep > 1.3) { const at = sg * (lx * R.x + lz * R.z) / deep, own = .5 / deep; if (at - own > .16 && at + own * .4 < half + N.third * Wd / dist) both = N.both * T.MathUtils.smoothstep(deep, 1.3, 2.8); } }
      const cost = hits - both + turnCost + (sun === null ? 0 : (1 - Math.cos(face - sun)) / 2 * N.light);
      if (!best || cost < best.cost - 1e-6) best = { cost, az, face, pos: P.clone(), right: R.clone(), hits };
    }
    const b = best!, info = { waitMs: +(performance.now() - near.since).toFixed(0), ms: +j.ms.toFixed(1), worstSlice: +j.worst.toFixed(1), slices: j.slices, looked: j.hits.size + '/' + j.bearings.length, solids: j.solids, tris: j.tris.length / 9, balls: j.balls.length, boxes: j.boxes.length };
    // (b7: the still player faced the seal's open door; every drift in front of him looked through its posts) a drift with no
    // clear line is not taken: the wide holds
    if (near.drift && b.hits > D.maxHits) { near.on = false; near.drift = false; near.pending = false; faceV.rate = 3; faceUntil = 0; quietSkip = true; near.info = { drift: 'none clear', hits: b.hits, ...info }; return false; }
    // his face on the third away from where he looks; the shot is set before he is turned (the turn redraws the camera, which
    // asks for this shot again: b1 recursed here)
    const zx = z.x, zz = z.z; void Wd; void H;
    near.az = b.az; near.face = b.face; near.lens = j.lens; near.eyeH = eyeH; near.t0 = performance.now(); near.from.copy(z);
    near.d0 = dist; near.d1 = near.drift ? dist * D.push : dist; aimNear(dist);
    setLens(j.lens); faceV.cut = ++cut; faceV.rate = 3; near.pending = false; near.held = false; faceUntil = performance.now() / 1000 + near.secs;   // the shot's time runs from its first frame
    // turn him (the cut hides it) so the lens has his three-quarter
    o.teleport(zx, zz, Math.atan2(-Math.sin(b.face), -Math.cos(b.face))); (window as unknown as { __vlZipV3?: { settleTurn?: () => void } | null }).__vlZipV3?.settleTurn?.(); clearOf(near.pos.clone().add(z), dist + .5);
    near.info = { drift: near.drift, eyeH: +eyeH.toFixed(2), yaw0: +y0.toFixed(2), yaw: +o.zipYaw().toFixed(2), az: +b.az.toFixed(2), turn: +wrap(b.face - f0).toFixed(2), hits: b.hits, cost: +b.cost.toFixed(2), gate: !!near.bg, ...info };
    return true;
  };
  // (b9: the kite he said crossed the lens, a teal slab over half the frame) what he has made that comes nearer the lens than he
  // is is not drawn till the lens goes back; the wide then finds it in the air
  const clearOf = (lens: T.Vector3 | null, within = 0) => (play() as unknown as { clearOf?: (l: T.Vector3 | null, w: number) => void } | null)?.clearOf?.(lens, within);
  const nearNow = () => {
    // he speaks in the quiet shot: the lens goes on in along its own line
    if (near.pending && near.held && !near.bg) { near.pending = false; near.held = false; near.t0 = performance.now(); near.d1 = F.aloud.near.dist * Math.tan(F.aloud.near.lens * Math.PI / 360) / Math.tan(near.lens * Math.PI / 360); near.d0 = near.d1; faceV.rate = 1.6; faceUntil = performance.now() / 1000 + near.secs; aimNear(near.d1); near.info = { ...near.info, drift: false, from: 'the quiet shot' }; }
    if (near.pending) { const j = jobs[near.drift ? 'drift' : near.bg ? 'gate' : 'say'], since = performance.now() - near.since;
      // (a breath before the cut lets what he said take its place in the world, so the lens can keep clear of it)
      if (!j || !jobFits(j) || since < 60 || !(j.done || (!near.drift && since > NEAR_WAIT && j.hits.size > 0))) return near.held ? faceV : null;
      if (!commitNear(j)) return null; }
    if (near.drift) { const u = Math.min(1, (performance.now() - near.t0) / 1000 / Math.max(1, near.secs)); aimNear(near.d0 + (near.d1 - near.d0) * u); }
    const z = o.zip(); faceV.pos.copy(z).add(near.pos); faceV.look.copy(z).add(near.look); clearOf(faceV.pos, near.d0 + .5); return faceV; };
  // (task WO1) his speech comes back as the seal opens (F.aloud); the first thing he says aloud afterwards lands: a held
  // breath in the place, the lens near his face, wonder at his own voice and then delight, the world's sound back with him
  const A = F.aloud; let aloudArmed = false, breath = false, released = false, aloudUntil = -1;
  const regainSpeech = () => {
    if (aloudArmed || released || phase !== 'after') return;
    o.zipVoice?.(false); (play() as unknown as { regain?: () => void } | null)?.regain?.(); o.zipPulse?.(1);
    express('wonder', .8); later(A.settle, () => { if (aloudArmed) express(null, 1.4); });
    aloudArmed = true; breath = true; quietTo = A.hush; quietRate = 1 / A.hushIn; o.music?.hold?.(.15, A.hushIn);
    // (task CS2) a player who stands and says nothing: the place keeps holding its breath (the white waits `silent` s, not
    // F.end.wait), and his voice stirs in him again: a pulse through the ring, a breath of wonder, at `stir` s
    voiceAt = t; quietSkip = false;   // (the quiet shot itself: tickNear, once he has stood `drift.still` s)
    for (const s of A.stir) later(s, () => { if (!aloudArmed || phase !== 'after' || veilTo !== 0) return; o.zipPulse?.(A.stirPulse); express('wonder', .7); later(1.8, () => { if (aloudArmed) express(null, 1.4); }); });
  };
  /** the first thing he says aloud with his voice back (toward: what he says it to); `then` (the line itself) comes after the beat */
  // (task CS2) `bg`: what is to stand behind him in the near shot (the Gate). His answer to the Gate is seen near even when it
  // is not his first word aloud. The ring's pulse in the near shot is `near.pulse` (WO1's full pulse and the joy feeling washed
  // his face out at 1920x1080); the joy fills his body as the lens goes back to the wide
  const aloud = (toward: T.Vector3, then?: () => void, bg: T.Vector3 | null = null) => {
    if (!aloudArmed) { if (bg) { nearShot(toward, A.face, bg); express('delight', .5); o.zipPulse?.(A.near.pulse); later(A.face, () => { express(null, 1.4); o.feel('happy', 2.4); }); } then?.(); return false; }
    aloudArmed = false; aloudUntil = t + A.rest; if (!bg) o.quietAll(); /* (task PS1, AV4 S04: no line left up across the cut) */ nearShot(toward, A.face, bg); express('wonder', .25); o.zipPulse?.(A.near.pulse);
    later(A.beat, () => { then?.(); breath = false; released = true; quietTo = 0; quietRate = 1 / A.release; o.music?.hold?.(1, A.release); later(bg ? 1.25 : .9, () => { sfx.cadence(); later(1.1, () => sfx.chime()); }); /* (task SN2) G05: after his line, not on its first syllable */ });
    later(A.face, () => o.feel('happy', 2.4));
    later(A.beat + A.delight, () => express('delight', .5));
    later(A.rest, () => express(null, 1.4));
    return true;
  };
  // (task PS1, AV4 S04) the seal opens: a cut to the wide from behind him and a little to the right, the way on and the keeper's
  // lodge by it in the frame, while the disc goes down; the lens drifts in after him. His first steps leave it: the player's
  // camera follows him to the opening
  const openV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 }, openFrom = new T.Vector3(); let openAt = -1;   // (task PS1)
  const openShot = () => { openAt = t; openFrom.copy(o.zip()); openV.cut = ++cut; };   // (task PS1)
  const openNow = () => { const O = F.opened, z = o.zip(); if (openAt < 0) return null; if (t - openAt > O.secs || Math.hypot(z.x - openFrom.x, z.z - openFrom.z) > O.leave) { openAt = -1; return null; }   // (task PS1)
    const to = tmp.set(O.to[0] - openFrom.x, 0, O.to[1] - openFrom.z).normalize(), r = side.set(-to.z, 0, to.x), u = (t - openAt) / O.secs;   // (task PS1)
    openV.pos.copy(openFrom).addScaledVector(to, -O.back + O.drift * u).addScaledVector(r, O.right).setY(z.y + O.up); openV.look.copy(openFrom).addScaledVector(to, O.ahead).addScaledVector(r, O.aim).setY(z.y + O.lookUp); return openV; };   // (task PS1)
  // ── (task TS3) a right word he does not have yet is heard (EARLY): its letters fall as they do; when they have landed the place answers, and
  // whoever can lend it does so now. The play lends a word when he is within a source's reach (PLAY_SOURCES, read as it runs): the one who
  // answers reaches him wherever he stands ──
  for (const a of EARLY.again) if (!PLAY_SOURCES.some(s => s.id === a.id)) { const G0 = PLAY_SOURCES.find(s => s.id === 'gardener')!; PLAY_SOURCES.push({ ...G0, id: a.id, words: ['bell'], line: a.line, reach: -1 }); }   // (task TS3)
  type PlayIn = { phase: string; say(t: string): void; marks(t: string): (string | null)[] | null; kindOf(w: string): { kind: string }; blocks: [string, number, number, number][]; page: { state: string }; problems: { id: string; solved: boolean }[]; trap: { state: string; tried(at: T.Vector3, bring: boolean): void }; inward: { open: boolean }; borrowed: [string, number][] };   // (task TS3)
  let spentAt = -9; const lenders = [...new Set(EARLY.asks.flatMap(a => a.from))].map(id => PLAY_SOURCES.find(s => s.id === id)!).filter(Boolean);   // (task TS3)
  const spent = new Set<string>(); let early: { ask: typeof EARLY.asks[number]; n: number; was: number; at: number; landed: number; due: number; word: string } | null = null, answered = -99, heardBy: { root: T.Object3D; until: number } | null = null;   // (task TS3)
  const inFrom = (s: T.Vector3) => { const [x, z] = PIECE_TRAP.centre, l = Math.hypot(x - s.x, z - s.z) || 1; return new T.Vector3(s.x + (x - s.x) / l * EARLY.room.into, s.y, s.z + (z - s.z) / l * EARLY.room.into); };   // (task TS4)
  const PLACES: Record<string, [number, number]> = { dark: [1.7, -4.8], door: [2.5, -11.2] };   // (task TS3)
  // ── (task TS4, TS2-D4) and the guess itself is kept: he was right the first time, so once the very word he said has been lent to him and she has finished
  // speaking, his fallen letters loosen and it stands ("And the old bell has stopped." The bell rings.) ──
  let owed: { word: string; from: number; who: string | null; at: 'shell' | 'dark' | 'door' } | null = null, saidAt = -99;   // (task TS4)
  let clearTill = -1, stoodAt = -1;   // (task TS4)
  const tickOwed = () => {   // (task TS4)
    if (!owed) return; const O = EARLY.owed, w = owed, p = play() as unknown as PlayIn & { takeUp?(): boolean; trap: { seam: T.Vector3 } };   // (task TS4)
    const over = () => phase !== 'after' || (w.at === 'shell' ? p.trap.state !== 'closed' : !!p.problems.find(q => q.id === w.at)?.solved);   // (task TS4)
    if (saidAt > w.from || t - w.from > O.last || over()) { owed = null; return; }   // (task TS4)
    const typing = !!dream()?.line.isOpen && !!dream()!.line.text.trim(), hers = w.who ? (window as unknown as { __vlGuide?: { barkOf?(who: string): string } }).__vlGuide?.barkOf?.(w.who) : '';   // (task TS4)
    if (t - w.from < O.after || typing || hers || !p.borrowed.some(b => b[0] === w.word)) return;   // (task TS4)
    const z = o.zip(), y = o.zipYaw(), s = w.at === 'shell' ? p.trap.seam : null, ax = z.x - Math.sin(y) * O.ahead, az = z.z - Math.cos(y) * O.ahead;   // (task TS4)
    if (s ? Math.hypot(z.x - s.x, z.z - s.z) > PIECE_TRAP.draw.by : Math.hypot(ax - PLACES[w.at][0], az - PLACES[w.at][1]) > O.near) return;   // (task TS4) (at the shell he need only stand there, whichever way he looks: it draws the thing in)
    owed = null; p.takeUp?.(); const began = t; later(O.rise, () => { if (saidAt < began && !over()) p.say(w.word); });   // (task TS4)
  };   // (task TS4)
  /** what he is about to say, before the play takes it: a word he lacks that would do here? */   // (task TS3)
  const listen = (text: string) => { saidAt = t; /* (task TS4) */ const p = play() as unknown as PlayIn | null; if (!p || (early && early.ask.from.length) || phase !== 'after' || p.phase === 'all' || p.inward.open || t - answered < EARLY.gap) return;   // (task TS3)
    const toks = text.toLowerCase().split(/\s+/).filter(Boolean), marks = p.marks(text) ?? [], z = o.zip(), shut = p.trap.state === 'closed';   // (task TS3)
    if (p.trap.state !== 'closed' && p.trap.state !== 'open') return;   // (task TS3)
    for (let i = 0; i < toks.length; i++) { if (marks[i] !== 'nonsense' /* (he has it, or it is no word of its own) */) continue; const w = toks[i].replace(/[^a-z]/g, ''), kind = p.kindOf(w).kind;   // (task TS3)
      const ask = EARLY.asks.find(a => (a.kinds.includes(kind) || a.words.includes(w)) && (a.at === 'shell' ? shut : !shut && !p.problems.find(q => q.id === a.at)?.solved && Math.hypot(z.x - PLACES[a.at][0], z.z - PLACES[a.at][1]) < EARLY.near)); if (!ask) continue;   // (task TS3)
      // the word he reached for is the one he will hear first (his own line names it), also when he stands near enough to be told without this   // (task TS3)
      { const near = (x: string) => x === w ? 0 : ask.kinds.includes(p.kindOf(x).kind) ? 1 : 2; for (const L of lenders) if (ask.from.includes(L.id)) L.words = [...L.words].sort((a, b) => near(a) - near(b)); }   // (task TS3)
      early = { ask, n: Math.min(16, marks.reduce((s, m, j) => s + (m === 'nonsense' ? toks[j].replace(/[^a-z]/g, '').length : 0), 0)), was: p.blocks.length, at: t, landed: -1, due: -1, word: w }; return; } };   // (task TS3)
  const tickEarly = () => {   // (task TS3)
    // nobody lends him a word before he has read her page (the play's rule), so one who goes to the gardener first stood there unanswered: the page comes to him, and then she speaks   // (task TS4)
    { const p = play() as unknown as (PlayIn & { trap: { bring?(): void } }) | null, z = o.zip(); if (p && phase === 'after' && p.trap.state === 'closed' && p.page.state === 'ground' && PLAY_SOURCES.some(s => Math.hypot(z.x - s.at[0], z.z - s.at[1]) < (s.reach ?? 1.5))) { if (stoodAt < 0) stoodAt = t; else if (t - stoodAt > EARLY.room.wait) { stoodAt = t; p.trap.bring?.(); } } else stoodAt = -1; }   // (task TS4)
    tickOwed(); { const lf = o.life(), T0 = (play() as unknown as { trap?: { state: string; seam: T.Vector3 } } | null)?.trap, on = phase === 'after' && (T0?.state === 'closed' || T0?.state === 'opening' || (T0?.state === 'open' && t < clearTill)); if (T0?.state === 'opening') clearTill = t + EARLY.room.after; if (lf && !!lf.clear !== on) lf.clear = on ? { at: inFrom(T0!.seam), r: EARLY.room.r } : null; }   // (task TS4)
    // shut in, the view is his own: the court's close shot of the old man (he stands where the scene leaves him) turned it away from the one way out   // (task TS3)
    if ((play() as unknown as PlayIn | null)?.trap.state === 'closed') (court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(.4);   // (task TS3)
    if (heardBy && t > heardBy.until) { delete heardBy.root.userData.directed; heardBy = null; o.zipLook?.(null); }   // (task TS3)
    if (phase === 'after' && t - spentAt > .1) { spentAt = t; if ((play() as unknown as PlayIn | null)?.page.state === 'read') { const z = o.zip(); for (const s of lenders) if (!spent.has(s.id) && Math.hypot(z.x - s.at[0], z.z - s.at[1]) <= (s.reach ?? 1.5)) spent.add(s.id); } }   // (task TS3) (they have spoken as he came near, by the play's own rule)
    if (!early) return; const p = play() as unknown as PlayIn, E = early, shell = E.ask.at === 'shell';   // (task TS3)
    if (E.landed < 0) {   // (task TS3) the letters down on the paving
      const bs = p.blocks.slice(-E.n), y = o.zip().y; if (!(bs.length >= E.n && t - E.at > .5 && bs.every(b => b[2] < y + .5)) && t - E.at < 2.4) return;   // (task TS3)
      E.landed = t; const z = o.zip(), at = bs.length ? new T.Vector3(bs.reduce((s, b) => s + b[1], 0) / bs.length, y + .3, bs.reduce((s, b) => s + b[3], 0) / bs.length) : z.clone();   // (task TS3)
      (court() as unknown as { yieldLens?(s: number): void } | null)?.yieldLens?.(EARLY.hold);   // (task TS3) (the court's close shot of someone he stands near waits: the answer is seen in the player's own view)
      const unread = p.page.state !== 'read'; if (shell) p.trap.tried(at, unread); E.due = unread ? -1 : t + (shell ? EARLY.after.shell : EARLY.after.way); return; }   // (task TS3)
    if (E.due < 0) { if (p.page.state === 'read') E.due = t + EARLY.after.read; else if (t - E.landed > 8) early = null; return; }   // (task TS3)
    if (t < E.due) return; early = null; if (!E.ask.from.length) return; answered = t;   // (task TS3) (only the shell answered: the next word is heard at once)
    const src = E.ask.from.map(id => PLAY_SOURCES.find(s => s.id === id)).find(s => s && !spent.has(s.id)); if (!src || src.words.every(w => (p as unknown as { met: string[] }).met.includes(w) || p.borrowed.some(b => b[0] === w))) return;   // (task TS3)
    // his remark on the letters is cut short by the answer   // (task TS3)
    { (window as unknown as { __vlGuide?: { quiet?(who?: string): void } }).__vlGuide?.quiet?.('Zip'); }   // (task TS3)
    owed = src.words.includes(E.word) ? { word: E.word, from: t, who: src.kind === 'voice' ? src.who ?? null : null, at: E.ask.at } : null;   // (task TS4)
    spent.add(src.id); src.reach = 1e6; if (src.kind !== 'voice') { sfx.chime(); return; }   // (task TS3)
    // she has heard him: she looks round at him, and he at her   // (task TS3)
    let best: T.Object3D | null = null, bd = 4; o.scene.traverse(x => { if (!x.userData.person || !x.visible) return; const q = x.getWorldPosition(tmp), d = Math.hypot(q.x - src.at[0], q.z - src.at[1]); if (d < bd) { bd = d; best = x; } });   // (task TS3)
    if (best) { if (heardBy) delete heardBy.root.userData.directed; /* (task TS4, CR3b-09) */ const b = best as T.Object3D; b.userData.directed = { look: zipEyes() } satisfies Directed; heardBy = { root: b, until: t + 5.5 }; o.zipLook?.(b.getWorldPosition(new T.Vector3()).setY(o.zip().y + 1.5)); }   // (task TS3)
  };   // (task TS3)
  const ahead = () => { const z = o.zip(), y = o.zipYaw(); return new T.Vector3(z.x - Math.sin(y) * 2, z.y, z.z - Math.cos(y) * 2); };
  const api = {
    get phase() { return phase; },
    /** (test) the lab's shot has ended */
    get labDone() { return labDone; },
    /** the scene holds the player (no moving, no saying) */
    get frozen() { return phase === 'scene' || phase === 'end' || gateHeld /* (task GT1) */; },
    get state() { return state; },
    get shot(): Shot | null { return faceNow() ?? openNow() /* (task PS1) */ ?? gateNow() /* (task GT1) */ ?? (phase === 'scene' && shotId ? shotV : null); },
    /** (task PL4) while his ring is open by the pool or at the seal, the camera comes in behind him, low, looking past him at
     *  what the ring is about (the locks over the water, or the seal), so the beads, the ring and the ghosts read at 844x390 */
    get lean(): Shot | null {
      const p = play() as unknown as { inward?: { open: boolean; forceOpen: boolean; pool: T.Vector3 }; seal?: { at: T.Vector3 } } | null, I = p?.inward;
      // (round 2) the flight school's red wind catchers (city/flight-school.ts, far south-east of the way: 'the great red ship')
      // filled the lean's frames: the school is away while his ring is open, and back when it closes
      { const want = !!I?.open; if (want !== kitesAway) { kitesAway = want; const fs = o.scene.getObjectByName('Flight school'); fs?.traverse(x => { if (want) x.layers.set(30); else x.layers.set(0); }); } }   // (by layer: code elsewhere may reset .visible)
      if (!I?.open) { leanOn = false; return null; }
      const z = o.zip(), to = I.forceOpen && p?.seal ? p.seal.at : I.pool, L = F.lean;
      // (round 2) the lean eases off while he walks (the joystick then steers against the ordinary camera, so the speakers
      // round the pool can be reached), and comes back once he has stood still a moment
      { const now = performance.now() / 1000, dtl = Math.min(.2, Math.max(0, now - leanClock)); leanClock = now;
        const v = dtl > 0 ? Math.hypot(z.x - leanWas.x, z.z - leanWas.z) / dtl : 0; leanWas.copy(z);
        if (v > L.walk) leanStill = 0; else leanStill += dtl;
        if (leanStill < L.still) { leanOn = false; return null; } }
      toW.set(z.x - to.x, 0, z.z - to.z); if (toW.lengthSq() < .01) toW.set(0, 0, 1); toW.normalize(); side.set(toW.z, 0, -toW.x); if (side.x * L.west > 0) side.negate();   // (the camera on the west side: it looks away from the great ship sailing west of the way)
      leanV.pos.copy(z).addScaledVector(toW, L.back).addScaledVector(side, L.side).setY(z.y + L.up);
      leanV.look.copy(z).lerp(tmp.set(to.x, z.y, to.z), L.toward).setY(z.y + L.lookUp);
      if (I.forceOpen && p?.seal) { const E = L.seal; leanV.pos.set(z.x, z.y + E.up, z.z + E.back); leanV.look.copy(z).lerp(tmp.set(to.x, z.y, to.z), E.toward).setY(z.y + E.lookUp); }   // (task PS1, AV4 S01)
      leanOn = true;
      return leanV;
    },
    /** test: bring him now */
    come,
    start(from?: string | null) {
      phase = 'play'; t = 0; playT = 0; o.clearGoal();
      o.teleport(F.start.zip[0], F.start.zip[1], F.start.yaw);
      // (task HT1, AV4-F09: a cut of 150 degrees on control, then his line at once) the film's last picture becomes the player's view: the lens
      // goes round him from where the film left it. The film looks at his face and the walk looks past his back, so it is an arc, not a line
      let line = F.start.line;
      { const G = (play() as unknown as { glide?: LensGlide } | null)?.glide, P = play() as unknown as { crowdGoes?: () => void } | null, S = FILM.shots[FILM.shots.length - 1], K = S.keys[S.keys.length - 1];
        if (G && !from && (window as unknown as { __vlFilm?: { handed?: boolean } }).__vlFilm?.handed && Array.isArray(K.p) && Array.isArray(K.l)) {
          P?.crowdGoes?.();   // (the game's own camera stands already: the view that is coming)
          G.start(F.start.arrive, F.start.over, { pos: new T.Vector3(...(K.p as V3)), look: new T.Vector3(...(K.l as V3)), fov: (K as { fov?: number }).fov ?? 56 }); G.after(0); line = F.start.arrive + F.start.settled; } }
      later(line, () => { if (phase === 'play') play()?.openLine(); });
      const p = play() as unknown as Record<string, unknown> | null;
      if (p) {
        const prevCaught = p.onPageCaught as ((h: string, w: string) => void) | null, prevOpen = p.onSealOpen as (() => void) | null;
        p.onPageCaught = (h: string, w: string) => { prevCaught?.(h, w); caught = true; thingsAt = (play()?.things.length ?? 0); };
        // (task PL4) crossing the gap leads on to the pool and the seal; the Gate comes when the seal opens
        // (task WO1) as it gives, his voice and his words come back (the place holds its breath until he first speaks)
        p.onSealOpen = () => { prevOpen?.(); if (phase === 'after') { sealOpenAt = t; openShot(); /* (task PS1) */ later(A.back, regainSpeech); } };
        { const say = p.say as (s: string) => void; p.say = (s: string) => { listen(s); say(s); }; }   // (task TS3)
        p.onSaid = () => { if (aloudArmed && (phase === 'after' || phase === 'gate')) aloud(ahead()); };
        // (round 2, ZC4) the first making: his delight, seen near
        p.onFirstMade = () => { express('delight', .35); later(3, () => express(null, 1)); faceV.cut = ++cut; };
        // the court's people see what he makes (one near looks and laughs, one sitting near stands and claps); the thing stays the play's
        p.onMade = (at: T.Vector3) => { later(1.1, () => { if (phase === 'play') court()?.offer(at, null, 9); }); };
      }
      if (from === 'warden') later(2, come);
      // (task WO1) the shortcut delivers the Gate as the run does: his words back, the place holding its breath for his answer
      if (from === 'gate') { phase = 'after'; regainSpeech(); later(1, toGate); }
    },
    tick(dt: number) {
      t += dt; if (phase === 'scene') play()?.settleTick(dt);
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      W?.mouth((window as any).__vlVoice?.mouth('Warden') ?? null);
      W?.tick(dt); tickNear(dt);
      if (phase === 'play') {
        playT += dt;
        if (W && playT > F.far.after && !W.root.visible) { placeFar(); W.root.visible = true; }
        const d = dream(), typed = d?.line.isOpen && d.line.text.trim().length >= F.come.typed;
        if ((caught && playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > thingsAt)) || playT > F.come.latest) come();
      }
      if (phase === 'scene') {
        const s0 = sceneT; sceneT += dt;
        // (task MR1) a step that cuts (or waits) after a line: the scene's clock stands until the line has been said; it is taken down `clear` s before
        { const n = STEPS[stepI]; if (lineUp && n && (n.shot !== undefined || n.wait) && sceneT >= n.at - F.clear) { if (t < lineEnd) sceneT = n.at - F.clear; else { lineUp = false; o.quietAll(); } } }
        tickMira(dt);
        if (stepK >= 0 && o.mira) { stepK = Math.min(1, stepK + dt / S.between.secs); o.mira.position.lerpVectors(stepFrom, stepTo, stepK * stepK * (3 - 2 * stepK)); if (stepK > .82) o.mira.userData.stepping = false; if (stepK >= 1) stepK = -1; }   // (task MF2)
        while (stepI < STEPS.length && STEPS[stepI].at <= sceneT) {
          const s = STEPS[stepI++]; doStep(s.id);
          if (s.shot !== undefined && s.shot !== shotId) { shotId = s.shot; shotT = 0; upShot(shotId); if (s.shot) { cut++; placeShot(s.shot); shotV.cut = cut; drift.copy(shotV.look).sub(shotV.pos).multiplyScalar(.0035); { const push = (F.shots as Record<string, { push?: number }>)[s.shot]?.push; if (push) drift.normalize().multiplyScalar(push); } /* (task MR1) */ } }
          if (s.line) { const said = o.bark(s.line[0], s.line[1], s.sec, s.line[0] === 'warden' ? 'warden' : undefined); lineUp = true; lineEnd = t + Math.max(s.sec ?? 2.4, said) + .1; }   // (task MR1)
          if (s.line?.[0] === 'warden') W?.speak(s.sec ?? 2.4);   // (WD1) the mask's chin moves while he speaks
        }
        void s0;
        // a shot breathes: a slow push in; a shot on Zip or Mira follows them
        if (shotId) { shotT += dt; shotV.pos.addScaledVector(drift, dt); if (shotId === 'goes' || shotId === 'mira') { const k = Math.min(1, dt * 1.5); const look = tmp2.copy(shotV.look); placeShot(shotId); shotV.look.lerpVectors(look, shotV.look, k); } }
        // Zip's joke: a pat-down, a look round his feet one way and the other, then at his empty hands
        if (jokeT >= 0) { jokeT += dt; const u = Math.min(1, jokeT / 2.6), base = faceWarden(), z = o.zip(), turn = Math.sin(u * Math.PI * 2) * .85 * (u < 1 ? 1 : 0);
          o.teleport(z.x, z.z, base + turn); const yaw = base + turn; lookV.set(z.x - Math.sin(yaw) * .7, z.y + (u < .2 ? .55 : .05), z.z - Math.cos(yaw) * .7); o.zipLook?.(u > .85 ? lookV.set(z.x - Math.sin(base) * .35, z.y + .5, z.z - Math.cos(base) * .35) : lookV); }
        // Mira walks out to him; at the rim she looks back once; then she is gone in his light
        if (walkK >= 0 && o.mira) { /* (task MF2, R2: 3.4 s whatever the way; now an even pace, so her feet keep to the ground) */ const W2 = S.walk, D = miraFrom.distanceTo(miraTo), a = Math.min(W2.ease, D / W2.pace), secs = D / W2.pace + a; walkK = secs > 1e-3 ? Math.min(1, walkK + dt / secs) : 1; const u = walkK * secs, go = u < a ? u * u / (2 * a) : u > secs - a ? D / W2.pace - (secs - u) ** 2 / (2 * a) : u - a / 2, e = D > 1e-3 ? Math.min(1, go * W2.pace / D) : 1; o.mira.position.lerpVectors(miraFrom, miraTo, e);
          o.mira.rotation.y = Math.atan2(-(wAt.x - o.mira.position.x), -(wAt.z - o.mira.position.z));
          if (walkK >= 1 && o.mira.userData.stepping) { o.mira.userData.stepping = false; o.mira.userData.offering = true; later(1.3, () => { if (o.mira) o.mira.userData.offering = false; }); } }
        // (task MR1, W07: a white burst hid her) his light comes up behind her, she stands against it
        // (task SM1, MR1-D2) and stays a figure against it to the last frame of the picture: nothing is drawn over her any more. She is not seen to
        // go: the cut to his face takes her, and the court is without her after it
        if (goneT >= 0 && o.mira) { goneT += dt; const sm = (a: number, b: number) => T.MathUtils.smoothstep(goneT, a, b), at = tmp.copy(o.mira.position).setY(o.mira.position.y + 1.05), away = tmp2.copy(at).sub(o.camera.position).normalize(), cutAway = shotId !== 'walk';
          if (cutAway && o.mira.visible) { o.mira.visible = false; o.mira.userData.stepping = false; }
          glowBack.visible = !cutAway; glowBack.position.copy(at).addScaledVector(away, .6); glowBack.quaternion.copy(o.camera.quaternion); (glowBack.material as T.MeshBasicMaterial).opacity = sm(0, 1.7) * .9; const w = 1.5 + 3.1 * sm(0, 2.3); glowBack.scale.set(w, w * 1.18, 1);
          if (goneT > 4) { glowBack.visible = false; goneT = -1; } }
        if (sceneT > STEPS[STEPS.length - 1].at + .1 && phase === 'scene') phase = 'after';
      }
      // the followers' few steps toward him
      if (state.follow > 0 && state.follow < 1) state.follow = Math.min(1, state.follow + dt * F.follow.speed / F.follow.walk);
      // the dome, the drain, the quiet, the glyphs
      domeK += (domeTo - domeK) * Math.min(1, dt / (domeTo > domeK ? D.rise : D.fall) * 2.2); if (dome.visible) { domeMat.uniforms.uC.value.copy(dome.position); domeMat.uniforms.uK.value = domeK; domeMat.uniforms.uT.value = t; if (domeTo === 0 && domeK < .01) dome.visible = false; }
      state.drain = drainTo > state.drain ? Math.min(drainTo, state.drain + dt / 4.2) : Math.max(drainTo, state.drain - dt / 3);
      if (phase === 'after' && sceneT < 0 && !breath && !released) quietTo = Math.max(F.after.later, quietTo - dt * (F.after.quiet - F.after.later) / F.after.secs);
      state.quiet = quietTo > state.quiet ? Math.min(quietTo, state.quiet + dt * quietRate) : Math.max(quietTo, state.quiet - dt * quietRate);
      tickLifts(dt);
      if (veilK !== veilTo) { veilK = veilTo > veilK ? Math.min(veilTo, veilK + dt * veilRate) : Math.max(veilTo, veilK - dt * veilRate); veil.style.opacity = (veilK * veilK * (3 - 2 * veilK)).toFixed(3); }
      for (const l of labLines) if (l.k < 1) { l.k = Math.min(1, l.k + dt / (l.secs ?? 1.2 /* (task GT1) */)); l.el.style.opacity = l.k.toFixed(3); }
      if (phase === 'after' && sealOpenAt >= 0 && veilTo === 0 && t >= aloudUntil /* WO1: never across his first word aloud */) { const z = o.zip(); if (z.z < F.end.onto || (t - sealOpenAt > (aloudArmed ? A.silent : F.end.wait) && t >= aloudUntil + (released ? A.linger : 0))) { sealOpenAt = -1; toGate(); } }
      tickEarly();   // (task TS3)
      tickStroll(dt); if (crossT >= 0) crossT += dt; if (endT >= 0) endT += dt; if (answerT >= 0) answerT += dt;   // (task GT1)
      if (phase === 'gate') { gateT += dt; if (!asked && gateT > GW.ask) ask(); }   // (task GT1)
      (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
    },
  };
  const dbg = { get phase() { return phase; }, get labDone() { return labDone; }, /** (GT1) */ get gateShot() { return { shot: gateId, cross: +crossT.toFixed(2), t: +gateT.toFixed(2), answer: +answerT.toFixed(2), end: +endT.toFixed(2) }; }, get veil() { return +veilK.toFixed(2); }, get t() { return +sceneT.toFixed(2); }, get step() { return STEPS[stepI - 1]?.id ?? null; }, get caught() { return caught; }, get playT() { return +playT.toFixed(1); }, come, gate: () => { phase = 'after'; toGate(); }, shots: F.shots, place: (id: string) => { cut++; placeShot(id); shotV.cut = cut; }, get state() { return { ...state, keep: state.keep.length, gaze: !!state.gaze } }, /** (CS2) the look round being taken ahead of the near shot */ get look() { return Object.values(jobs).map(j => ({ mode: j.mode, done: j.done, ms: +j.ms.toFixed(1), worst: +j.worst.toFixed(1), slices: j.slices, hits: [...j.hits.values()].join(' '), solids: j.solids, tris: j.tris.length / 9, balls: j.balls.length })); }, /** (CS2) the near shot's choice */ get face() { return near.info ? { on: near.on, ...near.info } : null; } };
  (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
  void P;
  return api;
}
export type FirstRun = ReturnType<typeof buildFirstRun>;
