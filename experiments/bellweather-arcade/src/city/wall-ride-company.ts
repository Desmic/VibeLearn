import * as T from 'three';
import { steeredSeat, type SteeredSeat } from '../kit/steered-seat';
import { RIDE_FEELS, RIDE_LENS, type RIDE_COMPANY } from '../worlds/first-words-wall-ride';
import { buildWake, type WallSurface } from './wall-ride';

// Company on the wall of water (task LW1): other riders with wakes of their own, herons low over the water, and the ring of
// lanterns that stands over the still place. The riders ride by the same rules as he does (kit/steered-seat.ts).

type Tint = [T.BufferGeometry, string];
/** parts as one geometry, each in its colour */
function merged(parts: Tint[]) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], c = new T.Color();
  for (const [g0, tint] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; c.set(tint); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } g.dispose(); if (g !== g0) g0.dispose(); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return out;
}
const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
/** a limb from a to b */
function limb(a: T.Vector3, b: T.Vector3, r0: number, r1: number) { const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), 9, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; }
const ball = (p: T.Vector3, r: number, sx = 1, sy = 1, sz = 1) => { const g = new T.SphereGeometry(r, 14, 10); g.scale(sx, sy, sz); g.translate(p.x, p.y, p.z); return g; };

/** a person crouched across a long pointed board, facing -z (the way they go), one arm ahead */
function surfer(d: (typeof RIDE_COMPANY.riders)[number]) {
  const board = new T.SphereGeometry(1, 20, 8); board.scale(.3, .07, 1.35); { const p = board.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) + Math.max(0, -z - .4) ** 2 * .34); p.setX(i, p.getX(i) * (z < 0 ? 1 - .22 * z * z : 1)); } board.computeVertexNormals(); }
  const stripe = new T.BoxGeometry(.06, .03, 2.1); stripe.translate(0, .07, .1);
  const hip = v3(.06, .66, .1), chest = v3(-.04, 1.06, -.14), neck = v3(-.05, 1.22, -.2), head = v3(-.06, 1.42, -.24), fl = v3(0, .1, -.46), fr = v3(0, .1, .5), kl = v3(-.2, .52, -.38), kr = v3(-.2, .5, .34);
  const parts: Tint[] = [[board, d.board], [stripe, '#fff6e6'], [limb(fl, kl, .055, .075), d.skin], [limb(fr, kr, .055, .075), d.skin], [limb(kl, hip, .08, .11), d.suit], [limb(kr, hip, .08, .11), d.suit], [ball(fl.clone().add(v3(-.05, 0, 0)), .07, 1.6, .7, 1), d.skin], [ball(fr.clone().add(v3(-.05, 0, 0)), .07, 1.6, .7, 1), d.skin], [ball(kl, .078), d.suit], [ball(kr, .078), d.suit],
    [limb(hip, chest, .13, .17), d.suit], [ball(hip, .145), d.suit], [ball(chest, .175, 1, .9, 1.05), d.suit], [limb(chest, neck, .07, .055), d.skin], [ball(head, .13, .95, 1.12, 1), d.skin], [ball(head.clone().add(v3(.02, .05, .05)), .145, 1, .95, 1.02), '#2b2036'], [ball(head.clone().add(v3(.03, .16, .13)), .07), '#2b2036'],
    [limb(chest.clone().add(v3(0, .08, -.14)), v3(-.05, 1.12, -.52), .055, .045), d.skin], [limb(v3(-.05, 1.12, -.52), v3(-.08, 1.2, -.86), .045, .032), d.skin], [limb(chest.clone().add(v3(0, .08, .14)), v3(.02, 1.18, .5), .055, .045), d.skin], [limb(v3(.02, 1.18, .5), v3(.06, 1.42, .74), .045, .032), d.skin], [ball(v3(-.08, 1.2, -.9), .045), d.skin], [ball(v3(.06, 1.45, .78), .045), d.skin]];
  return merged(parts);
}
/** a long scarf behind, moving in its own shader */
function scarf(color: string, time: { value: number }) {
  const g = new T.PlaneGeometry(1.5, .2, 18, 2); g.rotateY(-Math.PI / 2); g.translate(-.04, 1.24, .82); g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ color, side: T.DoubleSide, emissive: color, emissiveIntensity: .25 }); m.onBeforeCompile = s => { s.uniforms.uTs = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTs;').replace('#include <begin_vertex>', '#include <begin_vertex>\n float k = clamp((position.z - .07) / 1.5, 0., 1.); transformed.x += sin(k * 8. - uTs * 11.) * .16 * k; transformed.y += (sin(k * 6. - uTs * 8.) * .13 + .1) * k; transformed.y = mix(1.24, transformed.y, 1. - .35 * k * k);'); };
  m.customProgramCacheKey = () => 'wall-ride-scarf'; return new T.Mesh(g, m);
}

export function buildRiders(S: WallSurface, parent: T.Object3D, D: (typeof RIDE_COMPANY.riders)[number][], reduced: () => boolean) {
  const skin = new T.MeshLambertMaterial({ vertexColors: true, emissive: new T.Color('#554a55'), emissiveIntensity: .35 });
  const all = D.map((d, i) => {
    const g = new T.Group(), body = new T.Mesh(surfer(d), skin), sc = scarf(d.cloth, S.time); body.name = 'wall-rider'; g.add(body, sc); g.traverse(o => { o.frustumCulled = false; }); g.scale.setScalar(1.12); parent.add(g);
    return { g, d, i, body, sc, seat: steeredSeat(S.surface, { ...RIDE_FEELS.board, gravity: 9.5 }, RIDE_LENS, reduced), wake: buildWake(S, parent, 90, 1, true), ph: i * 2.3, k: 0 };
  });
  return {
    all,
    /** put them round a rider, already going */
    place(s: SteeredSeat) { for (const r of all) { const c = Math.cos(s.state.way), n = Math.sin(s.state.way); r.seat.state.t = S.time.value; r.seat.set(s.state.a + c * r.d.ahead - n * r.d.side, Math.max(-60, s.state.b + n * r.d.ahead + c * r.d.side), s.state.way, 22); r.wake.clear(); r.k = 0; } },
    tick(dt: number, s: SteeredSeat, phase: string, eye: T.Vector3) {   // (task LW1, round 2: `eye`, where the lens is)
      const P = s.state;
      for (const r of all) {
        const R = r.seat.state, c = Math.cos(P.way), n = Math.sin(P.way), sway = Math.sin(S.time.value * .33 + r.ph);
        // each keeps loosely by him: ahead and to a side, wandering up and down; they never come within a dozen metres
        const ta = P.a + c * (r.d.ahead + 24 + sway * 16) - n * (r.d.side + sway * 14), tb = P.b + n * (r.d.ahead + 24 + sway * 16) + c * (r.d.side + sway * 14) + 10 * Math.sin(S.time.value * .6 + r.ph); let da = ta - R.a, db = tb - R.b; const far = Math.hypot(da, db);
        const ax = R.a - P.a, ab = R.b - P.b, near = Math.hypot(ax, ab); if (near < 27) { const push = (27 - near) * 5; /* (task ST4, V7-10: 15; they are made to be seen from further off than the hero) */ da += ax / (near || 1) * push; db += ab / (near || 1) * push; }
        if (far > 210) { R.a = clampTo(P.a - c * 60 + (r.i % 2 ? 30 : -30), S.surface.ends[0], S.surface.ends[1]); R.b = clampTo(P.b - n * 60, S.surface.ends[2], S.surface.ends[3]); r.wake.clear(); r.k = 0; }
        // (task LW1, round 3, LW1-R35) nobody rides through the lens: he steers off along the water himself, so his wake and his height go with him
        off.subVectors(r.g.position, eye); const gap = off.length(); if (r.k > 0 && gap < 31 /* (task ST4: 19) */) { S.surface.frame(R.a, R.b, ea, eb, eu); const oa = off.dot(ea), ob = off.dot(eb), l = Math.hypot(oa, ob) || 1, go = (31 - gap) * 3.4 * dt; R.a += oa / l * go; R.b += ob / l * go; }
        r.k = Math.min(1, r.k + dt * .8); R.t = S.time.value - dt;
        r.seat.tick(dt, { x: r.seat.toward(Math.atan2(db, da), .8), y: clampTo((far - 26) / 40, -.8, 1) }, phase === 'rest' || phase === 'calm' ? 15 : null);
        r.g.position.copy(r.seat.pos).addScaledVector(r.seat.up, .16);
        r.g.visible = r.g.position.distanceTo(eye) > 4.5;   // (the last yard, should he not have got away)
        r.g.quaternion.copy(r.seat.quat); r.g.scale.setScalar(1.12 * r.k + .001); r.wake.tick(S.time.value, R.a, R.b, R.off ? 0 : .8 * r.k, .8);
      }
    },
    dispose() { for (const r of all) { r.wake.dispose(); r.body.geometry.dispose(); r.sc.geometry.dispose(); (r.sc.material as T.Material).dispose(); r.g.removeFromParent(); } skin.dispose(); },
  };
}
const off = new T.Vector3(), ea = new T.Vector3(), eb = new T.Vector3(), eu = new T.Vector3();   // (task LW1, round 2, 3)
const clampTo = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** herons in a loose line low over the water, slow wings, legs behind */
export function buildHerons(parent: T.Object3D, D: typeof RIDE_COMPANY.herons) {
  const W = D.color, neck = (a: T.Vector3, b: T.Vector3, r0: number, r1: number) => limb(a, b, r0, r1);
  // the body along +x (the beak ahead); wings out along ±z, bent in the shader by |z|
  const wing = (s: number) => { const pts: number[] = [], rows = 9, id: number[] = []; for (let i = 0; i <= rows; i++) { const k = i / rows, z = s * (.08 + k * 1.05), lead = .2 + Math.sin(k * 2.2) * .14 - k * k * .16, trail = -.24 + k * .1 - Math.sin(k * Math.PI) * .06 + k * k * k * .18; pts.push(lead, .05, z, trail, .05, z); if (i) { const p = (i - 1) * 2; id.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };
  const geo = merged([[ball(v3(0, 0, 0), .16, 2.1, .85, .85), W], [neck(v3(.26, .03, 0), v3(.42, .16, 0), .06, .045), W], [neck(v3(.42, .16, 0), v3(.56, .1, 0), .045, .04), W], [ball(v3(.61, .12, 0), .06, 1.4, 1, .9), W], [neck(v3(.67, .115, 0), v3(.93, .08, 0), .022, .004), D.beak], [neck(v3(-.28, -.02, .03), v3(-.86, -.05, .035), .014, .011), D.dark], [neck(v3(-.28, -.02, -.03), v3(-.86, -.05, -.035), .014, .011), D.dark], [wing(1), W], [wing(-1), W]]);
  const time = { value: 0 }, mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: new T.Color('#fff1e0'), emissiveIntensity: .42 });
  mat.onBeforeCompile = s => { s.uniforms.uTh = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTh;').replace('#include <begin_vertex>', `#include <begin_vertex>
    float hk = max(0., abs(position.z) - .08), hp = float(gl_InstanceID) * 1.9, ht = uTh * (5.2 + .5 * sin(hp)) + hp, glide = smoothstep(-.2, .5, sin(uTh * .5 + hp));
    float an = (sin(ht) * .75 + .1) * glide + .16 * (1. - glide), an2 = (sin(ht - .9) * .55) * glide - .12; if (hk > 0.) { float in1 = min(hk, .5), o2 = max(0., hk - .5); transformed.y += sin(an) * in1 + sin(an + an2) * o2; transformed.z = sign(position.z) * (.08 + cos(an) * in1 + cos(an + an2) * o2); }`); };
  mat.customProgramCacheKey = () => 'wall-ride-heron';
  const mesh = new T.InstancedMesh(geo, mat, D.count); mesh.name = 'wall-ride-herons'; mesh.frustumCulled = false; parent.add(mesh);
  const at = Array.from({ length: D.count }, () => ({ a: 0, b: 0, h: 3, head: 0, sp: 18 })); let led = false; const lead = { a: 0, b: 0 };
  const p = new T.Vector3(), nx = new T.Vector3(), up = new T.Vector3(), ea = new T.Vector3(), eb = new T.Vector3(), z = new T.Vector3(), m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3();
  return {
    tick(dt: number, s: SteeredSeat, S: WallSurface | null, t: number) {
      time.value += dt; mesh.visible = !!S; if (!S) { led = false; return; } const P = s.state;
      // their line lags him, so he comes up among them, passes and is caught again
      const c = Math.cos(P.way), n = Math.sin(P.way), far = D.ahead + 15 * Math.sin(t * .21), side = D.side + 9 * Math.sin(t * .13 + 1);
      const ta = P.a + c * far - n * side, tb = Math.min(268, P.b + n * far + c * side); if (!led) { lead.a = ta; lead.b = tb; }
      const k = 1 - Math.exp(-dt * .9); const pa = lead.a, pb = lead.b; lead.a += (ta - lead.a) * k + c * P.speed * dt * .6; lead.b += (tb - lead.b) * k + n * P.speed * dt * .6; const head = Math.hypot(lead.a - pa, lead.b - pb) > .02 ? Math.atan2(lead.b - pb, lead.a - pa) : P.way;
      at.forEach((f, i) => {
        const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, wa = lead.a - Math.cos(head) * row * 3.1 - Math.sin(head) * sd * row * 2.3 + Math.sin(t * .7 + i * 2) * .8, wb = lead.b - Math.sin(head) * row * 3.1 + Math.cos(head) * sd * row * 2.3 + Math.cos(t * .6 + i) * .8;
        let w = D.high[0] + (D.high[1] - D.high[0]) * (.5 + .5 * Math.sin(t * .5 + i * 1.7)); const near = Math.hypot(f.a - P.a, f.b - P.b); if (near < 7) w += (7 - near) * .9;   // (they lift over him)
        if (!led) { f.a = wa; f.b = wb; f.head = head; } const j = 1 - Math.exp(-dt * 2.4), a0 = f.a, b0 = f.b; f.a += (wa - f.a) * j; f.b += (wb - f.b) * j; const h = Math.hypot(f.a - a0, f.b - b0) > .01 ? Math.atan2(f.b - b0, f.a - a0) : f.head; f.head += Math.atan2(Math.sin(h - f.head), Math.cos(h - f.head)) * (1 - Math.exp(-dt * 4));
        const hh = Math.max(0, S.surface.wave!(f.a, f.b, S.time.value)) + w; f.h += (hh - f.h) * (1 - Math.exp(-dt * 2)); S.surface.at(f.a, f.b, f.h, p); S.surface.frame(f.a, f.b, ea, eb, up); nx.copy(ea).multiplyScalar(Math.cos(f.head)).addScaledVector(eb, Math.sin(f.head)); z.crossVectors(nx, up); m.makeBasis(nx, up, z); q.setFromRotationMatrix(m); mesh.setMatrixAt(i, m.compose(p, q, sc.setScalar(1.25 * T.MathUtils.smoothstep(p.distanceTo(s.lens.pos), 4.5, 10) /* (task ST4: none fills the lens) */)));
      }); led = true; mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { mesh.dispose(); geo.dispose(); mat.dispose(); },
  };
}

/** paper lanterns that hold their own circle over the still water (task ST4: no hoop), their light in long strokes under them */
export function buildLanternRing(S: WallSurface, parent: T.Object3D, D: { at: [number, number]; ring: number; lanterns: number; behind: number; rows: { each: number; from: number; to: number; wide: number; open: number }; rising: number; tall: number; color: string; glow: string }) {
  const NR = D.rows.each * 2, ALL = D.lanterns + NR + D.rising, g = new T.Group(); g.name = 'wall-ride-calm'; parent.add(g); const lan = merged([[(() => { const b = new T.CylinderGeometry(.3, .27, .95, 18, 7); const p = b.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * (1 - (p.getY(i) / .475) ** 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } b.computeVertexNormals(); return b; })(), '#ffffff'], [new T.CylinderGeometry(.17, .24, .09, 16).translate(0, .51, 0), '#6a3a22'], [new T.CylinderGeometry(.27, .24, .1, 10).translate(0, -.52, 0), '#6a3a22']]);
  { const P = lan.attributes.position, K = lan.attributes.color, hot = new T.Color('#fff3c4'), warm = new T.Color('#ff9a3c'), c = new T.Color(); for (let i = 0; i < P.count; i++) if (K.getX(i) > .9) { c.copy(warm).lerp(hot, 1 - Math.min(1, Math.abs(P.getY(i) + .06) / .42)); K.setXYZ(i, c.r, c.g, c.b); } }   // (lit from inside: pale at the flame, amber at the ends)
  const mat = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.25, 1.2, 1.1), fog: false }), lamps = new T.InstancedMesh(lan, mat, ALL); lamps.frustumCulled = false; g.add(lamps);
     // (task ST4) no hoop: whoever hung them there, they hold their own circle
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const x = cv.getContext('2d')!, r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }
  const tex = new T.CanvasTexture(cv), // (task LW1, round 2: one draw for every lamp's glow; from far off a glow is never smaller than a few pixels, so the place reads from high on the wall)
    gm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uM: { value: tex }, uC: { value: new T.Color(D.glow) } }, vertexShader: 'varying vec2 vQ; varying float vK; void main(){ vQ = uv; vec4 mv = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float s = length(instanceMatrix[0].xyz); vK = smoothstep(40., 130., -mv.z); mv.xy += position.xy * max(2.8 * s, -mv.z * .034 * min(1., s)); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D uM; uniform vec3 uC; varying vec2 vQ; varying float vK; void main(){ gl_FragColor = vec4(uC, texture2D(uM, vQ).r * texture2D(uM, vQ).a * mix(.5, 1., vK));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }), glows = new T.InstancedMesh(new T.PlaneGeometry(1, 1), gm, ALL); glows.frustumCulled = false; glows.renderOrder = 7; g.add(glows);
  // the light on the water: one long broken stroke a lantern
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: S.time, uC: { value: new T.Color(D.glow) } }, vertexShader: 'varying vec2 vQ; varying float vI; void main(){ vQ = uv; vI = float(gl_InstanceID); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vQ; varying float vI; void main(){ float y = vQ.y, x = abs(vQ.x - .5) * 2.; float w = .35 + .4 * sin(y * 46. - uT * 1.9 + vI * 2.) * sin(y * 19. + uT * 1.1 + vI); float a = smoothstep(w + .25, w - .1, x) * smoothstep(0., .1, y) * pow(1. - y, 1.3); gl_FragColor = vec4(uC * 1.1, a * .55);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const strokes = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), fm, D.lanterns); strokes.frustumCulled = false; strokes.renderOrder = 5; g.add(strokes);
  // (an arch, its two feet on the water: nothing hangs in front of him where he comes to rest)
  const mid = S.surface.at(D.at[0], D.at[1] - D.behind, 0, new T.Vector3()), m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), e = new T.Euler(), w = new T.Vector3(), u = new T.Vector3(), y0 = D.ring * .8;
  g.position.copy(mid); g.rotation.y = Math.PI / 2; g.updateWorldMatrix(true, false); // (it faces the wall, so it is a ring from high on the water)
  for (let i = 0; i < D.lanterns; i++) { const a = -.93 + i / (D.lanterns - 1) * (Math.PI + 1.86); p.set(Math.cos(a) * D.ring, .36, 0); strokes.setMatrixAt(i, m.compose(p.setZ(3.4 + (i % 3) * .4), q.identity(), new T.Vector3(.8, 1, 7 + (i % 4)))); }
  return {
    group: g,
    tick(t: number, him: T.Vector3 | null = null, lens: T.Vector3 | null = null) { const eye = lens ? g.worldToLocal(u.copy(lens)).clone() : null;   // (task ST4) the ring's own make way for the lens as the rows do: one filled the picture as he came to the stone
      for (let i = 0; i < D.lanterns; i++) { const a = -.93 + i / (D.lanterns - 1) * (Math.PI + 1.86); p.set(Math.cos(a) * D.ring, y0 + Math.sin(a) * D.ring - .55, 0); if (p.y < .75) p.y = .75 + Math.sin(t * .9 + i) * .05; q.setFromEuler(e.set(Math.sin(t * 1.1 + i) * .1, i, Math.sin(t * .9 + i * 1.7) * .1)); lamps.setMatrixAt(i, m.compose(p, q, s.setScalar(1.15 * (eye ? T.MathUtils.smoothstep(p.distanceTo(eye), 2.5, 7) : 1) + .001)));   // (task ST4)
        glows.setMatrixAt(i, m); }   // (task ST4)
      // (task LW1, round 2) the two rows on the water that lead in from the wall's foot, bobbing on its swell and making way for him; and the few that rise
      const R = D.rows; for (let i = 0; i < NR; i++) { const k = Math.floor(i / 2) / (R.each - 1), sd = i % 2 ? 1 : -1, b = R.from + (R.to - R.from) * k, a = D.at[0] + sd * (R.wide + R.open * (1 - k)); S.surface.at(a, b, Math.max(0, S.surface.wave!(a, b, t)) + .75, w); if (him) { const d = w.distanceTo(him); if (d < 4) { u.subVectors(w, him).setY(0).normalize(); w.addScaledVector(u, 4 - d); } } const near = lens ? T.MathUtils.smoothstep(w.distanceTo(lens), 3, 9) : 1; g.worldToLocal(w); q.setFromEuler(e.set(Math.sin(t * 1.3 + i) * .12, i, Math.sin(t + i * 1.7) * .12)); lamps.setMatrixAt(D.lanterns + i, m.compose(w, q, s.setScalar(1.35 * near + .001))); glows.setMatrixAt(D.lanterns + i, m); }
      for (let i = 0; i < D.rising; i++) { const k = (t * .022 + i / D.rising) % 1, j = D.lanterns + NR + i; p.set(Math.sin(i * 2.4 + k * 3) * (3 + 5 * k), 14 + k * D.tall, Math.cos(i * 1.7 + k * 2) * (2 + 4 * k)); q.setFromEuler(e.set(Math.sin(t + i) * .1, i, 0)); lamps.setMatrixAt(j, m.compose(p, q, s.setScalar(1.2 * T.MathUtils.smoothstep(k, 0, .08) * (1 - T.MathUtils.smoothstep(k, .85, 1)) + .001))); glows.setMatrixAt(j, m); }
      lamps.instanceMatrix.needsUpdate = glows.instanceMatrix.needsUpdate = true; },
    dispose() { lan.dispose(); mat.dispose(); lamps.dispose(); tex.dispose(); gm.dispose(); glows.geometry.dispose(); glows.dispose(); fm.dispose(); strokes.geometry.dispose(); strokes.dispose(); g.removeFromParent(); },
  };
}
