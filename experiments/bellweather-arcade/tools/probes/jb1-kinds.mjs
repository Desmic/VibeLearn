// (task JB1) what an everyday word is taken for (flies, floats, blocks ...), read from the source; no window. node tools/probes/jb1-kinds.mjs <word> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
const T = path.resolve('../../_scratch_review/jb1/tmp'); mkdirSync(T, { recursive: true });
const out = path.join(T, 'said-bundle.mjs');
const src = path.resolve('src').replaceAll('\\', '/'), entry = path.join(T, 'said-entry.ts');
writeFileSync(entry, ["export * from '@/city/said.ts';", "export * from '@/kit/utter.ts';", "export { buildWordKind } from '@/kit/word-kind.ts';", "export * as P from '@/worlds/first-words-play.ts';", "export { DREAM_WORDS } from '@/worlds/first-words-dream-words.ts';", "export * as L from '@/worlds/first-words-lexicon.ts';", "export * as W from '@/worlds/first-words-said.ts';"].join('\n').replaceAll('@/', src + '/'));
await (await rolldown({ input: entry, platform: 'node', logLevel: 'silent' })).write({ file: out, format: 'esm' });
const { saidReader, readFree, readWords, freeWords, isBlocked, spaceOf, buildWordKind, P, DREAM_WORDS: S, L, W } = await import(pathToFileURL(out).href + '?' + Date.now());
const D = S.dream, space = spaceOf(D), kinds = buildWordKind(space, P.PLAY_KINDS, P.PLAY_PROPS, P.PLAY_KIND_PROPS), known = new Set(Object.keys(S.lexicon)), fillers = new Set([...D.fillers, ...P.PLAY_STOP]);
for (const w of process.argv.slice(2)) { const k = kinds.kindOf(w); console.log(w.padEnd(12), k.kind, S.lexicon[w] ? '' : '(not in the lexicon)', JSON.stringify(k).slice(0, 160)); }
