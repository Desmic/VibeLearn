import * as T from 'three';
import { FIRST_RUN } from './worlds/first-words-run';
import { WARDEN_COURT } from './worlds/first-words-court-acting';
import type { CourtWarden } from './warden-figure';
import type { CourtScene } from './court-scene';
import { glyph } from './kit/holo';
import { sfx } from './sfx';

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
    for (const a of court()?.actors ?? []) if (!but.includes(a.id)) { const v = new T.Vector3(); hs.push(() => a.p.head.getWorldPosition(v).setY(v.y + .18)); }
    for (const f of o.folk) if (f.visible && Math.hypot(f.position.x, f.position.z - 4.5) < G.near) { const v = new T.Vector3(); hs.push(() => v.copy(f.position).setY(f.position.y + 1.75 * f.scale.y)); }
    return hs;
  };
  const lift = (back: boolean, but: string[] = []) => heads(but).forEach((h, j) => { for (let i = 0; i < G.per; i++) {
    const m = glyph(G.words[(i * 5 + j * 3) % G.words.length], { height: WT.height, color: WT.color, intensity: .55 }) as T.Mesh; const mt = m.material as T.Material & { opacity: number }; mt.transparent = true; mt.opacity = 0; mt.depthWrite = false;
    m.visible = false; o.scene.add(m); lifts.push({ m, from: h().clone(), head: h, t: -(i / G.per) * WT.stagger - j * .16 - Math.random() * .3, back }); } });
  const liftAt = new T.Vector3();
  const tickLifts = (dt: number) => { for (let i = lifts.length - 1; i >= 0; i--) { const L = lifts[i]; L.t += dt; if (L.t < 0) continue;
    const u = Math.min(1, L.t / WT.secs), e = u * u * (3 - 2 * u), mt = L.m.material as T.Material & { opacity: number }, to = handsAt();
    if (!L.back) liftAt.copy(L.from).setY(L.from.y + WT.rise * Math.min(1, u * 2.5)).lerp(to, Math.max(0, e - .28) / .72);
    else liftAt.copy(to).lerp(L.head(), e);
    L.m.visible = true; L.m.position.copy(liftAt); L.m.quaternion.copy(o.camera.quaternion); mt.opacity = Math.sin(Math.PI * u) * .85; L.m.scale.setScalar(L.back ? .5 + .5 * e : 1 - .5 * e);
    if (u >= 1) { L.m.removeFromParent(); lifts.splice(i, 1); } } };

  // ── her light as she goes ──
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,250,240,.55)'); g.addColorStop(1, 'rgba(255,250,240,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowTex, color: new T.Color('#fffaf0').multiplyScalar(2.2), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: 0, toneMapped: false })); glow.visible = false; glow.renderOrder = 40; o.scene.add(glow);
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
    const s = (F.shots as Record<string, { pos?: V3; look?: V3; zip?: V3; mira?: V3; at?: V3; toWarden?: boolean; pair?: number; rev?: V3; lens?: number }>)[id]; if (!s) return;
    setLens(s.lens ?? null);
    // (round 2) the reverse: from behind Zip's shoulder toward her face (`rev`: side, up, back from Zip), held, her place stays in it
    // (task AN5 r2) `side` toward the Warden (her face is turned to him) and `back` away from her: the lens behind Zip, not between them
    if (s.rev && o.mira) { const z = o.zip(), m = o.mira.position; tmp.set(z.x - m.x, 0, z.z - m.z).normalize(); side.set(tmp.z, 0, -tmp.x); if (side.x * (wAt.x - z.x) + side.z * (wAt.z - z.z) < 0) side.negate(); shotV.pos.copy(z).addScaledVector(side, s.rev[0]).addScaledVector(tmp, s.rev[2]).setY(z.y + s.rev[1]); shotV.look.copy(m).add(tmp2.set(...(s.at ?? [0, 1.25, 0]))); return; }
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
      const zz = o.zip(); zipMark.copy(zz); o.teleport(zz.x, zz.z, faceWarden()); o.feel('afraid', 2); o.zipLook?.(wHead);
      if (o.mira) { toW.set(wAt.x - zz.x, 0, wAt.z - zz.z).normalize(); side.set(toW.z, 0, -toW.x);
        let best = 1; for (const sd of [1, -1]) { const x = zz.x + side.x * S.mira[0] * sd + toW.x * S.mira[1], q = zz.z + side.z * S.mira[0] * sd + toW.z * S.mira[1]; if (o.walkable(x, q)) { best = sd; break; } }
        miraSpot.set(zz.x + side.x * S.mira[0] * best + toW.x * S.mira[1], zz.y, zz.z + side.z * S.mira[0] * best + toW.z * S.mira[1]);
        o.mira.position.copy(miraSpot); o.mira.rotation.y = Math.atan2(-(wAt.x - miraSpot.x), -(wAt.z - miraSpot.z)); o.mira.visible = true; o.mira.scale.setScalar(1); }
      if (lf) lf.alarm = wHead; state.gaze = wHead; state.keep = [o.mira].filter(Boolean) as T.Object3D[];
      W?.act(.15, .7);
    }
    if (id === 'ask') W?.act(.35, .75);
    if (id === 'hush') { state.still = 1; if (lf) lf.hush = { at: wHead, after: .4, gap: .35, eased: false }; }
    if (id === 'offer') W?.act(.85, .8);
    if (id === 'joke') { jokeT = 0; o.feel('happy', 1.6); express('joke', .3); }   // (supervisor, 20 Dec: ZC5's recorded bow was tried here and taken out: his line is "Hang on. I had it a minute ago.", a search of himself, and a bow reads as deference)
    if (id === 'either') { jokeT = -1; express(null); o.teleport(o.zip().x, o.zip().z, faceWarden()); o.zipLook?.(wHead); later(1.2, () => { o.feel('sad', 3); faceShot(wAt, 2.2); }); W?.act(.9, .85); }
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
    if (id === 'give') { o.feel('afraid', 3.6); const sn = F.shots.seen; later(sn.after, () => { const z = o.zip(), m = o.mira?.position; if (!m || shotId !== 'reverse') return; const a = new T.Vector3(m.x - z.x, 0, m.z - z.z).normalize().multiplyScalar(1 - sn.turn), b = new T.Vector3(wAt.x - z.x, 0, wAt.z - z.z).normalize().multiplyScalar(sn.turn); a.add(b).normalize(); setLens(sn.lens); shotV.pos.copy(z).addScaledVector(a, sn.dist).setY(z.y + sn.up); shotV.look.copy(z).setY(z.y + sn.eye); drift.set(0, 0, 0); shotV.cut = ++cut; later(sn.secs, () => { if (shotId !== 'reverse') return; placeShot('reverse'); shotV.cut = ++cut; }); }); }   // (ZF1) the film sees him see it: a cut to his face, three-quarter, then back to her
    if (id === 'refuse' || id === 'give') { if (o.mira) o.mira.userData.speaking = true; later((id === 'give' ? 2.8 : 2.4) + .2, () => { if (o.mira) o.mira.userData.speaking = false; }); }
    if (id === 'fall') { express('loss', .8); o.zipLook?.(wHead);   // (ZF1) his head back from her to where she goes, bowed by `loss`: in the held reverse his face is seen, not the back of his head
      // the dome falls; she walks out toward him; the voices go home, but for those who went with him by choice
      domeTo = 0; drainTo = 0; state.white = 0; state.still = 0; lift(true, F.follow.ids); quietTo = .62; quietRate = 1 / 4;
      if (lf) lf.hush = null; state.after = F.follow.ids; state.follow = 0.001;
      if (o.mira) { miraFrom.copy(o.mira.position); miraTo.copy(miraFrom).lerp(tmp.set(wAt.x, miraFrom.y, wAt.z), 0); miraTo.z = Math.min(9.15, miraFrom.z + 3.2); miraTo.x += (wAt.x - miraTo.x) * .25; walkK = 0; o.mira.userData.stepping = true; }
      o.feel('sad', 4); W?.act(.6, .7); o.music?.hold?.(.3, 4);
    }
    if (id === 'gone') { goneT = 0; W?.act(.2, .6); }
    if (id === 'after') { if (W) W.show(0); state.gaze = null; if (lf) lf.alarm = null; o.zipLook?.(null);
      // (task AN2) after the loss: Zip catches his breath, slowed (until he moves)
      (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('spent');
      // (task AG1) the Warden's trap: the pale shell closes over the court with him inside, its thin place where Mira's page lies
      (play() as unknown as { trap?: { close(): void } } | null)?.trap?.close(); }
    if (id === 'free') {
      // the player again: the play goes on (part 3), the court quiet, its sound thin
      express(null, 1.2); state.hold = false; phase = 'after'; sceneT = -1; upShot(null); setLens(null); quietTo = F.after.quiet; traffic(true); o.music?.hold?.(.45, 3); o.host.classList.remove('cutscene'); sayCanvas(true);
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
  const upShot = (id: string | null) => { const off = id === 'low' || id === 'him'; o.scene.traverse(x => { if (upNames.test(x.name)) x.visible = !off; }); };
  const come = () => { if (phase !== 'play') return; phase = 'scene'; sceneT = 0; stepI = 0; };

  // ── the end: the Gate at Blossom, then the lab over a dark screen ──
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;z-index:60;background:#fff';
  o.host.appendChild(veil);
  const labBox = document.createElement('div'); labBox.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.1em;pointer-events:none;z-index:61;font:500 clamp(15px,2.6vh,22px)/1.4 "Trebuchet MS",sans-serif;color:#e9e4da;letter-spacing:.02em;text-align:center';
  o.host.appendChild(labBox);
  let gateT = -1, asked = false, sealOpenAt = -1;
  // the veil's opacity is driven by the run's own clock (CSS transitions do not run in every capture mode)
  let veilK = 0, veilTo = 0, veilRate = 1 / .9; const labLines: { el: HTMLElement; k: number }[] = [];
  const setVeil = (to: number, secs: number, colour?: string) => { if (colour) veil.style.background = colour; veilTo = to; veilRate = 1 / Math.max(.05, secs); };
  const toGate = () => {
    setVeil(1, F.end.white, '#fff');
    later(F.end.white + .1, () => {
      o.enterIsland(o.isle.cameraBlockers); const L = o.isle.landing, Gt = o.isle.gateAt; clearIsle();
      const yaw = Math.atan2(-(Gt.x - (L.x - 1.2)), -(Gt.z - (L.z - 1.4))); o.teleport(L.x - 1.2, L.z - 1.4, yaw);
      setVeil(0, 1.2); phase = 'gate'; gateT = 0;
    });
  };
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
    const s = o.bark('gate_ask', 'start', 2.4); later(Math.max(2.4, s) + .5, () => { const first = aloudArmed; aloud(o.isle.gateAt.clone().setY(o.zip().y), () => { const a = o.bark('gate_ask', 'answer', 2.4);
      later(Math.max(2.4, a) + F.end.dark + (first ? A.breathe : 0), () => { setVeil(1, 1.6, '#000'); phase = 'end'; quietTo = 1; quietRate = 1 / 1.2; o.music?.hold?.(0, 1.2);
        // (round 2, FL1) the lab's own shot (a monitor in a dim room, the two lines in it) in place of the text over black
        const LAB = (window as unknown as { __vlLab?: { play?: (id?: string) => void; onDone?: (() => void) | null; playing?: boolean } }).__vlLab;
        if (LAB?.play && !/[?&]lab=0\b/.test(location.search)) { later(1.7, () => { LAB.onDone = () => { labDone = true; }; LAB.play!(); }); return; }
        F.end.lab.forEach(([who, text], i) => later(2 + i * F.end.each, () => { const p = document.createElement('div'); p.innerHTML = `<span style="opacity:.55;font-size:.78em;letter-spacing:.12em;text-transform:uppercase">${who}</span><br>${text}`; p.style.opacity = '0'; labBox.appendChild(p); labLines.push({ el: p, k: 0 }); })); }); }); }); };

  let labDone = false;
  // (round 2, ZC4) Zip's named faces, and a near lens on his face for the two moments that need it read (the first making;
  // the loss after the Warden takes the words): ~1.3 m off, face-on, about two seconds, then the lens goes back
  const express = (n: string | null, s?: number) => (window as unknown as { __vlZipV3?: { express?: (n: string | null, s?: number) => void } | null }).__vlZipV3?.express?.(n, s);
  const faceV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 }; let faceUntil = 0; const faceTo = new T.Vector3();
  const faceShot = (toward: T.Vector3, secs = 2.2) => { faceTo.copy(toward); faceUntil = performance.now() / 1000 + secs; faceV.cut = ++cut; };
  const faceNow = () => {
    // The first creation moves. Play holds its two-shot on the game clock until Zip walks away.
    if (phase === 'play') {
      const maker = play() as { frameMaking?: (shot: Shot) => boolean } | null;
      return maker?.frameMaking?.(faceV) ? faceV : null;
    }
    if (performance.now() / 1000 > faceUntil) return null; const z = o.zip();
    tmp.set(faceTo.x - z.x, 0, faceTo.z - z.z); if (tmp.lengthSq() < .01) tmp.set(0, 0, -1); tmp.normalize(); side.set(tmp.z, 0, -tmp.x);
    faceV.pos.copy(z).addScaledVector(tmp, 1.25).addScaledVector(side, .35).setY(z.y + 1.0); faceV.look.copy(z).setY(z.y + .92); return faceV; };
  // (task WO1) his speech comes back as the seal opens (F.aloud); the first thing he says aloud afterwards lands: a held
  // breath in the place, the lens near his face, wonder at his own voice and then delight, the world's sound back with him
  const A = F.aloud; let aloudArmed = false, breath = false, released = false, aloudUntil = -1;
  const regainSpeech = () => {
    if (aloudArmed || released || phase !== 'after') return;
    o.zipVoice?.(false); (play() as unknown as { regain?: () => void } | null)?.regain?.(); o.zipPulse?.(1);
    express('wonder', .8); later(A.settle, () => { if (aloudArmed) express(null, 1.4); });
    aloudArmed = true; breath = true; quietTo = A.hush; quietRate = 1 / A.hushIn; o.music?.hold?.(.15, A.hushIn);
  };
  /** the first thing he says aloud with his voice back (toward: what he says it to); `then` (the line itself) comes after the beat */
  const aloud = (toward: T.Vector3, then?: () => void) => {
    if (!aloudArmed) { then?.(); return false; }
    aloudArmed = false; aloudUntil = t + A.rest; faceShot(toward, A.face); express('wonder', .25); o.zipPulse?.(1);
    later(A.beat, () => { then?.(); breath = false; released = true; quietTo = 0; quietRate = 1 / A.release; o.music?.hold?.(1, A.release); sfx.cadence(); later(.35, () => sfx.chime()); o.feel('happy', 2.4); });
    later(A.beat + A.delight, () => express('delight', .5));
    later(A.rest, () => express(null, 1.4));
    return true;
  };
  const ahead = () => { const z = o.zip(), y = o.zipYaw(); return new T.Vector3(z.x - Math.sin(y) * 2, z.y, z.z - Math.cos(y) * 2); };
  const api = {
    get phase() { return phase; },
    /** (test) the lab's shot has ended */
    get labDone() { return labDone; },
    /** the scene holds the player (no moving, no saying) */
    get frozen() { return phase === 'scene' || phase === 'end'; },
    get state() { return state; },
    get shot(): Shot | null { return faceNow() ?? (phase === 'scene' && shotId ? shotV : null); },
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
      leanOn = true;
      return leanV;
    },
    /** test: bring him now */
    come,
    start(from?: string | null) {
      phase = 'play'; t = 0; playT = 0; o.clearGoal();
      o.teleport(F.start.zip[0], F.start.zip[1], F.start.yaw);
      later(F.start.line, () => { if (phase === 'play') play()?.openLine(); });
      const p = play() as unknown as Record<string, unknown> | null;
      if (p) {
        const prevCaught = p.onPageCaught as ((h: string, w: string) => void) | null, prevOpen = p.onSealOpen as (() => void) | null;
        p.onPageCaught = (h: string, w: string) => { prevCaught?.(h, w); caught = true; thingsAt = (play()?.things.length ?? 0); };
        // (task PL4) crossing the gap leads on to the pool and the seal; the Gate comes when the seal opens
        // (task WO1) as it gives, his voice and his words come back (the place holds its breath until he first speaks)
        p.onSealOpen = () => { prevOpen?.(); if (phase === 'after') { sealOpenAt = t; later(A.back, regainSpeech); } };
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
      W?.tick(dt);
      if (phase === 'play') {
        playT += dt;
        if (W && playT > F.far.after && !W.root.visible) { placeFar(); W.root.visible = true; }
        const d = dream(), typed = d?.line.isOpen && d.line.text.trim().length >= F.come.typed;
        if ((caught && playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > thingsAt)) || playT > F.come.latest) come();
      }
      if (phase === 'scene') {
        const s0 = sceneT; sceneT += dt;
        while (stepI < STEPS.length && STEPS[stepI].at <= sceneT) {
          const s = STEPS[stepI++]; doStep(s.id);
          if (s.shot !== undefined && s.shot !== shotId) { shotId = s.shot; shotT = 0; upShot(shotId); if (s.shot) { cut++; placeShot(s.shot); shotV.cut = cut; drift.copy(shotV.look).sub(shotV.pos).multiplyScalar(.0035); } }
          if (s.line) o.bark(s.line[0], s.line[1], s.sec, s.line[0] === 'warden' ? 'warden' : undefined);
          if (s.line?.[0] === 'warden') W?.speak(s.sec ?? 2.4);   // (WD1) the mask's chin moves while he speaks
        }
        void s0;
        // a shot breathes: a slow push in; a shot on Zip or Mira follows them
        if (shotId) { shotT += dt; shotV.pos.addScaledVector(drift, dt); if (shotId === 'goes' || shotId === 'mira') { const k = Math.min(1, dt * 1.5); const look = tmp2.copy(shotV.look); placeShot(shotId); shotV.look.lerpVectors(look, shotV.look, k); } }
        // Zip's joke: a pat-down, a look round his feet one way and the other, then at his empty hands
        if (jokeT >= 0) { jokeT += dt; const u = Math.min(1, jokeT / 2.6), base = faceWarden(), z = o.zip(), turn = Math.sin(u * Math.PI * 2) * .85 * (u < 1 ? 1 : 0);
          o.teleport(z.x, z.z, base + turn); const yaw = base + turn; lookV.set(z.x - Math.sin(yaw) * .7, z.y + (u < .2 ? .55 : .05), z.z - Math.cos(yaw) * .7); o.zipLook?.(u > .85 ? lookV.set(z.x - Math.sin(base) * .35, z.y + .5, z.z - Math.cos(base) * .35) : lookV); }
        // Mira walks out to him; at the rim she looks back once; then she is gone in his light
        if (walkK >= 0 && o.mira) { walkK = Math.min(1, walkK + dt / 3.4); const e = walkK * walkK * (3 - 2 * walkK); o.mira.position.lerpVectors(miraFrom, miraTo, e);
          o.mira.rotation.y = Math.atan2(-(wAt.x - o.mira.position.x), -(wAt.z - o.mira.position.z));
          if (walkK >= 1 && o.mira.userData.stepping) { o.mira.userData.stepping = false; o.mira.userData.offering = true; later(1.3, () => { if (o.mira) o.mira.userData.offering = false; }); } }
        if (goneT >= 0 && o.mira) { goneT += dt; const k = Math.min(1, goneT / 1.6); glow.visible = true; glow.position.copy(o.mira.position).setY(o.mira.position.y + 1.0).lerp(handsAt(), Math.max(0, goneT - 1.6) / 2.2);
          glow.quaternion.copy(o.camera.quaternion); (glow.material as T.MeshBasicMaterial).opacity = Math.min(1, k * 1.4) * (1 - Math.max(0, goneT - 2.6) / 1.4); glow.scale.setScalar(.6 + k * 2.6);
          if (goneT > 1.2 && o.mira.visible) { o.mira.visible = false; o.mira.userData.stepping = false; }
          if (goneT > 4) { glow.visible = false; goneT = -1; } }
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
      for (const l of labLines) if (l.k < 1) { l.k = Math.min(1, l.k + dt / 1.2); l.el.style.opacity = l.k.toFixed(3); }
      if (phase === 'after' && sealOpenAt >= 0 && veilTo === 0 && t >= aloudUntil /* WO1: never across his first word aloud */) { const z = o.zip(); if (z.z < F.end.onto || t - sealOpenAt > F.end.wait) { sealOpenAt = -1; toGate(); } }
      if (phase === 'gate') { gateT += dt; const z = o.zip(), Gt = o.isle.gateAt; if (!asked && (Math.hypot(z.x - Gt.x, z.z - Gt.z) < F.end.near || gateT > F.end.ask)) ask(); }
      (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
    },
  };
  const dbg = { get phase() { return phase; }, get labDone() { return labDone; }, get t() { return +sceneT.toFixed(2); }, get step() { return STEPS[stepI - 1]?.id ?? null; }, get caught() { return caught; }, get playT() { return +playT.toFixed(1); }, come, gate: () => { phase = 'after'; toGate(); }, shots: F.shots, place: (id: string) => { cut++; placeShot(id); shotV.cut = cut; }, get state() { return { ...state, keep: state.keep.length, gaze: !!state.gaze } } };
  (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
  void P;
  return api;
}
export type FirstRun = ReturnType<typeof buildFirstRun>;
