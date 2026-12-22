import * as T from 'three';
import { makerOf } from './kit/trace';
import { PIECE_TRAP } from './worlds/first-words-pieces';

// "Why can't he move?" (task DX1): `__vlDebug.held()` answers in plain words, each with its numbers, everything that keeps the
// player's input from moving Zip, and what keeps the camera from the player. Both lists are empty when he is free. It reads the
// game's own state when asked and changes nothing; nothing here runs unless it is called.
//   held()            uses the way he was last pushed; with no push it looks all round him and says which ways are shut
//   held([x, z])      as if pushed toward that point of the world

type V2 = [number, number];
export interface HeldReason { what: string; why: string; data?: Record<string, unknown> }
export interface HeldAnswer { free: boolean; says: string[]; body: HeldReason[]; camera: HeldReason[]; /** solids beside him that do not hold him now */ near: HeldReason[]; open: string[]; at: number[] }
export interface HeldOpts {
  scene: T.Scene; zip: () => T.Vector3; walkable: (x: number, z: number) => boolean;
  solidsNear: (x: number, z: number, r: number) => { circles: { x: number; z: number; r: number }[]; fill: { x: number; z: number; r: number }[]; boxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] };
  /** the way of the push now (world x, z), null with no push; the last one there was */
  push: () => V2 | null; lastPush: () => V2 | null;
  paused: () => boolean; testHold: () => boolean; looping: () => string | null; hitStop: () => boolean; ride: () => boolean; camHeld: () => boolean; dragging: () => boolean;
  story: () => any; guide: () => any; title: () => boolean; closeIn: () => boolean;
}
const R = .34, STEP = .22, NAMES = ['south', 'southeast', 'east', 'northeast', 'north', 'northwest', 'west', 'southwest'];
const dirName = (dx: number, dz: number) => NAMES[((Math.round(Math.atan2(dx, dz) / (Math.PI / 4)) % 8) + 8) % 8];
const m1 = (v: number) => +v.toFixed(2);

/** whose directed shot has the camera, or null: (the run's, the ring's lean, a near shot, the film, a story card's) */
export function shotOwner(story: any): string | null {
  const W = window as any, f = W.__vlFilm; if (f?.playing) return `the opening film, board ${f.board}`;
  if (W.__vlLab?.playing) return 'the lab shot';
  const s = story?.shot; if (!s) return null;
  const run = W.__vlRun;
  if (story.shotBy) return story.shotBy;
  if (run?.phase === 'scene') return `the Warden's scene, step ${run.step}`;
  if (W.__vlPlay?.inward?.open) return 'the lean over his open ring';
  if (run?.phase === 'play' || run?.phase === 'after' || run?.phase === 'gate') return `a near shot (run: ${run.phase})`;
  return `the story (beat ${story.beat})`;
}
/** why the story holds the player still, or null */
export function frozenBy(story: any, guide: any): string | null {
  if (!story?.frozen) return null;
  if (story.frozenBy) return story.frozenBy;
  const run = (window as any).__vlRun;
  if (run?.phase === 'scene') return `the Warden's scene, step ${run.step}, ${run.t} s in`;
  if (run?.phase === 'end') return 'the run has ended (its last scene)';
  if (guide?.cardOpen) return `a card is open (${guide.speaker || 'no speaker'})`;
  if (story.inCutscene) { const d = story.debug ?? {};   // (costly to ask: only here)
    return `a cutscene (beat ${story.beat}, cut ${d.cut}, opening ${d.opening})`; }
  return `the story (beat ${story.beat})`;
}

export function buildHeld(o: HeldOpts) {
  const box = new T.Box3(), v = new T.Vector3();
  /** the drawn thing standing at (x, z): the smallest one whose box covers it at knee height (a guess by place) */
  const thingAt = (x: number, z: number, y: number) => {
    let best = '', size = 1e9;
    o.scene.traverseVisible(q => { const m = q as T.Mesh; if (!m.isMesh || (m as unknown as T.InstancedMesh).isInstancedMesh || (m as T.SkinnedMesh).isSkinnedMesh || !m.geometry) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); box.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld);
      if (x < box.min.x - .15 || x > box.max.x + .15 || z < box.min.z - .15 || z > box.max.z + .15 || box.max.y < y + .15 || box.min.y > y + 1.4) return;
      box.getSize(v); const s = v.x * v.y * v.z + (v.x * v.z) * .01; if (s >= size) return;
      const path: string[] = []; for (let p: T.Object3D | null = m; p && path.length < 2; p = p.parent) if (p.name) path.push(p.name); if (!path.length) return; size = s; best = path.join(' < '); });
    return best || null;
  };
  /** what stops a step from where he is along (dx, dz) */
  const ahead = (dx: number, dz: number): HeldReason | null => {
    const z = o.zip(), x1 = z.x + dx * STEP, z1 = z.z + dz * STEP; if (o.walkable(x1, z1)) return null;
    const way = dirName(dx, dz), S = o.solidsNear(x1, z1, R + .02), at = [m1(x1), m1(z1)];
    const trap = (window as any).__vlPlay?.trap, shut = trap && ['closing', 'closed'].includes(trap.state);
    const b = S.boxes.find(q => x1 > q.minX - R && x1 < q.maxX + R && z1 > q.minZ - R && z1 < q.maxZ + R);
    if (b) { const by = makerOf(b), [cx, cz] = PIECE_TRAP.centre;
      const mid = Math.hypot((b.minX + b.maxX) / 2 - cx, (b.minZ + b.maxZ) / 2 - cz);
      if (shut && (by?.includes('trap-place') || [0, PIECE_TRAP.give.deeper].some(k => Math.abs(mid - (PIECE_TRAP.radius + PIECE_TRAP.wall + k)) < .05))) { const s = trap.seam;
        return { what: 'shell', why: `the Warden's shell is ${trap.state} and its wall is ${way} of him`, data: { way, fromMiddle: m1(Math.hypot(z.x - cx, z.z - cz)), radius: PIECE_TRAP.radius, thinPlace: [m1(s.x), m1(s.z)], toThinPlace: m1(Math.hypot(z.x - s.x, z.z - s.z)) } }; }
      const name = thingAt((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2, z.y);
      return { what: 'wall', why: `a solid box is ${way} of him: ${name ?? 'no drawn thing found there'}`, data: { way, box: [b.minX, b.maxX, b.minZ, b.maxZ].map(m1), thing: name, by: by ?? 'the place itself (facade.ts)' } }; }
    const c = S.circles.find(q => Math.hypot(x1 - q.x, z1 - q.z) <= q.r + R);
    if (c) { const name = thingAt(c.x, c.z, z.y); return { what: 'post', why: `a round solid is ${way} of him: ${name ?? 'no drawn thing found there'}`, data: { way, at: [m1(c.x), m1(c.z)], r: m1(c.r), thing: name, by: makerOf(c) ?? 'the place itself (facade.ts)' } }; }
    const f = S.fill.find(q => Math.hypot(x1 - q.x, z1 - q.z) <= q.r + R);
    if (f) return { what: 'pocket', why: `a gap too narrow for him, sealed as solid, is ${way} of him`, data: { way, at: [m1(f.x), m1(f.z)] } };
    return { what: 'no ground', why: `there is no ground to walk on ${way} of him`, data: { way, at } };
  };
  return (toward?: V2): HeldAnswer => {
    const W = window as any, z = o.zip(), body: HeldReason[] = [], camera: HeldReason[] = [], near: HeldReason[] = [], open: string[] = [];
    const say = (what: string, why: string, data?: Record<string, unknown>) => body.push({ what, why, ...(data ? { data } : {}) });
    const story = o.story(), guide = o.guide(), run = W.__vlRun, play = W.__vlPlay;
    // the game's own clock
    if (o.paused()) say('paused', 'the game is paused (its menu is open, or the window lost its graphics)');
    if (document.hidden) say('hidden', 'the page is hidden: the browser gives it no frames');
    const loop = o.looping(); if (loop) say('loop stopped', loop);
    if (o.testHold()) say('test hold', 'a test holds the clock (__arcade.hold)');
    if (o.hitStop()) say('hit stop', 'a hit holds the clock for a moment');
    // a scene
    if (o.title()) say('title', 'the title is up');
    if (W.__vlFilm?.playing) say('film', `the opening film is playing (${W.__vlFilm.t} s in, board ${W.__vlFilm.board}): it takes every input`);
    if (W.__vlLab?.playing) say('lab', `the lab shot is playing (${W.__vlLab.t} s in)`);
    const fz = frozenBy(story, guide); if (fz) say('scene', `${fz} has control`, { run: run?.phase, step: run?.step ?? null, t: run?.t });
    if (o.ride()) say('ride', 'something he made is carrying him: it steers, not the stick', { riding: !!play?.riding });
    // where the keys go
    const f = document.activeElement as HTMLElement | null;
    if (f?.matches('input,textarea') && !W.__vlDream?.line?.isOpen) say('typing', `the keys go to a text field (${f.className || f.id || f.tagName.toLowerCase()}); the stick still works`);
    if (W.__vlDream?.line?.isOpen) say('say line', 'his say line is open: letter keys are written into it, not walked with (the stick still works)', { text: W.__vlDream.line.text });
    if (play?.pieces?.wheel?.isOpen) say('wheel', 'the wheel of pieces is open: a press or a drag turns it');
    // what he stands against
    const p = toward ? [toward[0] - z.x, toward[1] - z.z] as V2 : o.push() ?? null, l = p ? Math.hypot(p[0], p[1]) : 0;
    if (!o.walkable(z.x, z.z)) say('off the ground', 'he stands where he may not walk: any push takes him to the nearest spot he may', { at: [m1(z.x), m1(z.z)] });
    else if (p && l > .01) { const r = ahead(p[0] / l, p[1] / l); if (r) body.push(r); }
    else { const shut = new Map<string, HeldReason & { ways: string[] }>();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = ahead(Math.sin(a), Math.cos(a)); if (!r) { open.push(NAMES[i]); continue; } const key = r.what + r.data?.thing + JSON.stringify(r.what === 'shell' ? '' : r.data?.box ?? r.data?.at ?? ''); const had = shut.get(key); if (had) had.ways.push(NAMES[i]); else shut.set(key, { ...r, ways: [NAMES[i]] }); }
      // (only what shuts every way holds him; else it is beside him, and what he was last pushed into comes first)
      const last = o.lastPush(), lw = last && Math.hypot(last[0], last[1]) > .01 ? dirName(last[0], last[1]) : null;
      for (const { ways, ...r } of [...shut.values()].sort((a, b) => +b.ways.includes(lw!) - +a.ways.includes(lw!))) (open.length ? near : body).push({ ...r, data: { ...r.data, ways, ...(lw && ways.includes(lw) ? { lastPushedInto: true } : {}) } }); }
    // the shell, even when he is not against it
    if (play?.trap && ['closing', 'closed'].includes(play.trap.state) && ![...body, ...near].some(b => b.what === 'shell')) { const [cx, cz] = PIECE_TRAP.centre, d = Math.hypot(z.x - cx, z.z - cz), s = play.trap.seam;
      near.push({ what: 'shell near', why: `the Warden's shell is ${play.trap.state} round the court; its wall is ${m1(PIECE_TRAP.radius + PIECE_TRAP.wall - .28 - R - d)} m away, the thin place ${m1(Math.hypot(z.x - s.x, z.z - s.z))} m`, data: { thinPlace: [m1(s.x), m1(s.z)] } }); }
    // the camera
    if (o.camHeld()) camera.push({ what: 'test camera', why: 'a test holds the camera (__arcade.frame)' });
    const who = shotOwner(story); if (who) camera.push({ what: 'shot', why: `${who} has the camera` });
    if (o.closeIn()) camera.push({ what: 'close in', why: 'the court\'s close shot is easing the lens in' });
    if (guide?.cardOpen) camera.push({ what: 'card', why: 'a card is open' });
    const says = [...body.map(b => b.why), ...camera.map(c => 'camera: ' + c.why), ...near.map(b => 'beside him: ' + b.why)];
    return { free: !body.length && !camera.length, says, body, camera, near, open, at: [m1(z.x), m1(z.y), m1(z.z)] };
  };
}
