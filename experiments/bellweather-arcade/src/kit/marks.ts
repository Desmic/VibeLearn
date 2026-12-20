import * as T from 'three';

// Marks of light, no words (task PF3; docs/THE-WHOLE-GAME.md 2.5 "the property that failed flares on it as a mark of
// light"): a small sign drawn in light that says what a thing lacked, shown on the thing itself. Each is drawn on a canvas
// once and cached. Game-agnostic: the game names which mark a failure shows (data).
//   few      three places, one lit: not enough of it
//   short    a span that stops before the far post
//   dark     a light whose rays have gone out
//   silent   a bell with no rings of sound
//   wingless one wing, the other broken off
//   heavy    a weight pressing down
//   big      a shape bursting its frame
//   sink     something under a line of water
//   cold     a flame drawn hollow
const cache = new Map<string, T.CanvasTexture>();
export function markTexture(name: string) {
  const hit = cache.get(name); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 10;
  const ring = (x: number, y: number, r: number, fill = false) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); };
  const line = (...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  switch (name) {
    case 'few': ring(34, 64, 13, true); g.globalAlpha = .45; ring(64, 64, 13); ring(94, 64, 13); break;
    case 'short': line(14, 92, 14, 58); line(114, 92, 114, 58); line(14, 60, 70, 60); g.globalAlpha = .4; g.setLineDash([6, 10]); line(78, 60, 112, 60); break;
    case 'dark': ring(64, 64, 18); g.globalAlpha = .35; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); } break;
    case 'silent': g.beginPath(); g.moveTo(40, 86); g.quadraticCurveTo(44, 34, 64, 32); g.quadraticCurveTo(84, 34, 88, 86); g.closePath(); g.stroke(); ring(64, 94, 6, true);
      g.globalAlpha = .3; g.setLineDash([4, 9]); g.beginPath(); g.arc(64, 64, 50, -.6, .6); g.stroke(); g.beginPath(); g.arc(64, 64, 50, Math.PI - .6, Math.PI + .6); g.stroke(); break;
    case 'wingless': g.beginPath(); g.moveTo(64, 70); g.quadraticCurveTo(30, 30, 12, 52); g.quadraticCurveTo(34, 60, 64, 70); g.stroke();
      g.globalAlpha = .4; line(64, 70, 84, 52); line(92, 46, 104, 38); break;
    case 'heavy': g.beginPath(); g.moveTo(40, 54); g.lineTo(88, 54); g.lineTo(98, 96); g.lineTo(30, 96); g.closePath(); g.stroke(); ring(64, 42, 10); line(64, 104, 64, 120); line(54, 112, 64, 122, 74, 112); break;
    case 'big': g.globalAlpha = .45; g.strokeRect(34, 34, 60, 60); g.globalAlpha = 1; ring(64, 64, 40); break;
    case 'sink': g.beginPath(); for (let x = 10; x <= 118; x += 4) g.lineTo(x, 56 + Math.sin(x * .12) * 6); g.stroke(); g.globalAlpha = .6; ring(64, 92, 14); line(64, 74, 64, 70); break;
    case 'cold': g.beginPath(); g.moveTo(64, 20); g.quadraticCurveTo(96, 64, 84, 92); g.quadraticCurveTo(64, 112, 44, 92); g.quadraticCurveTo(32, 64, 64, 20); g.globalAlpha = .55; g.stroke(); break;
    default: ring(64, 64, 26); line(46, 46, 82, 82);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; cache.set(name, t); return t;
}
/** a mark as a sprite of light (additive, over everything nearby), `size` metres across */
export function markSprite(name: string, colour: string, size = .55) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: markTexture(name), color: new T.Color(colour).multiplyScalar(1.6), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false }));
  s.scale.setScalar(size); s.renderOrder = 40; return s;
}
