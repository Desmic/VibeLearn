// Task TS1: a player who knows nothing, shut in. He uses only the stick, the look drag and his say line. What he goes by is written
// beside each move; nothing asks the game where the way out is until the end.
//   node tools/probes/ts1-naive.mjs <build>/out <out dir> 844x390
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390'] = process.argv.slice(2); const back = process.env.TS1_LOCKED ? () => {} : await takeLock('ts1'); let g;
try {
  g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } }); const { page, ev, wait } = g;
  await g.until('scene', () => window.__vlRun.phase === 'scene', 30000); await g.until('after', () => window.__vlRun.phase === 'after', 120000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 9000);
  const T0 = Date.now(), at = () => ((Date.now() - T0) / 1000).toFixed(1) + ' s shut in', open = () => ev(() => ['opening', 'open'].includes(window.__vlPlay.trap.state));
  const move = async (why, f) => { g.log('──', at(), why); await f(); await g.still(why.replace(/[^a-z]+/gi, '-').slice(0, 34)); return open(); };
  const push = async (keys, ms) => { for (const k of keys) await page.keyboard.down(k); await wait(ms * .7); await g.still('push'); await wait(ms * .3); for (const k of keys) await page.keyboard.up(k); };
  const turn = async px => { const v = page.viewportSize(), y = v.height * .5, x = v.width * .5; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + px, y, { steps: 12 }); await page.mouse.up(); await wait(500); };
  const pages = () => ev(() => window.__vlPlay.page.state);
  await move('walks straight on, the way he faces', () => push(['w'], 3200));
  await move('tries to one side', () => push(['a'], 2600));
  await move('looks round', async () => { for (let i = 0; i < 4; i++) { await turn(250); await g.still('look'); } });
  await move('goes to the lit opening he saw', () => g.goTo(4.0, -1.3, 12000));
  await move('walks into it', async () => { await g.face(4.9, -2.1); await push(['w'], 2800); });
  g.log('page', await pages(), 'words he has', await ev(() => window.__vlPlay.met));
  for (const w of await ev(() => window.__vlPlay.met)) if (!(await open())) await move('says the word he just got, ' + w, async () => { await g.say(w); await wait(4500); });
  if (!(await open())) await move('goes to the person by the flowers', async () => { await g.goTo(3.6, 3.0); await wait(8500); });
  if (!(await open())) await move('says the word she used, bell, where he stands', async () => { await g.say('bell'); await wait(1700); await g.still('ring'); await wait(900); await g.still('ring'); await wait(2500); });
  if (!(await open())) await move('goes to the opening that moved', () => g.goTo(4.0, -1.3, 12000));
  if (!(await open())) await move('says bell there', async () => { await g.say('bell'); await g.until('it opens', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 9000); });
  g.log('OUT', await open(), at(), 'how', await ev(() => window.__vlPlay.trap.how), 'barks', await ev(() => window.__vlGuide.barked)); await wait(4500); await g.still('open'); await g.goTo(1.7, -2.9, 9000); await wait(700); await g.still('north');
  await g.say('bell'); g.log('the dark hears a bell now', await g.until('dark solved', () => window.__vlPlay.problems.some(p => p.id === 'dark' && p.solved), 14000)); await wait(1200); await g.still('dark-answered'); await g.note('after the dark');
} catch (e) { console.error(e); } finally { await g?.close(); back(); process.exit(0); }
