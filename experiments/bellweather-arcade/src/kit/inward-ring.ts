import * as T from 'three';
import { glowTexture } from './letter-creature';
import { lettersOfLight, repaintLetters } from './piece-wheel';
import type { Ghost } from './inward-rules';

// Looking inward (task PF3, laid out again by task PS1; docs/THE-WHOLE-GAME.md section 3 row 1): a speaker's ring opens round
// him, upright, facing the eye, wide enough that nothing written on it lies over his body. One view of his engine, in light:
//   the ribbon  what is in front of him: the last words he heard or said, as pearls on the ring with their words outside it. The
//               newest stands level with his chest on the right; the ones before it go up over his head and round, so the row
//               reads left to right into the newest. His own words are lit from inside (gold), a heard one from outside (a dark
//               pearl with a lilac light on its edge); both grow smaller and fainter toward the end of the ribbon. A word that
//               no longer matters (`old`) keeps its pearl and loses its lettering.
//   what he knows  his other words: small gold lights along the ring's foot, brighter the more often he has met them.
//   the ghosts  what would follow: from the newest word threads of light run on to the likeliest next words, the likeliest
//               level with it, largest and brightest, the others falling away below; one he cannot say is unlit.
// The letters are the piece wheel's own (kit/piece-wheel.ts lettersOfLight): no plates and no panels. Sizes are fractions of the
// view's height at his depth, so they read on a small screen and never fill a near lens. Game-agnostic: the caller gives the
// words and their states each frame, and asks which ghost a tap is on.
export interface RibbonBead { id: number; word: string; mine: boolean; inner: number; old?: boolean }
export interface KnownBead { word: string; inner: number }

export type WordLight = 'own' | 'heard' | 'dark' | 'pale' | 'ink';
const LIGHTS: Record<WordLight, { colour: string; letter: string; halo: string; stroke: boolean }> = {
  own: { colour: '#ffc23d', letter: '#fff1c4', halo: '#2a1c3a', stroke: true },
  heard: { colour: '#5a43a8', letter: '#f0e8ff', halo: '#231a48', stroke: false },
  dark: { colour: '#3a3560', letter: '#d6cfec' /* (task SB3: was #bdb6d6, too faint to read on a phone) */, halo: '#1d1a34', stroke: false },
  pale: { colour: '#dfe6f4', letter: '#ffffff', halo: '#2b2c44', stroke: false },
  ink: { colour: '#ffffff', letter: '#251d49' /* (task SM1: was #37305e) */, halo: '#f4f4f8', stroke: false },
};
const PX = 96, PAD = 58, FULL = (PX * 1.5 + PAD * 2) / PX;   // (lettersOfLight's canvas: how tall it is against its letters)
const plate = new T.PlaneGeometry(1, 1);
// (how wide a word's letters really are, in letter heights: the canvas keeps a short word a wider plane)
let ruler: CanvasRenderingContext2D | null = null;
const inkWidth = (w: string) => { ruler ??= document.createElement('canvas').getContext('2d')!; ruler.font = `400 ${PX}px "Caveat Brush", Georgia, serif`; return ruler.measureText(w).width / PX; };
/** a word in light, as the wheel letters it. `size(f)` makes its letters `f` tall and returns how wide they are */
export function litWord(word: string, light: WordLight) {
  const mat = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  const mesh = new T.Mesh(plate, mat); mesh.renderOrder = 34; mesh.frustumCulled = false; mesh.userData.word = word;
  let aspect = 1, now: WordLight | null = null;
  const dress = (l: WordLight) => { if (l === now) return; now = l; const r = lettersOfLight(word, LIGHTS[l]); mat.map = r.tex; aspect = r.aspect; mat.needsUpdate = true; };
  dress(light);
  return { mesh, mat, word, dress,
    widthAt: (f: number) => inkWidth(word) * f,
    size(f: number) { mesh.scale.set(aspect * FULL * f, FULL * f, 1); },
    dispose() { mesh.removeFromParent(); mat.dispose(); } };
}
export type LitWord = ReturnType<typeof litWord>;
/** the height of the view (m) at a point's depth, and the point in the camera's own space */
export function viewAt(camera: T.Camera, at: T.Vector3, out = new T.Vector3()) {
  out.copy(at).applyMatrix4(camera.matrixWorldInverse); const p = camera.projectionMatrix.elements, d = Math.max(.6, -out.z);
  return { v: out, depth: d, h: 2 * d / p[5], w: 2 * d / p[0] };
}

// a pearl: `own` lit from inside (its light is its middle), `heard` lit from outside (a dark body, light on one edge)
const pearls = new Map<string, T.Texture>();
function pearlTexture(kind: 'own' | 'heard' | 'dark') {
  const hit = pearls.get(kind); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  if (kind === 'own') {
    let r = g.createRadialGradient(64, 64, 4, 64, 64, 63); r.addColorStop(0, 'rgba(255,214,110,.95)'); r.addColorStop(.42, 'rgba(255,190,70,.55)'); r.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    r = g.createRadialGradient(64, 64, 2, 64, 64, 30); r.addColorStop(0, '#fffdf0'); r.addColorStop(.55, '#ffe59a'); r.addColorStop(1, '#f2a93a'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill();
  } else {
    const lit = kind === 'heard'; g.shadowColor = 'rgba(28,20,60,.6)'; g.shadowBlur = 12;
    let r = g.createRadialGradient(46, 44, 4, 64, 64, 34); r.addColorStop(0, lit ? '#a98cf0' : '#4a4568'); r.addColorStop(.5, lit ? '#4b3a86' : '#322e4c'); r.addColorStop(1, lit ? '#2a2058' : '#232038'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 32, 0, 7); g.fill(); g.shadowBlur = 0;
    if (lit) { g.lineCap = 'round'; g.shadowColor = '#c9a6ff'; g.shadowBlur = 12; g.strokeStyle = '#e9d9ff'; for (const [w, a] of [[17, .5], [10, 1]] as const) { g.lineWidth = w; g.globalAlpha = a; g.beginPath(); g.arc(64, 64, 30, Math.PI * .92, Math.PI * 1.72); g.stroke(); } g.globalAlpha = 1; }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; pearls.set(kind, t); return t;
}
function pearl(kind: 'own' | 'heard' | 'dark') { const m = new T.Mesh(plate, new T.MeshBasicMaterial({ map: pearlTexture(kind), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 32; m.frustumCulled = false; return m; }

/** sizes as fractions of the view's height at his depth, unless said */
export interface RingLook { newest: number; past: number; least: number; first: number; other: number; pearl: number; step: number; clear: number; widest: number; dim: number; dimSecs: number }
const LOOK: RingLook = { newest: .076, past: .062, least: .057, first: .082, other: .062, pearl: .05, step: .108,
  /** the ring's radius (m) that clears his body, and the most of the view's height it may take */
  clear: 1.08, widest: .34, dim: .26, dimSecs: 2.4 };

/** (task SB3, AS1226-03) the same sizes while one thing leads (`lead`); `keep`: how many words before the newest keep their letters */
const LEAD = { newest: .062, past: .05, first: .094, step: .122, dim: .55, keep: 3 };

export function inwardRing(parent: T.Object3D, camera: T.Camera, o: { ribbonLen: number; middle: number; look?: Partial<RingLook> }) {
  const L = { ...LOOK, ...o.look }, root = new T.Group(); root.name = 'inward-ring'; parent.add(root);
  // the dim: a dark shell round the camera, drawn over the world and under the ring; it comes slowly and stays light
  const dome = new T.Mesh(new T.SphereGeometry(4, 24, 16), new T.MeshBasicMaterial({ color: '#1a1046', transparent: true, opacity: 0, side: T.BackSide, depthTest: false, depthWrite: false, toneMapped: false }));
  dome.renderOrder = 24; dome.frustumCulled = false; dome.name = 'inward-dim'; root.add(dome);
  // everything written stands on one plane through him, facing the eye: x right, y up, in view heights
  const board = new T.Group(); root.add(board);
  // the ring: a hair of light all round, and over it the ribbon, a soft band from the newest word back to the oldest
  const band = (seg: number) => { const pos: number[] = [], idx: number[] = []; for (let i = 0; i <= seg; i++) { pos.push(i / seg, -1, 0, i / seg, 1, 0); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; };
  const arcMat = (tail: number) => new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    uniforms: { a0: { value: 0 }, a1: { value: 6.2832 }, r: { value: .3 }, w: { value: .01 }, k: { value: 0 }, t: { value: 0 }, tail: { value: tail } },
    vertexShader: `uniform float a0, a1, r, w, t, tail; varying vec2 q; void main(){ q = position.xy; float a = mix(a0, a1, q.x), ww = w * mix(1., .35, q.x * tail);
      float rr = r + q.y * ww + tail * w * .35 * sin(a * 5. - t * 1.3); gl_Position = projectionMatrix * modelViewMatrix * vec4(cos(a) * rr, sin(a) * rr, 0., 1.); }`,
    fragmentShader: `uniform float k, tail, t; varying vec2 q; void main(){ float edge = 1. - q.y * q.y; float along = mix(1., pow(1. - q.x, .8), tail) * (1. + tail * .25 * sin(q.x * 40. + t * 2.2));
      vec3 c = mix(vec3(1., .86, .5), vec3(.78, .64, 1.), q.x * tail); gl_FragColor = vec4(c, edge * along * k * mix(1., smoothstep(0., .07, q.x), tail)); /* (task ST3) its head comes up softly: with no pearl on it yet it ended in a square */ }` });
  const hair = new T.Mesh(band(96), arcMat(0)), ribbonM = new T.Mesh(band(96), arcMat(1)); hair.renderOrder = 29; ribbonM.renderOrder = 30; hair.frustumCulled = ribbonM.frustumCulled = false; board.add(hair, ribbonM);
  interface Rect { x0: number; x1: number; y0: number; y1: number }
  type Bead = { /** (task SB3) its word stands inside the ring now */ inside?: boolean; p: T.Mesh; own: boolean; w: LitWord; a: number; x: number; y: number; f: number; o: number; seen: number };
  const beads = new Map<string, Bead>(), known = new Map<string, { p: T.Mesh; seen: number; o: number }>();
  type Gh = { /** (task ST3) its key, on the pearl */ n?: { w: LitWord; i: number } | null; w: LitWord; p: T.Mesh; own: string; line: T.Mesh; x: number; y: number; f: number; o: number; seen: number; rect: Rect };
  const ghosts = new Map<string, Gh>();
  const lineGeo = plate.clone().translate(.5, 0, 0);
  let k = 0, dimK = 0, frame = 0, clock = 0, newest = '', hv = 4, wv = 8, cx = 0, cy = 0; let taken: Rect[] = [];
  const view = new T.Vector3(), mid = new T.Vector3(), q = new T.Vector3();
  const hits = (a: Rect, b: Rect, m = .006) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
  const litWidth = (w: string) => ghosts.get(w)?.w.widthAt(1) ?? w.length * .5;
  const world = (x: number, y: number) => board.localToWorld(new T.Vector3(x, y, 0));
  let written: Rect | null = null;   // (task SB3)
  let faces: Rect[] = [];   // (task ST3)
  const headV = new T.Vector3(); let feet: T.Vector3 | null = null; const centreTop = () => feet ? headV.copy(feet).setY(feet.y + 1.9).applyMatrix4(camera.matrixWorldInverse).y / hv : 0;   // (task SB3: his crown, in view heights)
  const api = {
    root,
    /** (task SB3, AS1226-03) one thing leads: what he can say now. The newest word is what it goes on from; of the ones before it the last `past` keep their letters, smaller and dimmer, none twice, with air between; the ring and his known words are a whisper */ lead: false,
    /** (task ST3) a keyboard is in use: each word on offer carries the number that says it */ keys: false,
    /** (task SB3) where something else is being read behind the ribbon (a box of the frame, -.5 .. +.5): a spent pearl goes out over it */
    set written(b: Rect | null) { written = b; },
    /** (task ST3) people's heads behind it (boxes of the frame): no word stands on one, and a pearl over one is faint */
    set faces(b: Rect[]) { faces = b; },
    /** 0 closed .. 1 open */
    get openness() { return k; },
    /** draw it round `centre` (his feet); `open` fades it in or out */
    update(dt: number, centre: T.Vector3, open: boolean, ribbon: RibbonBead[], knows: KnownBead[], gs: (Ghost & { own?: boolean })[]) {
      feet = centre; /* (task SB3) */ frame++; clock += dt; k = Math.max(0, Math.min(1, k + (open ? dt * 1.3 : -dt * 2.2))); dimK = Math.max(0, Math.min(1, dimK + (open ? dt : -dt) / L.dimSecs)); repaintLetters();
      root.visible = k > .001 || dimK > .001; board.visible = k > .001;
      dome.visible = dimK > .001; dome.layers.set(0); camera.getWorldPosition(dome.position); dome.parent?.worldToLocal(dome.position);   // (layer 0: on the late layer it is not drawn from inside)
      (dome.material as T.MeshBasicMaterial).opacity = L.dim * dimK * dimK * (3 - 2 * dimK);
      if (!board.visible) { taken = []; for (const e of beads.values()) { e.p.removeFromParent(); (e.p.material as T.Material).dispose(); e.w.dispose(); } beads.clear(); return; }
      const ease = k * k * (3 - 2 * k), V = viewAt(camera, mid.copy(centre).setY(centre.y + o.middle), view); hv = V.h; wv = V.w / V.h;
      const R = Math.min(L.widest, Math.max(L.clear / hv, .25)) * (.5 + .5 * ease);
      // the ring is his: it stands round his chest, moved only as far as keeps its top and the words over it in the frame
      cx = view.x / hv; cy = view.y / hv; const top = .47 - R - L.past * 1.7; const y = Math.min(cy, Math.max(top, cy - .09));
      board.position.copy(mid).addScaledVector(q.setFromMatrixColumn(camera.matrixWorld, 1), (y - cy) * hv); cy = y; board.quaternion.copy(camera.quaternion); board.scale.setScalar(hv);
      const P = L.pearl, rects: Rect[] = [], n = ribbon.length, lead = api.lead, a0 = lead ? .5 : .1 /* (task SB3: at the seal his newest word stands higher on the ring, so that what he can say does not lie over the woman on the seat) */, can = lead && gs.some(x => x.usable), airy = lead ? .02 : .006, told = new Set<string>(); let wordsUp0 = 0;   // (task SB3, AS1226-03)
      // the ribbon: newest first, each word outside its pearl, moved on round until it is clear of the ones before it
      let a = a0, last = a0, lettered = true;
      const read: Rect | null = written && { x0: written.x0 * wv - cx, x1: written.x1 * wv - cx, y0: written.y0 - cy, y1: written.y1 - cy }, him: Rect = { x0: -.055, x1: .055, y0: -1, y1: (centreTop() - cy) }, heads = faces.map(b => ({ x0: b.x0 * wv - cx, x1: b.x1 * wv - cx, y0: b.y0 - cy, y1: b.y1 - cy })), onHead = (b: Rect) => heads.some(x => hits(b, x)) /* (task ST3) */;   // (task SB3: what is read behind it, and his own head and body, on the ring's board)
      for (let i = n - 1; i >= 0; i--) {
        const r = ribbon[i], age = n - 1 - i, key = String(r.id); let e = beads.get(key);
        if (!e) { const own = r.mine, p = pearl(own ? 'own' : 'heard'); e = { p, own, w: litWord(r.word, own ? 'own' : 'heard'), a: a0 - .22, x: R, y: -.1, f: .001, o: 0, seen: 0 }; board.add(p, e.w.mesh); beads.set(key, e); }
        else if (e.own !== r.mine) { e.own = r.mine; (e.p.material as T.MeshBasicMaterial).map = pearlTexture(r.mine ? 'own' : 'heard'); e.w.dress(r.mine ? 'own' : 'heard'); }
        const f = age === 0 ? (can ? LEAD.newest : L.newest) : lead ? LEAD.past : Math.max(L.least, L.past - age * .001), w = e.w.widthAt(f), words = lettered && !r.old && !(lead && (told.has(r.word) || wordsUp0 > LEAD.keep)); if (words) { told.add(r.word); wordsUp0++; }   // (task SB3, AS1226-03)
        let rect: Rect | null = null, lx = 0, ly = 0;
        if (age) a += P * 1.15 / R;
        // (task SB3, SB3-R11) where something else is being read behind the ring, a word stands inside the ring instead of outside it, or further along; if there is
        // no such place on the arc it stands where it would have stood: no word is lost for it
        let plain: { a: number; rect: Rect; lx: number; ly: number } | null = null, inside = false;
        for (let step = 0; step < 90; step++, a += .035) {
          const c = Math.cos(a), s = Math.sin(a), put = (inn: boolean) => { lx = c * (inn ? R - P * .5 - w / 2 : R + P * .5 + w / 2); ly = s * (inn ? R - P * .5 - f * .55 : R + P * .5 + f * .55); rect = { x0: lx - w / 2, x1: lx + w / 2, y0: ly - f * .5, y1: ly + f * .5 };
            // (task SB3, IN1-D1) where his crown stands up through the ring, a word goes over it, not across it, if the frame has the room
            const over = him.y1 + f * .55 + .008; if (!inn && over > ly && hits(rect, him, 0) && over + f * .5 < .485 - cy) { ly = over; rect = { ...rect, y0: ly - f * .5, y1: ly + f * .5 }; } };   // (task SB3)
          put(false); inside = false;
          if (!words) break; const clear = !rects.some(x => hits(rect!, x, airy)) && !(a < Math.PI * .8 && onHead(rect!)) /* (task ST3) */;
          if (!read) { if (clear) break; continue; }
          const over = hits(rect!, read, e.inside ? .02 : .006); if (clear) { plain ??= { a, rect: rect!, lx, ly }; if (!over) break; } if (!over) continue;   // (it only goes inside where the other writing is in its way: the row reads on round the outside)
          put(true); if (!hits(rect!, read) && !hits(rect!, him) && !rects.some(x => hits(rect!, x))) { inside = true; break; }
          if (a > Math.PI + .5 && plain) break; }
        if (read && words && plain && a > Math.PI + .5) { a = plain.a; rect = plain.rect; lx = plain.lx; ly = plain.ly; inside = false; }
        e.inside = inside;   // (task SB3)
        if (a > Math.PI + .5) { if (words) { lettered = false; } a = Math.min(a, last + P * 1.15 / R); }
        const show = words && lettered; if (show && rect) rects.push(rect);
        last = a; if (age === 0) newest = key; e.seen = frame;
        const m = Math.min(1, dt * 6), fade = 1 - .6 * age / o.ribbonLen; e.a += (a - e.a) * m; e.x += (lx - e.x) * m; e.y += (ly - e.y) * m; e.f += (f - e.f) * m; e.o += ((show ? 1 : 0) - e.o) * m;
        e.p.position.set(Math.cos(e.a) * R, Math.sin(e.a) * R, 0); const beat = r.mine ? 1 + .06 * Math.sin(clock * 2.4 + r.id) : 1; e.p.scale.setScalar(P * (e.own ? 2 : 1.7) * (age ? 1 : 1.25) * beat * ease);   // (task UI1, D1222-03: a word that no longer matters goes quieter, not smaller: at 390 px high an old pearl was 12 px)
        const px = (e.p.position.x + cx) / wv, py = e.p.position.y + cy, over = !!written && r.old && px > written.x0 && px < written.x1 && py > written.y0 && py < written.y1;   // (task SB3, AV5 C: the old pearls ran through the seal's last row)
        (e.p.material as T.MeshBasicMaterial).opacity = ease * (over ? 0 /* (task SB3) */ : age && faces.some(b => px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1) ? .16 /* (task ST3) */ : r.old ? .58 /* (task UI1) */ : (r.mine ? .55 + .45 * r.inner : fade) * (lead && age ? LEAD.dim : 1) /* (task SB3) */);
        e.w.mesh.position.set(e.x, e.y, 0); e.w.size(Math.max(.001, e.f)); e.w.mat.opacity = ease * e.o * (.55 + .45 * fade) * (age ? lead ? LEAD.dim : .8 /* (task SB3, AP1-13) the words he has said stand behind the ones he can say */ : 1) /* (task SB3) */ * Math.max(0, 1 - Math.hypot(lx - e.x, ly - e.y) * 9) /* (task ST3, V5-32) a word is read where it stands, not on its way through the others */; e.w.mesh.visible = e.o > .02;
      }
      for (const [key, e] of beads) if (e.seen !== frame) { e.o -= dt * 2.5; (e.p.material as T.MeshBasicMaterial).opacity = Math.max(0, Math.min((e.p.material as T.MeshBasicMaterial).opacity, e.o)); e.w.mat.opacity = Math.max(0, Math.min(e.w.mat.opacity, e.o)); if (e.o <= 0) { e.p.removeFromParent(); (e.p.material as T.Material).dispose(); e.w.dispose(); beads.delete(key); } }
      const U = (ribbonM.material as T.ShaderMaterial).uniforms, H = (hair.material as T.ShaderMaterial).uniforms;
      U.r.value = H.r.value = R; U.a0.value = a0 - .02; U.a1.value += (Math.max(a0 + .05, last + .12) - U.a1.value) * Math.min(1, dt * 5); U.w.value = P * .42; U.k.value = n ? .8 * ease * (lead ? .5 : 1) : 0; U.t.value = clock; H.w.value = .0035; H.k.value = .5 * ease * (lead ? .45 : 1);   // (task SB3: lead)
      // what he knows: small lights round the ring's foot
      knows.forEach((w, i) => { let e = known.get(w.word); if (!e) { e = { p: pearl('own'), seen: 0, o: 0 }; board.add(e.p); known.set(w.word, e); }
        e.seen = frame; e.o += (1 - e.o) * Math.min(1, dt * 3); const b = -Math.PI / 2 + (i - (knows.length - 1) / 2) * .17; e.p.position.set(Math.cos(b) * R, Math.sin(b) * R, 0); e.p.scale.setScalar(P * 1.15 /* (task UI1: was .8, a light of 7 px on a phone) */ * ease); (e.p.material as T.MeshBasicMaterial).opacity = ease * e.o * (.35 + .5 * w.inner) * (lead ? .4 : 1) /* (task SB3) */; });
      for (const [key, e] of known) if (e.seen !== frame) { e.p.removeFromParent(); (e.p.material as T.Material).dispose(); known.delete(key); }
      // the ghosts: on from the newest word
      const nr = rects[0], sx = nr ? nr.x1 : R + P, sy = nr ? (nr.y0 + nr.y1) / 2 : Math.sin(a0) * R, edge = wv * .5 - cx - .015, seenG: Rect[] = [];
      const first0 = lead ? LEAD.first : L.first, step0 = lead ? LEAD.step : L.step;   // (task SB3, AS1226-03)
      // (no room beside the newest word: they hang below it)
      const tight = gs.some((gh, i) => !i && edge - litWidth(gh.word) * first0 - P * 1.1 < sx);
      const topmost = lead ? gs.findIndex(x => x.rank === 0) : 0;   // (task SB3) while the seal argues, the word he can say stands first, clear of the woman's head; its key keeps its number
      const lift = lead && gs.length > 1 ? .075 : 0;   // (task SB3, SEAL2-5) two on offer stand about the height of the word they go on from: the lower, now as large, lay on the woman's head
      gs.forEach((gh, i) => { const row = i === topmost ? 0 : i < topmost ? i + 1 : i;   // (task SB3)
        const kind = !gh.usable ? 'dark' : gh.own === false ? 'heard' : 'own'; let e = ghosts.get(gh.word);
        if (!e) { const line = new T.Mesh(lineGeo, new T.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); line.renderOrder = 31; line.frustumCulled = false;
          e = { w: litWord(gh.word, kind), p: pearl(kind), own: kind, line, x: sx, y: sy, f: .7 * (gh.rank === 0 ? L.first : L.other) /* (task SB3: it began as a speck, and was too small to read while it came) */, o: 0, seen: 0, rect: { x0: 0, x1: 0, y0: 0, y1: 0 } }; board.add(line, e.p, e.w.mesh); ghosts.set(gh.word, e); }
        if (e.own !== kind) { e.own = kind; e.w.dress(kind); (e.p.material as T.MeshBasicMaterial).map = pearlTexture(kind); }
        const f = gh.rank === 0 ? first0 : L.other, w = e.w.widthAt(f), y1 = sy + lift - (row ? .018 : 0) - (row + (tight ? 1 : 0)) * step0; let x0 = sx + .075 + P * .9 + (row ? .012 : 0);
        x0 = Math.min(x0, edge - w);   // (never past the frame's edge)
        const m = Math.min(1, dt * 7), tx = x0 + w / 2; e.x += (tx - e.x) * m; e.y += (y1 - e.y) * m; e.f += (f - e.f) * m; e.o += (1 - e.o) * m; e.seen = frame;
        const op = ease * e.o * (gh.usable ? 1 : .85); e.w.mesh.position.set(e.x, e.y, 0); e.w.size(Math.max(.001, e.f)); e.w.mat.opacity = op;
        const px = e.x - w / 2 - P * .55; e.p.position.set(px, e.y, 0); e.p.scale.setScalar(P * (gh.rank === 0 ? 1.7 : 1.2) * (kind === 'own' ? 1.2 : 1)); (e.p.material as T.MeshBasicMaterial).opacity = op;
        // (task ST3) the number of its key, in ink on its pearl
        if (api.keys && gh.usable) { if (e.n?.i !== i) { e.n?.w.dispose(); e.n = { i, w: litWord(String(i + 1), 'ink') }; e.n.w.mesh.renderOrder = 36; board.add(e.n.w.mesh); } e.n.w.mesh.position.set(px, e.y, 0); e.n.w.size(P * .62); e.n.w.mat.opacity = op; } else if (e.n) { e.n.w.dispose(); e.n = null; }
        // the thread: as bright and as thick as the word is likely
        const lx = sx + .008, dx = px - P * .4 - lx, dy = e.y - sy; e.line.visible = dx > .004; e.line.position.set(lx, sy, 0); e.line.rotation.z = Math.atan2(dy, dx); e.line.scale.set(Math.hypot(dx, dy), .002 + .008 * gh.share, 1);
        (e.line.material as T.MeshBasicMaterial).opacity = op * (gh.usable ? .35 + .6 * gh.share : .2);
        e.rect = { x0: px - P, x1: e.x + w / 2, y0: e.y - f * .6, y1: e.y + f * .6 }; seenG.push(e.rect); });
      for (const [key, e] of ghosts) if (e.seen !== frame) { e.o -= dt * 4; const op = Math.max(0, e.o) * ease; e.w.mat.opacity = Math.min(e.w.mat.opacity, op); (e.p.material as T.MeshBasicMaterial).opacity = Math.min((e.p.material as T.MeshBasicMaterial).opacity, op); (e.line.material as T.MeshBasicMaterial).opacity = 0; if (e.n) e.n.w.mat.opacity = Math.min(e.n.w.mat.opacity, op);   // (task ST3: n)
        if (e.o <= 0) { e.w.dispose(); e.n?.w.dispose(); e.p.removeFromParent(); (e.p.material as T.Material).dispose(); e.line.removeFromParent(); (e.line.material as T.Material).dispose(); ghosts.delete(key); } }
      taken = [{ x0: -R - P, x1: R + P, y0: -R - P, y1: R + P }, ...rects, ...seenG];
    },
    /** the ground the ring and its words take on the screen, as (-.5..+.5 across and up) of the frame */
    get taken(): Rect[] { return taken.map(r => ({ x0: (r.x0 + cx) / wv, x1: (r.x1 + cx) / wv, y0: r.y0 + cy, y1: r.y1 + cy })); },
    /** the same, for its lettering alone (each word on the ribbon, each word on offer) and the arc over his head, with the room its words
     *  will need as the ribbon grows (what stands clear of it is not pushed aside by the next word) */
    get words(): Rect[] { return this.taken.slice(1); },
    get arc(): Rect | null { const r = this.taken[0]; return r ? { x0: r.x0 - .03, x1: r.x1 + .03, y0: (r.y0 + r.y1) / 2, y1: r.y1 + L.past * 1.6 } : null; },
    /** where a ghost is now (for a word flying from it), or null */
    ghostAt(word: string) { const e = ghosts.get(word); return e ? world(e.x, e.y) : null; },
    /** where the newest bead is */
    frontAt() { const a = api.lead ? .5 : .1; return beads.has(newest) && board.visible ? world(Math.cos(a) * .3, Math.sin(a) * .3) : null; },   // (task SB3, SEAL2-4: at the seal the newest stands higher)
    /** the ghost a tap at (x, y) on `host` is on (inside its word, or within `slack` px of it, the nearest), or null */
    pick(x: number, y: number, host: HTMLElement, slack = 30): string | null {
      if (k < .6) return null;
      const r = host.getBoundingClientRect(), px = ((x - r.left) / r.width - .5) * wv - cx, py = .5 - (y - r.top) / r.height - cy; let best: string | null = null, bd = slack / r.height;
      for (const [w, e] of ghosts) { if (e.seen !== frame) continue; const d = Math.hypot(Math.max(e.rect.x0 - px, 0, px - e.rect.x1), Math.max(e.rect.y0 - py, 0, py - e.rect.y1)); if (d < bd) { bd = d; best = w; } }
      return best;
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
export type InwardRing = ReturnType<typeof inwardRing>;

/** a lock of light that wants one word: a ring with the word inside it. `set` its state each frame. It is never larger in the
 *  view than `most` of its height, and gone when the lens comes by it (task PS1). */
export function lockOfLight(word: string, colour = '#ffd36b', most = .105) {
  const root = new T.Group(); root.name = 'lock-' + word;
  const mat = new T.MeshBasicMaterial({ color: new T.Color(colour).multiplyScalar(1.15), transparent: true, opacity: .8, depthTest: false, toneMapped: false });
  const halves = [0, 1].map(i => { const h = new T.Mesh(new T.TorusGeometry(.42, .03, 8, 40, Math.PI), mat); h.rotation.z = i * Math.PI; h.renderOrder = 32; root.add(h); return h; });
  const key = litWord(word, 'own'); key.mesh.renderOrder = 33; root.add(key.mesh);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: colour, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, opacity: .1 })); halo.scale.setScalar(1.2); halo.renderOrder = 31; root.add(halo);
  let t = 0, open = 0, bounce = 0, flash = 0; const v = new T.Vector3(), at = new T.Vector3();
  return {
    root, word,
    /** a word reached it: it opens (`ok`) or the word bounces off */
    hit(ok: boolean) { if (ok) { open = .001; flash = 1; } else bounce = 1; },
    get opened() { return open > 0; },
    /** its hoop's radius (m) as it is drawn now */
    get radius() { return .46 * root.scale.x; },
    tick(dt: number, cam: T.Camera, active: boolean, vis: number) {
      t += dt; bounce = Math.max(0, bounce - dt * 2.5); flash = Math.max(0, flash - dt * 1.5); if (open > 0) open = Math.min(1, open + dt * .8);
      root.quaternion.copy(cam.quaternion);
      const V = viewAt(cam, root.getWorldPosition(at), v), s = Math.min(active ? 1.45 : 1.1, most * V.h / .42), near = T.MathUtils.smoothstep(V.depth, 1.8, 3.4); root.scale.setScalar(s);
      const pulse = active && !open ? .8 + .2 * Math.sin(t * 3.2) : open ? 1 - open : .4;
      mat.opacity = Math.max(0, pulse * vis * near); root.visible = root.visible && near > .01 && open < 1;
      key.size(Math.max(.17, Math.min(active ? .37 : .3, (active ? .056 : .04) * V.h / s))); key.mat.opacity = (open ? 1 - open : active ? 1 : .6) * vis * near;
      halves[0].position.set(-open * .9 + Math.sin(t * 40) * bounce * .04, open * .3, 0); halves[1].position.set(open * .9 + Math.sin(t * 40) * bounce * .04, -open * .3, 0);
      halves[0].rotation.y = open * 1.2; halves[1].rotation.y = -open * 1.2;
      (halo.material as T.SpriteMaterial).opacity = ((active ? .1 : .03) + flash * .5) * vis * near * (1 - open * .8); halo.scale.setScalar(1.3 + flash * 1.1);
      key.mesh.position.y = Math.sin(t * 40) * bounce * .03;
    },
  };
}
export type LockOfLight = ReturnType<typeof lockOfLight>;

/** (task ST3) a mark on something the hand can touch: a small ring of light with a key's letter in it, or, for a finger, a ring that spreads and fades.
 *  `size` is its height (m); the caller stands it where it belongs and turns it to the eye */
export function touchMark(key: string, colour = '#ffd36b') {
  const root = new T.Group(); root.name = 'touch-mark'; root.visible = false;
  const m = () => new T.MeshBasicMaterial({ color: new T.Color(colour).multiplyScalar(1.15), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const hoopM = m(), waveM = m(), dotM = m(), hoop = new T.Mesh(new T.RingGeometry(.43, .5, 40), hoopM), wave = new T.Mesh(new T.RingGeometry(.44, .5, 40), waveM), dot = new T.Mesh(new T.CircleGeometry(.17, 24), dotM), letter = litWord(key, 'own');
  const back = new T.Mesh(new T.CircleGeometry(.46, 40), new T.MeshBasicMaterial({ color: '#2a1c3a', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); back.renderOrder = 33;
  for (const x of [hoop, wave, dot]) x.renderOrder = 34; letter.mesh.renderOrder = 35; letter.size(.66); root.add(back, hoop, wave, dot, letter.mesh); let k = 0, t = 0;
  return { root, size(h: number) { root.scale.setScalar(h); },
    tick(dt: number, on: boolean, keys: boolean) { t += dt; k = Math.max(0, Math.min(1, k + (on ? dt * 3 : -dt * 6))); root.visible = k > .01; if (!root.visible) return; const u = (t / 1.5) % 1;
      hoopM.opacity = k; back.material.opacity = k * .55; letter.mat.opacity = keys ? k : 0; dotM.opacity = keys ? 0 : k; wave.scale.setScalar(1 + u * (keys ? .35 : 1)); waveM.opacity = k * (1 - u) * .7; } };
}
