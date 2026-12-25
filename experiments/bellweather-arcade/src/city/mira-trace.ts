// (task ST3) What she left on the way: Mira's unfinished page at the pool and the seal, so that somebody going on is going after her. Nobody says so.
// It floats on the pool, the words she could not finish up to the sky; when the pool has answered it lifts off, dripping light, flies to the seal and
// is held there flat against the shut face by the wind that wants through; and when the seal gives way it is the first thing out through the middle.
// (Mira marks her way with pages: docs/THE-STORY.md. The line on it is the one on the page at the loss, city/play-loss.ts.)
import * as T from 'three';
import { glowTexture } from '../kit/letter-creature';

export const MIRA_TRACE = { size: .86, water: [2.75, -31.95] /* (task ST3) clear of the frog's pads */ as [number, number], face: [-.75, .86] /* (task ST3) under the last row of what the seal says */ as [number, number], away: [2.6, -57.5] as [number, number], fly: 3.6, out: 3.4, wake: .95 };

function picture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;  const x = c.getContext('2d')!; x.fillStyle = '#fbf3e4'; x.scale(4 / 3, 4 / 3); x.fillRect(0, 0, 384, 480);
  x.strokeStyle = 'rgba(160,110,60,.35)'; x.lineWidth = 4; x.strokeRect(12, 12, 360, 456); x.fillStyle = '#2a6f8c'; x.font = '400 74px "Caveat Brush", Georgia, serif'; ['A kite only', 'flies as long', 'as somebody'].forEach((s, i) => x.fillText(s, 26, 100 + i * 82));
  // where the line stops, the pen rested: one drop of the ink she writes in
  x.fillStyle = '#e4573d'; x.beginPath(); x.arc(336, 248, 10, 0, 7); x.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function buildMiraTrace(o: { root: T.Object3D; ground: () => number; water: () => number; seal: T.Vector3; ripple?: (x: number, z: number, k: number) => void; sound?: () => void }) {
  const M = MIRA_TRACE, root = new T.Group(); root.name = 'mira-trace'; root.visible = false; o.root.add(root);
  const bend = { value: 0 }, clockU = { value: 0 }, map = picture(), mat = new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false });
  mat.onBeforeCompile = sh => { sh.uniforms.uBend = bend; sh.uniforms.uT = clockU; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uBend, uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.z += uBend * (.09 * sin(position.y * 9. + uT * 9.) * (.4 + uv.x) + .05 * sin(position.x * 11. - uT * 13.) * uv.y);'); };
  const sheet = new T.Mesh(new T.PlaneGeometry(M.size * .8, M.size, 10, 12), mat); sheet.renderOrder = 4; const glowM = new T.SpriteMaterial({ map: glowTexture(), color: '#ffe7a8', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 }), glow = new T.Sprite(glowM); glow.scale.setScalar(1.5); root.add(glow, sheet);
  let state: 'water' | 'flies' | 'held' | 'out' | 'gone' = 'water', t = 0, clock = 0, rippleAt = 0; const from = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), e = new T.Euler(), a = new T.Vector3(), b = new T.Vector3();
  const go = (s: typeof state) => { state = s; t = 0; from.copy(sheet.position); q0.copy(sheet.quaternion); }, face = (v: T.Vector3) => v.set(o.seal.x + M.face[0], o.ground() + M.face[1], o.seal.z + .52);
  const flat = (tilt: number) => q1.setFromEuler(e.set(-Math.PI / 2 + tilt, 0, .5 + .25 * Math.sin(clock * .23)));
  return { root, get state() { return state; }, /** where it is */ at: sheet.position,
    tick(dt: number, s: { active: boolean; solved: boolean; opening: boolean; near: number }) {
      if (!s.active) { root.visible = false; return; } if (!root.visible) { root.visible = true; if (s.opening) go('gone'); else if (s.solved) { face(sheet.position); go('held'); } }
      clock += dt; t += dt; clockU.value = clock; const m = Math.min(1, dt * 5);
      if (state === 'water') { // it turns with the water, and stirs when he comes near: it is trying to go on
        const stir = Math.max(0, Math.sin(clock * 1.3)) ** 6 * (s.near < 4 ? 1 : .35); sheet.position.set(M.water[0] + .18 * Math.sin(clock * .31), o.water() + .035 + .012 * Math.sin(clock * 1.7) + stir * .05, M.water[1] + .14 * Math.cos(clock * .27)); sheet.quaternion.slerp(flat(.05 + stir * .4), m); bend.value = .12 + stir * .5;
        if (stir > .6 && clock > rippleAt) { rippleAt = clock + 1.6; o.ripple?.(sheet.position.x, sheet.position.z, .5); } if (s.solved && t > .1) { go('flies'); o.ripple?.(sheet.position.x, sheet.position.z, 1.4); o.sound?.(); } }
      else if (state === 'flies') { const w = Math.max(0, t - M.wake), k = Math.min(1, w / M.fly), u = k * k * (3 - 2 * k), up = Math.min(1, t / M.wake); face(b);
        a.lerpVectors(from, b, u); a.y += Math.sin(Math.min(1, u) * Math.PI) * 1.9 + .9 * up * (1 - u); a.x += Math.sin(u * Math.PI * 3) * 1.1 * (1 - u); sheet.position.copy(a); sheet.quaternion.slerp(q1.setFromEuler(e.set(-.3 + .4 * Math.sin(clock * 3), .5 * Math.sin(clock * 2.1), .5 * Math.sin(clock * 2.6))), m); bend.value = 1; if (k >= 1) go('held'); }
      else if (state === 'held') { face(sheet.position); const g = .5 + .5 * Math.sin(clock * 5.3) * Math.sin(clock * 1.9); sheet.position.z += .02 + .03 * g; sheet.position.x += .02 * Math.sin(clock * 11); sheet.quaternion.slerp(q1.setFromEuler(e.set(-.08 * g, .12 * g, -.26 + .07 * Math.sin(clock * 9))), m); bend.value = .9 + .9 * g; if (s.opening) go('out'); }
      else if (state === 'out') { // held a breath with the seal; then drawn to its middle, through, and away down the way she went
        const k1 = T.MathUtils.clamp((t - .95) / .8, 0, 1), k2 = T.MathUtils.clamp((t - 1.6) / M.out, 0, 1), e1 = k1 * k1 * (3 - 2 * k1), e2 = k2 * k2; a.set(o.seal.x, o.ground() + 2.4, o.seal.z + .4); b.set(M.away[0], o.ground() + 4.2, M.away[1]); sheet.position.lerpVectors(from, a, e1); if (k2 > 0) { sheet.position.lerp(b, e2); sheet.position.y += Math.sin(k2 * Math.PI * 2) * .5; sheet.position.x += Math.sin(k2 * 7) * .7 * k2; }
        sheet.quaternion.slerp(q1.setFromEuler(e.set(.5 * Math.sin(clock * 4), .7 * Math.sin(clock * 3), .8 * Math.sin(clock * 2.6))), m); bend.value = 1.2; if (k2 >= 1) go('gone'); }
      sheet.visible = glow.visible = state !== 'gone'; glow.position.copy(sheet.position); glowM.opacity = state === 'water' ? .16 : state === 'held' ? .06 : .4;
    },
    dispose() { map.dispose(); mat.dispose(); glowM.dispose(); sheet.geometry.dispose(); root.removeFromParent(); } };
}
