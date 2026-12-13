// BW-01b–l. After tools/build.sh, run node tools/hud-goals.mjs (set PW_CHANNEL=chrome for installed Chrome).
// Drive the real HUD and its canvas in isolation. Only the guide and elapsed time are controlled.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ build: { outDir: 'out' }, preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 844, height: 390 } });
  // Keep the built import map and fonts without booting the game.
  await page.route('**/src/main.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto(server.resolvedUrls.local[0]);
  const failures = await page.evaluate(async () => {
    const T = await import('three'), { buildHudWorld } = await import('/src/hud-world.js');
    const camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 100);
    camera.position.set(0, 1, 5); camera.updateMatrixWorld();
    const failed = [];
    const check = (claim, ok) => { if (!ok) failed.push(claim); };
    async function fixture(introducingWords) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;inset:0'; document.body.replaceChildren(host);
      const guide = { goalText: '', onScreen: () => [], onTap() {}, overlay: { anchor: () => null } };
      const hud = buildHudWorld({ host, camera, scene: new T.Scene(), guide, introducingWords, mode: 'page', say: 'a',
        zip: () => new T.Vector3(), zipTop: () => 1, stick: () => null });
      await hud.ready;
      const canvas = hud.air.canvas;
      const painted = () => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(v => v);
      function step(goal, ticks, talking = false, speed = 1) {
        guide.goalText = goal; guide.speaking = key => talking && key === 'callout';
        for (let i = 0; i < ticks; i++) hud.tick(.1, speed);
        hud.draw();
        return hud.air.textOf('goal');
      }
      return { step, painted, state: () => hud.lineState() };
    }
    const take = 'Catch "bloom"', say = 'Say "bloom"';
    // Automatic Catch waits through the demonstration. An early pickup must never revive it.
    for (const picked of [false, true]) {
      let intro = true;
      const { step, painted } = await fixture(() => intro);
      check('no fragment before Bread', !step(take, 9, false, 0) && !painted());
      step(take, 18, true, 0);
      check('no fragment in the gap before Mira', !step(take, 6, false, 0) && !painted());
      intro = false;
      const next = picked ? say : take;
      check('Mira keeps the floor', !step(next, 36, true, 0));
      check('only the current cue follows Mira', step(next, 15) === next.toLowerCase() && painted());
    }
    for (const next of [say, '']) {
      const { step, painted } = await fixture();
      check('Catch appears after delay', step(take, 15) === 'catch "bloom"' && painted());
      check('first frame after Catch -> ' + (next || 'empty'), !step(next, 1) && !painted());
      check('no early replacement', !step(next, 4));
      check('only the current goal returns', step(next, 10) === next.toLowerCase() && painted() === !!next);
    }
    {
      const { step, painted } = await fixture();
      step(take, 15);
      check('change during speech clears Catch', !step(say, 1, true) && !painted());
      check('Say waits for speech to end', !step(say, 12, true));
      check('Say resumes after speech', step(say, 6) === 'say "bloom"' && painted());
    }
    {
      const { step, painted, state } = await fixture();
      const count = 'Collect (2/3)';
      step('Collect (1/3)', 15);
      const elapsed = state().t;
      check('counter preserves the current reveal', step(count, 1) === 'collect' && state().t > elapsed && painted());
      step(count, 28);
      check('ordinary expiry still fades', state()?.leaving && painted());
      check('removal also clears a fading line', !step('', 1) && !painted());
    }
    {
      const { step, painted } = await fixture();
      step(take, 15);
      check('no early idle reminder', !step(take, 100, false, 0) && !painted());
      check('idle reminder returns', step(take, 45, false, 0) === 'catch "bloom"' && painted());
    }
    // BW-01e/f. A button arrives after a two-row line has already settled. The label must stay on its button.
    for (const [width, height] of [[393, 760], [844, 390]]) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:0;top:0;width:' + width + 'px;height:' + height + 'px';
      document.body.replaceChildren(host);
      const { createAirLetters } = await import('/src/kit/air-letters.js');
      const { HUD_SAY } = await import('/src/worlds/first-words-hud.js');
      const air = createAirLetters(host, camera, HUD_SAY.b, { mode: 'page', scene: new T.Scene() });
      const speech = { key: 'bark', who: 'Mira', text: 'Words are up, Zip! Say them where they belong!',
        tint: '#2fe0c0', at: () => new T.Vector3(0, 1, 0), face: [], len: 2, voiced: true };
      const draw = (lines, dt) => { air.sync(lines); air.tick(dt); air.draw(); };
      air.arrange();
      draw([speech], 2);
      const initial = air.drawn[0].box;
      const x = (initial.x0 + initial.x1) / 2, y = (initial.y0 + initial.y1) / 2;
      const action = { ...speech, key: 'act', text: 'Say bloom', thought: true, touch: true, voiced: false, at: null, pin: () => ({ x, y }) };
      const ink = [], ctx = air.canvas.getContext('2d'), fill = ctx.fillText.bind(ctx);
      ctx.fillText = (text, ...args) => { if (ctx.globalAlpha >= .99) ink.push(text); fill(text, ...args); };
      draw([speech, action], .08);
      check(width + ' action still has a brush arrival', !air.paintState().find(l => l.key === 'act').full);
      draw([speech, action], .09);
      check(width + ' whole action is visible by a quick tap', air.paintState().find(l => l.key === 'act').full);
      check(width + ' existing speech stayed fully revealed', air.paintState().find(l => l.key === 'bark').full);
      check(width + ' action words painted at full opacity', ink.includes('Say') && ink.includes('bloom'));
      const boxes = () => air.drawn.map(d => d.box);
      const [a, b] = boxes(), pin = air.drawn.find(d => d.key === 'act').box;
      check(width + ' speaking and action stay apart', a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0);
      check(width + ' pinned button stays put', Math.abs((pin.x0 + pin.x1) / 2 - x) < 1 && Math.abs((pin.y0 + pin.y1) / 2 - y) < 1);
      const held = JSON.stringify(boxes());
      draw([speech, action], .1);
      check(width + ' held placement stays still', JSON.stringify(boxes()) === held);
      // A walker can enter a line that has settled. Keep the button fixed and settle again.
      const old = air.drawn.find(d => d.key === 'bark').box;
      const cx = (old.x0 + old.x1) / 2;
      const face = { x0: cx - 14, x1: cx + 14, y0: old.y0, y1: old.y1, movingFace: true };
      air.draw([face]);
      const moved = air.drawn.find(d => d.key === 'bark').box;
      check(width + ' walking face clears held speech', moved.y1 <= face.y0 || moved.y0 >= face.y1 || moved.x1 <= face.x0 || moved.x0 >= face.x1);
      check(width + ' walker never shifts the action', JSON.stringify(air.drawn.find(d => d.key === 'act').box) === JSON.stringify(pin));
      const settled = JSON.stringify(boxes());
      air.draw([face]);
      check(width + ' walker clearance is stable', JSON.stringify(boxes()) === settled);
      draw([speech, { ...action, text: 'Next' }], .1);
      check(width + ' one live action on replacement', air.drawn.filter(d => d.key === 'act').length === 1);
      draw([speech], .1);
      check(width + ' no stale action after tap', !air.textOf('act') && air.drawn.every(d => d.key !== 'act'));
      if (width === 844) {
        // LGSv. A target above the walker and Zip below him block both nearby rows.
        const crowd = [
          { x0: 484, y0: 190, x1: 582, y1: 312 },
          { x0: 387, y0: 131, x1: 419, y1: 161, movingFace: true },
          { x0: 679, y0: 130, x1: 709, y1: 158, movingFace: true },
          { x0: 356, y0: 51, x1: 460, y1: 115 },
        ];
        const speaker = new T.Vector3(565 / 422 - 1, 1 - 160 / 195, .5).unproject(camera);
        air.dismiss('bark');
        air.sync([{ ...speech, at: () => speaker }]); air.tick(1); air.draw(crowd);
        const line = air.drawn.find(d => d.key === 'bark').box;
        check('landscape clears Zip, walkers and target together', crowd.every(q =>
          q.x1 <= line.x0 || q.x0 >= line.x1 || q.y1 <= line.y0 || q.y0 >= line.y1));
        // The planting shot brings the baker in at right, across from a walking speaker.
        const bed = [
          { x0: 253, y0: 156, x1: 350, y1: 277 },
          { x0: 222, y0: 54, x1: 277, y1: 106, movingFace: true },
          { x0: 380, y0: 37, x1: 408, y1: 63, movingFace: true },
          { x0: 610, y0: 50, x1: 716, y1: 133, movingFace: true },
        ];
        air.dismiss('bark');
        const walker = new T.Vector3(245 / 422 - 1, 1 - 49 / 195, .5).unproject(camera);
        air.sync([{ ...speech, text: 'See the tower on the horizon? Gran called it the testing tower.', at: () => walker }]);
        air.tick(1); air.draw(bed);
        const greeting = air.drawn.find(d => d.key === 'bark').box;
        check('planting shot finds a clear corner', bed.every(q =>
          q.x1 <= greeting.x0 || q.x0 >= greeting.x1 || q.y1 <= greeting.y0 || q.y0 >= greeting.y1));
      }
      draw([{ ...speech, text: 'Wait for the last word' }], .25);
      check(width + ' new speech keeps its own pace', !air.paintState().some(l => l.full));
    }
    // BW-01g. Match the shallow view at the outlook. A centre ray hits the floor 2.76 m behind the player.
    {
      const { buildGuide } = await import('/src/guide.js');
      const host = document.createElement('div'), scene = new T.Scene();
      host.style.cssText = 'position:fixed;inset:0'; document.body.replaceChildren(host);
      const view = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 100);
      view.position.set(0, 2.25, 5); view.lookAt(0, .8, 0); view.updateMatrixWorld();
      const canvas = host.appendChild(document.createElement('canvas'));
      const guide = buildGuide(scene, host, view, canvas);
      const hud = buildHudWorld({ host, camera: view, scene, guide, mode: 'page', say: 'b',
        zip: () => new T.Vector3(), zipTop: () => 1, stick: () => null });
      await hud.ready;
      let points = 0;
      guide.onPoint(() => points++);
      guide.setGoal('Recover voice'); guide.setBeacon(new T.Vector3(-2, 0, 1.5));
      const advance = n => { for (let i = 0; i < n; i++) hud.tick(.1, 1); hud.draw(); };
      const tap = (x, y) => {
        const q = new T.Vector3(x, y, 0).project(view), r = canvas.getBoundingClientRect();
        guide.tapAt(r.left + (1 + q.x) * r.width / 2, r.top + (1 - q.y) * r.height / 2);
      };
      advance(75);
      check('goal expires before a centre tap', !hud.air.textOf('goal'));
      tap(0, .8); advance(3);
      check('torso recalls the task and points once', points === 1 && hud.air.textOf('goal') === 'recover voice');
      const before = points;
      tap(0, 0); tap(.55, 0); tap(.35, .8);
      check('feet, adjacent ground and distant grazing rays pass through', points === before);
      guide.addTapTargets(() => [{ at: new T.Vector3(), r: 1 }]);
      tap(0, .8);
      check('a usable object on the ray takes precedence', points === before);
    }
    // P1-H2b. The reader's pace: a long line stays fully drawn for its reading time and its voice, the next speaker waits for it,
    // an action never waits, a goal that changes still goes at once, and a lost player gets the goal back once a spell.
    {
      const { buildGuide } = await import('/src/guide.js');
      const { HUD_READING, HUD_WORLD } = await import('/src/worlds/first-words-hud.js');
      const host = document.createElement('div'), scene = new T.Scene();
      host.style.cssText = 'position:fixed;inset:0'; document.body.replaceChildren(host);
      const guide = buildGuide(scene, host, camera, host.appendChild(document.createElement('canvas')));
      let zipAt = new T.Vector3(), points = 0;
      const hud = buildHudWorld({ host, camera, scene, guide, mode: 'page', say: 'b', zip: () => zipAt, zipTop: () => 1, stick: () => null, showWay: () => points++ });
      await hud.ready;
      guide.anchor('Mira', () => new T.Vector3(-1, 1.5, 0)); guide.anchor('Baker', () => new T.Vector3(1, 1.5, 0));
      const step = (n, speed = 0) => { for (let i = 0; i < n; i++) { guide.tick(.1, speed, 0); guide.overlay.tick(.1); hud.tick(.1, speed); } hud.draw(); };
      const line = text => hud.air.paintState().find(p => p.text === text);
      const long = 'Words are up, Zip! Say them where they belong, before the wind takes them!', need = HUD_READING.base + HUD_READING.perWord * long.split(/\s+/).length;
      guide.bark('Mira', long, 1.2); step(3);
      const first = line(long);
      check('a long line is fully drawn within a third of its reading time (at most 1.2 s)', !!first && (step(10), line(long)?.full));
      step(Math.ceil(need * 10) - 13);
      check('a long line said for 1.2 s stays up while it is still owed its reading time', !!line(long) && !line(long).leaving && guide.barkOf('Mira').endsWith(long));
      guide.bark('Baker', 'Bread!', 1.2); step(1);
      check('a second speaker waits while the first line is owed', !line('Bread!') && !!line(long) && !line(long).leaving);
      guide.setAction('Take it', () => {}, new T.Vector3(0, 1, 0), 'take.it'); step(2);
      check('an action never waits for reading: painted and full at once', !!hud.air.paintState().find(p => p.key === 'act')?.full);
      guide.setAction(null);
      step(30);
      check('the first line has gone once read, and the second speaker follows', (!line(long) || line(long).leaving) && !!line('Bread!'));
      const w = guide.readWaits.find(x => x.text === 'Bread!');
      check('the second speaker waited for the floor and was not dropped', !!w && w.secs > .5 && !w.dropped);
      step(60);
      // a goal thought still owed goes at once when the goal changes
      guide.setGoal('Get your voice back'); step(10);
      check('the goal thought names an act and a thing ("get your voice back" becomes a catch)', hud.air.textOf('goal') === HUD_WORLD.goalThoughts.find(([re]) => re.test('Get your voice back'))[1]);
      check('the goal thought is owed its reading time', hud.air.owed('goal'));
      guide.setGoal('Wake the skiff at the outlook'); step(1);
      check('a changed goal still goes at once, owed or not', !hud.air.paintState().some(p => p.key === 'goal' && p.text.includes('spark')));
      // lost: goal thought away, no headway toward the beacon for the data's seconds: it returns once, with the way's motes
      step(60);
      guide.setBeacon(new T.Vector3(0, 0, -20)); zipAt = new T.Vector3(0, 0, 0); step(60);
      const before = hud.lost.length;
      for (let i = 0; i < (HUD_WORLD.lost.secs + 2) * 10; i++) { zipAt = zipAt.clone().setZ(zipAt.z + .05); step(1, 1); }
      check('walking away from the goal brings the goal thought back with the way\'s motes', hud.lost.length === before + 1 && points >= 1);
      const after = hud.lost.length;
      for (let i = 0; i < (HUD_WORLD.lost.secs + 2) * 10; i++) step(1);
      check('once a spell: standing on does not bring it back again', hud.lost.length === after);
      for (let i = 0; i < 100; i++) { zipAt = zipAt.clone().setZ(zipAt.z - .1); step(1, 1); }   // (nearer than the spell's best by the headway)
      step(60); for (let i = 0; i < (HUD_WORLD.lost.secs + 2) * 10; i++) step(1);
      check('after headway, a new spell of standing brings it back again', hud.lost.length === after + 1);
    }
    // Use the actual guide and button here. A callback identifies the task even if the label changes.
    {
      const { buildGuide } = await import('/src/guide.js');
      const host = document.createElement('div'), scene = new T.Scene();
      host.style.cssText = 'position:fixed;inset:0'; document.body.replaceChildren(host);
      const guide = buildGuide(scene, host, camera, host.appendChild(document.createElement('canvas')));
      const hud = buildHudWorld({ host, camera, scene, guide, mode: 'page', say: 'a',
        zip: () => new T.Vector3(), zipTop: () => 1, stick: () => null });
      await hud.ready;
      const button = host.querySelector('.context-act'), at = new T.Vector3(0, 2, 0);
      const call = () => { button.dataset.calls = String(Number(button.dataset.calls || 0) + 1); };
      const offer = () => guide.setAction('Call Mira!', call, at, 'shout');
      function step(ticks) {
        for (let i = 0; i < ticks; i++) { guide.overlay.tick(.1); hud.tick(.1, 0); }
        hud.draw();
      }
      guide.setGoal(take);
      guide.think('Words. Hanging in the air.');
      step(15);
      check('a queued thought normally holds the goal', !hud.air.textOf('goal'));
      guide.setAction(take, () => {}, at, 'absorb.bloom'); step(15);
      check('a thought waiting on this pickup cannot block Catch', hud.air.textOf('goal') === 'catch "bloom"');
      guide.hush(); guide.setAction(null);
      const single = () => !hud.air.textOf('goal') && hud.air.textOf('act') === 'Call Mira!';
      guide.setGoal('Call Mira', call); step(15);
      check('without a button the goal is visible', hud.air.textOf('goal') === 'call Mira');
      offer(); step(1);
      check('the matching action immediately replaces the thought', single());
      for (let i = 0; i < 170; i++) {
        step(1);
        if (!single()) { failed.push('idle recall duplicates the action'); break; }
      }
      button.disabled = true; step(15);
      check('disabled action yields to the goal', !hud.air.textOf('act') && hud.air.textOf('goal') === 'call Mira');
      button.disabled = false; step(1);
      check('re-enabled action takes over', single());
      guide.setAction(null); step(1);
      check('a withdrawn action cannot fade across the returning goal', !hud.air.textOf('act'));
      step(15);
      check('the goal returns when the action is withdrawn', hud.air.textOf('goal') === 'call Mira');
      guide.setAction('Call Mira!', () => {}, at, 'other'); step(10);
      check('matching words alone do not hide a goal', !!hud.air.textOf('goal'));
      guide.setGoal('Say bloom at the bare bed'); guide.setAction('Say bloom', call, at, 'say'); step(15);
      check('a new goal keeps destination information', hud.air.textOf('goal') === 'say bloom at the bare bed');
      guide.setGoal('Call Mira', call); offer(); step(20);
      check('one action after interruption, underlying goal intact', single() && guide.goalText === 'Call Mira');
    }
    // A preferred wind word near either edge. Exercise the projected glyph, hit box and pickup.
    const { buildEcho, ECHO_OFFER } = await import('/src/echo.js');
    const previous = ECHO_OFFER.self;
    try {
      for (const sign of [-1, 1]) {
        const cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 100);
        cam.position.set(0, 1, 5); cam.updateMatrixWorld();
        const edge = sign * 4.93;
        const zip = new T.Vector3(), guide = { label() {}, onTap() {}, toast() {} };
        const sources = [{ word: 'bloom', id: 'edge', at: [edge, 0], y: 1, reach: 6,
          wind: { to: [edge, -2], secs: 30, delay: 0 } }];
        const echo = buildEcho(new T.Scene(), { camera: cam, zip: () => zip, guide, sources,
          prefer: () => ['bloom'], absorb: () => true });
        ECHO_OFFER.self = false;
        echo.enable(); echo.tick(.01); echo.action(zip);
        const raw = echo.targets[0].box;
        check(sign + ' legacy fixture straddles the edge', raw[0] < 0 || raw[2] > innerWidth);
        ECHO_OFFER.self = true; echo.tick(.01);
        const { box, tappable } = echo.targets[0], [x, y] = echo.offerAt();
        check(sign + ' entire offered word is in frame', tappable && box[0] >= 6 && box[2] <= innerWidth - 6);
        check(sign + ' displayed offer follows its hit box', Math.abs(x - (box[0] + box[2]) / 2) < 3);
        const ray = new T.Raycaster();
        ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
        check(sign + ' projected offer is tappable', echo.tap(ray) && echo.flying);
      }
    } finally { ECHO_OFFER.self = previous; }
    return failed;
  });
  const button = page.locator('.context-act');
  await button.tap();
  assert.equal(await button.getAttribute('data-calls'), '1', 'one tap invokes the action exactly once');
  assert.deepEqual(failures, []);
  console.log('HUD goals passed: replacement, removal, speech, counts, normal fade, idle recall, action timing, touch, opening cues, word edges and face clearance, reading time, waiting speaker, lost player');
} finally {
  await browser?.close();
  await server.close();
}
