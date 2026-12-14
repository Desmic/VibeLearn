import * as T from 'three';

// (C2b) the look of a generated model in the game. The generated heroes come with a painted albedo (its own occlusion, its
// own soft light); the city's painted path (graphic-material.ts graphicMineral, painted.ts) assumes flat colour on big
// planes. This wraps a generated hero's material from here (those files stay as they are):
//   - its own shade: graphicMineral's navy shade family is turned into a softer, warmer one (`shadeFamily`: the colour the
//     unlit part is multiplied by, and the lit amount it turns over), and the painted terminator's band (crisp at N.L .06 to
//     .20) is widened to `band`, so a detailed textured surface turns from sun to shade as its render does;
//   - a floor under its shade: in the unlit part its diffuse colour times `fill` (a warm, sky-and-bounce light) is added, so
//     its shade is no darker than the Conservatory's;
//   - the world-space wash and grain at `mineral` (weak: the texture already has paint in it), the painted strokes' grain
//     scaled by `grain`;
//   - its vertex colour (the import's occlusion) taken as a floor: max(vertex colour, `aoFloor`);
//   - its palette tone [saturation, value] (city.ts toned's, applied here: this material inlines the colour chunk).
// (C2c) with metal (the generator's metalness, and the sky probe to reflect), the lit amount counts the sun's specular too, and
// the floor in shade is mostly for the non-metal part (a metal's shade is its reflection of the sky).
// `genlook=` (look-dev, a list) switches one part back to the C2 path to measure it alone: vc (the vertex colours as C2
// baked them, without the floor), shade (graphicMineral's shade family and the crisp band), fill (no floor in shade),
// mineral (C2's wash .12), grain (the full stroke grain), normals (smooth every vertex by position: a probe).
export interface GenLook {
  /** the shade family: [r, g, b] the unlit part is multiplied by, and [lo, hi] the lit amount it turns over */
  shade: [number, number, number]; shadeTurn: [number, number];
  /** the lit part's tint (graphicMineral's: a warm 1.035, 1, .93; the sun is already warm) */
  lit: [number, number, number];
  /** the painted terminator's band on N.L (the game's: .06 to .20) */
  band: [number, number];
  /** the light added in shade, as a share of the diffuse colour (linear rgb) */
  fill: [number, number, number];
  /** graphicMineral's wash and grain strength; the painted strokes' grain scale (1: as every material) */
  mineral: number; grain: number;
  /** the vertex colour's floor (the import's occlusion never darker than this) */
  aoFloor: number;
}

const PARTS = ['vc', 'shade', 'fill', 'mineral', 'grain'];
/** the parts taken the C2 way: `genlook=shade,fill`; `genlook=c2` all of them, and with `new-<part>` that one the new way (a
 *  fix alone); `normals` (a probe) smooths the normals by position */
export const genOff = () => {
  const t = (new URLSearchParams(location.search).get('genlook') ?? '').split(',').filter(Boolean);
  const off = new Set(t.includes('c2') ? PARTS : t.filter(x => !x.startsWith('new-')));
  for (const x of t) if (x.startsWith('new-')) off.delete(x.slice(4)); if (t.includes('normals')) off.add('normals');
  return off;
};

const f = (n: number) => n.toFixed(4);
const v3 = (a: number[]) => `vec3(${a.map(f).join(',')})`;

/** (C4) what a generated material may carry besides its look: `tint` (C3, below); `navy`: the generator's dark blue (hue
 *  [from, to] deg, HSV value under `v`) turned toward `to` (dusk violet) by `k`, its value lifted to `lift` of the violet's;
 *  `top`: the court's slabs (`map`, `metres` a repeat, linear `tint`, `k` of it) multiplied into the up-facing surfaces (normal
 *  y over `up`) within 3 m under the model's walking top `y` (its own space), and their value times `topV` */
export interface GenExtra { tint?: boolean;
  navy?: { hue: [number, number]; v: number; to: T.Color; k: number; lift: number };
  top?: { map: T.Texture; metres: number; k: number; up: [number, number]; tint: [number, number, number]; topV: number; y: number } }

/** the generated hero's material: a standard material with its own wash, grain, shade family, band and floor (see above) */
/** (C3) `tint`: the mesh carries a per-instance colour (`genTint`, an instanced attribute: rgb, its gain in it), multiplied
 *  into the albedo after the occlusion's floor: the streets' copies of a generated hero, each a shade apart */
export function genSurface(m: T.MeshStandardMaterial, look: GenLook, tone: [number, number], off = genOff(), extra: boolean | GenExtra = false) {
  const C = T.ShaderChunk as unknown as Record<string, string>;
  const X: GenExtra = typeof extra === 'boolean' ? { tint: extra } : extra, tint = !!X.tint, top = X.top, navy = X.navy;
  m.onBeforeCompile = sh => {
    if (top) sh.uniforms.genPave = { value: top.map };
    sh.vertexShader = (tint ? 'attribute vec3 genTint; varying vec3 vGenTint;\n' : '') + (top ? 'varying float genMY; varying vec3 genWN;\n' : '') + 'varying vec3 genPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>${tint ? '\n      vGenTint = genTint;' : ''}${top ? `
      genMY = position.y; vec3 genN = normal;
      #ifdef USE_INSTANCING
      genN = mat3(instanceMatrix) * genN;
      #endif
      genWN = mat3(modelMatrix) * genN;` : ''}
      vec4 genP = vec4(position, 1.);
      #ifdef USE_INSTANCING
      genP = instanceMatrix * genP;
      #endif
      genPos = (modelMatrix * genP).xyz;`);
    const mineral = off.has('mineral') ? .12 : look.mineral, grain = off.has('grain') ? 1 : look.grain;
    // the painted strokes' grain (painted.ts, every lit material: 1 -/+ .16 by the stroke) scaled by `grain`
    let colour = C.color_fragment;
    colour = colour.replace(/diffuseColor\.rgb \*= 1\.0 - ([\d.]+) \+ ([\d.]+) \* vlStrokeV;/, (_, a, b) => `diffuseColor.rgb *= 1.0 - ${f(+a * grain)} + ${f(+b * grain)} * vlStrokeV;`);
    if (!colour.includes(f(.16 * grain)) && grain !== 1) console.warn('[city] gen-look: the stroke grain hook did not apply');
    // the vertex colour (occlusion) with its floor; the wash and grain at `mineral`
    const floor = off.has('vc') ? 0 : look.aoFloor;
    colour = colour.replace('diffuseColor *= vColor;', `diffuseColor *= vec4(max(vColor.rgb, vec3(${f(floor)})), vColor.a);`);
    if (!colour.includes(`vec3(${f(floor)})`)) console.warn('[city] gen-look: the vertex colour hook did not apply');
    if (tint) colour += '\n      diffuseColor.rgb *= vGenTint;';
    // (C4) the navy toward dusk violet (in sRGB-ish HSV), before the tint
    if (navy) { const h = { h: 0, s: 0, l: 0 }; navy.to.getHSL(h); const vc = navy.to.clone().convertLinearToSRGB(), vv = Math.max(vc.r, vc.g, vc.b);
      colour = colour.replace('diffuseColor.rgb *= vGenTint;', `{ vec3 q = genHsv(pow(max(diffuseColor.rgb, vec3(0.)), vec3(1. / 2.2)));
        float hd = q.x * 360., w = smoothstep(${f(navy.hue[0] - 12)}, ${f(navy.hue[0])}, hd) * (1. - smoothstep(${f(navy.hue[1])}, ${f(navy.hue[1] + 12)}, hd)) * (1. - smoothstep(${f(navy.v - .12)}, ${f(navy.v)}, q.z)) * smoothstep(.1, .22, q.y);
        q.x = mix(q.x, ${f(h.h)}, w * ${f(navy.k)}); q.z = mix(q.z, max(q.z, ${f(vv * navy.lift)}), w);
        diffuseColor.rgb = pow(genRgb(q), vec3(2.2)); }
      diffuseColor.rgb *= vGenTint;`); }
    // (C4) the tops keep their paving: the court's slabs on the up-facing surfaces near the walking top
    if (top) colour += `
      { float genUp = smoothstep(${f(top.up[0])}, ${f(top.up[1])}, normalize(genWN).y) * smoothstep(${f(top.y - 3)}, ${f(top.y - 1)}, genMY);
        vec3 genPv = texture2D(genPave, genPos.xz / ${f(top.metres)}).rgb * ${v3(top.tint)};
        genPv *= 1. - .16 * genNoise(genPos * vec3(.12, 0., .12)) - .08 * genNoise(genPos * vec3(.6, 0., .6));   // (broad patches of value: a top is not one flat field)
        diffuseColor.rgb *= mix(vec3(1.), genPv * ${f(top.topV)}, genUp * ${f(top.k)}); }`;
    sh.fragmentShader = (tint ? 'varying vec3 vGenTint;\n' : '') + (top ? 'varying float genMY; varying vec3 genWN; uniform sampler2D genPave;\n' : '') + (navy ? `vec3 genHsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}
      vec3 genRgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}\n` : '') + `varying vec3 genPos;
      float genHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float genNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(genHash(i),genHash(i+vec3(1,0,0)),f.x),mix(genHash(i+vec3(0,1,0)),genHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(genHash(i+vec3(0,0,1)),genHash(i+vec3(1,0,1)),f.x),mix(genHash(i+vec3(0,1,1)),genHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
      ` + sh.fragmentShader.replace('#include <color_fragment>', colour + `
      diffuseColor.rgb *= 1.0 - ${f(mineral)} * (.65 * genNoise(genPos * vec3(3.2, 12., 3.2)) + .35 * genNoise(genPos * 48.));
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))), diffuseColor.rgb, ${f(tone[0])}) * ${f(tone[1])};`);
    // the terminator's band
    const band = off.has('shade') ? [.06, .20] : look.band;
    const lights = C.lights_fragment_begin.replace(/smoothstep\(([\d.]+) \+ vlJit \* 0\.6, ([\d.]+) \+ vlJit \* 0\.6, vlNL\)/, `smoothstep(${f(band[0])} + vlJit * 0.6, ${f(band[1])} + vlJit * 0.6, vlNL)`);
    if (!lights.includes(f(band[1]) + ' + vlJit')) console.warn('[city] gen-look: the band hook did not apply');
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', lights);
    // the shade family and the floor in shade
    const shade = off.has('shade') ? [.69, .82, 1.20] : look.shade, turn = off.has('shade') ? [.06, .54] : look.shadeTurn;
    const fill = off.has('fill') ? [0, 0, 0] : look.fill;
    sh.fragmentShader = sh.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', `
      vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
      float genLitRatio = length(reflectedLight.directDiffuse + reflectedLight.directSpecular) / (length(totalDiffuse + totalSpecular) + .001);
      float genLit = smoothstep(${f(turn[0])}, ${f(turn[1])}, genLitRatio);
      outgoingLight *= mix(${v3(shade)}, ${v3(off.has('shade') ? [1.035, 1, .93] : look.lit)}, genLit);
      outgoingLight += diffuseColor.rgb * ${v3(fill)} * (1. - genLit) * (1. - .6 * metalnessFactor);`);
  };
  m.customProgramCacheKey = () => `vl-gen-look-${JSON.stringify(look)}-${tone}-${[...off].join('.')}${tint ? '-tint' : ''}${navy ? '-navy' + JSON.stringify([navy.hue, navy.v, navy.to.getHex(), navy.k, navy.lift]) : ''}${top ? '-top' + JSON.stringify([top.k, top.up, top.metres, top.tint, top.topV, top.y]) : ''}`;
  return m;
}

/** look-dev probe (genlook=normals): every vertex's normal the mean of those at its position (UV seams welded for shading) */
export function smoothByPosition(g: T.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal; if (!n) return;
  const key = (i: number) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  const sum = new Map<string, T.Vector3>(), v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { const k = key(i); const s = sum.get(k) ?? sum.set(k, new T.Vector3()).get(k)!; s.add(v.fromBufferAttribute(n, i)); }
  for (let i = 0; i < p.count; i++) { const s = sum.get(key(i))!.clone().normalize(); n.setXYZ(i, s.x, s.y, s.z); }
  n.needsUpdate = true;
}
