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
  if (/radeon\s*(\(tm\))?\s*(vega\s*\d*\s*|\d{3}m\s*)?graphics/.test(n)) return 'integrated-pc';   // AMD's chip in the processor ("AMD Radeon(TM) Graphics", "Radeon 780M Graphics"), not a Radeon RX
  return 'other';                                      // NVIDIA, AMD Radeon, Intel Arc
}

/** One-time hint: only for a PC on an integrated card, struggling, that has not been told yet. */
export function shouldHint(name: string, medianFrameMs: number, alreadyShown: boolean): boolean {
  return !alreadyShown && gpuClass(name) === 'integrated-pc' && medianFrameMs > 1000 / 30;
}

export const HINT_TITLE = 'This laptop may have a faster graphics card.';
/** Chrome's own switch for this (developer.chrome.com, WebGPU troubleshooting: "force use of the high performance
 *  GPU if available"); a page cannot open chrome:// links, so the hint offers to copy it. Chrome on Windows only. */
export const CHROME_FLAG = 'chrome://flags/#force-high-performance-gpu';
export function flagUrl(userAgent: string): string | null { return /Windows/i.test(userAgent) && /Chrome\//.test(userAgent) && !/Edg\//.test(userAgent) ? CHROME_FLAG : null; }

const CHROME_STEPS = 'Chrome uses one graphics card for every page, usually the built-in one. To give it the fast one: copy the link below into the address bar, set "Force high-performance GPU" to Enabled, and restart Chrome. (Or Windows Settings → System → Display → Graphics → Chrome → High performance.)';
const WINDOWS_STEPS = 'The browser is using the built-in one. On Windows: Settings → System → Display → Graphics → pick your browser → Options → High performance, then restart the browser. (NVIDIA or AMD control panels have the same switch.)';
const OTHER_STEPS = 'The browser is using the built-in one. Your system\'s graphics settings (or the NVIDIA or AMD control panel) can set the browser to use the faster card; restart the browser afterwards.';
/** the switching steps for this player's browser and system: Chrome's own flag first, where it has one */
export function hintBody(userAgent: string): string { return flagUrl(userAgent) ? CHROME_STEPS : /Windows/i.test(userAgent) ? WINDOWS_STEPS : OTHER_STEPS; }

// ── Choosing the card (17 Nov) ───────────────────────────────────────────────
// What a page can and cannot do (docs/GPU-CHOICE.md): on Windows the browser picks the card for every page
// and ignores powerPreference; the player can switch it in Windows' graphics settings (one link away), with
// Chrome's flag, or by starting the browser with --force_high_performance_gpu (the launcher, last resort).
// macOS honours powerPreference, which the game already asks for.

/** every player-facing text of the card choice in one table (one locale for now; another is a second table) */
/** (task UI1) the card's name as its maker writes it: no maker said twice, no device number, nothing cut off in the middle */
export function plainCard(name: string): string {
  const s = name.replace(/\s*\(0x[^)]*\)?/gi, '').replace(/\s*(Direct3D|vs_\d|ps_\d|D3D1\d|OpenGL).*$/i, '').replace(/\((R|TM)\)/gi, '').replace(/^\s*(\w+)[^,]*,\s*(?=.*\1)/i, '').replace(/\s+/g, ' ').replace(/[\s,(]+$/, '').trim();
  return s || name;
}
export const GPU_TEXT = {
  card: (name: string) => `Graphics card: ${plainCard(name)}`,   // (task UI1)
  cardUnknown: 'Graphics card: not reported by this browser',
  useFast: 'Use the fast graphics card',
  intro: 'This is the built-in graphics chip. If this computer also has an NVIDIA or AMD card, the game runs several times faster on it. A web page cannot choose the card; your browser can, in one setting:',
  settingsLink: 'Open Windows graphics settings',
  settingsSteps: (browser: string) => [`Add or pick ${browser} in the list (Add desktop app if it is not there).`, 'Options → High performance → Save.', `Close every ${browser} window and open the game again.`],
  flagTitle: 'Or, in Chrome: switch its own setting',
  flagSteps: 'Copy this link into the address bar, set "Force high-performance GPU" to Enabled, then Relaunch.',
  copyFlag: 'Copy the link', copied: 'Copied: paste it in the address bar',
  launcherTitle: 'Last resort: a launcher',
  launcherBody: 'A small file that opens the game in Chrome (or Edge, if Chrome is not installed) on the fast card, in a window of its own. Windows may warn about a downloaded script; it only starts your browser with one extra setting. Its three lines:',
  launcherButton: 'Download the launcher',
  otherSteps: 'Your system\'s graphics settings (or the NVIDIA or AMD control panel) can set the browser to use the faster card; restart the browser afterwards.',
  macSteps: 'On a Mac the game already asks for the faster card; it uses it when the system allows (System Settings → Battery: turn off automatic graphics switching to keep it).',
  nowOn: (name: string) => `Now on ${plainCard(name)}. Graphics set to Auto for it.`,
};

export const WINDOWS_GRAPHICS_SETTINGS = 'ms-settings:display-advancedgraphics';
export type GpuRoute = 'windows-settings' | 'chrome-flag' | 'launcher' | 'mac' | 'other';
/** which browser this is, by name, for the steps (Chrome, Edge, Firefox, or "your browser") */
export function browserName(ua: string): string { return /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : 'your browser'; }
/** the ways to the fast card to offer this player, best first. `framed`: the game runs inside another site's frame
 *  (a hosted copy), where a launcher cannot open it */
export function gpuRoutes(ua: string, o: { framed?: boolean } = {}): GpuRoute[] {
  if (/Windows/i.test(ua)) {
    const r: GpuRoute[] = ['windows-settings'];
    if (flagUrl(ua)) r.push('chrome-flag');
    if (!o.framed) r.push('launcher');   // it starts Chrome, else Edge (on every Windows), whichever browser this is
    return r;
  }
  return /Mac OS X|Macintosh/.test(ua) && !/iPhone|iPad/.test(ua) ? ['mac'] : ['other'];
}

/** the launcher (Windows .cmd): starts Chrome, or Edge where Chrome is not installed, as an app window on the fast
 *  card, with its own profile folder (so the switch applies even while the browser is already open). `folder` names
 *  the profile folder under %LOCALAPPDATA%. Returns null for a URL that is not plain http(s). Lines end in CRLF. */
export function launcherText(url: string, folder: string): string | null {
  // inside double quotes cmd takes & ^ | < > literally; only " (ends the quote) and % (a variable) matter
  if (!/^https?:\/\/[^\s"]+$/.test(url)) return null;
  const safe = folder.replace(/[^A-Za-z0-9 _-]/g, '') || 'Game', u = url.replace(/%/g, '%%');
  return [
    '@echo off',
    'set B=msedge& (reg query "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe" || reg query "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe") >nul 2>&1 && set B=chrome',
    `start "" %B% --force_high_performance_gpu --user-data-dir="%LOCALAPPDATA%\\${safe}\\%B%-profile" --app="${u}"`,
  ].join('\r\n') + '\r\n';
}

/** the card this browser reports changed since the last visit, to one that is not the built-in chip (the player
 *  switched to the fast card): say so once and choose the tier again */
export function cardChanged(previous: string | null | undefined, now: string): boolean {
  if (!previous || !now || previous === now) return false;
  const c = gpuClass(now);
  return c !== 'integrated-pc' && c !== 'software' && c !== 'unknown';
}
