import * as T from 'three';
import { HOLO, glyph, sparks } from './holo';

// What a spoken word makes (the world's rule: words said aloud become real). A word leaves the speaker as light,
// arcs to a spot, and there it is the thing, popping in with a little overshoot. The things are small procedural
// props keyed by name (data says which: worlds/first-words-opening.ts FESTIVAL), so any world can reuse them.

export type Maker = (rng: () => number) => T.Object3D;
const lam = (c: string) => new T.MeshLambertMaterial({ color: c });
export const MAKERS: Record<string, Maker> = {
  // a round loaf, scored on top, warm from the oven
  loaf: () => {
    const g = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(.2, 18, 12), lam('#c9853f')); body.scale.set(1.35, .72, 1); body.position.y = .12; g.add(body);
    for (const dx of [-.1, 0, .1]) { const cut = new T.Mesh(new T.BoxGeometry(.03, .02, .22), lam('#f0d29a')); cut.position.set(dx, .25, 0); cut.rotation.x = .2; g.add(cut); }
    return g;
  },
  // a ring of flowers opening at someone's feet
  bloom: rng => {
    const g = new T.Group(), cols = ['#ff8fb1', '#ffd36b', '#b98cff', '#ffffff', '#ff9e6b'];
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + rng() * .4, r = .35 + rng() * .3, f = new T.Group(); f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const stem = new T.Mesh(new T.CylinderGeometry(.012, .012, .26, 5), lam('#4f9a4a')); stem.position.y = .13; f.add(stem);
      const head = new T.Mesh(new T.SphereGeometry(.07, 10, 6), lam(cols[i % cols.length])); head.scale.y = .55; head.position.y = .28; f.add(head);
      g.add(f);
    }
    return g;
  },
};

/** a set of words that become things: say(word, from, to, kind) flies the word and makes the thing at `to` */
export function buildMadeThings(scene: T.Scene, o: { camera: T.Camera; onMade?: (kind: string) => void }) {
  const root = new T.Group(); root.name = 'made-things'; scene.add(root);
  const fx = sparks(root, 40);
  let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const flying: { m: T.Mesh; from: T.Vector3; to: T.Vector3; t: number; kind: string }[] = [];
  const popping: { obj: T.Object3D; t: number }[] = [];
  const FLY = .9, POP = .45;
  return {
    root,
    say(word: string, from: T.Vector3, to: T.Vector3, kind: string) {
      const m = glyph(word, { height: .3, color: HOLO.made, intensity: 2.6, backing: false }); (m.material as T.Material).depthTest = false; m.renderOrder = 30;
      m.position.copy(from); root.add(m); flying.push({ m, from: from.clone(), to: to.clone(), t: 0, kind }); fx.burst(from, 10, 1.1, HOLO.made);
    },
    tick(dt: number) {
      fx.tick(dt);
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i]; f.t += dt / FLY; const k = T.MathUtils.smootherstep(Math.min(1, f.t), 0, 1);
        f.m.position.lerpVectors(f.from, f.to, k); f.m.position.y += Math.sin(k * Math.PI) * .8; f.m.quaternion.copy(o.camera.quaternion);
        f.m.scale.setScalar(1 - .5 * k);
        if (f.t >= 1) {
          root.remove(f.m); f.m.geometry.dispose(); (f.m.material as T.Material).dispose(); flying.splice(i, 1);
          const obj = (MAKERS[f.kind] ?? MAKERS.loaf)(rng); obj.position.copy(f.to); obj.userData.size = f.kind === 'loaf' ? 1.6 : 1.4; obj.scale.setScalar(.01); root.add(obj); popping.push({ obj, t: 0 });
          fx.burst(f.to.clone().setY(f.to.y + .2), 18, 1.5, HOLO.made); o.onMade?.(f.kind);
        }
      }
      for (let i = popping.length - 1; i >= 0; i--) {
        const p = popping[i]; p.t = Math.min(1, p.t + dt / POP); const x = p.t - 1;
        p.obj.scale.setScalar(Math.max(.01, 1 + 2.70158 * x ** 3 + 1.70158 * x ** 2) * (p.obj.userData.size ?? 1));   // back-out: a little overshoot
        if (p.t >= 1) popping.splice(i, 1);
      }
    },
  };
}
