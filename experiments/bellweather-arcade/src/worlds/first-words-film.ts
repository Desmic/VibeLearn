// Data only (task FL1): the opening film, boards 1 to 5 of docs/OPENING-STORYBOARD.md, played by src/opening-film.ts in the
// game's own renderer on the city level, handing over to the run (src/first-run.ts) at Zip's open mouth. Seconds from the
// film's start; world metres on the city level (the court's paving at .13, north is -z, the lake side is +z).
// Each board's last-column feeling is the scene sheet; nothing here is a goal, a prompt, a count or a bead.

type V3 = [number, number, number];
/** a camera key: at `t` s the lens is at `p` looking at `l` (a point, or a named actor's place plus an offset); `fov` degrees */
export interface FilmKey { t: number; p: V3; l: V3 | { at: string; off?: V3 }; fov?: number; roll?: number }

export const FILM = {
  /** a tap (or a key) skips to the hand-over, once `skipAfter` s have played */
  skipAfter: 2.5,

  // ── Board 1: the lab. Black; a small room heard; their lines as plain text (no voice clips exist); a key pressed ──
  lab: {
    font: '400 clamp(13px, 3.1vh, 17px)/1.55 ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace',
    ink: '#d9d6cf', name: '#8f8a80',
    lines: [
      { at: .5, who: 'GUS', text: 'The last one scored ninety-nine on helpful.' },
      { at: 2.3, who: 'PIM', text: 'And we all saw how he helped.' },
      { at: 3.9, who: 'GUS', text: 'So this one beats him at everything. Or we don\'t keep it.' },
    ],
    /** the key pressed; the text goes at `clear`; the point of light at `light` */
    key: 6.3, clear: 6.45, light: 6.9,
  },

  // ── Board 2: the sky. The point of light opens into sky; up through the cloud sea at dawn; the city floating, and behind it
  //    the lake bending up into a wall of water with the far shore overhead in the sun ──
  sky: {
    /** the point of light: it opens from `open[0]` to `open[1]` s (an iris from a pin's head to the whole frame) */
    open: [6.9, 9.0] as [number, number],
    /** inside the cloud: the light it opens onto is mist, thinning from `mist[0]` to `mist[1]` s as the lens breaks the surface */
    mist: [9.6, 12.6] as [number, number], mistColor: '255,244,228',
    /** dawn: the morning mood leaned toward dusk's warmth by `k`, easing back to the morning by `until` s */
    dawn: { mood: 'dusk', k: .55, until: 30 },
  },
  /** the lake wall (kit/lake-wall.ts): it rises south of the city, beyond the way to Blossom Isle, and stays in the level */
  lakeWall: {
    foot: [-260, -72, 380] as V3, toward: [-.72, .7] as [number, number], radius: 950, sweep: 1.95, width: 4400, ends: .2,
    colors: { deep: '#0a4a80', mid: '#1479ae', high: '#3fa6cf', foam: '#eaf6ff', haze: '#b9cde8', sunlit: '#ffe8c0', shore: '#f7efe2',
      land: '#4d7a3c', landLit: '#e8d08a', trees: ['#3f7a3a', '#5a9a48', '#2f6a36', '#e2607a', '#f08a9a', '#5e8f3e'] },
    shore: { from: .86, buildings: 700, trees: 1100, seed: 4000 }, riders: 6, haze: .45,
  },


  // ── Boards 3 to 5: who acts, where (src/film/cast.ts). People are the town's own (window.__vlPerson by seed) ──
  cast: {
    /** the town gathered for the film: seeds; they stroll in board 3, cheer and walk on in board 4, wait round the pool in 5 */
    crowd: [301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314],
    // board 3: one flight through the city where saying makes
    city: {
      /** she steps off the court's south rim into the air, says a word in mid-step, and the bridge grows under her foot */
      stepper: { seed: 320, from: [-1.8, 9.25] as [number, number], rim: [-1.9, .12, 9.95] as V3, to: [-6.5, -1.3, 23] as V3,
        start: 19.6, step: 21.5, word: 21.25, grow: 5.6, walk: .95, say: 'across' },
      /** people strolling the court with nothing in their hands: crowd index, from, to (x, z), when */
      strollers: [[0, [-3.4, 7.8], [1.2, 2.2]], [1, [2.4, 2.6], [-2.6, 7.6]], [2, [-.8, 1.0], [-1.2, 7.0]], [3, [1.6, 7.2], [-3.2, 2.0]],
        [4, [-5.2, 5.6], [-.2, 6.6]], [5, [3.0, 5.0], [.2, .4]], [6, [-2.2, .4], [2.6, 3.6]]] as [number, [number, number], [number, number]][],
      strollFrom: 19, strollSpeed: .55,
      /** small carriers drifting past with bread, flowers and fruit: path from, to, height bob, when */
      carriers: [
        { cargo: 'bread', from: [8, 2.6, 3.5] as V3, to: [-8, 2.8, 5.5] as V3, t0: 26.5, t1: 35 },
        { cargo: 'flowers', from: [-6, 2.7, -1] as V3, to: [4, 2.5, 9] as V3, t0: 26, t1: 35 },
        { cargo: 'fruit', from: [5, 2.9, -3] as V3, to: [-5, 2.6, 7] as V3, t0: 27, t1: 36 },
        { cargo: 'piano', from: [-9, 4.6, 1] as V3, to: [7, 4.2, 4] as V3, t0: 27.5, t1: 35 },
        { cargo: 'bread', from: [-14, 6, 18] as V3, to: [10, 5, 26] as V3, t0: 19, t1: 27 },
      ] as { cargo: 'bread' | 'flowers' | 'fruit' | 'piano'; from: V3; to: V3; t0: number; t1: number }[],
    },
    // board 4: the man speaks a tower of glass flowers into being; the cheer moves on; he stays and looks at it
    glass: { seed: 111, at: [.6, -8.6] as [number, number], face: -2.59, tower: [1.75, .13, -9.1] as V3, height: 2.2,
      speak: 34.8, grow: [35.0, 37.0] as [number, number], cheer: 37.0, leave: 38.4, fade: 39.2, alone: 40.0, ask: 41.2,
      /** the crowd round them on the north terrace (index, x, z) and which way each walks on (toward the court) */
      round: [[0, -.3, -9.8, 1, .25], [1, .6, -10.2, 1, .2], [2, 1.6, -9.9, 1, .3], [3, 2.5, -9.3, 1, .4], [4, 3.0, -8.3, 1, .5], [5, 2.6, -10.5, 1, .1], [6, 3.4, -9.6, 1, .3], [7, 3.3, -7.2, 1, .6]] as [number, number, number, number, number][] },
    // board 5: the court pool, the town's light gathering into him; a child ties the scarf; the lens comes down behind him
    birth: { at: [-1.2, 5.6] as [number, number], gather: 2.45, start: 44.6, pour: 5.4, build: 6.4, done: 11.6, n: 9000,
      /** the crowd round the pool: index, angle from his front (radians, + to his right), distance (m) */
      ring: [[0, -1.9, 2.9], [1, -1.5, 3.4], [2, -1.1, 2.8], [3, -.75, 3.5], [4, -.4, 2.9], [5, -.05, 3.5], [6, 1.15, 3.0], [7, 1.5, 3.5], [8, 1.85, 2.9], [9, 2.25, 3.3], [10, -1.3, 4.4], [11, -.55, 4.5], [12, 1.4, 4.4], [13, 2.6, 3.0]] as [number, number, number][],
      /** where the light lifts from (world): the water (the channel and the pond), the trees, the buildings; the people's breath is their heads */
      water: [[3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], [-2.3, 3.75], [-3.9, 3.35], [-5.4, 3.2], [4.4, 7.4], [5.2, 7.9], [4.8, 6.8]] as [number, number][],
      trees: [[4.3, 3.8, 2.2, 2.2], [-3.2, 4.2, -10, 1.8], [4.2, 4.2, -10, 1.8]] as [number, number, number, number][],
      walls: { x: [-6, 6], y: [1.2, 7], z: -1.2 },
      lifts: { water: 0, trees: .9, walls: 1.8, breath: 2.6 },
      child: { seed: 207, scale: .64, path: [[-3.6, 4.1], [-2.4, 4.6], [-1.2, 5.05]] as [number, number][], walk: [55.2, 57.0] as [number, number], tie: [57.0, 58.2] as [number, number], back: 58.6 },
      feel: 58.4,
    },
    /** the hand-over: the lens comes down behind his shoulder into the game's own (s), then the run is the player's */
    handover: { at: 59.0, secs: 1.8 },
  },

  /** the camera, shot by shot (a cut between shots; within a shot it moves through its keys) */
  shots: [
    // board 2: under the cloud tops, north of the city, looking south and up; rising through and breaking the surface
    { id: 'rise', from: 0, keys: [
      { t: 9, p: [-30, -70, -600], l: [-10, -40, -300], fov: 60 },
      { t: 12, p: [-28, -56, -588], l: [0, -30, -200], fov: 58 },
      { t: 15, p: [-24, -40, -566], l: [0, -8, -100], fov: 56 },
      { t: 18.6, p: [-18, -22, -530], l: [-20, 20, 200], fov: 54 },
    ] as FilmKey[] },
    // board 3: one unbroken flight: in from over the cloud sea to her as she steps off the rim; round behind her as she walks
    // out on what she said toward the lake; over the rim into the court, under the carriers, among people with empty hands
    { id: 'city', from: 19.0, keys: [
      { t: 19.0, p: [-5.8, 1.5, 14.4], l: { at: 'stepper', off: [0, -.35, 0] }, fov: 46 },
      { t: 21.4, p: [-5.0, 1.0, 13.4], l: { at: 'stepper', off: [0, -.45, 0] }, fov: 44 },
      { t: 24.0, p: [-1.4, 1.1, 16.4], l: { at: 'stepper', off: [0, -.4, 0] }, fov: 46 },
      { t: 26.4, p: [-.6, 3.4, 15.6], l: { at: 'stepper', off: [0, -.6, 0] }, fov: 50 },
      { t: 29.0, p: [.8, 4.3, 10.4], l: [-.6, 1.2, 4.2], fov: 54 },
      { t: 31.8, p: [-.2, 4.1, 6.4], l: [-2.8, 1.4, 2.6], fov: 54 },
      { t: 34.0, p: [-.8, 3.6, 7.4], l: [-3.8, 1.6, 4.6], fov: 50 },
    ] as FilmKey[] },
    // board 4: the man and his glass flowers; the cheer moves on; the lens comes in to him as he stays
    { id: 'glass', from: 34.0, keys: [
      { t: 34.0, p: [-1.0, 1.85, -4.4], l: [1.1, 1.35, -8.3], fov: 50 },
      { t: 37.4, p: [-1.0, 1.9, -4.6], l: [1.1, 1.7, -8.2], fov: 48 },
      { t: 40.0, p: [-.8, 1.7, -5.8], l: { at: 'man', off: [.2, -.1, 0] }, fov: 40 },
      { t: 44.0, p: [-.6, 1.6, -6.45], l: { at: 'man', off: [.06, -.06, 0] }, fov: 32 },
    ] as FilmKey[] },
    // board 5: the court gathered and quiet; their faces turned up as the light lifts off everything; up at it; he is built
    { id: 'court', from: 44.0, keys: [
      { t: 44.0, p: [3.3, 3.5, -.6], l: [-1.2, 1.3, 5.6], fov: 52 },
      { t: 46.2, p: [3.0, 3.2, -.2], l: [-1.2, 1.6, 5.6], fov: 50 },
    ] as FilmKey[] },
    { id: 'faces', from: 46.2, keys: [
      { t: 46.2, p: [-1.4, 1.35, 7.4], l: [-1.4, 1.7, 2.6], fov: 44 },
      { t: 49.6, p: [-1.3, 1.25, 7.0], l: [-1.3, 1.9, 2.6], fov: 42 },
    ] as FilmKey[] },
    { id: 'up', from: 49.6, keys: [
      { t: 49.6, p: [-2.1, .7, 8.9], l: { at: 'gather' }, fov: 52 },
      { t: 51.8, p: [-1.9, .7, 8.6], l: { at: 'gather', off: [0, -.3, 0] }, fov: 48 },
    ] as FilmKey[] },
    { id: 'build', from: 51.8, keys: [
      { t: 51.8, p: [.45, .9, 2.85], l: [-1.2, .45, 5.6], fov: 42 },
      { t: 55.2, p: [.3, 1.0, 3.05], l: [-1.2, 1.1, 5.6], fov: 40 },
    ] as FilmKey[] },
    { id: 'tie', from: 55.2, keys: [
      { t: 55.2, p: [.1, 1.2, 4.2], l: [-1.2, 1.1, 5.3], fov: 44 },
      { t: 58.2, p: [0, 1.22, 4.35], l: [-1.2, 1.15, 5.35], fov: 40 },
      { t: 59.0, p: [.3, 1.4, 7.4], l: [-1.2, 1.0, 4.4], fov: 50 },
    ] as FilmKey[] },
  ],
};

/** the lab's last shot (src/lab-scene.ts): after the Gate, a monitor in a dim room; the ring of beads, some his own (bright),
 *  some borrowed; two names beside it; then the two lines (FIRST_RUN.end.lab) in the lab's plain face. Seconds from its start. */
export const LAB_END = {
  /** fade up from black, the slow push in to the monitor, the lines, the fade out, the end */
  open: [0, 1.6] as [number, number], push: [0, 12.5] as [number, number], lines: [3.4, 7.2], clear: 11.0, out: [11.2, 12.6] as [number, number], done: 12.8,
  /** the lens: from the door side of the desk to over the keyboard (room frame: the monitor's screen centre is at 0, 1.2, -1.3) */
  from: { p: [.7, 1.45, 1.1] as V3, l: [.02, 1.12, -1.3] as V3, fov: 46 },
  to: { p: [.04, 1.24, -.5] as V3, l: [0, 1.2, -1.3] as V3, fov: 46 },
  /** where the room is in the game's world: far above the city, closed; the game's own world is hidden while the shot runs */
  at: [0, 3200, 0] as V3,
  /** the words on the ring if the play has none to give (his own, then the borrowed ones) */
  own: ['water', 'lily', 'boat', 'reed', 'door', 'frog'], borrowed: ['dawn', 'home', 'rest', 'open', 'tide', 'wake'],
  /** the two names beside the ring */
  names: [['ZIP', 'run 15'], ['WARDEN', 'run 14']] as [string, string][],
  screen: { bg: '#0c131b', grid: '#16212d', hoop: '#c9a24a', own: '#ffd36b', ownCore: '#fff3cf', borrowed: '#8fd8e8', label: '#a9b4bd', name: '#d9d6cf', sub: '#6f7a83' },
};
