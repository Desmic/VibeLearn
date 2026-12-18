import * as T from 'three';
import { dressIsland, type IslandSpec } from '../kit/dress';
import { loadKit } from '../kit/kit';
import { BELLWEATHER_MEADOW } from '../worlds/blossom-isle';
import { sfx } from '../sfx';

const x = 60, home = -40, far = -52.1;
const banks = [{ z: home, radius: 4.2 }, { z: far, radius: 5.5 }];
export const crossingStart = new T.Vector3(x, 0, home - 2.35);

function garden(i: number): IslandSpec {
  const { z, radius } = banks[i];
  return {
    id: i ? 'bell-garden' : 'wind-garden', center: [x, z], radius, seed: 221 + i,
    topY: .13, depth: radius * 1.75, palette: BELLWEATHER_MEADOW, satellites: 0,
    anchors: [], hedges: [],
    paths: [{ pts: i ? [[0, 5.5], [0, 3.9], [.48, 2], [0, 0]] : [[0, -4.2], [0, -1.9], [-.4, .1], [0, 2.1]], width: 1.25 }],
    waters: i ? [{ at: [-3.25, 2.15], r: .8, fall: { drop: 18, width: 1.15 } }] : [],
    landmarks: i ? [
      { role: 'tree.blossom', variant: 1, at: [1.95, -.8], scale: .61 },
      { role: 'tree.lilac', variant: 0, at: [-3.7, -1.55], scale: .34 },
      { role: 'rock.boulder', variant: 2, at: [3.6, 2.2], scale: .32 },
    ] : [
      { role: 'tree.blossom', variant: 2, at: [-2.95, -.7], scale: .4 },
      { role: 'rock.boulder', variant: 0, at: [2.9, -1.45], scale: .34 },
    ],
    scatter: [
      { role: 'grass.tuft', density: 1, scale: [.15, .3], spacing: .28, variants: [0, 1, 2] },
      { role: 'flower.cluster', density: .43, scale: [.16, .31], spacing: .48 },
      { role: 'plant.fern', density: .22, scale: [.23, .47], spacing: .6 },
      { role: 'pebble', density: .65, scale: [.4, .9], spacing: .23, onPathEdge: true },
    ],
  };
}

// Aim towards the opposite garden from either shore. Leave sideways casts and
// casts from the end of a partial bridge alone so pieces can overlap.
function placement(p: T.Vector3, yaw: number, span: boolean) {
  const i = banks.findIndex(b => Math.hypot(p.x - x, p.z - b.z) <= b.radius - .33);
  if (i < 0) return null;
  const b = banks[i], dir = i ? 1 : -1;
  if (-Math.cos(yaw) * dir < .68 || (p.z - b.z) * dir < .4 || Math.abs(p.x - x) > 2.2) return null;
  const offset = T.MathUtils.clamp(p.x - x, -.78, .78);
  return { x: x + offset, z: b.z + dir * (Math.sqrt(b.radius ** 2 - offset ** 2) - (span ? .6 : .75)), yaw: i ? Math.PI : 0 };
}

export async function buildCrossing(scene: T.Scene, zip: T.Vector3,
  terrain: { addWalkRegion: (x: number, z: number, r: number) => void; addSolidCircle: (x: number, z: number, r: number) => void },
  grass: number) {
  const kit = await loadKit('nature-meadow');
  banks.forEach((b, i) => {
    const island = dressIsland(garden(i), kit, { grass });
    scene.add(island.root);
    terrain.addWalkRegion(x, b.z, b.radius);
    for (const s of island.solids) terrain.addSolidCircle(s.x, s.z, s.r);
  });

  // The bell is coaxed awake by a visitor on foot or arriving by air.
  const bell = new T.Group();
  bell.name = 'wind-garden-bell';
  scene.add(bell);
  const metal = new T.MeshStandardMaterial({ color: '#f9aa42', roughness: .36, metalness: .32, emissive: '#ff8420', emissiveIntensity: .22, side: T.DoubleSide });
  const shape = [[.01,.74],[.12,.74],[.15,.65],[.32,.57],[.42,.42],[.47,.14],[.53,-.16],[.68,-.31],[.68,-.36],[.61,-.35],[.54,-.31]];
  const shell = new T.Mesh(new T.LatheGeometry(shape.map(([r,y]) => new T.Vector2(r,y)), 48), metal);
  shell.castShadow = true; bell.add(shell);
  const light = new T.MeshBasicMaterial({ color: new T.Color('#94ffeb').multiplyScalar(2.4) });
  const clapper = new T.Mesh(new T.SphereGeometry(.14, 16, 12), light);
  clapper.position.y = -.42; bell.add(clapper);
  for (const [r, y] of [[.5, -.03], [.45, .32], [.68, -.35]]) {
    const rim = new T.Mesh(new T.TorusGeometry(r, .018, 6, 48), light);
    rim.position.y = y; rim.rotation.x = Math.PI / 2; bell.add(rim);
  }
  const crown = new T.Mesh(new T.TorusGeometry(.15,.034,8,24),metal);
  crown.position.y = .85; bell.add(crown);
  const motes = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 144);
  motes.frustumCulled = false; scene.add(motes);
  const m = new T.Object3D();
  for (let j=0;j<motes.count;j++) motes.setColorAt(j, new T.Color(['#ffd55a','#fff1ac','#60ffe1','#ffaf90'][j%4]).multiplyScalar(2));
  let clock = 0, ringing = -1, visited = false, wasAtBell = false, struck = false;
  const atBell = () => Math.hypot(zip.x-x, zip.z-far) < banks[1].radius - .34;
  return {
    placement, atBell,
    // (task PF1, limits only) the bell rings on a beat; where it hangs; the nearer bank's safe spot
    strike() { struck = true; ringing = 0; [0, 4, 2].forEach((n,i) => sfx.bell(n,.5-i*.1,i*.16)); },
    bellAt() { return bell.position.clone(); },
    nearestBank(p: T.Vector3) {
      const b = banks.reduce((a, c) => Math.abs(p.z - c.z) < Math.abs(p.z - a.z) ? c : a);
      const dir = b.z === home ? -1 : 1;   // the side that faces the gap
      return new T.Vector3(x, p.y, b.z + dir * (b.radius - 1.6));
    },
    onLand(p: T.Vector3) {
      return banks.some(b => Math.hypot(p.x-x,p.z-b.z) < b.radius - .34);
    },
    landing(from: T.Vector3, dir: T.Vector3, reach: number, clear: (x:number,z:number)=>boolean) {
      // Aim inside the opposite bank, never at the very last point before a cliff.
      const target = banks.find(b => Math.hypot(from.x-x,from.z-b.z) > b.radius && dir.z*(b.z-from.z) > 0);
      if (!target) return null;
      for (let d = reach; d > 0; d -= .1) {
        const px = from.x + dir.x*d, pz = from.z + dir.z*d;
        if (Math.hypot(px-x,pz-target.z) < target.radius - .7 && clear(px,pz)) return d;
      }
      return null;
    },
    get visited() { return visited; },
    tick(dt: number, riding: boolean) {
      clock += dt;
      const onBank = !riding && atBell();
      const changed = onBank !== wasAtBell;
      wasAtBell = onBank;
      if (!visited && onBank) {
        visited = true; ringing = 0;
        [0, 2, 4, 3, 5, 6].forEach((n,i) => sfx.bell(n,.85-i*.07,i*.18));
      }
      if (visited || struck) ringing += dt;
      const pulse = visited || struck ? Math.exp(-ringing * .68) : 0;
      bell.position.set(x, 1.9 + Math.sin(clock * 1.7) * .12 + (visited ? 1 - pulse : 0), far + .85);
      bell.rotation.z = Math.sin(clock * 1.45) * .07 + Math.sin(ringing * 7) * pulse * .84;
      metal.emissiveIntensity = .22 + pulse * 1.35;
      for (let j=0;j<motes.count;j++) {
        const u = (j * .618034 + clock * .11) % 1;
        const a = j * 2.4 + clock * .8 + 3 * u;
        const wave = visited ? Math.max(0,ringing - (j%12) * .055) : 0;
        const bloom = Math.sin(Math.min(1, wave / 3.5) * Math.PI);
        const r = .75 + u * (visited ? 3 : .85) + bloom * (1 + j%9 * .52);
        m.position.set(x+Math.cos(a)*r,.24+u*(visited ? 4 : 2.6)+bloom*(j%6)*.54,far+.85+Math.sin(a)*r);
        const s = (.016 + bloom * .046) * Math.sin(Math.PI*u);
        m.scale.set(s,s*2.6,s); m.rotation.z = a; m.updateMatrix(); motes.setMatrixAt(j,m.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
      return changed;
    },
  };
}
export type Crossing = Awaited<ReturnType<typeof buildCrossing>>;
