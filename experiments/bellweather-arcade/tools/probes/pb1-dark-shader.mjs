// Task PB1: the dark's shader as the game will build it, without a browser: the two rewrites run on the play's own text, and what each must hold is looked for.
//   node tools/probes/pb1-dark-shader.mjs <copy>/src     (city/play-problems.ts and city/way-out.ts of that copy). It compiles nothing on a graphics card.
import { readFileSync } from 'node:fs'; import { stripTypeScriptTypes } from 'node:module';
const src = process.argv[2] , T = await import('three');
const frag = readFileSync(src + '/city/play-problems.ts', 'utf8').match(/fragmentShader: `([\s\S]*?)`/)[1], way = readFileSync(src + '/city/way-out.ts', 'utf8').replace(/\r\n/g, '\n');
const js = t => stripTypeScriptTypes(t);
const data = await import('data:text/javascript,' + encodeURIComponent(js(readFileSync(src + '/worlds/first-words-way-out.ts', 'utf8'))));
const cut = (a, b) => { const i = way.indexOf(a), j = way.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return way.slice(i, j); };
const body = cut('  function dressDark(', '  function tickWings('), m = new T.ShaderMaterial({ fragmentShader: frag, vertexShader: 'void main(){}', uniforms: { uT: { value: 0 }, uClear: { value: 0 }, uH: { value: new T.Vector3(2.4, 1.8, 1.45) } } }), box = new T.Mesh(new T.BoxGeometry(1, 1, 1), m), root = new T.Group();
const wings = new Function('T', 'W', 'place', 'g', 'root', 'm', 'U', js(`let dressed: any = null; ${body}\ndressDark(m);`) + '\nreturn wings2;')(T, data.WAY_OUT, () => ({ p: { block: [-.6, 4.2, -6.3, -3.4] }, vis: box }), () => .13, root, m, { uL: { value: [] }, uOpen: { value: 0 }, uPuff: { value: 0 } });
const pairs = s => ['()', '{}'].every(([a, b]) => s.split(a).length === s.split(b).length), all = [['under the gate', m.fragmentShader, box], ...wings.map((q, i) => ['curtain ' + (i ? 'east' : 'west'), q.material.fragmentShader, q])]; let bad = 0;
for (const [name, f, q] of all) { q.updateMatrixWorld(true); const b = new T.Box3().setFromObject(q), want = ['uniform vec3 uMid;', 'float under(float x)', 'kept(p + uMid, s)', 'under(p.x + uMid.x)', 's) * 8.', ...(name.startsWith('c') ? ['abs(p.x + uMid.x)', 'smoothstep(0., 1.5, min('] : ['smoothstep(0., .9, min('])], gone = want.filter(x => !f.includes(x)); if (gone.length || !pairs(f) || f.includes('${')) bad++;
  console.log(name, gone.length ? 'MISSING ' + gone : 'whole', pairs(f) ? '' : 'BRACKETS', 'x', b.min.x.toFixed(2), b.max.x.toFixed(2), 'y', b.min.y.toFixed(2), b.max.y.toFixed(2), 'z', b.min.z.toFixed(2), b.max.z.toFixed(2)); }
console.log(all[0][1].match(/float under[^}]*}/)[0]); console.log(bad ? 'BAD ' + bad : 'the shader text is whole'); process.exit(bad ? 1 : 0);
