import * as T from 'three';

// What a made light looks like (task LN1, AV4-P04). A lit part (kit/made-things.ts `lit`) was the town's cloth material with its own
// light on top of the sun's: every side of it past white, so a lantern was a white square and the picture's glow made a blob of
// it. Here it is lit from within instead: warm and deep at its edges, bright toward the eye at its middle, the brightest spot
// just past what the picture's glow takes up, so it has a soft halo of its own and keeps its shape near, far, and by the dozen.
// The sun adds nothing to it.

const HEAD_V = 'varying vec3 vLampN, vLampV; varying float vLampY; uniform vec2 uLampY;\n', HEAD_F = 'varying vec3 vLampN, vLampV; varying float vLampY; uniform vec2 uLampK;\n';
/** gains (scene light) of the edge, the body and the middle */
export const LAMP = { edge: .42, body: .76, core: 1.25 }; // (task AP2) a warm luminous center without twelve competing white focal points
const FRAG = `
{ float f = abs(dot(normalize(vLampN), normalize(vLampV))), h = 1. - min(1., abs(vLampY + .12) );
  float k = f * f * (.45 + .55 * smoothstep(0., .8, h));
  vec3 c = diffuse, deep = c * c * vec3(1., .82, .7);
  vec3 lit = mix(deep * ${LAMP.edge.toFixed(2)}, c * ${LAMP.body.toFixed(2)}, smoothstep(0., .5, k));
  lit = mix(lit, mix(c, vec3(1., .96, .86), .5) * uLampK.x, smoothstep(.5, 1., k));
  diffuseColor.rgb = lit * uLampK.y; }`;

function lampMaterial(m: T.MeshLambertMaterial, y0: number, y1: number, gain: number) {
  const n = new T.MeshBasicMaterial({ color: m.color, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite }), mid = (y0 + y1) / 2, half = Math.max(1e-3, (y1 - y0) / 2);
  const u = { uLampY: { value: new T.Vector2(mid, half) }, uLampK: { value: new T.Vector2(LAMP.core, gain) } };
  n.userData.lit = true;
  n.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = HEAD_V + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLampN = normalMatrix * normal; vLampV = -mvPosition.xyz; vLampY = (position.y - uLampY.x) / uLampY.y;');
    sh.fragmentShader = HEAD_F + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + FRAG); };
  n.customProgramCacheKey = () => 'vl-lamplight';
  return n;
}
/** give a made thing's lit parts their light; `glow` (0..2): what a glow word adds; `whole`: its other parts become one mesh */
export function lamplight(obj: T.Object3D, glow = 0, whole = false) {
  if (whole) gather(obj);
  const done = new Map<string, T.Material>();
  obj.traverse(x => { const me = x as T.Mesh, m = me.material as T.MeshLambertMaterial; if (!me.isMesh || Array.isArray(m) || !m.userData.lit || !m.isMeshLambertMaterial) return;
    const key = m.uuid + me.geometry.uuid; let n = done.get(key);
    if (!n) { me.geometry.computeBoundingBox(); const b = me.geometry.boundingBox!; n = lampMaterial(m, b.min.y, b.max.y, 1 + glow * .25); done.set(key, n); }
    me.material = n; me.castShadow = false; });
}
/** the parts that are not lit as one mesh with their colours in it (a dozen lanterns are two dozen draws, not a hundred and forty) */
function gather(obj: T.Object3D) {
  const parts: T.Mesh[] = []; obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(), M = new T.Matrix4();
  obj.traverse(x => { const me = x as T.Mesh, m = me.material as T.MeshLambertMaterial; if (me.isMesh && !(me.parent !== obj && me.parent?.name) /* (task ST1) a part that moves stays its own */ && !Array.isArray(m) && m.isMeshLambertMaterial && !m.userData.lit && !m.transparent) parts.push(me); });
  if (parts.length < 2) return;
  const gs = parts.map(me => { const m = me.material as T.MeshLambertMaterial, q = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone(); if (m.flatShading) q.computeVertexNormals(); q.applyMatrix4(M.multiplyMatrices(inv, me.matrixWorld)); return { p: q.attributes.position.array, n: q.attributes.normal.array, c: m.color, own: m.vertexColors ? q.attributes.color?.array : null /* (task ST1) */ }; });
  const n = gs.reduce((a, q) => a + q.p.length, 0), p = new Float32Array(n), nr = new Float32Array(n), col = new Float32Array(n); let k = 0;
  for (const q of gs) { p.set(q.p, k); nr.set(q.n, k); for (let i = 0; i < q.p.length; i += 3) { q.c.toArray(col, k + i); if (q.own) for (let j = 0; j < 3; j++) col[k + i + j] *= q.own[i + j]; /* (task ST1) */ } k += q.p.length; }
  const geo = new T.BufferGeometry(); for (const [name, a] of [['position', p], ['normal', nr], ['color', col]] as const) geo.setAttribute(name, new T.BufferAttribute(a, 3));
  for (const me of parts) me.removeFromParent(); obj.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })));
}
