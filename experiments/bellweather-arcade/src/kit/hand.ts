// Lettering one word by hand (task SB3, WK1-R23): the game's brush face has the Latin letters only. A word in another script, or a picture character, comes from
// whatever face the system has, thin and printed, or glossy; here it is given the brush's weight and its dry streaks, and a picture is tinted to the painting's
// colours with an ink edge. A word the brush face has is lettered as it was. Each is drawn once into a small canvas and kept. Game-agnostic.
const FOREIGN = /[^\u0000-\u024f\u2000-\u206f\u20ac\u2122]/u, PICTURE = /\p{Extended_Pictographic}/u;
const kept = new Map<string, { cv: HTMLCanvasElement; w: number; h: number; base: number; pad: number }>();
const hash = (n: number) => { const s = Math.sin(n * 91.7 + 12.3) * 43758.5453; return s - Math.floor(s); };

/** fill `s` at (x, y: its baseline) in the context's font, now `px` high, in `ink` */
export function letterWord(g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, ink: string, dpr = 1) {
  if (!FOREIGN.test(s)) { g.fillText(s, x, y); return; }
  const key = s + '|' + g.font + '|' + ink + '|' + dpr; let k = kept.get(key);
  if (!k) {
    const pad = px * .3, w = g.measureText(s).width + pad * 2, h = px * 2.2, base = px * 1.4, sheet = () => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr); const c = cv.getContext('2d')!; c.scale(dpr, dpr); c.font = g.font; c.textBaseline = 'alphabetic'; c.lineJoin = c.lineCap = 'round'; return { cv, c }; };
    const { cv, c } = sheet();
    if (PICTURE.test(s)) {
      const p = sheet(); p.c.fillStyle = ink; p.c.fillText(s, pad, base);   // the picture itself
      const tint = sheet(); tint.c.drawImage(p.cv, 0, 0, w, h);
      for (const [mode, colour, a] of [['color', '#b8623c', .55], ['soft-light', '#fff1cf', .7], ['multiply', '#f3c9a0', .55]] as [GlobalCompositeOperation, string, number][]) { tint.c.globalCompositeOperation = mode; tint.c.globalAlpha = a; tint.c.fillStyle = colour; tint.c.fillRect(0, 0, w, h); }
      tint.c.globalCompositeOperation = 'destination-in'; tint.c.globalAlpha = 1; tint.c.drawImage(p.cv, 0, 0, w, h);
      const edge = sheet(); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; edge.c.drawImage(p.cv, Math.cos(an) * px * .055, Math.sin(an) * px * .055, w, h); }
      edge.c.globalCompositeOperation = 'source-in'; edge.c.fillStyle = '#3a1c46'; edge.c.fillRect(0, 0, w, h);
      c.drawImage(edge.cv, 0, 0, w, h); c.drawImage(tint.cv, 0, 0, w, h);
    } else {
      c.fillStyle = c.strokeStyle = ink; c.lineWidth = px * (/[\u0400-\u052f]/.test(s) ? .028 : .06); c.setTransform(dpr, 0, -.04 * dpr, dpr, .04 * base * dpr, 0); c.strokeText(s, pad, base); c.fillText(s, pad, base); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000';   // the bristles' dry streaks
      for (let i = 0; i < w / px * 5; i++) { const x0 = hash(i) * w, y0 = base - hash(i + 40) * px * 1.1, l = px * (.2 + hash(i + 80) * .5); c.globalAlpha = .16 + hash(i + 120) * .2; c.lineWidth = px * (.02 + hash(i + 160) * .035); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + l, y0 - l * .25); c.stroke(); }
    }
    if (kept.size > 60) kept.clear(); kept.set(key, k = { cv, w, h, base, pad });
  }
  g.drawImage(k.cv, x - k.pad, y - k.base, k.w, k.h);
}
