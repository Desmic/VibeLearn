import * as T from 'three';

// Figures in the light of a sun whose shadow map is drawn once and kept (task FG1). Two pieces, each useful alone:
//
//  - `standInLight(mesh, { own })`: a figure is darkened by the kept map, so the shade of a wall climbs over a body that walks into it.
//    A figure that was drawn INTO the map as it once stood would be darkened by its own old shadow; so the map is read from a point
//    `own` metres nearer the sun: its own body is then behind the reading and the wall still in front. A figure that is not in the map
//    needs next to nothing. What it costs: shade thrown from less than `own` metres away is not seen on that figure.
//  - `liveShadow(renderer, sun)`: the shadow of a few moving figures, laid into the kept map itself each frame. The patch of the map
//    where a figure stands (seen from the sun: no larger than its body) is put aside, the figure's depth is drawn over it, and the
//    patch is put back before the next. Every surface that reads the sun's shadow then has it, with the same softness, and no
//    material knows of it. It uses the direction the map was last drawn with, so it always agrees with the shadows beside it.
//
// Nothing here keeps an angle of its own. Game-agnostic. For orthographic (directional) lights; the first one that casts is the sun.

/** 1: figures stand in the light; 0: as if nothing shaded them (one number for all: an A/B while the game runs) */
export const STAND_IN_LIGHT = { value: 1 };
/** how much of `hold` below is given (one number for all: 0 none, 1 as asked) */
export const HOLD_FACES = { value: 1 };
/** how much of `apart` below is given (one number for all) */
export const SET_APART = { value: 1 };
type Reading = { own: { value: number }; hold: { value: number }; apart: { value: number }; face: { value: T.Vector2 } };
const owns = new WeakMap<T.Material, Reading>();
const isLit = (m: T.Material) => { const x = m as T.Material & Record<string, unknown>; return !!(x.isMeshLambertMaterial || x.isMeshStandardMaterial || x.isMeshPhongMaterial || x.isMeshToonMaterial); };

function read(m: T.Material, o: StandOpts) {
  const had = owns.get(m); if (had) { had.own.value = o.own; if (o.hold !== undefined) had.hold.value = o.hold; if (o.apart !== undefined) had.apart.value = o.apart; if (o.face) had.face.value.set(...o.face); return; }
  const U: Reading = { own: { value: o.own }, hold: { value: o.hold ?? 0 }, apart: { value: o.apart ?? 0 }, face: { value: new T.Vector2(...(o.face ?? [-2, -1])) } }; owns.set(m, U);
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
  // (three's own key is the hook's text, and this hook's text is the same whatever it wraps: the wrapped one's text stands in)
  const k0 = key === T.Material.prototype.customProgramCacheKey ? () => prev.toString() : key.bind(m);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    if (sh.vertexShader.includes('vlOwnShade')) return;   // (a copy made of a material that has it already)
    const at = '#include <shadowmap_vertex>';
    if (!sh.vertexShader.includes(at)) { console.warn('[kit] live-shadow: no place for the reading in', m.name || m.type); return; }
    sh.uniforms.vlOwnShade = U.own; sh.uniforms.vlStandOn = STAND_IN_LIGHT; sh.uniforms.vlHold = U.hold; sh.uniforms.vlHoldOn = HOLD_FACES; sh.uniforms.vlFace = U.face; sh.uniforms.vlApart = U.apart; sh.uniforms.vlApartOn = SET_APART;
    // held against the light: where the lens looks toward the sun, the sunlit ground before the figure throws the sun's light back on the side
    // turned to the lens; most on the face, less on the clothes, and only where the sun itself does not reach. The sun's side gets a brighter edge.
    // Where the ground just before the figure (toward the lens) has no sun, three tenths are left: what sunlit things farther off give (FG1-R2).
    // With the sun behind the lens it is nothing. (VL_WORLD: the painted light is in, which says how much sun a point has, vlLit)
    // `apart` (FG1-R8): in shade, the open sky draws an edge round the figure, strongest on what faces up. It is added, not multiplied by the
    // cloth's own colour: a dark cloth swallows any light that falls on it, so nothing else lifts it off a dark ground.
    sh.fragmentShader = 'uniform float vlHold, vlHoldOn, vlApart, vlApartOn;\nuniform vec2 vlFace;\nvarying float vlRestY;\nvarying vec4 vlFoot;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `
      #if defined( RE_IndirectDiffuse ) && defined( VL_WORLD ) && NUM_DIR_LIGHTS > 0
      { vec3 vlSunD = directionalLights[ 0 ].direction; float vlAgainst = smoothstep( .1, .75, dot( - geometryViewDir, vlSunD ) ), vlTo = saturate( dot( geometryNormal, geometryViewDir ) );
        float vlEdge = pow( 1. - vlTo, 3. ) * smoothstep( -.2, .5, dot( geometryNormal, vlSunD ) );
        float vlGive = vlHold * vlHoldOn * vlAgainst;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        if ( vlGive > .001 && receiveShadow ) vlGive *= .3 + .7 * getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vlFoot );
        #endif
        #if NUM_HEMI_LIGHTS > 0
        { vec3 vlSky = hemisphereLights[ 0 ].skyColor; vlSky /= max( 1e-3, max( vlSky.r, max( vlSky.g, vlSky.b ) ) ); float vlUp = dot( geometryNormal, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
          reflectedLight.directDiffuse += vlSky * dot( directionalLights[ 0 ].color, vec3( .3333 ) ) * vlApart * vlApartOn * ( 1. - vlLit ) * pow( 1. - vlTo, 2.5 ) * ( .6 + .4 * vlUp ); }
        #endif
        irradiance += directionalLights[ 0 ].color * vlGive * ( ( .3 + .7 * vlTo ) * ( 1. - vlLit ) * mix( .4, 1., smoothstep( vlFace.x, vlFace.y, vlRestY ) ) + 1.5 * vlEdge ); }
      #endif
      #include <lights_fragment_end>`);
    // the light's depth is linear in metres: the length of the matrix's third row is one metre of it
    sh.vertexShader = 'uniform float vlOwnShade, vlStandOn;\nvarying float vlRestY;\nvarying vec4 vlFoot;\n' + sh.vertexShader.replace(at, at + `
      vlRestY = position.y; vlFoot = vec4( 0., 0., 0., 1. );
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      { mat4 vlM = directionalShadowMatrix[ 0 ]; float vlMetre = length( vec3( vlM[ 0 ].z, vlM[ 1 ].z, vlM[ 2 ].z ) );
        vDirectionalShadowCoord[ 0 ].z -= ( vlOwnShade + 1e4 * ( 1. - vlStandOn ) ) * vlMetre;
        // the ground 1.2 m before the figure's feet, toward the lens; read 2.4 m nearer the sun, past the figure's own shadow, which falls just there
        vec3 vlAt = modelMatrix[ 3 ].xyz, vlGo = cameraPosition - vlAt; vlGo.y = 0.; vlAt += 1.2 * vlGo / max( .01, length( vlGo ) );
        vlFoot = vlM * vec4( vlAt, 1. ); vlFoot.z -= 2.4 * vlMetre; }
      #endif`);
  };
  m.customProgramCacheKey = () => k0() + '|vl-stand';
}

/** Every lit mesh under `root` takes the sun's kept shadow. Call it where the figure is made: after its materials' other hooks, before
 *  they are first compiled or copied. `own`: metres toward the sun the map is read from; about 1 for somebody who is in the map as they
 *  stood (all their pieces, also those that cast nothing), about .1 for somebody who is not. */
export interface StandOpts { own: number;
  /** held against the light when the lens looks toward the sun: the share of the sun's light thrown back at them (0 none; about .2) */
  hold?: number;
  /** set apart from a dark ground while in shade: an edge of the open sky's colour, as a share of the sun's strength (0 none; about .05) */
  apart?: number;
  /** heights in the mesh at rest between which the clothes' share becomes the face's (m); left out: all of it is face */
  face?: [number, number] }
export function standInLight(root: T.Object3D, o: StandOpts) {
  root.traverse(x => {
    const m = x as T.Mesh; if (!m.isMesh || !m.material) return;
    const lit = (Array.isArray(m.material) ? m.material : [m.material]).filter(isLit); if (!lit.length) return;
    for (const q of lit) read(q, o); m.receiveShadow = true;
  });
}

/** Figures that are in the kept map as they stood, and then walk off: the shade they left would fall on whoever passes (FG1-R7). `tick` takes such
 *  a figure out of the map and puts it back once it has stood still for a second; true when the map should be drawn anew. `t` s. */
export function walkedOff(figures: () => T.Object3D[], far = .7) {
  type Known = { at: T.Vector3; last: T.Vector3; since: number; out: T.Mesh[] | null };
  const known = new WeakMap<T.Object3D, Known>(), p = new T.Vector3();
  return { tick(t: number) {
    let anew = false;
    for (const f of figures()) {
      p.setFromMatrixPosition(f.matrixWorld); const k = known.get(f);
      if (!k) { known.set(f, { at: p.clone(), last: p.clone(), since: t, out: null }); continue; }
      if (k.last.distanceToSquared(p) > .0025) { k.last.copy(p); k.since = t; }
      if (!k.out) {
        if (k.at.distanceToSquared(p) < far * far) continue; k.at.copy(p);
        const cast: T.Mesh[] = []; f.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.castShadow) cast.push(m); }); if (!cast.length) continue;
        for (const m of cast) m.castShadow = false; k.out = cast; anew = true;
      } else if (t - k.since > 1) { for (const m of k.out) m.castShadow = true; k.out = null; k.at.copy(p); anew = true; }
    }
    return anew;
  } };
}

export interface LiveFigure {
  /** the figure; its meshes must not be culled by the view (frustumCulled false), or their pose is not sent on frames they are out of it */
  root: T.Object3D;
  /** a ball round it that holds everything it throws: its middle above the root's place, and its radius (m) */
  middle: number; radius: number;
  /** which of its meshes throw a shadow. Asked by the piece, never by castShadow: that flag is the kept map's, and stays off */
  casts: (m: T.Mesh) => boolean;
  /** 0 gone .. 1 whole, for a figure that comes together from the ground up; `height`: how tall it is at rest (m) */
  whole?: () => number; height?: number;
}
interface Patch { fig: LiveFigure; rt: T.WebGLRenderTarget | null; box: [number, number, number, number] | null; mat: T.MeshDepthMaterial; form: { value: number } }

export function liveShadow(renderer: T.WebGLRenderer, sun: T.DirectionalLight) {
  const patches: Patch[] = [], shadow = sun.shadow, gl = renderer.getContext() as WebGL2RenderingContext, R = renderer as any;
  const at = new T.Vector3(), cut = new T.Vector4(), stats = { draws: 0, frames: 0, texels: 0 };
  let stale = true; const drawn = { value: 0 };   // (1: a figure's shadow is in the map this frame)
  const depth = (f: LiveFigure, form: { value: number }) => {
    const m = new T.MeshDepthMaterial({ side: T.DoubleSide }), tall = { value: f.height ?? 1.7 };
    m.onBeforeCompile = sh => {
      sh.uniforms.lsForm = form; sh.uniforms.lsTall = tall;
      sh.vertexShader = 'varying vec3 lsAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n lsAt = position;');
      sh.fragmentShader = 'uniform float lsForm, lsTall; varying vec3 lsAt;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if ( lsForm < .999 ) { float g = fract( sin( dot( floor( lsAt * 48. ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); if ( lsAt.y / lsTall * .66 + g * .33 > lsForm ) discard; }`);
    };
    m.customProgramCacheKey = () => 'vl-live-shadow'; return m;
  };
  /** the depth of a rectangle of one target into another (three's own copy takes a part of a depth picture wrongly in r186) */
  const copy = (from: T.WebGLRenderTarget, fx: number, fy: number, to: T.WebGLRenderTarget, tx: number, ty: number, w: number, h: number) => {
    for (const t of [from, to]) if (!R.properties.get(t).__webglFramebuffer) renderer.initRenderTarget(t);
    renderer.setRenderTarget(to);   // (its scissor is off: a copy is cut by it)
    R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, R.properties.get(from).__webglFramebuffer); R.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.properties.get(to).__webglFramebuffer);
    gl.blitFramebuffer(fx, fy, fx + w, fy + h, tx, ty, tx + w, ty + h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  };
  const boxOf = (f: LiveFigure): Patch['box'] => {
    const e = shadow.matrix.elements, W = shadow.map!.width, H = shadow.map!.height;
    at.setFromMatrixPosition(f.root.matrixWorld); at.y += f.middle; at.applyMatrix4(shadow.matrix);
    const rx = f.radius * Math.hypot(e[0], e[4], e[8]), ry = f.radius * Math.hypot(e[1], e[5], e[9]);
    const x0 = Math.max(0, Math.floor((at.x - rx) * W)), y0 = Math.max(0, Math.floor((at.y - ry) * H)), x1 = Math.min(W, Math.ceil((at.x + rx) * W)), y1 = Math.min(H, Math.ceil((at.y + ry) * H));
    return x1 > x0 && y1 > y0 && at.z > 0 && at.z < 1 ? [x0, y0, x1 - x0, y1 - y0] : null;
  };
  const lay = (P: Patch, camera: T.Camera) => {
    const f = P.fig, live = shadow.map as T.WebGLRenderTarget, cam = shadow.camera;
    P.form.value = f.whole?.() ?? 1; if (P.form.value <= .001) return;
    for (let q: T.Object3D | null = f.root; q; q = q.parent) if (!q.visible) return;
    const b = boxOf(f); if (!b) return;
    if (!P.rt || P.rt.width < b[2] || P.rt.height < b[3]) {
      P.rt?.dispose(); P.rt = new T.WebGLRenderTarget(b[2] + 4, b[3] + 4); P.rt.depthTexture = new T.DepthTexture(b[2] + 4, b[3] + 4, T.UnsignedIntType); P.rt.texture.name = 'live-shadow'; }
    copy(live, b[0], b[1], P.rt, 0, 0, b[2], b[3]); P.box = b; drawn.value = 1;
    renderer.setRenderTarget(live); R.state.setBlending(T.NoBlending); R.state.buffers.depth.setTest(true);
    R.state.scissor(cut.set(b[0], b[1], b[2], b[3])); R.state.setScissorTest(true);   // (nothing is drawn where nothing was put aside)
    f.root.traverseVisible(o => {
      const m = o as T.Mesh; if (!m.isMesh || !m.layers.test(camera.layers) || !f.casts(m)) return;
      m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld);
      if (Array.isArray(m.material)) for (const g of m.geometry.groups) R.renderBufferDirect(cam, null, m.geometry, P.mat, m, g);
      else R.renderBufferDirect(cam, null, m.geometry, P.mat, m, null);
      stats.draws++;
    });
    stats.texels = b[2] * b[3];
  };
  // three draws its shadow maps at the start of every pass over the world; the figures are laid in right behind it, at the first pass of a frame
  let map: any = null;
  const hook = () => {
   if (renderer.shadowMap === map) return;
   map = renderer.shadowMap; for (const P of patches) P.box = null;   // (a lost picture card: three makes its shadow maps' drawer anew, and nothing put aside is left)
   const own = map.render as (l: T.Light[], s: T.Scene, c: T.Camera) => void;
   map.render = function (this: unknown, lights: T.Light[], scene: T.Scene, camera: T.Camera) {
    const ours = lights.includes(sun), fresh = ours && map.enabled && (map.autoUpdate || map.needsUpdate) && (shadow.autoUpdate || shadow.needsUpdate);
    own.call(map, lights, scene, camera);
    if (!ours || !map.enabled || !shadow.map || !(stale || fresh)) return; stale = false;
    if (fresh) for (const P of patches) P.box = null;   // (drawn anew: nothing of a figure is left in it)
    if (!patches.length) return;
    const target = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel();
    // put back in the turned order, so patches that overlapped come out clean
    for (let i = patches.length - 1; i >= 0; i--) { const P = patches[i], b = P.box; if (b && P.rt) copy(P.rt, 0, 0, shadow.map as T.WebGLRenderTarget, b[0], b[1], b[2], b[3]); P.box = null; }
    drawn.value = 0; if (api.on) for (const P of patches) lay(P, camera);
    stats.frames++; renderer.setRenderTarget(target, face, mip);
   };
  };
  const api = {
    /** off: the map is put back as it was at the next frame */
    on: true, stats,
    add(fig: LiveFigure) { const form = { value: 1 }; patches.push({ fig, rt: null, box: null, mat: depth(fig, form), form }); },
    /** a figure's soft spot on the ground (an unlit see-through material): thinned to `thin` of itself only where the sun reaches the ground and
     *  the figure's shadow was drawn; in shade it stays whole, or the figure would lose its footing there (FG1-R1) */
    spot(m: T.MeshBasicMaterial, thin: number) {
      const near = { value: 0 };
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { lsSun: { get value() { const e = shadow.matrix.elements; near.value = 2.4 * Math.hypot(e[2], e[6], e[10]); return shadow.matrix; } }, lsNear: near, lsMap: { get value() { return shadow.map?.depthTexture ?? null; } }, lsDrawn: drawn, lsThin: { value: thin } });
        sh.vertexShader = 'uniform mat4 lsSun; varying vec4 lsOn;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n lsOn = lsSun * modelMatrix * vec4( position, 1. );');
        sh.fragmentShader = 'uniform sampler2DShadow lsMap; uniform float lsNear, lsDrawn, lsThin; varying vec4 lsOn;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n diffuseColor.a *= mix( 1., lsThin, lsDrawn * texture( lsMap, vec3( lsOn.xy, lsOn.z - lsNear ) ) );');
      };
      m.customProgramCacheKey = () => 'vl-live-spot'; m.needsUpdate = true;
    },
    /** once a frame, before anything is drawn */
    tick() { hook(); stale = true; },
  };
  hook(); return api;
}
export type LiveShadow = ReturnType<typeof liveShadow>;
