import * as T from 'three';
import { loadProp } from '../kit/kit';
import { again } from '../kit/again';
import { lambertize } from '../painted';
import { clearSight } from '../canopy';
import { TOWN_GATE } from '../worlds/first-words-town-shapes';

// (task TN1) The town's shapes in the level (docs/TOWN-SHAPES.md). First the court's gate, in place of way-dress.ts buildArcade: it takes the
// play's dark box and hands back the same things, so placing it is one call for another. The model comes a while after the call: until `stands`
// says so, whatever stood there should stay. Nothing here moves, sizes or collides: the play's marks and solids stay the play's.

export interface TownGate {
  group: T.Group; /** leaf cards drawn (none: the old arcade counted its own) */ cards: number;
  /** dark: 1 while the way is dark (the play's 1 - uClear), 0 after */ tick(dark: number, t: number): void;
  /** true once the stone stands; false if its file never came (the old one then stays) */ ready: Promise<boolean>;
}
export interface TownGateOpts { /** draw the cheaper copy */ low?: boolean; /** the stone stands now: take the old one away */ stands?: (gate: T.Group) => void }

// (task TN1, TN1-R2 and R7) What the gate takes the place of goes only when its stone stands, whichever of the two loads first; if the stone never
// comes, nothing goes. Each file that owns such a thing says here how it is taken away.
let standing = false; const onStand: (() => void)[] = [];
export const townGateStands = () => standing;
/** `take` runs once: now if the stone stands already, else when it does */
export function whenTownGateStands(take: () => void) { if (standing) take(); else onStand.push(take); }

export function buildTownGate(parent: T.Object3D, block: [number, number, number, number], o: TownGateOpts = {}): TownGate {
  const G = TOWN_GATE, [x0, x1, z0, z1] = block, y0 = G.at[1], grp = new T.Group(); grp.name = 'town-gate'; grp.visible = false; parent.add(grp);
  const uni = { uTownDark: { value: 1 } }, f = (x: number) => x.toFixed(3);

  // the dark's shade on the stone round it: it has no edge, it fades out over `soft` metres
  const shadeStone = (m: T.Material) => {
    const S = G.shade;
    m.onBeforeCompile = sh => {
      sh.uniforms.uTownDark = uni.uTownDark;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTownW;').replace('#include <project_vertex>', '#include <project_vertex>\nvTownW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTownW; uniform float uTownDark;')
        .replace('#include <opaque_fragment>', `{ vec3 q = max(vec3(${f(x0)}, ${f(y0)}, ${f(z0)}) - vTownW, vTownW - vec3(${f(x1)}, ${f(y0 + S.top)}, ${f(z1)}));
          float near = 1. - smoothstep(-.25, ${f(S.soft)}, length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.));
          outgoingLight *= mix(1., mix(${f(S.lit)}, ${f(S.dark)}, uTownDark), near); }
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'town-gate-stone';
    clearSight(m, 'dither', { near: G.near, side: G.side });   // it thins on the line to him, so the lens passes it
  };

  // the shade on the floor, and the warm light at the far end, both ending in nothing
  const fade = (g: T.PlaneGeometry, k: (u: number, v: number) => number) => { const uv = g.attributes.uv, c = new Float32Array(uv.count * 4); for (let i = 0; i < uv.count; i++) { c.fill(1, i * 4, i * 4 + 3); c[i * 4 + 3] = k(uv.getX(i), uv.getY(i)); } g.setAttribute('color', new T.BufferAttribute(c, 4)); return g; };
  const edge = (u: number) => T.MathUtils.smoothstep(1 - Math.abs(u * 2 - 1), 0, .45);
  const F = G.floor, floorM = new T.MeshBasicMaterial({ color: F.color, vertexColors: true, transparent: true, opacity: F.dark, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const floor = new T.Mesh(fade(new T.PlaneGeometry(x1 - x0 + F.grow * 2, z1 - z0 + F.grow * 2, 14, 14), (u, v) => edge(u) * edge(v)).rotateX(-Math.PI / 2), floorM);
  floor.position.set((x0 + x1) / 2, y0 + .03, (z0 + z1) / 2); floor.name = 'town-gate-shade'; grp.add(floor);
  const farM = new T.MeshBasicMaterial({ color: G.far.color, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const far = new T.Mesh(fade(new T.PlaneGeometry(x1 - x0 - .6, G.far.height, 16, 8), (u, v) => edge(u) * (1 - T.MathUtils.smoothstep(v, .1, 1))), farM);
  far.position.set((x0 + x1) / 2, y0 + G.far.height / 2, z0 - .5); far.name = 'town-gate-far'; grp.add(far);

  const gaps: T.MeshLambertMaterial[] = [];
  const ready = again(() => loadProp(o.low ? G.low : G.file)).then(stone => {
    lambertize(stone); stone.name = 'town-gate-stone'; stone.position.set(...G.at); const done = new Set<T.Material>();
    stone.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.userData.noCameraBlock = true;
      for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as T.MeshLambertMaterial[]) { if (done.has(mt)) continue; done.add(mt);
        if (mt.name === 'TownLit') { gaps.push(mt); m.castShadow = false; } else shadeStone(mt); } });
    grp.add(stone); grp.visible = true; standing = true; o.stands?.(grp); for (const take of onStand.splice(0)) take(); return true;
  }).catch(e => { console.warn('[town] the gate is not here; the old one stays', e); return false; });

  return { group: grp, cards: 0, ready,
    tick(dark, t) { uni.uTownDark.value = dark; floorM.opacity = F.lit + (F.dark - F.lit) * dark; farM.opacity = (G.far.dark + G.far.breath * Math.sin(t * .7)) * dark; far.visible = dark > .01;
      const g = G.gap, k = g.bright + (g.dark - g.bright) * dark + g.breath * Math.sin(t * .9); for (const m of gaps) m.emissiveIntensity = k; } };
}
