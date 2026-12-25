import type { PlanScene } from './first-words-light-plan';

// (task ST1) The light of the pool and the seal (stretch ST3). Spread into first-words-light-plan.ts, which says how a scene is read.
/** after the loss: the dark still stands ('unlit') or he has lit it ('after') */
const AFTER = ['after', 'unlit'];

export const LIGHT_POOL: PlanScene[] = [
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
];
