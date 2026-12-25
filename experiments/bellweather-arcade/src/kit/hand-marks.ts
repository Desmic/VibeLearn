import * as T from 'three';

// (task HN1, the whole file) One family of marks for what a hand can do, painted in light in the world: a key with its letter, a finger, a mouse, a pad's
// button, and what is done with it (pressed, held, dragged, flicked up). A mark and no words: only the name that stands on the key itself.
// The look is the touch mark's (kit/inward-ring.ts `touchMark`): a hoop of gold, the air's dark behind it, letters of light with an ink edge.
//   const m = handMark();   scene.add(m.root);   m.show({ kind: 'key', key: 'Space', over: 'up' });   each frame: m.tick(dt, on)
//   m.place = (cam) => ({ at, px })   where it stands and how tall one key is on the screen (px); asked for with the lens the picture is drawn with
// It never takes a touch. Game-agnostic.

export type HandPicture =
  | { kind: 'key'; key: string; /** kept down: its hoop fills */ hold?: boolean; /** what it does: up, wings opening, a voice, a line sent */ over?: 'up' | 'wings' | 'voice' }
  /** four keys as they lie under the hand: up, left, down, right */
  | { kind: 'keys'; keys: [string, string, string, string]; down?: () => boolean[] }
  | { kind: 'finger'; does: 'tap' | 'hold' | 'drag' | 'flick' | 'flick-hold' }
  | { kind: 'mouse'; does: 'tap' | 'drag' }
  /** a pad's stick, with its letter: pushed up, or from side to side */
  | { kind: 'stick'; key: string; does: 'up' | 'sides' }
  /** nothing to press: a hoop that breathes */
  | { kind: 'breath' };

const W = 768, H = 448, U = 100;   // (px of its canvas; one key is U tall)
const GOLD = '#ffd36b', LIGHT = '#fff1c4', INK = '#2a1c3a', FACE = '"Caveat Brush", Georgia, serif';
const clamp = (x: number) => Math.max(0, Math.min(1, x)), ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

function pill(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, bright = 1, fill = -1) {
  const r = h / 2, path = () => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); };
  g.save(); g.shadowColor = INK; g.shadowBlur = 26; g.fillStyle = 'rgba(42,28,58,.66)'; path(); g.fill(); g.restore();
  g.save(); g.globalAlpha *= fill >= 0 ? .45 : bright; g.shadowColor = GOLD; g.shadowBlur = 14; g.strokeStyle = GOLD; g.lineWidth = 7; path(); g.stroke(); g.restore();
  if (fill < 0) return; const len = 2 * (w - h) + Math.PI * h;   // (held: the hoop fills with light, from its top left round)
  g.save(); g.shadowColor = GOLD; g.shadowBlur = 22; g.strokeStyle = LIGHT; g.lineWidth = 11; g.lineCap = 'round'; g.setLineDash([len * clamp(fill), len * 2]); path(); if (fill > .01) g.stroke(); g.restore();
}
function letters(g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number) {
  g.save(); g.font = `400 ${size}px ${FACE}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; const m = g.measureText(s), by = y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.strokeStyle = INK; g.lineWidth = size * .16; g.strokeText(s, x, by); g.shadowColor = GOLD; g.shadowBlur = 10; g.fillStyle = LIGHT; g.fillText(s, x, by); g.restore();
}
/** strokes of light with the dark behind them */
function strokes(g: CanvasRenderingContext2D, path: () => void, width: number, alpha = 1) {
  g.save(); g.globalAlpha *= alpha; g.lineCap = g.lineJoin = 'round'; g.shadowColor = INK; g.shadowBlur = 16; g.strokeStyle = 'rgba(42,28,58,.8)'; g.lineWidth = width * 2.1; path(); g.stroke();
  g.shadowColor = GOLD; g.shadowBlur = 12; g.strokeStyle = GOLD; g.lineWidth = width; path(); g.stroke(); g.restore();
}
const chevron = (g: CanvasRenderingContext2D, x: number, y: number, s: number, dx: number, dy: number) => () => { g.beginPath(); g.moveTo(x - dx * s * .5 - dy * s, y - dy * s * .5 - dx * s); g.lineTo(x + dx * s * .5, y + dy * s * .5); g.lineTo(x - dx * s * .5 + dy * s, y - dy * s * .5 + dx * s); };
function arrow(g: CanvasRenderingContext2D, name: string, x: number, y: number, size: number) {
  const d = ({ '↑': [0, -1], '↓': [0, 1], '←': [-1, 0], '→': [1, 0] } as Record<string, [number, number]>)[name]; if (!d) return letters(g, name, x, y, size); const s = size * .34;
  strokes(g, () => { g.beginPath(); g.moveTo(x - d[0] * s, y - d[1] * s); g.lineTo(x + d[0] * s, y + d[1] * s); g.moveTo(x + d[0] * s * .1 - d[1] * s * .8, y + d[1] * s * .1 - d[0] * s * .8); g.lineTo(x + d[0] * s, y + d[1] * s); g.lineTo(x + d[0] * s * .1 + d[1] * s * .8, y + d[1] * s * .1 + d[0] * s * .8); }, 8);
}
function finger(g: CanvasRenderingContext2D, x: number, y: number, down: number, wave: number) {
  g.save(); g.globalAlpha *= .35 + .65 * down; pill(g, x, y, U * .86, U * .86); g.shadowColor = GOLD; g.shadowBlur = 16; g.fillStyle = LIGHT; g.beginPath(); g.arc(x, y, U * (.2 + .05 * (1 - down)), 0, 7); g.fill(); g.restore();
  if (wave > 0 && wave < 1) { g.save(); g.globalAlpha *= (1 - wave) * .9; g.strokeStyle = GOLD; g.lineWidth = 6; g.beginPath(); g.arc(x, y, U * (.43 + wave * .5), 0, 7); g.stroke(); g.restore(); }
}
function mouse(g: CanvasRenderingContext2D, x: number, y: number, press: number) {
  const w = U * .78, h = U * 1.16, r = w * .48, body = () => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); };
  g.save(); g.shadowColor = INK; g.shadowBlur = 26; g.fillStyle = 'rgba(42,28,58,.66)'; body(); g.fill(); g.restore();
  if (press > 0) { g.save(); g.globalAlpha *= press; body(); g.clip(); g.fillStyle = LIGHT; g.fillRect(x - w / 2, y - h / 2, w / 2, h * .42); g.restore(); }
  strokes(g, () => { body(); g.moveTo(x, y - h / 2); g.lineTo(x, y - h * .08); g.moveTo(x - w / 2, y - h * .08); g.lineTo(x + w / 2, y - h * .08); }, 6);
}

/** draws `p` at `t` seconds of its showing; the middle of its key is the middle of the canvas, a little below it when something rises over it */
function paint(g: CanvasRenderingContext2D, p: HandPicture, t: number) {
  g.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2;
  if (p.kind === 'breath') { const b = .5 + .5 * Math.sin(t * 2.2); g.save(); g.globalAlpha = .4 + .6 * b; g.shadowColor = GOLD; g.shadowBlur = 30; g.strokeStyle = GOLD; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, U * (.5 + .08 * b), 0, 7); g.stroke(); g.restore(); return; }
  if (p.kind === 'keys') { const on = p.down?.() ?? [], turn = Math.floor(t / .7) % 4, one = on.some(Boolean), s = U * .92, at: [number, number][] = [[0, -.54], [-1.06, .54], [0, .54], [1.06, .54]], order = [0, 1, 2, 3];
    at.forEach(([x, y], i) => { const lit = one ? !!on[i] : order[turn] === i, X = cx + x * U, Y = cy + y * U + (lit ? 4 : 0); g.save(); g.globalAlpha = lit ? 1 : .72; pill(g, X, Y, s, s, 1, lit ? 1 : -1); arrow(g, p.keys[i], X, Y, s * .74); g.restore(); }); return; }
  if (p.kind === 'key') {
    const u = (t % 2.2) / 2.2, down = p.hold ? ease(u / .1) * (1 - ease((u - .86) / .1)) : ease((u - .1) / .08) * (1 - ease((u - .3) / .1)), y = cy + (p.over ? U * .55 : 0) + down * 5; g.font = `400 ${U * .62}px ${FACE}`; const w = Math.max(U, g.measureText(p.key).width + U * .62);
    if (!p.hold) { const v = (u - .16) / .5; if (v > 0 && v < 1) { g.save(); g.globalAlpha = (1 - v) * .8; g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.roundRect(cx - w / 2 - v * 26, y - U / 2 - v * 26, w + v * 52, U + v * 52, U / 2 + v * 26); g.stroke(); g.restore(); } }
    pill(g, cx, y, w, U, 1, p.hold ? (u < .86 ? ease((u - .06) / .66) : 1 - ease((u - .86) / .1)) : -1); letters(g, p.key, cx, y, U * .62); const top = y - U * .5;
    if (p.over === 'up') for (let i = 0; i < 2; i++) { const v = clamp((u - .14 - i * .1) / .5); if (v > 0) strokes(g, chevron(g, cx, top - 26 - v * 62 + i * 30, 26, 0, -1), 9, Math.sin(Math.PI * v)); }
    if (p.over === 'wings') { const o = p.hold ? ease((u - .1) / .3) * (1 - ease((u - .86) / .12)) : 1, Y = top - 34; strokes(g, () => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, Y + 14); g.quadraticCurveTo(cx + s * 40 * o, Y - 46 * o, cx + s * 118 * o, Y - 14 * o); g.quadraticCurveTo(cx + s * 60 * o, Y - 8, cx, Y + 14); g.stroke(); } g.beginPath(); }, 8, .25 + .75 * o); }
    if (p.over === 'voice') { const Y = top - 46; strokes(g, () => { g.beginPath(); g.ellipse(cx, Y - 8, 13, 24, 0, 0, 7); g.moveTo(cx + 25, Y - 4); g.arc(cx, Y - 4, 25, 0, Math.PI); g.moveTo(cx, Y + 21); g.lineTo(cx, Y + 31); }, 6); if (down > .5) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const a = .5 + .5 * Math.sin(t * 7 - i * 1.2); strokes(g, () => { g.beginPath(); g.arc(cx + s * 16, Y - 6, 34 + i * 20, s > 0 ? -.6 : Math.PI - .6, s > 0 ? .6 : Math.PI + .6); }, 5, a); } }
    return; }
  if (p.kind === 'stick') { const s = Math.sin(t * 2.6), dx = p.does === 'sides' ? s * U * .26 : 0, dy = p.does === 'up' ? -ease(.5 + .5 * s) * U * .3 : 0; pill(g, cx, cy, U * 1.3, U * 1.3, .7); pill(g, cx + dx, cy + dy, U * .82, U * .82); letters(g, p.key, cx + dx, cy + dy, U * .5);
    if (p.does === 'up') strokes(g, chevron(g, cx, cy - U * .92, 20, 0, -1), 8); else for (const d of [-1, 1]) strokes(g, chevron(g, cx + d * U, cy, 20, d, 0), 8, clamp(.35 + d * s)); return; }
  if (p.does === 'drag') { const s = Math.sin(t * 2.1), x = cx + s * U * .75; for (const d of [-1, 1]) strokes(g, chevron(g, cx + d * U * 1.75, cy, 24, d, 0), 9, clamp(.4 + d * s * .8)); strokes(g, () => { g.beginPath(); g.moveTo(cx - U * 1.35, cy + U * .8); g.quadraticCurveTo(cx, cy + U * 1.12, cx + U * 1.35, cy + U * .8); }, 5, .45);
    if (p.kind === 'mouse') mouse(g, x, cy, 1); else finger(g, x, cy, 1, 0); return; }
  if (p.does === 'tap') { const u = (t % 1.6) / 1.6, down = ease((u - .15) / .1) * (1 - ease((u - .4) / .12)), wave = (u - .25) / .6; if (p.kind === 'mouse') { mouse(g, cx, cy, down); return; } finger(g, cx, cy, .55 + .45 * down, wave); return; }
  if (p.does === 'hold') { const u = (t % 2.2) / 2.2, down = ease(u / .1) * (1 - ease((u - .86) / .1)); finger(g, cx, cy, .5 + .5 * down, 0); pill(g, cx, cy, U * .86, U * .86, 1, u < .86 ? ease((u - .06) / .66) : 1 - ease((u - .86) / .1)); g.save(); g.globalAlpha = .5 + .5 * down; g.fillStyle = LIGHT; g.beginPath(); g.arc(cx, cy, U * .2, 0, 7); g.fill(); g.restore(); return; }
  // a thumb set down and thrown up; kept there, its hoop fills
  { const hold = p.does === 'flick-hold', T1 = hold ? 2.2 : 1.5, u = (t % T1) / T1, f = ease((u - (hold ? .1 : .2)) / (hold ? .12 : .18)), y = cy + U * .9 - f * U * 1.7, gone = ease((u - .84) / .12), a = ease(u / .08) * (1 - gone); g.save(); g.globalAlpha = a;
    strokes(g, () => { g.beginPath(); g.moveTo(cx, cy + U * .9); g.lineTo(cx, y); }, 7, f * .7); finger(g, cx, y, 1, 0); if (hold) pill(g, cx, y, U * .86, U * .86, 1, ease((u - .24) / .5)); if (hold) { g.fillStyle = LIGHT; g.beginPath(); g.arc(cx, y, U * .2, 0, 7); g.fill(); } g.restore();
    if (!hold) strokes(g, chevron(g, cx, cy - U * 1.42, 26, 0, -1), 9, f * a); }
}

export function handMark() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!, tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter;
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }), root = new T.Mesh(new T.PlaneGeometry(W / U, H / U), mat); root.name = 'hand-mark'; root.renderOrder = 39; root.frustumCulled = false; root.visible = false; root.raycast = () => {};
  let p: HandPicture | null = null, k = 0, t = 0, drawn = -1; const v = new T.Vector3();
  const api = {
    root, get shown() { return k; }, get picture() { return p; },
    /** another picture (the same one goes on) */
    show(next: HandPicture) { p = next; },
    /** back to the start of its little act */
    again() { t = 0; drawn = -1; },
    /** where it stands and how tall one key of it is on the screen */
    place: null as null | ((cam: T.Camera) => { at: T.Vector3; px: number } | null),
    most: 1,
    tick(dt: number, on: boolean) { k = clamp(k + (on ? dt * 2.6 : -dt * 5)); root.visible = k > .01 && !!p; if (!root.visible) { t = 0; drawn = -1; return; } t += dt; mat.opacity = ease(k) * api.most; if (drawn < 0 || t - drawn > .03) { drawn = t; paint(g, p!, t); tex.needsUpdate = true; } },
  };
  // (placed with the lens this very picture is drawn with: it hangs still beside whoever it belongs to)
  root.onBeforeRender = (r, _s, cam) => { const q = api.place?.(cam); if (!q) { root.matrixWorld.makeScale(0, 0, 0); return; } const P = cam as T.PerspectiveCamera, z = -v.copy(q.at).applyMatrix4(cam.matrixWorldInverse).z, h = r.domElement.clientHeight || innerHeight, s = P.isPerspectiveCamera && z > .05 ? q.px * 2 * z * Math.tan(T.MathUtils.degToRad(P.getEffectiveFOV()) / 2) / h : 0; root.matrixWorld.compose(q.at, cam.getWorldQuaternion(new T.Quaternion()), v.setScalar(s)); };
  root.matrixAutoUpdate = false; root.matrixWorldAutoUpdate = false;
  return api;
}
export type HandMark = ReturnType<typeof handMark>;
