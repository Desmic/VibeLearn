import * as T from 'three';
import { waterLight } from '../kit/water';
import type { SteeredSeat } from '../kit/steered-seat';
import { RIDE_CREST, WALL_WATER } from '../worlds/first-words-wall-ride';
import type { WallSurface } from './wall-ride';

// The one great breaking crest on the wall (task LW1; painting 35's): a wave that comes along the wall towards him, higher
// up than he is or lower down, rises, and curls over: he passes its shoulder, or steers into it. Its body is part of the surface he rides (wall-ride.ts `wave`), so its back is a ramp and its lip lets go of him;
// this file draws the lip that curls over in front, with the town's coral and gold in it, and throws the white off its edge.

export function buildCrest(S: WallSurface, parent: T.Object3D, drops: { throw(p: T.Vector3, v: T.Vector3, life: number, size: number, soft?: number): void }, reduced: () => boolean) {
  const NB = 96, NP = 34, D = RIDE_CREST, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NB; j++) for (let i = 0; i <= NP; i++) { pos.push(i / NP * 1.22, j / NB * 2 - 1, 0); if (i && j) { const k = j * (NP + 1) + i; idx.push(k - NP - 2, k - NP - 1, k, k - NP - 2, k, k - 1); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const c = (s: string) => ({ value: new T.Color(s) }), W = WALL_WATER;
  const mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...S.uniforms, uHim: { value: new T.Vector3(0, -999, 0) }, uSun: waterLight.uSunDir, uSunCol: waterLight.uSunCol, uSky: waterLight.uSky, cDeep: c(W.deep), cBody: c(W.body), cLight: c(W.light), cThin: c(W.thin), cFoam: c(W.foam), cCoral: c(W.coral), cGold: c(W.gold) },
    vertexShader: /* glsl */`
      ${S.glsl}
      varying vec2 vP; varying vec3 vW, vO; varying float vK, vB, vC;
      // the lip's section: from the crest's top, forward and round and down; k: how far it has curled (0 … 1)
      vec2 lip(float p, float k, float H, float b){ p *= .72 + .3 * sin(b * .047 + uT * .13) + .2 * sin(b * .13 + 1.7 - uT * .3); k *= .8 + .2 * sin(b * .06 - uT * .4); float r = H * (.38 + .06 * sin(b * .09 + 2.)), an = 1.5708 - p * (.5 + 2.9 * k); float far = smoothstep(.15, .75, p); return vec2(r * (1.25 + .75 * k * far) * cos(an) + H * .22 * k * far, H - r + r * sin(an) - H * .1 * far * far); }   // (task LW1, round 2: the lip reaches out ahead and falls, not a rolled tube)
      vec3 at(float p, float y){
        float b = uCrest.y + y * ${f(D.long * .62)}, e = crEnv(b), H = uCrest.z * e, k = smoothstep(.35, .95, e) * smoothstep(-1., .35, y * uCrest.w + .55 + .25 * sin(uT * .5)); k = max(k, uTube * smoothstep(.2, .7, e));   // (task ST4: folded over him, all along)
        
        vec2 q = lip(p, k, H, b); q.x *= 1. + .12 * uTube; float base = srWaveLow(vec2(uCrest.x, b)); vK = k; vB = b; { float cw = q.x < 0. ? ${f(D.wide)} : ${f(D.wide)} * mix(.3, ${f(D.tube.front)}, uTube); vC = q.y - H * exp(-(q.x / cw) * (q.x / cw)); } /* (task ST4, W1226-ST4-07) how far over the wave's own face it hangs */ float r0 = H * (.38 + .06 * sin(b * .09 + 2.));
        vec3 on = srPoint(vec2(uCrest.x + uCrest.w * q.x, b), base + q.y + .3); vO = on - srPoint(vec2(uCrest.x, b), base + H - r0 + .3); return on;   // (task ST4) vO: outward, from the middle of the curl
      }
      void main(){ vP = position.xy; vec3 p = at(position.x, position.y); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: /* glsl */`
      uniform float uT, uTube; uniform vec3 uHim, uSun, uSunCol, uSky, cDeep, cBody, cLight, cThin, cFoam, cCoral, cGold; varying vec2 vP; varying vec3 vW, vO; varying float vK, vB, vC;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        // strokes that run round with the water as it turns over, drawn long, slanted along the crest
        vec2 q = vec2(vP.x * 2.4 - uT * .7 + vB * .03, vB * .055 + vP.x * 1.7); float a = nv(q * vec2(1.1, 4.)), b = nv(q * vec2(2.6, 13.) + 5.), n = nv(vec2(vB * .9, vP.x * 6. - uT * 1.6)), knife = mix(floor((a * .6 + b * .4) * 6.) / 5., a, .4);
        float fd = smoothstep(50., 170., distance(cameraPosition, vW)); a = mix(a, .5, fd * .75); b = mix(b, .5, fd); knife = mix(knife, .5, fd * .75);
        float torn = vP.x + (n - .5) * .34 + (nv(vec2(vB * 3.1, vP.x * 13. - uT * 2.)) - .5) * .16; float strand = nv(vec2(vB * 1.5, vP.x * 2. - uT * 1.2)) * .6 + nv(vec2(vB * 5.2, vP.x * 4. - uT * 2.6)) * .4; if (vP.x > .45 && vC < .5 + 4.5 * (1. - strand) * (1. - strand) + 2.5 * n) discard; /* (task ST4, W1226-ST4-07) its tips curl back toward the face: they run out before they reach it; they went into the water in one straight cut edge */ if (vK < .03 + .3 * nv(vec2(vP.x * 11., vB * .3) + 30.) /* (task ST4, W1226-ST4-07) its end along the wave runs out in strands; it was a ruled line */ || vP.x < .02 + .3 * smoothstep(.22, .8, nv(vec2(vB * 1.3 + 9., vP.x * 1.6)) * .6 + nv(vec2(vB * 4.6, vP.x * 3.)) * .4) /* (task ST4, W1226-ST4-07) and so does its root on the wave's ridge: over the ridge the lens saw where the sheet begins, one straight cut edge */ || vP.x > .78 + .46 * strand + (n - .5) * .1) discard;   // (task LW1, round 2: its edge hangs in strands)
        float eye = distance(cameraPosition, vW); if (eye < mix(4. + 8. * strand + 3. * (n - .5), .9 + 1.1 * strand, uTube)) discard;   // (task ST4: inside it the wave stays whole over the lens)
        { vec3 toHim = uHim - cameraPosition, d = vW - cameraPosition; float L = max(length(toHim), .01), al = dot(d, toHim) / L, off = length(d - toHim / L * al); if (al > 0. && al < L - .8 && off < (.9 + 1.5 * strand + .8 * (n - .5)) * (.45 + .55 * al / L)) discard;
          if (dot(vO, cameraPosition - vW) > 0. && eye < (L + 1.) * (.75 + .6 * strand + .3 * (n - .5))) discard; }   // (task ST4) seen from its back it parts altogether, as far as he is: as he came out the lens stood over the roof, and a cream sheet filled the picture
          // (task ST4) nothing of it stands between the lens and him: the lip swept over him as he came out
          // (task LW1, round 3, LW1-R30: 7 to 23 m took the lip that should hang over him)   // (task LW1, round 2: going through the falling lip, it parts in strands before the lens instead of filling the picture)
        vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float lit = max(dot(N, normalize(uSun)), 0.), back = pow(max(dot(-V, normalize(uSun)), 0.), 2.);
        vec3 col = mix(cBody, cLight, smoothstep(.2, .7, knife)); col = mix(col, cDeep, smoothstep(.45, .1, a) * .55); col = mix(col, cThin, smoothstep(.45, .95, vP.x) * .5);
        // inside the curl: the town's light and the low sun come through in long strokes
        float inside = smoothstep(.22, .6, vP.x) * (1. - smoothstep(.82, 1., vP.x)); col = mix(col, mix(cCoral, cGold, b), inside * smoothstep(.5, .66, a) * .85);
        col *= .7 + .5 * lit; col += cThin * uSunCol * back * .4; float fr = pow(1. - max(dot(N, V), 0.), 4.); col = mix(col, uSky, fr * .4);
        float white = smoothstep(.56, .84, torn + (strand - .5) * .5) + smoothstep(.36, .6, vP.x) * smoothstep(.5, .66, strand) * .8 + smoothstep(.7, .82, b) * .55 + smoothstep(.3, .0, vP.x + (n - .5) * .3) * smoothstep(.35, .6, strand) * .8; col = mix(col, cFoam * (.76 + .34 * uSunCol), clamp(white, 0., 1.));
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  mat.name = 'wall-ride-crest'; const mesh = new T.Mesh(geo, mat); mesh.name = 'wall-ride-crest'; mesh.frustumCulled = false; mesh.renderOrder = -2; mesh.visible = false; parent.add(mesh);
  const C = S.crest; let inT = 0, outT = 0, k0 = 0;   // (task ST4) s inside it; what he had when he came out, for one tick; how far it has folded
  let wait = 3.5, age = 0, dying = 0, owed = 0, from = 1; const p = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(), ea = new T.Vector3(), eb = new T.Vector3();
  /** (task ST4) he goes down or up the wall in front of it: it comes to him, its front steepens and it folds over him, and peels along with him; when he turns out along the wall, or its end is reached, he is out */
  function fold(dt: number, seat: SteeredSeat, on: boolean) {
    const s = seat.state, D2 = D.tube, gap = (s.a - C.x) * C.w, up = Math.sin(s.way), ok = on && mesh.visible && !dying && s.b > 26 && s.b < 246, near = Math.abs(gap - D2.off) < 5, inside = S.tube.value > .5;
    const want = ok && Math.abs(up) > (inside ? D2.steep * .62 : D2.steep) && gap > -3 && gap < D2.gap ? 1 : 0;
    if (want) {
      const go = s.a - C.w * D2.off - C.x, most = D2.chase * dt; C.x += Math.max(-most, Math.min(most, go * (1 - Math.exp(-dt * (5 + 13 * k0)))));   // (once it is folding it keeps with him)
      // its middle is brought a little ahead of him, then peels the way he goes, slower than he does: so it has an end, and he comes out of it
      const lead = Math.sign(up) * D.long * .3; if (k0 < .3) C.y += (s.b + lead - C.y) * (1 - Math.exp(-dt * 3.2)); else C.y += up * s.speed * D2.peel * dt;
      age = Math.min(age, 14);
    }
    const env = S.crestEnv(s.b), to = want && near && env > .3 ? 1 : 0; k0 += (to - k0) * (1 - Math.exp(-dt * (to ? 2.6 : 3.6))); S.tube.value = k0 < .002 ? 0 : k0; outT = 0;
    if (S.tube.value > .5) { inT += dt; s.speed = Math.min(seat.feel.top, s.speed + D2.pull * dt); } else if (inT > 0) { outT = inT; inT = 0; dying = dying || .001; }
  }
  return {
    mesh, state: C, get inside() { return S.tube.value; }, /** s he was under it, on the tick he comes out (else 0) */ get cameOut() { return outT; },   // (task ST4)
    clear() { C.set(0, 0, 0, 1); wait = 3.5; mesh.visible = false; S.tube.value = k0 = inT = outT = 0; },
    tick(dt: number, seat: SteeredSeat, on: boolean) {
      const s = seat.state; (mat.uniforms.uHim.value as T.Vector3).copy(seat.pos).addScaledVector(seat.up, .9); /* (task ST4) */ fold(dt, seat, on);
      if (!mesh.visible) { wait -= on ? dt : 0; if (!on || wait > 0 || s.b < 45 || s.b > 215 || Math.abs(Math.cos(s.way)) < .3) return; const dir = Math.sign(Math.cos(s.way)); from = dir; const a = s.a + dir * D.ahead; if (a < S.surface.ends[0] || a > S.surface.ends[1]) return; C.set(a, s.b + (s.b > 128 ? -D.above : D.above), 0, -dir); mesh.visible = true; age = dying = 0; return; }
      age += dt; C.x += C.w * D.speed * dt; const past = (s.a - C.x) * from; if (dying === 0 && (past > 45 || past < -240 || age > 24 || !on)) dying = .001; if (dying) dying += dt / 3;
      C.z = (D.high + (D.tube.high - D.high) * S.tube.value) * T.MathUtils.smoothstep(age, 0, 3.4) * (1 - T.MathUtils.smoothstep(dying, 0, 1)); if (dying >= 1) { C.z = 0; mesh.visible = false; wait = D.every; return; }
      // white thrown off the lip, falling ahead of it
      owed += reduced() ? 0 : dt * 300 * C.z / D.high; while (owed >= 1) { owed--; const y = (Math.random() * 2 - 1), b = C.y + y * D.long * .5, e = S.crestEnv(b), H = C.z * e; if (e < .5) continue; S.surface.at(C.x + C.w * H * (.6 + Math.random() * .35), b, H * (.45 + Math.random() * .45), p); S.surface.frame(C.x, b, ea, eb, up); v.copy(ea).multiplyScalar(C.w * (D.speed + 4 + Math.random() * 9)).addScaledVector(up, 1 + Math.random() * 3.5).addScaledVector(eb, (Math.random() - .5) * 4); const m = Math.random() < .2; drops.throw(p, v, m ? 1.4 : 1 + Math.random() * .6, m ? 1.6 + Math.random() * 2.2 : .1 + Math.random() ** 2 * .3, m ? 1 : 0); }
    },
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}
const f = (x: number) => x.toFixed(4);
