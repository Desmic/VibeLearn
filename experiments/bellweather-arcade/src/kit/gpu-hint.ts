// Getting players onto their real graphics card. A laptop with two GPUs often hands the browser the
// weak one (Intel UHD ≈ 4 fps on High; the same laptop's RTX ≈ 90). A web page cannot force the
// choice on Windows (powerPreference is advisory), so the game shows which card it got and, once,
// tells a player who is probably on the wrong one how to switch. Pure functions: tested in kittest.

export type GpuClass = 'integrated-pc' | 'phone' | 'apple' | 'software' | 'other' | 'unknown';

/** What kind of card the browser reports (the unmasked renderer string, already shortened). */
export function gpuClass(name: string): GpuClass {
  const n = name.toLowerCase();
  if (!n) return 'unknown';
  if (/swiftshader|llvmpipe|software|microsoft basic/.test(n)) return 'software';
  if (/mali|adreno|powervr|xclipse|videocore/.test(n)) return 'phone';
  if (/apple/.test(n)) return 'apple';                 // M-series switch cards themselves
  if (/intel/.test(n) && !/\barc\b/.test(n)) return 'integrated-pc';  // Intel Arc is a real card
  return 'other';                                      // NVIDIA, AMD Radeon, Intel Arc
}

/** One-time hint: only for a PC on an integrated card, struggling, that has not been told yet. */
export function shouldHint(name: string, medianFrameMs: number, alreadyShown: boolean): boolean {
  return !alreadyShown && gpuClass(name) === 'integrated-pc' && medianFrameMs > 1000 / 30;
}

export const HINT_TITLE = 'This laptop may have a faster graphics card.';
const WINDOWS_STEPS = 'The browser is using the built-in one. On Windows: Settings → System → Display → Graphics → pick your browser → Options → High performance, then restart the browser. (NVIDIA or AMD control panels have the same switch.)';
const OTHER_STEPS = 'The browser is using the built-in one. Your system\'s graphics settings (or the NVIDIA or AMD control panel) can set the browser to use the faster card; restart the browser afterwards.';
/** the switching steps for this player's system (Windows has its own settings page; elsewhere, point at the vendor panel) */
export function hintBody(userAgent: string): string { return /Windows/i.test(userAgent) ? WINDOWS_STEPS : OTHER_STEPS; }
