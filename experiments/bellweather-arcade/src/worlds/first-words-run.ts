// Data only (task SC2): the first level's run from the first word to the Gate (src/first-run.ts). Where things stand, when
// the Warden comes, the scene's steps and shots, and the end. Positions are world metres on the city level's court; the
// court's south side looks out over the lake, where he stands.

export { EARLY } from './first-words-run-early';   // (task SP1)
import { RUN_MORNING } from './first-words-run-morning';   // (task SP1)
import { RUN_WARDEN } from './first-words-run-warden';   // (task SP1)
import { RUN_RETURN } from './first-words-run-return';   // (task SP1)
import { RUN_GATE } from './first-words-run-gate';   // (task SP1)
type V3 = [number, number, number];

export const FIRST_RUN = {
  opened: RUN_RETURN.opened,
  /** (task PL4) the camera while his ring is open: how far behind him (m), to his side, how high; its look: how far toward what
   *  the ring is about (0 … 1), how high */
  lean: { back: 2.8, side: 2.6, up: 2.3, toward: .06, lookUp: 1.45, /* (task PS1: he stands mid-frame, what follows his last word has the right of it; was up 2.1, toward .3, lookUp 1.55) */ west: 1, walk: .6, still: .7,
    /** (task PS1, AV4 S01) at the seal the lens stands straight behind him down the way, so the door, the disc and the sleeper are all in the picture from where each is spoken to; from his side it looked past the door, or through it */
    seal: { back: 4.9, up: 2.35, toward: .1, lookUp: 1.85 } /* (task ST3, V6-08) the whole disc is in the picture: was 4 and 1.6 */ },
  ...RUN_MORNING,
  ...RUN_WARDEN,
  end: { ...RUN_RETURN.end, ...RUN_GATE.end },   // (task SP1)
  gate: RUN_GATE.gate,
  aloud: RUN_RETURN.aloud,
};
