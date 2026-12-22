import * as T from 'three';

// The city's painted tileable at district scale (task C1; bible section 2, "what is painted into the textures"): painted in
// code, so it adds nothing to download. It multiplies the vertex colours (which carry the palette, the top-light, the
// occlusion and each part's hue): near white on average, with what reads at 20-200 m: horizontal strata of the saidstone
// (sediment that is also handwriting: short glyph-like strokes along each course, never letters), brush dabs 3-8 cm at
// 1 m (here a few texels), and a slow value drift so no wall is one flat value. Seamless both ways.
export function paintedTile(size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!;
  let s = 90217; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const S = size / 512;   // painted on a 512 grid, scaled to the tier's size
  g.fillStyle = 'rgb(236,234,232)'; g.fillRect(0, 0, size, size);
  const wrap = (fn: (dx: number, dy: number) => void) => { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) fn(dx, dy); };
  // slow value drift: large soft dabs, a little warmer up, cooler down
  for (let i = 0; i < 40; i++) {
    const x = r() * size, y = r() * size, rad = (60 + r() * 120) * S, warm = r() < .5;
    wrap((dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); gr.addColorStop(0, warm ? 'rgba(255,246,236,.22)' : 'rgba(214,210,232,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); });
  }
  // strata courses (4 m of wall in the tile: a course every 0.3-0.6 m), each a soft line with glyph strokes riding on it
  let y = 0;
  while (y < size) {
    const h = (38 + r() * 40) * S; y += h;
    g.fillStyle = 'rgba(150,120,140,.16)'; g.fillRect(0, y, size, Math.max(1, 3 * S));
    g.fillStyle = 'rgba(255,250,240,.22)'; g.fillRect(0, y + 3 * S, size, Math.max(1, 2 * S));
    for (let x = r() * 20 * S; x < size; x += (10 + r() * 26) * S) {
      const L = (4 + r() * 14) * S, yy = y - (6 + r() * (h - 14 * S)), dark = r() < .6;
      g.strokeStyle = dark ? 'rgba(120,96,120,.18)' : 'rgba(255,250,242,.2)'; g.lineWidth = Math.max(1, (1.2 + r() * 1.5) * S); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, yy); if (r() < .4) g.quadraticCurveTo(x + L / 2, yy - 4 * S * (r() - .5), x + L, yy); else g.lineTo(x + L, yy); g.stroke();
    }
  }
  // brush dabs over everything
  for (let i = 0; i < 900 * S * S + 200; i++) {
    const x = r() * size, yy = r() * size, w = (3 + r() * 7) * S, l = r() < .5;
    g.fillStyle = l ? 'rgba(255,252,246,.12)' : 'rgba(140,120,150,.1)';
    g.beginPath(); g.ellipse(x, yy, w, w * .45, r() * .5 - .25, 0, Math.PI * 2); g.fill();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
  return t;
}

/** (task C1b) one painted tileable per material family (bible section 2, the materials table): the court kit's own painted
 *  textures (public/props/kit/tex, tools/assets/kit_textures.py: saidstone strata, bellbrass's engraved glyph bands, grown
 *  alloy's ridges, weft's woven grid), read here and divided by their own mean colour, so they carry only the painted
 *  strokes and value (near white, at most 1) and multiply the city's vertex colours (which carry the palette, the top-light,
 *  the occlusion and the grime) without tinting them twice. `gain` is what the material's colour is multiplied by to
 *  give back the mean (the tile is scaled to a mean of 1/gain so no texel clips). */
export async function familyTile(name: string, low: boolean): Promise<{ tex: T.Texture; gain: number }> {
  const img = new Image(); img.src = `/props/kit/tex/${name}${low ? '-256' : ''}.jpg`; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data, n = a.length / 4, m = [0, 0, 0];
  for (let i = 0; i < a.length; i += 4) { m[0] += a[i]; m[1] += a[i + 1]; m[2] += a[i + 2]; }
  for (let k = 0; k < 3; k++) m[k] /= n;
  let mx = 0; for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) mx = Math.max(mx, a[i + k] / m[k]);
  const s = 1 / Math.max(1, mx);   // the brightest texel at 255
  for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) a[i + k] = Math.round(255 * Math.min(1, a[i + k] / m[k] * s));
  g.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
  // the texture is sampled in sRGB: its mean after decoding is about s^2.2 of white
  return { tex: t, gain: 1 / Math.pow(s, 2.2) };
}

/** (task C1c) the isles' tops, paved in the court's own stone (src/facade.ts: warm sand slabs, fine seams): large slabs in
 *  staggered courses, each a shade apart (the court's five tile colours, here as values about white so the vertex colour
 *  carries the hue), thin darker seams, a little grain. Metres per repeat: CITY_LOOK.paveMetres. Seamless both ways. */
const paved = new Map<number, HTMLCanvasElement>();   // (task LD1: 22,000 strokes, asked for twice at one size: drawn once)
export function pavingTile(size: number) {
  let c = paved.get(size)!; if (!c) paved.set(size, c = drawPaving(size));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function drawPaving(size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!;
  let s = 51207; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const rows = 4, cols = 3, h = size / rows, w = size / cols;
  const shades = [246, 238, 250, 232, 242];
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const x = i * w + (j % 2) * w / 2, v = shades[Math.floor(r() * shades.length)];
    g.fillStyle = `rgb(${v},${v - 3},${v - 7})`; g.fillRect(x, j * h, w, h);
  }
  g.fillStyle = 'rgba(120,96,104,.38)';
  for (let j = 0; j < rows; j++) {
    g.fillRect(0, j * h, size, Math.max(1, size / 256));
    for (let i = -1; i <= cols; i++) g.fillRect(i * w + (j % 2) * w / 2, j * h, Math.max(1, size / 256), h);
  }
  for (let i = 0; i < 1400 * (size / 256) ** 2; i++) { const x = r() * size, y = r() * size, a = r() * .07; g.fillStyle = r() < .5 ? `rgba(255,255,250,${a})` : `rgba(110,90,110,${a})`; g.fillRect(x, y, 1 + r() * 2, 1 + r() * 2); }
  return c;
}

/** (C1c) a thin fall of water: soft vertical streaks (white with alpha), scrolled down the fall at run time */
export function streakTile() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d')!; let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.clearRect(0, 0, 64, 128);
  for (let i = 0; i < 70; i++) { const x = r() * 64, y = r() * 128, L = 20 + r() * 60, a = .25 + r() * .5;
    for (const dy of [-128, 0, 128]) { const gr = g.createLinearGradient(0, y + dy, 0, y + dy + L); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y + dy, 1.5 + r() * 3, L); } }
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, 64, 128);   // the fall's body under its streaks
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

/** (C1c) mist where a fall ends: a soft round puff (white, alpha falling off to nothing at the quad's edge) */
export function mistTile() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
