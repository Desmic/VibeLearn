import * as T from 'three';
import { sfx } from '../sfx';
import { meets } from '../kit/word-kind';
import { glowTexture } from '../kit/letter-creature';
import { PIECE_TRAP } from '../worlds/first-words-pieces';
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
  things: () => RowThing[]; bark: (s: string, secs?: number) => void; burst: (at: T.Vector3, n: number, size: number, c: string) => void;
  /** lay Mira's page at (x, z) */
  placePage: (x: number, z: number) => void;
  /** stand him at a point (he is put back inside if the shell closes with him outside it) */
  put: (p: T.Vector3) => void;
}) {
  const P = PIECE_TRAP, [cx, cz] = P.centre, R = P.radius;
  const seamDir = new T.Vector3(Math.cos(P.seam), 0, Math.sin(P.seam));
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uK: { value: 0 }, uT: { value: 0 }, uOpen: { value: 0 }, uSeam: { value: seamDir.clone() }, uC: { value: new T.Vector3(cx, 0, cz) }, uR: { value: R }, uCam: { value: new T.Vector3() } },
    vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uK, uT, uOpen, uR; uniform vec3 uSeam, uC, uCam; varying vec3 vW; varying vec3 vN;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        vec3 d = vW - uC; float y = d.y / uR, up = uK * 1.04;
        if (y > up) discard;                               // it closes from the ground up
        vec3 V = normalize(uCam - vW); float fres = pow(1. - abs(dot(normalize(vN), V)), 3.5);
        vec2 dir = normalize(d.xz + 1e-4); float toSeam = dot(dir, normalize(uSeam.xz)), seamBand = smoothstep(.93, .995, toSeam) * smoothstep(.75, .05, y);
        float breathe = .5 + .5 * sin(uT * 1.6);
        // (task AG2) a thin pale skin, the city seen through it: almost clear, its cells drawn as fine veins of light (never
        // a fog), brighter only at the grazing edge where a real skin would catch the light
        vec2 q = vec2(atan(d.z, d.x) * uR * .55, d.y * .9 + uT * .02); vec2 qi = floor(q), qf = fract(q); float f1 = 9., f2 = 9.;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(h(qi + g), h(qi + g + 17.3)); o = .5 + .38 * sin(uT * .25 + 6.2831 * o);
          float dd = length(g + o - qf); if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd; }
        float vein = 1. - smoothstep(.0, .06, f2 - f1), sheen = .5 + .5 * sin(atan(d.z, d.x) * 3. + y * 5. + uT * .3);
        float a = (.03 + fres * .26 + vein * (.16 + .08 * sheen)) * (1. - seamBand * (.55 + .25 * breathe));
        float edge = smoothstep(up - .05, up, y) * step(uK, .999);   // the closing edge, bright
        vec3 col = mix(vec3(.80,.90,.98), vec3(.98,.90,.97), sheen) + edge * .6 + vein * .25;
        float rim = smoothstep(.9, .94, toSeam) * (1. - smoothstep(.95, .985, toSeam)) * smoothstep(.8, .1, y);   // the thin place's lips, lit
        col = mix(col, vec3(1., .86, .62), clamp(seamBand * (.5 + .35 * breathe) + rim, 0., 1.));
        a += edge * .5 + seamBand * .2 * breathe + rim * (.45 + .35 * breathe);
        float near = smoothstep(.6, 2.6, distance(uCam, vW));       // never a pale wall in the lens
        gl_FragColor = vec4(col, a * near * (1. - uOpen)); }`,
  });
  const shell = new T.Mesh(new T.SphereGeometry(R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat); shell.renderOrder = 8; shell.visible = false; shell.name = 'warden-trap';
  o.root.add(shell);
  // the thin place breathes: a soft warm light through it, and a few motes drifting out where the page lies
  const glowMat = () => new T.SpriteMaterial({ map: glowTexture(), color: '#ffd9a0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 });
  const seamGlow = new T.Sprite(glowMat()); seamGlow.renderOrder = 9; seamGlow.visible = false; o.root.add(seamGlow);
  const motes = Array.from({ length: 10 }, (_, i) => { const m = new T.Sprite(glowMat()); m.scale.setScalar(.09); m.visible = false; m.userData.ph = i / 10; o.root.add(m); return m; });
  let state: 'off' | 'closing' | 'closed' | 'opening' | 'open' = 'off', k = 0, t = 0, check = 0, refused = -99, how = '';
  const solids: unknown[] = [];
  // (task AG2) the lens stays inside with him: while the shell stands, the follow camera's collision (main.ts asks the camera
  // grid, window.__vlCameraGrid) also meets the shell from inside, as it meets any wall; put back when it lifts
  let lens: { g: { hit: (o: T.Vector3, d: T.Vector3, far: number, all?: boolean) => number }; hit: (o: T.Vector3, d: T.Vector3, far: number, all?: boolean) => number } | null = null;
  const exitT = (p: T.Vector3, d: T.Vector3) => { const ox = p.x - cx, oy = p.y - o.ground(), oz = p.z - cz, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - R * R; if (c >= 0) return null; return Math.max(.3, -b + Math.sqrt(b * b - c) - .35); };
  function holdLens(on: boolean) {
    const g = (window as unknown as { __vlCameraGrid?: NonNullable<typeof lens>['g'] }).__vlCameraGrid;
    if (on && g && !lens) { const hit = g.hit; lens = { g, hit }; g.hit = (p, d, far, all) => { const h0 = hit.call(g, p, d, far, all), t = exitT(p, d); return t !== null && t < far && !(h0 <= t) ? t : h0; }; }
    if (!on && lens) { lens.g.hit = lens.hit; lens = null; }
  }
  const seamAt = () => new T.Vector3(cx + seamDir.x * (R - .55), o.ground(), cz + seamDir.z * (R - .55));
  const api = {
    get state() { return state; }, get how() { return how; }, get seam() { return seamAt(); },
    /** close it over the court (the Warden's scene ends) */
    close() {
      if (state !== 'off') return; state = 'closing'; k = 0; holdLens(true); shell.visible = true; shell.position.set(cx, o.ground() - .05, cz); sfx.swell?.();
      // its wall: a ring of boxes along the shell's foot
      if (o.solid) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, x = cx + Math.cos(a) * (R - .15), z = cz + Math.sin(a) * (R - .15); solids.push(o.solid.add(x - .45, x + .45, z - .45, z + .45)); }
      // Mira's page against the shell, where it is thin
      { const z = o.zip(), dx = z.x - cx, dz = z.z - cz, d = Math.hypot(dx, dz); if (d > R - 1.2) o.put(new T.Vector3(cx + dx / (d || 1) * (R - 2), o.ground(), cz + dz / (d || 1) * (R - 2))); }
      const s = seamAt(); o.placePage(s.x - seamDir.x * .35, s.z - seamDir.z * .35);
      setTimeout(() => o.bark(P.lines.closed, 3), 2600);
    },
    /** it gives way (a thing at the seam met an answer) */
    open(why: string) {
      if (state !== 'closed' && state !== 'closing') return; state = 'opening'; how = why; k = 0;
      for (const h of solids) o.solid?.remove(h); solids.length = 0; holdLens(false);
      const s = seamAt().setY(o.ground() + 1.4); o.burst(s, 40, 2.4, '#fff1c8'); sfx.cadence(); setTimeout(() => sfx.chime(), 300);
      setTimeout(() => o.bark(P.lines.open, 3.2), 3200);
      api.onOpen?.(why);
    },
    onOpen: null as null | ((how: string) => void),
    tick(dt: number) {
      if (state === 'off' || state === 'open') return;
      t += dt; mat.uniforms.uT.value = t; o.camera.getWorldPosition(mat.uniforms.uCam.value);
      if (state === 'closing') { k = Math.min(1, k + dt / P.close); mat.uniforms.uK.value = 1 - Math.pow(1 - k, 2.4); if (k >= 1) state = 'closed'; }
      if (state === 'opening') { k = Math.min(1, k + dt / 3.4); const e = k * k; mat.uniforms.uOpen.value = e; shell.position.y = o.ground() - .05 + e * 9; shell.scale.setScalar(1 + e * .25); seamGlow.visible = false; for (const m of motes) m.visible = false; if (k >= 1) { state = 'open'; shell.visible = false; } return; }
      if (state === 'closed' && !lens) holdLens(true);
      { const s0 = seamAt(), br = .5 + .5 * Math.sin(t * 1.6), on = state === 'closed' ? 1 : state === 'closing' ? k : 0;
        seamGlow.visible = on > 0; seamGlow.position.set(s0.x, o.ground() + 1.3, s0.z); seamGlow.scale.set(1.6 + br * .4, 3.2 + br * .6, 1); (seamGlow.material as T.SpriteMaterial).opacity = on * (.22 + .2 * br);
        for (const m of motes) { const u = (t * .12 + m.userData.ph) % 1; m.visible = on > 0; m.position.set(s0.x + Math.sin(u * 9 + m.userData.ph * 20) * .35 - seamDir.x * u * 1.2, o.ground() + .3 + u * 2.6, s0.z - seamDir.z * u * 1.2); (m.material as T.SpriteMaterial).opacity = on * Math.sin(u * Math.PI) * .8; } }
      // the seam: what stands near it is asked (every half second)
      if ((check += dt) < .5) return; check = 0;
      const s = seamAt();
      for (const th of o.things()) {
        if (th.gone) continue;
        const near = th.members.some(m => Math.hypot(m.holder.position.x - s.x, m.holder.position.z - s.z) < P.reach + m.body.radius);
        if (!near) continue;
        const ans = P.answers.find(a => meets(th.props, a.when, th.facts));
        if (ans) { setTimeout(() => o.bark(ans.line, 3), 600); api.open(ans.how); return; }
        const no = P.refuse.find(a => meets(th.props, a.when, th.facts)); if (no && t - refused > 12) { refused = t; o.bark(no.line, 2.8); sfx.thud(); }
      }
    },
    dispose() { holdLens(false); shell.removeFromParent(); for (const h of solids) o.solid?.remove(h); },
  };
  return api;
}
export type Trap = ReturnType<typeof buildTrap>;
