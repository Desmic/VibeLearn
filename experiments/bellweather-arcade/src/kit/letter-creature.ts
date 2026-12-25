import * as T from 'three';

// A creature made of its own letters in light (task PF2; docs/DUEL-OF-WORDS.md: "Anything the library cannot show compiles
// as a creature made of its own letters in hard light, which behaves as its verb says. Nothing she says is refused").
// Each letter of the word is its own lit plate, and the plates make a body by plan: wings that flap, a balloon that bobs on
// its string, a halo round a core of light, a deck laid across the ground, a boat that rocks, a worm that hops after you,
// a wall, a bell that hums, a stack, a sprout. The first letter has two eyes and blinks: it is alive, and a little silly.
// It can be whitened and frozen (a thing stopped half-formed), and it can come apart into its letters (they are handed to
// whoever drops them). Game-agnostic: the word, the plan and the colour come in as data.

export type Plan = 'wings' | 'balloon' | 'halo' | 'deck' | 'boat' | 'worm' | 'wall' | 'bell' | 'stack' | 'sprout';
export interface CreatureOpts { word: string; plan: Plan | string; colour: string; face?: string; seed?: number; scale?: number;
  /** (task WK1) lettering and nothing more: no eyes, no light, no beads, nothing moves */ still?: boolean }

const cells = new Map<string, T.CanvasTexture>();
/** what a whitened thing is: pale, matte (task PL4) */
const MATTE = new T.Color(.66, .68, .72);
/** one letter, white with a soft glow and a dark edge, on its own little canvas (cached by letter and face) */
export function letterTexture(ch: string, face = 'Caveat Brush') {
  const key = ch + '|' + face; const hit = cells.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const draw = () => { g.clearRect(0, 0, 128, 128);   // (task WK1, WK1-R25: drawn again once the face is there; a letter made too early stayed in the fallback)
  g.font = `400 112px "${face}", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = 14; g.lineWidth = 12; g.strokeStyle = 'rgba(16,22,44,.8)';
  { const b = g.measureText(ch), s = /[\u0900-\u0eff]/.test(ch) ? .72 : 1, x0 = -b.actualBoundingBoxLeft * s, x1 = b.actualBoundingBoxRight * s, y0 = 6 - b.actualBoundingBoxAscent * s, y1 = 6 + b.actualBoundingBoxDescent * s;   // (task WK1, WK1-D6: scripts with signs above and below the line are drawn smaller, all alike, so their line runs on; what would still be cut by the plate's edge is fitted into it)
    if (x0 < -64 || x1 > 64 || y0 < -64 || y1 > 64) { const k = Math.min(1, 114 / (x1 - x0), 114 / (y1 - y0)); g.setTransform(k * s, 0, 0, k * s, 64 - k * (x0 + x1) / 2, 64 - k * (y0 + y1) / 2 + k * 6); } else g.setTransform(s, 0, 0, s, 64, 70); }   // (task WK1)
  g.strokeText(ch, 0, 0); g.fillStyle = '#ffffff'; g.fillText(ch, 0, 0); g.shadowBlur = 0; g.fillText(ch, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); };   // (task WK1)
  draw(); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; cells.set(key, tex);   // (task WK1)
  const want = `400 112px "${face}"`, F = document.fonts; if (F && !F.check(want, ch)) F.load(want, ch).then(() => { draw(); tex.needsUpdate = true; }, () => {});   // (task WK1)
  return tex;
}
let glowTex: T.Texture | null = null;
export function glowTexture() {
  if (glowTex) return glowTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (glowTex = new T.CanvasTexture(c));
}
const plate = new T.PlaneGeometry(1, 1), eyeG = new T.SphereGeometry(1, 10, 8);

/** (task WK1, WK1-D6) a word's whole written units: a Hindi vowel sign stays on its letter, a picture made of several stays one. Without Intl.Segmenter the marks are kept on by hand */
const units = (w: string): string[] => {   // (task WK1)
  const S = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;   // (task WK1)
  return S ? Array.from(new S(undefined, { granularity: 'grapheme' }).segment(w), x => x.segment) : w.match(/\P{M}(?:\p{M}|\p{Emoji_Modifier}|\u200d\P{M})*/gu) ?? [...w];   // (task WK1)
};   // (task WK1)
export function letterCreature(o: CreatureOpts) {
  const chars = units(o.word.replace(/\s+/g, '')).slice(0, o.still ? 24 : 14);   // (task WK1: a word that only stands there is never cut short)
  const n = Math.max(1, chars.length), mid = (n - 1) / 2, plan = o.plan as Plan;
  let seed = (o.seed ?? 1) * 9301 + 49297; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const colour = new T.Color(o.colour);
  const root = new T.Group(); root.name = 'letters-' + o.word;
  const body = new T.Group(); root.add(body);
  const size = plan === 'wall' ? 1.1 : plan === 'deck' ? .95 : .9;
  const mats: T.MeshBasicMaterial[] = [];
  const letters = chars.map((ch, i) => {
    const m = new T.MeshBasicMaterial({ map: letterTexture(ch.toUpperCase() === ch ? ch : ch, o.face), color: colour.clone().multiplyScalar(1.25), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false });
    mats.push(m);
    const me = new T.Mesh(plate, m); me.scale.setScalar(size); me.renderOrder = 8; me.userData.ch = ch; me.userData.phase = rnd() * 6.28; body.add(me); return me;
  });
  // a soft light behind (one sprite: it is what reads as "made of light" from far away)
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: colour, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .5 /* (task LN1: a halo's was .95, a white blob by day) */ }));
  glow.scale.setScalar(plan === 'halo' ? 3.2 : Math.max(2, n * .55)); body.add(glow); const glowOp = (glow.material as T.SpriteMaterial).opacity;
  // eyes on the first letter (on the middle one for wings): white, a dark pupil, a blink now and then
  const head = letters[plan === 'wings' ? Math.round(mid) : 0];
  const eyes: T.Mesh[] = [];
  if (o.still) glow.visible = false;   // (task WK1)
  for (const s of o.still ? [] : [-1, 1]) {   // (task WK1)
    const w = new T.Mesh(eyeG, new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); w.scale.setScalar(.09); w.position.set(s * .17, .26, .04);
    const p = new T.Mesh(eyeG, new T.MeshBasicMaterial({ color: '#1a1a26' })); p.scale.setScalar(.55); p.position.set(0, -.05, .6); w.add(p);
    head.add(w); eyes.push(w);
  }
  // a spine of light beads between the letters, so they read as one body
  const per = 3, beads = new T.InstancedMesh(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: colour.clone().multiplyScalar(1.3), transparent: true, opacity: .9, toneMapped: false }), Math.max(1, (n - 1) * per));
  beads.frustumCulled = false; beads.count = n > 1 && plan !== 'halo' && !o.still /* (task WK1) */ ? (n - 1) * per : 0; body.add(beads); mats.push(beads.material as T.MeshBasicMaterial);
  const bm = new T.Matrix4(), bq = new T.Quaternion(), bs = new T.Vector3();
  // the balloon's string
  const string = plan === 'balloon' ? new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 1.6, 0)]), new T.LineBasicMaterial({ color: colour, transparent: true, opacity: .7 })) : null;
  if (string) body.add(string);

  // the plan's size (for placing, stacking, riding): height of its top, radius, length along +x
  const extent = {
    wings: [1.6, n * .4, n * .7], balloon: [3.2, 1, 1.6], halo: [2, 1.1, 2], deck: [.2, n * .5, n * size * .95], boat: [1.3, n * .4, n * .7],
    worm: [.9, .6, n * .66], wall: [n > 6 ? 2 * size + .2 : size + .2, n * .6, Math.min(n, 7) * size * .9], bell: [2.4, 1.1, 2], stack: [n * .8 + .5, .5, .9], sprout: [n * .75 + .5, .5, .9],
  }[plan] ?? [1, .6, 1];
  const trail: T.Vector3[] = [];   // the worm's past head positions (world)
  let t = 0, frozen = false, white = 0, blinkT = 2 + rnd() * 3, hum = 0;
  const q = new T.Quaternion(), camQ = new T.Quaternion(), inv = new T.Quaternion(), tmp = new T.Vector3();
  const here = new T.Vector3(), grown = new T.Vector3(1, 1, 1), across = new T.Vector3();   // (task WK1, WK1-D7) where it stands in the world, how large, and the lens's right in its own space

  function layout(cam: T.Camera, moving: number) {
    const s = o.scale ?? 1;
    root.updateMatrixWorld(); root.getWorldQuaternion(inv).invert(); cam.getWorldQuaternion(camQ); q.copy(inv).multiply(camQ);   // a billboard in the body's space
    root.getWorldPosition(here); root.getWorldScale(grown); across.set(1, 0, 0).applyQuaternion(q);   // (task WK1, WK1-D7)
    letters.forEach((L, i) => {
      const ph = L.userData.phase as number, u = n > 1 ? (i - mid) / mid : 0;
      let x = 0, y = 0, z = 0, face = true, sc = size, rz = 0;
      switch (plan) {
        case 'wings': { const flap = Math.sin(t * 8 + (i < mid ? 0 : .3)) * .32 * Math.abs(u); x = (i - mid) * .68; y = .9 + Math.abs(u) * .35 + flap; rz = -flap * Math.sign(u) * .6; break; }
        case 'balloon': { const a = i / n * Math.PI * 2 + t * .4; x = Math.cos(a) * .7; y = 2.4 + Math.sin(a) * .7 + Math.sin(t * 1.6) * .08; z = Math.sin(a) * .1; break; }
        case 'halo': { const a = i / n * Math.PI * 2 + t * .9; x = Math.cos(a) * 1.0; z = Math.sin(a) * 1.0; y = 1.3 + Math.sin(t * 2 + i) * .08; break; }
        case 'deck': { x = (i + .5) * size * .95; y = .06 + Math.sin(t * 2.2 + i * .7) * .03; face = false; L.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)); break; }
        case 'boat': { x = (i - mid) * .7; y = .55 + u * u * .45 + Math.sin(t * 2 + i * .4) * .04; break; }
        case 'worm': { const back = i * .12; let k = 0, acc = 0; let p = trail[0] ?? here;   // (task WK1, WK1-D6, WK1-D7: its letters stand side by side as the lens sees them, the first at the left, and each comes a little after the one before; they were all laid on one spot)
          for (k = 1; k < trail.length && acc < back; k++) { acc += trail[k].distanceTo(trail[k - 1]); p = trail[k]; }
          tmp.copy(p).sub(here).applyQuaternion(inv).divideScalar(Math.max(1e-4, grown.x)); x = tmp.x + across.x * (i - mid) * .66; z = tmp.z + across.z * (i - mid) * .66; /* (task WK1) */ y =.3 + Math.abs(Math.sin(t * (moving > .1 ? 9 : 3) + i * .7)) * (moving > .1 ? .22 : .06); break; }
        case 'wall': { const row = n > 6 && i >= Math.ceil(n / 2) ? 1 : 0, per = n > 6 ? Math.ceil(n / 2) : n, j = row ? i - per : i; x = (j - (Math.min(per, n - row * per) - 1) / 2) * size * .9; y = size / 2 + .05 + (n > 6 && !row ? size : 0); /* (task WK1: the word's first half is the upper row; it was the lower one) */ face = false; L.quaternion.identity(); rz = Math.sin(t * 1.3 + i) * .03; break; }
        case 'bell': { const a = (i / Math.max(1, n - 1) - .5) * 2.4; x = Math.sin(a) * 1.0; y = 2.0 - Math.abs(Math.sin(a)) * .3 - (1 - Math.cos(a)) * .55; sc = size * (1 + hum * .25); break; }
        case 'stack': { x = Math.sin(t * 2 + i) * .05; y = .45 + (n - 1 - i) * .8; break; }   // (task WK1: read from the top down; the first letter, with the eyes, is the top one)
        case 'sprout': { const g = Math.min(1, t / 3), j = n - 1 - i; x = Math.sin(j * .5 + t * .8) * .12 * j * .3; y = .45 + j * .75 * g; /* (task WK1: from the top down too) */ sc = size * (.6 + .4 * g); break; }
      }
      if (o.still) rz = 0;   // (task WK1)
      if (!frozen && !o.still /* (task WK1) */) { y += Math.sin(t * 3 + ph) * .025; sc *= 1 + Math.sin(t * 4 + ph) * .03; }
      L.position.set(x, y, z); L.scale.setScalar(sc * s);
      if (face) { L.quaternion.copy(q); if (rz) L.rotateZ(rz); }
      else if (rz) L.rotation.z = rz;
    });
    if (beads.count) { let k = 0; for (let i = 0; i < n - 1; i++) for (let j = 1; j <= per; j++) { const f = j / (per + 1), a = letters[i].position, b = letters[i + 1].position; tmp.lerpVectors(a, b, f); tmp.y -= size * .18; bs.setScalar((.8 + Math.sin(t * 5 + k) * .2) * (o.scale ?? 1)); bm.compose(tmp, bq, bs); beads.setMatrixAt(k++, bm); } beads.instanceMatrix.needsUpdate = true; }
    glow.position.set(0, plan === 'deck' ? .3 : plan === 'balloon' ? 2.2 : plan === 'halo' ? 1.3 : extent[0] * .55, 0);
    if (string) { const top = letters.reduce((m, L) => Math.min(m, L.position.y), 9) - .2; const a = string.geometry.attributes.position as T.BufferAttribute; a.setXYZ(1, Math.sin(t) * .05, top, 0); a.needsUpdate = true; }
  }
  const api = {
    root, body, letters, plan, word: o.word, extent: { height: extent[0], radius: extent[1], length: extent[2] },
    get frozen() { return frozen; },
    /** advance it: `moving` the speed its owner moves it at (m/s), for the worm's hop */
    tick(dt: number, cam: T.Camera, moving = 0) {
      if (!frozen && !o.still /* (task WK1) */) t += dt;
      if (plan === 'worm' && !frozen) { root.updateWorldMatrix(true, false); const p = root.getWorldPosition(new T.Vector3()); /* (task WK1, WK1-D7: its own place is always nought inside its holder, so it never had a trail) */ if (!trail.length || trail[0].distanceTo(p) > .05) { trail.unshift(p); if (trail.length > 80) trail.pop(); } }
      // blink
      if (!frozen) { blinkT -= dt; const b = blinkT < 0 && blinkT > -.13; for (const e of eyes) e.scale.y = .09 * (b ? .12 : 1); if (blinkT < -.13) blinkT = 2.5 + rnd() * 3.5; }
      hum = Math.max(0, hum - dt * 2);
      layout(cam, moving);
    },
    /** a ring of its hum (a bell's letters swell) */
    pulse() { hum = 1; },
    /** whiten it, 0..1 (stopped half-formed) */
    // (task PL4: white means emptied: pale and matte, no glow; it used to go 2.2x white and bloom into blobs across the court)
    whiten(k: number) { white = k; for (const m of mats) { m.color.copy(colour).multiplyScalar(1.25).lerp(MATTE, k); } const gm = glow.material as T.SpriteMaterial; gm.color.copy(colour).lerp(MATTE, k); gm.opacity = glowOp * (1 - k); (beads.material as T.MeshBasicMaterial).color.copy(colour).multiplyScalar(1.3).lerp(MATTE, k); },
    freeze(on = true) { frozen = on; },
    get white() { return white; },
    /** its letters' places in the world, and the letter each is (for letting them fall apart) */
    pieces(): { ch: string; at: T.Vector3 }[] { root.updateMatrixWorld(true); return letters.map(L => ({ ch: L.userData.ch as string, at: L.getWorldPosition(new T.Vector3()) })); },
    setColour(c: string) { colour.set(c); api.whiten(white); },
    dispose() { root.removeFromParent(); for (const m of mats) m.dispose(); (glow.material as T.SpriteMaterial).dispose(); for (const e of eyes) { (e.material as T.Material).dispose(); ((e.children[0] as T.Mesh).material as T.Material).dispose(); } string?.geometry.dispose(); },
  };
  return api;
}
export type LetterCreature = ReturnType<typeof letterCreature>;
