import type { IslandSpec } from '../kit/dress';

// Blossom Isle (Level 1, outcome `context`) as data. Island-local metres,
// +z toward the landing, -z toward the gate and the relay. Gameplay objects
// (landing, satchel, notes, gate, relay) are placed here as entities; island.ts
// builds and runs them. To make the island calmer or busier, edit this file.

export const BELLWEATHER_MEADOW = {
  ground: {
    grass: '#93b97c', grassLight: '#bcd394', grassDark: '#5f8a66',
    dirt: '#cfae86', dirtLight: '#e8d4ae', dirtEdge: '#8d6e5a',
    specks: ['#fff6ef', '#f6a9c0', '#ffe08a', '#cdb8ff'], shade: '#56679a',
  },
  strata: { top: '#8a7a5e', bands: ['#e7bd94', '#cf9f86', '#bb8779', '#a184a3', '#d2ae90'], under: '#6d68a3', root: '#6b5647' },
};

export const BLOSSOM_ISLE: IslandSpec = {
  id: 'blossom-isle', seed: 4807, center: [0, 48], radius: 10, depth: 9, topY: .13,
  palette: BELLWEATHER_MEADOW,
  anchors: [],
  // gameplay objects: island.ts builds them where this list says; what the notes
  // say is the Gate station's content (first-words-stations.ts)
  entities: [
    { id: 'landing', kind: 'landing-pad', at: [0, 7.2], r: 1.5 },
    { id: 'satchel', kind: 'satchel-pedestal', at: [2.3, 5.4], r: .8, station: 'blossom-gate' },
    // (the ferry's board keeps clear of the stray spark at the west edge, [-7.5, 0]: worlds/first-words-finds.ts; and every
    // board's reach clear of the Gate's, 2.8 m round its talking stone: a board by it offered "Talk to the Gate" instead;
    // and none just behind the satchel as seen from the landing: a tap on the satchel took the board)
    // the six note boards (task P1-G, blind run 48: "boards close together, I kept landing on the same ferry board twice and had
    // to hunt for Mira's page"): spread so each has its own standing spot. A board offers its prompt within `reach` m of it, and
    // no two boards' reaches come within 1.5 m of each other (they were 2.5-2.9 m apart with a 2.2 m reach, so most of the
    // lawn offered two)
    { id: 'note-mira', kind: 'note-board', at: [-4.8, 6.9], r: .6, station: 'blossom-gate', params: { note: 'mira', reach: 1.3 } },
    { id: 'note-poster', kind: 'note-board', at: [-3.4, 2.6], r: .6, station: 'blossom-gate', params: { note: 'poster', reach: 1.3 } },
    { id: 'note-warden', kind: 'note-board', at: [5.6, .6], r: .6, station: 'blossom-gate', params: { note: 'warden', reach: 1.3 } },
    { id: 'note-keeper', kind: 'note-board', at: [6.6, 4.6], r: .6, station: 'blossom-gate', params: { note: 'keeper', reach: 1.3 } },
    // (task P1-L2: two more boards, so that two notes picked at random rarely open the Gate: the ferry's, out west by
    // the spring, and a tea stall's chalkboard by the path up from the landing)
    { id: 'note-ferry', kind: 'note-board', at: [-6.6, -.6], r: .6, station: 'blossom-gate', params: { note: 'ferry', reach: 1.3 } },
    { id: 'note-gossip', kind: 'note-board', at: [1.0, 3.9], r: .6, station: 'blossom-gate', params: { note: 'gossip', reach: 1.3 } },
    { id: 'gate', kind: 'gate-arch', at: [0, -2], r: 1.9, station: 'blossom-gate' },
    { id: 'gate-stone', kind: 'talk-spot', at: [0, -.3], r: 1.1, station: 'blossom-gate' },
    { id: 'relay', kind: 'relay-tower', at: [0, -6.6], r: 1.4, station: 'relay-contact' },
  ],
  // a spring between the trees on the west side brims over the edge and falls into the cloud sea
  waters: [{ at: [-7.9, 3.6], r: .8, fall: { drop: 16, width: 1.4 } }],
  paths: [
    { pts: [[0, 8.8], [.2, 6.8], [-.1, 4.4], [.15, 1.8], [0, -.2], [0, -2.6], [-.1, -4.4], [0, -5.8]], width: 1.3, stones: { role: 'path.stone', spacing: 1.05, scale: [.42, .56] } },
    { pts: [[.1, 5.9], [1.3, 5.6], [2.0, 5.4]], width: .8 },
    // (task P1-G: a path to each board's own spot)
    { pts: [[-.1, 4.6], [-2.4, 5.8], [-4.0, 6.6]], width: .8 },
    { pts: [[.1, 1.8], [-1.6, 2.2], [-2.7, 2.5]], width: .75 },
    { pts: [[.15, 1.7], [2.4, 1.2], [4.8, .8]], width: .75 },
    { pts: [[3.6, 1.1], [5.2, 2.8], [6.2, 3.9]], width: .7 },
    { pts: [[-2.6, 2.2], [-4.6, .6], [-5.9, -.4]], width: .7 },
    { pts: [[-.1, 3.4], [.6, 3.6]], width: .7 },
  ],
  hedges: [
    { from: [-9.3, -2], to: [-1.95, -2], role: 'shrub.round', scale: [.46, .56], spacing: .78 },
    { from: [1.95, -2], to: [9.3, -2], role: 'shrub.round', scale: [.46, .56], spacing: .78 },
  ],
  landmarks: [
    { role: 'tree.twisted', variant: 0, at: [-5.2, -7.0], scale: .3 },
    { role: 'tree.blossom', variant: 0, at: [-6.8, 5.6], scale: .5 },
    { role: 'tree.blossom', variant: 1, at: [7.0, -4.3], scale: .47 },
    { role: 'tree.blossom', variant: 2, at: [-7.4, -3.7], scale: .45 },
    { role: 'tree.blossom', variant: 1, at: [7.2, 6.1], scale: .43 },
    { role: 'tree.lilac', variant: 0, at: [-8.3, 1.4], scale: .36 },
    { role: 'tree.broadleaf', variant: 4, at: [4.8, -7.4], scale: .4 },
    { role: 'rock.boulder', variant: 0, at: [8.3, 1.0], scale: .32, fade: false, blockCamera: true },
    { role: 'rock.boulder', variant: 2, at: [-3.9, -8.2], scale: .28, fade: false, blockCamera: true },
    { role: 'shrub.flowering', at: [-5.7, 4.0], scale: .42, fade: false },
    { role: 'shrub.flowering', at: [6.0, 2.7], scale: .4, fade: false },
    { role: 'shrub.flowering', at: [3.1, 6.7], scale: .38, fade: false },
    { role: 'shrub.flowering', at: [-2.9, 6.6], scale: .4, fade: false },
    { role: 'shrub.flowering', at: [2.0, -7.7], scale: .36, fade: false },
    { role: 'shrub.flowering', at: [-2.0, -7.7], scale: .36, fade: false },
  ],
  scatter: [
    { role: 'grass.tuft', density: .7, scale: [.2, .34], spacing: .32, variants: [0, 0, 1, 2] },
    { role: 'plant.clover', density: .12, scale: [.26, .38], spacing: .5 },
    { role: 'flower.single', density: .1, scale: [.18, .26], spacing: .5 },
    { role: 'flower.cluster', density: .07, scale: [.18, .26], spacing: .9 },
    { role: 'plant.ground', density: .05, scale: [.35, .5], spacing: .8 },
    { role: 'plant.fern', density: .09, scale: [.28, .4], spacing: .9, region: { kind: 'disc', r: 9.5, r0: 7.3 } },
    { role: 'pebble', density: .4, scale: [.55, 1.0], spacing: .28, onPathEdge: true },
    { role: 'petal.scatter', density: .3, scale: [.32, .48], spacing: .3, pathClear: -1, region: { kind: 'around', placements: 'landmarks', r: 2.2 } },
    { role: 'mushroom', density: .05, scale: [.22, .32], spacing: .6, region: { kind: 'around', placements: 'landmarks', r: 1.6 } },
  ],
};

// the goal arrow on the isle (task P1-X, blind run 50: "ugh the goal arrow keeps flipping me around. back at the cliff again"):
// it keeps the board it points at until that board is read (or taken), or until another is this many metres nearer to Zip
export const BLOSSOM_ARROW = { keepM: 4 };
// (task P1-Y, blind runs 49-51: "I kept walking past signs", "I kept looping back to the keeper's notice") a board counts as
// read once its text has been up this many seconds with Zip in its reach, or at any press (a tap, a touch, a key) while it is up
export const BOARD_READ = { secs: .5 };
// walking help toward an unread board (after "Turn toward the goal", or the stick held toward it from within nearM m, within
// coneDeg of it): Zip eases to a stop standM m from it over the last easeM m, facing it, and stands there holdS s while the same
// push is held (its text is up: it is read meanwhile); a new push walks on at once, and he is never stopped twice at one board
// (task P1-Y, 12 Dec, Desmic: "all things should feel as part of the game": no counter on the screen) how many notes, which are
// read and where the rest stand is told on the isle itself: each board's light has its own colour (a tall shaft while unread, a
// small steady lamp once read), and the Gate's arch carries a lamp of each colour (dim: unread; lit: read; large and pulsing:
// in the satchel). `lamps`: radius of the arc over the arch (m), its centre's height, the lamps' size
export const BOARD_LIGHT = {
  hue: { mira: '#ff8fc0', poster: '#ffa25e', warden: '#b49cff', keeper: '#6fe0b8', ferry: '#7cc2ff', gossip: '#d4f27a' } as Record<string, string>,
  readGlow: { opacity: .55, scale: .75 },
  lamps: { r: 2.05, y: 1.25, size: .15, from: 155, to: 25 },
};
// (task P1-Y3, blind run 53: three 5 s pushes after "Turn toward the goal" carried her past the Gate's talking stone, east to
// west and back, "I got lost behind a hedge and kept spinning around") with two notes in the satchel, walking help eases Zip to a
// stop at the Gate's stone the same way, and holds him there longer while the same push is held (its button is up meanwhile)
export const GATE_STOP = { nearM: 4.5, coneDeg: 40, standM: .85, easeM: 1.5, holdS: 2.5 };
export const BOARD_STOP = { nearM: 3, coneDeg: 35, standM: .95, easeM: 1.2, holdS: .6 };
