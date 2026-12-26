import * as T from 'three';
import { setHolo, beam } from './holo';
import type { Piece, PieceKind } from './gather-pieces';

// The wheel and the row (task AG1, second pass AG2, made of the world by WH1; docs/THE-WHOLE-GAME.md 2.4 and 2.9): the ring
// in the speaker's chest opens as a wheel in the world, not a menu over it. Opening is a motion of the ring: it widens out of
// his chest as a hoop of light and the pieces spin out along it; closing draws them back in. The pieces are things of light,
// lit by the scene's own sun from its side and hazed by its air (the caller hands in the scene's light), with no card, frame or
// pill round them; each kind is told apart by its form (`shape`): a word is its letters of light on a stroke of its colour, a
// thing looked at is held in a pane of glass shaped like a sail (a tall rhombus), a moment in a round drop with a light running round
// its rim. The piece at the top (or under the pointer) is drawn nearest and whole, its name lettered under it; the rest are
// smaller, hazed and further back along the eye. Nothing of the wheel sits on his head or face (the caller gives the head).
// Sizes go by the screen's short side (a picture can be told apart on a phone held sideways, and the wheel is as large in the
// frame on a laptop). It turns under a drag round its middle, the mouse wheel or keys: the pieces keep even spacing whatever
// the turn (each one's place is a function of the turn, never eased across the circle), and come to rest with one at the top.
// When more pieces are his than the circle holds they run on round it as a band, fading in and out at its foot.
// Picked pieces go into a row above the wheel, threads of light between them. The caller reads the row and stands a ghost
// of it in the world; a tap on his chest (the wheel's middle) makes it. Game-agnostic: pieces, kinds and colours come in as data.

export type PieceShape = 'letters' | 'pane' | 'drop';
export interface WheelKind { kind: PieceKind; colour: string; shape?: PieceShape }
/** the scene's light, for the pieces to be lit as the scene is: toward the sun (world), its colour, the sky's fill, the air */
export interface WheelLight { dir: T.Vector3; key: T.Color; fill: T.Color; haze: T.Color }
/** the wheel's look: sizes as fractions of the screen's short side, and its colours (data) */
export interface WheelLook {
  piece: number; radius: number; grow: number; row: number; top: number; wordK: number;
  /** the letters' light, the dark of the air round them (their contrast, never a box), the ring's light, the threads' */
  letter: string; halo: string; ring: string; thread: string;
  /** how far (m) the chosen piece stands toward the eye and the rest stand back; how much of the air the rest take */
  near: number; back: number; hazeK: number;
  /** (task SW1) the arc in view: radians from the top to each side where the pieces go round the back out of sight (PI or more:
   *  the whole circle, the pieces spread evenly round it); the gap between kinds along the band (piece sizes), so each kind
   *  keeps to its own stretch of the arc; how far down each side the far pieces shrink; the smallest touch a piece takes on
   *  the page (px round its middle: a thumb) */
  arc: number; kindGap: number; farShrink: number; thumb: number;
}
type Hit = { what: 'piece'; piece: Piece } | { what: 'row'; index: number } | { what: 'centre' } | { what: 'wheel' } | null;

const FACE = '"Caveat Brush", Georgia, serif';
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const texCache = new Map<string, { tex: T.CanvasTexture; aspect: number }>();
const css = (c: T.Color, a = 1) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
const srgb = (hex: string) => new T.Color().setStyle(hex, T.SRGBColorSpace).convertLinearToSRGB();   // (canvas wants sRGB values)

/** a word written in light: the letters in `letter`, a short brush stroke of `colour` under them, and round them only the dark
 *  of the air (`halo`, a soft blur, never a box) so they read on a bright sky. Cached by its words and colours. */
export function lettersOfLight(text: string, o: { colour: string; letter: string; halo: string; stroke?: boolean }) {
  const key = [text, o.colour, o.letter, o.halo, o.stroke !== false].join('|'); const hit = texCache.get(key); if (hit) return hit;
  const PX = 96, pad = 58, c = document.createElement('canvas'), g = c.getContext('2d')!;
  g.font = `400 ${PX}px ${FACE}`; const w = Math.max(PX * 1.2, g.measureText(text).width);
  c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(PX * 1.5 + pad * 2);
  const col = srgb(o.colour), lt = srgb(o.letter), dk = srgb(o.halo), cx = c.width / 2, base = pad + PX * 1.02, seed = hash(text);
  const paint = () => { g.clearRect(0, 0, c.width, c.height);
  g.font = `400 ${PX}px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineCap = 'round'; g.lineJoin = 'round';
  // the stroke his words stand on: a quick brush flick of the kind's light, thicker in its middle, ragged at its ends
  const swash = (alpha: number, width: number) => { const x0 = cx - w * .5 - 6, x1 = cx + w * .5 + 10, y = base + PX * .2;
    g.beginPath(); g.moveTo(x0, y + 3); g.bezierCurveTo(x0 + w * .3, y - 6 - (seed % 5), x1 - w * .35, y + 5, x1, y - 4); g.lineWidth = width; g.strokeStyle = css(col, alpha); g.stroke(); };
  // the air's dark round the letters (three soft passes), then the letters' own light, a faint bloom of the kind's colour
  g.save(); g.shadowColor = css(dk, .95); g.shadowBlur = 34; g.fillStyle = css(dk, .6); for (let i = 0; i < 4; i++) g.fillText(text, cx, base); if (o.stroke !== false) swash(.5, 16); g.restore();
  if (o.stroke !== false) { swash(.95, 7); g.save(); g.globalAlpha = .55; swash(1, 2.5); g.restore(); }
  // an ink edge close round each letter (a word not chosen stands on bright paving and sky: the soft dark alone lost it)
  g.save(); g.strokeStyle = css(dk, .9); g.lineWidth = 11; g.strokeText(text, cx, base); g.restore();
  g.save(); g.shadowColor = css(col, .95); g.shadowBlur = 14; g.fillStyle = css(lt, 1); g.fillText(text, cx, base); g.restore();
  g.fillStyle = css(lt, 1); g.fillText(text, cx, base); };
  paint();
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  // (the face may not have loaded yet: painted again, once, when it has; never kept in the fallback face)
  if (!faceReady()) unpainted.push(() => { paint(); tex.needsUpdate = true; });
  const r = { tex, aspect: c.width / c.height }; texCache.set(key, r); return r;
}
const unpainted: (() => void)[] = [];
const faceReady = () => { try { return document.fonts.check(`400 96px ${FACE}`) && [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Caveat Brush' && f.status === 'loaded'); } catch { return true; } };
/** paint again the letters drawn before their face had loaded (cheap when there are none) */
export function repaintLetters() { if (!unpainted.length || !faceReady()) return; for (const f of unpainted.splice(0)) f(); }

// One material for every piece: its form (letters, a pane, a drop), the picture it holds, lit from the sun's side as the scene
// is (a bright edge toward the light, the far edge in the sky's fill), a thin film's colours where the glass curves, a light
// running round a drop's rim, the air's haze on the pieces that are not chosen, and the air's dark just outside the form.
const VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FRAG = /* glsl */`
uniform sampler2D map; uniform float mode, hasMap, focus, alpha, time, seed, glow;
uniform vec3 col, key, fill, haze, halo; uniform vec2 ldir;
varying vec2 vUv;
void main(){
  vec2 p = vUv * 2. - 1.;
  float lit = .5 + .5 * dot(normalize(p + 1e-4), ldir);
  vec3 rgb; float a;
  if (mode < .5) {
    vec4 t = texture2D(map, vUv);
    rgb = t.rgb * mix(vec3(1.), mix(fill, key, .35 + .65 * (.5 + .5 * dot(p, ldir))), .55) * glow;   // (letters keep most of their own light on the shaded side)
    a = t.a;
  } else {
    float n = mode < 1.5 ? 1.08 : 2.;                          // a pane: a sail (a tall rhombus); a moment: round
    vec2 q = abs(p) * vec2(mode < 1.5 ? 1.12 : 1., mode < 1.5 ? .86 : 1.);
    float d = pow(pow(q.x, n) + pow(q.y, n), 1. / n);          // 1 at the form's edge
    float aa = fwidth(d) * 1.5;
    float inside = 1. - smoothstep(.9 - aa, .9 + aa, d);
    vec2 uv = p * (mode < 1.5 ? .6 : .52) + .5;
    vec3 pic = hasMap > .5 ? texture2D(map, uv).rgb : col * .3;
    // lit as the scene: the side toward the sun a little warmer and brighter, the other in the sky's fill
    pic *= mix(mix(vec3(1.), fill, .3) * .86, mix(vec3(1.), key, .3) * 1.06, .5 + .5 * dot(p, ldir));
    // glass: a thin film's colours where it curves, a soft sheen across it
    float rim = smoothstep(.62, .9, d) * inside;
    vec3 film = .5 + .5 * cos(6.2832 * (vec3(0., .33, .67) + p.x * .35 + p.y * .25 + seed + time * .04));
    vec3 c = mix(pic, mix(col, film, .35), rim * .4);
    float sheen = exp(-pow((dot(p, vec2(.62, .78)) - .25 + sin(time * .35 + seed * 6.) * .25) * 5., 2.)) * .14;
    c += key * sheen * inside;
    // the edge of light, bright toward the sun
    float edge = (1. - smoothstep(0., aa * 2. + .05, abs(d - .9))) ;
    c = mix(c, col * (.45 + 1.25 * lit) + key * .25 * lit, edge * .9);
    // a moment: a light runs round its rim (time caught)
    if (mode > 1.5) { float ang = atan(p.y, p.x); float run = pow(max(0., cos(ang - time * 2.4 - seed * 6.2832)), 24.); c += vec3(1.) * run * edge * 1.6;
      float spot = exp(-dot(p - ldir * .5, p - ldir * .5) * 30.) * .35; c += key * spot * inside; }
    // just outside the form, the air's dark (its contrast on a bright sky), soft
    float shade = (1. - smoothstep(.9, 1.14, d)) * (1. - inside) * .55;
    rgb = mix(halo, c * glow, max(inside, edge));
    a = max(max(inside, edge), shade);
  }
  // the pieces not chosen stand back in the air
  // (only their light takes the haze: the air's dark round them stays, so a piece further back still reads)
  rgb = mix(rgb, haze, (1. - focus) * HAZE_K * smoothstep(.15, .6, max(rgb.r, max(rgb.g, rgb.b))));
  gl_FragColor = vec4(rgb, a * alpha);
  #include <colorspace_fragment>
}`;

const LOOK: WheelLook = { piece: .14, radius: .34, grow: 1.6, row: .13, top: .06, wordK: .8,
  letter: '#fff4d8', halo: '#1f2540', ring: '#ffe7a8', thread: '#fff0c0', near: .35, back: .7, hazeK: .3,
  arc: Math.PI, kindGap: .45, farShrink: .14, thumb: 22 };

export function pieceWheel(o: { parent: T.Object3D; camera: T.Camera; host: HTMLElement; kinds: WheelKind[]; chest: () => T.Vector3; /** (task SB3) where the light of his chest stands, just before it */ heart?: () => T.Vector3; head?: () => T.Vector3 | null;
  light?: () => WheelLight | null; /** (task TS4) other faces on the page (x, y, radius in px from the host's top-left) nothing large may sit on */ faces?: () => [number, number, number][]; rowMax?: number; look?: Partial<WheelLook> }) {
  // (AG2) hidden until its first tick: the threads below are unit cylinders at the origin, and before anything ticked them (a
  // view drawn before the play's first frame) they stood at the place's middle as a 2 m bright drum
  const root = new T.Group(); root.name = 'piece-wheel'; root.visible = false; o.parent.add(root);
  const L: WheelLook = { ...LOOK, ...o.look }, MAX = o.rowMax ?? 3;
  const kindOf = (k: PieceKind) => o.kinds.find(x => x.kind === k);
  const colourOf = (k: PieceKind) => kindOf(k)?.colour ?? '#ffffff';
  const shapeOf = (k: PieceKind): PieceShape => kindOf(k)?.shape ?? 'drop';
  /** a piece's footprint along the wheel (in piece sizes) */
  const foot = (p: Piece) => shapeOf(p.kind) === 'letters' ? 1.38 * L.wordK : 1.18;
  // the scene's light, shared by every piece (set each frame)
  const shared = { key: { value: new T.Color(1, .96, .88) }, fill: { value: new T.Color(.62, .72, .95) }, haze: { value: new T.Color(.76, .84, .9) },
    halo: { value: new T.Color(L.halo) }, ldir: { value: new T.Vector2(.5, .7).normalize() }, time: { value: 0 } };
  const frag = FRAG.replace('HAZE_K', L.hazeK.toFixed(3));
  const pieceMat = (mode: number, map: T.Texture | null, colour: string, seed: number) => new T.ShaderMaterial({
    uniforms: { ...shared, map: { value: map }, hasMap: { value: map ? 1 : 0 }, mode: { value: mode }, col: { value: new T.Color(colour) }, focus: { value: 0 }, alpha: { value: 1 }, seed: { value: seed }, glow: { value: 1.25 } },
    vertexShader: VERT, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  type Card = { g: T.Group; mats: T.ShaderMaterial[]; geos: T.BufferGeometry[]; label: T.Mesh | null; at: T.Vector3; seen: number; k: number; grow: number; sx: number; sy: number; rp: number; onWheel: boolean; move: number; fade: number; focus: number };
  const cards = new Map<string, Card>();
  function card(p: Piece): Card {
    const g = new T.Group(); g.name = 'piece-' + p.id; const shape = shapeOf(p.kind), col = colourOf(p.kind), seed = (hash(p.id) % 997) / 997;
    const mats: T.ShaderMaterial[] = [], geos: T.BufferGeometry[] = [];
    const mesh = (geo: T.BufferGeometry, mat: T.ShaderMaterial) => { const m = new T.Mesh(geo, mat); m.frustumCulled = false; mats.push(mat); geos.push(geo); g.add(m); return m; };
    let label: T.Mesh | null = null;
    if (shape === 'letters') { const w = lettersOfLight(p.word, { colour: col, letter: L.letter, halo: L.halo }), h = 1.75; mesh(new T.PlaneGeometry(h * w.aspect, h), pieceMat(0, w.tex, col, seed)); }
    else {
      mesh(new T.PlaneGeometry(1.25, 1.25), pieceMat(shape === 'pane' ? 1 : 2, p.tex, col, seed));
      const w = lettersOfLight(p.word, { colour: col, letter: L.letter, halo: L.halo, stroke: false }), h = .75;
      label = mesh(new T.PlaneGeometry(h * w.aspect, h), pieceMat(0, w.tex, col, seed)); label.position.y = -.86; label.visible = false;
    }
    g.scale.setScalar(.001); root.add(g);
    return { g, mats, geos, label, at: o.chest().clone(), seen: 0, k: 0, grow: 1, sx: 0, sy: 0, rp: 0, onWheel: true, move: 1, fade: 1, focus: 0 };
  }
  let k = 0, open = false, scroll = 0, aim = 0, lastTurn = -9, clock = 0, frame = 0, glowK = 0, front: Piece | null = null, hoverId: string | null = null, perRad = 1;
  const row: Piece[] = [];
  const threads = [beam({ color: L.thread, radius: .018, flow: true }), beam({ color: L.thread, radius: .018, flow: true })];
  for (const b of threads) { b.mesh.visible = false; b.mesh.renderOrder = 39; (b.mesh.material as T.Material).depthTest = false; root.add(b.mesh); }
  // the ring itself, widened out of his chest into the wheel's hoop (it flares as it opens and closes), and its light while a
  // moment can be held
  const hoopMat = new T.MeshBasicMaterial({ color: new T.Color(L.ring).multiplyScalar(1.4), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending });
  const hoop = new T.Mesh(new T.TorusGeometry(1, .02, 6, 160), hoopMat); hoop.renderOrder = 38; hoop.frustumCulled = false; root.add(hoop);
  const hoop2 = new T.Mesh(new T.TorusGeometry(1, .008, 4, 160), hoopMat); hoop2.renderOrder = 38; hoop2.frustumCulled = false; root.add(hoop2);
  // (task SB3, V1-46, V2-22, V3-12) his chest brightens: a soft light just before it, hidden by whatever stands in front of him (a hard ring lay over his hips and over whoever passed)
  const chestTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, f = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [s, a] of [[0, 1], [.16, .72], [.38, .3], [.68, .07], [1, 0]]) f.addColorStop(s, `rgba(255,255,255,${a})`); g.fillStyle = f; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();   // (task SB3)
  const chestRing = new T.Mesh(new T.PlaneGeometry(2, 2) /* (task SB3) */, new T.MeshBasicMaterial({ color: new T.Color('#ffd36b').multiplyScalar(1.5) /* (task SB3: the gold of the hand signs) */, map: chestTex /* (task SB3) */, transparent: true, opacity: 0, depthTest: true /* (task SB3) */, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); chestRing.renderOrder = 37; chestRing.name = 'chest-light' /* (task SB3) */; root.add(chestRing);
  const camQ = new T.Quaternion(), right = new T.Vector3(), up = new T.Vector3(), fwd = new T.Vector3(), v = new T.Vector3(), ray = new T.Vector3(), lv = new T.Vector3();
  let pieces: Piece[] = [], asideTop = 0, asideRow = 0 /* (task TS4) */;
  // this frame's layout in page pixels: the chest on screen, the wheel's radius, a piece's size, world metres per pixel
  const lay = { cx: 0, cy: 0, r: 0, s: 0, wpp: .01, short: 400, left: 0, top: 0, w: 0, h: 0, rowY: 0, chestY: 0, hx: -1e4, hy: -1e4, hr: 0 };
  const angleOf = (s: number) => Math.PI / 2 - s / perRad;
  const api = {
    root, row,
    get isOpen() { return open; }, get openness() { return k; },
    /** the piece at the top of the wheel (in front of him) */
    get front() { return front; },
    /** the wheel's place on the page this frame (px): its middle, radius, a piece's size; his head (x, y, radius) */
    get layout() { return { x: lay.left + lay.cx, y: lay.top + lay.cy, r: lay.r, piece: lay.s, wpp: lay.wpp, lift: lay.chestY - lay.cy, head: [lay.left + lay.hx, lay.top + lay.hy, lay.hr] }; },
    onRow: null as null | ((row: Piece[]) => void),
    open(on: boolean) { open = on; if (!on) hoverId = null; },
    /** the chest ring's own light, 0..1 (a moment can be held) */
    glow(x: number) { glowK = x; },
    /** turn it by an angle (radians, counter-clockwise as seen) */
    turn(d: number) { aim += d * perRad; lastTurn = clock; },
    /** the pointer is at (x, y) on the page (a mouse over the wheel): the piece under it grows and shows its name */
    hover(x: number, y: number) { const h = api.pick(x, y); hoverId = h?.what === 'piece' ? h.piece.id : null; },
    add(p: Piece) { if (row.length >= MAX || row.includes(p)) return false; row.push(p); api.onRow?.(row); return true; },
    removeAt(i: number) { row.splice(i, 1); api.onRow?.(row); },
    clear() { row.length = 0; api.onRow?.(row); },
    /** what a tap at (x, y) on the page is on */
    pick(x: number, y: number): Hit {
      if (k < .6) return null;
      const px = x - lay.left, py = y - lay.top;
      let best: Hit = null, bd = 1e9;
      for (const [id, c] of cards) { if (c.fade < .4) continue; const d = Math.hypot(px - c.sx, py - c.sy), lim = Math.max(L.thumb, c.rp * .62);
        if (d < lim && d < bd) { bd = d; const ri = row.findIndex(p => p.id === id); best = ri >= 0 ? { what: 'row', index: ri } : { what: 'piece', piece: pieces.find(p => p.id === id)! }; } }
      if (best) return best;
      const dc = Math.hypot(px - lay.cx, py - lay.cy);
      if (Math.hypot(px - lay.cx, py - lay.chestY) < Math.max(34, lay.s * .55)) return { what: 'centre' };   // (his chest, where things are made)
      if (dc < lay.r + lay.s) return { what: 'wheel' };
      return null;
    },
    /** draw it (call every frame); `list` the pieces he has */
    tick(dt: number, list: Piece[]) {
      frame++; clock += dt; pieces = list; shared.time.value = clock; if (frame % 30 === 0) repaintLetters();
      k = Math.max(0, Math.min(1, k + (open ? dt * 3.2 : -dt * 4))); const ease = k * k * (3 - 2 * k);
      const cam = o.camera as T.PerspectiveCamera, c0 = o.chest();
      camQ.copy(cam.quaternion); right.set(1, 0, 0).applyQuaternion(camQ); up.set(0, 1, 0).applyQuaternion(camQ); cam.getWorldDirection(fwd);
      // the scene's light, seen from the eye: which way across the picture the sun is
      const li = o.light?.();
      if (li) { shared.key.value.copy(li.key); shared.fill.value.copy(li.fill); shared.haze.value.copy(li.haze); lv.copy(li.dir).normalize();
        const sx = lv.dot(right), sy = lv.dot(up); if (Math.hypot(sx, sy) > 1e-3) shared.ldir.value.set(sx, sy).normalize(); }
      // the layout, in pixels of the page, by the short side
      const rect = o.host.getBoundingClientRect(); lay.left = rect.left; lay.top = rect.top; lay.w = rect.width; lay.h = rect.height; lay.short = Math.max(200, Math.min(rect.width, rect.height));
      const depth = Math.max(.3, v.copy(c0).sub(cam.position).dot(fwd)); lay.wpp = 2 * depth * Math.tan((cam.fov ?? 50) * Math.PI / 360) / Math.max(1, rect.height);
      v.copy(c0).project(cam); lay.cx = (v.x * .5 + .5) * rect.width; lay.chestY = (-v.y * .5 + .5) * rect.height;
      const hd = o.head?.(); if (hd) { v.copy(hd).project(cam); lay.hx = (v.x * .5 + .5) * rect.width; lay.hy = (-v.y * .5 + .5) * rect.height; lay.hr = .2 / lay.wpp; } else lay.hr = 0;
      lay.s = L.piece * lay.short; const rowS = L.row * lay.short;
      // the wheel rings his chest; when his chest sits low in a short view (a phone), it rises (round his shoulders and head) so
      // the whole circle fits between the row's band at the top and the foot of the screen, never cut off at the bottom
      const R0 = L.radius * lay.short, topIn = L.top * lay.short + rowS * 1.32 + lay.s * L.grow * .5, footIn = rect.height - lay.s * .72;
      lay.cy = Math.min(lay.chestY, Math.max(footIn - R0, (topIn + footIn) / 2));
      lay.rowY = Math.max(L.top * lay.short + rowS * .62, lay.cy - R0 - lay.s * L.grow * .5 - rowS * .75);
      const rTop = lay.cy - lay.rowY - rowS * .7 - lay.s * L.grow * .5, rFoot = footIn - lay.cy;
      lay.r = Math.max(lay.s * 1.5, Math.min(R0, rTop, rFoot));
      const W = lay.wpp;
      // a point on the page at (px, py), `dz` m nearer the eye than his chest along the eye's ray (its size on the page kept by
      // the caller through `k`)
      const at = (px: number, py: number, dz = 0) => { const p = c0.clone().addScaledVector(right, (px - lay.cx) * W).addScaledVector(up, (lay.chestY - py) * W);
        if (!dz) return p; ray.copy(p).sub(cam.position); const kk = Math.max(.2, (depth - dz) / depth); return p.copy(cam.position).addScaledVector(ray, kk); };
      // the hoop: the ring widening out of his chest (from its own size to the wheel's), turning a little, brightest while it moves
      const ringR0 = lay.s * .3, hoopR = (ringR0 + (lay.r - ringR0) * ease) * W, moving = 4 * k * (1 - k);
      hoop.position.copy(at(lay.cx, lay.chestY + (lay.cy - lay.chestY) * ease)); hoop.quaternion.copy(camQ); hoop.scale.setScalar(Math.max(.001, hoopR)); hoop.rotateZ(clock * .2);
      hoop2.position.copy(hoop.position); hoop2.quaternion.copy(camQ); hoop2.scale.setScalar(Math.max(.001, hoopR * (1.06 + .04 * Math.sin(clock * 1.3))));
      hoopMat.opacity = k > .001 ? .1 + .5 * moving : 0;
      const gk = open ? 0 : glowK; chestRing.position.copy(o.heart?.() ?? c0) /* (task SB3) */; chestRing.quaternion.copy(camQ);
      chestRing.scale.setScalar(.2 + .08 * gk) /* (task ZP1, AP2-02: it was .42 m round at its height, over his face) */; (chestRing.material as T.MeshBasicMaterial).opacity = Math.min(1, gk) * .5 /* (task ZP1, AP2-02) */; chestRing.visible = gk > .01;   // (task SB3: in metres, a part of him)
      // on the wheel: by kind, in the kinds' order, a little gap between kinds; each piece's place is its offset along the band
      const onWheel = o.kinds.flatMap(kd => list.filter(p => p.kind === kd.kind && !row.includes(p)));
      const offs: number[] = []; let len = 0, last: PieceKind | null = null;
      for (const p of onWheel) { if (last !== null && p.kind !== last) len += L.kindGap; last = p.kind; offs.push(len + foot(p) / 2); len += foot(p); }
      if (onWheel.length && last !== null) len += L.kindGap;   // (the gap between the last kind and the first, round the back)
      const circ = 2 * Math.PI * lay.r / lay.s;   // (in piece sizes)
      // (task SW1) only an arc of the wheel is in view: the band runs one piece size of arc per piece size, and past the arc's
      // ends the pieces go round the back out of sight; with few pieces an empty stretch round the back keeps the band's two
      // ends from meeting in view. An arc of PI or more: the old whole circle (a band only when the pieces overfill it)
      const windowed = L.arc < Math.PI - 1e-3, half = windowed ? Math.min(circ / 2, L.arc * lay.r / lay.s) : circ / 2;
      const band = windowed || len > circ * 1.04, loop = windowed ? Math.max(len, 2 * half + 2.5) : len;
      perRad = band ? lay.r / lay.s : len / (2 * Math.PI);
      // the turn eases toward its aim; at rest it settles with the nearest piece at the top
      if (clock - lastTurn > .28 && onWheel.length) { let bestS = 0, bd2 = 1e9; for (const off of offs) { const d = wrapS(off - aim, loop); if (Math.abs(d) < bd2) { bd2 = Math.abs(d); bestS = d; } } aim += bestS * Math.min(1, dt * 7); }
      scroll += (aim - scroll) * Math.min(1, dt * 14);
      if (!open) { aim = scroll; }
      let frontD = 1e9, fr: Piece | null = null;
      const want = new Map<string, { x: number; y: number; s: number; label: boolean; fade: number; wheel: boolean; focus: number; dz: number; wide?: boolean /* (task TS4) */ }>();
      onWheel.forEach((p, i) => {
        const s0 = wrapS(offs[i] - scroll, loop);
        // the grown piece at the top pushes its neighbours aside (a lens over the band), so it never sits on them
        const s = s0 + Math.sign(s0) * (L.grow - 1) * .62 * T.MathUtils.smoothstep(Math.abs(s0), 0, 1.1) * (band ? 1 : 1 - T.MathUtils.smoothstep(Math.abs(s0), len / 2 - 2, len / 2));
        // (WH1) out of the ring: as it opens the pieces spin out along it from his chest, and are drawn back in as it closes
        const a = angleOf(s) + (1 - ease) * 1.6, r = lay.r * ease;
        // a band longer than the arc in view runs out of sight at its ends (round the back), leaving a gap there (never two ends
        // on each other)
        const fade = band ? 1 - T.MathUtils.smoothstep(Math.abs(s), half - (windowed ? .95 : 1.25), half - (windowed ? .05 : .55)) : 1;
        if (Math.abs(s0) < frontD) { frontD = Math.abs(s0); fr = p; }
        const far = T.MathUtils.smoothstep(Math.abs(s0), 0, 2.4);   // 0 at the top, 1 two pieces away and on
        want.set(p.id, { x: lay.cx + Math.cos(a) * r, y: lay.cy - Math.sin(a) * r, s: (shapeOf(p.kind) === 'letters' ? L.wordK : 1) * (1 - L.farShrink * far), label: false, fade, wheel: true, focus: 0, dz: -L.back * (far + (windowed ? 1 - fade : 0)) });
      });
      front = fr; const fp = fr as Piece | null;
      const big = hoverId && want.has(hoverId) ? hoverId : fp?.id;
      if (big && open) { const w = want.get(big)!; w.s *= L.grow; w.label = true; w.focus = 1; w.dz = L.near; }
      if (fp && open && hoverId && hoverId !== fp.id) { const w = want.get(fp.id)!; w.s *= 1.18; w.focus = .6; }
      // the row: above the wheel, across the view, never over him
      row.forEach((p, i) => { const u = i - (row.length - 1) / 2, x = Math.max(rowS, Math.min(rect.width - rowS, lay.cx + u * rowS * 1.32));
        want.set(p.id, { x, y: lay.rowY, s: (shapeOf(p.kind) === 'letters' ? L.wordK : 1) * L.row / L.piece, label: true, fade: 1, wheel: false, focus: 1, dz: 0 }); });
      // (WH1) nothing on his head or face: a piece that would cover it steps aside, to the side of his head it is on (toward the
      // middle of the view when it is right over him), keeping its height; and every piece stays whole on the page
      if (lay.hr > 0) for (const w of want.values()) { const rad = lay.s * w.s * .6 + lay.hr, dx = w.x - lay.hx, dy = w.y - lay.hy;
        if (Math.abs(dy) < rad && Math.abs(dx) < rad) { const side = Math.abs(dx) > 2 ? Math.sign(dx) : (lay.hx > rect.width / 2 ? -1 : 1); w.x = lay.hx + side * Math.sqrt(Math.max(0, rad * rad - dy * dy)) * 1.02; } }
      for (const w of want.values()) { const half = lay.s * w.s * .5; w.x = Math.min(rect.width - half, Math.max(half, w.x)); w.y = Math.min(rect.height - half * .8, Math.max(half * .8, w.y)); }
      // (task TS4, TS2-D6) nor on anyone else's face: the grown piece at the top steps aside as far as it must (its neighbours give a little with it), and the
      // row moves over as one; not at all when there is no room to clear them
      { const fs = open && k > .5 ? o.faces?.() ?? [] : [], ws = [...want.values()], rim = (w: typeof ws[0]) => lay.s * w.s * .62, give = (w: typeof ws[0]) => w.focus === 1 ? 1 : Math.max(0, 1 + w.dz / L.back) * .6;   // (task TS4)
        for (const [id, w] of want) w.wide = shapeOf(list.find(p => p.id === id)?.kind ?? row.find(p => p.id === id)!.kind) === 'letters';   // (task TS4) (a word is wider than it is high)
        const step = (group: typeof ws, lim: number, was: number) => {   // (task TS4)
          // (TS4-R10: the picture stopped with its rim on the face: the rim as it is drawn, and half a head of air; its neighbours are asked as well, when there is a place where all are clear)   // (task TS4)
          const offFaces = (w: typeof ws[0], d: number) => fs.every(f => Math.hypot((w.x + d - f[0]) / (w.wide ? 1.5 : 1), w.y - f[1]) >= rim(w) + f[2] * 1.5), sides_ = (d: number) => !group[0]?.wheel || ws.every(w => !w.wheel || w.fade < .3 || group.includes(w) || offFaces(w, d * give(w)));   // (task TS4)
          const clear = (d: number) => group.every(w => offFaces(w, d) && Math.hypot(w.x + d - lay.hx, w.y - lay.hy) >= Math.min(lay.s * w.s * .6 + lay.hr, Math.hypot(w.x - lay.hx, w.y - lay.hy)) - .5 && w.x + d > lay.s * w.s * .5 && w.x + d < rect.width - lay.s * w.s * .5);   // (task TS4)
          if (!fs.length || !group.length || clear(0)) return 0; const sides = Math.abs(was) > 1 ? [[Math.sign(was)], [-Math.sign(was)]] : [[1, -1]];   // (task TS4) (a side once taken is kept while it clears them: a head sways, and the piece went to and fro)
          for (const all of [true, false]) for (const sd of sides) for (let n = 1; n <= 20; n++) for (const sg of sd) { const d = sg * lim * n / 20; if (clear(d) && (!all || sides_(d))) return d; } return 0; };   // (task TS4)
        const e = Math.min(1, dt * 5), top = ws.filter(w => w.wheel && w.focus === 1), rowW = ws.filter(w => !w.wheel);   // (task TS4)
        asideTop += (step(top, lay.s * 1.9, asideTop) - asideTop) * e; asideRow += (step(rowW, rowS * 1.9, asideRow) - asideRow) * e;   // (task TS4)
        for (const w of ws) w.x += w.wheel ? asideTop * give(w) : asideRow; }   // (task TS4)
      let rank = 0;
      const order = [...onWheel, ...row].sort((a, b) => (want.get(a.id)!.focus - want.get(b.id)!.focus) || (want.get(a.id)!.dz - want.get(b.id)!.dz));
      for (const p of order) {
        let c = cards.get(p.id); if (!c) { c = card(p); cards.set(p.id, c); }
        const w = want.get(p.id)!; c.seen = frame;
        if (c.onWheel !== w.wheel) { c.onWheel = w.wheel; c.move = 0; }
        c.move = Math.min(1, c.move + dt * 4);
        c.focus += (w.focus - c.focus) * Math.min(1, dt * 10);
        const dz = w.dz * ease, target = at(w.x, w.y, dz);
        if (c.move < 1) c.at.lerp(target, Math.min(1, dt * 12)); else c.at.copy(target);   // (on the wheel: exactly on its circle)
        c.g.position.copy(c.at); c.g.quaternion.copy(camQ);
        c.grow += (w.s - c.grow) * Math.min(1, dt * 10); c.fade += (w.fade - c.fade) * Math.min(1, dt * 10);
        c.k += ((open ? 1 : 0) - c.k) * Math.min(1, dt * 8);
        const persp = Math.max(.2, (depth - dz) / depth);   // (nearer the eye: drawn smaller in metres for the same size on the page)
        const size = lay.s * W * c.grow * c.k * ease * (.6 + .4 * c.fade) * persp;
        c.g.scale.setScalar(Math.max(.001, size)); c.g.visible = c.fade > .02;
        const recede = .86 + .14 * c.focus;
        for (const m of c.mats) { m.uniforms.alpha.value = c.fade * (m.uniforms.mode.value < .5 && c.label && m !== c.mats[0] ? 1 : recede); m.uniforms.focus.value = c.focus; m.uniforms.glow.value = 1 + .15 * c.focus; }
        if (c.label) c.label.visible = w.label && c.fade > .5;
        const ord = 40 + (rank++); c.g.children.forEach((ch, j) => { ch.renderOrder = ord * 5 + j; });
        v.copy(c.at).project(cam); c.sx = (v.x * .5 + .5) * rect.width; c.sy = (-v.y * .5 + .5) * rect.height; c.rp = lay.s * c.grow * ease;
      }
      for (const [id, c] of cards) if (c.seen !== frame) { c.g.removeFromParent(); for (const gg of c.geos) gg.dispose(); for (const m of c.mats) m.dispose(); cards.delete(id); }
      // threads of light between the pieces in the row
      threads.forEach((b, i) => { const a = row[i] && cards.get(row[i].id), z = row[i + 1] && cards.get(row[i + 1].id); b.mesh.visible = !!(a && z) && k > .2;
        if (a && z) { b.set(a.at, z.at, lay.s * W * .05 * (1 + Math.sin(frame * .2 + i) * .3)); setHolo(b.mesh.material as T.Material, { opacity: .6 * ease }); } });
      root.visible = k > .001 || glowK > .01;
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
/** s wrapped into [-len/2, len/2) */
function wrapS(s: number, len: number) { if (len <= 0) return s; return ((s % len) + len * 1.5) % len - len / 2; }
export type PieceWheel = ReturnType<typeof pieceWheel>;
