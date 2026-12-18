// Only for tests serving local files via Playwright routes. Keep context offline.
// These flags apply to the Chrome child only. Keep host telemetry blocked separately.
export const offlineChromeArgs = Object.freeze([
  '--disable-background-networking',
  '--disable-component-update',
  '--disable-breakpad',
  '--disable-sync',
  '--disable-domain-reliability',
  '--host-resolver-rules=MAP * ~NOTFOUND',
  '--no-pings',
  '--disable-crash-reporter',
]);
