import * as T from 'three';
import { MIRA_LOOK, MIRA_PAGE } from '../worlds/first-words-mira';

// (task ST1, V2-28) Mira's page while the wind has it: one thin sheet in her own hand that bends, snaps and turns over in the air (it was the
// stiff sealed envelope of the old festival). Drawn into the letter's own flight: `windPage(envelope)`, then `tick(dt)` while it is out.

const W = .54, H = .66, NX = 10, NY = 12;
/** her words as they stand on the page (the same page she reads from: city/mira-welcome.ts draws its own copy) */
function pageTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d')!, tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const draw = () => { g.fillStyle = '#fff1cf'; g.fillRect(0, 0, 512, 640); g.fillStyle = 'rgba(190,130,60,.16)'; g.fillRect(0, 318, 512, 5); g.fillStyle = '#17607c'; g.font = `400 82px "${MIRA_LOOK.face}", Georgia, serif`; MIRA_PAGE.forEach((s, i) => g.fillText(s, 52, 128 + i * 96));
    g.strokeStyle = '#c0452e'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(356, 430); g.lineTo(424, 492); g.lineTo(372, 590); g.lineTo(312, 506); g.closePath(); g.moveTo(356, 430); g.lineTo(372, 590); g.moveTo(312, 506); g.lineTo(424, 492); g.stroke(); tex.needsUpdate = true; };
  draw(); void document.fonts.load(`400 82px "${MIRA_LOOK.face}"`).then(draw).catch(() => { /* the fallback face stays */ }); return tex;
}

export function windPage(envelope: T.Object3D) {
  for (const c of envelope.children) c.visible = false;
  const geo = new T.PlaneGeometry(W, H, NX, NY), at = geo.attributes.position as T.BufferAttribute, rest = Float32Array.from(at.array), shade = new T.BufferAttribute(new Float32Array(at.count * 3).fill(1), 3); geo.setAttribute('color', shade);
  const page = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pageTexture(), vertexColors: true, side: T.DoubleSide, toneMapped: false })); page.name = 'mira-page-in-the-wind'; page.frustumCulled = false; envelope.add(page); let t = 0;
  return { page, tick(dt: number) {
    t += dt; const gust = .6 + .4 * Math.sin(t * .9) * Math.sin(t * .37 + 1);
    for (let i = 0; i < at.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1], u = x / W + .5, v = y / H + .5, free = .25 + .75 * v;   // (its foot leads, its head streams behind)
      const a = v * 5.2 - t * 7.5 + u * 1.4, roll = .2 * (u - .5) * (u - .5) * (1 + gust), curl = Math.pow(Math.max(0, v + u * .5 - 1.05), 2) * .5 * gust;
      at.setXYZ(i, x * (1 - .06 * gust), y - curl * .35, Math.sin(a) * .05 * free * gust + roll + curl);
      const lean = Math.cos(a) * .3 * free * gust + (u - .5) * .22, k = .9 + lean * .32 - curl * .5; shade.setXYZ(i, k, k * .985, k * .96 + .03); }
    at.needsUpdate = shade.needsUpdate = true; page.rotation.set(-.25 + Math.sin(t * 1.7) * .28, Math.sin(t * 1.15) * .6, .12 * Math.sin(t * 2.3)); } };
}
