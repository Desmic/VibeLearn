// The play's words met and open problems (split from play.ts by task SP1; first owner: PB1): the places words are met, a word heard and
// spent, the dark, the door and the gap, what a thing lacks shown on it, the bells' strikes, Mira's pages along the way.
import * as T from 'three';
import { stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';   // (task QM1, AS1-R2)
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import { readFree, type FreeRead } from '../kit/utter';
import { meets } from '../kit/word-kind';
import { glowTexture } from '../kit/letter-creature';
import { boxIn } from './play-place';
import { glyph, setHolo } from '../kit/holo';
import { markSprite } from '../kit/marks';
import { PIECE_TRAP } from '../worlds/first-words-pieces';
import { PLAY_PAGE, PLAY_LINES, PLAY_SOURCES, PLAY_PROBLEMS, PLAY_MISS_MARK, PLAY_PAGES, type PlayProblem, type PlaySource } from '../worlds/first-words-play';
import { inked, QUIET } from './quiet-signs';
import { holdTongues } from '../painted-life';
import type { PlayCtx, Problem, Source, Thing } from './play-ctx';   // (task SP1)

export interface PlayProblems {
  readonly wayPages: { P: { at: [number, number]; after: "read" | "dark" | "door" | "gap" | "pool" | "seal"; }; i: number; m: T.Group | null; state: "hidden" | "shown" | "gone"; t: number; from: T.Vector3; dir: T.Vector3; }[];
  readonly tickWayPages: (dt: number) => void;
  readonly spendAll: (n: number) => void;
  readonly BORROW_LIFE: 4;
  readonly tickLostWord: () => void;
  readonly meet: (w: string, from: T.Vector3) => void;
  readonly hear: (words: string[], line: string, from: T.Vector3) => void;
  readonly flying: { m: T.Mesh; from: T.Vector3; t: number; slow?: boolean; aside: number }[];
  readonly tmp3: T.Vector3;
  readonly flyWord: (w: string, from: T.Vector3, col: string, slow?: boolean) => void;
  readonly sources: Source[];
  readonly setupSources: () => void;
  readonly drifts: { m: T.Mesh; t: number; from: T.Vector3 }[];
  readonly tickWordsOn: (dt: number) => void;
  readonly tickSources: (dt: number) => void;
  readonly problems: Problem[];
  readonly setupProblems: () => void;
  readonly checkProblems: (t: Thing) => void;
  readonly door: T.Group | null;   // (task JN1)
  doorOpen: number;
  solvedCount: number;
  readonly struck: Set<Thing>;
  readonly strikeShut: (at: T.Vector3, f: number, first: boolean) => boolean;
  readonly leftIn: WeakSet<Thing>;
  readonly strikeOpen: (t: Thing) => void;
  readonly solve: (P: Problem, how: string, t: Thing, line: string) => void;
  readonly tickProblems: (dt: number) => void;
  readonly flare: (at: () => T.Vector3, mark: string) => void;
  readonly tickFlares: (dt: number) => void;
  readonly topOf: (t: Thing) => () => T.Vector3;
  heldShut: boolean;
  /** (task PB1) the dark's smoke; somebody by a spot; the door is knocked on */
  readonly darkMat: T.ShaderMaterial | null; readonly personNear: (at: T.Vector3) => T.Vector3 | null; readonly shakeDoor: (k: number) => void;   // (task PB1)
}

export function buildProblems($: PlayCtx): PlayProblems {   // (task SP1)
  const o = $.o;   // (task SP1)
  // (task PL4) Mira's pages along the way (PLAY_PAGES): a sheet lies where the way goes on; near it, it lifts and goes ahead
  const wayPages = PLAY_PAGES.map((P, i) => ({ P, i, m: null as T.Group | null, state: 'hidden' as 'hidden' | 'shown' | 'gone', t: 0, from: new T.Vector3(), dir: new T.Vector3() }));
  const pageDone = (a: string) => a === 'read' ? $.pageState === 'read' : a === 'gap' ? $.inwardPlace.active : a === 'pool' ? $.inwardPlace.solved : a === 'seal' ? $.seal.state === 'won' : !!problems.find(x => x.p.id === a)?.solved;
  function tickWayPages(dt: number) {
    if ($.phase !== 'words') return;
    const z = o.zip();
    for (const W of wayPages) {
      if (W.state === 'hidden' && pageDone(W.P.after)) { W.state = 'shown'; W.m = $.pageMesh(); W.m.scale.setScalar(.8); W.m.position.set(W.P.at[0], $.g(), W.P.at[1]); W.m.rotation.y = W.i * 1.9; $.root.add(W.m); W.t = 0; }
      if (!W.m) continue; W.t += dt;
      const sheet = W.m.children[0] as T.Mesh, halo = W.m.children[1] as T.Sprite;
      if (W.state === 'shown') {
        // it stirs in the wind now and then, and its corner lifts
        sheet.rotation.x = -Math.PI / 2 + .12 + Math.max(0, Math.sin(W.t * 1.7 + W.i)) * .25; sheet.position.y = .04 + Math.max(0, Math.sin(W.t * 1.7 + W.i)) * .05;
        (halo.material as T.SpriteMaterial).opacity = .4 + Math.sin(W.t * 2.4) * .15;
        if (Math.hypot(z.x - W.P.at[0], z.z - W.P.at[1]) < 1.4) { W.state = 'gone'; W.t = 0; W.from.copy(W.m.position);
          const nx = wayPages.find(x => x.i > W.i); W.dir.set((nx?.P.at[0] ?? W.P.at[0]) - W.P.at[0], 0, (nx?.P.at[1] ?? W.P.at[1] - 4) - W.P.at[1]).normalize(); sfx.whoosh(); }
      } else if (W.state === 'gone') {
        const k = Math.min(1, W.t / 2.2); W.m.position.copy(W.from).addScaledVector(W.dir, k * 4.5).setY($.g() + Math.sin(k * Math.PI) * 1.6 + k * .6);
        sheet.rotation.x = -Math.PI / 2 + .12 + Math.sin(W.t * 7) * .8; sheet.rotation.z = .4 + W.t * 2.2; (halo.material as T.SpriteMaterial).opacity = .5 * (1 - k);
        (sheet.material as T.MeshBasicMaterial).transparent = true; (sheet.material as T.MeshBasicMaterial).opacity = 1 - Math.max(0, k - .6) / .4;
        if (k >= 1) { W.m.removeFromParent(); W.m = null; }
      }
    }
  }
  /** a heard word's bead: it lasts while it is on the ribbon; each word he says moves the ribbon on */
  // (task PF3: a heard word lasts while its bead is on the ribbon; every word he says moves the ribbon on by one place)
  function spendAll(n: number) {
    for (const [w, k] of [...$.borrowed]) { if ($.met.has(w)) { $.borrowed.delete(w); continue; } const left = k - n; if (left <= 0) { $.borrowed.delete(w); lostWord = { w, from: $.clock + 1.2, gen: $.sayGen }; } else $.borrowed.set(w, left); }
  }
  const BORROW_LIFE = 4;
  /** (task LN1, GI1-D3: it took the place of the line that answers the dark's opening) the word that ran out is told when nothing else is being said, or not at all */
  let lostWord: { w: string; from: number; gen: number } | null = null, solvedAt = -99;
  function tickLostWord() { const L = lostWord; if (!L || $.clock < L.from) return; if (L.gen !== $.sayGen || $.clock > L.from + 9) { lostWord = null; return; }
    if ($.clock < solvedAt + 5 || $.clock < $.hisLine + .6 || o.guide.barking) return; lostWord = null; $.bark($.fill(PLAY_LINES['borrow-gone'], { w: L.w }), 2.4); }
  function meet(w: string, from: T.Vector3) {
    $.metCount.set(w, ($.metCount.get(w) ?? 0) + 1);
    if ($.met.has(w)) return; $.met.add(w); $.borrowed.delete(w); tell('met', { word: w }); /* (task ZP1) */
    const slow = w === PLAY_PAGE.pageWord && $.pageState === 'read';
    flyWord(w, from, '#ffd36b', slow); const nth = $.met.size; $.later(slow ? 2.4 : .9, () => { sfx.chime(); $.bark($.fill(w === PLAY_PAGE.pageWord && nth === 1 ? PLAY_LINES['page-read'] : nth <= 2 ? PLAY_LINES.met : '', { w }), 2.8); });   // (task GI1: "Mine now." once; after that the word flying to him and its chime say it)
    if ($.phase === 'lost') $.phase = 'words';
  }
  function hear(words: string[], line: string, from: T.Vector3) {
    $.engine.read(line); tell('heard', { words }); /* (task ZP1) */
    for (const w of words) if (!$.met.has(w)) { $.borrowed.set(w, BORROW_LIFE); flyWord(w, from, '#d79bff'); } else $.metCount.set(w, ($.metCount.get(w) ?? 0) + 1);
    $.later(3.4, () => $.bark($.fill(PLAY_LINES.heard, { w: words.find(w => !$.met.has(w)) ?? words[0] }), 2.6));
  }
  const flying: { m: T.Mesh; from: T.Vector3; t: number; slow?: boolean; aside: number /* (task SB3) */ }[] = [], tmp3 = new T.Vector3();
  // (round 2, AV1 #4: the word got back from the page) `slow`: it rises off the page large on a dark backing, hangs a moment
  // where it can be read, then goes into him
  function flyWord(w: string, from: T.Vector3, col: string, slow = false) { const gl = inked(glyph(w, { height: slow ? .46 : .3, color: col, intensity: slow ? 1.7 : 2, backing: false })); (gl.material as T.Material).depthTest = false; /* (task SB3, V4-25: a beam cut "kite" in half on its way to him) */ gl.position.copy(from); $.root.add(gl); flying.push({ m: gl, from: from.clone(), t: 0, slow, aside: $.nv.copy(from).project(o.camera).x > 0 ? -1 : 1 }); }   // (task SB3, ZN1-D3: a word of light, not a card of dark glass; `aside`: the side of the picture with more room)

  // the places words are met: signs (a painted board), touchables (the thing itself), voices (a person)
  const sources: { s: PlaySource; done: boolean; obj: T.Object3D | null; at: T.Vector3; word: T.Mesh | null; anim: ((t: number) => void) | null }[] = [];
  // (task PF3: a word to be read is a glyph of light on the thing it belongs to, drifting off it now and then; never a
  // signboard. The thing is built here from light and a few shapes: a ribbon, a bloom, a bird, petals, a seed, a bud.)
  const glowSprite = (c: string, size: number, op = .7) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op })); sp.scale.setScalar(size); return sp; };
  const litMat = (c: string, k = 1.35) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
  function carrier(look: string, y: number): { obj: T.Group; anim: (t: number) => void } {
    const gr = new T.Group(); gr.name = 'word-carrier-' + look; let anim = (_t: number) => {};
    const stem = (h: number, lean = .08) => { const m = new T.Mesh(new T.CylinderGeometry(.018, .028, h, 6), new T.MeshLambertMaterial({ color: '#5c8f63' })); m.position.y = h / 2; m.rotation.z = lean; gr.add(m); return m; };
    if (look === 'bud' || look === 'bloom') { let near = () => {}; const budAt = new T.Vector3();   // (task SB3, PICT-1)
      const h = look === 'bud' ? 1.15 : .95, st = stem(h), top = new T.Group(); top.position.set(-Math.sin(.08) * h, h, 0); gr.add(top);
      if (look === 'bud') { const bud = new T.Mesh(new T.SphereGeometry(.1, 14, 10), litMat('#fff1a8', 1.6)), halo = glowSprite('#ffe9a0', .9, .8); bud.scale.y = 1.35; top.add(bud, halo);
        near = () => { const n = T.MathUtils.clamp((o.camera.position.distanceTo(top.getWorldPosition(budAt)) - 1.4) / 2.2, 0, 1); const s = .38 + .62 * n; bud.scale.set(s, 1.35 * s, s); halo.scale.setScalar(.9 * s); halo.material.opacity = .8 * (.55 + .45 * n); (bud.material as T.MeshBasicMaterial).color.set('#fff1a8').multiplyScalar(1.05 + .55 * n); };   // (task SB3, PICT-1) close to the lens it burnt out the gardener's near picture: it draws in to a small light as the lens comes up, and is as before from 3.6 m
        const leaf = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshLambertMaterial({ color: '#6fae6a' })); leaf.scale.set(1.8, .3, .8); leaf.position.set(.07, -.1, 0); top.add(leaf); }
      else { for (let i = 0; i < 6; i++) { const pe = new T.Mesh(new T.SphereGeometry(.09, 10, 8), litMat(i % 2 ? '#ffd6f0' : '#ffe39a', 1.3)); pe.scale.set(1.6, .35, .8); const a = i / 6 * Math.PI * 2; pe.position.set(Math.cos(a) * .11, 0, Math.sin(a) * .11); pe.rotation.y = -a; top.add(pe); }
        top.add(new T.Mesh(new T.SphereGeometry(.05, 10, 8), litMat('#fff6c8', 1.8)), glowSprite('#fff0c0', 1.4, .85)); }
      anim = t => { near(); /* (task SB3, PICT-1) */ st.rotation.z = .08 + Math.sin(t * 1.3) * .05; top.position.x = -Math.sin(st.rotation.z) * h; top.position.y = Math.cos(st.rotation.z) * h; };
    } else if (look === 'ribbon') {
      // (task WL1, SM1-D1) a long streamer of silk tied to a reed: narrow at its knot, full along its middle, forked at its end, turning as it
      // ripples and shaded by its folds (it was a flat bar of unlit pink, and lay across the court like a stripe on the picture)
      const L = 2.3, N = 40, geo = new T.PlaneGeometry(L, 1, N, 2), pos = geo.attributes.position as T.BufferAttribute, tint = new Float32Array(pos.count * 3), c0 = new T.Color('#d8466a'), c1 = new T.Color('#ffab84'), hem = new T.Color('#fff0d4'), cc = new T.Color();
      const base = (pos.array as Float32Array).slice(), wide = (k: number) => .02 + .095 * Math.pow(Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), 1.4) * (1 - .25 * k);
      for (let i = 0; i < pos.count; i++) { cc.copy(c0).lerp(c1, Math.min(1, .25 + .9 * (base[i * 3] + L / 2) / L)); if (base[i * 3 + 1]) cc.lerp(hem, .7); cc.toArray(tint, i * 3); } geo.setAttribute('color', new T.BufferAttribute(tint, 3));
      const rib = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#9a3444', emissiveIntensity: .35 })); rib.position.set(0, y - .5, 0); rib.castShadow = true; gr.userData.furl = 0;
      const reed = new T.Mesh(new T.CylinderGeometry(.014, .026, y - .2, 6), new T.MeshLambertMaterial({ color: '#8a5a3c' })); reed.position.set(-L / 2, (y - .2) / 2, 0);
      const knot = glowSprite('#ffc9a8', .34, .7); knot.position.set(-L / 2, y - .5, 0); gr.add(rib, reed, knot);
      anim = t => { const F = gr.userData.furl as number, len = .62 * (1 - F * .82); for (let i = 0; i < pos.count; i++) { const x = base[i * 3], k = (x + L / 2) / L, v = base[i * 3 + 1] * 2, turn = (Math.sin(t * 1.1 - x * 2.7) * .75 + .35) * Math.min(1, k * 3), w = v * wide(k), end = k > .999 ? (1 - Math.abs(v)) * .16 : 0;
        pos.setXYZ(i, -L / 2 + (x - end + L / 2) * len, w * Math.cos(turn) - k * k * .62 * (1 - F) - k * F * .75 + Math.sin(t * 2 - x * 2.6) * .1 * k * len, w * Math.sin(turn) + Math.sin(t * 1.5 - x * 2) * .2 * k); } pos.needsUpdate = true; geo.computeVertexNormals(); };
      anim(0);
    } else if (look === 'bird') {
      const r = readFree(o.spec, 'bird', { known: $.allKnown }); if (r.thing) { const b = o.buildThing({ ...r, count: 1 } as FreeRead); b.body.scale.setScalar(.8); gr.add(b.body); anim = t => { b.body.rotation.y = Math.sin(t * .7) * .5; b.body.position.y = 1.1 + Math.abs(Math.sin(t * 2.1)) * .03; stirMade(b.body, MADE_MOVES.bird, { t, speed: 0, mode: 'hover', phase: 0 }); }; }   // (task QM1, AS1-R2: it lay on the paving with its wings open)
    } else if (look === 'petals') {
      const ps: T.Sprite[] = []; for (let i = 0; i < 16; i++) { const sp = glowSprite(i % 3 ? '#ffb7dd' : '#ffe2a0', .18, .95); gr.add(sp); ps.push(sp); }
      anim = t => ps.forEach((sp, i) => { const a = t * (.6 + (i % 4) * .12) + i * 1.7, r = .35 + (i % 5) * .12; sp.position.set(Math.cos(a) * r, y - .1 + Math.sin(t * 1.3 + i) * .35, Math.sin(a) * r); });
    } else if (look === 'seed') {
      stem(y - .05, .02); const seed = new T.Mesh(new T.SphereGeometry(.035, 10, 8), litMat('#d8ffb0', 1.8)); seed.position.y = y - .02; const sg = glowSprite('#d8ffb0', .35, .9); sg.position.set(0, y - .02, 0); gr.add(seed, sg);
    }
    return { obj: gr, anim };
  }
  function setupSources() {
    for (const s of PLAY_SOURCES) {
      const at = new T.Vector3(s.at[0], $.g(), s.at[1]); let obj: T.Object3D | null = null, word: T.Mesh | null = null, anim: ((t: number) => void) | null = null;
      if (s.kind === 'sign') {
        const c = carrier(s.look ?? 'seed', s.y ?? 1.4); obj = c.obj; anim = c.anim; obj.position.copy(at); obj.rotation.y = s.yaw ?? 0; $.root.add(obj);
        word = glyph(s.words[0], { height: s.look === 'seed' ? .22 : .3, color: '#ffe9b0', intensity: 2.6, backing: false }); inked(word); /* (task GI1) */ word.position.set(at.x, $.g() + (s.y ?? 1.4) + .25, at.z); $.root.add(word);
      }
      else if (s.kind === 'touch') {
        if (s.look) { const c = carrier(s.look, 1); obj = c.obj; anim = c.anim; obj.position.copy(at); $.root.add(obj); }
        else { const r = readFree(o.spec, s.words[0], { known: $.allKnown }); if (r.thing) { const b = o.buildThing({ ...r, count: 1 } as FreeRead); obj = new T.Group(); obj.add(b.body); obj.position.copy(at); $.root.add(obj); } }
      }
      else { o.guide.anchor(s.who!, () => (personNear(at) ?? at).clone().setY($.g() + 1.9)); }
      sources.push({ s, done: false, obj, at, word, anim });
    }
  }
  // the words on things breathe, and now and then a copy drifts off the thing and fades (that is how a word is read here)
  const drifts: { m: T.Mesh; t: number; from: T.Vector3 }[] = [];
  function tickWordsOn(dt: number) {
    $.signs.tick(dt);   // (task GI1)
    for (const S of sources) {
      S.anim?.($.clock);
      if (!S.word) continue;
      const base = $.g() + (S.s.y ?? 1.4) + .25; const up = $.signs.wake(S, o.zip(), dt); /* (task GI1) */ S.word.position.y = base + QUIET.word.over - (1 - up) * QUIET.word.sunk + Math.sin($.clock * 1.6 + S.at.x) * .05; S.word.quaternion.copy(o.camera.quaternion);
      setHolo(S.word.material as T.Material, { intensity: QUIET.word.light, opacity: $.signs.byLens(S.word, o.camera.position) * up * (.88 + Math.sin($.clock * 2.2 + S.at.z) * .1) });   // (task GI1: it comes up out of the thing as he nears, and is gone from it once it is his; no second copy drifts off it)
    }
    for (const d of [...drifts]) { d.t += dt; d.m.position.set(d.from.x + Math.sin(d.t * 1.5) * .1, d.from.y + d.t * .35, d.from.z); d.m.quaternion.copy(o.camera.quaternion); d.m.scale.setScalar(1 + d.t * .25);
      setHolo(d.m.material as T.Material, { opacity: Math.max(0, .7 - d.t * .35) }); if (d.t > 2) { d.m.removeFromParent(); d.m.geometry.dispose(); (d.m.material as T.Material).dispose(); drifts.splice(drifts.indexOf(d), 1); } }
  }
  /** a townsperson standing near a spot (their root), or null */
  let folk: T.Object3D[] | null = null;
  function personNear(at: T.Vector3): T.Vector3 | null {
    if (!folk) { folk = []; o.root.parent?.traverse(x => { if ((x as T.SkinnedMesh).isSkinnedMesh) { let r: T.Object3D = x; while (r.parent && r.parent.type !== 'Scene' && r.parent.children.length <= 8) r = r.parent; if (!folk!.includes(r)) folk!.push(r); } }); }
    let best: T.Vector3 | null = null, bd = 4; for (const f of folk) { const p = f.getWorldPosition(new T.Vector3()); const d = Math.hypot(p.x - at.x, p.z - at.z); if (d < bd && Math.abs(p.y - $.g()) < 2) { bd = d; best = p; } } return best;
  }
  function tickSources(dt: number) {
    const z = o.zip();
    // the page at his feet: stepping onto it reads its first word
    if ($.pageState === 'ground' && $.groundPage) {
      const d = Math.hypot(z.x - $.groundPage.position.x, z.z - $.groundPage.position.z), k = .55 + Math.sin($.clock * 3) * .2 + ($.clock - $.lostAt > 6 ? .25 : 0);
      (($.groundPage.children[1] as T.Sprite).material as T.SpriteMaterial).opacity = k;
      if (d < .75 && $.clock - $.lostAt > 2.5) { $.pageState = 'read'; $.engine.read('a kite only flies as long as somebody'); /* (task MI1: what stands on it) */ meet(PLAY_PAGE.pageWord, $.groundPage.position.clone().setY($.g() + .3)); tell('pageRead'); /* (task ZP1) */ }
    }
    if ($.phase !== 'words' && $.phase !== 'lost') return;
    if ($.pageState !== 'read') return;
    for (const S of sources) {
      if (S.done) continue; const d = Math.hypot(z.x - S.at.x, z.z - S.at.z), reach = S.s.reach ?? 1.5;
      if (d > reach) continue; S.done = true;
      const from = S.obj ? S.obj.getWorldPosition(new T.Vector3()).setY($.g() + (S.s.y ?? 1.2)) : S.at.clone().setY($.g() + 1.8);
      if (S.s.kind === 'voice') { o.guide.bark(S.s.who!, S.s.line!, 5.5); $.later(.6, () => hear(S.s.words, S.s.line!, from)); }
      else { $.engine.read(S.s.words.join(' ')); for (const w of S.s.words) meet(w, from); if (S.s.kind === 'touch' && S.obj) { /* (task GI1) the word leaves it: no sparks */ S.obj.scale.multiplyScalar(.92); } }
    }
    void dt;
  }

  // ── the open problems (built at the loss) ──
  const problems: { p: PlayProblem; solved: boolean; solid: unknown; vis: T.Object3D | null; stopSaid: number; k: number; how: string }[] = [];
  let darkMat: T.ShaderMaterial | null = null, door: T.Group | null = null;
  function setupProblems() {
    if (problems.length) return;
    for (const p of PLAY_PROBLEMS) {
      const [x0, x1, z0, z1] = p.block; const solid = x1 > x0 && o.solid ? o.solid.add(x0, x1, z0, z1) : null;
      let vis: T.Object3D | null = null;
      if (p.id === 'dark') vis = darkVeil(p);
      else if (p.id === 'door') vis = (door = doorMesh(p));
      problems.push({ p, solved: false, solid, vis, stopSaid: -99, k: 0, how: '' });
    }
  }
  function darkVeil(p: PlayProblem) {
    const [x0, x1, z0, z1] = p.block, w = x1 - x0, d = z1 - z0, h = 3.6;
    // (task TS1, AV4 B05: "a large flat aubergine wall behind the bells") the dark was a painted box: its front face was a flat panel in
    // the arch. It is looked into now: smoke with a ragged front, thin at the top, darker the further in the eye goes (ten steps)
    darkMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, uniforms: { uT: { value: 0 }, uClear: { value: 0 }, uH: { value: new T.Vector3(w / 2, h / 2, d / 2) } },
      vertexShader: 'varying vec3 vP; varying vec3 vE; void main(){ vP = position; vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uT, uClear; uniform vec3 uH; varying vec3 vP; varying vec3 vE;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
        float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); vec2 e = vec2(0.,1.);
          return mix(mix(mix(h(i),h(i+e.yxx),f.x),mix(h(i+e.xyx),h(i+e.yyx),f.x),f.y),mix(mix(h(i+e.xxy),h(i+e.yxy),f.x),mix(h(i+e.xyy),h(i+e.yyy),f.x),f.y),f.z); }
        void main(){ bool within = all(lessThan(abs(vE), uH)); vec3 v = normalize(vP - vE), s0 = within ? vE : vP, t2 = (sign(v) * uH - s0) / v; float far = max(0., min(t2.x, min(t2.y, t2.z))), st = far / 10., seen = 1., lit = 0.;
          for (int i = 0; i < 10; i++) { vec3 p = s0 + v * st * (float(i) + .5), q = p * vec3(1.1, .9, 1.1) + vec3(uT * .12, -uT * .16, uT * .1); float s = n(q) * .65 + n(q * 2.3 + 5.) * .35;
            float dens = smoothstep(.2, 2.6, uH.z - p.z + (s - .5) * 2.2) * smoothstep(0., 1.5, uH.y - p.y + (s - .5) * 1.1) * smoothstep(.0, .35, uH.x - abs(p.x)) * smoothstep(.18, .8, s) * 5.;
            float k = 1. - exp(-dens * st); lit += seen * k * s * exp(-(uH.z - p.z) * 1.1); seen *= 1. - k; }
          float a = (1. - seen) * (1. - uClear);
          gl_FragColor = vec4(mix(vec3(.010,.007,.022), vec3(.115,.075,.17), clamp(lit * 1.3, 0., 1.)), a); }` });
    darkMat.userData.smoke = 1; const m = new T.Mesh(new T.BoxGeometry(w, h, d), darkMat); m.position.set((x0 + x1) / 2, $.g() + h / 2, (z0 + z1) / 2); m.renderOrder = 7; $.root.add(m); return m;
  }
  function doorMesh(p: PlayProblem) {
    const gr = new T.Group(); gr.name = 'warden-door'; const wood = new T.MeshLambertMaterial({ color: '#7d6a8a' }), pale = new T.MeshLambertMaterial({ color: '#e6ecf4', emissive: '#384050' });
    const [x0, x1] = [p.block[0] + .2, p.block[1] - .2], zc = p.block[3] - .15, w = x1 - x0;
    for (const x of [x0, x1]) { const post = new T.Mesh(new T.BoxGeometry(.16, 2.5, .16), pale); post.position.set(x, 1.25, zc); gr.add(post); }
    const lintel = new T.Mesh(new T.BoxGeometry(w + .3, .18, .2), pale); lintel.position.set((x0 + x1) / 2, 2.55, zc); gr.add(lintel);
    const leaf = new T.Group(); leaf.position.set(x0 + .08, 0, zc); gr.add(leaf);
    const panel = new T.Mesh(new T.BoxGeometry(w - .16, 2.2, .1), wood); panel.position.set((w - .16) / 2, 1.15, 0); leaf.add(panel);
    for (let i = 0; i < 3; i++) { const band = new T.Mesh(new T.BoxGeometry(w - .2, .07, .12), pale); band.position.set((w - .16) / 2, .4 + i * .75, .01); leaf.add(band); }
    const latch = new T.Mesh(new T.BoxGeometry(.5, .08, .08), pale); latch.position.set(w - .5, 1.3, -.1); leaf.add(latch);
    gr.userData.leaf = leaf; gr.position.y = $.g(); $.root.add(gr); return gr;
  }
  /** (task PL1) what he has just made, said or changed is asked: a right answer opens the place, a wrong one is seen to try */
  function checkProblems(t: Thing) {
    if ($.shutIn()) return;   // (task TS1, AV4 B09: the dark was solved through the closed shell) nothing beyond the shell hears him yet
    for (const P of problems) {
      if (P.solved || t.gone || !$.reached(P) /* (task PL1) */) continue;
      const near = t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius) || o.zip().distanceTo(new T.Vector3(P.p.at[0], o.zip().y, P.p.at[2])) < P.p.reach;
      if (!near) continue;
      const ans = P.p.answers.find(a => meets($.asks(t), a.when, t.facts));
      if (ans && $.ridesOn && P.p.id === 'gap' && ans.how === 'span' && $.ridePlace.weak(t as any) && $.way.fresh(P.p.id, ans.how, t) /* (task PB1) */) { $.ridePlace.layBridge(t as any, () => {}); return; }   // (task RD1) it lies down all the same, and gives way under him
      if (ans) { if ($.way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); return; }   // (task PB1) what has opened a place already is answered by half
      const no = P.p.refuse?.find(a => meets($.asks(t), a.when, t.facts)); if ($.way.wrong(P.p.id, t, no?.line ?? null)) return; /* (task PB1) the place answers it */ if (no) { $.later(1.2, () => $.bark(no.line, 3)); if (P.p.id === 'door' && door) { sfx.thud(); doorShake = .6; } }
      // a failure shows its reason: the answer it came nearest to, and the first thing it lacked, flare on it
      const why = no ? Object.keys(no.when)[0] : missing(t, P.p.answers);
      tell('tried', { place: P.p.id, thing: t, why }); /* (task ZP1) */ if (why) { if (!no) { for (const m of t.members) $.signs.tries(m.body, P.p.at[0], P.p.at[2]); if (P.p.id === 'door') $.later(.35, () => { sfx.knock(.7); doorShake = Math.max(doorShake, .3); }); }   // (task GI1) it is seen to try
        if (P.p.id === 'gap' && (t.props.spans ?? 0) >= .3) $.sag(t); $.later(.5, () => flare(topOf(t), PLAY_MISS_MARK[why] ?? 'none')); }
    }
  }
  let doorShake = 0, doorOpen = 0, solvedCount = 0;
  // ── (task TS1) a made bell's strike. Out in the open it strikes as it did. While he is shut in the bells take turns, PIECE_TRAP.strike
  // seconds apart and never over a voice (AV4 B08: "like an alarm"), and each ring goes out to the shell. ──
  let struckAt = -99; const struck = new Set<Thing>();
  const mayStrike = (first: boolean) => !(o.guide.barking || o.guide.speakingAt().length) && $.clock - struckAt > (first ? 1.5 : PIECE_TRAP.strike);
  function strikeShut(at: T.Vector3, f: number, first: boolean) { if (!mayStrike(first)) return false; struckAt = $.clock; sfx.bellAt(f, .45); $.trap.hear(at); return true; }
  /** (task LN1, TS3-D6) a bell left standing in the shell does not strike at the places outside by itself: he has to act on it, or make another there.
   *  (task PL1, CR3a-06, the supervisor's decision) a light is another matter: it shines whether he does anything or not, so one still standing by
   *  the dark is a right answer when he comes up to the dark (`shining`, asked in tickProblems) */
  const leftIn = new WeakSet<Thing>();
  function shining(P: typeof problems[number]): boolean {   // (task PL1)
    for (const t of $.things) { if (t.gone || t.members.some(m => m.body.frozen) /* (task QM1, PL1-R2) what the Warden stopped shines no more */ || !t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius)) continue;   // (task PL1)
      const ans = P.p.answers.find(a => (a.when.lights !== undefined || a.when.burns !== undefined) && meets($.asks(t), a.when, t.facts)); if (ans && $.way.fresh(P.p.id, ans.how, t)) /* (task PB1) */ { solve(P, ans.how, t, ans.line); return true; } }   // (task PL1)
    return false;   // (task PL1)
  }
  function strikeOpen(t: Thing) {
    if ($.phase !== 'words' || heldShut || leftIn.has(t)) return;
    for (const P of problems) { if (P.solved || !$.reached(P) /* (task PL1) */ || !t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius)) continue;
      const ans = P.p.answers.find(a => a.when.rings !== undefined && meets($.asks(t), a.when, t.facts)); if (ans) { if ($.way.fresh(P.p.id, ans.how, t)) solve(P, ans.how, t, ans.line); else $.way.ringsAgain(P.p.id); } /* (task PB1) */ return; }
  }
  function missing(t: Thing, answers: { when: Record<string, number> }[]) {
    let best: string | null = null, bestHit = -1;
    for (const a of answers) { const ks = Object.keys(a.when), have = (k: string) => ($.asks(t)[k] ?? t.facts[k] ?? 0) >= a.when[k];
      const hit = ks.filter(have).length / ks.length, lack = ks.find(k => !have(k)); if (lack && hit > bestHit) { bestHit = hit; best = lack; } }
    return best;
  }
  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {
    { const own = $.joinPlace.at(t as any, P.p.id, P.p.answers); if (own) ({ how, line } = own); }   // (task JN1)
    $.way.solved(P.p.id, how, t);   // (task PB1)
    tell('solved', { place: P.p.id, how, thing: t }); /* (task ZP1) */ P.solved = true; P.how = how; solvedCount++; solvedAt = $.clock; /* (task LN1) */ $.signs.worked(); holdTongues(6, new T.Vector3(P.p.at[0], $.g() + 1.8, P.p.at[2])); /* (task GI1) */ if (!($.ridesOn && P.p.id === 'gap' && how === 'span')) /* (task RD1: said halfway over) */ $.later(.8, () => $.bark(line, 3));
    if (how === 'latch' || how === 'slip') $.later(1.15, () => sfx.latch());
    else if (P.p.id === 'dark') $.later(.31, () => sfx.lift());
    else $.later(.42, () => sfx.cadence());
    if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; }
    if (P.p.id === 'door' && (how === 'latch' || how === 'slip')) {
      // it goes over (or under) and the latch lifts from the far side
      const m = t.members[0]; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(P.p.at[0], $.g() + (how === 'latch' ? 2.9 : .1), P.p.at[2] - 1.2);
      $.moves.push({ t, m, k: 0, step: k => { m.holder.position.lerpVectors(from, to, Math.min(1, k / 1.2)); if (k < 1.2) return false; m.body.mode = (t.props.flies ?? 0) >= .5 ? 'hover' : 'ground'; m.body.home.copy(to); return true; } });   // (task PL1)
    }
    if (P.p.id === 'gap') $.crossGap(t, how, line);
  }
  function tickProblems(dt: number) {
    if (darkMat) { darkMat.uniforms.uT.value = $.clock;
      { const H = darkMat.uniforms.uH.value as T.Vector3, m = problems.find(x => x.p.id === 'dark')?.vis, e = o.camera.position, within = !!m && Math.abs(e.x - m.position.x) < H.x && Math.abs(e.y - m.position.y) < H.y && Math.abs(e.z - m.position.z) < H.z;
        darkMat.side = within ? T.BackSide : T.FrontSide; darkMat.depthTest = !within; }   /* (task TS1) the lens in the dark: it was gone, the front faces being behind it */
      const P = problems.find(x => x.p.id === 'dark'); if (P?.solved) darkMat.uniforms.uClear.value = Math.min(1, darkMat.uniforms.uClear.value + dt * .5); }
    if (door) { const P = problems.find(x => x.p.id === 'door'); if (P?.solved && !((P.how === 'latch' || P.how === 'slip') && $.clock - solvedAt < 1.15) /* (task JN1: it is seen to go under, or over, a shut door: then the latch, then the leaf) */) doorOpen = Math.min(1, doorOpen + dt * .7); doorShake = Math.max(0, doorShake - dt);
      const leaf = door.userData.leaf as T.Group; leaf.rotation.y = doorOpen * 1.7 + Math.sin($.clock * 50) * doorShake * .03; }
    if ($.phase !== 'words' || $.shutIn()) return;   // (TS1: the way's own lines wait until he can reach it)
    const z = o.zip();
    for (const P of problems) {
      if (P.solved) continue;
      const d = Math.hypot(z.x - P.p.at[0], z.z - P.p.at[2]), here = d < (P.p.id === 'gap' ? 2.5 /* (task QM1, BP1-D4: 1.6, and the old stone stops him 2.25 m off) */ : 2.2) && $.reached(P);   // (task PL1)
      if (here && !heldShut && shining(P)) continue;   // (task PL1, CR3a-06)
      if ($.signs.comes(P.p.id, here, d)) { if (P.stopSaid < 0) { $.bark(PLAY_LINES[P.p.stop], 2.6); if (P.p.id === 'dark') $.way.called(); /* (task PB1) */ } P.stopSaid = $.clock; if (P.p.id === 'door') { sfx.knock(.6); doorShake = .3; } }   // (task GI1: his line about it once; the door answers his hand each time he comes back to it)
    }
  }

  // ── a failure shows its reason: the property that failed flares on the thing (20 Dec steer) ──
  // (task PF3: a mark of light on the thing itself, no words: kit/marks.ts)
  const flares: { m: T.Sprite; t: number; at: () => T.Vector3 }[] = [];
  function flare(at: () => T.Vector3, mark: string) {
    if (!$.signs.fails()) { sfx.hmm(); return; }   // (task GI1) the thing's own failure says it; the mark only once he has failed a few times running
    const m = markSprite(mark, '#fff6ea' /* (task QM1, SB3-R14: pink was lost before the orange awning) */, .62); $.root.add(m); flares.push({ m, t: 0, at }); sfx.hmm();
  }
  /** (task LN1, GI1-D2: the mark lay on the bell sign's writing) a mark that would lie on a sign's writing stands beside it */
  function besideSigns(p: T.Vector3) {
    const c = o.camera as T.PerspectiveCamera; c.updateMatrixWorld(); $.nv.copy(p).project(c); if ($.nv.z > 1) return; const x = $.nv.x * .5 + .5, y = .5 - $.nv.y * .5, h = .6 / (c.position.distanceTo(p) * Math.tan(c.fov * Math.PI / 360) * 2), w = h / c.aspect;
    for (const f of $.signFaces()) { const b = boxIn(c, f.at.x, f.at.y, f.at.z, f.s); if (!b || x < b[0] - w || x > b[2] + w || y < b[1] - h || y > b[3] + h) continue;
      const to = x - b[0] < b[2] - x && b[0] - w > .05 ? b[0] - w : b[2] + w; $.nv.x = to * 2 - 1; p.copy($.nv.unproject(c)); return; }
  }
  function tickFlares(dt: number) {
    for (const f of [...flares]) { f.t += dt; const p = f.at(); f.m.position.set(p.x, p.y + .8 + f.t * .06, p.z); besideSigns(f.m.position); f.m.scale.setScalar(Math.max(.95 /* (task GI1: rarer, and clear of the thing, large enough to read; was .62) */, .24 * f.m.position.distanceTo(o.camera.position) * Math.tan((o.camera as T.PerspectiveCamera).fov * Math.PI / 360) /* (task SB3, LN1-D5: never under an eighth of the picture's height) */) * (1 + Math.sin(f.t * 12) * .25 * Math.exp(-f.t * 1.5)));
      (f.m.material as T.SpriteMaterial).opacity = Math.max(0, Math.min(1, (3.6 - f.t) / .8)) * (.88 + .12 /* (task SB3) */ * Math.sin(f.t * 7)); if (f.t > 3.6) { f.m.removeFromParent(); (f.m.material as T.Material).dispose(); flares.splice(flares.indexOf(f), 1); } }
  }
  const topOf = (t: Thing) => () => { const m = t.members[0]; return m.holder.position.clone().setY(Math.min($.g() + 2.1, m.holder.position.y + Math.max(.6, m.body.height))); };
  let heldShut = false;
  return {   // (task SP1)
    wayPages, tickWayPages, spendAll, BORROW_LIFE, tickLostWord, meet, hear, flying, tmp3, flyWord, sources, setupSources, drifts, tickWordsOn,
    tickSources, problems, setupProblems, checkProblems, get door() { return door; } /* (task JN1) */, get doorOpen() { return doorOpen; }, set doorOpen(v) { doorOpen = v; },
    get solvedCount() { return solvedCount; }, set solvedCount(v) { solvedCount = v; }, struck, strikeShut, leftIn, strikeOpen, solve, tickProblems,
    get darkMat() { return darkMat; }, personNear, shakeDoor: k => { doorShake = Math.max(doorShake, k); },   // (task PB1)
    flare, tickFlares, topOf, get heldShut() { return heldShut; }, set heldShut(v) { heldShut = v; },
  };
}
