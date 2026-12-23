import * as T from 'three';

// Marks of light, no words (task PF3; docs/THE-WHOLE-GAME.md 2.5 "the property that failed flares on it as a mark of
// light"): a small sign drawn in light that says what a thing lacked, shown on the thing itself. Each is drawn on a canvas
// once and cached. Game-agnostic: the game names which mark a failure shows (data).
//   few      three places, one lit: not enough of it
//   short    a span that stops before the far post
//   dark     a light whose rays have gone out
//   silent   a bell with no rings of sound
//   wingless one whole wing, the other only the outline of where it would be (task SB3: was one thin bent line)
//   heavy    a weight pressing down
//   big      a shape bursting its frame
//   sink     something under a line of water
//   cold     a flame drawn hollow
const cache = new Map<string, T.CanvasTexture>();
export function markTexture(name: string) {
  const hit = cache.get(name); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  g.lineCap = 'round'; g.lineJoin = 'round';   // (task SB3)
  const ring = (x: number, y: number, r: number, fill = false) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); };
  const line = (...p: number[]) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  // (task SB3, LN1-D5: added light was pale against the bright court) drawn twice: a dark plum edge first, then the mark in light on it
  for (const under of [true, false]) { const ink = under ? 'rgb(52,22,66)' : '#ffffff'; g.globalAlpha = 1; g.setLineDash([]); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = under ? 17 : 8; g.shadowColor = under ? 'rgba(52,22,66,.8)' : 'rgba(255,255,255,.9)'; g.shadowBlur = under ? 8 : 4;
  switch (name) {
    case 'few': ring(34, 64, 13, true); g.globalAlpha = .45; ring(64, 64, 13); ring(94, 64, 13); break;
    case 'short': line(14, 92, 14, 58); line(114, 92, 114, 58); line(14, 60, 70, 60); g.globalAlpha = .4; g.setLineDash([6, 10]); line(78, 60, 112, 60); break;
    case 'dark': ring(64, 64, 18); g.globalAlpha = .35; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); } break;
    case 'silent': g.beginPath(); g.moveTo(40, 86); g.quadraticCurveTo(44, 34, 64, 32); g.quadraticCurveTo(84, 34, 88, 86); g.closePath(); g.stroke(); ring(64, 94, 6, true);
      g.globalAlpha = .3; g.setLineDash([4, 9]); g.beginPath(); g.arc(64, 64, 50, -.6, .6); g.stroke(); g.beginPath(); g.arc(64, 64, 50, Math.PI - .6, Math.PI + .6); g.stroke(); break;
    case 'wingless': { const wing = (d: number) => { const X = (x: number) => 64 + d * (x + 5); g.beginPath(); g.moveTo(X(0), 92); g.bezierCurveTo(X(4), 58, X(28), 36, X(50), 34); g.quadraticCurveTo(X(50), 50, X(37), 56); g.quadraticCurveTo(X(42), 66, X(28), 70); g.quadraticCurveTo(X(29), 82, X(15), 83); g.quadraticCurveTo(X(9), 91, X(0), 92); g.closePath(); };
      wing(-1); g.fill(); g.stroke(); if (!under) g.lineWidth = 6; g.setLineDash([9, 13]); wing(1); g.stroke(); break; }   // (task SB3)
    case 'heavy': g.beginPath(); g.moveTo(40, 54); g.lineTo(88, 54); g.lineTo(98, 96); g.lineTo(30, 96); g.closePath(); g.stroke(); ring(64, 42, 10); line(64, 104, 64, 120); line(54, 112, 64, 122, 74, 112); break;
    case 'big': g.globalAlpha = .45; g.strokeRect(34, 34, 60, 60); g.globalAlpha = 1; ring(64, 64, 40); break;
    case 'sink': g.beginPath(); for (let x = 10; x <= 118; x += 4) g.lineTo(x, 56 + Math.sin(x * .12) * 6); g.stroke(); g.globalAlpha = .6; ring(64, 92, 14); line(64, 74, 64, 70); break;
    case 'cold': g.beginPath(); g.moveTo(64, 20); g.quadraticCurveTo(96, 64, 84, 92); g.quadraticCurveTo(64, 112, 44, 92); g.quadraticCurveTo(32, 64, 64, 20); g.globalAlpha = .55; g.stroke(); break;
    default: ring(64, 64, 26); line(46, 46, 82, 82);
  } }   // (task SB3)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; cache.set(name, t); return t;
}
/** a mark as a sprite of light (over everything nearby), `size` metres across (task SB3: laid over the picture, not added to it) */
export function markSprite(name: string, colour: string, size = .55) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: markTexture(name), color: new T.Color(colour).multiplyScalar(1.6), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));   // (task SB3)
  s.scale.setScalar(size); s.renderOrder = 40; return s;
}
