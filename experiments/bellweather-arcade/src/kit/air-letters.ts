import * as T from 'three';

// Lettering in the air (task P1-H1, the in-world interface): a spoken line is drawn beside its speaker as part of the world,
// never as a card. Three treatments of the same line, picked by data:
//   'light'  : the words hang in the air as lettering of light in the speaker's colour, a soft glow and a thin dark edge, no
//              backing; they drift a little and thin out to motes when done.
//   'paint'  : a brush stroke of the speaker's colour sweeps out from them and the words are lettered on it in dark ink; the
//              stroke dries and flakes away when done (the stroke is the backing: paint with a brush's edge, never a box).
//   'strung' : the line is a row of small solid words strung on a thread of light from the speaker's mouth, bobbing like a
//              kite's line; the wind takes them when done.
// Every line arrives word by word with its voice (or at a reading pace), holds while its owner keeps it up, and leaves. It is
// anchored to its speaker, kept whole on screen, and kept off the boxes it is given (the speaker's face, the thing the
// player is about to touch). Drawn on one 2D canvas: shown by the page over the view ('page'), or carried into the 3D view
// as a full-view texture that the view's own post chain paints over ('canvas').
// Game-agnostic: speakers, colours, faces, sizes and timings come in as data.

export type AirKind = 'light' | 'paint' | 'strung';
export interface AirRect { x0: number; y0: number; x1: number; y1: number }
export interface AirFace { family: string; url: string; weight: number }
export interface AirSpec {
  kind: AirKind; face: AirFace;
  /** the lettering's x-height (CSS px) on a view held sideways / upright */
  xHeight: number; xHeightTall: number;
  /** a thought is drawn at this share of a line's size */
  thoughtScale: number;
  /** widest a line's block may be: share of the view's width (held sideways, upright), and px */
  maxW: number; maxWTall: number; maxWpx: number;
  /** px between the speaker's point and the lettering */
  gap: number;
  /** reveal: seconds per character when unvoiced, and the share of a voiced line's length the reveal takes */
  perChar: number; voicedShare: number;
  /** seconds a line takes to leave */
  out: number;
  /** the dark edge (light, strung) and the ink (paint) */
  edge: string; ink: string;
  /** screen corners the lettering keeps off (px from the edge): top right (the pause mark), bottom left (the thumb) */
  keepOff: { topRight: [number, number]; bottomLeft: [number, number] };
}
export interface AirLineIn { key: string; who: string; text: string; tint: string; at: (() => T.Vector3 | null) | null; face: AirRect[]; len: number; voiced: boolean; thought?: boolean }

interface Word { s: string; w: number; x: number; y: number; row: number; i: number }
interface Line {
  key: string; who: string; text: string; tint: string; at: (() => T.Vector3 | null) | null; face: AirRect[]; thought: boolean;
  t: number; reveal: number; tl: number; leaving: boolean; hold: number | null; seed: number;
  px: number; words: Word[]; bw: number; bh: number; rows: number;
  x: number; y: number; placed: boolean; side: number; mouth: { x: number; y: number } | null;
  motes: { x: number; y: number; vx: number; vy: number; life: number; r: number }[]; alpha: number;
  /** where each word was lettered last frame (its baseline's left end, screen px) */
  pos: ({ x: number; y: number } | null)[];
}

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function mix(a: string, b: string, k: number) { const A = new T.Color(a), B = new T.Color(b); return '#' + A.lerp(B, k).getHexString(); }
function rgba(c: string, a: number) { const C = new T.Color(c); return `rgba(${(C.r * 255) | 0},${(C.g * 255) | 0},${(C.b * 255) | 0},${a.toFixed(3)})`; }

export function createAirLetters(host: HTMLElement, camera: T.Camera, spec0: AirSpec, opts: { mode: 'page' | 'canvas'; scene?: T.Scene }) {
  let spec = spec0;
  const cv = document.createElement('canvas'); cv.className = 'air-letters'; const g = cv.getContext('2d')!;
  const off = document.createElement('canvas'), og = off.getContext('2d')!;   // a stroke being flaked (paint)
  let dpr = 1, W = 0, H = 0;
  if (opts.mode === 'page') { cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5'; host.appendChild(cv); }
  // in the view: the 2D canvas as a texture over the whole view, drawn last, under the view's own post chain
  let tex: T.CanvasTexture | null = null, quad: T.Mesh | null = null;
  if (opts.mode === 'canvas' && opts.scene) {
    tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const mat = new T.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(pow(c.rgb, vec3(2.2)), c.a); }' });
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; quad.renderOrder = 999; quad.name = 'air-letters'; opts.scene.add(quad);   // (see-through: where the view has a late pass, kit/late-pass.ts sorts it onto the late layer)
  }
  const lines = new Map<string, Line>(); let seq = 0, clock = 0, replaying: Line | null = null, replayQuiet = 0;
  const fontOf = (px: number) => `${spec.face.weight} ${px.toFixed(1)}px "${spec.face.family}", Georgia, serif`;
  const xRatio = new Map<string, number>();
  const xr = () => { const k = spec.face.family; let r = xRatio.get(k); if (r === undefined) { g.font = fontOf(100); const m = g.measureText('x'); r = (m.actualBoundingBoxAscent || 48) / 100; if (document.fonts.check(fontOf(20))) xRatio.set(k, r); } return r; };
  const v = new T.Vector3();
  const project = (p: T.Vector3) => { v.copy(p).project(camera); return { x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H, behind: v.z > 1 }; };

  const layout = (L: Line) => {
    const tall = H > W, px = (tall ? spec.xHeightTall : spec.xHeight) * (L.thought ? spec.thoughtScale : 1) / xr();
    g.font = fontOf(px); L.px = px;
    const strung = spec.kind === 'strung', space = g.measureText(' ').width * (strung ? 1.6 : spec.kind === 'light' ? 1.25 : 1), maxW = Math.min(spec.maxWpx, W * (tall ? spec.maxWTall : spec.maxW)) * (L.thought ? .8 : 1);
    const lh = px * (spec.kind === 'paint' ? 1.62 : strung ? 1.95 : 1.22);
    const words: Word[] = []; let x = 0, row = 0, bw = 0;
    L.text.split(/\s+/).filter(Boolean).forEach((s, i) => { const w = g.measureText(s).width; if (x > 0 && x + w > maxW) { row++; x = 0; } words.push({ s, w, x, y: row * lh, row, i }); x += w + space; bw = Math.max(bw, x - space); });
    // each row centred in the block (paint: flush to the speaker's side, as a stroke sweeps out from them)
    const rows = row + 1; for (let r = 0; r < rows; r++) { const ws = words.filter(q => q.row === r), rw = ws.length ? ws[ws.length - 1].x + ws[ws.length - 1].w : 0; if (spec.kind !== 'paint') for (const q of ws) q.x += (bw - rw) / 2; }
    L.words = words; L.bw = bw; L.bh = rows * lh; L.rows = rows;
  };
  const revealOf = (L: Line, len: number, voiced: boolean) => Math.max(.35, voiced ? len * spec.voicedShare : L.text.length * spec.perChar);

  /** this frame's lines from their owner: new ones arrive, gone ones leave */
  function sync(input: AirLineIn[]) {
    if (replaying || replayQuiet > 0) return;
    const seen = new Set<string>();
    for (const q of input) {
      const id = q.key + '|' + q.text; seen.add(id);
      let L = lines.get(id);
      if (!L) {
        L = { key: q.key, who: q.who, text: q.text, tint: q.tint, at: q.at, face: q.face, thought: !!q.thought, t: 0, reveal: 0, tl: 0, leaving: false, hold: null, seed: ++seq, px: 0, words: [], bw: 0, bh: 0, rows: 1, x: 0, y: 0, placed: false, side: 0, mouth: null, motes: [], alpha: 0, pos: [] };
        layout(L); L.reveal = revealOf(L, q.len, q.voiced); lines.set(id, L);
      } else { L.at = q.at; L.face = q.face; if (L.leaving) { L.leaving = false; L.tl = 0; } }
    }
    for (const [id, L] of lines) if (!seen.has(id) && !L.leaving) { L.leaving = true; L.tl = 0; }
  }
  function tick(dt: number) {
    clock += dt; if (replayQuiet > 0) replayQuiet -= dt;
    for (const [id, L] of lines) {
      L.t += dt; if (L.hold !== null && !L.leaving && L.t >= L.hold) { L.leaving = true; L.tl = 0; }
      if (L.leaving) { L.tl += dt; if (L.tl > spec.out + .6) { lines.delete(id); if (replaying === L) replaying = null; } }
      for (const m of L.motes) { m.life -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += (spec.kind === 'paint' ? 60 : -8) * dt; }
      L.motes = L.motes.filter(m => m.life > 0);
    }
  }

  // ── placement: beside the speaker, whole on screen, off the given boxes ──
  const overlaps = (a: AirRect, b: AirRect) => a.x1 > b.x0 && a.x0 < b.x1 && a.y1 > b.y0 && a.y0 < b.y1;
  const area = (a: AirRect, b: AirRect) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  function place(L: Line, avoid: AirRect[], taken: AirRect[], dt: number) {
    const pad = spec.kind === 'paint' ? L.px * .9 : spec.kind === 'strung' ? L.px * .5 : L.px * .3;
    const bw = L.bw + pad * 2, bh = L.bh + pad * 1.2, gp = spec.gap * (L.thought ? .7 : 1);
    const a = L.at?.(); let P = a ? project(a) : null;
    let off = !P || P.behind || P.x < 0 || P.x > W || P.y < 0 || P.y > H;
    if (P && P.behind) P = { x: W - P.x, y: H * .3, behind: true };
    const ax = P ? Math.min(W - 4, Math.max(4, P.x)) : W / 2, ay = P ? Math.min(H - 4, Math.max(4, P.y)) : H * .3;
    L.mouth = P && !off ? { x: P.x, y: P.y } : null;
    const [trW, trH] = spec.keepOff.topRight, [blW, blH] = spec.keepOff.bottomLeft;
    const corners: AirRect[] = [{ x0: W - trW, y0: 0, x1: W, y1: trH }, { x0: 0, y0: H - blH, x1: blW, y1: H }];
    // candidates (block's top-left): beside the head on either side, above it, level with it
    const C: [number, number, number][] = [
      [ax + gp, ay - bh - gp * .2, 1], [ax - gp - bw, ay - bh - gp * .2, -1], [ax - bw / 2, ay - bh - gp, 0],
      [ax + gp * 1.4, ay - bh * .5, 1], [ax - gp * 1.4 - bw, ay - bh * .5, -1], [ax - bw / 2, ay + gp * 2.2, 0]];
    let best = C[0], bs = 1e18;
    for (const c of C) {
      let x = c[0], y = c[1]; const cx = Math.min(W - 6 - bw, Math.max(6, x)), cy = Math.min(H - 6 - bh, Math.max(6, y));
      const r = { x0: cx, y0: cy, x1: cx + bw, y1: cy + bh };
      let s = Math.hypot(cx - x, cy - y) * 3 + Math.abs(cy + bh / 2 - ay) * .15 + Math.abs(cx + bw / 2 - ax) * .1;
      for (const q of avoid) s += area(r, q) * 40;
      for (const q of taken) s += area(r, q) * 40;
      for (const q of corners) s += area(r, q) * 8;
      if (L.placed && c[2] === L.side) s -= 60;   // stays on its side: no flipping as the view turns
      if (off) s += c[2] === 0 ? 0 : 200;   // (an off-screen speaker: drift in from their side, centred on it)
      x = cx; y = cy; if (s < bs) { bs = s; best = [x, y, c[2]]; }
    }
    const k = 1 - Math.exp(-dt * 10);
    if (!L.placed || Math.hypot(best[0] - L.x, best[1] - L.y) > W * .5) { L.x = best[0]; L.y = best[1]; L.placed = true; }
    else { L.x += (best[0] - L.x) * k; L.y += (best[1] - L.y) * k; }
    L.side = best[2];
    return { x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh, pad };
  }

  // ── drawing ──
  const wordStart = (L: Line, w: Word) => (L.words.length > 1 ? w.i / (L.words.length - 1) : 0) * L.reveal * .92;
  function drawLight(L: Line, ox: number, oy: number) {
    const ink = spec.edge, lit = mix(L.tint, '#ffffff', .62);
    g.font = fontOf(L.px); g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    for (const w of L.words) {
      const a0 = smooth((L.t - wordStart(L, w)) / .22);
      const lk = L.leaving ? smooth((L.tl - (w.i / Math.max(1, L.words.length)) * spec.out * .5) / (spec.out * .5)) : 0;
      const a = a0 * (1 - lk); if (a <= .01) continue;
      const x = ox + w.x + Math.sin(clock * .9 + w.i * 1.7 + L.seed) * 1.2, y = oy + w.y + L.px * .95 + (1 - a0) * 6 + Math.sin(clock * 1.1 + w.i) * 1.0 - lk * 8;
      L.pos[w.i] = { x, y }; g.globalAlpha = a;
      // its light first (a wide soft glow, then a near one), then a thin dark edge, then the letters themselves
      g.fillStyle = lit; g.shadowColor = rgba(L.tint, .75); g.shadowBlur = L.px * 1.2; g.fillText(w.s, x, y);
      // (readable first: the edge is wide enough that every letter stands on dark, over a bright sky too)
      g.shadowBlur = 0; g.strokeStyle = ink; g.lineWidth = Math.max(3, L.px * .24); g.strokeText(w.s, x, y);
      g.fillStyle = lit; g.fillText(w.s, x, y);
      // alive: now and then a mote of its light drifts up off a letter while it hangs there
      if (!L.leaving && a0 > .9 && hash(L.seed * 7 + w.i * 13 + Math.floor(clock * 3)) < .04 && L.motes.length < 14) L.motes.push({ x: x + Math.random() * w.w, y: y - Math.random() * L.px * .6, vx: (Math.random() - .5) * 6, vy: -10 - Math.random() * 8, life: .8 + Math.random() * .6, r: .8 + Math.random() });
      // thinning out: the word's light comes apart into motes
      if (L.leaving && lk > .05 && lk < .9 && hash(L.seed * 31 + w.i + Math.floor(L.tl * 30)) < .55) L.motes.push({ x: x + Math.random() * w.w, y: y - Math.random() * L.px * .7, vx: (Math.random() - .5) * 18, vy: -14 - Math.random() * 18, life: .5 + Math.random() * .5, r: 1 + Math.random() * 1.6 });
    }
    g.globalAlpha = 1; g.shadowBlur = 0;
    for (const m of L.motes) { g.globalAlpha = Math.min(1, m.life * 2); g.fillStyle = lit; g.shadowColor = rgba(L.tint, 1); g.shadowBlur = 6; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.shadowBlur = 0;
    // a wisp of the same light back to the speaker's mouth, so the words are theirs
    if (L.mouth && !L.leaving) { const a = smooth(L.t / .3) * .55, ex = L.side > 0 ? ox - 2 : L.side < 0 ? ox + L.bw + 2 : ox + L.bw / 2, ey = oy + L.bh * (L.side === 0 ? 1.02 : .7);
      g.globalAlpha = a; g.strokeStyle = rgba(L.tint, .9); g.lineWidth = 1.4; g.shadowColor = rgba(L.tint, 1); g.shadowBlur = 5; g.beginPath(); g.moveTo(L.mouth.x, L.mouth.y);
      g.quadraticCurveTo((L.mouth.x + ex) / 2, Math.max(L.mouth.y, ey) + 6, ex, ey); g.stroke(); g.globalAlpha = 1; g.shadowBlur = 0; }
  }
  /** one brush stroke along a row: a loaded start on the speaker's side, a body with a brush's wavering edge and bristle
   *  streaks, and a dry end that breaks into separate bristles; `s` how far it has swept */
  function stroke(c: CanvasRenderingContext2D, L: Line, x0: number, x1: number, cy: number, hb: number, s: number, fromRight: boolean, paint: string, seed: number) {
    const len = (x1 - x0) * s; if (len < 2) return;
    const dir = fromRight ? -1 : 1, start = fromRight ? x1 : x0, body = len * .86, n = Math.max(8, Math.ceil(body / 4));
    const p1 = hash(seed) * 6, p2 = hash(seed + 1) * 6, p3 = hash(seed + 2) * 6, p4 = hash(seed + 3) * 6;
    const edge = (u: number, ph: number, ph2: number) => hb * (.05 * Math.sin(u * 7 + ph) + .03 * Math.sin(u * 19 + ph2) + .018 * Math.sin(u * 47 + ph * 2));
    const half = (u: number) => { const a = u * body; return hb / 2 * Math.min(1, Math.sqrt(Math.min(1, a / (hb * .55)))) * (1 - .18 * smooth((u - .7) / .3)); };
    const top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = start + dir * u * body; top.push([x, cy - half(u) + edge(u, p1, p2)]); bot.push([x, cy + half(u) + edge(u, p3, p4)]); }
    c.beginPath(); c.moveTo(top[0][0], top[0][1]); for (const q of top) c.lineTo(q[0], q[1]); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath();
    c.fillStyle = paint; c.fill();
    // the dry end: the stroke runs out into separate bristles of different lengths
    c.lineCap = 'round'; const endX = start + dir * body, bh = half(1) * 2;
    for (let k = 0; k < 9; k++) { const yy = cy - bh / 2 + bh * (k + .5) / 9 + edge(1, p1 + k, p2), l = (len - body) * (.35 + hash(seed + 40 + k) * 1.1) + hb * .2 * hash(seed + 60 + k);
      c.strokeStyle = rgba(paint, .55 + hash(seed + 20 + k) * .45); c.lineWidth = bh / 9 * (.7 + hash(seed + 30 + k) * .6); c.beginPath(); c.moveTo(endX - dir * 3, yy); c.lineTo(endX + dir * l, yy + (hash(seed + k) - .5) * 2.5); c.stroke(); }
    // bristle streaks through the body: a little darker and lighter paint along the stroke
    for (let k = 0; k < 14; k++) { const yy = cy + (hash(seed + k * 7.1) - .5) * hb * .78, a = start + dir * body * hash(seed + k * 3.3) * .25, b = start + dir * (body + (len - body) * .6) * (1 - hash(seed + k * 5.9) * .3);
      c.strokeStyle = k % 3 === 0 ? rgba('#ffffff', .16) : rgba(mix(L.tint, '#0e2a2e', .35), .14 + hash(seed + k) * .1); c.lineWidth = .7 + hash(seed + k * 1.1) * 1.3; c.beginPath(); c.moveTo(a, yy); c.lineTo(b, yy + (hash(seed + k * 2) - .5) * 2.5); c.stroke(); }
  }
  function drawPaint(L: Line, ox: number, oy: number, pad: number) {
    const hb = L.px * 1.38, fromRight = L.side < 0, sweep = smooth(L.t / .38);
    const dry = L.leaving ? smooth(L.tl / (spec.out * .4)) : 0, flake = L.leaving ? smooth((L.tl - spec.out * .25) / (spec.out * .75)) : 0;
    const paint = mix(mix(L.tint, '#f4ead6', .3 + dry * .35), '#ffffff', dry * .15);
    const w = Math.ceil(L.bw + pad * 2 + L.px * 3), h = Math.ceil(L.bh + pad * 2);
    const c = og; if (off.width < w * dpr || off.height < h * dpr) { off.width = Math.ceil(w * dpr); off.height = Math.ceil(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const bx = pad * .2, by = pad * .3;
    for (let r = 0; r < L.rows; r++) { const ws = L.words.filter(q => q.row === r); if (!ws.length) continue; const rw = ws[ws.length - 1].x + ws[ws.length - 1].w;
      const k = smooth((sweep * (L.rows + .4) - r * .6)); const x0 = bx + (fromRight ? L.bw - rw : 0), cy = by + pad * .6 + ws[0].y + L.px * .62;
      const tilt = (hash(L.seed * 3 + r) - .5) * .04, mx = x0 + rw / 2; c.save(); c.translate(mx, cy); c.rotate(tilt); c.translate(-mx, -cy);
      stroke(c, L, x0 - pad * .55, x0 + rw + pad * .7, cy, hb, k, fromRight, paint, L.seed * 13 + r * 7); c.restore(); }
    // the words lettered on it in the world's ink
    c.font = fontOf(L.px); c.textBaseline = 'alphabetic'; c.fillStyle = spec.ink;
    for (const q of L.words) { const a = smooth((L.t - .18 - wordStart(L, q)) / .2); if (a <= .01) continue; const rw = (() => { const ws = L.words.filter(z => z.row === q.row); return ws[ws.length - 1].x + ws[ws.length - 1].w; })();
      c.globalAlpha = a; c.fillText(q.s, bx + q.x + (fromRight ? L.bw - rw : 0), by + pad * .6 + q.y + L.px * .95); L.pos[q.i] = { x: ox + q.x + (fromRight ? L.bw - rw : 0), y: oy + pad * .6 + q.y + L.px * .95 }; }
    c.globalAlpha = 1;
    // drying, then flaking: chips of the dried paint come away
    if (flake > 0) { c.globalCompositeOperation = 'destination-out'; const N = 90;
      for (let i = 0; i < N; i++) { if (hash(L.seed + i * 9.7) > flake * 1.05) continue; const fx = hash(L.seed + i * 3.1) * w, fy = hash(L.seed + i * 5.3) * h, fr = L.px * (.25 + hash(i * 1.9) * .5) * (.4 + flake);
        c.beginPath(); c.moveTo(fx, fy - fr); c.lineTo(fx + fr * .9, fy - fr * .2); c.lineTo(fx + fr * .4, fy + fr); c.lineTo(fx - fr * .8, fy + fr * .3); c.closePath(); c.fill();
        if (hash(L.seed + i * 4.4 + Math.floor(L.tl * 20)) < .08) L.motes.push({ x: ox - bx + fx, y: oy - by + fy, vx: (Math.random() - .5) * 30, vy: 10 + Math.random() * 20, life: .7 + Math.random() * .4, r: fr * .5 }); }
      c.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1 - smooth((L.tl - spec.out * .7) / (spec.out * .3)) * (L.leaving ? 1 : 0);
    g.drawImage(off, 0, 0, w * dpr, h * dpr, ox - bx, oy - by, w, h); g.globalAlpha = 1;
    for (const m of L.motes) { g.globalAlpha = Math.min(1, m.life * 1.5); g.fillStyle = paint; g.beginPath(); g.moveTo(m.x, m.y - m.r); g.lineTo(m.x + m.r, m.y); g.lineTo(m.x, m.y + m.r * .7); g.lineTo(m.x - m.r * .8, m.y); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
  }
  function drawStrung(L: Line, ox: number, oy: number) {
    const face = mix(L.tint, '#fffaf0', .62), shade = mix(L.tint, '#203448', .55), thread = mix(L.tint, '#ffffff', .25);
    g.font = fontOf(L.px); g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const pts: { x: number; y: number; a: number; w: number }[] = [];
    const m0 = L.mouth ?? { x: L.side > 0 ? ox - 10 : ox + L.bw + 10, y: oy + L.bh / 2 };
    for (const w of L.words) {
      const st = wordStart(L, w), a0 = smooth((L.t - st) / .3), wl = L.leaving ? Math.max(0, L.tl - (w.i / Math.max(1, L.words.length)) * spec.out * .45) : 0;
      const bob = Math.sin(clock * 1.7 + w.i * .9 + L.seed) * 2.6, rot = Math.sin(clock * 1.3 + w.i * 1.3) * .045 + wl * wl * 2.4;
      let x = ox + w.x, y = oy + w.y + L.px * 1.25 + bob;
      // arrival: out of the mouth, along the thread to its place; leaving: the wind takes it
      x = m0.x + (x - m0.x) * a0; y = m0.y + (y - m0.y) * a0; x += wl * wl * 260 + wl * 40; y -= wl * 30 + Math.sin(wl * 6 + w.i) * 6;
      const a = a0 * (1 - smooth(wl / (spec.out * .55))); pts.push({ x: x + w.w / 2, y: y - L.px * 1.0, a, w: w.w }); if (a <= .01) continue;
      L.pos[w.i] = { x, y }; g.save(); g.globalAlpha = a; g.translate(x + w.w / 2, y - L.px * .4); g.rotate(rot); g.translate(-(x + w.w / 2), -(y - L.px * .4));
      // a solid word: its depth in the speaker's shade, its face in a light tint, a thin dark edge
      g.fillStyle = shade; for (let d = 3; d >= 1; d--) g.fillText(w.s, x + d * .5, y + d);
      g.strokeStyle = spec.edge; g.lineWidth = Math.max(2.6, L.px * .2); g.strokeText(w.s, x, y);
      g.fillStyle = face; g.fillText(w.s, x, y);
      // the little hook from the thread to the word
      g.strokeStyle = rgba(thread, .8); g.lineWidth = 1; g.beginPath(); g.moveTo(x + w.w / 2, y - L.px * 1.05); g.lineTo(x + w.w / 2, y - L.px * .82); g.stroke();
      g.restore();
    }
    // threads of light from the mouth, one to each row, along its words' hooks, sagging between them like a kite's line (never
    // across the words: a row is reached from the side the mouth is on)
    const ta = Math.max(0, ...pts.map(p => p.a)) * (L.leaving ? 1 - smooth(L.tl / (spec.out * .5)) : 1);
    if (ta > .01 && pts.length) {
      const fromRight = m0.x > ox + L.bw / 2;
      // (bunting: each row is its own sagging line from end to end; the first is tied to the mouth round the block's side nearer
      // it, and each row hangs from the one above by its two ends, so no thread crosses a word)
      const sideX = fromRight ? ox + L.bw + L.px * .5 : ox - L.px * .5, ends: [number, number, number, number][] = [];
      for (let r = 0; r < L.rows; r++) { const row = L.words.filter(w => w.row === r).map(w => pts[w.i]).filter(p => p && p.a > .01); if (!row.length) break; ends.push([row[0].x - L.px * .55, row[0].y, row[row.length - 1].x + L.px * .55, row[row.length - 1].y]); }
      const path = () => { g.beginPath(); if (!ends.length) return;
        const e0 = ends[0], nx = fromRight ? e0[2] : e0[0], ny = fromRight ? e0[3] : e0[1];
        g.moveTo(m0.x, m0.y); g.bezierCurveTo(sideX, m0.y, sideX, ny + L.px * .4, nx, ny);
        ends.forEach((e, r) => { const row = L.words.filter(w => w.row === r).map(w => pts[w.i]).filter(p => p && p.a > .01);
          g.moveTo(e[0], e[1]); let px = e[0], py = e[1];
          // (along each word's top, sagging a little only in the gaps between words)
          for (const p of row) { const lx = p.x - p.w / 2, sag = Math.min(5, Math.abs(lx - px) * .3); g.quadraticCurveTo((px + lx) / 2, Math.max(py, p.y) + sag, lx, p.y); g.lineTo(p.x + p.w / 2, p.y); px = p.x + p.w / 2; py = p.y; }
          g.quadraticCurveTo((px + e[2]) / 2, Math.max(py, e[3]) + 4, e[2], e[3]);
          if (r > 0) { const u = ends[r - 1]; g.moveTo(u[0], u[1]); g.lineTo(e[0], e[1]); g.moveTo(u[2], u[3]); g.lineTo(e[2], e[3]); } }); };
      g.globalAlpha = ta * .45; g.strokeStyle = spec.edge; g.lineWidth = 2.4; path(); g.stroke();
      g.globalAlpha = ta * .85; g.strokeStyle = thread; g.lineWidth = 1.1; g.shadowColor = rgba(L.tint, 1); g.shadowBlur = 6; path(); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1; }
  }

  const drawn: { key: string; who: string; box: AirRect; alpha: number; kind: string }[] = [];
  function draw(avoid: AirRect[] = []) {
    const w = host.clientWidth, h = host.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); for (const L of lines.values()) layout(L); tex?.dispose(); }   // (a texture's storage is fixed at its first upload: a new size is a new texture)
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); drawn.length = 0;
    const taken: AirRect[] = [];
    // (newest last: a line is placed round those already up)
    for (const L of [...lines.values()].sort((a, b) => a.seed - b.seed)) {
      const r = place(L, [...avoid, ...L.face], taken, 1 / 30); taken.push(r);
      const ox = r.x0 + r.pad, oy = r.y0 + r.pad * .6;
      if (spec.kind === 'light') drawLight(L, ox, oy); else if (spec.kind === 'paint') drawPaint(L, ox, oy, r.pad); else drawStrung(L, ox, oy);
      L.alpha = L.leaving ? 1 - smooth(L.tl / spec.out) : smooth(L.t / .3);
      drawn.push({ key: L.key, who: L.who, box: { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 }, alpha: L.alpha, kind: L.thought ? 'thought' : 'line' });
    }
    if (tex) tex.needsUpdate = true;
  }

  return {
    canvas: cv,
    /** the drawing spec now (a treatment's data) */
    get spec() { return spec; },
    setSpec(s: AirSpec) { spec = s; for (const L of lines.values()) layout(L); },
    sync, tick, draw,
    /** lines on screen now (for the one-thing-to-read rule: a caller waits while one is up) */
    get busy() { return [...lines.values()].some(L => !L.leaving); },
    /** what was drawn in the last frame: boxes and how present each line is (tests and measures) */
    get drawn() { return drawn.slice(); },
    /** restart the newest line from its first word, held `hold` s, then leaving (a strip of frames across one line's life);
     *  the owner's later lines are not taken meanwhile */
    replay(hold?: number) { const L = [...lines.values()].filter(q => !q.thought).sort((a, b) => b.seed - a.seed)[0] ?? [...lines.values()].sort((a, b) => b.seed - a.seed)[0]; if (!L) return null;
      for (const [id, q] of lines) if (q !== L) lines.delete(id); L.t = 0; L.tl = 0; L.leaving = false; L.motes = []; L.hold = hold ?? Math.max(L.reveal + 2.2, L.reveal * 1.6); replaying = L; replayQuiet = L.hold + spec.out + 1.5; return { reveal: L.reveal, secs: L.hold, out: spec.out }; },
    lineState() { const L = replaying ?? [...lines.values()].sort((a, b) => b.seed - a.seed)[0]; return L ? { key: L.key, who: L.who, text: L.text, t: +L.t.toFixed(2), reveal: +L.reveal.toFixed(2), secs: +(L.hold ?? L.reveal + 2.2).toFixed(2), out: spec.out, leaving: L.leaving, tl: +L.tl.toFixed(2) } : null; },
    /** the lettering's measured x-height (px) and up to `n` sample points, spread over the newest line's words: a point inside a
     *  letter's stroke (f), and the point just outside that stroke (o: what the eye sets the letter against: its edge, glow or
     *  paint over the world) */
    samples(n = 10) {
      const out: { fx: number; fy: number; ox: number; oy: number }[] = [], live = [...lines.values()].filter(L => !L.leaving && L.t > L.reveal); if (!live.length) return { xHeight: 0, points: out };
      const L = live.sort((a, b) => b.seed - a.seed)[0];
      g.font = fontOf(L.px); const xh = g.measureText('x').actualBoundingBoxAscent;
      const t = document.createElement('canvas'), tg = t.getContext('2d', { willReadFrequently: true })!;
      const words = L.words.filter(w => w.s.replace(/[^A-Za-z]/g, '').length > 1 && L.pos[w.i]);
      for (let i = 0; i < words.length * 3 && out.length < n; i++) {
        const w = words[i % words.length], at = L.pos[w.i]!; t.width = Math.ceil(w.w + 8); t.height = Math.ceil(L.px * 1.6); tg.font = fontOf(L.px); tg.textBaseline = 'alphabetic'; tg.fillStyle = '#fff'; tg.fillText(w.s, 4, L.px * 1.2);
        const im = tg.getImageData(0, 0, t.width, t.height).data, A = (x: number, y: number) => x < 0 || y < 0 || x >= t.width || y >= t.height ? 0 : im[(y * t.width + x) * 4 + 3];
        const pts: [number, number][] = []; for (let y = 1; y < t.height - 1; y++) for (let x = 1; x < t.width - 1; x++) if (A(x, y) >= 250 && A(x - 1, y) >= 250 && A(x + 1, y) >= 250 && A(x, y - 1) >= 250 && A(x, y + 1) >= 250) pts.push([x, y]);
        if (!pts.length) continue; const p = pts[Math.floor(hash(i * 7.7 + 1) * pts.length)];
        // out of the stroke the shortest way, then one more pixel
        let best: [number, number] | null = null, bd = 99;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k < 12; k++) if (A(p[0] + dx * k, p[1] + dy * k) === 0) { if (k < bd) { bd = k; best = [p[0] + dx * (k + 1), p[1] + dy * (k + 1)]; } break; }
        if (!best) continue;
        const sx = at.x - 4, sy = at.y - L.px * 1.2;
        out.push({ fx: Math.round(sx + p[0]), fy: Math.round(sy + p[1]), ox: Math.round(sx + best[0]), oy: Math.round(sy + best[1]) });
      }
      return { xHeight: +xh.toFixed(1), points: out };
    },
    /** hide or show the layer (a measure reads the world behind it) */
    set hidden(on: boolean) { cv.style.visibility = on ? 'hidden' : ''; if (quad) quad.visible = !on; },
    dispose() { cv.remove(); if (quad) { quad.removeFromParent(); (quad.material as T.Material).dispose(); quad.geometry.dispose(); tex?.dispose(); } },
  };
}
export type AirLetters = ReturnType<typeof createAirLetters>;
