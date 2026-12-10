// Invented glyphs (task P1-K, bible section 2: decorative text is an invented script of arcs, dots and bars, never the
// letters of a real alphabet). Deterministic from a seed, drawn on a 2D canvas: the same rules as
// tools/assets/kit_textures.py's glyphs, so painted strata and live decor read as one script. Game-agnostic.

function rng(seed: number) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** one glyph centred on (x, y), `size` px tall, in the context's current stroke and fill */
export function drawGlyph(g: CanvasRenderingContext2D, x: number, y: number, size: number, seed: number) {
  const r = rng(seed), kinds = ['arc', 'dot', 'bar', 'hook', 'ring', 'tick'], n = r() < .66 ? 2 : 3, used: string[] = [];
  while (used.length < n) { const k = kinds[Math.floor(r() * kinds.length)]; if (!used.includes(k)) used.push(k); }
  g.lineWidth = Math.max(1, size * .13); g.lineCap = 'round';
  for (const k of used) {
    const cx = x + (r() - .5) * .5 * size, cy = y + (r() - .5) * .5 * size;
    g.beginPath();
    if (k === 'arc') { const a0 = Math.floor(r() * 4) * Math.PI / 2, rr = size * (.3 + r() * .15); g.arc(cx, cy, rr, a0, a0 + [2.1, 3.14, 3.8][Math.floor(r() * 3)]); g.stroke(); }
    else if (k === 'dot') { g.arc(cx, cy, g.lineWidth * .9, 0, Math.PI * 2); g.fill(); }
    else if (k === 'bar') { const L = size * (.35 + r() * .25), a = [0, Math.PI / 2, Math.PI / 5][Math.floor(r() * 3)]; g.moveTo(cx - Math.cos(a) * L / 2, cy - Math.sin(a) * L / 2); g.lineTo(cx + Math.cos(a) * L / 2, cy + Math.sin(a) * L / 2); g.stroke(); }
    else if (k === 'hook') { const L = size * .45; g.moveTo(cx, cy - L / 2); g.lineTo(cx, cy + L / 3); g.arc(cx + L / 4, cy + L / 3, L / 4, Math.PI, 0, true); g.stroke(); }
    else if (k === 'ring') { g.arc(cx, cy, size * .16, 0, Math.PI * 2); g.stroke(); }
    else { const L = size * .25; g.moveTo(cx - L / 2, cy + L / 2); g.lineTo(cx + L / 2, cy - L / 2); g.stroke(); }
  }
}

/** a row of glyphs from x0 to x1 at y (a "word" every few glyphs: a wider gap) */
export function drawGlyphRow(g: CanvasRenderingContext2D, x0: number, x1: number, y: number, size: number, seed: number) {
  const r = rng(seed * 7 + 3); let x = x0 + size * .5, i = 0;
  while (x < x1 - size * .5) { drawGlyph(g, x, y, size, seed * 101 + i++); x += size * (.95 + r() * .3) + (r() < .22 ? size * .6 : 0); }
}
