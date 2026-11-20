// Shader safety check (20 Nov 2026): no shader math that can make "not a number" on a real GPU.
// Why: on the RTX 3060 (Direct3D through ANGLE) a face normal built from screen derivatives was zero on a few pixels,
// normalize(0) gave NaN there, and the glow pass blurred that one pixel over the whole frame: about 30% of High's
// frames showed as blank (the game area flickered to the page's backdrop). Software rendering (the headless checks)
// gives 0 instead of NaN, so no screenshot check could see it. This check reads the shader sources instead:
//   1. no normalize(cross(dFdx(...), dFdy(...))) without a zero guard (it is zero on sliver and edge-on pixels);
//   2. no pow(1.0 - x, k) unless x is clamped/saturated (Direct3D's pow of a negative base is NaN, and a dot of two
//      unit vectors can come out a hair above 1);
//   3. every glow (bloom) pass sanitises its input (one bad pixel must never blank a frame).
// Plus a self-test that the patterns catch what they should and pass the guarded forms.
//   node tools/shadersafe.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createReport } from './lib/report.mjs';

const R = createReport({ tool: 'shadersafe', lane: 'feel' });
let fails = 0;
const say = (ok, msg, detail) => { if (!ok) fails++; console.log(`  ${ok ? '✓' : '✗'} ${msg}${!ok && detail ? ': ' + detail : ''}`); R.add(ok ? 'pass' : 'fail', msg, detail ? { detail } : {}); };

const RULES = [
  { id: 'derivative-normal', re: /normalize\(\s*cross\(\s*dFdx/g, says: 'normalize(cross(dFdx…)) is NaN where the derivatives are zero: guard it (dot(n,n) > tiny ? normalize(n) : fallback)' },
  { id: 'pow-negative-base', re: /pow\(\s*1\.0*\s*-\s*(?!\s*(?:clamp|saturate)\s*\()/g, says: 'pow(1 - x, k) is NaN on Direct3D when x is a hair above 1: clamp or saturate x' },
];

/** findings in one source text */
export function scan(text) {
  const out = [];
  for (const r of RULES) for (const m of text.matchAll(r.re)) out.push({ rule: r.id, at: text.slice(0, m.index).split('\n').length });
  return out;
}

// self-test
{
  const bad = 'x = normalize(cross(dFdx(p), dFdy(p))); y = pow(1. - abs(dot(n, v)), 2.); z = pow(1.0 - max(d, 0.), 3.);';
  const good = 'vec3 n = cross(dFdx(p), dFdy(p)); n = dot(n,n) > 1e-30 ? normalize(n) : up; y = pow(1. - clamp(d, 0., 1.), 2.); z = pow(1.0 - saturate(d), 3.); w = pow(fog, .85);';
  const b = scan(bad), g = scan(good);
  say(b.length === 3 && g.length === 0, 'self-test: flags the unguarded forms, passes the guarded ones', JSON.stringify({ bad: b, good: g }));
}

const files = [];
const walk = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== 'vendor') walk(p); } else if (/\.(ts|js|glsl)$/.test(n)) files.push(p); } };
walk('src');
const found = [];
for (const f of files) for (const x of scan(readFileSync(f, 'utf8'))) found.push(`${relative('.', f)}:${x.at} ${x.rule}`);
say(!found.some(s => s.endsWith('derivative-normal')), 'no unguarded normal from screen derivatives', found.filter(s => s.endsWith('derivative-normal')).join('; '));
say(!found.some(s => s.endsWith('pow-negative-base')), 'no pow(1 - x) with an unclamped x', found.filter(s => s.endsWith('pow-negative-base')).join('; '));

const bloomFiles = files.filter(f => /new\s+UnrealBloomPass\b/.test(readFileSync(f, 'utf8')));
const unguarded = bloomFiles.filter(f => !/isnan\s*\(/.test(readFileSync(f, 'utf8')));
say(unguarded.length === 0, `every glow pass sanitises its input (${bloomFiles.length} found)`, unguarded.map(f => relative('.', f)).join(', '));

console.log(fails ? `${fails} failures` : '0 failures');
R.write(null);
process.exit(fails ? 1 : 0);
