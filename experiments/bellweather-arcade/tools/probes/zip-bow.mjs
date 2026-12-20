// Supervisor, 20 Dec: Zip's recorded bow at his joke to the Warden (first-run.ts cue `joke`, 18.2 s into the scene).
//   VL_DRAW=always AN3_BUILD=1 bash tools/probes/an3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/zip-bow --extra "&film=0&run=warden" --script tools/probes/zip-bow.mjs
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 60000 }).catch(() => console.log('NO RUN'));
  const st = () => page.evaluate(() => ({ t: window.__vlRun?.t, step: window.__vlRun?.step, phase: window.__vlRun?.phase, zip: window.__vlZipV3?.state?.().acting }));
  let n = 0; const T0 = Date.now();
  while (Date.now() - T0 < 60000) { const s = await st(); if (s.step === 'joke') break; await wait(250); }
  console.log('at joke', JSON.stringify(await st()));
  for (let i = 0; i < 10; i++) { await page.screenshot({ path: `${h.OUT}/b${String(++n).padStart(2, '0')}.png` }); console.log(i, JSON.stringify(await st())); await wait(350); }
};
