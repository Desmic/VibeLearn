import type { PlanScene } from './first-words-light-plan';

// (task ST1) The light of the loss and the way out, from the Warden's coming to the gap (stretch ST2). Spread into first-words-light-plan.ts, which says how a scene is read.
/** after the loss: the dark still stands ('unlit') or he has lit it ('after') */
const AFTER = ['after', 'unlit'];

export const LIGHT_LOSS: PlanScene[] = [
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
    light: { sunColor: '#e3e7f0', sunIntensity: 1.7, hemiIntensity: .46, hemiSky: '#93add6', hemiGround: '#7c8198', shade: '#9fb0dc', shadeK: .8, rim: '#e6ecf8', rimK: 2.2, exposure: .86, zenith: '#5f7fae', mid: '#9db4cf', horizon: '#e4ddd0', below: '#c4c6d6',
      fog: '#b1bfd4', inscatter: '#e8dfce', cityAir: '#b0c0d8', cityAirSun: '#e4dbc8', citySeaSun: '#e6dac8', citySeaHorizon: '#e6dfd2', citySeaMid: '#a3b7cd', glowStrength: .12, cityShadow: .55, wallLight: .8 },   // (task ST2: the sun has no warmth left in it: what is warm is where the way out is)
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
];
