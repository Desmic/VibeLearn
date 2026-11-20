// Tap safety check (21 Nov 2026): one tap is one press, however slow the frame.
// Why: touch buttons act on pointerup and ignore the click the browser synthesizes after a touch. A 600 ms window
// did the ignoring; on blind run 40 a slow frame delivered that click a second late, after "Take the note" had
// become "Put it back", so the click put the note back and the satchel stayed empty: the tester quit there. Headless
// checks run frame by frame (capture mode), where the click always comes at once, so no flow test could see it.
// The rule: a click handler may not decide by elapsed time; use kit/tap-guard.ts (decides by the event).
//   node tools/tapsafe.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createReport } from './lib/report.mjs';

const R = createReport({ tool: 'tapsafe', lane: 'feel' });
let fails = 0;
const say = (ok, msg, detail) => { if (!ok) fails++; console.log(`  ${ok ? '✓' : '✗'} ${msg}${!ok && detail ? ': ' + detail : ''}`); R.add(ok ? 'pass' : 'fail', msg, detail ? { detail } : {}); };
// a click listener whose body returns early on a performance.now() difference
const RE = /addEventListener\(\s*['"]click['"][^\n]{0,200}?performance\.now\(\)\s*-\s*\w+\s*<\s*\d+/g;
export const scan = text => [...text.matchAll(RE)].map(m => text.slice(0, m.index).split('\n').length);
{
  const bad = "el.addEventListener('click', e => { if (performance.now() - touched < 600) return; press(); });";
  const good = "el.addEventListener('click', e => { if (!tap.click(e)) return; press(); });";
  say(scan(bad).length === 1 && scan(good).length === 0, 'self-test: flags a click deduped by time, passes the tap guard');
}
const files = [];
const walk = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== 'vendor') walk(p); } else if (/\.ts$/.test(n)) files.push(p); } };
walk('src');
const found = files.flatMap(f => scan(readFileSync(f, 'utf8')).map(l => `${relative('.', f)}:${l}`));
say(found.length === 0, 'no click handler decides by elapsed time (use kit/tap-guard.ts)', found.join('; '));
console.log(fails ? `${fails} failures` : '0 failures');
R.write(null);
process.exit(fails ? 1 : 0);
