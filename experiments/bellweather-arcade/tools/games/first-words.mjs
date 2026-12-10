// The First Words' own test pieces (manifest.tests). Everything else the tools do comes from
// the manifest and the test contract; these are the parts only this game knows: how to get
// past its cold open, its first conversation, and its story between learning stations.
// A new game writes its own file like this one (an agent can draft it from the story data).

/** helpers added to the harness (`h.skipOpening()`, `h.talkMira()`, `h.speedrunRoute()`) */
export const helpers = h => {
  const { page } = h;
  const h2 = {
    /** from a fresh start to free play (title and cold open skipped): system tools that just need the world running use this */
    toPlay: async () => { await h.fresh('&title=0'); await h2.skipOpening(); await page.mouse.click(200, 300); await page.waitForTimeout(800); },
    // the wake (14 Nov): the eye opens on the morning in 1.5 s of game time; let it (there is nothing to skip)
    skipOpening: async () => { await page.waitForFunction(() => window.__vlStory?.debug, null, { timeout: 30000 }); for (let i = 0; i < 40 && (await page.evaluate(() => window.__vlStory.debug.opening)) >= 0; i++) await page.evaluate(() => window.__arcade.simulate(.25)); await page.waitForTimeout(400); },
    // The opening, played the way a player does (no cards): the morning's words one at a time, each caught on the wind
    // (walk to the marker, take what is offered) and said where it belongs (walk to its place, "Say …"): "bloom" at the
    // bare bed, "kite" in the outlook wind, "lantern" at the skiff's hook (its film), then Mira's sentence game
    catchMorning: async (max = 300) => {
      const dbg = () => page.evaluate(() => window.__vlStory.debug.morning);
      const offered = async t => page.locator('.context-act', { hasText: t }).isVisible();
      for (let i = 0; i < max && !(await dbg()).done; i++) {
        if (await offered('Say')) { await h.act('Say', 5000).catch(() => {}); await page.evaluate(() => window.__arcade.simulate(1.5)); continue; }
        if (await offered('Catch')) { await h.act('Catch', 5000).catch(() => {}); await page.evaluate(() => window.__arcade.simulate(1)); continue; }
        if (await page.evaluate(() => window.__vlStory.frozen)) { await page.evaluate(() => window.__arcade.simulate(.5)); continue; }
        const b = await page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; });
        if (b) await h.walkTo(b, { near: 1.4, maxSecs: 2, until: async () => await offered('Catch') || await offered('Say') }); else await page.evaluate(() => window.__arcade.simulate(.5));
      }
      return dbg();
    },
    // (the lantern is the morning's last word: catchMorning says it; this waits for her game to be the goal)
    hangLantern: async () => {
      if (!(await page.evaluate(() => window.__vlStory.debug.lantern))) {
        await h.walkTo([2.6, -10.3], { near: .6, maxSecs: 30, until: () => page.locator('.context-act', { hasText: 'Say' }).isVisible() });
        await h.act('Say', 30000);
      }
      return h.until(() => page.evaluate(() => window.__vlStory.debug.sentence.ready), 30);
    },
    /** look around (a drag on the world, right of the thumb stick): touch, or the mouse */
    look: async (px = 160) => {
      const vs = page.viewportSize(), x0 = vs.width * .72, y0 = vs.height * .42;
      if (h.INPUT === 'touch') {
        const cdp = await page.context().newCDPSession(page), pt = (x, y) => [{ x, y, id: 11, radiusX: 8, radiusY: 8, force: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
        for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + px / 6 * i, y0) }); await page.evaluate(() => window.__arcade.simulate(.1)); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
      } else {
        await page.mouse.move(x0, y0); await page.mouse.down();
        for (let i = 1; i <= 6; i++) { await page.mouse.move(x0 + px / 6 * i, y0); await page.evaluate(() => window.__arcade.simulate(.1)); }
        await page.mouse.up();
      }
    },
    /** Mira's game: open the ring by the skiff, cast her sentence as she left it (the engine finishes it: the moon), then,
     *  once she has tossed "Blossom" over (run 37: it is not in reach before), with "Blossom" (the isle) */
    miraSentence: async () => {
      const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
      const ready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
      const settle = async () => { for (let s = 0; s < 30 && !(await ready()); s += .5) await sim(.5); };
      await h.walkTo([2.4, -10.2], { near: .6, maxSecs: 20, until: () => page.locator('.context-act', { hasText: 'Finish' }).isVisible() });
      await h.act('Finish', 20000); await page.waitForTimeout(600); await settle();
      const chip = w => page.locator(`.holo-chip[data-w="${w}"]`);
      const early = await chip('Blossom').count();
      await h.press(page.locator('.holo-cast')); await sim(5); await settle();
      const moon = { ...(await page.evaluate(() => window.__vlEngine.last)), blossomBefore: early };
      for (let s = 0; s < 12 && !(await chip('Blossom').count()); s++) await sim(.5);
      await settle();
      await h.press(page.locator('.engine-tray button[data-act="clear"]'));
      for (const w of ['Skiff', 'fly', 'to', 'Blossom']) await h.press(chip(w));
      await h.press(page.locator('.holo-cast')); await sim(8);
      const isle = await page.evaluate(() => window.__vlEngine.last);
      return { moon, isle };
    },
    /** fly a fan flight (task B2: every next word is a fork of wind gates) as a player does, steering with A and D:
     *  for the likeliest gate, or at the forks listed in `odd` (fork numbers from 0) for the dimmest, or at the fork
     *  `heat` for the warmth gate with that label. Records each fork's gates as first seen; returns them and the
     *  flight's state once it has landed */
    flyFan: async ({ odd = [], heat = null, max = 150, at = null } = {}) => {
      const forks = [], sim = (s, k) => page.evaluate(([s, k]) => window.__arcade.simulate(s, { keys: k }), [s, k]);
      // (the game's clock held: only these steps move it, each with its keys; in real time between them the craft drifted
      // hands off and a pick could go to the gate it happened to be lined up with)
      await page.evaluate(() => window.__arcade.hold(true));
      for (let t = 0; t < max && await page.evaluate(() => !!window.__vlFlight?.active); t += .25) {
        const s = await page.evaluate(() => window.__vlFlight.state), gates = s.gates ?? [];
        if (gates.length && !forks.some(f => f.k === s.next)) { forks.push({ k: s.next, gates, said: s.said, heat: s.heat }); await at?.(forks[forks.length - 1]); }
        let want = s.ringSide ?? 0;
        if (gates.length > 1 && odd.includes(s.next)) want = gates.reduce((a, b) => (b.p < a.p ? b : a)).side;
        if (heat && gates.some(g => g.label === heat)) want = gates.find(g => g.label === heat).side;
        const d = want - (s.side ?? 0); await sim(.25, Math.abs(d) < .45 ? [] : d > 0 ? ['KeyD'] : ['KeyA']);
      }
      await page.evaluate(() => window.__arcade.hold(false));
      return { forks, state: await page.evaluate(() => window.__vlFlight?.state ?? null), landed: !(await page.evaluate(() => !!window.__vlFlight?.active)) };
    },
    /** the speedrun's story between stations: start to the end of Stop 2, the fastest correct way */
    speedrunRoute: async ({ follow, answer, until, sim, note, beacon, visible, playStation, skipCutscene, beat, goal, check, shot }) => {
      // (the title, when it shows: the harness's first touch can already have started the game)
      if (await page.locator('.title-menu .primary').waitFor({ state: 'visible', timeout: 8000 }).then(() => true, () => false)) { await h.press(page.locator('.title-menu .primary')); await page.waitForTimeout(800); }
      await h2.skipOpening(); await note();
      // The opening: the morning's words caught and said where they belong (the lantern last), Mira's sentence (no cards)
      await h2.catchMorning(); await note(); await h2.hangLantern(); await note(); await h2.miraSentence();
      await until(async () => (await beat()) === 'attack', 30); await note();
      await until(() => visible('.story-skip'), 10); await skipCutscene();
      await until(async () => (await beat()) === 'spark', 20); await note();
      // Try to shout (the ring is empty and cracked), then catch the spark (it moves: keep re-planning toward it)
      await until(() => visible('.context-act'), 10); await h.act('Call', 10000).catch(() => {}); await sim(3);
      for (let i = 0; i < 60 && (await beat()) === 'spark'; i++) { const b = await beacon(); if (b) await h.walkTo(b, { near: .3, maxSecs: 3, until: async () => (await beat()) !== 'spark' }); await sim(.4); }
      check('caught the spark', (await beat()) === 'skiff', await beat()); await note();
      await until(async () => !(await page.evaluate(() => window.__arcade.snapshot().shot)), 6);   // the catch is a ~3 s moment (run 34): let it play
      // Wake the skiff on the next-word engine (the ladder, 13 Nov): the rules' shortest no-mistake way. Its words come
      // into reach by rung: "toward" only after the skiff has risen and hung, "Blossom" only after it has headed home;
      // both arrive on the wind while the engine is open and are taken with the one-button action (data-action absorb.*)
      await playStation('wake-skiff');
      await until(() => visible('.star-row'), 30); await note(); await h.stars(); await answer([/Board/]);
      // Fly to Blossom Isle (the flight ends by itself)
      await until(() => visible('.star-row'), 240); await note(); await h.stars();
      // Blossom Isle: satchel, only Mira's page, the gate
      await answer([/OK/]);
      await playStation('blossom-gate');
      await until(() => visible('.star-row'), 10); await note(); await h.stars();
      // new orders: the Warden plants his sign; it opens where the note says (East Falls); pull it out
      await until(() => visible('.story-card button[data-action="orders.east"]'), 15); await answer([/East Falls/], 1);
      for (let k = 0; k < 60 && !(await visible('.story-card button[data-action="orders.pull"]')); k++) await page.waitForTimeout(500);
      await answer([/Pull/], 1); await answer([/OK/], 1); await note();
      // The relay: Mira's channel first time
      await playStation('relay-contact');
      await answer([/coming/]); await until(() => visible('.star-row'), 10); await note(); await h.stars();
      // Stop 2: board, fly over, free Tavi with the right call first time
      // (the hop is a fan flight, task B2: hands off the tailwind flies the likely line; its stars show on landing)
      await follow(/Board/); await until(async () => /Loom Isle/.test(await page.locator('#place').textContent()), 120); await until(() => visible('.star-row'), 10); await h.stars(); await note();
      // (task R) the loom cuts the jam on its console; then the call is made on Zip's own ring, counting pieces
      await playStation('loom-fit'); await playStation('loom-ring');
      await until(() => visible('.star-row'), 20); await note(); await h.stars();
      // Read the cards after a banner ("What is it?", "Thanks") until the goal line is back: a card hides the goal, and the
      // second card can open more than a few seconds after the first (10 Dec: one pass of `answer` returned too early)
      const readOn = async (done) => { for (let k = 0; k < 10 && !(await done()); k++) { await answer([/What is it/, /Thanks/]); await until(done, 6); } };
      // (the goal after Tavi reads "Tavi is free. Mira's marks lead on." since task U: it no longer names Chime Isle, and it has
      // no marker either; the next goal, "Board the skiff to Chime Isle", has one at the mooring)
      const onward = async () => /Chime Isle|marks lead on/.test(await goal() ?? '');
      await readOn(onward); await note();
      check('reached the end of Stop 2, the way on shown (the goal line says Mira\'s marks lead on)', await onward(), `${await goal()}`, 'fail', 'flow');
      // Stop 3: board again, fly over, the chime tower: cold to be sure, warm to surprise
      // (task R, rung 4) the Warden's knot at the mooring: the skiff leaves once his pinned word is pushed out
      await playStation('skiff-knot'); await until(() => visible('.star-row'), 20); await h.stars();
      await until(async () => /Chime Isle/.test(await page.locator('#place').textContent()), 120); await until(() => visible('.star-row'), 10); await h.stars(); await note();
      // (task R) the tower's lock, then the bard, on Zip's ring with the warmth dial
      await playStation('chime-lock'); await playStation('chime-bard'); await playStation('chime-knot');
      // (the great bell's ring and the banner take about 40 game seconds after the last move: 20 was too short, 10 Dec)
      await until(() => visible('.star-row'), 70); await note(); await h.stars();
      await readOn(async () => /lantern is glowing/.test(await goal() ?? '')); await note();
      check('reached the end of Stop 3: Mira\'s last lantern calls', /lantern is glowing/.test(await goal() ?? ''), await goal(), 'fail', 'flow');
      // the demo's end (task F): walk to the lantern; the beat plays and gives control back by itself
      const b = await beacon(); if (b) await h.walkTo(b, { near: .6, maxSecs: 30, until: () => page.evaluate(() => (window.__vlEnding?.t ?? -1) >= 0) });
      check('the demo\'s ending starts at the lantern', await page.evaluate(() => (window.__vlEnding?.t ?? -1) >= 0), JSON.stringify(await page.evaluate(() => window.__vlEnding?.t)), 'fail', 'flow');
      await until(async () => (await page.evaluate(() => window.__vlEnding?.t ?? -1)) < 0 && !(await page.evaluate(() => window.__vlStory.frozen)), 40); await note();
      check('the ending gives control back', !(await page.evaluate(() => window.__vlStory.frozen)) && /To be continued/.test(await goal() ?? ''), await goal(), 'fail', 'flow');
      await shot('end');
    },
  };
  return h2;
};
