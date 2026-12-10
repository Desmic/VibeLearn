import * as T from 'three';
import { WIND } from './wind';
import { fibreThread, type FibreLook } from './fibre';

// Banners that hang from a wall and move in the one wind (task H4; FEEL-AND-OPENING-DESIGN 5.4: grass, bunting,
// scarves, pollen and letters on one wind). Data: where each hangs (its top), which way it faces, its size and its
// colours; the motif is painted once per colour pair. All banners are one material; the sway is in the vertex shader
// (the free end moves most), so nothing runs per banner on the CPU.

export interface BannerSpec { at: [number, number, number]; yaw: number; w: number; h: number; colors: [string, string] }

function bannerTexture(a: string, b: string) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d')!;
  g.fillStyle = a; g.fillRect(0, 0, 128, 512);
  g.fillStyle = b; g.fillRect(0, 0, 128, 26); g.fillRect(10, 40, 108, 6); g.fillRect(10, 430, 108, 6);
  // a bell over three rising notes (the town's sign), in the second colour
  g.beginPath(); g.moveTo(64, 120); g.bezierCurveTo(30, 120, 36, 210, 22, 236); g.lineTo(106, 236); g.bezierCurveTo(92, 210, 98, 120, 64, 120); g.fill();
  g.beginPath(); g.arc(64, 248, 11, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(40 + i * 24, 330 - i * 26, 9, 0, Math.PI * 2); g.fill(); }
  // a swallowtail cut at the bottom
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 512); g.lineTo(64, 452); g.lineTo(128, 512); g.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** `fibre`: a fibre-optic thread woven into each (kit/fibre.ts) */
export function buildBanners(parent: T.Object3D, list: BannerSpec[], fibre?: FibreLook | null) {
  const group = new T.Group(); group.name = 'banners'; parent.add(group);
  const cache = new Map<string, T.Material>();
  const matFor = (a: string, b: string) => {
    const k = a + b; let m = cache.get(k); if (m) return m;
    const mm = new T.MeshLambertMaterial({ map: bannerTexture(a, b), side: T.DoubleSide, alphaTest: .5 });
    mm.onBeforeCompile = sh => {
      sh.uniforms.vlWindT = WIND;
      sh.vertexShader = 'uniform float vlWindT;\n' + sh.vertexShader.replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
        { vec3 o = modelMatrix[3].xyz; float free = pow(1. - clamp(uv.y, 0., 1.), 1.5);
          float gust = .6 + .4 * sin(vlWindT * .35 + o.x * .07 + o.z * .05);
          transformed.z += free * gust * (.16 * sin(vlWindT * 2.1 + o.x * .9 + uv.y * 3.) + .1);
          transformed.x += free * gust * .05 * sin(vlWindT * 3.3 + uv.y * 5. + o.z); }`);
    };
    mm.customProgramCacheKey = () => 'banner'; if (fibre) fibreThread(mm, fibre, cache.size * .29); cache.set(k, mm); return mm;
  };
  for (const s of list) {
    const g = new T.PlaneGeometry(s.w, s.h, 2, 10); g.translate(0, -s.h / 2, 0);   // hangs from its top edge
    const m = new T.Mesh(g, matFor(...s.colors)); m.position.set(...s.at); m.rotation.y = s.yaw; m.castShadow = true; group.add(m);
  }
  return group;
}
