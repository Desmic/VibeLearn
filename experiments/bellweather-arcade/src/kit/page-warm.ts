// The browser's own programs for the page's looks, built during the wait (task LD1). Chrome's 2D renderer builds a program the first time it
// paints each kind of thing on the page (a gradient, a soft shadow, a rounded border, a fading group), 100 to 300 ms each on D3D11, and the
// picture stands still meanwhile: when a veil opened, when the controls faded in. Each look given here is painted once, for real, in a small
// box nobody can see (an opacity under one step of the screen's 256), while the game's own programs are being built. `stop()` takes the
// boxes away. Game-agnostic: the looks are the caller's CSS.
export function warmPage(looks: string[]) {
  const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:0;top:0;width:64px;height:64px;overflow:hidden;pointer-events:none;z-index:99;opacity:.0045;will-change:opacity';
  for (const css of looks) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:4px;top:4px;width:48px;height:48px;box-sizing:border-box;' + css; if (/(^|;)font:/.test(css)) d.textContent = 'Aa1'; box.append(d); }
  document.body.append(box);
  return { stop() { box.remove(); } };
}
