import * as T from 'three';
import { glowTexture } from './letter-creature';
import { LATE_LAYER } from './late-pass';
import { landing } from './landing';   // (task FS1)

// A word he lacks gives its letters as blocks (task PF2, 20 Dec steer; docs/THE-WHOLE-GAME.md 2.5 "Its letters, as
// blocks. Small, light, solid for a short while. He can stand on them, stack them, push them. A long word gives more").
// Each letter is a small light cube with the letter on its faces. They drop from where the word was said, land and stack
// (a block rests on whatever block is under it), a walker pushes them along, and stands on one he steps onto. After their
// time they shiver and crumble into flakes. An owner can also lay them out on purpose: a row of stepping stones across a
// gap, or a stair against a wall. Game-agnostic: letters, colours, ground and times come in as data and calls.

export interface Block { m: T.Mesh; v: T.Vector3; age: number; life: number; rest: boolean; ch: string; to: T.Vector3 | null; held: boolean; shove: number; colour: string; sq?: number; dy?: number; k?: number; idle?: number;
  /** (task SW3) the word it fell with, and its own place in that word's row until something moves it: the letters of a row never rest on
   *  each other */
  row?: number; slot?: { x: number; z: number } | null;
  /** (task FS1) its age at the last landing that was told */
  told?: number }
// (task PF3: at play distance the blocks read as small grey tiles. Each face is now lit in the block's own colour with its
// letter dark and large on it, drawn without the scene's light, and a soft glow sits round it.)
const faces = new Map<string, T.CanvasTexture>();
function faceTexture(ch: string, colour: string) {
  const key = ch + colour; const hit = faces.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, col = new T.Color(colour);
  const lite = col.clone().lerp(new T.Color('#ffffff'), .55).getStyle(), deep = col.clone().multiplyScalar(.75).getStyle();
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, lite); gr.addColorStop(1, deep); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
  g.font = '700 96px "Caveat Brush", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.85)'; g.strokeText(ch, 64, 70); g.fillStyle = '#1b1240'; g.fillText(ch, 64, 70);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; faces.set(key, t); return t;
}

export function letterBlocks(parent: T.Object3D, o: { ground: (x: number, z: number) => number; life?: number; max?: number; onCrumble?: (at: T.Vector3, colour: string) => void;
  /** the edge of a block (m); default .56 */
  size?: number;
  /** (task CS2) where the looking eye is: a block at rest turns slowly (`turn` rad/s at most) to give it its nearest face square
   *  on, so a letter seen from the side once the eye has moved round reads again; not one a walker stands at or one being laid */
  eye?: () => T.Vector3 | null; turn?: number;
  /** (task CS2) a loose block nobody has stood near for `after` s, or that lay there when another word fell, settles to `to` of its
   *  size where it lies, so words said earlier do not stand between the eye and what comes next */
  settle?: { after: number; to: number } }) {
  const near0 = 1.3, half = (b: Block) => S * (b.k ?? 1) / 2;
  const S = o.size ?? .56, cube = new T.BoxGeometry(S, S, S);
  const blocks: Block[] = [], max = o.max ?? 60;
  let rows = 0;
  const topAt = (x: number, z: number, except?: Block) => { let y = o.ground(x, z); const own = except?.k !== undefined ? half(except) : S / 2; for (const b of blocks) if (b !== except && b.rest && !(except?.slot && except.row === b.row) && Math.abs(b.m.position.x - x) < (half(b) + own) * .8 && Math.abs(b.m.position.z - z) < (half(b) + own) * .8) y = Math.max(y, b.m.position.y + half(b)); return y; };
  // (task SW3) blocks are kept and used again, always in the scene (hidden): a word that falls makes no mesh, builds no program and
  // sends no picture to the card, and its letters are there from the first frame (a thing new to the scene is held back until the
  // card has it)
  const spare: T.Mesh[] = []; let made = 0, cell = 0;
  function make() {
    const m = new T.Mesh(cube, new T.MeshBasicMaterial({ map: faceTexture('A', '#ffffff'), color: new T.Color(1.15, 1.15, 1.15), transparent: true, opacity: 1, toneMapped: false })); m.name = 'letter-block';
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })); halo.scale.setScalar(S * 2.6); halo.layers.set(LATE_LAYER); m.add(halo);
    m.visible = false; parent.add(m); made++; return m;
  }
  const api = {
    /** the distance between two letters of a row at full size (m): a little over a block, so neighbours never touch */
    blocks, size: S, pitch: S * 1.04,
    /** (task SW3) one small step of making ready, to be called once a frame while there is time: a letter's picture in one of `colours`
     *  sent to the card by `upload`, and a block; true when all is ready (`count` blocks). `font` says the lettering has loaded */
    warm(colours: string[], upload: (t: T.Texture) => void, font: () => boolean, count = 24) {
      if (cell < colours.length * 26) { if (!font()) return false; upload(faceTexture(String.fromCharCode(65 + cell % 26), colours[Math.floor(cell / 26)])); cell++; }
      if (made < count) spare.push(make()); return cell >= colours.length * 26 && made >= count;
    },
    get count() { return blocks.length; },
    /** drop a word's letters from `at`, spread along `dir` (xz); (task SW2) `size`: this word's blocks at a share of the full size (and
     *  as much closer together), so a long word keeps to the width it has */
    drop(chars: string[], at: T.Vector3, colour: string, dir = new T.Vector3(1, 0, 0), life = o.life ?? 20, size = 1) {
      const out: Block[] = []; if (o.settle) for (const b of blocks) if (!b.to) b.idle = o.settle.after;
      const row = ++rows, tint = new T.Color(colour);
      chars.filter(c => c.trim()).forEach((ch, i, all) => {
        while (blocks.length >= max) api.crumble(blocks[0]);
        const m = spare.pop() ?? make(), mat = m.material as T.MeshBasicMaterial, glow = (m.children[0] as T.Sprite).material as T.SpriteMaterial;
        mat.map = faceTexture(ch.toUpperCase(), colour); mat.opacity = 1; glow.color.copy(tint); m.name = 'letter-block-' + ch; m.userData.order = row * 100 + i; m.visible = true;
        const k = (i - (all.length - 1) / 2) * api.pitch * size, x = at.x + dir.x * k, z = at.z + dir.z * k;
        // (task SW3: two letters thrown a little toward each other met in the air, and one came to rest on the other: LAN over TERN) each
        // is let go a little off its place in the row and comes down into it
        m.position.set(x + (Math.random() - .5) * .16 * size, at.y + .2 + Math.random() * .3, z + (Math.random() - .5) * .16 * size); m.scale.setScalar(size);
        m.rotation.y = Math.atan2(dir.x, dir.z) + (Math.random() - .5) * .3;
        const b: Block = { m, v: new T.Vector3(0, 1.5 + Math.random(), 0), age: 0, k: size, life: life + i * .3, rest: false, ch, to: null, held: false, shove: 0, colour, row, slot: { x, z } };
        blocks.push(b); out.push(b);
      });
      return out;
    },
    /** fly these blocks to places (stepping stones, a stair): they hold there, in the air if need be, until they crumble */
    lay(bs: Block[], places: T.Vector3[]) { bs.forEach((b, i) => { if (places[i]) { b.to = places[i].clone(); b.held = true; b.slot = null; b.rest = false; } }); },
    crumble(b: Block) { const i = blocks.indexOf(b); if (i < 0) return; blocks.splice(i, 1); o.onCrumble?.(b.m.position.clone(), b.colour); b.m.visible = false; b.m.name = 'letter-block'; spare.push(b.m); },
    /** the top a walker stands on at x, z (a block's top within reach of a step), or null */
    standAt(x: number, z: number, feet: number) { let best: number | null = null; for (const b of blocks) { if (Math.abs(b.m.position.x - x) < half(b) * 1.24 && Math.abs(b.m.position.z - z) < half(b) * 1.24) { const top = b.m.position.y + half(b); if (top <= feet + S + .08 + (b.shove >= .6 ? .1 : 0) && (b.shove >= .6 || top <= feet + .05) && (best === null || top > best)) best = top; } } return best; },
    /** (task PL4 round 2) a walker has just stepped up onto the block at x, z: it gives under his foot and settles (a squash and a
     *  small sink that springs back), so the step reads */
    press(x: number, z: number) { let best: Block | null = null, bd = 1e9; for (const b of blocks) { const d = Math.hypot(b.m.position.x - x, b.m.position.z - z); if (d < S * .7 && d < bd) { bd = d; best = b; } } if (best) best.sq = 0; return best; },
    tick(dt: number, walker?: { at: T.Vector3; vx: number; vz: number; feet: number }) {
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i]; b.age += dt; const p = b.m.position;
        if (b.sq !== undefined && b.sq >= 0) { b.sq += dt; const k = Math.min(1, b.sq / .55), s = Math.sin(Math.min(1, k * 1.6) * Math.PI) * .2 * (1 - k) + (k < 1 ? .04 * (1 - k) : 0);
          const w = b.k ?? 1; b.m.scale.set((1 + s * .45) * w, (1 - s) * w, (1 + s * .45) * w); const dy = s * half(b); p.y -= dy - (b.dy ?? 0); b.dy = dy; if (k >= 1) { b.sq = -1; p.y += b.dy ?? 0; b.dy = 0; b.m.scale.setScalar(w); } }
        if (b.age > b.life) { api.crumble(b); continue; }
        const left = b.life - b.age; if (left < 2) { p.x += Math.sin(b.age * 60) * .004; (b.m.material as T.MeshBasicMaterial).opacity = Math.max(.2, left / 2); }
        if (b.to) { p.lerp(b.to, Math.min(1, dt * 5)); b.m.rotation.y += (0 - b.m.rotation.y) * Math.min(1, dt * 5); if (p.distanceTo(b.to) < .01) b.rest = true; continue; }
        if (o.settle && b.rest) { b.idle = walker && Math.hypot(p.x - walker.at.x, p.z - walker.at.z) < near0 ? 0 : (b.idle ?? 0) + dt;
          const w = b.k ?? 1; if (b.idle >= o.settle.after && w > o.settle.to && !(b.sq !== undefined && b.sq >= 0)) { const w1 = Math.max(o.settle.to, w - dt * .9); b.k = w1; p.y -= S * (w - w1) / 2; b.m.scale.setScalar(w1); }
          // what lay on a block that has settled comes down after it
          if (topAt(p.x, p.z, b) < p.y - half(b) - .03) b.rest = false; }
        // pushed: a walker moving into a block on the ground shoves it on ahead (not one he stands on)
        // (the first moment of contact shoves it; keep walking into it and he steps up onto it instead)
        if (walker && b.rest) { const dx = p.x - walker.at.x, dz = p.z - walker.at.z, d = Math.hypot(dx, dz), sp = Math.hypot(walker.vx, walker.vz);
          const touching = d < half(b) + .32 && sp > .3 && p.y + half(b) > walker.feet + .1; b.shove = touching ? b.shove + dt : Math.max(0, b.shove - dt * 2);
          if (touching && b.shove < .6) { const nx = p.x + walker.vx * dt * 1.05, nz = p.z + walker.vz * dt * 1.05; p.x = nx; p.z = nz; b.slot = null; const under = topAt(p.x, p.z, b); if (under < p.y - half(b) - .01) b.rest = false; } }
        if (b.rest && o.eye && b.age > 1.2 && !(b.sq !== undefined && b.sq >= 0)) { const e = o.eye();
          if (e && !(walker && Math.hypot(p.x - walker.at.x, p.z - walker.at.z) < S + .5)) {
            let d = Math.atan2(e.x - p.x, e.z - p.z) - b.m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); d -= Math.round(d / (Math.PI / 2)) * (Math.PI / 2);
            const step = (o.turn ?? .7) * dt; b.m.rotation.y += Math.abs(d) < .004 ? 0 : Math.sign(d) * Math.min(Math.abs(d), step, Math.abs(d) * Math.min(1, dt * 2.5)); } }
        if (!b.rest) {
          b.v.y -= 9.8 * dt; p.addScaledVector(b.v, dt); b.v.x *= Math.pow(.3, dt); b.v.z *= Math.pow(.3, dt);
          if (b.slot) { const e = Math.min(1, dt * 7); p.x += (b.slot.x - p.x) * e; p.z += (b.slot.z - p.z) * e; }
          const floor = topAt(p.x, p.z, b) + half(b);
          if (p.y <= floor) { p.y = floor; if (b.v.y < -.9 && b.age - (b.told ?? -9) > .9) { b.told = b.age; landing.on?.(-b.v.y); } /* (task FS1) once a fall, not at its small bounces */ if (Math.abs(b.v.y) < 1.2) { b.v.set(0, 0, 0); b.rest = true; } else b.v.y *= -.3; }
        }
      }
    },
    clear() { while (blocks.length) api.crumble(blocks[0]); },
  };
  return api;
}
export type LetterBlocks = ReturnType<typeof letterBlocks>;
