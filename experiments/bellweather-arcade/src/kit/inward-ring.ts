import * as T from 'three';
import { makeBead, type Bead } from './bead-look';
import { glyph, setHolo } from './holo';
import { glowTexture } from './letter-creature';
import type { Ghost } from './inward-rules';

// Looking inward (task PF3; docs/THE-WHOLE-GAME.md section 3 row 1): the world dims and a speaker's ring opens round him
// at arm's length. One view of his engine, drawn in light (beads: kit/bead-look.ts; ghosts: kit/holo.ts glyphs):
//   the ribbon  what is in front of him: the last words he heard or said, in order, as beads on a ring at his chest, the
//               newest nearest the camera. His own words glow from inside; a heard one is lit from outside and fades as
//               it moves round towards the end of the ribbon.
//   what he knows  his other words, small beads on a wider ring lower down, brighter the more often he has met them.
//   the ghosts  over his head, the likeliest next words after the ribbon's last word, brightest first, the brightest the
//               largest and in the middle; one he cannot say (the word is no longer on the ribbon) is drawn dark.
// No cards and no panels. Game-agnostic: the caller gives the words and their states each frame, and asks which ghost a
// tap is on.
export interface RibbonBead { id: number; word: string; mine: boolean; inner: number }
export interface KnownBead { word: string; inner: number }

export function inwardRing(parent: T.Object3D, camera: T.Camera, o: { ribbonLen: number; chest: number; head: number; radius?: number; innerColour?: string; outerColour?: string }) {
  const root = new T.Group(); root.name = 'inward-ring'; parent.add(root);
  const R = o.radius ?? 1.0;
  // the dim: a dark shell round the camera, drawn over the world and under the ring
  const dome = new T.Mesh(new T.SphereGeometry(4, 24, 16), new T.MeshBasicMaterial({ color: '#1a1046', transparent: true, opacity: 0, side: T.BackSide, depthTest: false, depthWrite: false, toneMapped: false }));
  dome.renderOrder = 24; dome.frustumCulled = false; dome.name = 'inward-dim'; root.add(dome);
  // the ring itself: a thin hoop of light at the chest, and a fainter one lower for what he knows
  const hoopMat = new T.MeshBasicMaterial({ color: new T.Color(o.innerColour ?? '#ffd36b').multiplyScalar(1.4), transparent: true, opacity: 0, depthTest: false, toneMapped: false });
  const hoop = new T.Mesh(new T.TorusGeometry(R, .012, 6, 96), hoopMat); hoop.rotation.x = Math.PI / 2; hoop.renderOrder = 30; root.add(hoop);
  const hoop2 = new T.Mesh(new T.TorusGeometry(R * 1.45, .007, 6, 96), hoopMat.clone()); hoop2.rotation.x = Math.PI / 2; hoop2.renderOrder = 30; root.add(hoop2);
  const beads = new Map<string, { b: Bead; at: T.Vector3; seen: number }>(), known = new Map<string, { b: Bead; seen: number }>();
  const ghosts = new Map<string, { m: T.Mesh; halo: T.Sprite; at: T.Vector3; usable: boolean; seen: number }>();
  let k = 0, frame = 0, newest = '';
  const camFlat = new T.Vector3();
  const api = {
    root,
    /** 0 closed .. 1 open */
    get openness() { return k; },
    /** draw it round `centre` (his feet); `open` fades it in or out */
    update(dt: number, centre: T.Vector3, open: boolean, ribbon: RibbonBead[], knows: KnownBead[], gs: Ghost[]) {
      frame++; k = Math.max(0, Math.min(1, k + (open ? dt * 1.6 : -dt * 2.2)));
      root.visible = k > 0.001;
      dome.visible = k > .01; dome.layers.set(0); camera.getWorldPosition(dome.position);   // (layer 0: on the late layer it is not drawn from inside)
       dome.parent?.worldToLocal(dome.position); (dome.material as T.MeshBasicMaterial).opacity = .62 * k;
      const chest = centre.y + o.chest, ease = k * k * (3 - 2 * k);
      hoop.position.set(centre.x, chest - .08, centre.z); hoop.scale.setScalar(.3 + ease * .7); hoopMat.opacity = .55 * ease;
      hoop2.position.set(centre.x, centre.y + o.chest * .45, centre.z); hoop2.scale.setScalar(.3 + ease * .7); (hoop2.material as T.MeshBasicMaterial).opacity = .25 * ease;
      camFlat.set(camera.position.x - centre.x, 0, camera.position.z - centre.z).normalize();
      const front = Math.atan2(camFlat.z, camFlat.x);
      // the ribbon: newest at the front, a little to the right, older ones going round
      const n = ribbon.length;
      ribbon.forEach((r, i) => {
        const age = n - 1 - i, key = String(r.id), a = front - .35 + age * (Math.PI * 2 / o.ribbonLen);
        let e = beads.get(key);
        if (!e) { e = { b: makeBead({ word: r.word, size: .22, labelHeight: .3, innerColour: o.innerColour, outerColour: o.outerColour }), at: new T.Vector3(), seen: 0 }; root.add(e.b.root); beads.set(key, e); e.at.set(centre.x + Math.cos(front - .35) * R, chest + .5, centre.z + Math.sin(front - .35) * R); }
        if (age === 0) newest = key;
        e.seen = frame; e.at.lerp(new T.Vector3(centre.x + Math.cos(a) * R * ease, chest + Math.sin(age * .9) * .04, centre.z + Math.sin(a) * R * ease), Math.min(1, dt * 6));
        e.b.root.position.copy(e.at); e.b.root.quaternion.copy(camera.quaternion);
        const fade = 1 - age / o.ribbonLen;
        e.b.set(r.mine ? { inner: r.inner * (.5 + .5 * fade), outer: 0 } : { inner: 0, outer: .25 + .75 * fade }, dt);
        e.b.root.scale.multiplyScalar(ease * (age === 0 ? 1.25 : 1));
      });
      for (const [key, e] of beads) if (e.seen !== frame) { e.b.dispose(); beads.delete(key); }
      // what he knows, lower and wider
      const kn = knows.length;
      knows.forEach((w, i) => {
        let e = known.get(w.word);
        if (!e) { e = { b: makeBead({ word: w.word, size: .12, labelHeight: .15, innerColour: o.innerColour, outerColour: o.outerColour }), seen: 0 }; root.add(e.b.root); known.set(w.word, e); }
        e.seen = frame; const a = front + Math.PI / 2 + (i + .5) / Math.max(1, kn) * Math.PI;   // round the back half, behind him
        e.b.root.position.set(centre.x + Math.cos(a) * R * 1.45 * ease, centre.y + o.chest * .45, centre.z + Math.sin(a) * R * 1.45 * ease); e.b.root.quaternion.copy(camera.quaternion);
        e.b.set({ inner: w.inner * .45, outer: 0 }, dt); e.b.root.scale.multiplyScalar(ease * .9);
      });
      for (const [key, e] of known) if (e.seen !== frame) { e.b.dispose(); known.delete(key); }
      // the ghosts over his head: brightest in the middle and largest
      const right = new T.Vector3(-camFlat.z, 0, camFlat.x), slots = [0, -1, 1, -2, 2];
      gs.forEach(gh => {
        let e = ghosts.get(gh.word);
        if (!e) { const m = glyph(gh.word, { height: .3, color: '#fff2c8', intensity: 1.6, backing: true });   // (task PL4: on a dark backing, readable at 844x390) (m.material as T.Material).depthTest = false; m.renderOrder = 34;
          const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#fff0b0', transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); halo.renderOrder = 33;
          root.add(halo, m); e = { m, halo, at: new T.Vector3(centre.x, centre.y + o.head, centre.z), usable: gh.usable, seen: 0 }; ghosts.set(gh.word, e); }
        e.seen = frame; e.usable = gh.usable;
        // (task PL4) told apart at a glance by size as well as light: the brightest much the largest, the rest by their share
        const s = slots[gh.rank] ?? gh.rank, size = .5 + gh.share * 1.1 + (gh.rank === 0 ? .35 : 0);
        const to = new T.Vector3(centre.x + right.x * s * 1.05 + camFlat.x * .4, centre.y + o.head + (gh.rank === 0 ? .18 : 0) + Math.sin(performance.now() / 1000 * 2.4 + gh.rank) * .03, centre.z + right.z * s * .95 + camFlat.z * .4);
        e.at.lerp(to, Math.min(1, dt * 5)); e.m.position.copy(e.at); e.m.quaternion.copy(camera.quaternion); e.m.scale.setScalar(size * ease);
        setHolo(e.m.material as T.Material, { color: gh.usable ? (gh.rank === 0 ? '#fff6d8' : '#e8d4a0') : '#6a5c86', intensity: gh.usable ? (gh.rank === 0 ? 1.7 : 1.05 + gh.share * .6) : .8, opacity: gh.usable ? (gh.rank === 0 ? 1 : .8) : .55 });
        // (task PL4: glow only round the brightest, and not so much that it whites out)
        e.halo.position.copy(e.at); e.halo.scale.setScalar((.9 + gh.share * 1.2) * ease); (e.halo.material as T.SpriteMaterial).opacity = gh.usable && gh.rank === 0 ? .32 * ease : 0;
      });
      for (const [key, e] of ghosts) if (e.seen !== frame) { e.m.removeFromParent(); e.m.geometry.dispose(); (e.m.material as T.Material).dispose(); e.halo.removeFromParent(); (e.halo.material as T.Material).dispose(); ghosts.delete(key); }
    },
    /** where a ghost is now (for a word flying from it), or null */
    ghostAt(word: string) { return ghosts.get(word)?.at.clone() ?? null; },
    /** where the newest bead is */
    frontAt() { return beads.get(newest)?.at.clone() ?? null; },
    /** the ghost a tap at (x, y) on `host` is on (within `slack` px of its centre, or inside its width), or null */
    pick(x: number, y: number, host: HTMLElement, slack = 46): string | null {
      if (k < .6) return null;
      const r = host.getBoundingClientRect(), v = new T.Vector3(); let best: string | null = null, bd = slack;
      for (const [w, e] of ghosts) { v.copy(e.at).project(camera); if (v.z > 1) continue; const sx = r.left + (v.x * .5 + .5) * r.width, sy = r.top + (-v.y * .5 + .5) * r.height;
        const half = (e.m.geometry as T.PlaneGeometry).parameters.width * e.m.scale.x / 2, wpx = half / Math.max(.01, e.at.distanceTo(camera.position)) * r.height * .9;
        const d = Math.abs(y - sy) < 30 && Math.abs(x - sx) < Math.max(slack, wpx) ? Math.abs(x - sx) * .3 : Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = w; } }
      return best;
    },
    dispose() { for (const e of beads.values()) e.b.dispose(); for (const e of known.values()) e.b.dispose(); root.removeFromParent(); },
  };
  return api;
}
export type InwardRing = ReturnType<typeof inwardRing>;

/** a lock of light that wants one word: a ring with the word dim inside it. `set` its state each frame. */
export function lockOfLight(word: string, colour = '#ffd36b') {
  const root = new T.Group(); root.name = 'lock-' + word;
  const mat = new T.MeshBasicMaterial({ color: new T.Color(colour).multiplyScalar(1.5), transparent: true, opacity: .8, depthTest: false, toneMapped: false });
  const halves = [0, 1].map(i => { const h = new T.Mesh(new T.TorusGeometry(.42, .035, 8, 40, Math.PI), mat); h.rotation.z = i * Math.PI; h.renderOrder = 32; root.add(h); return h; });
  const key = glyph(word, { height: .2, color: colour, intensity: 1.4, backing: false }); (key.material as T.Material).depthTest = false; key.renderOrder = 33; root.add(key);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: colour, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 })); halo.scale.setScalar(1.6); halo.renderOrder = 31; root.add(halo);
  let t = 0, open = 0, bounce = 0, flash = 0;
  return {
    root, word,
    /** a word reached it: it opens (`ok`) or the word bounces off */
    hit(ok: boolean) { if (ok) { open = .001; flash = 1; } else bounce = 1; },
    get opened() { return open > 0; },
    tick(dt: number, cam: T.Camera, active: boolean, vis: number) {
      t += dt; bounce = Math.max(0, bounce - dt * 2.5); flash = Math.max(0, flash - dt * 1.5); if (open > 0) open = Math.min(1, open + dt * .8);
      root.quaternion.copy(cam.quaternion);
      const pulse = active && !open ? .75 + .25 * Math.sin(t * 3.2) : open ? 1 - open : .3;
      mat.opacity = Math.max(0, pulse * vis); setHolo(key.material as T.Material, { opacity: (open ? 1 - open : active ? .85 : .35) * vis, intensity: 1.2 + flash * 3 });
      halves[0].position.set(-open * .9 + Math.sin(t * 40) * bounce * .04, open * .3, 0); halves[1].position.set(open * .9 + Math.sin(t * 40) * bounce * .04, -open * .3, 0);
      halves[0].rotation.y = open * 1.2; halves[1].rotation.y = -open * 1.2;
      (halo.material as T.SpriteMaterial).opacity = ((active ? .35 : .12) + flash * .9) * vis * (1 - open * .8); halo.scale.setScalar(1.6 + flash * 2.4);
      key.position.y = Math.sin(t * 40) * bounce * .03;
    },
  };
}
export type LockOfLight = ReturnType<typeof lockOfLight>;
