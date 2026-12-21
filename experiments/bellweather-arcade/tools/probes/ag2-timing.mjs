// Task AG2 part 7: the morning's timing as a player meets it (no forcing): a making every 12 s by the say line, then when
// Mira's page comes loose (after four makings and a minute), a bird to catch it, a making begun; when the Warden comes (no
// earlier than 90 s of play). Wall time and the game's own clocks are logged; a still at each moment.
//   AG2_OUT=quality/ag2/timing-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <build>
//     --out <scratch> --extra "&film=0" --wait 3000 --script tools/probes/ag2-timing.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG2_OUT || 'quality/ag2/timing'; mkdirSync(OUT, { recursive: true });
  const wait = ms => page.waitForTimeout(ms), log = [];
  const ok = await page.waitForFunction(() => !!window.__vlPlay && !!window.__vlRun, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { console.log('NO PLAY'); return; }
  const T0 = Date.now(), ts = () => +((Date.now() - T0) / 1000).toFixed(1);
  const st = () => page.evaluate(() => ({ run: window.__vlRun.phase, caught: !!window.__vlRun.caught, page: window.__vlPlay.page.state, things: window.__vlPlay.things.length, playPhase: window.__vlPlay.phase }));
  const note = async (k, v) => { const s = await st(); log.push({ t: ts(), k, v, s }); console.log(ts(), k, JSON.stringify(v ?? ''), JSON.stringify(s)); };
  let n = 0; const shot = async name => { await page.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${name}.png` }); };
  await note('start');
  const words = ['a kite', 'a bird', 'a big bell', 'many birds', 'a long cloud', 'a star', 'a kite', 'a bird'];
  let wi = 0, lastMake = -99, loose = null, caughtAt = null, typedAt = null;
  for (let i = 0; i < 400; i++) {
    const s = await st(); const t = ts();
    if (s.run === 'scene') { await note('WARDEN CAME', { sinceStart: t, loose, caughtAt, typedAt }); await wait(1500); await shot('warden-came'); break; }
    if (!loose && s.page !== 'waiting') { loose = t; await note('PAGE LOOSE', { makings: wi }); await shot('page-loose'); await page.evaluate(() => window.__vlDream.send('a bird')); wi++; lastMake = t; }
    if (loose && !caughtAt && s.caught) { caughtAt = t; await note('PAGE CAUGHT'); await shot('caught'); }
    if (caughtAt && !typedAt && t - caughtAt > 3) { typedAt = t; await page.evaluate(() => window.__vlPlay.openLine()); await wait(300); await page.keyboard.type('a cl', { delay: 160 }); await note('TYPING'); }
    if (!loose && t - lastMake > 12) { const w = words[wi++ % words.length]; await page.evaluate(w => window.__vlDream.send(w), w); lastMake = t; await note('made', w); }
    if (loose && !caughtAt && t - lastMake > 8) { await page.evaluate(() => window.__vlDream.send('a bird')); lastMake = t; await note('made', 'a bird (again)'); }
    await wait(500);
  }
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
