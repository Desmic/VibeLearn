import * as T from 'three';
import { letterTexture } from './letter-creature';

// Loose letters (task PF2): what a word comes out as when it does not hold together. The letters drop from where they were
// said, bounce, roll a little and lie scattered on the ground, and a walker kicks them along: a toy, never a thing. They fade
// after a while. Game-agnostic: the letters, colours and the ground come in as calls.

interface Loose { m: T.Mesh; v: T.Vector3; spin: T.Vector3; age: number; life: number; rest: boolean }
const plate = new T.PlaneGeometry(1, 1);

export function looseLetters(parent: T.Object3D, o: { max?: number; ground: (x: number, z: number) => number }) {
  const max = o.max ?? 90, live: Loose[] = [];
  const api = {
    get count() { return live.length; },
    /** drop these letters from `at` (spread a little), in `colour`, `pale` for a whitened word */
    drop(chars: string[], at: T.Vector3, colour = '#e8f6ff', opts: { spread?: number; up?: number; life?: number; size?: number; face?: string } = {}) {
      chars.forEach((ch, i) => {
        if (!ch.trim()) return;
        while (live.length >= max) { const old = live.shift()!; old.m.removeFromParent(); (old.m.material as T.Material).dispose(); }
        const m = new T.Mesh(plate, new T.MeshBasicMaterial({ map: letterTexture(ch, opts.face), color: new T.Color(colour).multiplyScalar(1.3), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
        const s = opts.size ?? .42; m.scale.setScalar(s); m.renderOrder = 8;
        const sp = opts.spread ?? .35, k = chars.length > 1 ? i / (chars.length - 1) - .5 : 0;
        m.position.set(at.x + k * chars.length * .3 + (Math.random() - .5) * sp, at.y + Math.random() * .2, at.z + (Math.random() - .5) * sp);
        m.rotation.set(Math.random() * .4, Math.random() * 6.28, (Math.random() - .5) * .6);
        parent.add(m);
        live.push({ m, v: new T.Vector3((Math.random() - .5) * 1.6 + k * 1.2, (opts.up ?? 1.2) + Math.random() * 1.2, (Math.random() - .5) * 1.6), spin: new T.Vector3((Math.random() - .5) * 8, (Math.random() - .5) * 6, (Math.random() - .5) * 8), age: 0, life: opts.life ?? 26, rest: false });
      });
    },
    /** advance; `kicker`: the walker's feet and velocity (m/s): letters it runs into fly on ahead of it */
    tick(dt: number, kicker?: { at: T.Vector3; vx: number; vz: number }) {
      for (let i = live.length - 1; i >= 0; i--) {
        const L = live[i]; L.age += dt;
        const g = o.ground(L.m.position.x, L.m.position.z) + .05;
        if (kicker) { const dx = L.m.position.x - kicker.at.x, dz = L.m.position.z - kicker.at.z, d = Math.hypot(dx, dz), sp = Math.hypot(kicker.vx, kicker.vz);
          if (d < .55 && sp > .4 && L.m.position.y < g + .6) { L.rest = false; L.v.set(kicker.vx * 1.3 + dx / (d + .01) * 1.2, 1.6 + Math.random() * 1.4, kicker.vz * 1.3 + dz / (d + .01) * 1.2); L.spin.set((Math.random() - .5) * 14, (Math.random() - .5) * 10, (Math.random() - .5) * 14); } }
        if (!L.rest) {
          L.v.y -= 9.8 * dt; L.m.position.addScaledVector(L.v, dt);
          L.m.rotation.x += L.spin.x * dt; L.m.rotation.y += L.spin.y * dt; L.m.rotation.z += L.spin.z * dt;
          if (L.m.position.y < g) { L.m.position.y = g; if (Math.abs(L.v.y) < 1.1) { L.v.set(0, 0, 0); L.rest = true; L.m.rotation.x = -Math.PI / 2 + (Math.random() - .5) * .3; L.m.rotation.z = 0; } else { L.v.y *= -.42; L.v.x *= .6; L.v.z *= .6; L.spin.multiplyScalar(.5); } }
        }
        const fade = Math.max(0, Math.min(1, (L.life - L.age) / 3));
        (L.m.material as T.MeshBasicMaterial).opacity = fade;
        if (L.age > L.life) { L.m.removeFromParent(); (L.m.material as T.Material).dispose(); live.splice(i, 1); }
      }
    },
    clear() { for (const L of live) { L.m.removeFromParent(); (L.m.material as T.Material).dispose(); } live.length = 0; },
  };
  return api;
}
export type LooseLetters = ReturnType<typeof looseLetters>;
