// Data only (task FL1): the opening film, boards 1 to 5 of docs/OPENING-STORYBOARD.md, played by src/opening-film.ts in the
// game's own renderer on the city level, handing over to the run (src/first-run.ts) at Zip's open mouth. Seconds from the
// film's start; world metres on the city level (the court's paving at .13, north is -z, the lake side is +z).
// Each board's last-column feeling is the scene sheet; nothing here is a goal, a prompt, a count or a bead.

type V3 = [number, number, number];
/** a camera key: at `t` s the lens is at `p` looking at `l` (a point, or a named actor's place plus an offset); `fov` degrees */
export interface FilmKey { t: number; p: V3 | { at: string; off?: V3 }; l: V3 | { at: string; off?: V3 }; fov?: number; roll?: number }

export const FILM = {
  /** a tap (or a key) skips to the hand-over, once `skipAfter` s have played */
  skipAfter: 2.5,
  /** how much louder the film's own sounds are than their cues say (film/film-sound.ts), dB: the voices, the wind, the keys; and the blow in the paving, which was already as loud as the morning after it. `hold`: the voices of the stars let go this long before it lands (s): the film holds its breath */   // (task MU1, W1225-SUP-01)
  sound: { lift: 10, strike: 6, hold: .5 },   // (task MU1, W1225-SUP-01)

  // ── Board 1: the lab. Black; a small room heard; their lines as plain text (no voice clips exist); a key pressed ──
  lab: {
    font: '400 clamp(13px, 2.45vh, 28px)/1.55 ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace',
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
    // (FL2 second pass: dusk at .55 brought its violet zenith, stars and aurora; painting 34's morning breaking is the
    // afternoon's low gold sun and warm cloud at full, easing to the plain morning by the time the court is reached)
    dawn: { mood: 'afternoon', k: 1, until: 20 },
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
      // (FL2) from the court's east rim, south of the rail, out over the lake toward the wall of water (the truer picture since
      // the place was rebuilt round the wall: south of the court is the old city's towers over cloud)
      stepper: { seed: 320, from: [7.3, 8.7] as [number, number], rim: [9.15, .12, 8.35] as V3, /** (FL2) where the word is held toward: the lens of her close shot */ lens: [11, 1.6, 6.7] as V3, /** and to the side (x, z), clear of the pole */ holdSide: [-.31, -.33] as [number, number], to: [23.5, -1.7, 10.8] as V3,
        start: 19.6, step: 21.5, word: 21.25, grow: 12.9 /* (task FM1, V1-24: was 5.6: she was at its end by 27 s and stood there; she walks on until the cut now) */, walk: .95, say: 'across' },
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
        { cargo: 'bread', from: [15, 5.2, 1.5] as V3, to: [12.5, 4.4, 21] as V3, t0: 21.5, t1: 29.5 },
      ] as { cargo: 'bread' | 'flowers' | 'fruit' | 'piano'; from: V3; to: V3; t0: number; t1: number }[],
    },
    // board 4: the man speaks a tower of glass flowers into being; the cheer moves on; he stays and looks at it
    // (FL2) re-blocked for his face: the lens is south-west of him; the tower stands at his front-left, toward the lens's right,
    // so when he looks at it the lens has three-quarters of his face; taller than him and clear glass (painting sheet 50: the
    // lilies over his head); the crowd cheers on its far side and walks off west behind him (the sheet: they go, he stays)
    glass: { seed: 111, at: [.6, -8.6] as [number, number], face: -2.59, tower: [2.4, .13, -8.15] as V3, height: 3.7, scale: 1,   // (task FM1, V1-04, V1-05: was [1.75, .13, -7.05], 3.1, .6: it stood between the lens and the people. They stand round it now, the crown over their heads)
      speak: 34.8, grow: [35.0, 37.0] as [number, number], cheer: 37.0, leave: 38.4, fade: 39.2, alone: 40.0, ask: 41.2,
      /** the crowd round the tower on the north terrace (index, x, z) and which way each walks on (west, behind him) */
      round: [[0, 1.42, -9.3, -1, -.15], [1, 3.3, -9.5, -1, -.15], [2, 2.3, -9.95, -1, -.05], [3, 4.0, -8.85, -1, -.35], [4, -.45, -9.6, -1, -.05], [5, .95, -10.2, -1, 0], [6, 2.95, -10.35, -1, 0], [7, -1.2, -9.1, -1, .05]] as [number, number, number, number, number][],
      /** (task FM1, V1-09) before he speaks they are with one another: who is turned to whom (indexes into `round`), and what each has to do with their arms until the wonder is there */
      pairs: [[0, 5], [1, 3], [2, 6], [4, 7]] as [number, number][], turn: { from: 34.75, step: .09, secs: .55 },
      /** where they have gone when he watches them go (world x, y, z) */
      gone: [-3.6, 1.5, -10.4] as V3 },
    // (task HA1, 23 Dec) board 5: the arrival. The town waits by the pool. The day goes out of the place and its stars come out; the stars
    // come loose. They fall as rivers, out of the sky and off the wall of water, and the light of the court's own water, trees, walls and
    // breath goes up to meet them; one turning column comes down on the paving. Silence. The ground answers in a ring, plate by
    // plate; the town leans back from it. Where it struck somebody is kneeling, and is still being made. The day comes back as he stands.
    birth: { at: [-1.2, 5.6] as [number, number], start: 44.0,
      /** the column strikes; the last of it is down; he is whole (his own motes are home: `__vlZipV3.gather` runs from land to made) */
      land: 50.4, last: 51.9, made: 54.0, from: 7,
      /** the light: the day leaned to `mood` by `k` over `falls` s (film time), held, and given back over `back`; `low`: the lens stopped down too */
      light: { mood: 'dusk', k: .9, falls: [43.6, 46.4] as [number, number], back: [52.5, 55.1] as [number, number], low: .6 },
      /** the rivers: where their motes wait (world), what they bend past, how loose they hang there, colour, share */
      rivers: [
        { from: [150, 84, -24] as V3, by: [[74, 66, -58], [10, 30, -22]] as [V3, V3], loose: 26, color: '#ffd9a0', share: .4 },
        { from: [120, 16, 40] as V3, by: [[80, 44, -10], [26, 10, 14]] as [V3, V3], loose: 18, color: '#7fe6e0', share: .34 },
        { from: [-20, 64, -120] as V3, by: [[34, 58, -74], [-4, 22, -20]] as [V3, V3], loose: 22, color: '#ffc0b0', share: .14 },
      ],
      motes: { high: 46000, medium: 24000, low: 11000, size: .05, join: 11, wide: [2.6, .5] as [number, number], shown: 44.3, leave: 45.5, rise: .12, riseColor: '#ffeccb' },
      /** (task HA1, HA1-R16) the face of somebody it strikes near: the mouth open, the brows up, the eyes wide, the painted smile taken out */
      struck: { open: 1, browUp: 1, browSad: .3, smile: -.45, blink: -.4 },
      /** the ripple in the paving: how far (m), its plates' size and how high they stand (task HA1, HA1-R33) */
      ripple: { radius: 9.5, cell: .19, height: .17, stone: '#d9c3a4', light: '#ffe2a8' },
      /** the crowd round the pool: index, angle from his front (radians, + to his right), distance (m) */
      ring: [[0, -1.9, 2.9], [1, -1.5, 3.4], [2, -1.1, 2.8], [3, -.75, 3.5], [4, -.4, 2.9], [5, -.05, 3.5], [6, 1.15, 3.0], [7, 1.5, 3.5], [8, 2.12, 3.9], [9, 2.42, 3.1] /* (task FM1, V1-32: 8 was at 1.85, 2.9 and 9 at 2.25, 3.3: 8 stood exactly behind his head in his first portrait) */, [10, -1.3, 4.4], [11, -.55, 4.5], [12, 1.4, 4.4], [13, 2.6, 3.0]] as [number, number, number][],
      /** where the court's own light lifts from (world): the water (the channel and the pond), the trees, the buildings; the people's breath is their heads */
      water: [[3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], [-2.3, 3.75], [-3.9, 3.35], [-5.4, 3.2], [4.4, 7.4], [5.2, 7.9], [4.8, 6.8]] as [number, number][],
      trees: [[4.3, 3.8, 2.2, 2.2], [-3.2, 4.2, -10, 1.8], [4.2, 4.2, -10, 1.8]] as [number, number, number, number][],
      walls: { x: [-6, 6], y: [1.2, 7], z: -1.2 },
      // (FL2) the tie a beat later, after his eyes have opened: she crosses while the lens is on his face, ties it, laughs, steps
      // back; he stands still and looks down at her, smiles at her laugh, then looks up and out at the place
      child: { seed: 207, scale: .64, path: [[-3.6, 4.1], [-2.4, 4.6], [-1.2, 5.25]] as [number, number][], walk: [56.4, 58.3] as [number, number], tie: [58.35, 60.0] as [number, number], back: 60.35, after: [-.2, 6.15] as [number, number],   // (task HA1, HA1-R17: the shot opens on her last steps with it; HA1-R26: where she stands from the last cut on)
        /** (task HA1, HA1-R2) his scarf is hers until then: how she holds it (shares of her shoulders' height: to each side, up, before her), when it is laid to his throat and wound round */
        gift: { hold: [.13, .8, .3] as V3, lay: [58.5, 59.0] as [number, number], wind: [58.7, 59.8] as [number, number], drawn: [59.75, 60.05] as [number, number] } },   // (task HA1, HA1-R17)
      /** (FL2) his eyes: shut while he is made, opening from `open` over `opening` s; the long breath and the look round (`breath`);
       *  at the tie he looks down at her, smiles at her laugh (`smile`), and looks up and out at the place (`out`) */
      eyes: { open: 56.3, opening: .9 }, turn: { land: 2.35, from: 55.0, to: 57.8, yaw: 1.4 }, breath: 57.0, smile: 59.85, out: 60.7,   // (task HA1, HA1-R17)
    },
    /** the hand-over: the lens comes down behind his shoulder into the game's own (s), then the run is the player's */
    handover: { at: 61.2, secs: 2.2 },   // (task HA1: was 62.6 and 2.4)
  },

  /** the camera, shot by shot (a cut between shots; within a shot it moves through its keys) */
  shots: [
    // board 2 (FL2): up through the cloud sea south of the court, looking north: the surface breaks on the court's rock ahead,
    // the lake opening on the right with its boats far below, the wall of water rising out of it and bending overhead with the
    // town on it, the hanging isles; then up over the court's south rim to the garden and the great red tree
    { id: 'rise', from: 0, keys: [
      // (west of the south rock under the court (city-underside-b at z 48) and south of the south-west isle)
      // (task FM1, V1-11, V1-12, V1-13, V1-14) the lens began 16 m inside the cloud sea (its top is at -60), where the sea draws its own horizon over the sky, speckled and with a hard edge: it starts just above it now
      { t: 9, p: [-30, -54.5, 150], l: [-6, -29, 60], fov: 62 },   // (task FM1: was y -76, look y -50)
      { t: 12.6, p: [-29, -47, 124], l: [4, -18, 30], fov: 58 },   // (task FM1: was y -62, look y -24)
      { t: 15.8, p: [-36, -22, 82], l: [0, 8, 0], fov: 56 },
      { t: 17.6, p: [-27, 9, 54], l: [-2, 4, 0], fov: 53 },
      { t: 19.0, p: [-4.5, 7.5, 31], l: [-1, 2.4, 2], fov: 50 },
    ] as FilmKey[] },
    // board 3: one unbroken flight: in from over the cloud sea to her as she steps off the rim; round behind her as she walks
    // out on what she said toward the lake; over the rim into the court, under the carriers, among people with empty hands
    // (FL2) she walks to the east rim with the wall of water behind; the lens comes round in front of her, close on her face as
    // the word leaves her mouth; then back and out over the drop as the bridge grows under her and she walks out toward the wall
    { id: 'city', from: 19.0, keys: [
      { t: 19.0, p: [12.35, 1.66, 10.25], l: { at: 'stepper', off: [0, -.3, 0] }, fov: 46 },
      // (FL2 third pass) from out over the lake, east-south-east of her, looking back west: the court's garden and the great
      // tree behind her (it was the old isle with the hexagons, south-west); the word is placed from the frame (cast.aim)
      { t: 20.15, p: [11.45, 1.62, 9.9], l: { at: 'stepper', off: [0, -.05, 0] }, fov: 36 },
      { t: 21.95, p: [11.25, 1.58, 10.15], l: { at: 'stepper', off: [0, -.1, 0] }, fov: 38 },
      { t: 23.65, p: [11.6, 2.55, 13.4], l: { at: 'stepper', off: [0, -.3, 0] }, fov: 42 },
      { t: 26.25, p: [9.2, 2.8, 15.4], l: { at: 'stepper', off: [0, -.5, 0] }, fov: 46 },
      { t: 28.6, p: [8.0, 2.6, 14.4], l: [19, -.5, 10], fov: 50 },
    ] as FilmKey[] },
    // back in the court: the carriers drifting over people with empty hands
    { id: 'court3', from: 28.6, keys: [
      // (FL2 second pass) at eye height among them, looking out east: she, far out on what her word made, is the one subject;
      // the court's people and the carriers are the depth between
      { t: 28.6, p: [7.5, 1.95, 11.6], l: { at: 'stepper', off: [0, -.3, 0] }, fov: 40 },
      { t: 34.0, p: [9.5, 1.85, 11.3], l: { at: 'stepper', off: [0, -.3, 0] }, fov: 24 },
    ] as FilmKey[] },
    // board 4: the man and his glass flowers; the cheer moves on; the lens comes in to him as he stays
    { id: 'glass', from: 34.0, keys: [
      { t: 34.0, p: [-.42, 1.65, -5.12], l: [1.22, 1.31, -7.95], fov: 55 },
      { t: 35.1, p: [-.4, 1.62, -5.14], l: [1.3, 1.42, -7.95], fov: 55 },   // (task FM1, V1-04, V1-05: the lens lifts with it as it grows)
      { t: 36.9, p: [-.32, 1.5, -5.2], l: [1.42, 2.2, -7.95], fov: 56 },   // (task FM1)
      { t: 37.85, p: [-.26, 1.5, -5.24], l: [1.42, 2.22, -7.95], fov: 56 },   // (task FM1: was l y 1.55, fov 51)
      // (FL2) the reverse: the lens stands beside the tower, his face turned toward it and lit by it; the tower itself out of frame
      { t: 39.85, p: [.95, 1.66, -6.55], l: { at: 'man', off: [0, -.05, 0] }, fov: 36 },
      { t: 44.0, p: [.7, 1.64, -7.2], l: { at: 'man', off: [0, -.04, 0] }, fov: 28 },
    ] as FilmKey[] },
    // (task HA1) board 5. Among them, at their height: the light goes, they look up
    { id: 'wait', from: 44.0, keys: [
      { t: 44.0, p: [-1.4, 1.35, 7.4], l: [-1.4, 1.7, 2.6], fov: 44 },
      { t: 45.2, p: [-1.35, 1.42, 7.3], l: [-1.2, 1.95, 2.6], fov: 44 },   // (task FM1, V1-26: was y 1.3)
      { t: 47.0, p: [-1.3, 1.95, 6.9], l: [1.5, 6.0, 2.4], fov: 58 },   // (task FM1, V1-26: was [-1.3, 1.05, 7.1], l [.6, 5.6, 2.6]: the lens rises past their heads into the falling light; from below, the tops of three heads were cut along the edge)
    ] as FilmKey[] },
    // from far out and high: the whole isle small under it; the lens sinks as it falls
    { id: 'fall', from: 47.0, keys: [
      { t: 47.0, p: [-15.5, 10.5, 15.5], l: [1, 10, 3], fov: 64 },
      { t: 48.6, p: [-14.5, 8.6, 14.8], l: [0, 6.5, 3.5], fov: 62 },
      { t: 49.9, p: [-13.2, 7, 14], l: [-.8, 2.6, 4.8], fov: 56 },
    ] as FilmKey[] },
    // on the paving: it strikes, the ring comes at the lens and goes under it; somebody is kneeling there; the lens goes to him
    { id: 'land', from: 49.9, keys: [
      { t: 49.9, p: [-2.75, .42, 9.6], l: [-1.0, 1.75, 5.2], fov: 54 },
      { t: 50.9, p: [-2.72, .42, 9.5], l: [-1.1, 1.0, 5.4], fov: 52 },
      { t: 52.4, p: [-2.25, .55, 8.35], l: [-1.2, .74, 5.6], fov: 42 },
      { t: 55.0, p: [-2.0, .85, 7.55], l: [-1.2, 1.08, 5.6], fov: 42 },
    ] as FilmKey[] },
    // (FL2) his face, close, from in front: shut, a breath, the lids open, wonder (the lens anchored to his eyes)
    { id: 'eyes', from: 55.0, keys: [
      // (FL2 second pass) he stands turned west for this shot (birth.turn), the lens west of him: the wall of water behind his head
      { t: 55.0, p: { at: 'zipEyes', off: [-1.18, .03, -.24] }, l: { at: 'zipEyes', off: [0, -.02, 0] }, fov: 30 },
      { t: 57.8, /* (task HA1, HA1-R17: was 58.2) */ p: { at: 'zipEyes', off: [-.77, 0, -.16] }, l: { at: 'zipEyes', off: [0, -.03, 0] }, fov: 26 },
    ] as FilmKey[] },
    // (FL2) the tie, side on from his right: her hands up at his neck, him still, looking down at her; the hand-over then takes
    // the lens round behind his shoulder
    { id: 'tie', from: 57.8, /* (task HA1) */ keys: [
      // (in front of him and to his side, his head and her hands at his neck in one frame; he faces north)
      // (FL2 third pass: panned a little left and closer, the old isle at the right edge out of frame)
      { t: 57.8, p: { at: 'zipEyes', off: [-2.2, -.24, -.62] }, l: { at: 'zipEyes', off: [.1, -.34, -.26] }, fov: 32 },   // (task FM1, V1-33: was [-1.55, -.32, -1.65], from behind the child: her back hid the scarf and his face; from the side both faces and what passes between them are seen)
      { t: 60.0, p: { at: 'zipEyes', off: [-2.05, -.22, -.95] }, l: { at: 'zipEyes', off: [.15, -.3, -.26] }, fov: 31 },   // (task FM1)
      { t: 61.2, p: { at: 'zipEyes', off: [-1.35, -.25, -1.95] }, l: { at: 'zipEyes', off: [.3, -.25, -.28] }, fov: 30 },
    ] as FilmKey[] },
    { id: 'shore', from: 61.2, keys: [
      { t: 61.2, p: [-2.15, 1.56, 3.12], l: [-.42, 1.64, 6.5], fov: 48 },
      { t: 63.4, p: [-2.04, 1.52, 3.37], l: [-.35, 1.68, 6.5], fov: 48 },
    ] as FilmKey[] },
  ],
};

/** the lab's last shot (src/lab-scene.ts): after the Gate, a monitor in a dim room; the ring of beads, some his own (bright),
 *  some borrowed; two names beside it; then the two lines (FIRST_RUN.end.lab) in the lab's plain face. Seconds from its start. */
export const LAB_END = {
  /** fade up from black, the slow push in to the monitor, the lines, the fade out, the end */
  /* (task GT1, AV4-G03: a tighter cut; the dark at its end no longer than a breath) */ open: [0, 1.0] as [number, number], push: [0, 10.5] as [number, number], lines: [2.0, 5.6], clear: 9.0, out: [9.0, 9.6] as [number, number], done: 9.7,
  /** the lens: from the door side of the desk to over the keyboard (room frame: the monitor's screen centre is at 0, 1.2, -1.3) */
  /* (task GT1, AV4-G03: was p [.7, 1.45, 1.1]: the names too small to read, and the papers on the desk passed under the first line) */ from: { p: [.34, 1.36, .3] as V3, l: [.03, 1.23, -1.3] as V3, fov: 46 },
  /* (task GT1: was p [.04, 1.24, -.5], l [0, 1.2, -1.3]: the ring's foot and its words came down over the two lines) */ to: { p: [.04, 1.22, -.2] as V3, l: [0, 1.06, -1.3] as V3, fov: 46 },
  /** where the room is in the game's world: far above the city, closed; the game's own world is hidden while the shot runs */
  at: [0, 3200, 0] as V3,
  /** the words on the ring if the play has none to give (his own, then the borrowed ones) */
  own: ['water', 'lily', 'boat', 'reed', 'door', 'frog'], borrowed: ['dawn', 'home', 'rest', 'open', 'tide', 'wake'],
  /** the two names beside the ring */
  names: [['ZIP', 'run 15'], ['WARDEN', 'run 14']] as [string, string][],
  screen: { bg: '#0c131b', grid: '#16212d', hoop: '#c9a24a', own: '#ffd36b', ownCore: '#fff3cf', borrowed: '#8fd8e8', label: '#a9b4bd', name: '#d9d6cf', sub: '#6f7a83' },
};
