import * as T from 'three';

// Lit rooms behind the glass (task H4: the conservatory's windows read as flat navy panels). Any glazing material gets a
// warm interior seen through it with real parallax: "interior mapping", a box room per cell of a world-space grid,
// traced per pixel from the view ray (back wall, floor, ceiling and side walls, light pooling low and warm, a few
// plant silhouettes on the back wall), blended under the glass's own lit reflection. No geometry, no extra draw.
// `glow` follows the time of day (brighter as the light goes: lamps on at dusk). Task K: layers (a lamp, a piece of
// furniture, curtains) stand in the room at their own depths, and the corners fall into shade.

export interface InteriorOpts {
  /** room size (m): x, y, z cells of the world grid (deep enough on z for both faces of a 4 m-deep wing) */
  cell?: [number, number, number];
  /** where the grid starts (m): put a cell face on the glass so a room runs the whole depth behind it (task K) */
  offset?: [number, number, number];
  /** warm light, wall and floor colours; how much of the room shows through the glass (0 … 1) */
  light?: string; wall?: string; floor?: string; show?: number;
  /** (task K) things standing in the room at their own depths, so it reads as a room when walking past (parallax
   *  against the back wall): a hanging lamp, a piece of furniture or a plant, curtains just inside the glass.
   *  Depths in metres in from the glass; heights as fractions of the room's height. Omit for the bare room. */
  layers?: RoomLayers;
}
export interface RoomLayers {
  /** a lamp hanging from the ceiling: depth in, height of the bulb, its colour */
  lamp?: { depth: number; at: number; color?: string };
  /** a dark piece of furniture or a plant against the light: depth in, its height, the colour */
  piece?: { depth: number; height: number; color?: string };
  /** curtains just inside the glass at the window's sides: depth in, how much of the width each covers, colour */
  curtain?: { depth: number; width: number; color?: string };
}

export function interiorWindows(m: T.Material, o: InteriorOpts = {}) {
  const c = o.cell ?? [2.2, 6, 4.4], L = o.layers ?? {};
  const U = {
    uICell: { value: new T.Vector3(...c) }, uIOff: { value: new T.Vector3(...(o.offset ?? [0, 0, 0])) }, uILight: { value: new T.Color(o.light ?? '#ffc477') }, uIWall: { value: new T.Color(o.wall ?? '#e9c79a') },
    uIFloor: { value: new T.Color(o.floor ?? '#8a5a3c') }, uIShow: { value: o.show ?? .72 }, uIGlow: { value: 1 },
    // (layers: depth, height, on; a zero depth turns one off)
    uILamp: { value: new T.Vector3(L.lamp?.depth ?? 0, L.lamp?.at ?? .7, L.lamp ? 1 : 0) }, uILampCol: { value: new T.Color(L.lamp?.color ?? '#ffd9a0') },
    uIPiece: { value: new T.Vector3(L.piece?.depth ?? 0, L.piece?.height ?? .3, L.piece ? 1 : 0) }, uIPieceCol: { value: new T.Color(L.piece?.color ?? '#4a3226') },
    uICurtain: { value: new T.Vector3(L.curtain?.depth ?? 0, L.curtain?.width ?? .14, L.curtain ? 1 : 0) }, uICurtainCol: { value: new T.Color(L.curtain?.color ?? '#b9574a') },
  };
  const prev = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? m.onBeforeCompile.bind(m) : null;
  const prevKey = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => {
    prev?.(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vIWorld;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vIWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vIWorld; uniform vec3 uICell, uIOff, uILight, uIWall, uIFloor, uILamp, uILampCol, uIPiece, uIPieceCol, uICurtain, uICurtainCol; uniform float uIShow, uIGlow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
      {
        // the view ray into the room behind this pixel (a little inside the glass, so a pane on a cell face is in a room)
        vec3 toP = vIWorld - cameraPosition, rd = toP * inversesqrt(max(dot(toP, toP), 1e-8)), p = vIWorld + rd * .02;
        vec3 cellId = floor((p - uIOff) / uICell), lo = cellId * uICell + uIOff, hi = lo + uICell;
        vec3 rs = mix(vec3(-1.), vec3(1.), step(0., rd)) * max(abs(rd), vec3(1e-4));                 // (no division by zero along an axis)
        vec3 tW = (mix(lo, hi, step(0., rd)) - p) / rs;                 // distance to the room's far walls on each axis
        float t = min(tW.x, min(tW.y, tW.z)); vec3 q = p + rd * t, uvw = (q - lo) / uICell;
        vec3 room; float lightK; vec2 w;
        if (t == tW.y) {
          w = uvw.xz;
          if (rd.y < 0.) { room = uIFloor * (.7 + .3 * step(.5, fract((uvw.x + uvw.z) * 3.))); lightK = .85; }       // a boarded floor
          else { room = uIWall * .4; lightK = .25; }                                                                  // ceiling
        } else {
          w = t == tW.x ? uvw.zy : uvw.xy;
          room = uIWall * (.8 + .2 * w.y);
          // leaves against the back wall: a few soft round shapes low down, darker
          float leaf = 0.; for (int i = 0; i < 4; i++) { vec2 c = vec2(fract(sin(dot(cellId.xz + float(i), vec2(12.9, 78.2))) * 437.6), .18 + .22 * fract(sin(float(i) * 7.1 + cellId.x) * 91.3)); leaf = max(leaf, smoothstep(.16, .1, length((w - c) * vec2(1., 1.4)))); }
          room = mix(room, uIFloor * .55, leaf * .45);
          // (task K) a doorway through to the next lit room, or a framed picture, by room
          float rs2 = fract(sin(dot(cellId.xz + vec2(t == tW.x ? 7. : 0.), vec2(27.1, 61.7))) * 917.3);
          if (rs2 > .55) { float dx = abs(w.x - (.25 + .5 * fract(rs2 * 13.))), door = step(dx, .13) * step(w.y, .55), jamb = step(dx, .16) * step(w.y, .59) - door;
            room = mix(room, uIWall * 1.25, door); room = mix(room, uIFloor * .4, jamb); }
          else { vec2 fp = abs(w - vec2(.3 + .4 * fract(rs2 * 7.), .62)); float pic = step(fp.x, .14) * step(fp.y, .1), rimP = step(fp.x, .16) * step(fp.y, .12) - pic;
            room = mix(room, mix(uIFloor * .5, vec3(.25, .35, .4), .5), pic); room = mix(room, vec3(.9, .7, .35), rimP); }
          float wx = abs(w.x - .5) * 2.;
          lightK = (.5 + .5 * (1. - w.y)) * (1. - .55 * wx * wx);   // the light pools low and warm, in the middle
        }
        // (task K) corners and seams in shade: the box reads as a room, not a painted panel
        vec2 e = min(w, 1. - w); float corner = smoothstep(0., .16, e.x) * smoothstep(0., .16, e.y);
        lightK *= .45 + .55 * corner;
        float depth = clamp(t / max(uICell.x, uICell.z), 0., 1.);
        vec3 inside = room * uILight * (.3 + 1. * lightK) * (1. - .55 * depth) * uIGlow;
        // things standing in the room at their own depths (cards facing the glass), nearest drawn last
        // the way into the room: across the pane (from its screen-space slope, so a model's normals do not matter), snapped
        // to the room's axis (x or z); never normalised, so a degenerate pixel just skips the cards
        vec3 dn = cross(dFdx(vIWorld), dFdy(vIWorld));
        vec3 into = abs(dn.x) > abs(dn.z) ? vec3(rd.x >= 0. ? 1. : -1., 0., 0.) : vec3(0., 0., rd.z >= 0. ? 1. : -1.);
        float din = dot(rd, into);
        if (din > .05) {
          vec3 side = vec3(into.z, 0., -into.x); side *= inversesqrt(max(dot(side, side), 1e-8));
          float wCell = abs(dot(uICell, abs(side)));
          // a piece of furniture or a potted tree, by room: a dark shape on the floor against the light, lit along its top
          if (uIPiece.z > .5) {
            float tc = (uIPiece.x - .02) / din;
            if (tc < t) { vec3 h = p + rd * tc; float u = fract(dot(h, side) / wCell), v = (h.y - lo.y) / uICell.y;
              float seed = fract(sin(dot(cellId.xz, vec2(41.3, 17.9))) * 353.7), cx = .3 + .4 * seed, ht = uIPiece.y * (.8 + .4 * fract(seed * 7.));
              float on, top;
              if (seed < .5) {   // a potted tree: a pot, a thin trunk, a round crown
                float pot = step(abs(u - cx), .07) * step(v, .07), trunk = step(abs(u - cx), .012) * step(v, ht);
                float cr = length((vec2(u, v) - vec2(cx, ht)) * vec2(wCell, uICell.y)) / (.35 * uICell.y * uIPiece.y);
                on = max(max(pot, trunk), step(cr, 1.)); top = smoothstep(.6, 1., cr) * step(ht, v);
              } else {           // a cabinet with shelves, lit along its edges
                float hw = .14 + .06 * seed, box = step(abs(u - cx), hw) * step(v, ht * .8);
                on = box; top = max(smoothstep(.03, .0, abs(v - ht * .8)), step(.8, fract(v / (ht * .8) * 4.)) * .5) * box;
              }
              inside = mix(inside, uIPieceCol * uILight * (.3 + .6 * top) * uIGlow, on); } }
          // a lamp on a cord: the bulb glows (it reads as light, and its halo moves against the back wall as you pass)
          if (uILamp.z > .5) {
            float tc = (uILamp.x - .02) / din;
            if (tc < t) { vec3 h = p + rd * tc; float u = fract(dot(h, side) / wCell) - .5, v = (h.y - lo.y) / uICell.y;
              float r = length(vec2(u * wCell, (v - uILamp.y) * uICell.y));
              float cord = step(abs(u * wCell), .015) * step(uILamp.y, v);
              float shade = step(r, .16) * step(uILamp.y, v - .005);
              inside = mix(inside, uIFloor * .25, max(cord, shade));
              inside += uILampCol * (smoothstep(.12, .0, r) * 2.5 + smoothstep(.9, .0, r) * .25) * uIGlow; } }
          // curtains just inside the glass at the sides, in soft folds
          if (uICurtain.z > .5) {
            float tc = (uICurtain.x - .01) / din;
            if (tc < t) { vec3 h = p + rd * tc; float u = fract(dot(h, side) / wCell), edge = min(u, 1. - u);
              float on = step(edge, uICurtain.y);
              inside = mix(inside, uICurtainCol * uILight * (.45 + .25 * sin(u * 70.)) * (.6 + .4 * smoothstep(0., uICurtain.y, edge)) * uIGlow, on); } }
        }
        outgoingLight = mix(outgoingLight, inside + outgoingLight * .35, uIShow);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => prevKey() + '|interior';
  m.needsUpdate = true;
  return U;
}
