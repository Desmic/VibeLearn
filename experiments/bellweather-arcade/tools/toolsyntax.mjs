// Every tool parses (27 Nov: an apostrophe put into a quoted string broke tools/jump.mjs, and nothing ran it until a
// play-test needed it). node --check on each tools/*.mjs, tools/lib/*.mjs and tools/probes/*.mjs (tools/archive is not
// checked: those scripts are kept as written and no longer run); no game, under a second each.
import { readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const files = [...readdirSync('tools').filter(f => f.endsWith('.mjs')).map(f => 'tools/' + f), ...readdirSync('tools/lib').filter(f => f.endsWith('.mjs')).map(f => 'tools/lib/' + f),
  ...(existsSync('tools/probes') ? readdirSync('tools/probes').filter(f => f.endsWith('.mjs')).map(f => 'tools/probes/' + f) : [])];
let bad = 0;
for (const f of files) { try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { bad++; console.log(`✗ ${f}: ${String(e.stderr).split('\n').find(l => /Error/.test(l)) ?? 'does not parse'}`); } }
console.log(bad ? `${bad} of ${files.length} tools do not parse` : `toolsyntax: all ${files.length} tools parse`);
process.exit(bad ? 1 : 0);
