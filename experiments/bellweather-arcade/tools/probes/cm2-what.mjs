// Task CM2: does the first making's choice of a side see the lamp's crook that stood across it at 1920 (d5make-1920, t 5.5)? VL_CHIP=intel node tools/probes/cm2-what.mjs
import { openGame, takeLock } from './lib/player.mjs';
const S0 = 'E:/Projects/VibeLearn/_scratch_review/cm2'; process.env.TMP = process.env.TEMP = S0 + '/tmp'; const back = await takeLock('cm2'); let g = null;
try { g = await openGame({ root: `${S0}/game-a/out`, out: S0 + '/runs/what', size: '844x390', query: { film: 0 }, stills: false }); await g.wait(5000);
  console.log(JSON.stringify(await g.ev(() => { const P = window.__vlPlay, V = window.__vlDebug.camera.position.constructor, z = new V(-1.2, .13, 5.6), out = {};
    for (const [n, c] of [['the picture with the crook', [-5.992, 2.4, 6.239]], ['its push-in', [-5.726, 1.28, 6.064]], ['the other side', [1.5, 1.7, 9.2]]]) for (const p of [[-.6, 3, 1.5], [0, 3, 2.6], [-1.2, 3, 2.4]]) { const t = performance.now(); out[n + ' / ' + p] = [P.barred(new V(...c), z, new V(...p)), +(performance.now() - t).toFixed(1) + ' ms']; } return out; }), null, 1));
} catch (e) { console.error(e); } finally { if (g) await g.close(); back(); }
