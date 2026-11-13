import * as T from 'three';

// A spot on the ground that says "here, this bit": a ring of light lying on the paving at the
// radius that counts (walk into it and it happens), with a softer wave pulsing in from its edge
// to its centre. Blind run 34: the spark's spot "seemed small, there was nothing at ground level
// telling me 'here, this bit'". Two flat quads sharing one small canvas texture; no lights.
// Game-agnostic: anything that waits for the player to come close can wear one.

let ringTex: T.CanvasTexture | null = null;
const texture = () => {
  if (ringTex) return ringTex;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  const gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  // a faint pool inside, a bright rim at the edge (the line to cross), a soft glow just outside it
  gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.72, 'rgba(255,255,255,.16)');
  gr.addColorStop(.86, 'rgba(255,255,255,.95)'); gr.addColorStop(.9, 'rgba(255,255,255,1)');
  gr.addColorStop(.94, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, S, S);
  ringTex = new T.CanvasTexture(cv); ringTex.colorSpace = T.SRGBColorSpace; return ringTex;
};

export interface SpotRingOpts { color?: string; /** the radius that counts, metres (the rim sits on it) */ radius?: number; opacity?: number }

export function buildSpotRing(scene: T.Scene, o: SpotRingOpts = {}) {
  const mat = (op: number) => new T.MeshBasicMaterial({ map: texture(), color: o.color ?? '#ffd36b', transparent: true, opacity: op, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });   // lies on the paving without flicker
  const quad = new T.PlaneGeometry(2 / .9, 2 / .9).rotateX(-Math.PI / 2);   // the rim (at .9 of the texture's radius) lands on radius 1
  const root = new T.Group(); root.name = 'spot-ring'; root.visible = false; scene.add(root);
  const rim = new T.Mesh(quad, mat(o.opacity ?? .9)), wave = new T.Mesh(quad, mat(0));
  rim.renderOrder = wave.renderOrder = 3; root.add(rim, wave);
  let t = 0, r = o.radius ?? 2;
  return {
    root,
    /** put it on the ground at `at` (y is the ground), or take it away (null) */
    set(at: T.Vector3 | null, radius?: number) {
      root.visible = !!at; if (radius) r = radius;
      if (at) { root.position.set(at.x, at.y + .02, at.z); root.scale.setScalar(r); }
    },
    get visible() { return root.visible; },
    tick(dt: number, reduced = false) {
      if (!root.visible) return;
      t += dt;
      const beat = (t % 1.4) / 1.4;
      (rim.material as T.MeshBasicMaterial).opacity = (o.opacity ?? .9) * (reduced ? 1 : .78 + .22 * Math.sin(t * Math.PI * 2 / 1.4));
      // the wave closes in from the rim toward the middle: "here"
      const k = reduced ? 0 : beat;
      wave.scale.setScalar(1 - .75 * k); (wave.material as T.MeshBasicMaterial).opacity = reduced ? 0 : .55 * Math.sin(Math.PI * k);
    },
    dispose() { scene.remove(root); quad.dispose(); (rim.material as T.Material).dispose(); (wave.material as T.Material).dispose(); },
  };
}
