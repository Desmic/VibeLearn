import type { PlanScene } from './first-words-light-plan';

// (task ST1) The light from his voice coming back, over the ride and its evening, to the Gate (stretch ST4). Spread into first-words-light-plan.ts, which says how a scene is read.
export const LIGHT_RIDE: PlanScene[] = [
  { id: 'voice', on: ['voice', 'ride'], secs: 2.8, turn: 2.8,   // (with his voice: the place holds its breath, then opens)
    sun: [96, 44],
    light: { sunColor: '#ffe0a0', sunIntensity: 3.1, hemiIntensity: .24, hemiSky: '#9cc4ff', hemiGround: '#ff8f76', shade: '#b0b4ff', shadeK: .95, rim: '#ffe6b0', rimK: 2.2, exposure: .94, zenith: '#1450c4', mid: '#5a9ae8', horizon: '#ffe8b4', below: '#cfc4ea', glowStrength: .7, cityShadow: .7, wallLight: 1.48 },
    eye: 'Zip, then the wall that carries him', dark: 'the near ground only', middle: 'the town, its colour returned', bright: 'sky and wall: the widest range of the level' },
  { id: 'evening', on: ['ride'], in: { z: [-10, 400], keep: 400 }, secs: 14, turn: 14,   // (LT1-D1: along the wall of water, toward the lanterns; once begun it stays, down to the Gate's light)
    sun: [98, 24],
    light: { sunColor: '#ffc27c', sunIntensity: 3.6, hemiIntensity: .2, hemiSky: '#a9b4f0', hemiGround: '#a8646c', shade: '#b2acff', shadeK: .88, rim: '#ffcf90', rimK: 3, exposure: .94, zenith: '#5a4c9e' /* (task ST4: was #27489c, a noon blue when the lens looks up on the way home) */, mid: '#a99aca', horizon: '#ffc682', below: '#d0a0b0', glow: '#ffc27a',
      fog: '#dcb2a0', inscatter: '#ffc688', cityAir: '#d8b0b4', cityAirSun: '#ffc88a', citySeaSun: '#ffbe80', citySeaHorizon: '#ffcf9a', citySeaMid: '#b7a2cc', cityShadow: .75, wallLight: 1.1 },
    eye: 'the ring of lanterns on gold water', dark: 'the near water', middle: 'the isles', bright: 'the low sky' },
  { id: 'gate', on: ['gate'], secs: 0, turn: 0,   // (under the white of the crossing)
    sun: [100, 15],
    light: { sunColor: '#ffb264', sunIntensity: 3.7, hemiIntensity: .17, hemiSky: '#a9a6ec', hemiGround: '#8a5468', shade: '#b3a6ff', shadeK: .85, rim: '#ffc07c', rimK: 3.6, exposure: .93, zenith: '#27489c', mid: '#a99aca', horizon: '#ffc682', below: '#d0a0b0', glow: '#ffc27a', glowStrength: 1.2,
      fog: '#dcb2a0', inscatter: '#ffc688', cityAir: '#d8b0b4', cityAirSun: '#ffc88a', citySeaSun: '#ffbe80', citySeaHorizon: '#ffcf9a', citySeaMid: '#b7a2cc', lamps: .2, cityShadow: .8, wallLight: .85 },
    eye: 'the old face', dark: 'planting and near path, almost silhouettes', middle: 'the arch', bright: 'low gold sky and water' },
];
