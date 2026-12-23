// Task LW1: put only this task's own files into the build that is already there (seconds, where a whole build takes minutes on a busy PC).
//   node tools/probes/lw1-patch.mjs <build copy>      types are not checked here: npx tsc --noEmit does that
import { transformSync } from 'rolldown/utils'; import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const D = process.argv[2], F = ['kit/steered-seat', 'city/wall-ride', 'city/wall-ride-company', 'city/wall-ride-crest', 'city/wall-ride-try', 'city/sky-surf', 'worlds/first-words-wall-ride', 'people/clip-library'];   // (the last: ZM1's, for its surfing clips; the file they are in is copied too)
copyFileSync('public/characters/zip-ride-clips.json', `${D}/out/characters/zip-ride-clips.json`);
for (const f of F) { const s = readFileSync(`src/${f}.ts`, 'utf8'); copyFileSync(`src/${f}.ts`, `${D}/src/${f}.ts`);
  const out = transformSync(`${f}.ts`, s, { target: 'es2022' }); if (out.errors?.length) { console.error(f, out.errors); process.exit(1); }
  const js = out.code.replace(/((?:from|import)\s*\(?\s*)(['"])(\.{1,2}\/[^'"]+?)\2/g, (m, a, q, p) => a + q + (/\.\w+$/.test(p) ? p : p + '.js') + q);
  writeFileSync(`${D}/out/src/${f}.js`, js); }
const b = JSON.parse(readFileSync(`${D}/out/build.json`, 'utf8')); b.id = b.id.split('+')[0] + '+lw1-' + new Date().toTimeString().slice(0, 5).replace(':', ''); writeFileSync(`${D}/out/build.json`, JSON.stringify(b)); console.log(b.id);
