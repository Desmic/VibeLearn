import type * as T from 'three';
import { audio, canSound, onNewSound } from '../sfx';
import { onSetting } from '../kit/settings';
import { EMPTIED } from '../worlds/first-words-emptied';

// (task ST2, the whole file) What can be heard in the emptied court: a warm hum where the shell is thin. It is there from the first second, very low, on the side the thin place is
// on, and it opens out as he comes near. It breathes with no beat to it. Nothing else sounds here but his own steps (the rest of the quiet is kit/soundscape.ts's).
const H = EMPTIED.hum; let nodes: { out: GainNode; soft: BiquadFilterNode; pan: StereoPannerNode; osc: OscillatorNode[]; ctx: AudioContext } | null = null, t = 0, level = 1, asked = 0;
onSetting('volume.effects', 1, v => { level = v; }); onNewSound(() => { nodes = null; });
function make() {
  const A = audio(); if (!A || !canSound()) return null; const c = A.ctx, out = c.createGain(), soft = c.createBiquadFilter(), pan = c.createStereoPanner(); out.gain.value = 0; soft.type = 'lowpass'; soft.frequency.value = 300; soft.connect(pan); pan.connect(out); out.connect(A.master);
  const osc = H.hz.flatMap((hz, i) => [-3, 4].map(d => { const n = c.createOscillator(), g = c.createGain(); n.type = i ? 'sine' : 'triangle'; n.frequency.value = hz; n.detune.value = d * (1 + i * .4); g.gain.value = [.5, .3, .16][i] ?? .1; n.connect(g); g.connect(soft); n.start(); return n; }));
  return { out, soft, pan, osc, ctx: c };
}
/** once a frame: where it hums (null: nowhere) */
export function tickHum(dt: number, at: T.Vector3 | null, zip: T.Vector3, camera: T.Camera | null) {
  t += dt; if (!at) { if (nodes) { const n = nodes; nodes = null; asked = 0; n.out.gain.setTargetAtTime(0, n.ctx.currentTime, .9); for (const q of n.osc) q.stop(n.ctx.currentTime + 6); } return; }
  if (!nodes && !(nodes = make())) return; const n = nodes, d = Math.hypot(at.x - zip.x, at.z - zip.z), u = Math.min(1, Math.max(0, (H.far - d) / (H.far - H.near))), near = u * u, air = .8 + .2 * Math.sin(t * 6.283 / H.breath) * Math.sin(t * .41 + 1);
  asked = (H.afar + (H.level - H.afar) * near) * air * level; const now = n.ctx.currentTime; n.out.gain.setTargetAtTime(asked, now, .35); n.soft.frequency.setTargetAtTime(260 + 900 * near, now, .4);
  if (camera) { const e = camera.matrixWorld.elements, x = at.x - e[12], z = at.z - e[14]; n.pan.pan.setTargetAtTime(.7 * (x * e[0] + z * e[2]) / Math.max(1.5, Math.hypot(x, z)), now, .15); }
}
/** (for a probe) how loud it was asked to be */
export const humNow = () => asked;
