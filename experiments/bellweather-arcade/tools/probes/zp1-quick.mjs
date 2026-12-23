// Task ZP1: only this task's two files again, into the build copy's source and its out/ (types are checked apart).  node tools/probes/zp1-quick.mjs
import { stripTypeScriptTypes } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs';
const C = 'E:/Projects/VibeLearn/_scratch_review/zp1/game-a';
for (const f of ['city/zip-notices', 'worlds/first-words-zip-notices', 'worlds/first-words-stride', 'kit/stride']) { const s = readFileSync(`src/${f}.ts`, 'utf8'); writeFileSync(`${C}/src/${f}.ts`, s);
  const js = stripTypeScriptTypes(s, { mode: 'strip' }).replace(/(from\s+|import\()(['"])(\.[^'"]+?)(\.js)?\2/g, '$1$2$3.js$2'); writeFileSync(`${C}/out/src/${f}.js`, js); console.log(f, js.match(/^import.*$/gm)?.join(' | ').slice(0, 300)); }
// (and, once, the close-in and the pool's ring in the copy's line of main)
for (const [f, any] of [['src/main.ts', '(window as any)'], ['out/src/main.js', 'window']]) { const s = readFileSync(`${C}/${f}`, 'utf8'); if (s.includes('inward?.open })') || s.includes('inward?.open})')) continue; const n = s.replace(/(!!title\?\.active)(\s*\}\))/, (_, a, b) => `${a}||(court?.k??0)>.0005||!!${any}.__vlPlay?.inward?.open${b}`); console.log(f, n !== s); if (n !== s) writeFileSync(`${C}/${f}`, n); }
