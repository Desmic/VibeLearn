// Types for the vendored N8AO pass (CC0, github.com/N8python/n8ao, v1.9.4; LICENSE beside it).
import type { Camera, Scene, Color, WebGLRenderTarget } from 'three';
import { Pass } from 'three/addons/postprocessing/Pass.js';
export class N8AOPass extends Pass {
  constructor(scene: Scene, camera: Camera, width?: number, height?: number);
  configuration: { aoRadius: number; distanceFalloff: number; intensity: number; color: Color; halfRes: boolean; gammaCorrection: boolean; screenSpaceRadius: boolean; transparencyAware: boolean; accumulate: boolean; depthAwareUpsampling: boolean; aoSamples: number; denoiseSamples: number; denoiseRadius: number; [k: string]: unknown };
  beautyRenderTarget: WebGLRenderTarget;
  /** vibeLearn: draw and composite the scene without computing AO (the benchmark's "AO off") */
  skipAO?: boolean;
  /** N8AO turns transparencyAware on each frame when the scene holds any transparent material, unless this is false */
  autoDetectTransparency: boolean;
  setQualityMode(mode: 'Performance' | 'Low' | 'Medium' | 'High' | 'Ultra'): void;
  setSize(w: number, h: number): void;
}
