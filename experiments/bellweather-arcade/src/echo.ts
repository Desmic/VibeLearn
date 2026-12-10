import { pickFacing, stickyTarget } from './kit/target';
import * as T from 'three';
import type { Guide } from './guide';
import { sfx } from './sfx';
import { HOLO, beam, faceCamera, glyph, holoMaterial, setHolo, sparks } from './kit/holo';
import type { WordSource } from './worlds/first-words-echo';

// The Echo power: Zip pulls words out of the world. A glowing word hangs over
// whoever said it (or whatever bears it). Walk close and press Absorb, or tap a
// word you can see from up to REACH_TAP metres away: a beam reaches out, the
// word streams into Zip's chest coil and joins the little orbit of words
// circling him. Whether a word may be absorbed is the station's rules' call.

const REACH_TAP = 14, CALL_OUT = 9, /** a word in reach stands this share of the view's width off Zip */ ASIDE = .1;

interface Opts {
  guide: Guide; camera: T.Camera; zip: () => T.Vector3;
  sources: WordSource[];
  /** named scene objects a source can follow (e.g. 'skiff') */
  follow?: Record<string, () => T.Vector3 | null>;
  /** ask the rules; true if the word was absorbed */
  absorb: (word: string) => boolean;
  /** how far away a word can be tapped to absorb it (default 14 m); a small test area keeps it to the platform you're on */
  reachTap?: number;
  /** false while taps should not absorb (e.g. while a made thing is being shown) */
  canTap?: () => boolean;
  onAbsorbed?: (word: string, source: WordSource) => void;
  /** while set, words on the wind come to rest here instead of fanning round Zip (his engine is open in front of him) */
  restAt?: () => T.Vector3 | null;
  /** a word on the wind reached the end of its way (someone else caught it) */
  onCaught?: (word: string, source: WordSource) => void;
  /** the words the goal asks for: while this names any, the one button offers only these (runs 40 and 41: "Absorb
   *  “kite”" while the goal said "shield"; run 39 took kite and bell and "didn't really know what counted"). Another
   *  word can still be tapped on the screen. */
  prefer?: () => string[];
  /** how fast a word rides the wind (1: as set; run 42 chased a missed "the" for eleven looks) */
  windPace?: (word: string) => number;
  /** Zip's facing (yaw, the game's convention: he faces along -sin, -cos): given, the one button offers the word in front
   *  of him and the camera, nearest the screen's middle (kit/target.ts pickFacing, task K5); else the camera's aim, held */
  facing?: () => number;
}

export function buildEcho(scene: T.Scene, o: Opts) {
  const g = o.guide, root = new T.Group(); root.name = 'echo'; root.visible = false; scene.add(root);
  const fx = sparks(root, 40);
  const motes = o.sources.map((s, i) => {
    const grp = new T.Group(); root.add(grp);
    const word = glyph(s.word, { height: .4, color: HOLO.found, intensity: 1.9, backing: false }); grp.add(word);   // (no dark box or frame round a floating word, its glow is the edge: review A, 10 Dec)
    const halo = new T.Mesh(new T.TorusGeometry(.55, .016, 6, 40), holoMaterial({ color: HOLO.found, opacity: .7, scan: 0 })); halo.rotation.x = Math.PI / 2; halo.position.y = -.34; grp.add(halo);
    // a pillar of light into the sky, so words can be spotted from across town
    const pillar = beam({ color: HOLO.found, radius: .035, flow: true }); setHolo(pillar.mesh.material as T.Material, { opacity: .35 }); root.add(pillar.mesh);
    const shaft = beam({ color: HOLO.found, radius: .012, flow: true }); root.add(shaft.mesh);
    const hit = new T.Mesh(new T.SphereGeometry(.85, 8, 6), new T.MeshBasicMaterial({ visible: false })); grp.add(hit);
    // words are hidden by walls like anything else; their light pillar rises above roofs to show where they are
    for (const x of [word, halo]) x.renderOrder = 20;
    // a word with a later reach step is not in the world yet (the ladder: the fix is never in reach before the try)
    const held = (s.step ?? 0) > 0; if (held) { grp.visible = false; pillar.mesh.visible = false; shaft.mesh.visible = false; }
    return { s, grp, word, halo, shaft, pillar, hit, taken: false, held, startAt: -1, called: false, phase: i * 1.7, base: new T.Vector3(), drift: 0, landed: false, liftAt: -1, lineOn: false, windT: -(s.wind?.delay ?? 0), order: o.sources.filter((x, j) => j < i && x.drift).length, follow: new T.Vector3(), aside: new T.Vector3(), lean: 0 };
  });
  const live = () => motes.filter(m => !m.taken && !m.held && (!m.s.wind || m.windT >= 0));
  // the orbit: words Zip carries, circling his chest
  const orbit: { word: string; m: T.Mesh; a: number }[] = [];
  const reach = beam({ color: HOLO.found, radius: .03, flow: true }); reach.mesh.visible = false; root.add(reach.mesh);
  let flying: { m: T.Mesh; from: T.Vector3; t: number; word: string; src: WordSource } | null = null;
  let enabled = false, orbitShown = true, t = 0, offered: unknown = null;
  const chest = new T.Vector3(), tmp = new T.Vector3(), look = new T.Vector3();

  const where = (m: typeof motes[number]) => {
    if (m.s.wind) {   // up out of the flowers, then along the wind: a long low arc to whoever waits at its end
      const w = m.s.wind, u = T.MathUtils.clamp(m.windT / w.secs, 0, 1), up = T.MathUtils.smoothstep(m.windT, 0, 1.6);
      const k = T.MathUtils.smoothstep(u, 0, 1) * .85 + u * .15;
      return m.base.set(m.s.at[0] + (w.to[0] - m.s.at[0]) * k + Math.sin(m.windT * .7 + m.phase) * .35, m.s.y + 1.9 * up + Math.sin(Math.PI * u) * 1.2 - .6 * u * u, m.s.at[1] + (w.to[1] - m.s.at[1]) * k).add(m.aside);
    }
    const f = m.s.on ? o.follow?.[m.s.on]?.() : null;
    if (f) return m.base.set(f.x, f.y + (m.s.y - 3.6), f.z);
    m.base.set(m.s.at[0], m.s.y, m.s.at[1]);
    // words on the wind: from its speaker, up and over, to fan out round Zip (m.follow, set each tick)
    if (!m.s.drift || m.drift <= 0) return m.base;
    const k = T.MathUtils.smootherstep(m.drift, 0, 1);
    return m.base.lerp(m.follow, k).setY(m.base.y + Math.sin(Math.PI * k) * 2.2 * (1 - k));
  };
  let gatherAt = -1;
  // one word lifts off at a time and its speaker's line shows for LINE_SECS, so a phone shows one line at once
  // (blind run 34: "three bubbles stacked on each other")
  const GATHER_NEAR = 14, GATHER_SECS = 2.4, GATHER_GAP = 1.1, LINE_SECS = 1.0, RING_R = 1.9, FAN = .95;
  // the word the one button offers holds still while the player reaches for it (kit/target.ts)
  const aim = stickyTarget<typeof motes[number]>({ hold: .6 });
  const want = new T.Vector3(), fwd = new T.Vector3(), side = new T.Vector3();
  const take = (m: typeof motes[number]) => {
    if (m.taken || flying || !o.absorb(m.s.word)) return false;
    m.taken = true; m.lineOn = false; m.grp.visible = false; m.shaft.mesh.visible = false; m.pillar.mesh.visible = false;
    g.label('echo-from-' + m.s.id, null);   // (taken in mid-drift: its speaker's line goes with it)
    const w = glyph(m.s.word, { height: .3, color: HOLO.found, backing: false }); w.position.copy(where(m)); root.add(w);
    flying = { m: w, from: w.position.clone(), t: 0, word: m.s.word, src: m.s };
    reach.mesh.visible = true; sfx.whoosh(); fx.burst(w.position, 14, 1.8, HOLO.found);
    g.label('echo-line', null);
    return true;
  };
  const tapAt = (ray: T.Raycaster) => {
    if (!enabled || flying || o.canTap?.() === false) return false;
    const hits = ray.intersectObjects(live().map(m => m.hit), false);
    // a finger is wide: a tap near a word (within ~4° of it, e.g. on its "Tap" label) takes it too
    // (run 14 tapped the label under a far word three times and nothing happened)
    let m = motes.find(x => x.hit === hits[0]?.object);
    if (!m) { let best = .07; for (const x of live()) { const p = where(x), d = ray.ray.origin.distanceTo(p); if (d < 1) continue; const a = ray.ray.distanceToPoint(p) / d; if (a < best) { best = a; m = x; } } }
    if (!m) return false;
    const z = o.zip(), p = where(m);
    if (Math.hypot(p.x - z.x, p.z - z.z) > (o.reachTap ?? REACH_TAP)) { g.toast(`Too far to hear “${m.s.word}”. Walk closer!`, 1400); return true; }
    return take(m);
  };
  const untap = g.onTap(tapAt);

  return {
    get enabled() { return enabled; },
    /** words on the wind, for tests: where each gathering word is in its drift */
    get gathering() { return motes.filter(m => m.s.drift && !m.taken && !m.held).map(m => ({ word: m.s.word, drift: +m.drift.toFixed(2), landed: m.landed, at: where(m).toArray().map(v => +v.toFixed(2)) })); },
    /** words on the wind, for tests: where each is, and how far it leans aside of Zip (task P1-V) */
    get windWords() { return live().filter(m => m.s.wind).map(m => ({ word: m.s.word, windT: +m.windT.toFixed(2), at: where(m).toArray().map(v => +v.toFixed(2)), lean: +m.lean.toFixed(2) })); },
    /** words Zip carries, in the order he found them */
    get carried() { return orbit.map(x => x.word); },
    get flying() { return !!flying; },
    enable(v = true) { enabled = v; root.visible = v; if (!v) g.label('echo-line', null); },
    /** show or hide the little orbit (hidden while the engine is open) */
    showOrbit(v: boolean) { orbitShown = v; },
    /** give Zip a word without a source (restoring a save, or a generated word) */
    carry(word: string) { if (orbit.some(x => x.word === word)) return; const m = glyph(word, { height: .14, color: MADE.has(word) ? HOLO.made : HOLO.found, backing: false }); root.add(m); orbit.push({ word, m, a: orbit.length * 1.3 }); },
    /** the wind drops: every word still on it fades where it is (none rise again) */
    calm() { for (const m of motes) if (m.s.wind && !m.taken) { if (m.grp.visible) fx.burst(where(m).clone(), 8, .9, HOLO.found); m.taken = true; m.grp.visible = m.shaft.mesh.visible = m.pillar.mesh.visible = false; } },
    markTaken(word: string) { for (const m of motes) if (m.s.word === word) { m.taken = true; m.grp.visible = m.shaft.mesh.visible = m.pillar.mesh.visible = false; } },
    /** a word comes into reach (its reach step has come): it lifts off whoever said it now and comes on the wind */
    release(word: string) {
      for (const m of motes) if (m.s.word === word && m.held) {
        m.held = false; m.grp.visible = true; m.pillar.mesh.visible = m.shaft.mesh.visible = true;
        if (m.s.drift) { if (gatherAt < 0) gatherAt = t; m.startAt = t + .2; }
      }
    },
    /** a tap that may be on a word (the engine passes its taps here first while it is open) */
    tap: tapAt,
    /** the word on offer right now, on screen (tests tap it like a player) */
    offerAt(): [number, number] | null {
      const m = live().find(x => x.landed || (x.s.drift ? x.drift >= 1 : !x.s.drift && Math.hypot(where(x).x - o.zip().x, where(x).z - o.zip().z) < x.s.reach));
      if (!m) return null; const p = where(m).clone().project(o.camera);
      return [Math.round((p.x + 1) / 2 * innerWidth), Math.round((1 - p.y) / 2 * innerHeight)];
    },
    /** the nearest unabsorbed source (for the goal beacon) */
    nearest(z: T.Vector3, only?: string[], awayOnly = false) {
      let best: T.Vector3 | null = null, bd = 1e9;
      for (const m of live()) { if ((only && !only.includes(m.s.word)) || (awayOnly && m.landed)) continue; const p = where(m), d = Math.hypot(p.x - z.x, p.z - z.z); if (d < bd) { bd = d; best = p.clone().setY(p.y - .6); } }
      return best;
    },
    /** the one-button action for a source in reach, if any */
    action(z: T.Vector3): { label: string; use: () => void; at: T.Vector3; action: string } | null {
      if (!enabled || flying) { offered = null; return null; }
      // Of the words in reach, the one the player is looking at wins, then the nearest
      // (kit/target.ts; nearest alone made a decoy one step closer the only word E could take).
      o.camera.getWorldDirection(look);
      const cands = live().map(m => { const p = where(m); return { item: m, x: p.x, z: p.z, r: m.s.reach }; }), want = o.prefer?.() ?? [];
      const pool = want.length ? cands.filter(c => want.includes(c.item.s.word)) : cands, fy = o.facing?.();
      const near = (fy !== undefined ? pickFacing(pool, z, { face: { x: -Math.sin(fy), z: -Math.cos(fy) }, look, eye: o.camera.position, prev: offered as typeof motes[number] | null })?.item : aim.pick(pool, z, look, t)?.item) ?? null;
      offered = near;
      if (!near) { g.label('echo-line', null); return null; }
      // a word at his side shows only itself and its button (run 33's phone screens stacked a Tap ring, the button, a
      // thought and the speaker's line over one word, and hid the word); its line was shown as it lifted off its speaker
      const p = where(near); if ((near.s.drift && near.drift > 0) || motes.some(x => x.lineOn)) g.label('echo-line', null);   // (one speaker line at a time) else g.label('echo-line', near.s.line, tmp.copy(p).setY(p.y + .45));
      const m = near; return { label: `Catch “${m.s.word}”`,   /* one verb: the goal line says "Catch" too (review B 4) */ use: () => { take(m); }, at: m.grp.position, action: 'absorb.' + m.s.word };
    },
    tick(dt: number) {
      t += dt; fx.tick(dt);
      const z = o.zip(); chest.copy(z).setY(z.y + 1.0);
      // when Zip first comes near a speaker whose word drifts, the stop's words lift off one after another and come to him
      if (gatherAt < 0 && live().some(m => m.s.drift && Math.hypot(m.s.at[0] - z.x, m.s.at[1] - z.z) < GATHER_NEAR)) { gatherAt = t; sfx.whoosh(); }
      // each word on the wind lifts off in turn (one at a time: one speaker's line on screen at once)
      if (gatherAt >= 0) for (const m of live()) if (m.s.drift && m.startAt < 0) m.startAt = gatherAt + m.order * GATHER_GAP;
      const rest = o.restAt?.() ?? null;
      o.camera.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1); fwd.normalize(); side.set(-fwd.z, 0, fwd.x);
      const drifting = motes.filter(m => m.s.drift).length;
      let resting = 0;
      for (const m of motes) {
        if (m.taken || m.held) continue;
        if (m.s.wind && enabled) {
          // the word on offer hovers where it is while it is in reach (run 37: "vanished before I could press it")
          const w = m.s.wind, held = m === offered && m.windT > 1.6 && Math.hypot(where(m).x - z.x, where(m).z - z.z) < m.s.reach + .3;
          if (!held) m.windT += dt * (m.windT > 1.6 ? o.windPace?.(m.s.word) ?? 1 : 1);
          m.grp.visible = m.windT >= 0; m.pillar.mesh.visible = m.shaft.mesh.visible = false;
          if (m.windT < 0) continue;
          if (m.windT - dt < 0) { fx.burst(tmp.set(m.s.at[0], m.s.y + .3, m.s.at[1]), 10, 1.1, HOLO.found); sfx.bell((motes.indexOf(m) % 5) + 2, .25); }
          if (m.windT >= w.secs) { fx.burst(where(m).clone(), 12, 1.2, HOLO.made); o.onCaught?.(m.s.word, m.s); m.windT = -(w.again ?? 8); m.grp.visible = false; m.aside.set(0, 0, 0); continue; }
          // near him it swings out to his side of the view, clear of his head (task P1-V; the flow test's first word sat over
          // him at 844x390): seen from the lens, at least ASIDE of the view's width from the line through Zip, pushed along
          // the camera's side axis (a word deeper in the scene than Zip lines up with his head from a lens off to one side)
          { m.aside.set(0, 0, 0); const p = where(m), cp = o.camera.position, d = Math.hypot(p.x - z.x, p.z - z.z);
            const dW = (p.x - cp.x) * fwd.x + (p.z - cp.z) * fwd.z, dZ = Math.max(.5, (z.x - cp.x) * fwd.x + (z.z - cp.z) * fwd.z);
            const rel = (p.x - cp.x) * side.x + (p.z - cp.z) * side.z - ((z.x - cp.x) * side.x + (z.z - cp.z) * side.z) * dW / dZ;
            const cam = o.camera as T.PerspectiveCamera, want = ASIDE * 2 * Math.tan(T.MathUtils.degToRad((cam.fov ?? 50) / 2)) * (cam.aspect ?? 1) * Math.max(.5, dW);
            // (it is aside before it comes into reach: from 4 m out, fully by 0.5 m outside its reach)
            const k = T.MathUtils.smoothstep(m.s.reach + 4 - d, 0, 3.5), push = dW > .5 && Math.abs(rel) < want ? ((rel < 0 ? -1 : 1) * want - rel) * k : 0;
            m.lean = m.lean + (push - m.lean) * Math.min(1, dt * 5); m.aside.set(side.x * m.lean, 0, side.z * m.lean); }
        }
        if (m.s.drift && gatherAt >= 0) {
          // its place: a fan round him on the far side from the camera, like fireflies waiting to be caught: close, so
          // walls rarely hide them, and never between him and the lens (a full circle put a word and its labels over
          // him each time it came round; a row further ahead hid behind a gateway's beam)
          const a = (m.order - (drifting - 1) / 2) * FAN + Math.sin(t * .5 + m.phase) * .08;
          if (rest) want.copy(rest).setY(rest.y + resting++ * .6 + Math.sin(t * 1.3 + m.phase) * .06);   // beside his open engine, in sight
          else want.set(z.x + (fwd.x * Math.cos(a) + side.x * Math.sin(a)) * RING_R, z.y + 1.95 + Math.sin(t * 1.3 + m.phase) * .12, z.z + (fwd.z * Math.cos(a) + side.z * Math.sin(a)) * RING_R);
          if (m.drift === 0) m.follow.copy(want); else m.follow.lerp(want, Math.min(1, dt * 2.2));
          if (!m.landed) {
            const was = m.drift; m.drift = T.MathUtils.clamp((t - m.startAt) / GATHER_SECS, 0, 1);
            // as it lifts off, the sentence it came out of shows over whoever said it
            if (was === 0 && m.drift > 0) { fx.burst(tmp.set(m.s.at[0], m.s.y, m.s.at[1]), 12, 1.2, HOLO.found); g.label('echo-from-' + m.s.id, m.s.line, new T.Vector3(m.s.at[0], m.s.y + .45, m.s.at[1])); m.liftAt = t; m.lineOn = true; }
            if (m.drift >= 1) {
              m.landed = true; sfx.bell(m.order + 3, .4); fx.burst(where(m).clone(), 14, 1.3, HOLO.found);
              // at his side it is drawn over the world: posts and bells near him no longer hide it (run 34)
              for (const x of [m.word, m.halo]) { (x.material as T.Material).depthTest = false; x.renderOrder = 40; }
            }
          }
          // its speaker's line goes a moment after it lifts off (before the next one lifts)
          if (m.lineOn && t - m.liftAt >= LINE_SECS) { m.lineOn = false; g.label('echo-from-' + m.s.id, null); }
        }
        const p = where(m); m.grp.position.set(p.x, p.y + Math.sin(t * 1.6 + m.phase) * .07, p.z); faceCamera(m.grp, o.camera);
        m.halo.rotation.z = t * .6; m.halo.scale.setScalar(1 + .08 * Math.sin(t * 3 + m.phase));
        const d = Math.hypot(p.x - z.x, p.z - z.z), near = d < m.s.reach;
        // the first time Zip comes within earshot, the word calls out: a soft chime and a glint
        if (!m.called && d < CALL_OUT) { m.called = true; sfx.bell(motes.indexOf(m) + 2, .35); fx.burst(p, 10, 1.1, HOLO.found); }
        // with a short tap reach (a small test area), words out of reach stay small and dim, so the
        // ones here read as the ones to take (run 13 walked toward the bigger words across the gap)
        const beyond = !!o.reachTap && d > o.reachTap + 1.5;
        setHolo(m.word.material as T.Material, { intensity: near ? 2.4 : beyond ? 1.1 : 1.8 });
        // far words grow so they stay readable; near ones pulse to say "take me"
        // ...and step aside when the camera swings right up to them (a word filling the lens reads as a glitch)
        const lens = T.MathUtils.smoothstep(m.grp.position.distanceTo(o.camera.position), .9, 2.4);
        m.grp.scale.setScalar((beyond ? .8 : Math.max(1, Math.min(2.2, d / 5))) * (m.s.size ?? 1) * (near ? 1 + .06 * Math.sin(t * 6) : 1) * Math.max(.001, lens)); m.grp.visible = lens > .02;
        m.pillar.set(tmp.set(p.x, p.y + .3, p.z), new T.Vector3(p.x, p.y + 9, p.z), .03);
        // a gathered word keeps a thread back to whoever said it (it came out of their sentence)
        if (m.s.drift && m.drift > 0) m.shaft.set(tmp.set(p.x, p.y - .4, p.z), new T.Vector3(m.s.at[0], m.s.y - .2, m.s.at[1]), .008);
        else m.shaft.set(tmp.set(p.x, p.y - .4, p.z), new T.Vector3(p.x, m.s.on ? p.y - 1.4 : p.y - 2.0, p.z), .01);
      }
      if (flying) {
        flying.t = Math.min(1, flying.t + dt / .75); const k = flying.t * flying.t * (3 - 2 * flying.t);
        flying.m.position.lerpVectors(flying.from, chest, k); flying.m.position.y += Math.sin(k * Math.PI) * .6; flying.m.scale.setScalar(1 - k * .6); faceCamera(flying.m, o.camera);
        reach.set(chest, flying.m.position, .03 * (1 - k * .5));
        if (flying.t >= 1) {
          root.remove(flying.m); reach.mesh.visible = false; fx.burst(chest, 16, 1.4, HOLO.found); sfx.catch(); sfx.chime();
          const done = flying; flying = null;
          if (!orbit.some(x => x.word === done.word)) { const m = glyph(done.word, { height: .14, color: HOLO.found, backing: false }); root.add(m); orbit.push({ word: done.word, m, a: orbit.length * 1.3 }); }   // two sources can share a word
          o.onAbsorbed?.(done.word, done.src);
        }
      }
      orbit.forEach((w, i) => {
        w.m.visible = orbitShown && root.visible;
        const a = t * .9 + i * (Math.PI * 2 / Math.max(1, orbit.length));
        w.m.position.set(z.x + Math.cos(a) * .62, z.y + 1.25 + Math.sin(t * 2 + i) * .06, z.z + Math.sin(a) * .62); faceCamera(w.m, o.camera);
      });
    },
    dispose() { untap(); },
  };
}
const MADE = new Set(['Blossom', 'Isle']);
