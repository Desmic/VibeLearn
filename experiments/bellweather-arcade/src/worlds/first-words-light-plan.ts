import type { LightNow, LightScene } from '../kit/light-plan';
import { FILM } from './first-words-film';
import { FIRST_RUN } from './first-words-run';
import { LIGHT_LOSS } from './first-words-light-loss';   // (task ST1)
import { LIGHT_POOL } from './first-words-light-pool';   // (task ST1)
import { LIGHT_RIDE } from './first-words-light-ride';   // (task ST1)

// (task LT1) The light of the whole first level, scene by scene: what differs from the court's own morning (first-words-moods.ts with
// CITY_MOODS over it), blended by kit/light-plan.ts. One sun goes round the level once (it turns back a little only for one who walks back): in the hand-over it stands ahead
// of him to the left, so shade falls toward the player and light edges him; it passes over his left shoulder as he goes on north, stands
// highest when his words come back, and is low on the lens's left at the Gate (never behind the Gate: its face would go flat).
// `eye`: the one bright spot of the picture. `dark`, `middle`, `light`: its order. Both are for the people who light and paint the place.
// The dark comes from the fill and the bounce, never from a lower exposure: the light stays hot beside it. The bounce is written pale (#a9b6ff) and comes out
// a full blue-violet: the tone curve takes the weakest channel out of dark colours, so a strong violet here turns the ground to ink (tools/probes/lt1-colour.py).
// PROPOSED, 23 December 2026. Which of these have been seen in the game: TASK-LT1-NOTES.md.

export interface PlanScene extends LightScene { eye: string; dark: string; middle: string; bright: string }

export const FIRST_WORDS_LIGHT: PlanScene[] = [
  { id: 'morning', on: ['morning'], secs: 0, turn: 0,   // (it comes in on the film's last cut, so the join from film to play is one light)
    sun: [42, 27],   // (through a gap in the great tree of 24 December onto Zip where he starts: tools/probes/lt1-tree.mjs. Look again when the tree changes)
    light: { sunColor: '#ffcf8c', sunIntensity: 4.7, hemiIntensity: .17, hemiGround: '#a8607e', shade: '#a9b6ff', shadeK: .9, rim: '#ffe2a8', rimK: 3.4, exposure: .93, cityShadow: .75, hemiSky: '#7fa4ff', wallLight: .64 },
    eye: 'Zip, edged with sun in the one patch of light', dark: 'the near paving, in leaf shade', middle: 'people, the gate, the beds', bright: 'the sky; the wall of water held quiet' },
  ...LIGHT_LOSS, ...LIGHT_POOL, ...LIGHT_RIDE,   // (task ST1) one file for each stretch; the order here is the order of the story
];

/** values no mood has. `wallLight`: how much of the sun's light the wall of water and its lake take (court-place.ts tickWall).
 *  `cloud*`: the shade of a cloud, laid where nothing stands to cast one (painted.ts): the middle of it on the ground (world metres), its half
 *  widths, and how much of the sun it takes (0: no cloud). A scene that sets none has none; two scenes with one let it travel between them. */
export const FIRST_WORDS_LIGHT_OWN = { wallLight: 1, cloudX: 2.5, cloudZ: -20.5, cloudRX: 14, cloudRZ: 5.2, cloudK: 0 };

type Win = { __vlFilm?: { playing: boolean; t: number }; __vlRun?: { phase: string; step: string | null; wall?: { riding?: boolean; log?: { what: string }[] } }; __vlPlay?: { phase: string; regained: boolean; problems?: { id: string; solved: boolean }[] } };
const stepAt = (id: string | null) => FIRST_RUN.steps.findIndex(s => s.id === id), COME = stepAt('come'), DRAIN = stepAt('drain');
/** where the story is, read from the run and the play as they stand, so that a later start or a resumed game finds its own light. (After the split
 *  the moments come from `LEVEL.on`; the scenes above do not change.) */
export function lightNow(at: { x: number; z: number }): LightNow {
  const w = window as unknown as Win, film = w.__vlFilm, R = w.__vlRun, P = w.__vlPlay, is = (moment: string | null): LightNow => ({ moment, at });
  if (film?.playing) return is(film.t >= FILM.shots[FILM.shots.length - 1].from ? 'morning' : null);   // the film's own light until its last cut
  if (!R || R.phase === 'off') return is(null);
  if (R.phase === 'gate' || R.phase === 'end') return is('gate');   // (LT1-D1: by the story, not by the ground: the ride over the wall of water goes past z 25 again and again)
  if (R.wall?.riding || R.wall?.log?.some(x => x.what === 'down' || x.what === 'isle' /* (task ST4) on his stone he keeps the evening he rode in */ || x.what === 'again' /* (task ST4) and a finished game comes back to it */)) return is('ride');   // (and, set down again, he keeps the evening until the Gate)
  if (R.phase === 'scene') { const s = stepAt(R.step); return is(s >= DRAIN ? 'taken' : s >= COME ? 'warden' : 'morning'); }
  if (P?.regained) return is('voice');
  return is(R.phase === 'after' || P?.phase === 'lost' || P?.phase === 'words' ? (P?.problems?.some(p => p.id === 'dark' && !p.solved) ? 'unlit' : 'after') : 'morning');   // (the play's own test starts take his words with the run still in the morning)
}
