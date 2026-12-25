// (task SP1) The table the mover reads (tools/split-closure.mjs): which part every name of the two big closures goes to, which lines
// are cut by hand first, where each part is built, and the types written by hand. The core's names are listed too, so a new
// function anywhere stops the mover until somebody has said where it belongs.
const words = s => s.replace(/\/\/.*$/gm, '').trim().split(/\s+/);

const play = {
  id: 'play', file: 'city/play.ts', fn: 'buildPlay',
  toCtx: ['Phase', 'Member', 'Thing'],
  hoist: { Mods: 'making', RowPiece: 'rows' },   // types of the closure that an interface names: they stand at the top of the part's file
  splits: [
    { old: `let phase: Phase = 'all', clock = 0, lastMade: Thing | null = null, ids = 1, townT = 0;`,
      now: [`let phase: Phase = 'all', clock = 0, townT = 0;`, `let lastMade: Thing | null = null, ids = 1;`] },
    { old: `let darkMat: T.ShaderMaterial | null = null, door: T.Group | null = null, landing: T.Group | null = null;`,
      now: [`let darkMat: T.ShaderMaterial | null = null, door: T.Group | null = null;`, `let landing: T.Group | null = null;`] },
    { old: `let standY: number | null = null, heldShut = false;`, now: [`let standY: number | null = null;`, `let heldShut = false;`] },
  ],
  parts: {
    making: { file: 'city/play-making.ts', build: 'buildMaking', type: 'PlayMaking', at: 'top', header: `The play's making (split from play.ts by task SP1; first owner: SY1): what a line says (acts, modifiers, the head word), the thing it
      makes, creature or painted, the acts on it, what it eats and puzzles over.`,
      names: words(`Mods modsOf isMod isThing say lostLine saidTwo spot wrap addThing wingsOf member creatureFor makeCreature PAINTED_TAILS makePainted
        made inRow tellZip unmake startled act puzzled tickKinds lastMade ids`) },
    rides: { file: 'city/play-rides.ts', build: 'buildRides', type: 'PlayRides', at: 'top', header: `The play's rides and crossings (split from play.ts by task SP1; first owner: RD1): riding a thing, the stepping stones, the hop, the lens
      off to the side of the gap, what a thing does at a place a step at a time, the far landing.`,
      names: words(`hop stones crossing back frameCrossing tickHop riding rideShut setDown startRide endRide prevRide onIt tickRide modeOf reached
        moves tickMoves sag ensureLanding crossGap landing standY`) },
    problems: { file: 'city/play-problems.ts', build: 'buildProblems', type: 'PlayProblems', at: 'top', header: `The play's words met and open problems (split from play.ts by task SP1; first owner: PB1): the places words are met, a word heard and
      spent, the dark, the door and the gap, what a thing lacks shown on it, the bells' strikes, Mira's pages along the way.`,
      names: words(`wayPages pageDone tickWayPages spendAll BORROW_LIFE lostWord solvedAt tickLostWord meet hear flying tmp3 flyWord sources
        glowSprite litMat carrier setupSources drifts tickWordsOn folk personNear tickSources
        problems darkMat door setupProblems darkVeil doorMesh checkProblems doorShake doorOpen solvedCount
        struckAt struck mayStrike strikeShut leftIn shining strikeOpen missing solve tickProblems heldShut
        flares flare besideSigns tickFlares topOf`) },
    loss: { file: 'city/play-loss.ts', build: 'buildLoss', type: 'PlayLoss', at: 'top', header: `The play's loss (split from play.ts by task SP1; first owner: AF1): what stops half made and goes white, what he made set aside for the
      Warden's scene, Mira's page on the ground; and, built after the row (buildShell), the Warden's shell over the court.`,
      names: words(`frozen groundPage pageMesh lose lostAt settled settledN settleAway settling settleSpot settle tickSettle whitenObj`) },
    page: { file: 'city/play-page.ts', build: 'buildPage', type: 'PlayPage', at: 'letter', header: `Mira's page in the wind (split from play.ts by task SP1; first owner: MI1): it comes loose, wanders, is chased and caught in three
      beats, and is dressed so it can be found at play distance.`,
      names: words(`pageState pageT letter pagePos pageVel pageTarget catcher missSaid loosePage chaser letGo goes checkPage CATCH
        pageS pageFlash pageLook pageAir openSky dressPage tickPage caught`) },
    guesses: { file: 'city/play-guesses.ts', build: 'buildGuesses', type: 'PlayGuesses', at: 'inwardPlace', header: `The play's guesses (split from play.ts by task SP1; first owner: IN1): the pool and the seal, his ribbon, the likely next words fanned
      round him, and the tap that takes one.`,
      names: words(`inwardPlace seal crossed ribbon RIBBON_LEN pushRibbon allEngine inward lastSentence swapAt FanItem fanGlyphs fanBeads
        ghostsOn contentOf fanItems fanHold tickFan pv onDown`),
      stmts: ['seal.ready =', 'allEngine.read(', `window.addEventListener('pointerdown', onDown`] },
    resume: { file: 'city/play-resume.ts', build: 'buildResume', type: 'PlayResume', at: `if (params.get('pf2') === 'lost')`, header: `The play's ways into the middle (split from play.ts by task SP1; first owner: SV1): F8, ?pf2 and ?pf3.`,
      names: words(`onKey`),
      stmts: [`window.addEventListener('keydown', onKey`, `if (params.get('pf2') === 'lost')`, `if (params.get('pf3') === 'inward'`, `if (params.get('pf3') === 'gap')`] },
    rows: { file: 'city/play-rows.ts', build: 'buildRows', type: 'PlayRows', at: 'pieces', header: `The play's rows of pieces (split from play.ts by task SP1; first owner: AR1): a row read and made by the play's own making, and the
      arranging game it comes from.`,
      names: words(`RowPiece readRow makeRow rowGhost pieces`),
      stmts: ['{ const G = pieces.gather', `if (new URLSearchParams(location.search).get('pieces') === '0')`] },
    shell: { file: 'city/play-loss.ts', build: 'buildShell', type: 'PlayShell', at: 'trap', header: '',
      names: words(`trap`), stmts: ['shutIn = () => trap.shut'] },
    core: {
      names: words(`signs root D space kinds allKnown fillers g fx bounds loose blocks phase clock townT things hisLine sayGen runGen shutIn barkedAt
        bark townAt town world thingOf queue later params
        view viewOff viewed canopy steps stepsAt tickView placed crowns sizeAt airy spanning shown placeAsk takeUp placeFor placeWhole isGrave placeLog noteAt settleAt makeWay gateOff gateBox measure sideOn tickPlaces
        movedAt sightAt signFaces tickSight lowK tickLow
        detail framedLetters glide MAKING glideDt castObj crowd leaveShot frameMaking bothFrom closeOnBoth standing gathering stoodAt stillAt stillFor stoodNow stoodSlow soFar warm warmFirst warmAt twin tickWarm hRay hHit hidden overStream gatherStanding tickStanding cCast cRay cBox cHit cMat Stood barred frameShots
        nearHid nearUp nearMade intoNear clearOf lensHid clearLens barsLens
        regained madeCount freeT madeAt
        dropCost dropPeak ownView ownStill ownWas ownNow ownDir tickOwnView gather known knownFor knownAt groundKnown Falling falling placing sliceEnd eyes
        rehearsed warmed swept spent debugOf placeWord tickPlacing folkGo folkSeen tickFolk folkAll folkAt low folkNext lowNext folded foldK tickFurl tickFold
        heading wordsFell nextColour dropLetters placedBy land newest sight nv nu lettersInSight freshWord
        met borrowed metCount engine canUse api lastZ hushed hushShown`),
      stmts: [`if (params.get('ag1') === 'trap')`, '(window as any).__vlPlay = api', '(window as any).__vlFilm?.attachPlayCamera', 'return api'] },
  },
  ctx: { file: 'city/play-ctx.ts', name: 'PlayCtx', core: 'PlayCore', gives: ['Source', 'Problem', 'PlaySlots'],
    header: `Types only (task SP1): what the parts of the play share. A part takes \`$: PlayCtx\`; a name that lives in another file is \`$.name\`, whatever file
      that is. Never \`const { riding } = $\` and never spread a part: that freezes a variable for good, and it type-checks.
      A member that is not \`readonly\` has a setter, because another file writes it. All others are read only here.`,
    text: `/** a place a word is met */
export interface Source { s: PlaySource; done: boolean; obj: T.Object3D | null; at: T.Vector3; word: T.Mesh | null; anim: ((t: number) => void) | null }
/** an open problem on the way */
export interface Problem { p: PlayProblem; solved: boolean; solid: unknown; vis: T.Object3D | null; stopSaid: number; k: number; how: string }
/** the slots of window.__vlPlay the parts call; the run fills them */
export interface PlaySlots {
  onPageCaught: null | ((how: string, word: string) => void); onLost: null | (() => void); onCrossed: null | (() => void); onSealOpen: null | (() => void);
  onSaid: null | ((text: string) => void); onFirstMade: null | ((at: T.Vector3) => void); onMade: null | ((at: T.Vector3) => void);
}` },
  promised: words(`say modsOf isMod isThing spot creatureFor makeCreature makePainted unmake act lastMade checkProblems checkPage solve flare meet hear flyWord
    startRide endRide riding crossGap crossed makeRow readRow loosePage lose settle trap pieces inwardPlace seal bark town later things phase clock met borrowed engine`),
  types: {
    placeFor: '(A: PlaceAsk, s: Size, p: Props, yaw?: number) => ReturnType<typeof placeInView>', api: 'PlaySlots', problems: 'Problem[]', sources: 'Source[]', puzzled: 'Map<Thing, T.Mesh>',
    solve: '(P: Problem, how: string, t: Thing, line: string) => void', stones: '(chars: string[], P: Problem) => void', reached: '(P: Problem) => boolean',
    creatureFor: '(word: string, kind: string, colour: string | null, seed: number) => LetterCreature',
  },
  patches: [],
};

const run = {
  id: 'run', file: 'first-run.ts', fn: 'buildFirstRun',
  toCtx: ['V3', 'FirstRunOpts', 'Shot'],
  hoist: {},
  splits: [
    { old: `const wAt = new T.Vector3(...S.warden), wHead = new T.Vector3(S.warden[0], S.warden[1] + H * .83, S.warden[2]), wHands = new T.Vector3();`,
      now: [`const wAt = new T.Vector3(...S.warden), wHead = new T.Vector3(S.warden[0], S.warden[1] + H * .83, S.warden[2]);`, `const wHands = new T.Vector3();`] },
    { old: `let t = 0, playT = 0, caught = false, thingsAt = 0, sceneT = -1, stepI = 0, cut = 100, shotId: string | null = null, shotT = 0;`,
      now: [`let t = 0, cut = 100;`, `let playT = 0, caught = false, thingsAt = 0;`, `let sceneT = -1, stepI = 0, shotId: string | null = null, shotT = 0;`] },
    { old: `const tmp = new T.Vector3(), tmp2 = new T.Vector3(), zipMark = new T.Vector3(), toW = new T.Vector3(), side = new T.Vector3();`,
      now: [`const tmp = new T.Vector3(), tmp2 = new T.Vector3(), toW = new T.Vector3(), side = new T.Vector3();`, `const zipMark = new T.Vector3();`] },
    { old: `let gateT = -1, asked = false, sealOpenAt = -1;`, now: [`let gateT = -1, asked = false;`, `let sealOpenAt = -1;`] },
  ],
  parts: {
    warden: { file: 'run/warden.ts', build: 'buildWarden', type: 'RunWarden', at: 'if (W) {', header: `The Warden's scene (split from first-run.ts by task SP1; first owner: AF1): his figure and the stage, Mira's dome, the words lifted off
      people, her light, the scene's shots, Mira directed, the steps, and what leaves the picture for him.`,
      names: words(`wHands placeStage handsAt D domeMat dome domeK domeTo G WT lifts heads lift liftAt tickLifts glowTex glowBack miraSide stepK stepFrom stepTo
        goneT miraFrom miraTo miraSpot walkK walkAt lessMotion shotV zipFrame placeShot drift jokeT lookV faceWarden LOOK turnTo turned direct miraYaw zipEyes crowd tickMira lineUp lineEnd
        STEPS doStep trafficNames traffic upNames archNames unseen glowNames nearShots glowsOff airOff glows airs awayIn awayFor aways upShot come sceneT stepI shotId shotT zipMark`),
      stmts: ['if (W) {', `o.anchor('Warden'`] },
    gate: { file: 'run/gate.ts', build: 'buildGate', type: 'RunGate', at: 'labBox', header: `The Gate (split from first-run.ts by task SP1; first owner: GT2): the crossing in the light, the arrival, its question and his answer, the
      lab over it, the last picture; his own walk while the player is held.`,
      names: words(`labBox labLines gateT asked GW gateHeld crossT endT inLab gateId gateCut gateV crossDir crossFrom gA gB stroll legs strollTo tickStroll glideFrom
        holdPlayer gateNow answerT wideAt toGate lastPicture clearIsle ask labDone`),
      stmts: ['o.host.appendChild(labBox)'] },
    return: { file: 'run/return.ts', build: 'buildReturn', type: 'RunReturn', at: 'A', header: `His voice comes back (split from first-run.ts by task SP1; first owner: LW1): the picture as the seal opens, the held breath, the first
      thing he says aloud.`,
      names: words(`sealOpenAt A aloudArmed breath released aloudUntil regainSpeech aloud openV openFrom openAt openShot openNow ahead`) },
    early: { file: 'run/early.ts', build: 'buildEarly', type: 'RunEarly', at: 'for (const a of EARLY.again)', header: `Help in the closed shell (split from first-run.ts by task SP1; first owner: PB1): a right word he does not have yet is heard, whoever can
      lend it does, and the guess is kept.`,
      names: words(`PlayIn spentAt lenders spent early answered heardBy inFrom PLACES owed saidAt clearTill stoodAt tickOwed listen tickEarly`),
      stmts: ['for (const a of EARLY.again)'] },
    morning: { file: 'run/morning.ts', build: 'buildMorning', type: 'RunMorning', at: 'top', header: `The morning (split from first-run.ts by task SP1; first owner: MI1): the pale figure far over the lake, and what decides when he comes.`,
      names: words(`placeFar playT caught thingsAt`) },
    core: {
      names: words(`F S H P W wAt wHead court play dream typed phase t cut tmp tmp2 toW side timers later state drainTo quietTo quietRate
        leanV kitesAway leanOn leanClock leanStill leanWas cam lens0 setLens sayCanvas veil veilK veilTo veilRate setVeil express
        faceV faceUntil faceTo faceShot faceNow near nearShot driftShot NEAR_TRIS NEAR_WAIT NEAR_IDLE NEAR_BUSY ray rv rw NearMode NearJob jobs next wrap blocked gather
        lookRound startJob jobFits runJob nearWas nearStill tickNear aimNear quietSkip voiceAt commitNear clearOf nearNow api dbg`),
      stmts: ['o.host.appendChild(veil)', '(window as unknown as { __vlRun?: unknown }).__vlRun = dbg', 'void P', 'return api'] },
  },
  ctx: { file: 'run/run-ctx.ts', name: 'RunCtx', core: 'RunCore', gives: [],
    header: `Types only (task SP1): what the parts of the first level's run share. A part takes \`$: RunCtx\`; a name that lives in another file is
      \`$.name\`, whatever file that is. Never \`const { phase } = $\` and never spread a part: that freezes a variable for good, and it
      type-checks. A member that is not \`readonly\` has a setter, because another file writes it.`,
    text: '' },
  // (start, sealOpened, saidAloud and resumeAt come with step 10: they are cut out of the api literal by hand)
  promised: words(`come doStep placeShot regainSpeech aloud toGate ask lastPicture nearShot express setLens setVeil holdPlayer strollTo later state phase t play`),
  types: {
    F: 'typeof FIRST_RUN', S: `(typeof FIRST_RUN)['stage']`, D: `(typeof FIRST_RUN)['stage']['dome']`, STEPS: `(typeof FIRST_RUN)['steps']`,
    GW: `(typeof FIRST_RUN)['gate']`, A: `(typeof FIRST_RUN)['aloud']`, W: 'CourtWarden | null',
  },
  patches: [],
};
export const CLOSURES = [play, run];

const playData = {
  file: 'worlds/first-words-play.ts',
  stay: words(`PLAY_KINDS PLAY_PROPS PLAY_KIND_PROPS PLAY_ARCHETYPE_KIND PLAY_MOVES_KIND PLAY_LIMITS PLAY_STONES`),
  parts: {
    making: { file: 'worlds/first-words-play-making.ts', header: `Data only (split from first-words-play.ts by task SP1; first owner: SY1): the bodies of letters, the acts, the words that carry nothing, the
      numbers, the town's words, and Zip's lines about what he makes. first-words-play.ts gives all of it on under the same names.`,
      take: words(`PLAY_BODIES PLAY_ACTS PLAY_STOP PLAY_NUMBERS PLAY_FACES PLAY_FLAPS PLAY_ACT_LOOK PLAY_TOWN`), objects: { PLAY_LINES: 'PLAY_LINES_MAKING' }, objectType: { PLAY_LINES: 'Record<string, string>' } },
    problems: { file: 'worlds/first-words-play-problems.ts', header: `Data only (split from first-words-play.ts by task SP1; first owner: PB1): where words are met, the open problems and what solves them, what a
      failure shows, Mira's pages along the way, and Zip's lines there. PLAY_SOURCES is one array for the whole game: it is added to and changed
      while the game runs (src/run/early.ts), so it is passed on, never copied.`,
      take: words(`PlaySource PLAY_SOURCES PLAY_TOWN_TEXT PlayAnswer PlayProblem PLAY_PROBLEMS PLAY_GAP_FAR PLAY_MISS_MARK PLAY_PAGES`), objects: { PLAY_LINES: 'PLAY_LINES_PROBLEMS' }, objectType: { PLAY_LINES: 'Record<string, string>' } },
    page: { file: 'worlds/first-words-play-page.ts', header: `Data only (split from first-words-play.ts by task SP1; first owner: MI1): Mira's page in the wind, what catches it, and Zip's lines about it.`,
      take: words(`PLAY_PAGE`), objects: { PLAY_LINES: 'PLAY_LINES_PAGE' }, objectType: { PLAY_LINES: 'Record<string, string>' } },
    guesses: { file: 'worlds/first-words-play-guesses.ts', header: `Data only (split from first-words-play.ts by task SP1; first owner: IN1): what the guessed words are drawn from in the first minutes.`,
      take: words(`PLAY_ALL_TEXT PLAY_STAPLES`) },
  },
  objects: { PLAY_LINES: { stay: ['lost'], spread: ['making', 'problems', 'page'], parts: {
    making: words(`creature-flies creature-floats creature-lights creature-bridges creature-carries creature-follows creature-blocks creature-rings creature-climbs creature-grows
      creature-eats creature-catches creature-confused eaten painted bigger bigger-none many ride ride-none smaller squash lifted gust`),
    page: words(`page-loose page-caught page-miss`),
    problems: words(`loose loose-2 stones stones-short page-read met heard borrow-gone two-words dark-stop door-stop gap-stop end`) } } },
};
const V3 = `type V3 = [number, number, number];`;
const runData = {
  file: 'worlds/first-words-run.ts', stay: ['V3'], headAfterLine: 4,
  parts: {
    early: { file: 'worlds/first-words-run-early.ts', header: `Data only (split from first-words-run.ts by task SP1; first owner: PB1): a right word said before anyone has lent it to him.`, take: ['EARLY'] },
    morning: { file: 'worlds/first-words-run-morning.ts', pre: V3, header: `Data only (split from first-words-run.ts by task SP1; first owner: MI1): the hand-over, the figure far over the lake, when the Warden comes.`, objects: { FIRST_RUN: 'RUN_MORNING' } },
    warden: { file: 'worlds/first-words-run-warden.ts', pre: V3, header: `Data only (split from first-words-run.ts by task SP1; first owner: AF1): the Warden's scene, its stage, shots, steps and crowd, and the court's sound after it.`, objects: { FIRST_RUN: 'RUN_WARDEN' } },
    return: { file: 'worlds/first-words-run-return.ts', header: `Data only (split from first-words-run.ts by task SP1; first owner: LW1): the wide as the seal gives, his voice back, and when he goes on to the Gate.`, objects: { FIRST_RUN: 'RUN_RETURN' } },
    gate: { file: 'worlds/first-words-run-gate.ts', pre: V3, header: `Data only (split from first-words-run.ts by task SP1; first owner: GT2): the crossing to the Gate, the arrival, the lab's two lines, the last picture.`, objects: { FIRST_RUN: 'RUN_GATE' } },
  },
  objects: { FIRST_RUN: { stay: ['lean'], spread: ['morning', 'warden'], parts: { morning: words(`start far come`), warden: words(`stage follow glyphs shots steps clear crowd after`), return: words(`opened aloud`), gate: words(`gate`) },
    comments: [{ over: 'opened', of: 'lean', starts: '/** (task PL4) the camera while his ring is open', lines: 2 }],
    hand: { end: { lead: ['return', 'gate'], now: `  end: { ...RUN_RETURN.end, ...RUN_GATE.end },   // (task SP1)`, to: {
      return: [[` white: .9, near: 3.6, ask: 14, dark: 2.2,\n    lab: [['Gus', 'He\\'s still learning. Once training ends, that stops.'], ['Pim', 'Don\\'t tell him.']] as [string, string][], each: 3.4 },   // (task RP1)`, ` },`], [`onto: -55.2,`, `onto: -55.2`]],
      gate: [[`wait: 9, onto: -55.2, `, ``]] } } } } },
};
export const DATA = [playData, runData];
