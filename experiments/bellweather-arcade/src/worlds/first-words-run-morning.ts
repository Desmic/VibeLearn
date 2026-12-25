// Data only (split from first-words-run.ts by task SP1; first owner: MI1): the hand-over, the figure far over the lake, when the Warden comes.
type V3 = [number, number, number];

/** (task SP1) joined into FIRST_RUN in first-words-run.ts */
export const RUN_MORNING = {
  /** the hand-over: Zip at the court pool, facing into the court; the say line opens `line` s after the start */
  start: { /** (task ST1) the first view's lens: how far back (m) and how steep (rad); it comes in to the walk's own over his first metres (main.ts firstView) */ lens: [6.6, .12] as [number, number],
    zip: [-1.2, 5.6] as [number, number], yaw: -.2 /* (task ST1) was -.35, with the pair at the seat cut by the frame */ /* (21 Dec, from FL2's four trials) the wall of water in the right third of the first view, the great tree's crown top left */, line: 1.2,
    /** (task HT1, AV4-F09) after the film: the film's last lens goes round him into the player's view in one move of `arrive` s; his first line waits until it has settled */
    arrive: 3.4 /* (task CM2, AV5 P 81: 2.6, a sweep past the people) */, settled: .25, /* m the lens rises on the way, over the heads round him */ over: .9 /* (task CM2: .6) */ },
  /** far over the lake during the morning: a pale still figure (from `after` s), small, where (m) and how much of him */
  far: { after: 50, at: [14, -4, 120] as V3, show: .55 },
  /** he comes when Mira's page has been caught and the player starts the next making, or at `latest` s */
  come: { earliest: 90, latest: 270, typed: 1 },   // (21 Dec) never before `earliest` s of play: time to enjoy the power first
};
