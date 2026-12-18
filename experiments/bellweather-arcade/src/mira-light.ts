import * as T from 'three';
import { clearLine, type Walk, type XZ } from './kit/nav';

// Both halves of Mira's handoff use the same clock and easing.
export const farewellFold = (seconds: number) => T.MathUtils.smoothstep(seconds, .22, .62);

// A courier's folded letter. The blue underside turns gold as the two creases open.
// +Z is the nose, so a world-space lookAt follows the tangent of the flight.
export function foldSwallow() {
  const bird = new T.Group();
  bird.name = 'Mira’s paper swallow';
  bird.visible = false;
  type Pt = [number, number, number];
  const paper = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false });
  const ink = new T.Color();
  const fold = (faces: [string, Pt, Pt, Pt][]) => {
    const g = new T.BufferGeometry(), pos: number[] = [], rgb: number[] = [];
    for (const [tint, a, b, c] of faces) {
      pos.push(...a, ...b, ...c);
      for (const light of [.83, 1, 1.24]) rgb.push(...ink.set(tint).multiplyScalar(light).toArray());
    }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    const mesh = new T.Mesh(g, paper); bird.add(mesh); return mesh;
  };
  const beak: Pt = [0, .07, .26], tail: Pt = [0, .02, -.16], chest: Pt = [0, -.06, .04];
  const wings = [-1, 1].map(side => {
    const root: Pt = [.045 * side, 0, .09], fork: Pt = [.125 * side, .07, -.34];
    fold([['#fff8bc', beak, root, tail], ['#ff8732', beak, chest, root], ['#ed5928', chest, tail, root],
      ['#16c8ba', root, tail, fork], ['#fff691', tail, [0, -.01, -.12], fork]]);
    const tip: Pt = [.4 * side, .08, -.135], pin: Pt = [.2 * side, .055, .02], back: Pt = [.17 * side, -.035, -.18];
    const wing = fold([['#fff8bb', root, pin, tip], ['#ffb237', root, tip, back],
      ['#fff6a9', root, back, tail], ['#39f6da', back, tip, [.26 * side, -.01, -.16]]]);
    // The two vertices shared with the body define the paper hinge. Rotate
    // about that line so both ends stay sewn to the body through a bank.
    wing.name = side < 0 ? 'Left swallow wing' : 'Right swallow wing';
    wing.position.set(...tail);
    wing.geometry.translate(-tail[0], -tail[1], -tail[2]);
    const axis = new T.Vector3(...root).sub(wing.position).normalize();
    return (lift: number) => wing.quaternion.setFromAxisAngle(axis, side * lift);
  });
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!, grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, '#fffbcb'); grad.addColorStop(.29, '#ffbd4755'); grad.addColorStop(1, '#ff902000');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 96, 96);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(canvas), blending: T.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(1.08); bird.add(halo);
  function beat(time: number, still: boolean) {
    const lift = still ? .46 : .28 + .66 * Math.sin(17 * time + .65 * Math.sin(time * 4));
    wings[0](lift); wings[1](lift);
  }
  return { bird, beat };
}

export function buildMiraLight(scene: T.Scene, walk?: Walk) {
  const { bird, beat } = foldSwallow();
  scene.add(bird);
  const target = new T.Vector3(), direction = new T.Vector3(), start = new T.Vector3();
  const from: XZ = [0,0], to: XZ = [0,0];
  function clear(a: T.Vector3, b: T.Vector3) {
    if (!walk) return true;
    from[0] = a.x; from[1] = a.z; to[0] = b.x; to[1] = b.z;
    return clearLine(walk, from, to, .05);
  }
  let phase = '', time = 0;
  return {
    // Her first call travels with the letter while she is across the square.
    callAt() { return phase === 'morning' && time >= 2 && bird.scale.x > .1 ? bird.position : null; },
    hide() { phase = ''; bird.visible = false; },
    // The skiff faces local +X. The swallow takes the outer edge of the
    // frame, then climbs clear before the player needs to steer through gates.
    escort(boat: T.Object3D, age: number, still: boolean) {
      phase = 'escort';
      bird.visible = true;
      const u = T.MathUtils.smootherstep(age, 1.7, 3.8);
      const lift = still ? 0 : .13 * Math.sin(age * 4) + 1.35 * u;
      target.set(2.3 + (still ? 0 : u * 4), 1.44 + lift, -1.68).applyQuaternion(boat.quaternion);
      bird.position.copy(boat.position).add(target);
      direction.set(1, still ? 0 : .28 * u, 0).applyQuaternion(boat.quaternion);
      bird.lookAt(target.copy(bird.position).add(direction));
      bird.scale.setScalar(1.52 * T.MathUtils.smoothstep(age, 0, .4) * (1 - T.MathUtils.smoothstep(age, 3, 3.8)));
      beat(age, still);
    },
    fly(mode: 'morning' | 'farewell' | 'guide', dt: number, still: boolean, zip: T.Vector3, origin: T.Vector3,
        goal: T.Vector3, path?: [number, number][] | null) {
      if (mode !== phase) {
        time = 0; phase = mode; bird.visible = true; start.copy(origin);
        if (mode === 'guide') start.copy(zip).add(direction.set(0, 1.35, 0));
        bird.position.copy(start);
      }
      time += dt;
      let size = 1;
      if (mode === 'guide') {
        // The next turn may be closer than a wing span. Skip a short leg
        // only once the player can actually take the following one.
        target.copy(zip);
        const aim = (x: number, z: number) => {
          direction.set(x - zip.x, 0, z - zip.z).clampLength(0, 2.6).add(zip);
          if (!clear(zip, direction)) return false;
          target.copy(direction);
          return true;
        };
        if (path && path.length > 1) {
          for (let i = 1; i < path.length; i++) {
            if (!aim(...path[i]) || target.distanceToSquared(zip) > 1.25 ** 2) break;
          }
        } else aim(goal.x, goal.z);
        // An eased turn can cut the inside of a planter even if both targets
        // were reachable. Return over Zip's shoulder before taking that turn.
        if (!clear(bird.position, target)) target.copy(zip);
        target.y = zip.y + 1.14;
        size = T.MathUtils.smoothstep(zip.distanceTo(goal), 1.6, 3.4);
      } else if (mode === 'morning') {
        const u = T.MathUtils.smoothstep(time, 0, 2.5);
        target.lerpVectors(start, goal, u);
        target.y = zip.y + 1.74 + (still ? 0 : .48 * Math.sin(u * Math.PI));
        target.x += .74 * u;
        size = 1.12 * (1 - T.MathUtils.smoothstep(time, 6, 6.7));
      } else {
        // Wait for her palm to open, then cross between their eyelines.
        const u = T.MathUtils.smoothstep(time, .72, 1.87);
        if (time < .72) start.copy(origin);
        target.copy(zip).add(direction.set(0, 1.35, 0)).lerp(start, 1 - u);
        if (!still) target.y += .24 * Math.sin(Math.PI * u);
        size = .77 * farewellFold(time) * (1 - T.MathUtils.smoothstep(time, 1.64, 2));
      }
      // Keep the first fold on the seal until the paper has left her palm.
      if (!still) target.y += .064 * Math.sin(time * 4) *
        (mode === 'farewell' ? T.MathUtils.smoothstep(time, .72, 1.02) : 1);
      // A moving wrist must not steer the beak back and forth before launch.
      if (mode === 'farewell') direction.subVectors(zip, start);
      else direction.subVectors(target, bird.position);
      direction.y = 0;
      if (direction.lengthSq() > .002) bird.lookAt(direction.add(bird.position));
      bird.position.lerp(target, still || mode === 'farewell' ? 1 : 1 - Math.exp(-dt * 6));
      bird.scale.setScalar(Math.max(.001, size));
      beat(time, still);
    },
  };
}
