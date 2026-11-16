import * as T from 'three';

// Lit rooms behind the glass (task H4: the conservatory's windows read as flat navy panels). Any glazing material gets a
// warm interior seen through it with real parallax: "interior mapping", a box room per cell of a world-space grid,
// traced per pixel from the view ray (back wall, floor, ceiling and side walls, light pooling low and warm, a few
// plant silhouettes on the back wall), blended under the glass's own lit reflection. No geometry, no extra draw.
// `glow` follows the time of day (brighter as the light goes: lamps on at dusk).

export interface InteriorOpts {
  /** room size (m): x, y, z cells of the world grid (deep enough on z for both faces of a 4 m-deep wing) */
  cell?: [number, number, number];
  /** warm light, wall and floor colours; how much of the room shows through the glass (0 … 1) */
  light?: string; wall?: string; floor?: string; show?: number;
}

export function interiorWindows(m: T.Material, o: InteriorOpts = {}) {
  const c = o.cell ?? [2.2, 6, 4.4];
  const U = {
    uICell: { value: new T.Vector3(...c) }, uILight: { value: new T.Color(o.light ?? '#ffc477') }, uIWall: { value: new T.Color(o.wall ?? '#e9c79a') },
    uIFloor: { value: new T.Color(o.floor ?? '#8a5a3c') }, uIShow: { value: o.show ?? .72 }, uIGlow: { value: 1 },
  };
  const prev = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? m.onBeforeCompile.bind(m) : null;
  const prevKey = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => {
    prev?.(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vIWorld;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vIWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vIWorld; uniform vec3 uICell, uILight, uIWall, uIFloor; uniform float uIShow, uIGlow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
      {
        // the view ray into the room behind this pixel (a little inside the glass, so a pane on a cell face is in a room)
        vec3 rd = normalize(vIWorld - cameraPosition), p = vIWorld + rd * .02;
        vec3 cellId = floor(p / uICell), lo = cellId * uICell, hi = lo + uICell;
        vec3 tW = (mix(lo, hi, step(0., rd)) - p) / rd;                  // distance to the room's far walls on each axis
        float t = min(tW.x, min(tW.y, tW.z)); vec3 q = p + rd * t, uvw = (q - lo) / uICell;
        vec3 room; float lightK;
        if (t == tW.y) {
          if (rd.y < 0.) { room = uIFloor * (.75 + .25 * step(.5, fract((uvw.x + uvw.z) * 3.))); lightK = .85; }       // a boarded floor
          else { room = uIWall * .55; lightK = .35; }                                                                 // ceiling
        } else {
          vec2 w = t == tW.x ? uvw.zy : uvw.xy;
          room = uIWall * (.8 + .2 * w.y);
          // leaves against the back wall: a few soft round shapes low down, darker
          float leaf = 0.; for (int i = 0; i < 4; i++) { vec2 c = vec2(fract(sin(dot(cellId.xz + float(i), vec2(12.9, 78.2))) * 437.6), .18 + .22 * fract(sin(float(i) * 7.1 + cellId.x) * 91.3)); leaf = max(leaf, smoothstep(.16, .1, length((w - c) * vec2(1., 1.4)))); }
          room = mix(room, uIFloor * .55, leaf * .8);
          lightK = (.5 + .5 * (1. - w.y)) * (1. - .55 * pow(abs(w.x - .5) * 2., 2.));   // the light pools low and warm, in the middle
        }
        float depth = clamp(t / max(uICell.x, uICell.z), 0., 1.);
        vec3 inside = room * uILight * (.35 + .9 * lightK) * (1. - .5 * depth) * uIGlow;
        outgoingLight = mix(outgoingLight, inside + outgoingLight * .35, uIShow);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => prevKey() + '|interior';
  m.needsUpdate = true;
  return U;
}
