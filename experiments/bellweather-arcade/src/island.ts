import * as T from 'three';
import { buildLumen } from './kit/lumen';
import { ERA_NEW, ERA_LUMEN, ERA_LUMEN_TEXT } from './worlds/first-words-era';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { faceCue } from './kit/face-rig';
import type { Guide } from './guide';
import type { LearningEvent } from './speech-puzzle';
import { pickFacing, pickTarget } from './kit/target';
import { HOLO, glyph, beam, faceCamera, setHolo } from './kit/holo';
import { createStation } from './kit/station';
import { ladderEngine, type LadderSpec } from './kit/ladder';
import { station, rulesFor } from './worlds/first-words-stations';
import { sfx } from './sfx';
import { buildRelay } from './relay';
import { loadKit, loadProp } from './kit/kit';
import { dressIsland, entityAt } from './kit/dress';
import { budget } from './kit/budget';
import { BLOSSOM_ARROW, BLOSSOM_ISLE, BOARD_READ, BOARD_STOP, BOARD_LIGHT, GATE_STOP } from './worlds/blossom-isle';
import { findPath } from './kit/nav';
import { GATE_HINTS, gateFacts, gateMissLine, gateMissing } from './worlds/first-words-gate';
import { FIRST_WORDS_L1 } from './worlds/first-words-story';
import { mergeStatic } from './kit/merge';
import { gateView } from './gate-view';
import { GATE_ISLE_SOLIDS, gateIsleIsNew } from './worlds/first-words-gate-isle';   // (task OR1)
import { buildPetalTrail } from './kit/petal-trail';
import { authored, gateArch, landingPad, lanternPost, noticeBoard, relayTower, satchelPedestal, stone } from './worlds/bellweather-props';

// Greybox Blossom Isle (Level 1, outcome `context`): its own small island,
// reached by the skiff. The gate only opens where the notes Zip carries point.
// Plain shapes on purpose; art comes after the reasoning is proven.
//
// Flow the player sees: find the satchel next to the landing, read notes and
// take up to two, speak at the gate, say where it will open, watch it follow
// the notes. Then call Mira from the relay (the changed case: new purpose,
// new cards, less help). First choices are kept apart from later attempts.

export const ISLE = new T.Vector3(BLOSSOM_ISLE.center[0], 0, BLOSSOM_ISLE.center[1]);
type NoteId = 'mira' | 'poster' | 'warden' | 'keeper' | 'ferry' | 'gossip';
interface Note { id: NoteId; short: string; text: string; at: T.Vector3; /** its prompt shows within this many metres (the isle data's) */ reach: number }
// where things stand comes from the island spec's entities; what the notes say
// comes from the Gate station's content
const at = (id: string) => { const [x, z] = entityAt(BLOSSOM_ISLE, id); return new T.Vector3(x, .13, z); };
const NOTES: Note[] = (station('blossom-gate').content!.notes as Omit<Note, 'at' | 'reach'>[]).map(n => ({ ...n, at: at('note-' + n.id), reach: +(BLOSSOM_ISLE.entities?.find(e => e.id === 'note-' + n.id)?.params?.reach ?? 2.2) }));
const GATE_WORDS = new T.Vector3(2.55, 3.35, .5);   // (task GT2)
const LANDING = at('landing'), CLASP = at('satchel'), GATE = at('gate'), GATE_STONE = at('gate-stone'), RELAY = at('relay');

interface Opts {
  guide: Guide; host: HTMLElement;
  addBox: (a: number, b: number, c: number, d: number) => object; removeBox: (b: object) => void;
  solid: (x: number, z: number, r: number) => void; addWalk: (x: number, z: number, r: number) => void;
  onEvent?: (e: LearningEvent) => void; onOpen?: () => void; onDone?: () => void; /** the first time the Gate opens somewhere wrong (after its own line) */ onMiss?: () => void; setGoal: (goal: string | null, beacon: T.Vector3 | null, arrowOnly?: boolean) => void;
  /** the game's look for loaded art (painted shading, faders, camera solids) */
  adopt?: (root: T.Object3D, cameraBlockers: T.Object3D[]) => void;
  density?: number;
  /** a meadow of single blades, per m² (kit/grass-field) */
  grass?: number;
  /** to turn the notes' hologram toward the view as the Gate reads them */
  camera?: T.Camera;
  /** (task P1-Y) ground Zip can stand on: the arrow's board is the nearest along the walkable way */
  walkable?: (x: number, z: number) => boolean;
}

export function buildIsland(scene: T.Scene, opts: Opts) {
  const g = opts.guide;
  // (task OR1) in the first level the isle is another place: what stood here for the old game stops nobody, what is seen now does
  const newIsle = gateIsleIsNew(), oldSolid: Opts['solid'] = (x, z, r) => { if (!newIsle) opts.solid(x, z, r); };
  if (newIsle) { for (const [x, z, r] of GATE_ISLE_SOLIDS.circles) opts.solid(x, z, r); for (const [x0, x1, z0, z1] of GATE_ISLE_SOLIDS.boxes) opts.addBox(x0, x1, z0, z1); }
  const root = new T.Group(); root.name = 'blossom-isle-greybox'; scene.add(root);
  const std = (color: string, emissive = '#000000', e = 0) => new T.MeshLambertMaterial({ color, emissive, emissiveIntensity: e });
  // ground: a grassy disc on a rock cone
  const top = new T.Mesh(new T.CylinderGeometry(10, 9.4, .6, 48), std('#8fb87a')); top.position.set(ISLE.x, -.17, ISLE.z); root.add(top);
  const rock = new T.Mesh(new T.ConeGeometry(9.4, 9, 12), std('#8a7f9e')); rock.rotation.x = Math.PI; rock.position.set(ISLE.x, -4.9, ISLE.z); root.add(rock);
  const pad = landingPad(1.25); mergeStatic(pad); pad.position.copy(LANDING).setY(.1); pad.userData.noCameraBlock = true; root.add(pad);
  for (const s of newIsle ? [] : [-1, 1]) { /* (task OR1) */ const l = lanternPost(1.8); mergeStatic(l); l.position.set(LANDING.x + s * 1.75, .1, LANDING.z - 1.1); l.rotation.y = s < 0 ? Math.PI : 0; root.add(l); oldSolid(/* (task OR1) */ l.position.x, l.position.z, .15); }
  const greyTrees: T.Object3D[] = [];
  for (const [x, z, s] of [[-6.5, 5.5, 1.1], [6.8, -3.5, 1.3], [-7, -4, 1]] as const) {
    const tree = new T.Group(); tree.position.set(ISLE.x + x, 0, ISLE.z + z); tree.userData.fade = { halfW: 1.3 * s, y0: 0, y1: 3.2 }; tree.userData.noCameraBlock = true; root.add(tree);
    const trunk = new T.Mesh(new T.CylinderGeometry(.12, .18, 1.6, 8), std('#6b4a52')); trunk.position.set(0, .9, 0); tree.add(trunk);
    for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.IcosahedronGeometry(.7 * s, 1), std(i % 2 ? '#f0a0b8' : '#e58aa8')); b.position.set(Math.cos(i * 1.3) * .6 * s, 2.1 + (i % 3) * .25, Math.sin(i * 1.3) * .6 * s); tree.add(b); }
    greyTrees.push(tree);
  }
  // hedge wall with an arch; the Warden's seal fills the arch
  const hedgeMat = std('#4f7a52');
  const hedges: T.Mesh[] = [];
  for (const side of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(8, 1.0, .6), hedgeMat); h.position.set(ISLE.x + side * 5.7, .6, GATE.z); root.add(h); hedges.push(h); if (!newIsle) /* (task OR1) */ opts.addBox(ISLE.x + side * 1.7 - (side < 0 ? 8 : 0), ISLE.x + side * 1.7 + (side > 0 ? 8 : 0), GATE.z - .3, GATE.z + .3); }
  const gateGrp = new T.Group(); gateGrp.position.set(GATE.x, 0, GATE.z); gateGrp.userData.fade = { halfW: 1.9, y0: 0, y1: 4.9 /* (task GT2: the new face's top) */ }; gateGrp.userData.noCameraBlock = true; root.add(gateGrp);
  const archArt = gateArch(1.7, 1.4); mergeStatic(archArt);
  gateGrp.add(authored(archArt, 'gate-arch', m => m.traverse(o => { const g = o as T.Mesh; if (g.isMesh && /^(Ivy|Flowers)/.test(g.name)) (g.material as T.Material).side = T.DoubleSide; })));
  const sealMat = new T.MeshBasicMaterial({ color: '#7b4fd6', transparent: true, opacity: .6, side: T.DoubleSide, depthWrite: false });
  const seal = new T.Mesh(new T.CircleGeometry(1.62, 32, 0, Math.PI), sealMat); seal.position.set(GATE.x, 1.4, GATE.z); root.add(seal);
  // the seal fades away when the lens is right at it (run 29: the view swung round "inside the Gate's purple portal")
  const camW = new T.Vector3(), sealNear = () => { if (!opts.camera) return 1; opts.camera.getWorldPosition(camW); if (Math.abs(camW.x - GATE.x) > 2.4) return 1; return T.MathUtils.smoothstep(Math.abs(camW.z - GATE.z), .3, 1.6); };
  const sealLow = new T.Mesh(new T.PlaneGeometry(3.24, 1.4), sealMat); sealLow.position.set(GATE.x, .7, GATE.z); root.add(sealLow);
  let sealBox: object | null = null;
  // The Gate is a character: a literal-minded doorman with a face on its
  // keystone. It opens exactly where the notes in your satchel say. Rules are rules.
  const face = new T.Group(); face.position.set(0, 3.05, .32); gateGrp.add(face);
  // the Gate talks in a bubble over its carved face; Mira's voice comes out of the relay
  const faceAt = new T.Vector3(); g.anchor('Gate', () => root.visible ? gateGrp.getWorldPosition(faceAt).add(GATE_WORDS) : null, { drop: .2, r: .2 }); /* (task GT2: beside its cheek, off the face) */   // (its carved mask: its card keeps clear of it, task P1-W)
  const relayAt = new T.Vector3(); g.anchor('Relay', () => root.visible ? relayAt.copy(RELAY).setY(RELAY.y + 3.6) : null);
  // (7 Nov, with the Gate remade in brass and stone: a carved stone mask whose eyes are lit glass lenses in
  // brass bezels, carved brows and a smile of light; same parts, so the moods and lip-sync are unchanged)
  face.add(new T.Mesh(new RoundedBoxGeometry(1.5, .82, .18, 3, .06), stone('#dcc6a2')));
  const lensMat = new T.MeshBasicMaterial({ color: '#c6fbef' }), irisMat = new T.MeshBasicMaterial({ color: '#0e3a44' });
  const brass = new T.MeshStandardMaterial({ color: '#c8903e', roughness: .45, metalness: .6 }), carved = stone('#b49a74');
  const eyes = [-1, 1].map(side => {
    const white = new T.Mesh(new T.SphereGeometry(.2, 20, 14), lensMat); white.scale.z = .5; white.position.set(side * .33, .08, .1); face.add(white);
    const bezel = new T.Mesh(new T.TorusGeometry(.215, .035, 8, 28), brass); bezel.position.set(side * .33, .08, .12); face.add(bezel);
    const pupil = new T.Mesh(new T.SphereGeometry(.085, 14, 10), irisMat); pupil.position.set(side * .33, .08, .2); face.add(pupil);
    const brow = new T.Mesh(new RoundedBoxGeometry(.36, .08, .08, 2, .03), carved); brow.position.set(side * .33, .34, .14); face.add(brow);
    return { white, pupil, brow, side };
  });
  const mouth = new T.Mesh(new T.TorusGeometry(.2, .035, 8, 24, Math.PI), new T.MeshBasicMaterial({ color: '#9ff6e2' })); mouth.rotation.z = Math.PI; mouth.position.set(0, -.2, .12); face.add(mouth);
  let mood: 'idle' | 'talk' | 'smug' | 'dizzy' | 'oops' | 'happy' = 'idle', talkT = 0, blink = 2;
  const gateSays = (text: string, choices: { label: string; kind?: 'primary' | 'quiet'; act: () => void; action?: string }[] = [], m: typeof mood = 'talk') => { mood = m; talkT = Math.min(2.2, text.length * .045); sfx.speak(Math.min(6, 2 + Math.floor(text.length / 14))); g.say(text, choices, { speaker: 'Gate' }); };
  // satchel on a pedestal by the landing
  const ped = satchelPedestal(); mergeStatic(ped.group, [ped.satchel]); ped.group.position.copy(CLASP).setY(.1); root.add(ped.group);
  const satchelObj = ped.satchel;
  // note boards: all plain paper (task R, the blind critic: the decoy was "literally signed by the Warden"); which note
  // is planted is read from what the notes say against each other, and shown when his drone comes for it
  let miraLantern: T.Object3D | null = null;
  let glowT: T.Texture | null = null;
  const glowTex = () => { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (glowT = new T.CanvasTexture(c)); };
  const boards = NOTES.map(n => {
    const grp = new T.Group(); grp.position.copy(n.at); grp.userData.fade = { halfW: .5, y0: 0, y1: 1.7 }; grp.userData.noCameraBlock = true; root.add(grp);
    const nb = noticeBoard(({ poster: 'poster', keeper: 'keeper', mira: 'torn' } as const)[n.id as 'poster'] ?? 'paper', n.at.x * 7 + n.at.z); mergeStatic(nb.group, [nb.board]); grp.add(nb.group);
    grp.rotation.y = Math.atan2(ISLE.x - n.at.x, ISLE.z + 3 - n.at.z) * .6; // turn toward the path
    // Mira's page has her festival lantern hung on its board, glowing (runs 19 and 21: neither player
    // ever went to the far board; the lantern Zip hung for her says she was here without a word)
    if (n.id === 'mira') { const hook = new T.Group(); hook.position.set(.5, 1.66, .08); grp.add(hook); miraLantern = hook;
      const ball = new T.Mesh(new T.SphereGeometry(.13, 12, 10), std('#ffcf7a', '#ffb347', 1.1)); ball.position.y = -.14; hook.add(ball);
      // the same paper festival lantern as on the skiff, when the prop loads
      // (task W: a hard-light lantern, kit/lumen.ts, in the year-4000 town)
      if (ERA_NEW) { const l = buildLumen(ERA_LUMEN, { size: .5, hang: true, text: ERA_LUMEN_TEXT.skiff }); l.root.position.y = -.36; hook.add(l.root); ball.visible = false; }
      else loadProp('festival-lantern').then(model => { model.traverse(o => { const m = o as T.Mesh; if (m.isMesh && /^Paper/.test(m.name)) m.material = std('#ffcf7a', '#ffb347', 1.0); }); ball.visible = false; model.scale.setScalar(1.1); hook.add(model); }).catch(() => {}); }
    // unread, a board shows from afar: a soft shaft of light over it, seen over the hedges from the landing (runs 36–38:
    // "hunting for the last notice board"); read, it goes out
    // (task P1-W, blind run 49: "I kept walking past signs and missing them": seen from 15 m it was a hairline) a wider shaft and
    // a soft light over the board that breathes, both gone once it is read; the board a hint points at glows gold
    const hue = BOARD_LIGHT.hue[n.id] ?? '#ffc6dc', shaft = beam({ color: hue, radius: .09, flow: true }); shaft.set(n.at.clone().setY(1.85), n.at.clone().setY(5.6), .09); setHolo(shaft.mesh.material as T.Material, { opacity: .5, intensity: 1.4 }); shaft.mesh.visible = false; root.add(shaft.mesh);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: hue, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); glow.position.copy(n.at).setY(2.25); glow.scale.setScalar(1.3); glow.visible = false; glow.renderOrder = 12; root.add(glow);
    // read, a board says so at a glance (task P1-G): a green tick over it, and its light goes out
    const tick = glyph('✓ read', { height: .26, color: '#a8f0bc', intensity: 1.6, backing: true }); tick.position.copy(n.at).setY(2.05); tick.visible = false; root.add(tick);
    return { n, grp, board: nb.board, shaft, tick, glow, hue };
  });
  // ...and a read note points to the next: a trail of petals on the ground to the nearest one still unread
  const trail = buildPetalTrail(scene, { color: '#ff8fc0', y: () => .13 });
  // relay terrace beyond the gate
  const tower = new T.Group(); tower.position.copy(RELAY); tower.userData.fade = { halfW: .6, y0: 0, y1: 3.7 }; tower.userData.noCameraBlock = true; root.add(tower);
  const relayArt = relayTower(); mergeStatic(relayArt.group); relayArt.group.position.y = .1; tower.add(relayArt.group);
  const dishMat = relayArt.dishMat as T.MeshLambertMaterial;
  const path = [0, 1, 2, 3].map(i => { const d = new T.Mesh(new T.CircleGeometry(.24, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#9fe0d0' })); d.position.set(GATE.x, .16, GATE.z - .9 - i * 1.1); d.visible = false; root.add(d); return d; });
  // consequence props
  const cage = new T.Mesh(new T.CylinderGeometry(.8, .8, 2.2, 10, 1, true), new T.MeshBasicMaterial({ color: '#4a2f7a', wireframe: true })); cage.visible = false; root.add(cage);
  const drones = [0, 1, 2].map(() => { const d = new T.Mesh(new T.SphereGeometry(.18, 12, 8), std('#2a1f40', '#b07bff', .9)); d.visible = false; root.add(d); return d; });

  // the follow camera should not pass through the island's solid things
  const cameraBlockers: T.Object3D[] = []; root.updateMatrixWorld(true);
  root.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || m === top || m === rock || m === cage || (drones as T.Object3D[]).includes(m) || (path as T.Object3D[]).includes(m) || m === seal || m === sealLow) return;
    for (let q: T.Object3D | null = m; q; q = q.parent) if (q.userData.noCameraBlock) return;
    // thin poles (mast, posts, trunks, pillars) would make the camera pop in; let it pass them
    const b = new T.Box3().setFromObject(m), sz = b.getSize(new T.Vector3()); if (Math.max(sz.x, sz.z) < .5) return;
    cameraBlockers.push(m); });
  // what a wrong pair of notes opens onto, painted in the arch (gate-view.ts); added after the
  // camera blockers so the camera never treats it as a wall
  const view = gateView(); view.mesh.position.set(GATE.x, view.mesh.geometry.parameters.height / 2, GATE.z + .04); root.add(view.mesh);
  // walking: the disc, minus trees, pedestal, stone, posts, tower
  opts.addWalk(ISLE.x, ISLE.z, 9.4);
  for (const n of NOTES) oldSolid(/* (task OR1) */ n.at.x, n.at.z, .25);
  oldSolid(/* (task OR1) */ CLASP.x, CLASP.z, .35); oldSolid(/* (task OR1) */ RELAY.x, RELAY.z, .35);
  // fill the body-wide gaps between the edge trees and the island's rim (a narrow-strip scan, 10 Oct:
  // somewhere to get wedged, nowhere to go)
  for (const [x, z, r] of [[-8.0, -4.0, .7], [7.6, -4.6, .5], [-7.4, -2.9, .45]]) oldSolid(/* (task OR1) */ ISLE.x + x, ISLE.z + z, r);

  // Art: the island is dressed from its world spec with the meadow kit. The
  // greybox stays until the kit arrives (and remains the fallback). Hedge
  // boxes stay as invisible camera walls behind the shrub rows.
  let detail: T.Object3D | null = null, shedAt = 0;
  loadKit('nature-meadow').then(kit => {
    const d = dressIsland(BLOSSOM_ISLE, kit, { density: opts.density ?? 1, grass: opts.grass });
    scene.add(d.root); detail = d.detail; d.detail.visible = false;
    for (const s of d.solids) oldSolid(/* (task OR1) */ s.x, s.z, s.r);
    top.visible = rock.visible = false; for (const t of greyTrees) t.visible = false; for (const h of hedges) h.material = new T.MeshBasicMaterial({ visible: false });
    const blockers = d.cameraBlockers.filter(o => o.name !== 'island-rock'); cameraBlockers.push(...blockers);
    opts.adopt?.(d.root, blockers);
    console.info('[kit] blossom isle dressed', JSON.stringify(d.stats));
  }).catch(e => {
    console.warn('[kit] meadow kit unavailable; keeping the greybox', e);
    for (const t of greyTrees) oldSolid(/* (task OR1) */ t.position.x, t.position.z, .4);
  });

  // satchel strip on screen once Zip has it
  const strip = document.createElement('div'); strip.className = 'satchel-bar'; strip.hidden = true; opts.host.appendChild(strip);
  // what the satchel holds is the Gate's rules state: its ring (s0, s1), the notes its next-word engine reads before it
  // speaks (task P1-L2: rules/GATE_LADDER)
  const bag = () => [gateSt.state.s0, gateSt.state.s1].filter(x => x !== 'none') as NoteId[];
  const hasBag = () => phase !== 'off' && gateSt.state.satchel === true;
  // the Gate went somewhere wrong, and the notes have not changed since (the goal says to change them)
  let failed = false;
  // (task P1-W) its misses: how many, its last line after one (never said twice in a row), the satchel it last read, and the
  // board a hint has lit (the arrow points at it)
  let misses = 0, lastMiss = '', missBag: NoteId[] = [], missOutcome = '', hintBoard: NoteId | null = null;
  // the player's guess of where the Gate opens (run 19: "my picks all got the same reply")
  const GUESS: Record<string, string> = { lotus: 'Lotus Terraces stairs', east: 'East Falls', old: 'Old Bridge', bell: 'The bell gardens', um: 'Can\'t tell' };
  let guess: { label: string; right: boolean; marked: boolean } | null = null;
  const showGuess = (p: string, right: boolean) => { guess = { label: GUESS[p] ?? p, right, marked: false }; renderBag(); };
  const markGuess = (missed = true) => { if (!guess || guess.marked) return; guess.marked = true; renderBag(); if (guess.right) sfx.catch();
    /* (task P1-V, review B 4: "Called where it would go. So the guess was fine. It's the notes." cut: the missing bridge shows it) */ void missed; };
  const clearGuess = () => { guess = null; renderBag(); };
  // a note in the satchel can be put back from the satchel itself: tapped, it goes back to its board
  // (run 24 tapped the chip to drop the poster, nothing happened, and walking back to swap was why
  // they put the phone down: "walking around this island to swap notes is killing me")
  const putBack = (id: NoteId) => { if (phase !== 'bag' || g.cardOpen || !gateSt.act('unload.' + bag().indexOf(id)).ok) return; failed = false; const n = NOTES.find(x => x.id === id)!; sfx.place(); g.toast(`${n.short}: back on its board`, 1100); changed(); };
  // the satchel shows its notes only while they are what the step is about (at a board, at the Gate, just changed);
  // otherwise it folds to a small chip (run 38, landscape: "a lot on screen: … the satchel bar and the goal")
  let barOpenT = 0;
  // folded, a tap opens it (a note can still be put back from anywhere: run 24)
  strip.addEventListener('click', e => { if (!strip.classList.contains('mini')) return; e.stopPropagation(); barOpenT = 5; strip.classList.remove('mini'); sfx.tap(); });
  const renderBag = () => { strip.hidden = !hasBag() || phase === 'done'; barOpenT = 2.5; strip.innerHTML = `<b data-n="${bag().length}/2">Clasp</b>`; for (let i = 0; i < 2; i++) { const id = bag()[i]; const canPut = !!id && phase === 'bag';
      const s = document.createElement(canPut ? 'button' : 'span'); s.className = 'chip ' + (id ? 'rail' : 'empty') + (canPut ? ' put' : ''); s.textContent = id ? NOTES.find(n => n.id === id)!.short : 'empty';
      if (canPut) { (s as HTMLButtonElement).type = 'button'; s.dataset.action = 'unload.' + i; s.setAttribute('aria-label', `Put back: ${s.textContent}`); s.addEventListener('click', e => { e.stopPropagation(); putBack(id); }); }
      strip.appendChild(s); }
    // the guess sits with the notes it was made from; marked once the Gate has gone where they say,
    // in words (run 24: a bare ✓ beside a shut Gate read as "I won")
    if (guess) { const e = document.createElement('span'); e.className = 'guess' + (guess.marked ? (guess.right ? ' right' : ' wrong') : ''); e.textContent = `Your guess: ${guess.label}` + (guess.marked ? (guess.right ? ' · guessed right ✓' : ' · guessed wrong ✗') : ''); strip.appendChild(e); } };
  // the island's two stations (data in worlds/first-words-stations.ts)
  const stationHost = { onEvent: opts.onEvent, stars: (title: string, rows: [boolean, string][], then: () => void) => g.stars(title, rows, then) };
  const gateSpec = station('blossom-gate'), relaySpec = station('relay-contact'), gateEng = ladderEngine(gateSpec.content!.ladder as LadderSpec), gateF = gateFacts(gateSpec.content!.ladder as LadderSpec, NOTES);
  void gateEng;
  const gateSt = createStation(gateSpec, stationHost, rulesFor(gateSpec)), relaySt = createStation(relaySpec, stationHost, rulesFor(relaySpec));
  const anchors: Record<string, T.Vector3> = { 'gate-stone': GATE_STONE, relay: RELAY };

  let phase: 'off' | 'arrived' | 'bag' | 'open' | 'done' = 'off';
  // "Read the notes" had no marker (run 16: ~35 steps to find them). The arrow points at the
  // nearest note not read yet, and moves on as each one is read; once all are read it goes.
  const seen = new Set<string>(), zipAt = LANDING.clone(); let readId: string | null = null, readT = 0;
  // (task P1-X, blind run 50: "ugh the goal arrow keeps flipping me around"): the arrow keeps its board until that board is done
  // (read, or in the satchel); when the goal is looked at again (a board read, the satchel changed, Zip at the Gate) it moves to
  // another only if that one is BLOSSOM_ARROW.keepM m nearer to Zip. (Looked at again on a timer as well, it moved more often
  // without the story moving on: pathprobe 393x760 on run 50's path, 1 -> 3; not done.)
  let aimed: Note | null = null;
  // (task P1-Y) how far a board is along the walkable way (not as the crow flies: the hedge, the spring and the trees are between)
  const wayLen = (n: Note) => { const w = opts.walkable, f: [number, number] = [zipAt.x, zipAt.z]; if (!w) return Math.hypot(n.at.x - f[0], n.at.z - f[1]);
    const p = findPath(w, f, [n.at.x, n.at.z]); if (!p) return Math.hypot(n.at.x - f[0], n.at.z - f[1]); let L = 0, a = f; for (const q of p) { L += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } return L; };
  const keepAim = (cands: Note[]) => { const memo = new Map<Note, number>(), d = (n: Note) => { let v = memo.get(n); if (v === undefined) memo.set(n, v = wayLen(n)); return v; }; let best: Note | null = null; for (const n of cands) if (!best || d(n) < d(best)) best = n;
    if (!best) return null; if (!aimed || !cands.includes(aimed) || d(aimed) - d(best) >= BLOSSOM_ARROW.keepM) aimed = best; return aimed; };
  // (task P1-Y, blind run 51: a 1 s push carried her past the tea stall's board before it counted as read, and the arrow turned her
  // 177 degrees back to it) a board Zip has been in reach of and walked away from unread is never pointed at again: its light still
  // shows it, and the count still counts it
  const left = new Set<string>(), inReach = new Set<string>();
  const nextNote = () => keepAim(NOTES.filter(n => !seen.has(n.id) && !left.has(n.id)))?.at ?? null;
  const nearestBoard = () => keepAim(NOTES.filter(n => !bag().includes(n.id)))?.at ?? null;
  // (task P1-X) "Take two notes to the Gate", once said at the Gate, holds until the satchel changes (it flipped with "Read the
  // notes" each time the path took Zip past the Gate's stone, and each flip turned the view or pulsed the arrow)
  let toGate = false;
  (window as unknown as { __vlIsleRead?: () => string[] }).__vlIsleRead = () => [...seen];   // (a test hook, task P1-X: the boards read so far)
  // (task P1-Y, blind run 51: "I didn't know how many I had to read") the Gate's arch carries a lamp per board in the board's
  // colour: dim while unread, lit once read, large and pulsing while its note is in the satchel (worlds/blossom-isle.ts BOARD_LIGHT)
  const LA = BOARD_LIGHT.lamps;
  // (one draw for the six lamps: an instanced sphere with a colour each; a lamp's halo shows only once it is lit; hidden until the
  // isle is in play: flowcheck's draw budget for the town's views)
  const lampBalls = new T.InstancedMesh(new T.SphereGeometry(LA.size, 16, 12), new T.MeshBasicMaterial({ color: '#ffffff' }), NOTES.length); lampBalls.visible = false; lampBalls.frustumCulled = false; gateGrp.add(lampBalls);
  const lampM = new T.Matrix4(), lampQ = new T.Quaternion(), lampS = new T.Vector3();
  const lamps = NOTES.map((n, i) => { const a = (LA.from + (LA.to - LA.from) * i / Math.max(1, NOTES.length - 1)) * Math.PI / 180, at = new T.Vector3(Math.cos(a) * LA.r, LA.y + Math.sin(a) * LA.r, .38);
    const hue = BOARD_LIGHT.hue[n.id] ?? '#ffc6dc', halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: hue, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); halo.position.copy(at); halo.scale.setScalar(LA.size * 6); halo.visible = false; gateGrp.add(halo);
    return { n, at, halo, hue: new T.Color(hue), dim: new T.Color(hue).multiplyScalar(.22) }; });
  const lampState = () => lamps.map(l => bag().includes(l.n.id) ? 'carried' : seen.has(l.n.id) ? 'read' : 'unread');
  (window as unknown as { __vlGateLamps?: () => string[] }).__vlGateLamps = lampState;   // (a test hook, task P1-Y: each board's lamp on the Gate)
  const tickLamps = () => { const live = phase === 'arrived' || phase === 'bag', st = lampState(); lampBalls.visible = live;
    lamps.forEach((l, i) => { if (!live) { l.halo.visible = false; return; } const s = st[i], k = .5 + .5 * Math.sin(t * 3 + i);
      lampS.setScalar(s === 'carried' ? 1.45 + .15 * k : 1); lampM.compose(l.at, lampQ, lampS); lampBalls.setMatrixAt(i, lampM); lampBalls.setColorAt(i, s === 'unread' ? l.dim : l.hue);
      l.halo.visible = s !== 'unread'; (l.halo.material as T.SpriteMaterial).opacity = s === 'read' ? .55 : .7 + .3 * k; l.halo.scale.setScalar(LA.size * (s === 'carried' ? 9 : 6)); });
    if (live) { lampBalls.instanceMatrix.needsUpdate = true; if (lampBalls.instanceColor) lampBalls.instanceColor.needsUpdate = true; } };
  /** a board read: the count, the trail to the next, the goal */
  const markRead = (n: Note) => { if (seen.has(n.id)) return; seen.add(n.id); { const nx = nextNote(); if (nx) trail.lay(n.at, nx); else trail.clear(); } if (phase === 'bag') { const k = NOTES.filter(x => seen.has(x.id)).length; g.toast(`Note ${k} of ${NOTES.length} read`, 1200); goalNow(); } };
  // (task P1-Y) a press of anything while a board's text is up reads it (the player has looked at it)
  let labelNote: Note | null = null;
  const pressRead = () => { if ((phase === 'arrived' || phase === 'bag') && labelNote && !g.cardOpen) markRead(labelNote); };
  window.addEventListener('pointerdown', pressRead, true); window.addEventListener('keydown', pressRead, true);
  // (task P1-Y) walking help eases Zip to a stop at each unread board (main.ts asks the guide for these spots each frame)
  g.setArrive(() => phase === 'arrived' || phase === 'bag' ? [...NOTES.filter(n => !seen.has(n.id)).map(n => ({ id: 'note-' + n.id, x: n.at.x, z: n.at.z, near: BOARD_STOP.nearM, cone: BOARD_STOP.coneDeg * Math.PI / 180, stand: BOARD_STOP.standM, ease: BOARD_STOP.easeM, hold: BOARD_STOP.holdS })),
    // (task P1-Y3) and at the Gate's stone, with two notes to give it
    ...(phase === 'bag' && bag().length >= 2 && !g.cardOpen ? [{ id: 'gate-stone', x: GATE_STONE.x, z: GATE_STONE.z, near: GATE_STOP.nearM, cone: GATE_STOP.coneDeg * Math.PI / 180, stand: GATE_STOP.standM, ease: GATE_STOP.easeM, hold: GATE_STOP.holdS }] : [])] : []);
  const goalNow = () => {
    if (phase === 'arrived') opts.setGoal('Take the clasp by the landing', CLASP);
    else if (phase === 'bag') {
      // the arrow leads round every note before it leads to the Gate: with one note taken it used
      // to point at the Gate at once, walking the player away from the rest (the speedrun's
      // rules-led player found it, 11 Oct, once no single note opened the Gate)
      const unread = nextNote();
      // (run 36: "I wasn't sure how many notes there were or which one I'd missed": the goal counts what is left,
      // and the marker, not just the arrow, stands on the nearest one not read yet)
      const left = NOTES.filter(n => !seen.has(n.id)).length;
      // (task P1-W) a hint has lit the board with what is missing: the arrow points there; at the Gate with fewer than two notes:
      // it opens on two
      const hinted = hintBoard ? NOTES.find(n => n.id === hintBoard)! : null, atGate = Math.hypot(zipAt.x - GATE_STONE.x, zipAt.z - GATE_STONE.z) < gateSt.spec.place.r + 1;
      if (failed && hinted && !bag().includes(hinted.id)) opts.setGoal(GATE_HINTS.goal, hinted.at, false);
      else if (failed) opts.setGoal(left ? `Change your notes, then speak again (${left} of ${NOTES.length} unread)` : 'Change your notes, then speak again', unread, !unread);
      else if (bag().length < 2 && (atGate || toGate || !unread)) { if (atGate) toGate = true; opts.setGoal(`Take two notes to the Gate${left ? ` (${left} of ${NOTES.length} unread)` : ''}`, unread ?? nearestBoard(), false); }   // (task P1-X: held, it still counts what is left to read)
      else if (unread) opts.setGoal(`Read the notes (${left} of ${NOTES.length} left). Take up to two.`, unread, false);
      else opts.setGoal('Take your notes to the gate', GATE_STONE, true);
    }
    else if (phase === 'open') { if (!newOrders.busy) opts.setGoal('Call Mira from the relay', RELAY); }
    else if (phase === 'done') opts.setGoal('Back to the skiff. Mira needs you!', null);
  };

  // notes read themselves when Zip walks up (a floating label); the one button takes or returns it
  const noteAction = (n: Note) => {
    if (!hasBag()) return null;
    const b = bag();
    if (b.includes(n.id)) return { label: 'Put it back', action: 'unload.' + b.indexOf(n.id), use: () => { if (gateSt.act('unload.' + b.indexOf(n.id)).ok) { failed = false; sfx.place(); changed(); } } };
    if (b.length < 2) return { label: 'Take the note', action: takeAs(n.id), use: () => { if (take(n.id)) { failed = false; seen.add(n.id); sfx.catch(); g.toast(n.short + ' on the clasp', 1000); changed(); } } };
    // (with the satchel full the oldest note goes back to its board first)
    // (task P1-W: the board a hint lit swaps out a note that is not one of the two that agree, when there is one)
    const out = (n.id === hintBoard ? b.findIndex(id => !gateF.win.includes(id)) : -1), k = out >= 0 ? out : 0, old = NOTES.find(x => x.id === b[k])!;
    return { label: `Swap for ${old.short}`, action: takeAs(n.id), use: () => { if (gateSt.act('unload.' + k).ok && take(n.id)) { failed = false; seen.add(n.id); sfx.catch(); changed(); } } };
  };
  // taking a note: the Gate's engine has it to read (absorb, the first time) and it goes in the satchel (load)
  const take = (id: NoteId) => { if (!gateSt.state['has' + id]) gateSt.act('absorb.' + id); return gateSt.act('load.' + id).ok; };
  const takeAs = (id: NoteId) => (gateSt.state['has' + id] ? 'load.' : 'absorb.') + id;
  const changed = () => { toGate = false; renderBag(); goalNow(); };

  // (task P1-W) the hint ladder, one step a miss, free to take (the stars are unaffected; the third, which names the two notes,
  // marks the call as assisted, as the other stops' hints do): a nudge about which kind of note is missing; then its board lit
  // and the arrow on it; then, plainly, which two agree
  const hintAfterMiss = () => {
    const bagN = missBag.map(id => NOTES.find(n => n.id === id)!), kind = gateMissing(gateF, bagN);
    if (misses === 1) { g.think(GATE_HINTS.nudge[kind]); return; }
    // (from the second miss on, the lit board is always one of the two that agree that the satchel lacks)
    const want = [kind === 'how' ? gateF.how : kind === 'where' ? gateF.where : null, gateF.where, gateF.how].find(n => n && !missBag.includes(n.id as NoteId)); hintBoard = (want?.id as NoteId) ?? null;
    if (misses === 2) { if (hintBoard) g.think(GATE_HINTS.mark); }
    else if (gateF.where && gateF.how) { gateSt.helpedWith('context-selection'); g.think(GATE_HINTS.plain.replace('{where}', gateF.where.short).replace('{how}', gateF.how.short)); }
  };
  const retry = () => { mood = 'idle'; g.close(); view.hide(); clearGuess(); hintAfterMiss(); goalNow(); opts.onMiss?.(); };
  /** the Gate's line after a miss, from its engine and the notes it read (worlds/first-words-gate.ts) */
  const missLine = (o: string) => { const l = gateMissLine(gateF, o, missBag.map(id => NOTES.find(n => n.id === id)!), misses - 1, lastMiss); lastMiss = l; return l; };
  // gate: the command follows exactly what the satchel holds
  const gate = {
    speak() {
      if (!bag().length) { gateSays('An empty clasp? I need notes, pal. Rules are rules!', [{ label: 'OK', act: () => { mood = 'idle'; g.close(); } }], 'smug'); return; }
      // the notes fly in first, then the Gate speaks (seen, before it is said). (Task P1-L2, P1-V's reading report: it no
      // longer reads the notes out again, 32 words a time; the satchel names them and the boards were read)
      readIn(); mood = 'talk'; sfx.speak(2);
      // (its calls, in the station's own order: content.calls)
      setTimeout(() => gateSays('Notes read. Where will I open?', (gateSpec.content!.calls as string[]).map(p => ({ label: GUESS[p] ?? p, action: 'predict.' + p, act: () => gate.predict(p) }))), 1100);
    },
    predict(p: string) {
      const r = gateSt.act('predict.' + p); if (!r.ok) return;
      const right = r.judged.find(j => j.decision === 'destination-prediction')?.correct;
      showGuess(p, !!right);
      // (once, with Mira's page in the satchel, before the Gate goes: what does her page tell you?)
      if (gateSt.allowed('support.route')) { g.say('What does Mira\'s page tell you?', [
        { label: 'Where she\'s going: up to the bell gardens', action: 'support.route', act: () => { gateSt.act('support.route'); gate.run(); } },
        { label: 'That she is safe', action: 'support.safe', act: () => { gateSt.act('support.safe'); gate.run(); } },
        { label: 'Where she is held', action: 'support.held', act: () => { gateSt.act('support.held'); gate.run(); } },
      ]); }
      else gate.run();
    },
    run() {
      // the Gate says "Gate, take the …" and its engine finishes it from the notes it read: the rules say what that does
      const pair = bag(), r = gateSt.act('cast'); if (!r.ok) return;
      const o = r.events.find(e => e.startsWith('outcome:'))?.slice(8);
      failed = o !== 'awake'; if (failed) { misses++; missBag = [...pair]; missOutcome = o ?? ''; } else hintBoard = null; void missOutcome;
      const swap = (then?: () => void) => [{ label: 'Swap my notes', kind: 'primary' as const, act: () => { retry(); then?.(); } }];
      if (o === 'awake') {
        markGuess(false); opts.onOpen?.(); melt = 1.2; if (sealBox) opts.removeBox(sealBox); sealBox = null; path.forEach(d => (d.visible = true)); phase = 'open'; renderBag(); sfx.chime();
        gateSays('Lotus Terraces, up to the bell gardens! Mind the step.', [{ label: 'Yes!', kind: 'primary', act: () => { mood = 'idle'; g.close(); newOrders.start(); } }], 'happy');   // (the stars come after the Warden's orders: run 29's "level complete… oh wait, not yet", and the twist earned nothing)
      } else if (o === 'decoy') {
        g.close(); gateSays('East Falls! The sign said so. Rules are rules!', [], 'smug');
        setTimeout(() => { trap = 3.2; sfx.zap(); g.close(); markGuess(); }, 1600);
        setTimeout(() => gateSays(missLine('decoy'), swap(() => g.thinkOnce('warden-sign', 'An unsigned note that says the opposite of her own page. In hindsight, a clue.')), 'oops'), 4600);
      } else if (o === 'stale') {
        // the Gate opens where the poster says: onto the sky where the bridge was
        gateSays('Old Bridge, coming right up!', [], 'smug'); sfx.whoosh(); setTimeout(() => { view.show('bridge'); markGuess(); }, 700);
        setTimeout(() => { sfx.boing(); gateSays(missLine(pair.length < 2 ? 'one' : 'stale'), swap(), 'oops'); }, 3400);
      } else if (o === 'partial' || o === 'unfinished') {
        gateSays('Up the stairs to the bell gardens! Which stairs, though…', [], 'smug'); sfx.whoosh(); setTimeout(() => { view.show('fog'); markGuess(); }, 700);
        setTimeout(() => { sfx.boing(); gateSays(missLine(o), swap(), 'oops'); }, 3200);
      } else if (o === 'aimless') {
        gateSays('The Lotus Terraces stairs! Up we go, to…', [], 'smug'); sfx.whoosh(); setTimeout(() => { view.show('nowhere'); markGuess(); }, 700);
        setTimeout(() => { sfx.boing(); gateSays(missLine('aimless'), swap(), 'oops'); }, 3200);
      } else if (o === 'blank') {
        // (task P1-L3) a note that says nothing about a way: nothing to go on (not dizzy: nothing pulls it anywhere)
        markGuess(); flicker = .6; sfx.boing(); gateSays(missLine('blank'), swap(), 'oops');
      } else if (o === 'rises-and-hangs' && pair.length === 2) {
        // two notes that pull two ways: it can't pick a next word, so it stammers (the two it wavers between, from its fan)
        const dizzy = [{ label: 'Swap my notes', kind: 'primary' as const, act: () => { retry(); g.thinkOnce('dizzy-door', 'I made a door dizzy. New personal best.'); } }];
        markGuess(); flicker = 2; sfx.boing();
        gateSays(missLine('rises-and-hangs'), dizzy, 'dizzy');
      } else { markGuess(); flicker = 1.2; sfx.boing(); gateSays(missLine(pair.length < 2 ? 'one' : 'vague'), [{ label: 'Find a better note', kind: 'primary', act: retry }], 'dizzy'); }
    },
  };

  // New orders: the Gate stands open toward Mira, and the Warden's drone plucks his sign off its board
  // and plants it in the arch. The player predicts where the Gate opens now; it opens where the note
  // says, onto the East Falls and an empty cage. The machine can't tell a planted order from the
  // truth: run 23's player opened the Gate first try and never saw that ("pick the trustworthy
  // notes", not "the machine can't tell what's true"). A test, not a forced failure: the player
  // only predicts, and Zip pulls the sign out after.
  const ordDrone = new T.Group(); ordDrone.visible = false; root.add(ordDrone);
  ordDrone.add(new T.Mesh(new T.SphereGeometry(.5, 16, 12), std('#2a1f40', '#4a2f7a', .6))); ordDrone.scale.setScalar(1);
  { const eye = new T.Mesh(new T.SphereGeometry(.19, 10, 8), new T.MeshBasicMaterial({ color: '#e2c6ff' })); eye.position.z = .42; ordDrone.add(eye);
    for (const s2 of [-1, 1]) { const fin = new T.Mesh(new T.BoxGeometry(.5, .05, .3), std('#3b2766', '#7b4fd6', .4)); fin.position.set(s2 * .6, .05, 0); fin.rotation.z = s2 * .3; ordDrone.add(fin); } }
  const newOrders = {
    t: -1, busy: false, carried: null as T.Object3D | null, from: new T.Vector3(), board: new T.Vector3(), arch: new T.Vector3(GATE.x, 2.3, GATE.z + .5),
    // a directed shot while the drone fetches the sign and plants it (run 25: "the Warden's sign came
    // back… the game didn't really show me"): from the landing's side, the board and the arch both in view
    shotPos: new T.Vector3(), shotLook: new T.Vector3(),
    get shot() { return newOrders.t >= 0 && newOrders.t < 3.7 ? { pos: newOrders.shotPos, look: newOrders.shotLook } : null; },
    start() {
      // once only: a second press of "Yes!" restarted the drone, and a quick player (or the speedrun) never saw it land
      if (newOrders.busy || newOrders.t >= 0) return;
      const w = boards.find(b => b.n.id === 'warden'); if (!w) { goalNow(); return; }
      newOrders.busy = true; newOrders.t = 0; opts.setGoal(null, null);
      w.board.getWorldPosition(newOrders.board); newOrders.from.copy(newOrders.board).add(new T.Vector3(3, 7, 4));
      ordDrone.position.copy(newOrders.from); ordDrone.visible = true; sfx.whisper();
      { const mx = (newOrders.board.x + GATE.x) / 2, mz = (newOrders.board.z + GATE.z) / 2, dx = GATE.x - newOrders.board.x, dz = GATE.z - newOrders.board.z, l = Math.hypot(dx, dz) || 1;
        let px = -dz / l, pz = dx / l; if (pz < 0) { px = -px; pz = -pz; }   // the side toward the landing
        newOrders.shotPos.set(mx + px * 6, 3.2, mz + pz * 6); newOrders.shotLook.copy(newOrders.board).setY(1.6); }
    },
    tick(dt: number) {
      if (newOrders.t < 0) return;
      const t0 = newOrders.t; newOrders.t += dt; const k = (a: number, b: number) => T.MathUtils.smoothstep(newOrders.t, a, b);
      ordDrone.rotation.y += dt * 2; ordDrone.position.y += Math.sin(newOrders.t * 6) * .004;
      newOrders.shotLook.lerp(ordDrone.position, Math.min(1, dt * 2.5));
      if (newOrders.t < 1.6) ordDrone.position.lerpVectors(newOrders.from, tmpV.copy(newOrders.board).setY(newOrders.board.y + .55), k(0, 1.6));
      else if (newOrders.t < 3.2) ordDrone.position.lerpVectors(tmpV.copy(newOrders.board).setY(newOrders.board.y + .55), newOrders.arch, k(1.6, 3.2));
      // once it's in the shot, by the board (run 29: said while it was still out of frame, "no drone on screen")
      if (t0 < 1.6 && newOrders.t >= 1.6) {   // it plucks the sign off the board
        const w = boards.find(b => b.n.id === 'warden')!; w.board.visible = false;
        const c = w.board.clone(); c.position.set(0, -.7, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1.1); ordDrone.add(c); newOrders.carried = c; sfx.catch();
      }
      if (t0 < 3.2 && newOrders.t >= 3.2) {   // and plants it in the arch: the Gate reads it
        if (newOrders.carried) { ordDrone.remove(newOrders.carried); newOrders.carried = null; }
        path.forEach(d => (d.visible = false)); flicker = 1; sfx.speak(2); mood = 'talk';
        gateSays('New orders, pal! “Held at the East Falls.” Where now?', [
          { label: 'East Falls', action: 'orders.east', act: () => newOrders.predict('east') },
          { label: 'The bell gardens, where Mira is', action: 'orders.gardens', act: () => newOrders.predict('gardens') },
          { label: 'Nowhere. It\'s a lie', action: 'orders.nowhere', act: () => newOrders.predict('nowhere') },
          { label: 'Can\'t tell', action: 'orders.unclear', act: () => newOrders.predict('unclear') },
        ]);
      }
      if (newOrders.t >= 3.2 && newOrders.t < 6) { ordDrone.position.y += dt * 4; ordDrone.position.x += dt * 3; }
      else if (newOrders.t >= 6 && ordDrone.visible) ordDrone.visible = false;
    },
    predict(c: string) {
      if (!gateSt.act('orders.' + c).ok) return;
      g.close(); view.show('falls'); sfx.whoosh(); gateSays('East Falls! Orders are orders.', [], 'smug');
      setTimeout(() => g.thinkOnce('orders-warden', FIRST_WORDS_L1.thoughts['orders-warden'].text, 'warden'), 1800);
      // (each line written out in full, so tools/voice-lines.mjs finds it to voice)
      const pull = [{ label: 'Pull the Warden\'s sign out', kind: 'primary' as const, action: 'orders.pull', act: () => newOrders.pull() }];
      setTimeout(() => {
        if (c === 'east') gateSays('You knew I would! I know what my note says.', pull, 'oops');
        else if (c === 'gardens') gateSays('I don\'t know where Mira is. I know what my note says.', pull, 'oops');
        else if (c === 'nowhere') gateSays('A lie? I can\'t tell a lie from a lettuce, pal.', pull, 'oops');
        else gateSays('Oh, very clear: the note said East Falls.', pull, 'oops');
      }, 4200);
    },
    pull() {
      view.hide(); path.forEach(d => (d.visible = true)); sfx.place();
      gateSays('Ahh. Bell gardens again. Thanks, pal.', [{ label: 'OK', kind: 'primary', act: () => {
        mood = 'idle'; g.close(); newOrders.t = -1;
        gateSt.finish(() => { newOrders.busy = false; goalNow(); g.thinkOnce('orders-zip', 'Note to self: whoever writes the notes runs the Gate.'); });
      } }], 'happy');
    },
  };
  const tmpV = new T.Vector3();

  // Shown, not told: the satchel is what the Gate reads, the way Zip's engine reads its ring. When
  // the Gate reads, each note leaves the satchel as the same hologram Zip's words are made of and
  // flies along a beam into the Gate (run 16 took the lesson as "trust your sources"; the satchel
  // wasn't seen as the reader's input until the reveal).
  const readFx: { m: T.Object3D; t: number; from: T.Vector3 }[] = [], readBeam = beam({ color: HOLO.found, radius: .03, flow: true });
  readBeam.mesh.visible = false; scene.add(readBeam.mesh); let beamT = 0, zipNow = LANDING.clone();
  const gateFace = () => GATE.clone().setY(GATE.y + 2.6);
  const readIn = () => {
    bag().forEach((id, i) => { const n = NOTES.find(x => x.id === id)!, m = glyph(n.short, { height: .26, color: HOLO.found, frame: true, intensity: 2 }); m.visible = false; scene.add(m); readFx.push({ m, t: -i * .45, from: zipNow.clone().setY(zipNow.y + 1.3) }); });
    beamT = 1.4 + bag().length * .45; sfx.place();
  };
  const tickRead = (dt: number, cam: T.Camera | null) => {
    readBeam.mesh.visible = beamT > 0; if (beamT > 0) { beamT -= dt; readBeam.set(zipNow.clone().setY(zipNow.y + 1.2), gateFace(), .03); }
    for (const r of [...readFx]) {
      r.t += dt; const k = Math.min(1, Math.max(0, r.t / 1.1)); r.m.visible = r.t >= 0;
      r.m.position.lerpVectors(r.from, gateFace(), k * k * (3 - 2 * k)).y += Math.sin(k * Math.PI) * .5; r.m.scale.setScalar(1 - .6 * k); if (cam) faceCamera(r.m, cam);
      if (k >= 1) { scene.remove(r.m); readFx.splice(readFx.indexOf(r), 1); }
    }
  };

  // relay: new purpose (reach Mira), new cards, less help (see relay.ts)
  // (task P1-Y3, blind run 53: after Mira answered, the objective still said "Call Mira from the relay" for the banner and the stop's
  // rank, up to 12 s, and the relay was offered again) the call is made the moment she answers
  const reached = () => { if (phase !== 'open') return; phase = 'done'; renderBag(); goalNow(); };
  const relay = buildRelay({ guide: g, host: opts.host, station: relaySt, ping: () => { ping = 3; }, onReached: reached, onDone: () => {
    reached(); g.thinkOnce('warden-loom', FIRST_WORDS_L1.thoughts['warden-loom'].text, 'warden'); opts.onDone?.();
  } });

  const things = [
    { at: CLASP, r: 2.4, label: 'Take the clasp', action: 'take-satchel', when: () => !hasBag() && phase !== 'off', use: () => { if (!gateSt.act('take-satchel').ok) return; satchelObj.visible = false; phase = 'bag'; renderBag(); sfx.catch(); { const nx = nextNote(); if (nx) trail.lay(CLASP, nx); } g.think('A clasp for notes.', 'zip', { react: true }); goalNow(); } },   // (task U: a thought, not a card with "Got it")
    // (task P1-W, blind run 49 talked to it with one note) the Gate's button only with two notes; with fewer, a tap on the Gate still talks
    gateSt.zone(anchors[gateSt.spec.place.anchor], () => phase === 'bag' && bag().length >= 2, () => gate.speak(), 'cast'),
    relaySt.zone(anchors[relaySt.spec.place.anchor], () => phase === 'open' && !relay.active && !newOrders.busy, () => relay.open()),
  ];

  // (task P1-W) with fewer than two notes the Gate's button is not offered, but a tap on the Gate itself still talks to it (near it)
  g.onTap(ray => { if (phase !== 'bag' || bag().length >= 2 || g.cardOpen || Math.hypot(zipNow.x - GATE_STONE.x, zipNow.z - GATE_STONE.z) > 6) return false;
    if (!ray.intersectObject(gateGrp, true).length && !ray.intersectObject(seal, false).length) return false; gate.speak(); return true; });
  // a tap on one of them walks Zip up and uses it
  g.addTapTargets(() => phase === 'off' || newOrders.busy || relay.active ? [] : things.filter(th => th.when()).map(th => ({ at: th.at, r: th.r })));
  let trap = 0, flicker = 0, ping = 0, melt = 0, t = 0; const trapAt = new T.Vector3(), look = new T.Vector3();
  return {
    landing: LANDING, gateAt: GATE, cameraBlockers,
    /** its two stations and where each stands (task J2: their goals are shown there) */
    stations: [[gateSt, GATE_STONE], [relaySt, RELAY]] as [typeof gateSt, T.Vector3][],
    /** what the isle is about, for the arrival shot to look toward */
    heart: GATE,
    get busy() { return relay.active || (newOrders.t >= 0 && newOrders.t < 3.4); },
    get shot() { return newOrders.shot; },
    get onIsland() { return phase !== 'off'; },
    /** Zip has left for the next island: the satchel strip and labels go */
    leave() { phase = 'done'; renderBag(); lampBalls.visible = false; for (const l of lamps) l.halo.visible = false; for (const n of NOTES) g.label('note-' + n.id, null, n.at); g.label('relay-notes', null, RELAY); },
    arrive() { phase = 'arrived'; sealBox = opts.addBox(GATE.x - 1.7, GATE.x + 1.7, GATE.z - .3, GATE.z + .3); goalNow(); },
    // resume past the gate (from a save): satchel taken, Mira's page carried, seal gone
    restoreOpen() { gateSt.restore(['take-satchel', 'absorb.mira', 'load.mira', 'absorb.keeper', 'load.keeper', 'predict.lotus', 'support.route', 'cast']); phase = 'open'; satchelObj.visible = false; seal.visible = sealLow.visible = false; path.forEach(d => (d.visible = true)); renderBag(); goalNow(); },
    greet(then: () => void) { gateSays('Halt! I open where notes say. Rules are rules!', [{ label: 'OK', kind: 'primary', act: () => { mood = 'idle'; g.close(); then(); } }], 'smug'); },
    /** `aim`: the camera's look direction on the ground, so the prompt follows where the player looks; `facing` (task K5):
     *  where Zip faces and the lens: given, the thing in front of him and the camera wins (kit/target.ts pickFacing) */
    tick(dt: number, zip: T.Vector3, aim: { x: number; z: number } | null = null, facing: { dir: { x: number; z: number }; eye: { x: number; z: number } } | null = null) {
      if (detail) {
        detail.visible = Math.hypot(zip.x - ISLE.x, zip.z - ISLE.z) < budget.radius && budget.level < 2;
        if (shedAt !== budget.level) { shedAt = budget.level; const keep = budget.level ? .5 : 1.01; detail.children.forEach(c => { c.visible = (c.userData.rank ?? 0) < keep; }); }
      }
      if (phase === 'off') return null;
      t += dt; zipNow.copy(zip); tickRead(dt, opts.camera ?? null);
      // what the prompt is about (kit/target.ts): of the things and notes in reach, the one the
      // player is looking at, then the nearest. A note in reach shows its text the same way.
      type Pick = { th: typeof things[number] | null; n: Note | null };
      const thingC = things.filter(th => th.when()).map(th => ({ item: { th, n: null } as Pick, x: th.at.x, z: th.at.z, r: th.r }));
      const noteAll = phase === 'arrived' || phase === 'bag' ? NOTES.map(n => ({ item: { th: null, n } as Pick, x: n.at.x, z: n.at.z, r: n.reach })) : [];
      // (task P1-G) a board already read is never offered first while one not read yet is as near
      const unreadNear = Math.min(1e9, ...noteAll.filter(c => !seen.has(c.item.n!.id) && Math.hypot(c.x - zip.x, c.z - zip.z) < c.r).map(c => Math.hypot(c.x - zip.x, c.z - zip.z)));
      const noteC = noteAll.filter(c => !seen.has(c.item.n!.id) || Math.hypot(c.x - zip.x, c.z - zip.z) < unreadNear - .3);
      const pickIn = <P,>(c: { item: P; x: number; z: number; r: number }[]) => facing ? pickFacing(c, zip, { face: facing.dir, look: aim, eye: facing.eye }) : pickTarget(c, zip, aim);
      const pick = pickIn([...thingC, ...noteC]), nearNote = pickIn(noteC)?.item.n ?? null;
      for (const n of NOTES) g.label('note-' + n.id, n === nearNote && !g.cardOpen ? `${n.short}: ${n.text}` : null, n.at.clone().setY(1.75));
      labelNote = nearNote && !g.cardOpen ? nearNote : null;
      // (task P1-Y) a board walked away from unread: the arrow looks again (and never comes back to it)
      { let moved = false; for (const n of NOTES) { const r = Math.hypot(zip.x - n.at.x, zip.z - n.at.z) < n.reach; if (r) inReach.add(n.id); else if (inReach.delete(n.id) && !seen.has(n.id) && !left.has(n.id)) { left.add(n.id); moved = true; } } if (moved && phase === 'bag') { zipAt.copy(zip); goalNow(); } }
      barOpenT = Math.max(0, barOpenT - dt); trail.tick(dt, zip);
      // (task P1-Y) unread: its shaft and a breathing light, in its own colour (gold when a hint has lit it); read: the shaft goes out
      // and a small steady light of its colour stays on the board (the "✓ read" text is gone: told by light, not words)
      for (const b of boards) { const lit = phase === 'bag' && hintBoard === b.n.id && !bag().includes(b.n.id), live = phase === 'arrived' || phase === 'bag', on = (live && !seen.has(b.n.id)) || lit, done = live && seen.has(b.n.id) && !lit;
        b.shaft.mesh.visible = on; b.glow.visible = on || done; b.tick.visible = false; const gm = b.glow.material as T.SpriteMaterial;
        if (on) { const k = .5 + .5 * Math.sin(t * 2.4 + b.n.at.x); gm.opacity = (lit ? .75 : .45) + .3 * k; gm.color.set(lit ? '#ffd27a' : b.hue); b.glow.scale.setScalar((lit ? 1.7 : 1.3) * (1 + .12 * k)); setHolo(b.shaft.mesh.material as T.Material, { color: lit ? '#ffd27a' : b.hue, opacity: lit ? .75 : .5 }); }
        else if (done) { gm.opacity = BOARD_LIGHT.readGlow.opacity; gm.color.set(b.hue); b.glow.scale.setScalar(BOARD_LIGHT.readGlow.scale); } }
      tickLamps();
      const barNeeded = phase === 'bag' && (!!nearNote || Math.hypot(zip.x - GATE_STONE.x, zip.z - GATE_STONE.z) < gateSt.spec.place.r || Math.hypot(zip.x - CLASP.x, zip.z - CLASP.z) < 2.5 || (g.cardOpen && !!guess) || failed);
      strip.classList.toggle('mini', !barNeeded && barOpenT <= 0);
      // (task P1-W, blind run 49: "it still says 5 of 6 unread, but I read like four of them": a board counted only once Zip stood
      // still by it; now its text on screen 1.2 s in reach counts, walking or not: passing by in reach takes under a second)
      const gateWas = Math.hypot(zipAt.x - GATE_STONE.x, zipAt.z - GATE_STONE.z) < gateSt.spec.place.r + 1; zipAt.copy(zip);
      if ((Math.hypot(zip.x - GATE_STONE.x, zip.z - GATE_STONE.z) < gateSt.spec.place.r + 1) !== gateWas && phase === 'bag') goalNow();
      // a note counts as read once Zip has stood with its text on screen a moment (runs 19 and 21:
      // walking past in reach marked Mira's page read, the arrow moved on, and neither player saw it)
      // (task P1-Y: 0.5 s, worlds/blossom-isle.ts BOARD_READ; was 1.2 s, which a one-second push could carry him past)
      if (nearNote && !g.cardOpen && !seen.has(nearNote.id)) { readT = readId === nearNote.id ? readT + dt : 0; readId = nearNote.id; if (readT >= BOARD_READ.secs) markRead(nearNote); }
      else if (!nearNote) readId = null;
      let best: { label: string; use: () => void; action?: string } | null = pick?.item.th ?? null;
      if (pick?.item.n) best = noteAction(pick.item.n) ?? pickIn(thingC)?.item.th ?? null;
      g.label('relay-notes', phase === 'open' && !relay.active && !g.cardOpen && Math.hypot(zip.x - RELAY.x, zip.z - RELAY.z) < relaySt.spec.place.r ? 'Notes pinned to the relay: ' + relay.pinned : null, RELAY.clone().setY(2.3));
      // the Gate's face: eyes follow Zip, blinks, and moods
      talkT = Math.max(0, talkT - dt); blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3;
      look.set(zip.x - GATE.x, 1.4 - 3.05, zip.z - GATE.z).normalize();
      for (const e of eyes) {
        const dizzy = mood === 'dizzy', a = t * 9 * e.side;
        e.pupil.position.set(e.side * .33 + (dizzy ? Math.cos(a) * .07 : look.x * .08), .08 + (dizzy ? Math.sin(a) * .07 : look.y * .06), .2);
        e.white.scale.y = blink < 0 ? .1 : mood === 'happy' ? .6 : 1; e.pupil.visible = blink >= 0;
        e.brow.position.y = mood === 'smug' ? .4 : mood === 'oops' ? .3 : .34;
        e.brow.rotation.z = mood === 'smug' ? -e.side * .25 : mood === 'oops' ? e.side * .35 : mood === 'dizzy' ? Math.sin(t * 6) * .3 : 0;
      }
      // the mouth moves with its voice as it plays (kit/face-rig.ts cue); a timed flap when unvoiced
      const cue = faceCue('Gate'), voiced = (cue?.talk ?? 0) > .02;
      mouth.scale.set(1, voiced ? .55 + cue!.talk * 1.3 : talkT > 0 ? .5 + Math.abs(Math.sin(t * 16)) * 1.2 : mood === 'oops' ? -.6 : mood === 'happy' ? 1.3 : .8, 1);
      face.rotation.z = mood === 'dizzy' ? Math.sin(t * 5) * .06 : 0;
      if (melt > 0) { melt = Math.max(0, melt - dt); seal.scale.setScalar(melt / 1.2 + .001); sealLow.scale.y = melt / 1.2 + .001; if (melt === 0) seal.visible = sealLow.visible = false; }
      satchelObj.rotation.y += dt; boards.forEach(b => { b.board.rotation.y = Math.sin(t + b.n.at.x) * .05; }); if (miraLantern) miraLantern.rotation.z = Math.sin(t * 1.3) * .12;
      newOrders.tick(dt); view.tick(dt); sealMat.opacity = (.55 + .08 * Math.sin(t * 2) + (flicker > 0 ? .3 * Math.abs(Math.sin(t * 25)) : 0)) * (1 - view.shown) * sealNear(); flicker = Math.max(0, flicker - dt);
      if (trap > 0) {
        if (trap === 3.2) trapAt.copy(zip);
        trap = Math.max(0, trap - dt); const k = trap > 2.6 ? (3.2 - trap) / .6 : trap < .6 ? trap / .6 : 1;
        cage.visible = trap > 0; cage.position.set(trapAt.x, 1.1 + (1 - k) * 3, trapAt.z);
        drones.forEach((d, i) => { d.visible = trap > 0; const a = t * 2 + i * 2.1; d.position.set(trapAt.x + Math.cos(a) * 1.4, 2.4, trapAt.z + Math.sin(a) * 1.4); });
      }
      if (ping > 0) { ping = Math.max(0, ping - dt); dishMat.emissiveIntensity = .1 + 1.2 * Math.abs(Math.sin(t * 6)) * (ping / 3); }
      path.forEach((d, i) => (d.material as T.MeshBasicMaterial).color.setHSL(.47, .5, .7 + .1 * Math.sin(t * 3 - i * .6)));
      return best ? { label: best.label, use: best.use, action: best.action } : null;
    },
  };
}
