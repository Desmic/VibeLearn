import * as T from 'three';
import { letterWord } from './hand';   // (task SB3)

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
/** a box on screen the lettering keeps off. `movingFace`: a held line that this box comes over is placed again at once.
 *  `ease`: (task SW1) a held line this box comes over glides to its new place instead of jumping there (ground taken by
 *  something that opens under it, so the line is seen to step aside) */
/** ... `stay`: (task SW3) something being read: a line placed or moved while this box stands keeps its place until it ends, however its
 *  speaker or the lens moves, unless something it may not cover comes under it. `soft`: a line that keeps its place may stand over this (a body, not a face) */
export interface AirRect { x0: number; y0: number; x1: number; y1: number; movingFace?: boolean; ease?: boolean; stay?: boolean; soft?: boolean }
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
  /** Maximum arrival time in seconds for a painted action that can already be pressed. */
  actionReveal?: number;
  /** (task P1-H2b) the reader's pace: a line needs `base` s plus `perWord` s a word fully drawn; it arrives quickly (its last word
   *  inked within a third of that, never later than `arriveMax` s) and is owed that time before it may go (`owed`), at most `cap` s
   *  after it arrived. `shot`: a line with no more than this many s of reading left when the shot changes goes with its shot.
   *  Absent: the old pace (a voiced line's reveal takes `voicedShare` of its voice) */
  read?: { base: number; perWord: number; arriveMax: number; cap: number; shot?: number };
  /** seconds a line takes to leave */
  out: number;
  /** the dark edge (light, strung) and the ink (paint) */
  edge: string; ink: string;
  /** screen corners the lettering keeps off (px from the edge): top right (the pause mark), bottom left (the thumb) */
  keepOff: { topRight: [number, number]; bottomLeft: [number, number] };
  /** (task P1-H2) the world's display face, for its own labels and sign text, and their fill and edge */
  labelFace?: AirFace; labelFill?: string; labelEdge?: string;
  /** (task P1-H2) a thought keeps out of the middle third of the view (where the player looks; the old thought bubble's rule) */
  thoughtOffMid?: boolean;
}
export interface AirLineIn { key: string; who: string; text: string; tint: string; at: (() => T.Vector3 | null) | null; face: AirRect[]; len: number; voiced: boolean; thought?: boolean;
  /** (task P1-H2) the line's choices: each painted as its own stroke under the line, by the same speaker; their boxes on screen
   *  come back in `drawn` (the owner lays its touch targets over them) */
  choices?: string[];
  /** 'line' (said: paint), 'label' (the world's own lettering: the display face, no stroke), 'bells' (rows each with a bell, lit
   *  or not: `lit`); rows of a label are split at '\n' */
  style?: 'line' | 'label' | 'bells'; lit?: boolean[];
  /** a fixed place on screen (its centre, px) instead of beside a speaker: the line goes where the thing it belongs to is drawn */
  pin?: (() => { x: number; y: number; /** (task SB3) which side of its speaker the line stands on (-1: the brush sweeps leftward from them), and how far
   *  the stroke reaches past the words on the speaker's side: to the picture's edge and out of it, for one who is not in the picture */ side?: number; bleed?: number; /** how much of it is there now (0 … 1): a line sent far fades out, and in again where it goes */ dim?: number } | null) | null;
  /** (task SB3) this share of the widest a line may be (its owner knows the room by its speaker is narrow) */
  wide?: number;
  /** a thing to touch (the one action): its paint breathes a little gold light round it, as a word in reach does */
  touch?: boolean;
  /** (task SW1) which way across the screen the speaker faces now: -1 left, +1 right, 0 toward or away from the eye. A line
   *  sits on the side they face away from, so it never fills the room in front of their face */
  facing?: (() => number) | null }

interface Word { s: string; w: number; x: number; y: number; row: number; i: number }
interface Choice { s: string; w: number; x: number; y: number }
interface Line {
  key: string; who: string; text: string; tint: string; at: (() => T.Vector3 | null) | null; face: AirRect[]; thought: boolean;
  t: number; reveal: number; tl: number; leaving: boolean; hold: number | null; seed: number;
  /** (task P1-H2b) seconds it needs fully drawn (reading), seconds it has been fully drawn, and its voice's length */
  need: number; fullFor: number; len: number;
  px: number; words: Word[]; bw: number; bh: number; rows: number;
  x: number; y: number; placed: boolean; side: number; mouth: { x: number; y: number } | null;
  motes: { x: number; y: number; vx: number; vy: number; life: number; r: number }[]; alpha: number;
  /** where the speaker's point was when the line was placed (a line is placed once and holds still: it moves only when its
   *  speaker has moved far on screen) */
  ax: number; ay: number;
  style: 'line' | 'label' | 'bells'; lit: boolean[]; touch: boolean; pin: AirLineIn['pin'] | null; choices: Choice[];   // (task SB3: the pin's type)
  /** (task SB3) px the stroke runs on past the words, on the side it sweeps from */
  bleed: number; dim: number;
  /** the choices' boxes on screen in the last frame drawn */
  crects: AirRect[];
  /** paint: the line's stroke, painted once (it holds still) and revealed, held and dried by slices */
  cache: { cv: HTMLCanvasElement; w: number; h: number; d: number; rows: { y0: number; y1: number; x0: number; x1: number }[] } | null;
  /** where each word was lettered last frame (its baseline's left end, screen px) */
  pos: ({ x: number; y: number } | null)[];
  /** (task SW1) which way the speaker faces on screen (see AirLineIn) */
  facing: (() => number) | null;
  /** (task SW1) a glide to a new place: where it was drawn when the glide began (block's top-left) and when (the clock); -1: none */
  gx: number; gy: number; gt: number;
  /** (task SW1) its width's share of the widest a line may be (narrowed when the room by its speaker is narrow) */
  wk: number;
  /** (task SW1) when its other width was last tried (twice a second at most: placing is the speech layer's dearest part) */
  wt: number;
  /** where it was drawn last frame (block's top-left) */
  dx: number; dy: number;
  /** (task SW2) the speaker's point last frame (a jump is a change of shot), and: read, and gone with its shot (not brought back) */
  sx: number; sy: number; done: boolean;
  /** (task SW3) placed clear of something being read: it keeps its place (AirRect.stay) */
  stay: boolean;
  /** its owner still asks for it */
  owned: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** (task SW1) seconds a line takes to glide aside when ground is taken under it */
const GLIDE = .45;
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function mix(a: string, b: string, k: number) { const A = new T.Color(a), B = new T.Color(b); return '#' + A.lerp(B, k).getHexString(); }
function rgba(c: string, a: number) { const C = new T.Color(c); return `rgba(${(C.r * 255) | 0},${(C.g * 255) | 0},${(C.b * 255) | 0},${a.toFixed(3)})`; }

/** one row's stroke of paint, painted once into the line's own canvas: the brush lands loaded (a round, thick, deeper-coloured
 *  start on the speaker's side), drags along the words with a wavering edge, its bristles laying slightly different shades of
 *  the speaker's colour, and runs dry at the far end, where the bristles part and break off one by one and the scene shows
 *  between them. Nothing reaches past the row's own end (no tail). (task SW1: exported, so other lettering of the game's hand
 *  can stand on the same paint) */
export function paintRow(c: CanvasRenderingContext2D, tint: string, x0: number, x1: number, cy: number, hb: number, fromRight: boolean, seed: number) {
  const len = x1 - x0; if (len < 4) return;
  const dir = fromRight ? -1 : 1, start = fromRight ? x1 : x0, n = Math.max(12, Math.ceil(len / 3));
  const ph = [0, 1, 2, 3, 4, 5].map(i => hash(seed + i) * 6.283);
  // (where the paint runs dry: the last stretch, about one letter and a half, never under more than the last letter's half)
  const dryU = 1 - Math.min(.32, (hb * 1.1) / len);
  const wob = (u: number, a: number, b: number) => hb * (.06 * Math.sin(u * len / (hb * 1.9) + a) + .03 * Math.sin(u * len / (hb * .55) + b));
  // the brush's width along the stroke: lands round, swells a little just after, drags thinner to the end
  const half = (u: number) => hb / 2 * (.62 + .38 * Math.sqrt(clamp01(u * len / (hb * .5)))) * (1.08 - .3 * Math.pow(u, 1.4) + .07 * Math.exp(-((u * len / hb - .9) ** 2)));
  const loaded = mix(tint, '#0e2a2e', .16), base = mix(tint, '#f4ead6', .4), light = mix(tint, '#fffaf0', .6), deep = mix(base, loaded, .4);
  const at = (u: number) => start + dir * u * len;
  // the body: a solid sweep from the landing to where it runs dry, its colour drying from loaded to light along it
  const grad = c.createLinearGradient(at(0), 0, at(1), 0); grad.addColorStop(0, loaded); grad.addColorStop(.18, base); grad.addColorStop(1, mix(base, light, .45));
  // (task UI1, UI1-R16) the body gives out bristle by bristle, each lane at its own point before `dryU`, and that lane's own bristle carries on from
  // there: it ended in one straight cut, plain to see on a tall stroke
  const NB = 13, gone = Array.from({ length: NB }, (_, k) => dryU - (1 - dryU) * (.05 + .4 * hash(seed + 131 + k * 4.3) + .45 * Math.pow(Math.abs(k / (NB - 1) * 2 - 1), 4)));   // (task UI1, UI1-R26: the outermost first)
  c.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / n * gone[0]; c.lineTo(at(u), cy - half(u) + wob(u, ph[0], ph[1])); }   // (task UI1)
  gone.forEach((u, k) => { for (const f of [k / NB, (k + 1) / NB]) c.lineTo(at(u), cy + (f * 2 - 1) * half(u) + wob(u, ph[0], ph[1]) * (1 - f) + wob(u, ph[2], ph[3]) * f); });   // (task UI1)
  for (let i = n; i >= 0; i--) { const u = i / n * gone[NB - 1]; c.lineTo(at(u), cy + half(u) + wob(u, ph[2], ph[3])); }   // (task UI1)
  // (the landing: the brush's round heel)
  c.closePath(); c.fillStyle = grad; c.fill();
  c.beginPath(); c.ellipse(at(0) + dir * half(0) * .55, cy + wob(0, ph[4], ph[5]) * .5, half(0) * .7, half(0) * 1.02, 0, 0, 7); c.fill();
  // the wet edge: as gouache dries its pigment gathers at the stroke's rim, a shade deeper there than inside
  for (const sgn of [-1, 1]) { c.strokeStyle = rgba(loaded, .34); c.lineWidth = 1.3; c.beginPath();
    for (let i = 2; i <= n * .92; i++) { const u = i / n * gone[sgn < 0 ? 0 : NB - 1] /* (task UI1) */; c.lineTo(at(u), cy + sgn * (half(u) - .6) + wob(u, sgn < 0 ? ph[0] : ph[2], sgn < 0 ? ph[1] : ph[3])); } c.stroke(); }
  // broad, soft unevenness of the paint's load (lighter where the brush skipped, deeper where it pressed)
  for (let k = 0; k < 4; k++) { const u = .15 + hash(seed + 91 + k) * .7 * dryU, r = hb * (.5 + hash(seed + 95 + k) * .5), x = at(u), y = cy + (hash(seed + 99 + k) - .5) * hb * .35;
    const rg = c.createRadialGradient(x, y, 0, x, y, r * 1.6); rg.addColorStop(0, rgba(k % 2 ? light : deep, .2)); rg.addColorStop(1, rgba(k % 2 ? light : deep, 0));
    c.fillStyle = rg; c.beginPath(); c.ellipse(x, y, r * 1.6, Math.min(r, half(u)), 0, 0, 7); c.fill(); }
  // the bristles: lines along the stroke across its width, each its own shade; past `dryU` each runs on alone and breaks off
  // at its own point (dry brush: the scene shows between them); the middle ones, under the letters, run longest
  c.lineCap = 'round';   // (task UI1: NB is above, with the body)
  for (let k = 0; k < NB; k++) {
    const f = (k + .5) / NB, mid = 1 - Math.abs(f - .5) * 2, r1 = hash(seed + 11 + k * 3.7), r2 = hash(seed + 23 + k * 5.1);
    const endU = Math.min(1, dryU + (1 - dryU) * (.25 + .75 * Math.max(r1, mid * .9))), from = dryU * (.55 + r2 * .35);
    const shade = r2 < .35 ? deep : r2 < .7 ? base : light;   // (under the letters never as deep as the landing: the ink reads on every shade)
    c.strokeStyle = rgba(shade, .38 + r1 * .3); c.lineWidth = hb / NB * (1.5 + r2 * .9); c.beginPath();
    for (let i = 0; i <= 10; i++) { const u = from + (endU - from) * i / 10; c.lineTo(at(u), cy + (f - .5) * 2 * half(Math.min(u, dryU)) * .96 + wob(u, ph[0] + k, ph[3])); }
    c.stroke();
    // (and in the dry stretch the same bristle carries its paint on, solid, so the parting shows only between bristles)
    c.strokeStyle = rgba(mix(base, light, r1 * .6), .92); c.lineWidth = hb / NB * (1.05 + r2 * .5); c.beginPath();
    // (task UI1, UI1-R26) it starts well back in its own lane of the body, on that lane's line, and takes its own way only once it is out of it: no holes between
    for (let i = 0; i <= 10; i++) { const a = gone[k] - hb * .45 / len, u = a + (endU - a) * i / 10, own = clamp01((u - gone[k]) / Math.max(.01, (endU - gone[k]) * .6)), lane = wob(u, ph[0], ph[1]) * (1 - f) + wob(u, ph[2], ph[3]) * f;   // (task UI1)
      c.lineTo(at(u), cy + (f - .5) * 2 * half(Math.min(u, dryU)) * (1 - .04 * own - Math.max(0, u - dryU) * .6) + lane * (1 - own) + wob(u, ph[0] + k, ph[3]) * own); }   // (task UI1)
    c.stroke();
  }
  // streaks of a lighter and a deeper shade through the body (the colour varies inside it, as a brush lays it)
  for (let k = 0; k < 9; k++) { const r = hash(seed + 61 + k * 2.3), y = cy + (hash(seed + 71 + k) - .5) * hb * .8, a = .04 + r * .3, b = Math.min(dryU, a + .25 + hash(seed + 81 + k) * .5);
    c.strokeStyle = k % 2 ? rgba('#ffffff', .13 + r * .1) : rgba(deep, .12 + r * .1); c.lineWidth = .8 + r * 1.6; c.beginPath(); c.moveTo(at(a), y); c.lineTo(at(b), y + (r - .5) * 2); c.stroke(); }
}
export function createAirLetters(host: HTMLElement, camera: T.Camera, spec0: AirSpec, opts: { mode: 'page' | 'canvas'; scene?: T.Scene }) {
  let spec = spec0;
  const cv = document.createElement('canvas'); cv.className = 'air-letters'; const g = cv.getContext('2d')!;
  let dpr = 1, W = 0, H = 0;
  const mask = document.createElement('canvas'), mg = mask.getContext('2d')!;   // (a row of paint being swept out or drying)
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
  const lines = new Map<string, Line>(), readTexts = new Set<string>(); let seq = 0, clock = 0, replaying: Line | null = null, replayQuiet = 0;
  const fontOf = (px: number, f: AirFace = spec.face) => `${f.weight} ${px.toFixed(1)}px "${f.family}", "Segoe Print", Georgia, serif`;   // (task SB3: Segoe Print, a hand that has the Cyrillic letters, where the system has it)
  const faceOf = (L: Line) => L.style !== 'line' && spec.labelFace ? spec.labelFace : spec.face;
  const xRatio = new Map<string, number>();
  const xr = (f: AirFace = spec.face) => { const k = f.family; let r = xRatio.get(k); if (r === undefined) { g.font = fontOf(100, f); const m = g.measureText('x'); r = (m.actualBoundingBoxAscent || 48) / 100; if (document.fonts.check(fontOf(20, f))) xRatio.set(k, r); } return r; };
  const v = new T.Vector3();
  const project = (p: T.Vector3) => { v.copy(p).project(camera); return { x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H, behind: v.z > 1 }; };

  const layout = (L: Line) => {
    const scale = L.style === 'line' && !L.touch ? T.MathUtils.clamp(H / 640, 1, 1.7) : 1;
    const face = faceOf(L), tall = H > W, px = scale * (tall ? spec.xHeightTall : spec.xHeight) * (L.thought ? spec.thoughtScale : 1) / xr(face);
    g.font = fontOf(px, face); L.px = px;
    const kind = L.style === 'line' ? spec.kind : 'light';
    const strung = kind === 'strung', space = g.measureText(' ').width * (strung ? 1.6 : kind === 'light' ? 1.25 : 1), maxW = Math.min(spec.maxWpx * scale, W * (tall ? spec.maxWTall : spec.maxW)) * (L.thought ? .8 : 1) * L.wk;
    const lh = px * (kind === 'paint' ? 1.3 : strung ? 1.95 : 1.22), indent = L.style === 'bells' ? px * 1.15 : 0;
    const words: Word[] = []; let x = indent, row = 0, bw = 0, i = 0;
    // (a label's or the bells' rows break where its text does; any row also wraps at the width)
    L.text.split('\n').forEach((para, pi) => { if (pi > 0) { row++; x = indent; }
      const ps = para.split(/\s+/).filter(Boolean), at = L.style === 'line' ? breaks(para, ps.map(s => g.measureText(s).width), space, maxW) : null;   // (task SB3)
      ps.forEach((s, si) => { const w = g.measureText(s).width; if (at ? at.has(si) : x > indent && x + w > maxW) { row++; x = indent; } words.push({ s, w, x, y: row * lh, row, i: i++ }); x += w + space; bw = Math.max(bw, x - space); }); });
    // each row centred in the block (paint: flush to the speaker's side, as a stroke sweeps out from them; bells: flush left)
    const rows = row + 1; for (let r = 0; r < rows; r++) { const ws = words.filter(q => q.row === r), rw = ws.length ? ws[ws.length - 1].x + ws[ws.length - 1].w : 0; if (kind !== 'paint' && L.style !== 'bells') for (const q of ws) q.x += (bw - rw) / 2; }
    // the choices: one stroke each under the line, a little apart from it and from each other (touch targets: 44 px apart at least)
    let bh = kind === 'paint' ? (rows - 1) * lh + px * 1.22 : rows * lh;
    L.choices = (L.choices.length ? L.choices.map(c => c.s) : []).map((s, k) => { const w = g.measureText(s).width; bw = Math.max(bw, w); return { s, w, x: 0, y: bh + px * .55 + k * Math.max(lh * 1.25, 44) }; });
    if (L.choices.length) bh = L.choices[L.choices.length - 1].y + px * 1.22;
    L.words = words; L.bw = bw; L.bh = bh; L.rows = rows; L.cache = null;
  };
  /** (task SB3) where a spoken line breaks: in as few rows as it needs, the rows near one length, sooner after a comma or a stop than in the middle
   *  of a phrase, and never with one word left over on its own (greedy rows left "else." alone). The indices of the words that begin a row */
  function breaks(text: string, widths: number[], space: number, maxW: number): Set<number> {
    const n = widths.length, sum = [0]; widths.forEach((w, i) => sum.push(sum[i] + w)); const wide = (a: number, b: number) => sum[b] - sum[a] + space * (b - a - 1), out = new Set<number>();
    let rows = 1; for (let i = 0, a = 0; i < n; i++) if (i > a && wide(a, i + 1) > maxW) { rows++; a = i; }
    if (rows < 2) return out;
    const ws = text.split(/\s+/).filter(Boolean), mean = wide(0, n) / rows, best: number[][] = [], from: number[][] = [];
    for (let r = 0; r <= rows; r++) { best.push(new Array(n + 1).fill(1e9)); from.push(new Array(n + 1).fill(0)); } best[0][0] = 0;
    for (let r = 1; r <= rows; r++) for (let b = r; b <= n; b++) for (let a = r - 1; a < b; a++) { const w = wide(a, b); if (best[r - 1][a] > 1e8 || (w > maxW && b > a + 1)) continue;
      const c = best[r - 1][a] + ((w - mean) / mean) ** 2 + (b === a + 1 ? .5 : 0) - (b < n && /[.!?…,;:]["”’]?$/.test(ws[b - 1]) ? .22 : 0); if (c < best[r][b]) { best[r][b] = c; from[r][b] = a; } }
    for (let r = rows, b = n; r > 1; r--) { b = from[r][b]; out.add(b); } return out;
  }
  const needOf = (text: string) => spec.read ? spec.read.base + spec.read.perWord * text.split(/\s+/).filter(Boolean).length : 0;
  // (task P1-H2b, with a reader's pace: the last word is inked (its start plus a 0.4 s fade-in) within a third of the reading time,
  // never later than `arriveMax`; the brush may still be sweeping)
  const revealOf = (L: Line, len: number, voiced: boolean) => spec.read ? Math.max(0, (Math.min(spec.read.arriveMax, needOf(L.text) / 3) - .4) / .92)
    : Math.max(.35, voiced ? len * spec.voicedShare : L.text.length * spec.perChar);

  /** this frame's lines from their owner: new ones arrive, gone ones leave */
  function sync(input: AirLineIn[]) {
    if (replaying || replayQuiet > 0) return;
    const seen = new Set<string>();
    for (const q of input) {
      const id = q.key + '|' + q.text + (q.choices?.length ? '|' + q.choices.join('|') : '') + (q.lit ? '|' + q.lit.map(Number).join('') : ''); seen.add(id);
      let L = lines.get(id);
      if (!L) {
        L = { key: q.key, who: q.who, text: q.text, tint: q.tint, at: q.at, face: q.face, thought: !!q.thought, t: 0, reveal: 0, tl: 0, leaving: false, hold: null, seed: ++seq, need: needOf(q.text), fullFor: 0, len: q.voiced ? q.len : 0, px: 0, words: [], bw: 0, bh: 0, rows: 1, x: 0, y: 0, placed: false, side: 0, mouth: null, motes: [], alpha: 0, pos: [], ax: 0, ay: 0, cache: null, style: q.style ?? 'line', lit: q.lit ?? [], touch: !!q.touch, pin: q.pin ?? null, choices: (q.choices ?? []).map(s => ({ s, w: 0, x: 0, y: 0 })), crects: [], bleed: 0, dim: 1 /* (task SB3) */, facing: q.facing ?? null, gx: 0, gy: 0, gt: -1, dx: 0, dy: 0, wk: q.wide ?? 1 /* (task SB3) */, wt: -9, sx: 0, sy: 0, done: false, stay: false, owned: true };
        layout(L); L.reveal = revealOf(L, q.len, q.voiced); lines.set(id, L);
      } else { L.owned = true; L.at = q.at; L.face = q.face; L.pin = q.pin ?? null; L.facing = q.facing ?? null; if (L.leaving && !L.done) { L.leaving = false; L.tl = 0; } }
    }
    for (const [id, L] of lines) if (!seen.has(id)) {
      L.owned = false;
      // A fading sentence must not displace the same speaker's next line after a cut.
      if (L.who && L.len && !L.thought && input.some(q => q.voiced && !q.thought && q.who === L.who)) {
        lines.delete(id); continue;
      }
      if (L.leaving) continue;
      // The target has moved or gone. Never fade an old instruction over the next usable one.
      if (L.touch && L.pin) lines.delete(id);
      else { L.leaving = true; L.tl = 0; }
    }
  }
  function tick(dt: number) {
    clock += dt; if (replayQuiet > 0) replayQuiet -= dt;
    for (const [id, L] of lines) {
      L.t += dt; if (L.hold !== null && !L.leaving && L.t >= L.hold) { L.leaving = true; L.tl = 0; }
      if (!L.leaving && fullNow(L)) { L.fullFor += dt; if (L.need && L.fullFor >= L.need) readTexts.add(L.text); }
      if (L.leaving) { L.tl += dt; if (L.tl > spec.out + .6 && !(L.done && L.owned)) { lines.delete(id); if (replaying === L) replaying = null; } }
      for (const m of L.motes) { m.life -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += (spec.kind === 'paint' ? 60 : -8) * dt; }
      L.motes = L.motes.filter(m => m.life > 0);
    }
  }

  // ── placement: beside the speaker, whole on screen, off the given boxes ──
  const overlaps = (a: AirRect, b: AirRect) => a.x1 > b.x0 && a.x0 < b.x1 && a.y1 > b.y0 && a.y0 < b.y1;
  const area = (a: AirRect, b: AirRect) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  let trying = false;   // (task SW1: placing a line again at its other width)
  function place(L: Line, avoid: AirRect[], taken: AirRect[], dt: number): AirRect & { padX: number; padY: number } {
    // (the block round the words: paint is sized to the words and no wider, its stroke a little past them each side)
    const kind = L.style === 'line' ? spec.kind : 'light';
    const padX = kind === 'paint' ? L.px * .36 : kind === 'strung' ? L.px * .5 : L.px * .3;
    const padY = kind === 'paint' ? L.px * .06 : kind === 'strung' ? L.px * .3 : L.px * .18;
    const bw = L.bw + padX * 2, bh = L.bh + padY * 2, gp = spec.gap * (L.thought ? .7 : 1);
    const pp = L.pin?.();
    if (pp) { L.dim = pp.dim ?? 1; const sd = pp.side ?? L.side, bl = pp.bleed ?? 0; if (sd !== L.side || Math.abs(bl - L.bleed) > 1) { L.side = sd; L.bleed = bl; L.cache = null; }   // (task SB3)
      L.x = Math.min(W - 6 - bw, Math.max(6, pp.x - bw / 2)); L.y = Math.min(H - 6 - bh, Math.max(6, pp.y - bh / 2)); L.placed = true; L.mouth = null; return { x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh, padX, padY }; }
    // Keep the entire stroke inside the picture, even when faces occupy both corners.
    const spoken = L.len > 0 && L.style === 'line' && !L.thought;
    const inset = spoken ? Math.max(12, L.px * .6) : 6;
    const bar = spoken && host.classList.contains('cutscene') ? H * .075 + inset : inset;
    const a = L.at?.(); let P = a ? project(a) : null;
    let off = !P || P.behind || P.x < 0 || P.x > W || P.y < 0 || P.y > H;
    // (task SW1) a close shot: the speaker's point (the top of the head) can be out of the top of the picture while the face is
    // in it; the face is where the line belongs then, not a corner
    const faceIn = L.face.find(b => { const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2; return x > 0 && x < W && y > 0 && y < H; });
    if (off && P && !P.behind && faceIn) { off = false; P = { x: Math.min(W, Math.max(0, P.x)), y: Math.max(faceIn.y0, Math.min(H, P.y)), behind: false }; }
    // (task SW1) near: the face fills a good part of the picture's height
    const near = !!faceIn && faceIn.y1 - faceIn.y0 > H * .18;
    if (P && P.behind) P = { x: W - P.x, y: H * .3, behind: true };
    const ax = P ? Math.min(W - 4, Math.max(4, P.x)) : W / 2, ay = P ? Math.min(H - 4, Math.max(4, P.y)) : H * .3;
    L.mouth = P && !off ? { x: P.x, y: P.y } : null;
    // placed once, then held still while it is read: only a speaker who has moved far on screen takes the line along
    // (P1-H2: a speaker who has moved more than a little takes the line along at once, whole, so it never stays where it now
    // covers someone: 5% of the view's width, 36 px at least)
    // (task SW1: a graze on eased ground, a few px of a corner, keeps it held: it does not chase a wheel's piece swinging by)
    const graze = Math.min(300, bw * bh * .03);
    // (task SW2: a shot changed as a line that had been read was about to go, and it stood up whole at the speaker's new place for a
    // moment and dried there, so it read as the line being written a second time) a line that has been read, or all but, goes with the
    // shot it was read in; one on its way out within a shot is never placed again: it dries where it was read
    const cut = L.placed && Math.hypot(ax - L.sx, ay - L.sy) > W * .12; L.sx = ax; L.sy = ay;
    if (cut && spoken && !L.choices.length && !!spec.read && (L.leaving || !owes(L) || (fullNow(L) && Math.max(L.len - L.t, L.need - L.fullFor) <= (spec.read.shot ?? 0)))) { L.done = true; L.leaving = true; L.tl = Math.max(L.tl, spec.out); }
    if (L.placed && L.leaving) return { x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh, padX, padY };
    if (L.placed && L.y >= bar && L.y + bh <= H - bar && (L.stay || Math.hypot(ax - L.ax, ay - L.ay) < Math.max(36, W * .05))) {
      const held = { x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh, padX, padY };
      if (!taken.some(q => area(held, q) > 0) && !avoid.some(q => q.movingFace && !(L.stay && q.soft) && area(held, q) > (q.ease ? graze : 0))) return held;
    }
    // (task SW1) ground taken under a line already up (the wheel opening round its speaker): it glides aside, not pops
    const pushed = L.placed && avoid.some(q => q.ease && area({ x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh }, q) > graze);
    const facing = L.facing?.() ?? 0, front = Math.abs(facing) > .3 ? Math.sign(facing) : 0;
    const [trW, trH] = spec.keepOff.topRight, [blW, blH] = spec.keepOff.bottomLeft;
    const corners: AirRect[] = [{ x0: W - trW, y0: 0, x1: W, y1: trH }, { x0: 0, y0: H - blH, x1: blW, y1: H }];
    // candidates (block's top-left): beside the head on either side, above it, level with it
    const C: [number, number, number][] = [
      [ax + gp, ay - bh - gp * .2, 1], [ax - gp - bw, ay - bh - gp * .2, -1], [ax - bw / 2, ay - bh - gp, 0],
      [ax + gp * 1.4, ay - bh * .5, 1], [ax - gp * 1.4 - bw, ay - bh * .5, -1], [ax - bw / 2, ay + gp * 2.2, 0]];
    if (spoken) {
      // A long lens can project the crown above the picture. Try the closest clear row over the eyes.
      for (const box of L.face) {
        const mx = (box.x0 + box.x1) / 2;
        const above = Math.max(bar, box.y0 - bh - gp), below = box.y1 + gp;
        C.unshift([mx - bw / 2, above, 0], [mx - bw / 2, below, 0],
          [box.x1 + gp, box.y0, 1], [box.x0 - gp - bw, box.y0, -1],
          // (task SW1) beside the chin, on either side, and under it, a little to the back of the head
          [box.x1 + gp, box.y1 - bh * .4, 1], [box.x0 - gp - bw, box.y1 - bh * .4, -1],
          [mx - bw / 2 - front * bw * .3, below, -front]);
        // A foreground shoulder can block one end of a long line. Slide along the
        // speaker's row before resorting to an unconnected corner of the frame.
        for (const q of avoid) {
          if (q.x1 < mx && q.x1 + gp + bw <= W - inset)
            C.push([q.x1 + gp, above, 1], [q.x1 + gp, below, 1]);
          if (q.x0 > mx && q.x0 - gp - bw >= inset)
            C.push([q.x0 - gp - bw, above, -1], [q.x0 - gp - bw, below, -1]);
        }
      }
      C.unshift([Math.max(inset, Math.min(W - inset - bw, ax - bw / 2)), Math.max(bar, ay - bh - gp), 0]);
    }
    // (a thought kept out of the middle third: it may also go just above or below that third, over its thinker)
    const mid: AirRect | null = L.thought && spec.thoughtOffMid ? { x0: W / 3, y0: H / 3, x1: W * 2 / 3, y1: H * 2 / 3 } : null;
    if (mid) for (const y of [H / 3 - bh - 4, H * 2 / 3 + 4, H / 3 - bh * 2 - 10]) C.push([ax - bw / 2, y, 0], [6, y, -1], [W - 6 - bw, y, 1]);
    if (mid) C.push([W / 3 - bw - 4, ay - bh / 2, -1], [W * 2 / 3 + 4, ay - bh / 2, 1]);
    // A fixed button can arrive mid-sentence. Also try the nearest clear row on either side of it.
    for (const q of taken) for (const y of [q.y0 - bh - 6, q.y1 + 6]) C.push([ax - bw / 2, y, 0]);
    // Leave room for the next step so small movements do not shift a line repeatedly.
    const crowd = avoid.some(q => q.movingFace);
    if (crowd) {
      // With a word above a face and Zip below, the nearest clear row can be beyond either obstacle.
      for (const q of avoid) C.push([ax - bw / 2, q.y0 - bh - 10, 0], [ax - bw / 2, q.y1 + 10, 0]);
      // During a camera turn the free space can be diagonally across from the speaker.
      for (const y of [6, H - bh - 6]) C.push([6, y, -1], [(W - bw) / 2, y, 0], [W - bw - 6, y, 1]);
    }
    let best = C[0], bs = 1e18;
    for (const c of C) {
      let x = c[0], y = c[1]; const cx = Math.min(W - inset - bw, Math.max(inset, x)), cy = Math.min(H - bar - bh, Math.max(bar, y));
      const r = { x0: cx, y0: cy, x1: cx + bw, y1: cy + bh };
      let s = Math.hypot(cx - x, cy - y) * 3 + Math.abs(cy + bh / 2 - ay) * .15 + Math.abs(cx + bw / 2 - ax) * .1;
      // (task SW1) near its speaker: how far the speaker's point is from the line's nearest edge (a wide line beside the head is as
      // near as one over it)
      if (spoken) s += Math.hypot(Math.max(cx, Math.min(cx + bw, ax)) - ax, Math.max(cy, Math.min(cy + bh, ay)) - ay) * 1.5 + Math.hypot(cx + bw / 2 - ax, cy + bh / 2 - ay) * .25;
      // (task SW1) on the side the speaker faces away from (the room in front of the face stays open), and in a close shot under
      // the face, never over it
      // (the side the block actually stands on from the speaker's point, whatever the candidate was made from)
      const gs = cx + bw / 2 - ax > bw * .3 ? 1 : cx + bw / 2 - ax < -bw * .3 ? -1 : 0;
      if (front && !off) s += gs === front ? 140 * Math.abs(facing) : gs === 0 ? 45 * Math.abs(facing) : 0;
      if (near && faceIn && cy + bh / 2 < (faceIn.y0 + faceIn.y1) / 2) s += 160;
      for (const q of avoid) s += area(r, q) * (q.movingFace ? 160 : 40);
      for (const q of taken) s += area(r, q) * (crowd ? 160 : 40);
      for (const q of corners) s += area(r, q) * 8;
      if (mid) s += area(r, mid) * 400;
      if (L.placed && c[2] === L.side) s -= 60;   // stays on its side: no flipping as the view turns
      if (off) s += c[2] === 0 ? 0 : 200;   // (an off-screen speaker: drift in from their side, centred on it)
      x = cx; y = cy; if (s < bs) { bs = s; best = [x, y, c[2]]; }
    }
    // (task SW1) the best place is far from the speaker (the room by them is narrower than the line, as beside an open wheel): the
    // line is laid out at its other width (narrower, in more rows, or back to full) and placed again; kept so if that brings it nearer
    const far = (bx: number, by: number, w: number, h: number) => Math.hypot(Math.max(bx, Math.min(bx + w, ax)) - ax, Math.max(by, Math.min(by + h, ay)) - ay);
    if (spoken && !off && !pp && !trying && clock - L.wt > .5 && !L.choices.length && L.words.length > 3 && far(best[0], best[1], bw, bh) > Math.max(70, H * .2)) {
      const was = { x: L.x, y: L.y, side: L.side, ax: L.ax, ay: L.ay, placed: L.placed, gx: L.gx, gy: L.gy, gt: L.gt, wk: L.wk };
      L.wt = clock; L.wk = L.wk === 1 ? .6 : 1; layout(L); trying = true; const r2 = place(L, avoid, taken, dt); trying = false;
      if (far(r2.x0, r2.y0, r2.x1 - r2.x0, r2.y1 - r2.y0) < far(best[0], best[1], bw, bh) - 24) return r2;
      L.wk = was.wk; layout(L); Object.assign(L, was);
    }
    // (a new place is taken at once, whole: a line never slides across the screen while it is read; task SW1: unless ground was
    // taken under it, when it glides there from where it was drawn)
    if (pushed && (best[0] !== L.x || best[1] !== L.y)) { L.gx = L.dx; L.gy = L.dy; L.gt = clock; }
    L.x = best[0]; L.y = best[1]; L.ax = ax; L.ay = ay; L.placed = true; if (avoid.some(q => q.stay)) L.stay = true; void dt;
    if (best[2] !== L.side) L.cache = null; L.side = best[2];
    return { x0: L.x, y0: L.y, x1: L.x + bw, y1: L.y + bh, padX, padY };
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
  /** a line's strokes, one per row, painted once into its canvas (sizes in CSS px; the canvas at the view's pixel ratio) */
  function paintCache(L: Line, padX: number) {
    const hb = L.px * 1.12, fromRight = L.side < 0, lh = L.px * 1.3, m = 3;
    const bl = fromRight ? 0 : L.bleed, br = fromRight ? L.bleed : 0;   // (task SB3)
    const tail = L.px * .25;   // (task SB3, SB3-R15: a little more paint past the last letter, at the ragged end only)
    const w = Math.ceil(L.bw + padX * 2 + m * 2 + L.bleed + tail) /* (task SB3) */, h = Math.ceil(L.bh + L.px * .3 + m * 2), d = dpr;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * d); cv.height = Math.ceil(h * d); const c = cv.getContext('2d')!;
    c.setTransform(d, 0, 0, d, 0, 0); const rows: { y0: number; y1: number; x0: number; x1: number }[] = [];
    for (let r = 0; r < L.rows; r++) { const ws = L.words.filter(q => q.row === r); if (!ws.length) continue; const rw = ws[ws.length - 1].x + ws[ws.length - 1].w;
      const x0 = m + (fromRight ? L.bw - rw : 0), x1 = x0 + rw + padX * 2 + bl + br + tail /* (task SB3) */, cy = m + r * lh + L.px * .62;   // (task SB3: bl, br)
      const tilt = (hash(L.seed * 3 + r) - .5) * .03, mx = (x0 + x1) / 2; c.save(); c.translate(mx, cy); c.rotate(tilt); c.translate(-mx, -cy);
      paintRow(c, L.tint, x0, x1, cy, hb * (L.thought ? .96 : 1), fromRight, L.seed * 13 + r * 7); c.restore();
      rows.push({ y0: Math.max(0, cy - hb * .7), y1: Math.min(h, cy + hb * .7), x0: Math.max(0, x0 - 2), x1: Math.min(w, x1 + 2) }); }
    // the choices: the same speaker's paint, a deeper load (they are to be touched), each its own stroke
    L.choices.forEach((q, k) => { const x0 = m + (fromRight ? L.bw - q.w : 0), x1 = x0 + q.w + padX * 2 + tail /* (task SB3) */, cy = m + q.y + L.px * .62;
      paintRow(c, mix(L.tint, '#14c4b4', .25), x0, x1, cy, hb * 1.08, fromRight, L.seed * 17 + 101 + k * 5);
      rows.push({ y0: Math.max(0, cy - hb * .75), y1: Math.min(h, cy + hb * .75), x0: Math.max(0, x0 - 2), x1: Math.min(w, x1 + 2) }); });
    L.cache = { cv, w, h, d, rows };
  }
  // The last word still needs to fade in after its start, and a long line can wrap to another brush stroke.
  const paintDuration = (L: Line) => Math.max(.42 * (1.18 + (L.rows - 1) * .55),
    .4 + (L.words.length ? wordStart(L, L.words[L.words.length - 1]) : 0));
  const paintTime = (L: Line) => L.touch && spec.actionReveal && spec.actionReveal > 0
    ? L.t * Math.max(1, paintDuration(L) / spec.actionReveal) : L.t;
  /** (task P1-H2b) the line is fully drawn now: paint swept and every word inked; other lettering once its last word is in */
  const fullNow = (L: Line) => L.style === 'line' && spec.kind === 'paint' ? paintTime(L) >= paintDuration(L)
    : L.t >= (L.words.length ? wordStart(L, L.words[L.words.length - 1]) * (L.style === 'line' ? 1 : .6) : 0) + .3;
  /** (task P1-H2b) the line is still owed reading: up, not a thing to touch, and either its voice is still going or it has not yet
   *  been fully drawn for its reading time (never past `cap` s of age) */
  const owes = (L: Line) => !!spec.read && !L.leaving && !L.touch && L.t < spec.read.cap && (L.t < L.len || L.fullFor < L.need);
  function drawPaint(L: Line, ox: number, oy: number, padX: number) {
    if (!L.cache || L.cache.d !== dpr) paintCache(L, padX);
    const C = L.cache!, m = 3, fromRight = L.side < 0, sx = ox - padX - m - (fromRight ? L.px * .25 : L.bleed) /* (task SB3) */, sy = oy - m;
    // arriving: the brush sweeps each row out from the speaker's side, a row after the one above; leaving: the paint dries back
    // from its far end to where the brush landed and is gone (nothing flies off: no chips, no tail)
    const arrival = paintTime(L), sweep = arrival / .42, gone = L.leaving ? L.tl / spec.out : 0;
    C.rows.forEach((R, r) => {
      const rw = R.x1 - R.x0, rh = R.y1 - R.y0;
      // (u along the stroke from the landing: the brush's front at `head`, a soft front of 18%; drying back from the far end)
      const head = sweep - r * .55, back = L.leaving ? 1 - Math.max(0, gone - .25) / .75 * 1.4 /* (task SB3, AS1226-01) once its words have gone */ : 2;
      if (head <= 0 || back <= -.2) return;
      if (head >= 1.2 && back >= 1.2 && !(L.touch || r >= L.rows)) { g.globalAlpha = L.dim /* (task SB3) */; g.drawImage(C.cv, R.x0 * C.d, R.y0 * C.d, rw * C.d, rh * C.d, sx + R.x0, sy + R.y0, rw, rh); return; }
      const mw = Math.ceil(rw * C.d), mh = Math.ceil(rh * C.d); if (mask.width < mw) mask.width = mw; if (mask.height < mh) mask.height = mh;
      mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, mask.width, mask.height);
      mg.drawImage(C.cv, R.x0 * C.d, R.y0 * C.d, mw, mh, 0, 0, mw, mh);
      const gr = fromRight ? mg.createLinearGradient(mw, 0, 0, 0) : mg.createLinearGradient(0, 0, mw, 0);
      for (let i = 0; i <= 16; i++) { const u = i / 16, a = clamp01((head - u) / .18) * clamp01((back - u) / .25 + .4); gr.addColorStop(u, `rgba(0,0,0,${smooth(a).toFixed(3)})`); }
      mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = gr; mg.fillRect(0, 0, mw, mh); mg.globalCompositeOperation = 'source-over';
      // (what can be touched breathes a gold light round its paint: the act, and each choice)
      const glow = L.touch || r >= L.rows; if (glow) { g.shadowColor = `rgba(255,211,107,${(.5 + .3 * Math.sin(clock * 3.2 + r)).toFixed(3)})`; g.shadowBlur = 9; }
      g.globalAlpha = L.dim * (L.leaving ? 1 - smooth(gone / .55) : 1) /* (task SB3, PAINT-1: the paint thins with its words, so no empty bar is left) */; g.drawImage(mask, 0, 0, mw, mh, sx + R.x0, sy + R.y0, rw, rh); g.shadowBlur = 0;
    });
    // the choices' words (their boxes on screen: arrange)
    L.choices.forEach((q, k) => { const R = C.rows[L.rows + k]; if (!R) return; const a = smooth((L.t - .25 - (L.rows + k) * .55 * .42) / .2) * (L.leaving ? 1 - smooth(gone * 2) : 1);
      if (a <= .01) return;
      g.font = fontOf(L.px); g.fillStyle = spec.ink; g.globalAlpha = a; g.fillText(q.s, ox + (fromRight ? L.bw - q.w : 0) + q.x, oy + q.y + L.px * .95); });
    g.globalAlpha = 1;
    // the words lettered on it in the world's ink, each once the brush has passed under it
    g.font = fontOf(L.px); g.textBaseline = 'alphabetic'; g.fillStyle = spec.ink;
    for (const q of L.words) {
      const ws = L.words.filter(z => z.row === q.row), rw = ws[ws.length - 1].x + ws[ws.length - 1].w, dx = fromRight ? L.bw - rw : 0;
      // (leaving, its words go first, together, and the stroke dries back from its far end after them; task SB3)
      const a = smooth((arrival - .2 - wordStart(L, q)) / .2) * (L.leaving ? 1 - smooth(gone / .38) /* (task SB3, AS1226-01) all its words go at once, and then the paint dries back: taken word by word from the far end, a line that had been read looked cut off */ : 1); if (a <= .01) continue;
      const x = ox + q.x + dx, y = oy + q.y + L.px * .95; g.globalAlpha = a * L.dim /* (task SB3) */; letterWord(g, q.s, x, y, L.px, spec.ink, dpr) /* (task SB3) */; L.pos[q.i] = { x, y };
    }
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

  /** (task P1-H2) the world's own lettering: a label or a sign's text at the thing, in the display face, carved light on a dark
   *  edge (no stroke, no box: it belongs to the thing, not to a speaker); 'bells': each row after a bell, lit gold or hollow */
  function drawLabel(L: Line, ox: number, oy: number) {
    const face = faceOf(L), fill = spec.labelFill ?? '#f6e2b0', edge = spec.labelEdge ?? 'rgba(44,35,80,.92)';
    g.font = fontOf(L.px, face); g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const a0 = L.leaving ? 1 - smooth(L.tl / spec.out) : 1;
    for (const w of L.words) {
      const a = smooth((L.t - wordStart(L, w) * .6) / .25) * a0; if (a <= .01) continue;
      const x = ox + w.x, y = oy + w.y + L.px * .95 + (1 - a) * 3; L.pos[w.i] = { x, y }; g.globalAlpha = a;
      g.shadowColor = 'rgba(255,214,140,.5)'; g.shadowBlur = L.px * .5; g.strokeStyle = edge; g.lineWidth = Math.max(3, L.px * .22); g.strokeText(w.s, x, y);
      g.shadowBlur = 0; g.fillStyle = fill; g.fillText(w.s, x, y);
    }
    if (L.style === 'bells') for (let r = 0; r < L.rows; r++) {
      const a = smooth((L.t - r * .35) / .25) * a0; if (a <= .01) continue; const on = L.lit[r] ?? false, s = L.px * .42, x = ox + s, y = oy + r * L.px * 1.22 + L.px * .55;
      // a little bell: its dome and lip, gold and ringing (a swing) when lit, a hollow outline when not
      const sw = on ? Math.sin(L.t * 9 - r) * Math.exp(-Math.max(0, L.t - r * .35) * 1.6) * .5 : 0;
      g.save(); g.globalAlpha = a; g.translate(x, y - s); g.rotate(sw); g.beginPath(); g.moveTo(-s * .55, s * .9); g.quadraticCurveTo(-s * .6, -s * .1, 0, -s * .55); g.quadraticCurveTo(s * .6, -s * .1, s * .55, s * .9); g.quadraticCurveTo(s * .9, s * 1.15, 0, s * 1.12); g.quadraticCurveTo(-s * .9, s * 1.15, -s * .55, s * .9); g.closePath();
      g.lineWidth = 2; g.strokeStyle = edge; g.stroke(); if (on) { g.fillStyle = '#f2d49a'; g.shadowColor = 'rgba(255,214,107,.9)'; g.shadowBlur = 8; g.fill(); g.shadowBlur = 0; g.fillStyle = '#7e5a2e'; g.beginPath(); g.arc(0, s * 1.2, s * .2, 0, 7); g.fill(); }
      else { g.strokeStyle = 'rgba(242,212,154,.8)'; g.lineWidth = 1.2; g.stroke(); }
      g.restore();
    }
    g.globalAlpha = 1; g.shadowBlur = 0;
  }
  const drawn: { /** (task SB3) its words, and its paint's whole reach, run out to the frame and all */ text: string; paint: AirRect; key: string; who: string; box: AirRect; alpha: number; kind: string; choices: AirRect[] }[] = [];
  /** where each line goes this frame (and its choices' boxes), drawn or not: a frame the test does not draw still places its
   *  lines, so what can be touched is where it will be painted */
  function arrange(avoid: AirRect[] = [], paint = false) {
    const w = host.clientWidth, h = host.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); for (const L of lines.values()) layout(L); tex?.dispose(); }   // (a texture's storage is fixed at its first upload: a new size is a new texture)
    if (paint) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); } drawn.length = 0;
    const taken: AirRect[] = [];
    // Reserve the actual touch location before placing movable speech, regardless of arrival order.
    for (const L of [...lines.values()].sort((a, b) => Number(!!b.pin) - Number(!!a.pin) || a.seed - b.seed)) {
      const r = place(L, [...avoid, ...L.face], taken, 1 / 30); taken.push(r);
      // (task SW1) drawn where it is, or on its way there (a glide eased in and out over GLIDE s)
      let x0 = r.x0, y0 = r.y0;
      if (L.gt >= 0) { const k = (clock - L.gt) / GLIDE; if (k >= 1) L.gt = -1; else { const e = smooth(k); x0 = L.gx + (r.x0 - L.gx) * e; y0 = L.gy + (r.y0 - L.gy) * e; } }
      L.dx = x0; L.dy = y0;
      const ox = x0 + r.padX, oy = y0 + r.padY;
      // (the choices' strokes, as paintCache lays them: 3 px margin, flush to the speaker's side)
      const hb = L.px * 1.12 * 1.08, sx = ox - r.padX - 3, sy = oy - 3;
      L.crects = L.choices.map(q => { const x0 = 3 + (L.side < 0 ? L.bw - q.w : 0), x1 = x0 + q.w + r.padX * 2, cy = 3 + q.y + L.px * .62; return { x0: sx + x0 - 2, y0: sy + cy - hb * .75, x1: sx + x1 + 2, y1: sy + cy + hb * .75 }; });
      if (paint) { if (L.style !== 'line') drawLabel(L, ox, oy); else if (spec.kind === 'light') drawLight(L, ox, oy); else if (spec.kind === 'paint') drawPaint(L, ox, oy, r.padX); else drawStrung(L, ox, oy); }
      L.alpha = (L.leaving ? 1 - smooth(L.tl / spec.out) : smooth(L.t / .3)) * L.dim;   // (task SB3: dim)
      drawn.push({ text: L.text, paint: { x0: x0 - (L.side < 0 ? L.px * .25 : L.bleed), x1: x0 + r.x1 - r.x0 + (L.side < 0 ? L.bleed : L.px * .25), y0: y0 - 2, y1: y0 + r.y1 - r.y0 + 2 } /* (task SB3) */, key: L.key, who: L.who, box: { x0, y0, x1: x0 + r.x1 - r.x0, y1: y0 + r.y1 - r.y0 }, alpha: L.alpha, kind: L.style !== 'line' ? L.style : L.thought ? 'thought' : 'line', choices: L.crects.slice() });
    }
    if (paint && tex) tex.needsUpdate = true;
  }
  const draw = (avoid: AirRect[] = []) => arrange(avoid, true);

  return {
    canvas: cv,
    /** the drawing spec now (a treatment's data) */
    get spec() { return spec; },
    /** the words of the newest line under `key` (tests) */
    textOf(key: string) { return [...lines.values()].filter(L => L.key === key).sort((a, b) => b.seed - a.seed)[0]?.text ?? ''; },
    setSpec(s: AirSpec) { spec = s; for (const L of lines.values()) layout(L); },
    sync, tick, draw, arrange,
    /** Withdraw this role immediately, including fading lines. A test replay owns its own timing. */
    dismiss(key: string) {
      for (const [id, line] of lines) if (line.key === key && line !== replaying) lines.delete(id);
    },
    /** (task P1-H2b) a line (of this key, with these words: either may be left out) is up and still owed its reading time or its
     *  voice: its owner keeps it up, and the next one waits */
    owed(key?: string, text?: string) { for (const L of lines.values()) if ((key === undefined || L.key === key) && (text === undefined || L.text === text) && owes(L)) return true; return false; },
    /** (task P1-H2b) a line with these words has been fully drawn for its reading time (now or before) */
    read(text: string) { return readTexts.has(text); },
    /** lines on screen now (for the one-thing-to-read rule: a caller waits while one is up) */
    get busy() { return [...lines.values()].some(L => !L.leaving); },
    /** Diagnostic for painted text only. A full stroke says nothing about occlusion or comprehension. */
    paintState() {
      if (spec.kind !== 'paint') return [];
      return [...lines.values()].filter(L => L.style === 'line').map(L => ({
        id: L.seed, key: L.key, text: L.text, age: L.t, leaving: L.leaving,
        full: !L.leaving && paintTime(L) >= paintDuration(L),
        fullFor: +L.fullFor.toFixed(2), need: +L.need.toFixed(2), owed: owes(L), voice: L.len,
      }));
    },
    /** what was drawn in the last frame: boxes and how present each line is (tests and measures) */
    get drawn() { return drawn.slice(); },
    /** restart the newest line from its first word, held `hold` s, then leaving (a strip of frames across one line's life);
     *  the owner's later lines are not taken meanwhile */
    replay(hold?: number) { const L = [...lines.values()].filter(q => !q.thought).sort((a, b) => b.seed - a.seed)[0] ?? [...lines.values()].sort((a, b) => b.seed - a.seed)[0]; if (!L) return null;
      for (const [id, q] of lines) if (q !== L) lines.delete(id); L.t = 0; L.tl = 0; L.leaving = false; L.motes = []; L.hold = hold ?? (spec.read ? Math.max(paintDuration(L) + L.need, L.len) : Math.max(L.reveal + 2.2, L.reveal * 1.6)); replaying = L; replayQuiet = L.hold + spec.out + 1.5; return { reveal: L.reveal, secs: L.hold, out: spec.out }; },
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
