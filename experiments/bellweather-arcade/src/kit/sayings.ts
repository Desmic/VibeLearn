import * as T from 'three';
import type { SayingPlace, Sayings } from './ladder';
import { holoClock } from './holo';

// The world's sayings, written where the player passes (task C, audit I1): what an engine has read is on the town
// itself, so its calls can be read from what the player saw. Data (schema vibelearn.sayings.v1, kit/ladder.ts): places
// and the lines at each; this draws the written ones (boards, plaques, chalk slates, posters) as painted props, with
// a gold rule under each title: what an engine was trained on reads gold, as it does in the engine's threads (the
// ring, the context, is teal). Close up, a place's lines are offered as a label to read (`near`), so they are
// legible on a phone held sideways. Game-agnostic: nothing here knows which town or which lines.

const INK = '#1d2f45', GOLD = '#d9a93a', WOOD = '#7a5a45', WOOD_DARK = '#5b4334';
export interface Look { paper: string; ink: string; rule: string; frame: string; font: string; title: string }
const LOOKS: Record<Exclude<SayingPlace['kind'], 'voice'>, Look> = {
  board: { paper: '#f4ead2', ink: INK, rule: GOLD, frame: WOOD_DARK, font: '600 42px Trebuchet MS, DejaVu Sans, Arial, sans-serif', title: '700 46px Georgia, DejaVu Serif, serif' },
  plaque: { paper: '#3a2e22', ink: '#f1cf7a', rule: GOLD, frame: '#b8893a', font: '700 44px Georgia, DejaVu Serif, serif', title: '700 40px Georgia, DejaVu Serif, serif' },
  chalk: { paper: '#24352f', ink: '#f2f0e6', rule: GOLD, frame: WOOD, font: '600 44px Comic Sans MS, DejaVu Sans, Arial, sans-serif', title: '700 46px Comic Sans MS, DejaVu Sans, Arial, sans-serif' },
  poster: { paper: '#f7d9df', ink: '#5a2236', rule: GOLD, frame: '#d0607e', font: '600 42px Trebuchet MS, DejaVu Sans, Arial, sans-serif', title: '700 48px Georgia, DejaVu Serif, serif' },
};

/** live signs (task W, a town where speech compiles into matter): the writing reads as a display, a soft lit face with
 *  a slow scan line, a fine glow round its edge, and the read-count ("×N") a status readout beside its line. The text
 *  is the same and as legible. Set once by a world (`setLiveSigns`); none: painted signs as before. */
export interface LiveSignLook { /** the readout's and the edge's light */ accent: string; /** the readout's ink */ readoutInk: string; /** the scan line's strength (0 … .3) and seconds to sweep the face */ scan: number; scanSecs: number }
let live: LiveSignLook | null = null;
export const setLiveSigns = (l: LiveSignLook | null) => { live = l; };

/** the writing of one place as a canvas: its title, a gold rule, its lines; returns the texture and its aspect (h / w) */
function writing(p: SayingPlace, lines: string[], counts: (number | undefined)[] = [], look?: Look) {
  const L = look ?? LOOKS[p.kind as keyof typeof LOOKS], W = 1024, pad = 46, lh = 58, th = p.title ? 66 : 0;
  const H = Math.ceil(pad * 2 + th + (p.title ? 18 : 0) + lines.length * lh);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  g.fillStyle = L.paper; g.fillRect(0, 0, W, H);
  // a painted grain: a few soft strokes, so it reads as a made thing, not a screen
  g.globalAlpha = .07; g.fillStyle = L.ink; for (let i = 0; i < 18; i++) g.fillRect(0, (i * 53) % H, W, 2); g.globalAlpha = 1;
  g.strokeStyle = L.frame; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  let y = pad;
  g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = L.ink;
  if (p.title) { g.font = L.title; g.fillText(p.title, W / 2, y, W - pad * 2); y += th; g.fillStyle = L.rule; g.fillRect(W * .3, y, W * .4, 6); y += 18; g.fillStyle = L.ink; }
  g.font = L.font;
  if (live) {
    // a fine edge of light just inside the frame (a display's bezel)
    g.save(); g.strokeStyle = live.accent; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36); g.restore();
    lines.forEach((l, i) => {
      const n = counts[i]; if (n === undefined) { g.fillText(l, W / 2, y + 4, W - pad * 2); y += lh; return; }
      // the read-count as a status readout: a lit chip at the line's end, the line centred in what is left
      const chip = `×${n}`; g.save(); g.font = '700 38px Consolas, DejaVu Sans Mono, monospace'; const cw = g.measureText(chip).width + 26, cx = W - pad - cw;
      g.fillStyle = live!.accent; g.globalAlpha = .92; g.beginPath(); g.roundRect(cx, y + 2, cw, lh - 10, 10); g.fill();
      g.globalAlpha = 1; g.fillStyle = live!.readoutInk; g.textAlign = 'center'; g.fillText(chip, cx + cw / 2, y + 8); g.restore();
      g.fillText(l, (pad + cx - 12) / 2 + 4, y + 4, cx - 12 - pad); y += lh;
    });
  } else for (const l of lines) { g.fillText(l, W / 2, y + 4, W - pad * 2); y += lh; }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, aspect: H / W };
}

/** a live sign's face: its writing lit a little from within, a slow scan line down it */
function liveFace(tex: T.Texture, l: LiveSignLook) {
  const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false }), U = { uScanT: holoClock, uScanCol: { value: new T.Color(l.accent) }, uScanK: { value: l.scan }, uScanSecs: { value: l.scanSecs } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform float uScanT, uScanK, uScanSecs; uniform vec3 uScanCol;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float y = fract(vMapUv.y + uScanT / uScanSecs), line = 1. - smoothstep(0., .03, abs(y - .5));
        diffuseColor.rgb = diffuseColor.rgb * 1.04 + uScanCol * (line * uScanK + line * line * uScanK * .5); }`);
  };
  m.customProgramCacheKey = () => 'vl-live-sign'; return m;
}

const mat = new Map<string, T.Material>();
const flat = (color: string) => { let m = mat.get(color); if (!m) { m = new T.MeshLambertMaterial({ color }); mat.set(color, m); } return m; };

/** the stand a kind of writing is put up on (posts, an easel), under writing `w` wide whose bottom edge is at `y0` */
function stand(kind: SayingPlace['kind'], w: number, y0: number) {
  const g = new T.Group();
  if (kind === 'board' || kind === 'poster') for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(.07, y0 + .12, .07), flat(kind === 'poster' ? '#9a4a5e' : WOOD)); p.position.set(s * (w / 2 - .02), (y0 + .12) / 2, -.04); g.add(p); }
  if (kind === 'chalk') for (const s of [-1, 1]) { const leg = new T.Mesh(new T.BoxGeometry(.05, y0 + .25, .05), flat(WOOD)); leg.position.set(s * w * .38, (y0 + .25) / 2, -.06); leg.rotation.z = s * .08; g.add(leg); const back = leg.clone(); back.position.z = -.34; back.rotation.x = -.32; back.position.y -= .03; g.add(back); }
  return g;
}

/** how a world puts its written places up (task P1-K, the year-4000 kit): the writing's look (a pane of light: dark
 *  field, light text) and what holds it, in place of the painted board, its roof and its posts. `frame(place, w, h)` returns
 *  the holder in the place's own space (the writing's centre at (0, at[1], 0), facing +z); null keeps the old stand. */
export interface SayingsDress { look?: Look; frame?: (p: SayingPlace, w: number, h: number) => T.Object3D | null }
export type SayingsLook = Look;

export interface BuiltSayings {
  group: T.Group;
  /** the written place nearest `p` that Zip could read from here (within its reading reach, in front of it), with
   *  the text to show and where to pin it */
  near(p: T.Vector3, reach?: number): { place: SayingPlace; text: string; at: T.Vector3 } | null;
  /** where a place's writing is (a voice: where its speaker stands, at head height) */
  anchor(id: string): T.Vector3 | null;
  /** light a place's writing gold (a thread leads to it) */
  glow(ids: string[]): void;
  /** (task GI1) the sign he is reading comes awake: its own writing and its edge brighten; null: none. Called
   *  every frame */
  attend?(id: string | null): void;
  /** a written place's face as data, to be shown close up (its title, its lines with their read-counts, its look); null:
   *  not one of these, or a voice */
  face?(id: string): SignFace | null;
  /** the places whose writing is lit now */
  lit?(): string[];
}
/** a sign's face as data (kit: anything a game writes on its signs) */
export interface SignFace { id: string; kind: Exclude<SayingPlace['kind'], 'voice'>; title?: string; lines: { line: string; times?: number }[]; look: Look }

/** the sayings built in this world (one town at a time): what an engine view's threads lead to and light */
export const sayingsInWorld: { built: BuiltSayings | null; all: BuiltSayings[]; near(p: T.Vector3): ReturnType<BuiltSayings['near']> } = {
  built: null, all: [],
  /** (task R: each isle has its sayings too) the nearest readable place of any set built */
  near(p) { for (const b of sayingsInWorld.all) { const n = b.near(p); if (n) return n; } return null; },
};
/** a written place's face, from whichever set built it (null: none) */
export const signFace = (id: string): SignFace | null => { for (const b of sayingsInWorld.all) { const f = b.face?.(id); if (f) return f; } return null; };
/** every place lit now, in any set built */
export const signsLit = (): string[] => sayingsInWorld.all.flatMap(b => b.lit?.() ?? []);

export function buildSayings(parent: T.Object3D, spec: Sayings, dress?: SayingsDress): BuiltSayings {
  const group = new T.Group(); group.name = 'sayings'; parent.add(group);
  const written = spec.places.filter(p => p.kind !== 'voice');
  const lit = new Map<string, T.MeshBasicMaterial>(), fronts = new Map<string, T.Vector3>(), faces = new Map<string, { m: T.MeshBasicMaterial; k: number }>();
  for (const p of written) {
    const mine = spec.lines.filter(l => l.place === p.id), lines = mine.map(l => l.times && !live ? `${l.line}  ×${l.times}` : l.line), w = p.w ?? 1.2, { tex, aspect } = writing(p, lines, live ? mine.map(l => l.times || undefined) : [], dress?.look), h = w * aspect;
    const g = new T.Group(); g.name = 'saying-' + p.id; g.position.set(p.at[0], 0, p.at[2]); g.rotation.y = p.yaw; group.add(g);
    const y0 = p.at[1] - h / 2;
    // the writing itself takes no light from the sky's colour: it stays legible at dusk (a painted sign in its own light)
    const face = new T.Mesh(new T.PlaneGeometry(w, h), live ? liveFace(tex, live) : new T.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.y = p.at[1]; face.name = 'saying-face'; g.add(face); faces.set(p.id, { m: face.material as T.MeshBasicMaterial, k: 0 });
    const holder = dress?.frame?.(p, w, h) ?? null;
    if (holder) g.add(holder);
    else {
      const back = new T.Mesh(new T.BoxGeometry(w + .06, h + .06, .04), flat(LOOKS[p.kind as keyof typeof LOOKS].frame)); back.position.set(0, p.at[1], -.025); g.add(back);
      if (p.kind === 'board') { const roof = new T.Mesh(new T.BoxGeometry(w + .2, .05, .2), flat(WOOD_DARK)); roof.position.set(0, p.at[1] + h / 2 + .07, 0); g.add(roof); }
      if (p.kind !== 'plaque') g.add(stand(p.kind, w, y0));
    }
    // the gold edge that lights when a thread leads here
    const edge = new T.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const rim = new T.Mesh(new T.PlaneGeometry(w + .16, h + .16), edge); rim.position.set(0, p.at[1], -.05); rim.renderOrder = 1; g.add(rim); lit.set(p.id, edge);
    fronts.set(p.id, new T.Vector3(0, 0, Math.max(1, w * .9)).applyAxisAngle(new T.Vector3(0, 1, 0), p.yaw).add(new T.Vector3(p.at[0], 0, p.at[2])));
  }
  const v = new T.Vector3(); let attendT = 0;
  const built: BuiltSayings = {
    group,
    near(pos, reach = 2.8) {
      let best: SayingPlace | null = null, bd = reach;
      for (const p of written) { const f = fronts.get(p.id)!, d = Math.hypot(pos.x - f.x, pos.z - f.z); if (d < bd) { bd = d; best = p; } }
      if (!best) return null;
      // only from in front of it: behind a board there is nothing to read
      v.set(pos.x - best.at[0], 0, pos.z - best.at[2]); if (v.dot(new T.Vector3(Math.sin(best.yaw), 0, Math.cos(best.yaw))) < 0) return null;
      const lines = spec.lines.filter(l => l.place === best!.id).map(l => l.times ? `${l.line} ×${l.times}` : l.line);
      return { place: best, text: (best.title ? best.title + '\n' : '') + lines.join('\n'), at: new T.Vector3(best.at[0], best.at[1] + .7, best.at[2]) };
    },
    anchor(id) { const p = spec.places.find(x => x.id === id); return p ? new T.Vector3(...p.at) : null; },
    glow(ids) { const on = new Set(ids); for (const [id, m] of lit) m.opacity = on.has(id) ? .85 : 0; },
    attend(id) { const now = performance.now(), dt = Math.min(.1, (now - attendT) / 1000); attendT = now; for (const [k, f] of faces) { const want = k === id ? 1 : 0; if (f.k === want) continue; f.k += (want - f.k) * Math.min(1, dt * 3); if (Math.abs(want - f.k) < .004) f.k = want; f.m.color.setScalar(1 + f.k * .9); } },
    face(id) { const p = written.find(x => x.id === id); if (!p || p.kind === 'voice') return null;
      return { id, kind: p.kind, title: p.title, lines: spec.lines.filter(l => l.place === id).map(l => ({ line: l.line, times: l.times })), look: dress?.look ?? LOOKS[p.kind as keyof typeof LOOKS] }; },   // (a dressed set's own look: the close-up matches the sign)
    lit() { return [...lit].filter(([, m]) => m.opacity > .5).map(([id]) => id); },
  };
  sayingsInWorld.all.push(built); return sayingsInWorld.built = built;
}
