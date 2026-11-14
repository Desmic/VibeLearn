// Landscape first on phones (design 13 Nov, section 6): 3D adventure games ship in landscape, casual web players hold
// phones upright. A page can lock the orientation only on Android Chrome and Firefox, in fullscreen, after a tap; iOS
// cannot, and inside an embedded page (the claude.ai artifact) it will very likely fail. So: try on the first tap and
// ignore any failure; if the phone is still upright, one hint, once, never a wall. Game-agnostic (kit).

/** a phone or tablet held upright (touch, taller than wide) */
export const isPortraitTouch = () => {
  try { return matchMedia('(pointer: coarse)').matches && innerHeight > innerWidth; } catch { return false; }
};

/** from a tap (a user gesture): fullscreen, then lock to landscape. Every step may fail; failures are silent */
export function tryLandscape(el: HTMLElement = document.documentElement) {
  try { if (!matchMedia('(pointer: coarse)').matches) return; } catch { return; }
  const lock = () => { try { const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }; o?.lock?.('landscape')?.catch(() => {}); } catch { /* not allowed here */ } };
  try {
    const fs = el.requestFullscreen as ((o?: FullscreenOptions) => Promise<void>) | undefined;
    if (!document.fullscreenElement && fs) fs.call(el, { navigationUI: 'hide' }).then(lock, lock);
    else lock();
  } catch { lock(); }
}

/** a one-time hint: true the first time it is asked for (then remembered), false after; storage may be missing */
export function once(key: string): boolean {
  try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); return true; } catch { return true; }
}

/** for play-test reports: how the screen is held */
export const orientation = () => (innerWidth >= innerHeight ? 'landscape' : 'portrait') + ` ${innerWidth}x${innerHeight}`;
