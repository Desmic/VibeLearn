import type { LightNow, LightScene } from '../kit/light-plan';
import { FILM } from './first-words-film';
import { FIRST_RUN } from './first-words-run';

// (task LT1) The light of the whole first level, scene by scene: what differs from the court's own morning (first-words-moods.ts with
// CITY_MOODS over it), blended by kit/light-plan.ts. One sun goes round the level once (it turns back a little only for one who walks back): in the hand-over it stands ahead
// of him to the left, so shade falls toward the player and light edges him; it passes over his left shoulder as he goes on north, stands
// highest when his words come back, and is low on the lens's left at the Gate (never behind the Gate: its face would go flat).
// `eye`: the one bright spot of the picture. `dark`, `middle`, `light`: its order. Both are for the people who light and paint the place.
// The dark comes from the fill and the bounce, never from a lower exposure: the light stays hot beside it. The bounce is written pale (#a9b6ff) and comes out
// a full blue-violet: the tone curve takes the weakest channel out of dark colours, so a strong violet here turns the ground to ink (tools/probes/lt1-colour.py).
// PROPOSED, 23 December 2026. Which of these have been seen in the game: TASK-LT1-NOTES.md.

export interface PlanScene extends LightScene { eye: string; dark: string; middle: string; bright: string }

/** after the loss: the dark still stands ('unlit') or he has lit it ('after') */
const AFTER = ['after', 'unlit'];

export const FIRST_WORDS_LIGHT: PlanScene[] = [
  { id: 'morning', on: ['morning'], secs: 0, turn: 0,   // (it comes in on the film's last cut, so the join from film to play is one light)
    sun: [42, 27],   // (through a gap in the great tree of 24 December onto Zip where he starts: tools/probes/lt1-tree.mjs. Look again when the tree changes)
    light: { sunColor: '#ffcf8c', sunIntensity: 4.7, hemiIntensity: .17, hemiGround: '#a8607e', shade: '#a9b6ff', shadeK: .9, rim: '#ffe2a8', rimK: 3.4, exposure: .93, cityShadow: .75, hemiSky: '#7fa4ff', wallLight: .64 },
    eye: 'Zip, edged with sun in the one patch of light', dark: 'the near paving, in leaf shade', middle: 'people, the gate, the beds', bright: 'the sky; the wall of water held quiet' },
  { id: 'warden', on: ['warden'], secs: 5, turn: 0,
    sun: [60, 42],
    light: { sunColor: '#f3ece0', sunIntensity: 1.6, hemiIntensity: 1.1, hemiSky: '#d3dbea', hemiGround: '#b9a9b0', shade: '#a9aebf', shadeK: 1, rim: '#f2ece2', rimK: 1.4, exposure: .92, zenith: '#5f83b4', mid: '#a5bcd6', horizon: '#ece6dc', below: '#cfd0dc',
      fog: '#c0cbdd', inscatter: '#efe9de', cityAir: '#bccadf', cityAirSun: '#ebe4d8', citySeaSun: '#ece4d8', citySeaHorizon: '#ebe6de', citySeaMid: '#b2c2d6', glowStrength: .2, cityShadow: .4, wallLight: 1.47 },
    eye: 'him; then Mira, when she steps out', dark: 'nothing deep', middle: 'the whole court, drawing together', bright: 'an even, pale sky' },
  { id: 'taken', on: ['taken'], secs: 4.2, turn: 0,   // (4.2 s: as the run's own drain)
    sun: [74, 40],
    light: { sunColor: '#ece9e4', sunIntensity: 1.2, hemiIntensity: 1.2, hemiSky: '#d6dbe2', hemiGround: '#b4acae', shade: '#a8acb4', shadeK: 1.05, rim: '#ecebe8', rimK: 1.2, exposure: .92, zenith: '#8297b2', mid: '#b9c5d2', horizon: '#e6e4e0', below: '#cccdd4',
      fog: '#c8ced8', inscatter: '#e8e6e0', cityAir: '#c5ccd6', cityAirSun: '#e4e1da', citySeaSun: '#e2dfd9', citySeaHorizon: '#e4e2dd', citySeaMid: '#bcc6d0', glowStrength: .1, cityShadow: .3, wallLight: 1.73 },
    eye: 'Mira in the last colour there is', dark: 'nothing deep', middle: 'everything', bright: 'a white sky' },
  { id: 'emptied', on: AFTER, secs: 9,   // (the sun stays where the scene left it)
    sun: [74, 40],
    light: { sunColor: '#efe6d4', sunIntensity: 2.3, hemiIntensity: .26, hemiSky: '#8fb0e4', hemiGround: '#8b7c92', shade: '#a8b8e8', shadeK: .7, rim: '#efe6d6', rimK: 2, exposure: .9, zenith: '#5f7fae', mid: '#9db4cf', horizon: '#e4ddd0', below: '#c4c6d6',
      fog: '#b1bfd4', inscatter: '#e8dfce', cityAir: '#b0c0d8', cityAirSun: '#e4dbc8', citySeaSun: '#e6dac8', citySeaHorizon: '#e6dfd2', citySeaMid: '#a3b7cd', glowStrength: .25, cityShadow: .55, wallLight: .85 },
    eye: 'the warm light at the way out', dark: 'cool shade on the ground', middle: 'the emptied court', bright: 'a thin, pale sky' },
  { id: 'dark', on: ['unlit'], in: { x: [-2.2, 5.6], z: [-6.6, -1.4], keep: .6 }, secs: 2.2,   // (LT1-R7: only while the dark stands, from where he comes up to it)
    sun: [74, 40],
    light: { sunColor: '#f4e2c2', sunIntensity: 3.1, hemiIntensity: .16, hemiSky: '#7f97c4', hemiGround: '#54496e', shade: '#8e9cf0', shadeK: .7, rim: '#ffe9c4', rimK: 4.4, exposure: .88, zenith: '#5f7fae', mid: '#9db4cf', horizon: '#ecdfc6', below: '#c4c6d6',
      fog: '#a9b7d0', cityAir: '#aebfd8', cityAirSun: '#ecdcc0', glowStrength: .35, cityShadow: .6, wallLight: .7 },
    eye: 'the opening, then Zip against it', dark: 'nearly all of it', middle: 'only his edges', bright: 'the opening' },
  { id: 'lit', on: ['after'], in: { x: [-2.2, 5.6], z: [-6.6, -1.4], keep: .6 }, secs: 1.8,   // (LT1-R7: his word has folded the dark back: the light comes to the place he has lit)
    sun: [74, 40],
    light: { sunColor: '#f8e2b8', sunIntensity: 2.8, hemiIntensity: .42, hemiSky: '#8fb0e4', hemiGround: '#a08088', shade: '#a8b8e8', shadeK: .95, rim: '#fbe8c4', rimK: 2.4, exposure: .95, zenith: '#5f7fae', mid: '#9db4cf', horizon: '#ecdfc6', below: '#c4c6d6',
      fog: '#b1bfd4', inscatter: '#e8dfce', cityAir: '#b0c0d8', cityAirSun: '#ecdcc0', citySeaSun: '#e6dac8', citySeaHorizon: '#e6dfd2', citySeaMid: '#a3b7cd', glowStrength: .4, cityShadow: .55, wallLight: .74 },
    eye: 'what he said, and the way it opened', dark: 'under the pillar', middle: 'the paving', bright: 'the opening' },
  { id: 'gap', on: AFTER, in: { z: [-21, -6.6], keep: .6 }, secs: 5, turn: 9,
    sun: [79, 38],
    light: { sunColor: '#f8e0b6', sunIntensity: 3.3, hemiIntensity: .19, hemiSky: '#86adf4', hemiGround: '#a06e84', shade: '#a6b2ff', shadeK: .85, rim: '#fbe4ba', rimK: 2.8, exposure: .92, zenith: '#3b6cb2', mid: '#82a9d8', horizon: '#f0dfc2', below: '#c8c2de',
      fog: '#a8bcdc', cityAir: '#a7bee0', cityAirSun: '#f0dfbe', citySeaSun: '#f0dcbc', citySeaHorizon: '#f0e2c8', citySeaMid: '#98b6da', glowStrength: .4, cityShadow: .6, wallLight: .7 },
    eye: 'the far side', dark: 'the arcade behind him', middle: 'the door’s stone', bright: 'the air beyond' },
  { id: 'pool', on: AFTER, in: { z: [-37.6, -21], keep: 1.2 }, secs: 7, turn: 9,
    sun: [83, 33],
    light: { sunColor: '#ffeed2', sunIntensity: 2.6, hemiIntensity: .18, hemiSky: '#6fa4f0', hemiGround: '#4a63b0', shade: '#9db8ff', shadeK: .9, rim: '#eaf4ff', rimK: 3.4, exposure: .92, zenith: '#20508f', mid: '#6b98c6', horizon: '#cfdce0', below: '#a9b8d4',
      fog: '#8fb0d2', inscatter: '#d6e6ea', cityAir: '#8db0d4', cityAirSun: '#cfe0e2', citySeaSun: '#d6e0e2', citySeaHorizon: '#cddce2', citySeaMid: '#7fa8cc', glowStrength: .3, cityShadow: .7, cloudK: .9, wallLight: .65 },
    eye: 'Zip against the lit water', dark: 'the near bank, under a cloud, and the rock', middle: 'the wall, quieter than anywhere before', bright: 'the pool’s surface' },
  { id: 'seal', on: AFTER, in: { z: [-80, -37.6], keep: 1.2 }, secs: 6, turn: 8,
    sun: [89, 34],
    light: { sunColor: '#f2e2c6', sunIntensity: 3.3, hemiIntensity: .18, hemiSky: '#78a4f0', hemiGround: '#6a5c98', shade: '#a2b4ff', shadeK: .85, rim: '#fbe8c8', rimK: 1.6, exposure: .92, zenith: '#2a5698', mid: '#7ba2ce', horizon: '#e2ddd0', below: '#b8bcd6',
      fog: '#9db6d6', cityAir: '#9bb5d8', cityAirSun: '#e4dcc8', citySeaSun: '#e6dcc8', citySeaHorizon: '#e2dfd4', citySeaMid: '#8cafd2', glowStrength: .35, cityShadow: .65, wallLight: .6 },
    eye: 'the pale face with Zip dark before it', dark: 'the isle’s edge', middle: 'rock and lodge', bright: 'the seal’s face, its words clearest of all' },
  { id: 'voice', on: ['voice', 'ride'], secs: 2.8, turn: 2.8,   // (with his voice: the place holds its breath, then opens)
    sun: [96, 44],
    light: { sunColor: '#ffe0a0', sunIntensity: 3.1, hemiIntensity: .24, hemiSky: '#9cc4ff', hemiGround: '#ff8f76', shade: '#b0b4ff', shadeK: .95, rim: '#ffe6b0', rimK: 2.2, exposure: .94, zenith: '#1450c4', mid: '#5a9ae8', horizon: '#ffe8b4', below: '#cfc4ea', glowStrength: .7, cityShadow: .7, wallLight: 1.48 },
    eye: 'Zip, then the wall that carries him', dark: 'the near ground only', middle: 'the town, its colour returned', bright: 'sky and wall: the widest range of the level' },
  { id: 'evening', on: ['ride'], in: { z: [-10, 400], keep: 400 }, secs: 14, turn: 14,   // (LT1-D1: along the wall of water, toward the lanterns; once begun it stays, down to the Gate's light)
    sun: [98, 24],
    light: { sunColor: '#ffc27c', sunIntensity: 3.6, hemiIntensity: .2, hemiSky: '#a9b4f0', hemiGround: '#a8646c', shade: '#b2acff', shadeK: .88, rim: '#ffcf90', rimK: 3, exposure: .94, zenith: '#27489c', mid: '#a99aca', horizon: '#ffc682', below: '#d0a0b0', glow: '#ffc27a',
      fog: '#dcb2a0', inscatter: '#ffc688', cityAir: '#d8b0b4', cityAirSun: '#ffc88a', citySeaSun: '#ffbe80', citySeaHorizon: '#ffcf9a', citySeaMid: '#b7a2cc', cityShadow: .75, wallLight: 1.1 },
    eye: 'the ring of lanterns on gold water', dark: 'the near water', middle: 'the isles', bright: 'the low sky' },
  { id: 'gate', on: ['gate'], secs: 0, turn: 0,   // (under the white of the crossing)
    sun: [100, 15],
    light: { sunColor: '#ffb264', sunIntensity: 3.7, hemiIntensity: .17, hemiSky: '#a9a6ec', hemiGround: '#8a5468', shade: '#b3a6ff', shadeK: .85, rim: '#ffc07c', rimK: 3.6, exposure: .93, zenith: '#27489c', mid: '#a99aca', horizon: '#ffc682', below: '#d0a0b0', glow: '#ffc27a', glowStrength: 1.2,
      fog: '#dcb2a0', inscatter: '#ffc688', cityAir: '#d8b0b4', cityAirSun: '#ffc88a', citySeaSun: '#ffbe80', citySeaHorizon: '#ffcf9a', citySeaMid: '#b7a2cc', lamps: .2, cityShadow: .8, wallLight: .85 },
    eye: 'the old face', dark: 'planting and near path, almost silhouettes', middle: 'the arch', bright: 'low gold sky and water' },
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
  if (R.wall?.riding || R.wall?.log?.some(x => x.what === 'down')) return is('ride');   // (and, set down again, he keeps the evening until the Gate)
  if (R.phase === 'scene') { const s = stepAt(R.step); return is(s >= DRAIN ? 'taken' : s >= COME ? 'warden' : 'morning'); }
  if (P?.regained) return is('voice');
  return is(R.phase === 'after' || P?.phase === 'lost' || P?.phase === 'words' ? (P?.problems?.some(p => p.id === 'dark' && !p.solved) ? 'unlit' : 'after') : 'morning');   // (the play's own test starts take his words with the run still in the morning)
}
