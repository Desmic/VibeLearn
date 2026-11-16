import * as T from 'three';

// Cloud shapes on the horizon (task H3): banks and towers of cumulus standing all round the world's edge, lit by the
// mood of the moment (warm crowns in its key light, cool undersides in its shade colour, a silver edge toward the sun),
// their feet melting into the horizon's haze. They break the smooth band where the sky met the sea and keep it under
// white. Cards on a ring that follows the camera (like the sky); all in one draw; the shapes are painted once into a
// small atlas. High: two rings (near banks, far towers) and many cards; Low: a few cards on one ring, the same idea.
// They write no depth, so a painted-stroke pass that keys on depth treats them as far matte, with the sky.

export interface HorizonCloudOpts {
  /** cards per ring and rings (1 or 2) */
  cards: number; rings?: number;
  /** ring radius (m, inside the sky dome and the camera's far plane) and the height of the horizon line under the eye */
  radius?: number; drop?: number;
  seed?: number;
}
/** the light they take (a SkyMood's live state and its sky uniforms) */
export interface HorizonLight { sunDir: T.Vector3; glow: T.Color; mid: T.Color; horizon: T.Color; below: T.Color; zenith: T.Color; shade?: T.Color; clouds?: T.Color }

function atlas(seed: number) {
  // 2 × 2 cells: two long low banks, two towers. R: light on each puff (lit from above), A: the cloud's shape
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const puff = (x: number, y: number, r: number) => {
    const gr = g.createRadialGradient(x - r * .25, y - r * .45, r * .1, x, y, r);
    gr.addColorStop(0, 'rgba(255,0,0,.95)'); gr.addColorStop(.45, 'rgba(215,0,0,.85)'); gr.addColorStop(.78, 'rgba(160,0,0,.45)'); gr.addColorStop(1, 'rgba(130,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  };
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * 512, oy = Math.floor(cell / 2) * 256, tower = cell >= 2;
    g.save(); g.beginPath(); g.rect(ox, oy, 512, 256); g.clip();
    const base = oy + 236;
    if (!tower) {
      // a bank: a long flat-bottomed roll, higher in the middle, lumpy along the top
      for (let i = 0; i < 160; i++) { const u = rnd(), x = ox + 24 + u * 464, hump = Math.pow(Math.sin(u * Math.PI), .7) * (70 + rnd() * 40); const r = 12 + rnd() * 26 * (.45 + Math.sin(u * Math.PI)); puff(x, base - r * .35 - Math.pow(rnd(), .7) * hump, r); }
    } else {
      // a tower: a broad foot, a column of domes, an anvil-ish crown
      for (let i = 0; i < 150; i++) { const v = Math.pow(rnd(), .8), w = 300 * (1 - v * .6) + (v > .8 ? 90 : 0), x = ox + 256 + (rnd() - .5) * w + Math.sin(v * 5) * 22; const r = 14 + rnd() * 28 * (1 - v * .35); puff(x, base - r * .35 - v * 190, r); }
    }
    // a flat, soft foot: the cloud sits in haze
    const fade = g.createLinearGradient(0, base - 30, 0, base + 20); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(ox, base - 30, 512, 50); g.globalCompositeOperation = 'source-over';
    g.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}

const vert = /* glsl */`
  attribute float aY; attribute float aHaze;
  varying vec2 vUv; varying float vY; varying float vHaze; varying vec3 vDir;
  void main() {
    vUv = uv; vY = aY; vHaze = aHaze;
    vec4 wp = modelMatrix * vec4(position, 1.); vDir = normalize(wp.xyz - cameraPosition);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const frag = /* glsl */`
  uniform sampler2D uAtlas; uniform vec3 uSunDir, uKey, uShade, uHorizon, uMid, uTint; uniform float uOpacity;
  uniform float uUnTone, uExposure; uniform mat3 uInvIn, uInvOut;
  varying vec2 vUv; varying float vY; varying float vHaze; varying vec3 vDir;
  vec3 untone(vec3 y) {
    vec3 o = clamp(uInvOut * clamp(y, 0., .8), 0., .8);
    vec3 A = 1. - .983729 * o, B = .0245786 - .432951 * o, C = -(.000090537 + .238081 * o);
    vec3 v = (-B + sqrt(max(B * B - 4. * A * C, 0.))) / (2. * A);
    return max(uInvIn * v, 0.) * .6 / uExposure;
  }
  void main() {
    vec4 t = texture2D(uAtlas, vUv); if (t.a < .01) discard;
    vec3 L = normalize(uSunDir); vec3 d = normalize(vec3(vDir.x, 0., vDir.z));
    float toSun = max(dot(d, normalize(vec3(L.x, 0., L.z))), 0.);
    float lit = t.r * (.55 + .45 * vY);                                  // each puff lit from above, crowns brightest
    vec3 col = mix(uShade, uKey, smoothstep(.25, .95, lit));
    col += uKey * pow(toSun, 6.) * (1. - t.a) * 1.2;                    // a silver edge where the sun is behind them
    col = mix(col, uHorizon, vHaze * (1. - .65 * vY));                   // their feet (and the far ring) in the haze
    col *= uTint;
    float lum = dot(col, vec3(.2126, .7152, .0722)); col *= min(1., .84 / max(lum, 1e-3));   // never white
    if (uUnTone > .5) col = untone(col);
    gl_FragColor = vec4(col, t.a * uOpacity);
    #include <colorspace_fragment>
  }`;

export function buildHorizonClouds(scene: T.Scene, o: HorizonCloudOpts, sky: { uUnTone: T.IUniform; uExposure: T.IUniform; uInvIn: T.IUniform; uInvOut: T.IUniform }) {
  const R = o.radius ?? 400, drop = o.drop ?? 14, rings = o.rings ?? 1;
  let s = o.seed ?? 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pos: number[] = [], uv: number[] = [], ay: number[] = [], hz: number[] = [], idx: number[] = [];
  for (let ring = 0; ring < rings; ring++) {
    const r = R * (ring ? 1.18 : 1), n = Math.round(o.cards * (ring ? .7 : 1));
    for (let i = 0; i < n; i++) {
      const a = (i + rnd() * .6) / n * Math.PI * 2, tower = rnd() < (ring ? .55 : .3), cell = (tower ? 2 : 0) + (rnd() < .5 ? 1 : 0);
      const w = (tower ? 90 + rnd() * 70 : 170 + rnd() * 120) * (ring ? 1.15 : 1), h = w * (tower ? .7 + rnd() * .2 : .2 + rnd() * .08);
      const cx = Math.sin(a) * r, cz = Math.cos(a) * r, tx = Math.cos(a), tz = -Math.sin(a), y0 = -drop * (ring ? 1.18 : 1) - rnd() * 6;
      const u0 = (cell % 2) * .5, v0 = cell >= 2 ? 0 : .5, k = pos.length / 3;   // (canvas rows run down; texture v runs up)
      for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
        pos.push(cx + tx * sx * w / 2, y0 + sy * h, cz + tz * sx * w / 2);
        uv.push(u0 + (sx + 1) / 2 * .5, v0 + .5 * (sy ? 1 : 0) + (sy ? 0 : .5 * 20 / 256)); ay.push(sy); hz.push(ring ? .55 : .3);
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aY', new T.Float32BufferAttribute(ay, 1)); geo.setAttribute('aHaze', new T.Float32BufferAttribute(hz, 1)); geo.setIndex(idx);
  const U = {
    uAtlas: { value: atlas(o.seed ?? 5) }, uSunDir: { value: new T.Vector3(0, 1, 0) }, uKey: { value: new T.Color('#ffe8c8') }, uShade: { value: new T.Color('#a9b4d8') },
    uHorizon: { value: new T.Color('#ffe0b4') }, uMid: { value: new T.Color('#78b0e8') }, uTint: { value: new T.Color('#ffffff') }, uOpacity: { value: .96 },
    ...sky,
  };
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide, fog: false }));
  mesh.name = 'horizon-clouds'; mesh.frustumCulled = false; mesh.renderOrder = -9; scene.add(mesh);
  const tmp = new T.Color();
  return {
    mesh,
    /** follow the camera and take the mood's light: crowns in its key (sun glow toward the sun's colour), shade between
     *  its sky and its shade colour, feet in its horizon */
    tick(camera: T.Camera, m: HorizonLight) {
      mesh.position.set(camera.position.x, camera.position.y, camera.position.z);
      U.uSunDir.value.copy(m.sunDir);
      U.uKey.value.copy(m.glow).lerp(tmp.set('#ffffff'), .25).multiplyScalar(.95);
      U.uShade.value.copy(m.mid).lerp(m.shade ?? m.below, .45).multiplyScalar(.92);
      U.uHorizon.value.copy(m.horizon).multiplyScalar(.93); U.uMid.value.copy(m.mid);
      if (m.clouds) U.uTint.value.copy(m.clouds);
    },
  };
}
