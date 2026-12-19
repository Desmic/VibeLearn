import * as T from 'three';
import { letterTexture } from './letter-creature';

// A word he lacks gives its letters as blocks (task PF2, 20 Dec steer; docs/THE-WHOLE-GAME.md 2.5 "Its letters, as
// blocks. Small, light, solid for a short while. He can stand on them, stack them, push them. A long word gives more").
// Each letter is a small light cube with the letter on its faces. They drop from where the word was said, land and stack
// (a block rests on whatever block is under it), a walker pushes them along, and stands on one he steps onto. After their
// time they shiver and crumble into flakes. An owner can also lay them out on purpose: a row of stepping stones across a
// gap, or a stair against a wall. Game-agnostic: letters, colours, ground and times come in as data and calls.

export interface Block { m: T.Mesh; v: T.Vector3; age: number; life: number; rest: boolean; ch: string; to: T.Vector3 | null; held: boolean; shove: number }
const S = .56;
const cube = new T.BoxGeometry(S, S, S);

export function letterBlocks(parent: T.Object3D, o: { ground: (x: number, z: number) => number; life?: number; max?: number; onCrumble?: (at: T.Vector3, colour: string) => void }) {
  const blocks: Block[] = [], max = o.max ?? 60;
  const topAt = (x: number, z: number, except?: Block) => { let y = o.ground(x, z); for (const b of blocks) if (b !== except && b.rest && Math.abs(b.m.position.x - x) < S * .8 && Math.abs(b.m.position.z - z) < S * .8) y = Math.max(y, b.m.position.y + S / 2); return y; };
  const api = {
    blocks, size: S,
    get count() { return blocks.length; },
    /** drop a word's letters from `at`, spread along `dir` (xz) */
    drop(chars: string[], at: T.Vector3, colour: string, dir = new T.Vector3(1, 0, 0), life = o.life ?? 20) {
      const out: Block[] = [];
      chars.filter(c => c.trim()).forEach((ch, i, all) => {
        while (blocks.length >= max) api.crumble(blocks[0]);
        const mat = new T.MeshLambertMaterial({ map: letterTexture(ch.toUpperCase()), color: new T.Color(colour), emissive: new T.Color(colour).multiplyScalar(.55), transparent: true, opacity: 1 });
        const m = new T.Mesh(cube, mat); m.name = 'letter-block-' + ch; parent.add(m);
        const k = all.length > 1 ? i / (all.length - 1) - .5 : 0;
        m.position.set(at.x + dir.x * k * all.length * .55, at.y + .2 + Math.random() * .3, at.z + dir.z * k * all.length * .55);
        m.rotation.y = Math.atan2(dir.x, dir.z) + (Math.random() - .5) * .3;
        const b: Block = { m, v: new T.Vector3((Math.random() - .5) * .8, 1.5 + Math.random(), (Math.random() - .5) * .8), age: 0, life: life + i * .3, rest: false, ch, to: null, held: false, shove: 0 };
        blocks.push(b); out.push(b);
      });
      return out;
    },
    /** fly these blocks to places (stepping stones, a stair): they hold there, in the air if need be, until they crumble */
    lay(bs: Block[], places: T.Vector3[]) { bs.forEach((b, i) => { if (places[i]) { b.to = places[i].clone(); b.held = true; b.rest = false; } }); },
    crumble(b: Block) { const i = blocks.indexOf(b); if (i < 0) return; blocks.splice(i, 1); o.onCrumble?.(b.m.position.clone(), '#' + (b.m.material as T.MeshLambertMaterial).color.getHexString()); b.m.removeFromParent(); (b.m.material as T.Material).dispose(); },
    /** the top a walker stands on at x, z (a block's top within reach of a step), or null */
    standAt(x: number, z: number, feet: number) { let best: number | null = null; for (const b of blocks) { if (Math.abs(b.m.position.x - x) < S * .62 && Math.abs(b.m.position.z - z) < S * .62) { const top = b.m.position.y + S / 2; if (top <= feet + .62 + (b.shove >= .6 ? .1 : 0) && (b.shove >= .6 || top <= feet + .05) && (best === null || top > best)) best = top; } } return best; },
    tick(dt: number, walker?: { at: T.Vector3; vx: number; vz: number; feet: number }) {
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i]; b.age += dt; const p = b.m.position;
        if (b.age > b.life) { api.crumble(b); continue; }
        const left = b.life - b.age; if (left < 2) { p.x += Math.sin(b.age * 60) * .004; (b.m.material as T.MeshLambertMaterial).opacity = Math.max(.2, left / 2); }
        if (b.to) { p.lerp(b.to, Math.min(1, dt * 5)); b.m.rotation.y += (0 - b.m.rotation.y) * Math.min(1, dt * 5); if (p.distanceTo(b.to) < .01) b.rest = true; continue; }
        // pushed: a walker moving into a block on the ground shoves it on ahead (not one he stands on)
        // (the first moment of contact shoves it; keep walking into it and he steps up onto it instead)
        if (walker && b.rest) { const dx = p.x - walker.at.x, dz = p.z - walker.at.z, d = Math.hypot(dx, dz), sp = Math.hypot(walker.vx, walker.vz);
          const touching = d < S * .5 + .32 && sp > .3 && p.y + S / 2 > walker.feet + .1; b.shove = touching ? b.shove + dt : Math.max(0, b.shove - dt * 2);
          if (touching && b.shove < .6) { const nx = p.x + walker.vx * dt * 1.05, nz = p.z + walker.vz * dt * 1.05; p.x = nx; p.z = nz; const under = topAt(p.x, p.z, b); if (under < p.y - S / 2 - .01) b.rest = false; } }
        if (!b.rest) {
          b.v.y -= 9.8 * dt; p.addScaledVector(b.v, dt); b.v.x *= Math.pow(.3, dt); b.v.z *= Math.pow(.3, dt);
          const floor = topAt(p.x, p.z, b) + S / 2;
          if (p.y <= floor) { p.y = floor; if (Math.abs(b.v.y) < 1.2) { b.v.set(0, 0, 0); b.rest = true; } else b.v.y *= -.3; }
        }
      }
    },
    clear() { while (blocks.length) api.crumble(blocks[0]); },
  };
  return api;
}
export type LetterBlocks = ReturnType<typeof letterBlocks>;
