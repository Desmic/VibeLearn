import * as T from 'three';
import { glowTexture } from './letter-creature';
import { lettersOfLight } from './piece-wheel';   // (task SB3, MI1-R11)

// A word's bead, drawn in light (task PF3; docs/THE-WHOLE-GAME.md section 3 row 1): one look for every place a word of
// his is shown, the fan on his chest and the ring that opens when he looks inward.
//   inner  his own: it glows from inside, brighter the more often he has met it (0..1)
//   outer  only heard (borrowed): it is lit from outside, a rim of another colour, fading as it goes (0..1)
//   ticks  how many places it has left before it fades (borrowed), drawn as dots round the rim; `cost` makes that many of the
//          last ones blink (what a sentence will take lights before it is paid)
// Game-agnostic: colours and sizes are the caller's.
let rimTex: T.Texture | null = null;
function rimTexture() {
  if (rimTex) return rimTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 30, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.95)'); gr.addColorStop(.7, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return (rimTex = new T.CanvasTexture(c));
}
const sprite = (map: T.Texture, colour: string, opacity = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: new T.Color(colour), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity, toneMapped: false })); s.renderOrder = 31; return s; };

export interface BeadState { inner: number; outer: number; ticks?: number; left?: number; cost?: number; dark?: boolean }
export interface BeadOpts { word: string; size?: number; innerColour?: string; outerColour?: string; label?: boolean; labelHeight?: number; labelColour?: string; /** (task SB3) the letters' own light and the dark round them */ labelLight?: string; labelDark?: string }

export function makeBead(o: BeadOpts) {
  const size = o.size ?? .22, root = new T.Group(); root.name = 'bead-' + o.word;
  const core = sprite(glowTexture(), o.innerColour ?? '#ffd36b'), rim = sprite(rimTexture(), o.outerColour ?? '#d79bff');
  core.scale.setScalar(size * 1.6); rim.scale.setScalar(size * 1.5); root.add(core, rim);
  const pearl = new T.Mesh(new T.SphereGeometry(size * .32, 14, 10), new T.MeshBasicMaterial({ color: o.innerColour ?? '#ffd36b', transparent: true, depthTest: false, toneMapped: false })); pearl.renderOrder = 32; root.add(pearl);
  const ticks: T.Sprite[] = [];
  // (task SB3, MI1-R11: over a bright hillside the word was a pale smear on a grey rounded box) letters with an ink edge and only the dark of the air round them, as the wheel's words are
  const lit = o.label === false ? null : lettersOfLight(o.word, { colour: o.labelColour ?? '#fff2d0', letter: o.labelLight ?? '#fff4d8', halo: o.labelDark ?? '#1f2540', stroke: false }), lh = (o.labelHeight ?? size * .9) * 2.6;
  const label = lit && new T.Mesh(new T.PlaneGeometry(lh * lit.aspect, lh), new T.MeshBasicMaterial({ map: lit.tex, transparent: true, depthWrite: false, toneMapped: false })); if (label) label.userData.ofLight = true;
  if (label) { (label.material as T.Material).depthTest = false; label.renderOrder = 33; label.position.set(0, size * 1.15, 0); root.add(label); }
  let t = 0;
  const api = {
    root, label, word: o.word,
    /** draw it in this state; `dt` animates the blink */
    set(s: BeadState, dt = 0) {
      t += dt;
      const inner = Math.max(0, Math.min(1, s.inner)), outer = Math.max(0, Math.min(1, s.outer)), dark = !!s.dark;
      (core.material as T.SpriteMaterial).opacity = dark ? .05 : .15 + inner * .85;
      (pearl.material as T.MeshBasicMaterial).opacity = dark ? .15 : inner > 0 ? .55 + inner * .45 : .12 + outer * .25;
      (pearl.material as T.MeshBasicMaterial).color.set(inner > 0 ? (o.innerColour ?? '#ffd36b') : '#2a2140');
      (rim.material as T.SpriteMaterial).opacity = dark ? .1 : outer;
      const n = s.ticks ?? 0;
      while (ticks.length < n) { const d = sprite(glowTexture(), o.outerColour ?? '#d79bff'); d.scale.setScalar(size * .42); root.add(d); ticks.push(d); }
      ticks.forEach((d, i) => { const a = Math.PI / 2 + (i - (n - 1) / 2) * .5; d.visible = i < n; d.position.set(Math.cos(a) * size * .78, -Math.sin(a) * size * .78, 0);
        const L = s.left ?? n, on = i < L, next = !!s.cost && i >= L - s.cost && i < L; (d.material as T.SpriteMaterial).opacity = !on ? .08 : next ? (.35 + .65 * (Math.sin(t * 14) * .5 + .5)) : .95; });
      if (label) (label.material as T.MeshBasicMaterial).opacity = dark ? .3 : .7 + Math.max(inner, outer) * .3;   // (task SB3)
      const pulse = s.cost ? 1 + Math.sin(t * 9) * .08 : 1; root.scale.setScalar(pulse);
    },
    dispose() { root.removeFromParent(); root.traverse(x => { const m = (x as T.Mesh).material as T.Material | undefined; m?.dispose(); if ((x as T.Mesh).isMesh) (x as T.Mesh).geometry.dispose(); }); },
  };
  return api;
}
export type Bead = ReturnType<typeof makeBead>;
