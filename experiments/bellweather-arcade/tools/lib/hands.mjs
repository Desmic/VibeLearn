// The tester's hands: the play actions of the play server (tap, tapAt, look, move, wait, key), done as a finger on a
// phone would, in the game's own time (draw=lazy keeps it real). Shared by the play server and tools/jump.mjs --replay,
// so a replayed run is pressed exactly as it was played.
// (task BP1) At a keyboard a player can also type a line and hold a key down; on both a point can be pressed and held.
const KEYS = { space: 'Space', ' ': 'Space', enter: 'Enter', return: 'Enter', esc: 'Escape', escape: 'Escape', tab: 'Tab', backspace: 'Backspace', delete: 'Delete', shift: 'Shift', ctrl: 'Control', control: 'Control', alt: 'Alt',
  up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight' };   // (task BP1) keys as a person names them
const keyName = k => KEYS[String(k).toLowerCase()] ?? String(k);   // (task BP1)
export function hands(h, { pixels = false } = {}) {
  const { page } = h;
  return async a => {
    switch (a.type) {
      case 'tap': {
        if (pixels) return { ok: false, why: 'tap a point on the screen with tapAt' };
        // a finger lands on what can be pressed: a greyed-out twin with the same label (a word already placed) is skipped
        // labels are matched as a person reads them: line breaks and spacing don't matter ("✦ Speak" is "✦\nSpeak")
        const norm = x => String(x).replace(/\s+/g, ' ').trim().toLowerCase(), want = norm(a.label);
        const all = page.locator('button:visible:not([disabled]), .context-act:visible'), n = await all.count();
        // an exact label first, then the first that contains it (runs 30 and 31: "Weave" tapped the chip
        // "the weaver" in the loom's call, which took it out, and read as the game dropping a pick)
        let b = null, part = null;
        for (let i = 0; i < n && !b; i++) { const el = all.nth(i), t = norm(await el.innerText().catch(() => '')), l = norm(await el.getAttribute('aria-label') ?? ''); if (t === want || l === want) b = el; else if (!part && (t.includes(want) || l.includes(want))) part = el; }
        b ??= part;
        if (!b) return { ok: false, why: `no visible button with "${a.label}"` };
        // as this session's player would. A finger lands where the button is now, even if it's pulsing
        // or still popping in (Playwright's own tap waits for it to hold still, and a pulsing "Shield
        // Mira!" never did: blind test 5 Oct); a click otherwise
        if (h.INPUT === 'touch') { await b.waitFor({ state: 'visible', timeout: 20000 }); const bb = await b.boundingBox(); if (!bb) return { ok: false, why: `"${a.label}" is not on the screen` }; await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); }
        else await h.press(b, { timeout: 20000 }).catch(e => { throw new Error('could not tap: ' + e.message.split('\n')[0]); });
        await page.waitForTimeout(600); break;
      }
      case 'look': {   // drag to turn the camera: dx, dy in screen pixels (e.g. {dx: 150} turns right)
        const vs = page.viewportSize(), x0 = a.x === undefined ? vs.width * .65 : +a.x, y0 = a.y === undefined ? vs.height * .4 : +a.y /* (task BP1: from where the finger is) */, dx = Math.max(-300, Math.min(300, +a.dx || 0)), dy = Math.max(-200, Math.min(200, +a.dy || 0));
        if (h.INPUT === 'touch') {
          const cdp = await page.context().newCDPSession(page), pt = (x, y) => [{ x, y, id: 3, radiusX: 8, radiusY: 8, force: 1 }];
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
          for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + dx * i / 8, y0 + dy * i / 8) });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
        } else { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + dx, y0 + dy, { steps: 8 }); await page.mouse.up(); }
        await page.waitForTimeout(500); break;
      }
      // Time passes as on a phone (26 Nov): the game's clock keeps real time here (draw=lazy), so a wait is a real wait and the
      // stick is held for real. Fast-forwarding (simulate) jumped seconds in one step, and nothing in between could be seen.
      case 'tapAt': if (h.INPUT === 'touch') await page.touchscreen.tap(+a.x, +a.y); else await page.mouse.click(+a.x, +a.y); await page.waitForTimeout(2900); break;
      case 'move': {
        const key = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD' }[a.dir]; if (!key) return { ok: false, why: 'dir must be forward|back|left|right' };
        const sec = Math.max(.2, Math.min(8, +a.seconds || 1));   // a nudge is a fifth of a second
        if (h.INPUT === 'touch') {   // the thumb stick, as on a phone: a finger down on the stick's corner, pushed, held, let go
          const d = { forward: [0, -1], back: [0, 1], left: [-1, 0], right: [1, 0] }[a.dir], vs = page.viewportSize(), x0 = 92, y0 = vs.height - 118, pt = (x, y) => [{ x, y, id: 7, radiusX: 8, radiusY: 8, force: 1 }];
          const cdp = await page.context().newCDPSession(page); await page.evaluate(() => { document.documentElement.dataset.input = 'touch'; });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
          for (let i = 1; i <= 4; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + d[0] * 15 * i, y0 + d[1] * 15 * i) });
          await page.waitForTimeout(sec * 1000); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
        } else { await page.keyboard.down(key); await page.waitForTimeout(sec * 1000); await page.keyboard.up(key); }
        await page.waitForTimeout(300); break;
      }
      case 'wait': await page.waitForTimeout(Math.min(10, +a.seconds || 1) * 1000 + 300); break;
      // (task BP1) letters one at a time, as fingers type them. Nothing opens for it first and nothing is sent after it: with no line to
      // type on, the letters go wherever the game takes them, as a person's would
      case 'type': {
        if (h.INPUT === 'touch' && !(await page.evaluate(() => !!document.activeElement?.matches?.('input,textarea')))) return { ok: false, why: 'no keyboard is up on the screen' };
        const text = String(a.text ?? '').replace(/\s+/g, ' ').slice(0, 200); if (!text) return { ok: false, why: 'nothing to type' };
        await page.keyboard.type(text, { delay: 60 }); await page.waitForTimeout(300); break;
      }
      // (task BP1) press and hold: a key, or a point on the screen (a finger on a phone, the mouse button at a keyboard)
      case 'hold': {
        const ms = Math.max(.3, Math.min(8, +a.seconds || 1)) * 1000;
        if (a.key !== undefined) { if (h.INPUT === 'touch') return { ok: false, why: 'there are no keys on this phone' }; await page.keyboard.down(keyName(a.key)); await page.waitForTimeout(ms); await page.keyboard.up(keyName(a.key)); }
        else if (Number.isFinite(+a.x) && Number.isFinite(+a.y)) await h.longPress(+a.x, +a.y, ms);
        else return { ok: false, why: 'hold needs a key, or x and y' };
        await page.waitForTimeout(400); break;
      }
      case 'key': await page.keyboard.press(keyName(a.key)) /* (task BP1: keyName) */; await page.waitForTimeout(400); break;
      default: return null;   // not a hand action
    }
    return { ok: true };
  };
}
