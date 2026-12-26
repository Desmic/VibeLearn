import * as T from 'three';
import { sfx } from '../sfx';
import { meets } from '../kit/word-kind';
import { glowTexture } from '../kit/letter-creature';
import { preloadActing } from '../people/clip-library';
import { PIECE_PICTURES, PIECE_TRAP } from '../worlds/first-words-pieces';   // (task TS4)
import { BLANK_GLSL } from '../kit/blank';   // (task TS4)
import type { RowThing } from './pieces-place';

// The Warden's trap (task AG1; docs/THE-WHOLE-GAME.md 2.11, docs/briefs/task-AG1.md part 4). At the end of his scene the pale
// shell closes over the court with Zip inside; its wall shuts the way north. Zip cannot speak (the play's loss: a word tried
// aloud falls as letters). What he has is his context: Mira's page, and the pieces he gathered (src/city/pieces-place.ts).
// The opening is the Warden's own: where Mira's page lies against the shell, the shell is thin and breathes. Nobody says
// so. A thing made with the right properties near it (PIECE_TRAP.answers, the play's problem rules) opens it; then the shell
// lifts off the court and the way north is as built. Colour is the script: the shell is colour leaving, never dark spikes.

export function buildTrap(o: {
  root: T.Object3D; camera: T.Camera; ground: () => number; zip: () => T.Vector3;
  solid?: { add: (minX: number, maxX: number, minZ: number, maxZ: number) => unknown; remove: (h: any) => void };
  things: () => RowThing[]; /** (task JN1) what a thing answers with */ asks?: (t: RowThing) => Record<string, number>; bark: (s: string, secs?: number) => void; burst: (at: T.Vector3, n: number, size: number, c: string) => void;
  /** lay Mira's page at (x, z) */
  placePage: (x: number, z: number) => void;
  /** stand him at a point (he is put back inside if the shell closes with him outside it) */
  put: (p: T.Vector3) => void;
  /** (task TS1) may he stand at (x, z); his eyes and head to a point (null: his own) */
  walkable: (x: number, z: number) => boolean; look?: (w: T.Vector3 | null) => void;
}) {
  const P = PIECE_TRAP, [cx, cz] = P.centre, R = P.radius;
  const seamDir = new T.Vector3(Math.cos(P.seam), 0, Math.sin(P.seam));
  // (task TS1) the wall answers: `uP` two pushes (where on the shell, how far it is bowed there now, m), `uPT` seconds since each
  // began; `uW` two rings going out from a bell (from where, how far out by now), `uWA` how strong; `uStir` the thin place moved
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uK: { value: 0 }, uT: { value: 0 }, uOpen: { value: 0 }, uC: { value: new T.Vector3(cx, 0, cz) }, uR: { value: R }, uCam: { value: new T.Vector3() }, /** (task SB3, AS1226-06) somebody's head outside it, kept clear of its arcs (w: how much) */ uFace: { value: new T.Vector4(0, 0, 0, 0) },
      uSeamA: { value: P.seam }, uFrom: { value: 99 } /* (task TS4) (99: everywhere at once) */, uDoor: { value: new T.Vector2(P.door.half, P.door.top) }, uStir: { value: 0 },
      uP: { value: [new T.Vector4(0, -50, 0, 0), new T.Vector4(0, -50, 0, 0)] }, uPT: { value: new T.Vector2(99, 99) },
      uW: { value: [new T.Vector4(0, -50, 0, 0), new T.Vector4(0, -50, 0, 0)] }, uWA: { value: new T.Vector2(0, 0) }, uRun: { value: new T.Vector2(P.run.speed, P.run.every) } },
    vertexShader: `uniform vec4 uP[2]; uniform vec3 uC; varying vec3 vW; varying vec3 vN;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec3 out3 = normalize(w.xyz - vec3(uC.x, w.y - (w.y - uC.y) * .35, uC.z));
        vec3 at = w.xyz; for (int i = 0; i < 2; i++) { float d = distance(at, uP[i].xyz); w.xyz += out3 * uP[i].w * exp(-d * d / .55); }
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uK, uT, uOpen, uR, uSeamA, uStir, uFrom; uniform vec2 uDoor, uPT, uWA, uRun; uniform vec3 uC, uCam; uniform vec4 uFace /* (task SB3) */; uniform vec4 uP[2], uW[2]; varying vec3 vW; varying vec3 vN;
      const float PI = 3.14159265; ${BLANK_GLSL}           // (task TS4) (the shell is drawn as he is: even arcs, white, a thin red line in each)
      float door(vec2 m, float w){ return m.y < uDoor.y ? abs(m.x) - w : length(vec2(m.x, m.y - uDoor.y)) - w; }
      void main(){
        vec3 d = vW - uC; float y = d.y / uR, up = uK * 1.04;
        if (uFrom < 50.) { float t0 = mod(atan(d.z, d.x) - uFrom, 2. * PI), s0 = mod(uSeamA - uFrom, 2. * PI); up = clamp(uK * 2. - (t0 < s0 ? t0 / s0 : (2. * PI - t0) / (2. * PI - s0)), 0., 1.) * 1.04; }   // (task TS4) (for AF1: it rises first at uFrom and goes round both ways; the thin place is reached last)
        if (y > up) discard;                               // it closes from the ground up
        vec3 V = normalize(uCam - vW); float fres = pow(1. - abs(dot(normalize(vN), V)), 3.5);
        float breathe = .5 + .5 * sin(uT * .9), half_ = uDoor.x * (1. + .05 * breathe + .22 * uStir);
        // the wall laid flat, in metres, the thin place in its middle
        float a = mod(atan(d.z, d.x) - uSeamA + PI, 2. * PI) - PI; vec2 m = vec2(a * uR, max(d.y, 0.)); float away = abs(m.x);
        float sd = door(m, half_), inside = 1. - smoothstep(-.12, .02, sd);
        // (task TS1) the arcs are drawn aside from the opening, as a curtain is: inside it one bay is stretched wide, and what
        // would have crossed it lies gathered along its edge: the one place where their order gives (TS4)
        vec2 c = vec2(0., min(m.y, uDoor.y)), r = m - c; float l = length(r) + 1e-3, L = l < half_ ? l * .22 : l < half_ * 3. ? half_ * .22 + (l - half_) * 1.39 : l;
        m = c + r / l * L;
        m.x += exp(-away * away / 5.) * uStir * .05 * sin(uT * 9. + m.y * 5.);   // (task TS4) (nothing else in it moves by itself: only the thin place trembles when it is reached)
        // what the wall feels: pushes and rings of a bell
        float press = 0., ripple = 0.; for (int i = 0; i < 2; i++) { float pd = distance(vW, uP[i].xyz), t = i == 0 ? uPT.x : uPT.y, k = clamp(abs(uP[i].w) * 3., 0., 1.);
          press += k * exp(-pd * pd / .9); float fr = (pd - t * 3.2) / .22; ripple += exp(-fr * fr) * exp(-t * 1.5) * step(pd, 6.); }
        float ring = 0.; for (int i = 0; i < 2; i++) { float fr = (distance(vW, uW[i].xyz) - uW[i].w) / .34; ring += exp(-fr * fr) * 1.2 * (i == 0 ? uWA.x : uWA.y); }
        float felt = clamp(press + ripple * .8 + ring, 0., 1.8);
        float px = max(length(fwidth(vW)) * .6, 1e-4), dm = blankArcs(m, uR), wide = BLANK_BAND * (1. + .8 * min(felt, 1.)), vein = blankBand(dm, wide, px) * (1. - inside), red = blankBand(dm, BLANK_LINE, px) * (1. - inside);   // (task TS4)
        float al = (.05 + fres * .22 + vein * .5) * (1. - inside * .8) + felt * (.05 + vein * .4) * (1. - inside * .5);   // (task TS4)
        // (task TS2) its light goes along the strands to the thin place, from both sides, warmer the nearer it is
        float rp = (fract((away + uT * uRun.x) / uRun.y) - .5) * uRun.y, run = exp(-rp * rp / (rp > 0. ? 2.6 : .3)) * smoothstep(5.4, 2.2, d.y) * step(.999, uK), lit = smoothstep(.985, 1., uK), toward = exp(-away / 5.5) * smoothstep(5., 1.5, d.y) * lit;   // (task TS4) (lit, agreed with AF1: no warm light while it still forms; it comes when all but the thin place is shut)
        al += vein * run * (.3 + .3 * toward) * (1. - inside);
        float edge = smoothstep(up - .05, up, y) * step(uK, .999);   // the closing edge, bright
        float warmth = clamp(run * (.3 + .6 * toward) + toward * .6, 0., 1.), rim = blankBand(abs((up - y) * uR - .014), min(.012, px * 1.6), px) * step(uK, .999);   // (task TS4) (the closing edge carries his red line too, as thin close to the lens as far off: it was a red bar over the old man's head)
        vec3 col = BLANK_WHITE * (1. + edge * .5 + vein * (.12 + felt * .4));   // (task TS4)
        col = mix(col, vec3(1., .80, .48) * (1. + .35 * run), vein * warmth); red *= 1. - smoothstep(.12, .5, warmth); col = mix(col, BLANK_RED, max(red, rim)); al = max(al, max(red, rim) * .85);   // (task TS4) (the red goes out where the warm light has the arc)
        // (task WL1, D1222-25) each strand has a soft violet edge, so the pale net reads on the pale rock and the bright west sky; it is lost on the dark, where the strand's own light does
        float shade = smoothstep(wide * 2.2, wide * .9, dm) * (1. - vein) * (1. - inside); col = mix(col, vec3(.34, .24, .50), shade * .85); al = max(al, shade * .34);
        // the thin place's hem: the gathered strands, lit from the other side
        float hem = exp(-sd * sd / .006), halo = exp(-max(sd, 0.) / .34) * (1. - inside), ink = exp(-pow((sd - .3) / .2, 2.)) * smoothstep(0., .3, m.y + .05), warm = clamp(hem + halo * .75 + inside, 0., 1.) * lit; hem *= lit; halo *= lit; ink *= lit;   // (task TS4)
        col = mix(col, vec3(1., .84, .56) * (1. + hem * (.15 + uStir * .5)), warm);
        al += edge * .5 + hem * (.5 + .12 * breathe + .4 * uStir) + halo * (.12 + .05 * breathe + .25 * uStir);
        // (task TS2) a line of the paint's own dark round it, so its light reads on the pale sky and the water as on the arch's shade
        col = mix(col, vec3(.16, .11, .27), ink * .8); al = max(al, ink * .46);
        // (task TS2) the lens may stand past the shell: the side of it that is then between the lens and him is not drawn
        float past = dot(normalize(vW - uC), uCam - vW); al *= 1. - smoothstep(0., .5, past);
        float near = smoothstep(.8, 3.2, distance(uCam, vW));       // never a pale wall in the lens (task TS4: nor an arc as a post)
        float off = length(cross(V, normalize(uFace.xyz - uCam))), aside = mix(1., .25 * smoothstep(.04, .075, off) + .75 * smoothstep(.08, .15, off), uFace.w);   // (task SB3, AS1226-06) no arc on his face as it closes; round his hood they are thin, not cut (cut, they read as broken)
        gl_FragColor = vec4(col, min(al, 1.) * near * aside * (1. - uOpen)); }`,
  });
  const shell = new T.Mesh(new T.SphereGeometry(R, 128, 40, 0, Math.PI * 2, 0, Math.PI / 2), mat); shell.renderOrder = 8; shell.visible = false; shell.name = 'warden-trap'; shell.frustumCulled = false;
  o.root.add(shell);
  // the thin place breathes: a soft warm light through it, and a few motes drifting out where the page lies
  const glowMat = () => new T.SpriteMaterial({ map: glowTexture(), color: '#ffd9a0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 });
  const seamGlow = new T.Sprite(glowMat()); seamGlow.renderOrder = 9; seamGlow.visible = false; o.root.add(seamGlow);
  const motes = Array.from({ length: 10 }, (_, i) => { const m = new T.Sprite(glowMat()); m.scale.setScalar(.09); m.visible = false; m.userData.ph = i / 10; o.root.add(m); return m; });
  // (task TS2) the light that comes in by the opening lies on the paving in its shape, reaching in over the court: with the lens low
  // over his shoulder, or the opening behind people, the ground still says where it is
  const poolMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uOn: { value: 0 }, uT: mat.uniforms.uT, uStir: mat.uniforms.uStir, uS: { value: new T.Vector3(P.door.half, P.pool.length, P.pool.spread) } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uOn, uT, uStir; uniform vec3 uS; varying vec2 vP;
      void main(){ float u = vP.y / uS.y, w = uS.x * .92 + uS.z * u, r = w, y1 = uS.y - r;   // (a doorway's shape laid down: straight sides, a round top)
        float sd = vP.y < y1 ? abs(vP.x) - w : length(vec2(vP.x, vP.y - y1)) - r, soft = .06 + .5 * u;
        float k = 1. - smoothstep(-soft, soft * .6, sd), rim = exp(-pow((sd + soft * .5) / (.05 + .12 * u), 2.));
        float air = .82 + .18 * sin(vP.y * 2.1 - uT * .9 + sin(vP.x * 2.3 + uT * .4)), far = pow(1. - clamp(u, 0., 1.), .8);
        gl_FragColor = vec4(vec3(1., .70, .34) * (k * .32 + rim * .2) * air * far * (1. + .9 * uStir) * smoothstep(0., .25, vP.y), uOn); }` });
  const pool = (() => { const geo = new T.PlaneGeometry(2 * (P.door.half + P.pool.spread) + 1.4, P.pool.length + .6); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, (P.pool.length + .6) / 2);
    const m = new T.Mesh(geo, poolMat); m.name = 'warden-trap-light'; m.renderOrder = 7; m.visible = false; m.rotation.y = Math.atan2(-seamDir.x, -seamDir.z); o.root.add(m); return m; })();
  let led: (() => number) | null = null;   // (task TS4) (who raises it, in the scene)
  let state: 'off' | 'closing' | 'closed' | 'opening' | 'open' = 'off', k = 0, t = 0, check = 0, refused = -99, how = '';
  const solids: unknown[] = [];
  // (task AG2) the lens stays inside with him: while the shell stands, the follow camera's collision (main.ts asks the camera
  // grid, window.__vlCameraGrid) also meets the shell from inside, as it meets any wall; put back when it lifts
  let lens: { g: { hit: (o: T.Vector3, d: T.Vector3, far: number, all?: boolean) => number }; hit: (o: T.Vector3, d: T.Vector3, far: number, all?: boolean) => number } | null = null;
  // (task TS2) ...but while the view is toward the thin place it may stand up to P.room past the shell: with the shell close behind him it
  // was pressed in to his head, looking down, and the thin place left the top of the picture. `facing`: 0..1, how much a flat
  // direction from `p` is toward it; `view` the same of the picture itself
  let view = 0; const vd = new T.Vector3();
  const facing = (px: number, pz: number, dx: number, dz: number) => { const sx = cx + seamDir.x * R - px, sz = cz + seamDir.z * R - pz, l = Math.hypot(sx, sz) * Math.hypot(dx, dz); return l < .01 ? 0 : T.MathUtils.smoothstep((sx * dx + sz * dz) / l, .3, .8); };
  const exitT = (p: T.Vector3, d: T.Vector3) => { const ox = p.x - cx, oy = p.y - o.ground(), oz = p.z - cz;
    if (Math.hypot(ox, oz) > R + .9) return null;   // (the lens itself, already past it: what it looks for there is only the court's own walls)
    const room = P.room /* (task ST2) whichever way he looks */, b = ox * d.x + oy * d.y + oz * d.z, RR = Math.max(R + room, Math.hypot(ox, oy, oz) + .3), c = ox * ox + oy * oy + oz * oz - RR * RR; /* (TS1: he may lean past it at the thin place) */ if (oy < -1) return null; return Math.max(.3, -b + Math.sqrt(b * b - c) - .35); };
  function holdLens(on: boolean) {
    const g = (window as unknown as { __vlCameraGrid?: NonNullable<typeof lens>['g'] }).__vlCameraGrid;
    if (on && g && !lens) { const hit = g.hit; lens = { g, hit }; g.hit = (p, d, far, all) => { const h0 = hit.call(g, p, d, far, all), t = exitT(p, d); return t !== null && t < far && !(h0 <= t) ? t : h0; }; }
    if (!on && lens) { lens.g.hit = lens.hit; lens = null; }
  }
  // ── (task TS1) a push, and a bell's ring ──
  const W = P.wall, U = mat.uniforms, uP = U.uP.value as T.Vector4[], uPT = U.uPT.value as T.Vector2, uW = U.uW.value as T.Vector4[], uWA = U.uWA.value as T.Vector2;
  const zipV3 = () => (window as unknown as { __vlZipV3?: { act?: (n: string | null, o?: object) => void; express?: (n: string | null, s?: number) => void; react?: (n: string) => void } | null }).__vlZipV3;
  const P0 = { at: new T.Vector3(), seam: false, held: 0, on: false, touch: -9, bow: 0, v: 0, back: 0, from: new T.Vector3(), to: new T.Vector3(), sound: -9, n: 0 };
  const atSeam = new WeakMap<RowThing, number>();   // (task TS2) when each thing was last at the thin place
  let stir = 0, lookT = 0, waveI = 0, heardAt = -9, hummed = -99; const waves = [{ d: 0, on: false }, { d: 0, on: false }], doorMid = () => new T.Vector3(cx + seamDir.x * R, o.ground() + 1.3, cz + seamDir.z * R);
  function letGo() { if (!P0.on) return; P0.on = false; P0.held = 0; zipV3()?.act?.(null, { blend: .3 }); zipV3()?.express?.(null, .6); }
  function tickPush(dt: number) {
    const z = o.zip(), was = P0.on, touching = t - P0.touch < .14 && P0.back <= 0 && state === 'closed', K = P0.seam ? P.give : P.push;
    if (touching) {
      if (!was) { P0.on = true; P0.held = 0; P0.n++; uPT.x = 0; zipV3()?.express?.('effort', .2);
        if (t - P0.sound > 1) { P0.sound = t; if (P0.seam) { sfx.seamPress(); /* (task AV5) */ } else { sfx.wallPress(); /* (task AV5) */ } } }
      zipV3()?.act?.('Push', { loop: true, speed: .8, blend: .18 });
      P0.held += dt; if (P0.seam) stir = Math.max(stir, .35 + .3 * Math.min(1, P0.held));
      if (P0.held > K.hold) {   // it wins: he is set back a step
        const dx = cx - z.x, dz = cz - z.z, l = Math.hypot(dx, dz) || 1; let d = K.back; while (d > .05 && !o.walkable(z.x + dx / l * d, z.z + dz / l * d)) d -= .1;
        P0.from.copy(z); P0.to.set(z.x + dx / l * d, z.y, z.z + dz / l * d); P0.back = .42; letGo(); if (P0.seam) sfx.seamBack(); /* (task AV5) */ else { sfx.wallBack(); /* (task AV5) */ zipV3()?.react?.('flinch'); } }
    } else if (was) letGo();
    if (P0.back > 0) { const u0 = P0.back; P0.back = Math.max(0, P0.back - dt); const u = 1 - P0.back / .42, e = 1 - (1 - u) * (1 - u); if (u0 > 0) { z.x = P0.from.x + (P0.to.x - P0.from.x) * e; z.z = P0.from.z + (P0.to.z - P0.from.z) * e; } }
    // the wall itself: a stiff skin on a spring (it swings a little past flat when let go)
    const want = P0.on ? K.bow * (1 - Math.exp(-P0.held * 3.2)) + Math.sin(t * 24) * .012 * Math.min(1, P0.held) : 0, k = P0.seam ? 60 : 150, c = P0.seam ? 6 : 8;
    for (let i = 0, n = Math.max(1, Math.ceil(dt / .008)); i < n; i++) { P0.v += ((want - P0.bow) * k - P0.v * c) * dt / n; P0.bow += P0.v * dt / n; }
    uP[0].set(P0.at.x, P0.at.y, P0.at.z, P0.bow); uP[1].w *= Math.exp(-dt * 5); uPT.x += dt; uPT.y += dt;
  }
  function tickWaves(dt: number) {
    const D = doorMid();
    waves.forEach((w, i) => { if (!w.on) return; const was = uW[i].w; uW[i].w += P.ring.speed * dt; const a = Math.min(1, uW[i].w / 2.4) * Math.exp(-Math.max(0, uW[i].w - R) * .22);
      if (i) uWA.y = a; else uWA.x = a;
      // the ring comes to the thin place: it moves, and he turns his head to it
      if (was < w.d && uW[i].w >= w.d && state === 'closed') { stir = 1; if (t - hummed > 8) { hummed = t; sfx.seamAnswer(); /* (task AV5) */ o.look?.(D); lookT = 2.6; } }   /* (the bells he walks under ring often: it is seen each time, heard now and then) */
      if (uW[i].w > R * 2.4) { w.on = false; if (i) uWA.y = 0; else uWA.x = 0; } });
    stir = Math.max(0, stir - dt / P.ring.stir); U.uStir.value = stir * stir * (3 - 2 * stir);
    if (lookT > 0 && (lookT -= dt) <= 0) o.look?.(null);
  }
  // ── (task TS3) a right word he does not have yet, tried in here: its letters fall, and the sound of them goes out to the shell as a
  // bell's ring does. The thin place answers, and what came in by it (Mira's page, lying there) is carried on its breath to him;
  // once read, it is drawn back to where the air comes from ──
  let page: T.Object3D | null = null; const carry = { on: 0, t: 0, from: new T.Vector3(), secs: 1 }, home = () => { const s = seamAt(); return s.set(s.x - seamDir.x * .35, o.ground(), s.z - seamDir.z * .35); };   // (task TS3)
  function carryPage(way: 1 | -1) { page ??= o.root.getObjectByName('mira-page-ground') ?? null; if (!page) return; carry.on = way; carry.t = 0; carry.from.copy(page.position); carry.secs = Math.max(.9, Math.min(1.7, .7 + carry.from.distanceTo(way > 0 ? o.zip() : home()) * .16)); sfx.whoosh(); }   // (task TS3)
  function tickPage(dt: number) {   // (task TS3)
    if (!carry.on || !page) return; carry.t += dt; const u = Math.min(1, carry.t / carry.secs), e = u * u * (3 - 2 * u), z = o.zip(), to = home(), sheet = page.children[0];   // (task TS3)
    if (carry.on > 0) { const dx = carry.from.x - z.x, dz = carry.from.z - z.z, l = Math.hypot(dx, dz) || 1; to.set(z.x + dx / l * .6, o.ground(), z.z + dz / l * .6); }   // (task TS3) (down at his feet, on the side it came from)
    page.position.lerpVectors(carry.from, to, e).setY(o.ground() + Math.sin(u * Math.PI) * (carry.on > 0 ? 1.25 : .35));   // (task TS3)
    if (sheet) { const loose = Math.sin(u * Math.PI); sheet.rotation.x = -Math.PI / 2 + .12 + loose * (.7 + .35 * Math.sin(carry.t * 9)); sheet.rotation.z = .4 + loose * .5 * Math.sin(carry.t * 4.2); sheet.scale.setScalar(1 + (carry.on > 0 ? .7 : 0) * loose); }   // (task TS3)
    if (u >= 1) { const came = carry.on > 0; carry.on = 0; if (came && state === 'closed') wait_ = 2.4; }   // (task TS3)
  }   // (task TS3)
  let wait_ = -1, bringAt = -1;   // (task TS3) s until the page is drawn back; until it is carried to him
  // (task TS4, AV5 B13) the bell that opened it stood over her page and between him and the way on: the breath of the opening bears it aside   // (task TS4)
  type Borne = { holder: T.Object3D; body: { home: T.Vector3 }; place: T.Vector3 | null; slide: object | null; grow: object | null };   // (task TS4)
  const goes = (th: RowThing) => ['runs', 'running', 'flies', 'floats'].some(p => (th.props[p] ?? 0) > .3), bear = (m: Borne, x: number, z: number, secs: number) => { const at = m.holder.position, place = new T.Vector3(x, at.y, z), k = m.holder.scale.x; m.place = place; m.slide = { from: at.clone(), to: place }; m.grow = { t: 0, dur: secs, from: k, to: k }; m.body.home.copy(place); };   // (task TS4)
  const seen = new WeakMap<RowThing, 'by' | 'off' | 'drawn'>();   // (task TS4) each thing: made while he stood by the thin place, or not; already drawn in
  const before = new WeakSet<RowThing>(); let opener: RowThing | null = null;   // (task TS4) what stood before the shell closed (the loss is still draining it: a lantern of the morning's opened the shell half a second after he was free); the thing that opened it
  const pic = new T.Vector3(), inPicture = (p: { x: number; z: number }) => { pic.set(p.x, o.ground() + 1, p.z).project(o.camera); return pic.z < 1 && Math.abs(pic.x) < .8; };   // (task TS4)
  // (task TS4, TS4-R13) ...and with nothing between it and the lens (at desktop size the bell formed behind a post of flowers): rays from the lens to its middle and its foot, against what
  // is drawn solid. Looked up when it is asked for, a few times in a shell; `folk` are those a sliding thing must not pass through
  let screens: T.Object3D[] = [], folk: T.Object3D[] = [], lookedAt = -99; const rc = new T.Raycaster(), eyeAt = new T.Vector3();   // (task TS4)
  function lookRound() {   // (task TS4)
    if (t - lookedAt < 1 && lookedAt >= 0) return; lookedAt = t; screens = []; folk = []; let top: T.Object3D = o.root; while (top.parent) top = top.parent; const mine = new Set(o.things().flatMap(th => th.members.map(m => m.holder)));   // (task TS4)
    const walk = (x: T.Object3D) => { if (!x.visible || mine.has(x) || x === shell) return; if (x.userData.person) { folk.push(x); return; } const m = x as T.Mesh, mt = m.material as T.Material | undefined;   // (task TS4)
      if (m.isMesh && !(m as T.SkinnedMesh).isSkinnedMesh && mt && !Array.isArray(mt) && !mt.transparent && mt.depthTest) screens.push(m); for (const c of x.children) walk(c); };   // (task TS4)
    walk(top);   // (task TS4)
  }   // (task TS4)
  const clearLine = (x: number, z: number, r: number) => { lookRound(); o.camera.getWorldPosition(eyeAt); rc.layers.enableAll(); rc.near = .3;   // (task TS4)
    return [1.3, .5].every(h => { pic.set(x, o.ground() + h, z).sub(eyeAt); rc.far = pic.length() - r - .15; if (rc.far < .4) return true; rc.set(eyeAt, pic.normalize()); return !rc.intersectObjects(screens, false).length; }); };   // (task TS4)
  /** how badly a thing of radius `r` sliding from a to b would pass through someone: 10 for Zip, 1 for each other person; one it only leaves behind does not count */   // (task TS4)
  const through = (ax: number, az: number, bx: number, bz: number, r: number) => { lookRound(); const z = o.zip(), vx = bx - ax, vz = bz - az, ll = vx * vx + vz * vz || 1;   // (task TS4)
    const hit = (px: number, pz: number) => { const u = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / ll)), d = Math.hypot(ax + vx * u - px, az + vz * u - pz); return d < Math.min(.35 + r, Math.hypot(ax - px, az - pz) - .05); };   // (task TS4)
    return (hit(z.x, z.z) ? 10 : 0) + folk.reduce((n, f) => { f.getWorldPosition(eyeAt); return n + (Math.hypot(eyeAt.x - z.x, eyeAt.z - z.z) > .1 && hit(eyeAt.x, eyeAt.z) ? 1 : 0); }, 0); };   // (task TS4)
  function drawIn(th: RowThing, s: T.Vector3) {   // (task TS4)
    const D = P.draw, z = o.zip(), was = seen.get(th); if (!was) { seen.set(th, Math.hypot(z.x - s.x, z.z - s.z) < D.by ? 'by' : 'off'); return; } if (was !== 'by') return; seen.set(th, 'drawn');   // (task TS4) (asked at its second look, half a second on: it has begun to stand)
    const ans = P.answers.find(a => meets(o.asks?.(th) ?? th.props, a.when, th.facts)); if (!ans) return; stir = 1;   // (task TS4)
    const m = th.members[0] as unknown as Borne, r = th.members[0].body.radius, at = m.holder.position;   // (task TS4)
    // where it is seen, nobody in its way, and nearest the opening (the data's order): one of the places round the thin place   // (task TS4)
    const spots = goes(th) || th.members.length !== 1 ? [] : D.at.map(([along, into], i) => { const x = s.x - seamDir.x * into - seamDir.z * along, w = s.z - seamDir.z * into + seamDir.x * along; return { x, z: w, i }; })   // (task TS4)
      .filter(p => o.walkable(p.x, p.z) && Math.hypot(p.x - z.x, p.z - z.z) > .45 + r).map(p => ({ ...p, bad: through(at.x, at.z, p.x, p.z, r) * 4 + (inPicture(p) ? clearLine(p.x, p.z, r) ? 0 : 2 : 3) + p.i * .01 })).filter(p => p.bad < 40).sort((a, b) => a.bad - b.bad);   // (task TS4)
    if (!spots[0]) { opener = th; setTimeout(() => o.bark(ans.line, 3), 600); api.open(ans.how); return; }   // (task TS4) (it goes by itself, or there is no way round him: it is answered where it stands)
    bear(m, spots[0].x, spots[0].z, D.secs); sfx.whoosh(); o.look?.(doorMid()); lookT = D.secs + .6;   // (task TS4) (and he looks round to where it goes)
  }   // (task TS4)
  // (task TS4, TS4-R1) the one that opened it is borne aside first, then any other single thing still standing between him and the way on: an older thing the shell had
  // refused was carried off in its place. Each has a spot of its own, and waits while he stands in its path   // (task TS4)
  let asideAt = -1, asideN = 0, toBear: RowThing[] | null = null; const put: [number, number][] = []; function bearAside() {   // (task TS4)
    const s = seamAt(), G = P.give2, z = o.zip(), room = (x: number, w: number) => [0, 1, 2, 3, 4, 5].every(i => o.walkable(x + Math.cos(i * Math.PI / 3) * .7, w + Math.sin(i * Math.PI / 3) * .7));   // (task TS4)
    const single = (th: RowThing) => !th.gone && !before.has(th) && th.members.length === 1 && !goes(th), off = (th: RowThing) => { const h = th.members[0].holder.position; return Math.hypot(h.x - s.x, h.z - s.z) - th.members[0].body.radius; };   // (task TS4)
    toBear ??= o.things().filter(th => single(th) && off(th) < (th === opener ? P.reach + .5 : 1.7)).sort((a, b) => Number(b === opener) - Number(a === opener) || off(a) - off(b));   // (task TS4)
    const others = o.things().filter(th => !th.gone && !toBear!.includes(th)); toBear = toBear.filter(th => { if (th.gone) return false;   // (task TS4)
      const m = th.members[0] as unknown as Borne, r = th.members[0].body.radius, at = m.holder.position, far = (p: [number, number]) => Math.hypot(p[0] - at.x, p[1] - at.z);   // (task TS4)
      const to = G.to.filter(p => room(p[0], p[1]) && Math.hypot(p[0] - z.x, p[1] - z.z) > .45 + r && put.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) && others.every(q => q.members.every(w => Math.hypot(w.holder.position.x - p[0], w.holder.position.z - p[1]) > w.body.radius + r)))   // (task TS4)
        .map(p => ({ p, bad: through(at.x, at.z, p[0], p[1], r) })).sort((a, b) => a.bad - b.bad || far(a.p) - far(b.p))[0]; if (!to) return false; if (to.bad >= 10) return true;   // (task TS4)
      put.push(to.p); bear(m, to.p[0], to.p[1], G.secs); return false; });   // (task TS4)
    if (toBear.length && asideN++ < 30) asideAt = .4;   // (task TS4)
  }   // (task TS4)
  const seamAt = () => new T.Vector3(cx + seamDir.x * (R - .55), o.ground(), cz + seamDir.z * (R - .55));
  // (task TS4, BP1-D5) how long he has been left standing in here, for whoever acts him (his restlessness is his body's: nothing here is lit, marked or said for it):
  // seconds since the player's last touch, key or turn of the view, 0 while a key or a finger is down, while a line is being typed, and whenever he is not shut in
  let waited = 0; const down = new Set<string>(), stirred = () => { waited = 0; }, offs: (() => void)[] = [];   // (task TS4)
  const hear = (n: string, f: (e: Event) => void) => { window.addEventListener(n, f, { capture: true, passive: true }); offs.push(() => window.removeEventListener(n, f, true)); };   // (task TS4)
  hear('keydown', e => { down.add((e as KeyboardEvent).code); stirred(); }); hear('keyup', e => { down.delete((e as KeyboardEvent).code); stirred(); }); hear('wheel', stirred); hear('blur', () => down.clear());   // (task TS4)
  hear('pointerdown', e => { down.add('p' + (e as PointerEvent).pointerId); stirred(); }); for (const n of ['pointerup', 'pointercancel']) hear(n, e => { down.delete('p' + (e as PointerEvent).pointerId); stirred(); });   // (task TS4)
  hear('pointermove', () => { if (down.size || document.pointerLockElement) stirred(); });   // (task TS4)
  const bells = PIECE_PICTURES.find(p => p.id === 'pic-bell')!.at, typing = () => !!document.activeElement?.matches?.('input,textarea'), padded = () => [...navigator.getGamepads?.() ?? []].some(g => g && (g.axes.some(a => Math.abs(a) > .2) || g.buttons.some(b => b.pressed)));   // (task TS4) (TS4-R21: a stick sends no event)
  const fact = { get waited() { return waited; }, get shut() { return state === 'closed'; }, /** on the drawn shell, chest high, where it is thin */ get thin() { return doorMid(); }, /** where he can stand to lay a hand on it */ get stand() { return seamAt(); }, /** the bells over the gate */ get bell() { return new T.Vector3(bells[0], o.ground() + bells[1], bells[2]); }, centre: new T.Vector3(cx, 0, cz), radius: R, walkable: o.walkable };   // (task TS4)
  (window as unknown as { __vlShell?: typeof fact }).__vlShell = fact;   // (task TS4)
  function stand() {   // (task TS4) (what closing and coming back to it have in common)
      // its wall: a ring of boxes along the shell's foot (TS1: just outside what is drawn, so he stops with his hands on it, not a
      // metre short of it; deeper at the thin place, which gives)
      if (o.solid) for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, off = Math.abs(Math.atan2(Math.sin(a - P.seam), Math.cos(a - P.seam))) * R, r = R + W + (off < P.door.half ? P.give.deeper : 0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; solids.push(o.solid.add(x - .28, x + .28, z - .28, z + .28)); }
      // Mira's page against the shell, where it is thin
      { const z = o.zip(), dx = z.x - cx, dz = z.z - cz, d = Math.hypot(dx, dz); if (d > R - 1.2) o.put(new T.Vector3(cx + dx / (d || 1) * (R - 2), o.ground(), cz + dz / (d || 1) * (R - 2))); }
      const s = seamAt(); o.placePage(s.x - seamDir.x * .35, s.z - seamDir.z * .35);
  }
  const api = {
    get state() { return state; }, get how() { return how; }, /** (task ST2) the thing that opened it, if one did */ get opener() { return opener; }, get seam() { return seamAt(); },
    /** close it over the court (the Warden's scene ends) */
    // (task TS4) AF1's one handle on it: `lead` says how far up it is (0 to 1, never back; closed at 1), `from` the angle round the centre it rises from. Without them it closes by itself, as in play
    close(lead?: () => number, from?: number) {
      if (state !== 'off') return; led = lead ?? null; mat.uniforms.uFrom.value = from ?? 99;   // (task TS4)
      for (const th of o.things()) before.add(th); /* (task TS4) */ state = 'closing'; k = 0; preloadActing(); holdLens(true); shell.visible = true; shell.position.set(cx, o.ground() - .05, cz); sfx.swell?.();
      stand();   // (task TS4)
      setTimeout(() => o.bark(P.lines.closed, 3), 2600);
    },
    /** (task TS4, for SV1's return) as it was left, at once: `closed` stands with its wall and her page at the thin place, `open` is gone; no sound, no line */
    restore(s: 'closed' | 'open') {
      for (const h of solids) o.solid?.remove(h); solids.length = 0; led = null; k = 1; mat.uniforms.uFrom.value = 99; mat.uniforms.uK.value = 1; mat.uniforms.uOpen.value = s === 'open' ? 1 : 0; shell.scale.setScalar(1); shell.position.set(cx, o.ground() - .05, cz); shell.visible = s === 'closed';
      if (s === 'open') { state = 'open'; holdLens(false); pool.visible = false; seamGlow.visible = false; for (const m of motes) m.visible = false; return; }
      for (const th of o.things()) before.add(th); state = 'closed'; preloadActing(); holdLens(true); stand();
    },   // (task TS4)
    /** it gives way (a thing at the seam met an answer) */
    open(why: string) {
      if (state !== 'closed' && state !== 'closing') return; state = 'opening'; how = why; k = 0;
      for (const h of solids) o.solid?.remove(h); solids.length = 0; holdLens(false); letGo(); if (lookT > 0) { lookT = 0; o.look?.(null); }
      const s = seamAt().setY(o.ground() + 1.4); o.burst(s, 40, 2.4, '#fff1c8'); sfx.cadence(); setTimeout(() => sfx.chime(), 300);
      setTimeout(() => o.bark(P.lines.open, 3.2), 3200);
      asideAt = P.give2.from; if ((window as unknown as { __vlPlay?: { page?: { state: string } } }).__vlPlay?.page?.state === 'ground') { wait_ = -1; bringAt = P.give2.page; }   // (task TS4, B13)
      api.onOpen?.(why);
    },
    /** (task TS1) he walks against something at `pos` toward (dx, dz) (a unit), moving `k` of what he asks: true when it is the
     *  shell's wall he is at (it answers him; nothing else need) */
    push(pos: T.Vector3, dx: number, dz: number, k: number) {
      if (state !== 'closed') return false;
      const rx = pos.x - cx, rz = pos.z - cz, r = Math.hypot(rx, rz) || 1; if (r < R - 1.1) return false;
      const out = (rx * dx + rz * dz) / r; if (out < .4) return false; if (P0.back > 0) return true; if (k > .7) return P0.on;
      // where his hands meet it: along his push, at the height of his chest
      const b = rx * dx + rz * dz, s = -b + Math.sqrt(Math.max(0, b * b - (r * r - R * R))), hx = pos.x + dx * s, hz = pos.z + dz * s, hy = o.ground() + .95, a = Math.atan2(hz - cz, hx - cx), off = Math.abs(Math.atan2(Math.sin(a - P.seam), Math.cos(a - P.seam))) * R;
      if (P0.on && Math.hypot(P0.at.x - hx, P0.at.z - hz) > 1.2) letGo();
      if (!P0.on) { uP[1].copy(uP[0]); uPT.y = uPT.x; P0.bow = 0; P0.v = 0; P0.at.set(hx, hy, hz); P0.seam = off < P.door.half + .15; }
      else P0.at.lerp(new T.Vector3(hx, hy, hz), .12);
      P0.touch = t; return true;
    },
    get pushes() { return { n: P0.n, on: P0.on, seam: P0.seam, bow: +P0.bow.toFixed(2), at: P0.at.toArray().map(v => +v.toFixed(2)), stir: +stir.toFixed(2) }; },
    /** he is shut in (closing or closed) */
    get shut() { return state === 'closing' || state === 'closed'; },
    /** (task TS1) a bell sounded at `at`: its ring goes out and the shell shows it where it passes */
    hear(at: T.Vector3) { if (state !== 'closed' || t - heardAt < 1.6) return; heardAt = t; const i = waveI++ % 2; uW[i].set(at.x, at.y, at.z, 0); waves[i].on = true; waves[i].d = at.distanceTo(doorMid()); },
    /** (task TS3) the letters of a right word have come down at `at`; `bring`: Mira's page is still unread, and comes to him */
    tried(at: T.Vector3, bring: boolean) { if (state !== 'closed') return; heardAt = t; hummed = -99; const i = waveI++ % 2; uW[i].set(at.x, at.y, at.z, 0); waves[i].on = true; waves[i].d = at.distanceTo(doorMid()); if (bring) bringAt = waves[i].d / P.ring.speed + .35; },   // (task TS3)
    /** (task TS4) Mira's page, still unread, is carried to him on the thin place's breath */
    bring() { if (state !== 'closed' || carry.on || bringAt >= 0) return; stir = 1; bringAt = .35; },   // (task TS4)
    /** (task AF1) a thing here met none of what opens it, and is not too heavy either */ onNo: null as null | ((th: RowThing, seam: T.Vector3, out: T.Vector3) => void),
    onOpen: null as null | ((how: string) => void), /** (task TS2) how often a thing brought here was turned away, for the probes */ thuds: 0,
    tick(dt: number) {
      tickPage(dt);   // (task TS3)
      if (asideAt >= 0 && (asideAt -= dt) < 0) bearAside(); if (state === 'opening' && bringAt >= 0 && (bringAt -= dt) < 0) carryPage(1);   // (task TS4) (the wait below is not reached once it opens)
      if (state === 'off' || state === 'open') { waited = 0; return; }   // (task TS4)
      if (state !== 'opening' /* (task TS4) */ && bringAt >= 0 && (bringAt -= dt) < 0) carryPage(1);   // (task TS3)
      if (wait_ >= 0 && (wait_ -= dt) < 0 && (window as unknown as { __vlPlay?: { page?: { state: string } } }).__vlPlay?.page?.state !== 'read') carryPage(-1);   // (task AF1: read, it is his)   // (task TS3)
      waited = state === 'closed' && !down.size && !typing() && !padded() ? waited + dt : 0;   // (task TS4)
      t += dt; mat.uniforms.uT.value = t; o.camera.getWorldPosition(mat.uniforms.uCam.value);
      { const c = mat.uniforms.uCam.value as T.Vector3; o.camera.getWorldDirection(vd); view = facing(c.x, c.z, vd.x, vd.z); }
      pool.visible = true; pool.position.set(cx + seamDir.x * (R + .1), o.ground() + .03, cz + seamDir.z * (R + .1)); poolMat.uniforms.uOn.value = state === 'closed' ? 1 : state === 'closing' ? T.MathUtils.smoothstep(mat.uniforms.uK.value, .985, 1) : Math.max(0, 1 - k * 1.6);   // (task TS4)
      if (state === 'closing') { k = led ? Math.max(k, Math.min(1, led())) : Math.min(1, k + dt / P.close); mat.uniforms.uK.value = led ? k : 1 - Math.pow(1 - k, 2.4); /* (task TS4) */ if (k >= 1) state = 'closed'; }
      if (state === 'opening') { k = Math.min(1, k + dt / 3.4); const e = k * k; mat.uniforms.uOpen.value = e; shell.position.y = o.ground() - .05 + e * 9; shell.scale.setScalar(1 + e * .25); seamGlow.visible = false; for (const m of motes) m.visible = false; if (k >= 1) { state = 'open'; shell.visible = false; pool.visible = false; } return; }
      if (state === 'closed' && !lens) holdLens(true);
      tickPush(dt); tickWaves(dt);
      { const s0 = seamAt(), br = .5 + .5 * Math.sin(t * 1.6), on = state === 'closed' ? 1 : state === 'closing' ? T.MathUtils.smoothstep(mat.uniforms.uK.value, .985, 1) : 0;   // (task TS4)
        seamGlow.visible = on > 0; seamGlow.position.set(s0.x + seamDir.x * 1.1, o.ground() + 1.3, s0.z + seamDir.z * 1.1); seamGlow.scale.set(1.6 + br * .4, 3.2 + br * .6, 1); (seamGlow.material as T.SpriteMaterial).opacity = on * (.07 + .05 * br + .2 * stir); /* (TS1: from beyond it, and faint: at .22-.42 it washed out the page and the opening) */
        for (const m of motes) { const u = (t * .12 + m.userData.ph) % 1; m.visible = on > 0; { const go = -.9 + u * 2.6, sw = Math.sin(u * 7 + m.userData.ph * 20) * .4; m.position.set(s0.x + seamDir.x * go - seamDir.z * sw, o.ground() + .35 + u * 1.5, s0.z + seamDir.z * go + seamDir.x * sw); } /* (TS1: they drift out through it) */ (m.material as T.SpriteMaterial).opacity = on * Math.sin(u * Math.PI) * .8; } }
      // the seam: what stands near it is asked (every half second)
      if ((check += dt) < .5) return; check = 0;
      const s = seamAt();
      for (const th of o.things()) {
        if (th.gone || before.has(th) /* (task TS4) */) continue;
        const near = th.members.some(m => Math.hypot(m.holder.position.x - s.x, m.holder.position.z - s.z) < P.reach + m.body.radius);
        const w = seen.get(th), unseen = near && w !== 'off' && w !== 'drawn' && th.members.length === 1 && !goes(th) && P.answers.some(a => meets(o.asks?.(th) ?? th.props, a.when, th.facts)) && !(inPicture(th.members[0].holder.position) && clearLine(th.members[0].holder.position.x, th.members[0].holder.position.z, th.members[0].body.radius));   // (task TS4) (it would answer him from outside the picture, or from behind a post)
        if (!near || unseen) { drawIn(th, s); if (state !== 'closed') return; continue; }   // (task TS4)
        const ans = P.answers.find(a => meets(o.asks?.(th) ?? th.props, a.when, th.facts));
        if (ans) { opener = th; /* (task TS4) */ setTimeout(() => o.bark(ans.line, 3), 600); api.open(ans.how); return; }
        const no = P.refuse.find(a => meets(o.asks?.(th) ?? th.props, a.when, th.facts));
        // (task TS2, CR2-05) a thud each time a thing is brought here (not over and over while it lies here); his line about it once in P.again
        const came = t - (atSeam.get(th) ?? -99) > 1.2; atSeam.set(th, t);
        if (no && came) { if (t - refused > P.again) { refused = t; o.bark(no.line, 2.8); } api.thuds++; sfx.thud(); }
        else if (!no && came) api.onNo?.(th, s, seamDir);   // (task AF1)
      }
    },
    dispose() { for (const f of offs) f(); /* (task TS4) */ holdLens(false); shell.removeFromParent(); pool.removeFromParent(); for (const h of solids) o.solid?.remove(h); },
  };
  return api;
}
export type Trap = ReturnType<typeof buildTrap>;
