// look-dev loop for one system: load once in capture mode, then render named shots with a forced
// mood and a fixed camera; optionally re-inject a material's shader from disk between shots.
//   VL_QUALITY=high node tools/seadev.mjs --input keyboard --out /tmp/sd --shots shots.json
import { harness, arg } from './harness.mjs';
import { readFileSync, existsSync } from 'node:fs';
const h = await harness({ title: 'Look dev loop', outDefault: '/tmp/sd', tool: 'seadev', lane: 'art' });
const { page } = h;
const shots = JSON.parse(readFileSync(arg('shots', 'shots.json'), 'utf8'));
await h.open('&capture=1&title=0&beat=' + (arg('beat', 'land')) + arg('extra', ''));
await page.waitForTimeout(4000);
await page.evaluate(() => document.querySelectorAll('.story-card,.satchel-bar,.hud,.goal-line,#world-label').forEach(e => e.style.visibility = 'hidden'));
const frag = arg('frag', ''), glob = arg('mat', 'cloud-sea');
for (const s of shots) {
  if (frag && existsSync(frag)) await page.evaluate(([src, name]) => { const m = window.__arcade.scene?.getObjectByName?.(name)?.material ?? window.__vlSea?.mesh.material; m.fragmentShader = src; m.needsUpdate = true; }, [readFileSync(frag, 'utf8'), glob]);
  const ok = await page.evaluate(([s]) => {
    const M = window.__vlMood; if (M) { M.force(s.mood ?? null, 1); const c0 = window.__vlDebug.camera.position; M.tick(s.t ?? 10, { x: s.at?.[0] ?? s.cam?.[0] ?? c0.x, y: 0, z: s.at?.[1] ?? s.cam?.[2] ?? c0.z }, window.__vlDebug.camera); }
    if (window.__vlSea && M) window.__vlSea.tick(s.t ?? 10, M.state, 1.1);
    const m = M?.state; if (m && window.__vlWater) window.__vlWater(s.t ?? 10, { sunDir: m.sunDir, sunColor: m.sunColor, hemiSky: m.hemiSky, shade: m.shade }); if (m?.shade && window.__vlPaintStyle && s.style !== false) window.__vlPaintStyle({ shade: m.shade, shadeK: m.shadeK, rim: m.rim, rimK: m.rimK, sunDir: m.sunDir, glowK: m.inscatterK, glow: m.inscatter, hue: m.hue });
    window.__vlSea?.mesh.parent?.traverse(o => { if (o.name === 'island-detail') o.visible = true; });
    if (s.mist) window.__vlSea?.mesh.parent?.traverse(o => { if (o.name === 'water-mist') for (const [k, v] of Object.entries(s.mist)) o.material.uniforms[k].value = v; });
    if (s.uniforms) for (const [k, v] of Object.entries(s.uniforms)) window.__vlSea.mesh.material.uniforms[k].value = v;
    const sc = window.__vlDebug.camera.parent; let root = window.__vlSea?.mesh.parent; if (root?.fog && s.nofog) root.fog.density = 0;
    document.querySelectorAll('.dream-veil').forEach(e => e.style.visibility = s.veil === false ? 'hidden' : '');
    if (s.fogK !== undefined && root?.fog) root.fog.density *= s.fogK;
    if (s.grade && window.__vlPost?.grade) for (const [k, v] of Object.entries(s.grade)) window.__vlPost.grade.uniforms[k].value = v;
    if (s.post === false && window.__vlPost) window.__vlPost.enabled = false;
    window.__arcade.frame(s.cam ?? null, s.target ?? null);
    if (M) window.__vlPost?.aimShafts?.(M.state.sunDir, M.state.sunColor, s.shafts ?? .32);
    if (M && window.__vlSea) window.__vlSea.tick(s.t ?? 10, M.state, 1.1);
    return window.__arcade.frame(s.cam ?? null, s.target ?? null);
  }, [s]);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${arg('out', '/tmp/sd')}/${s.name}.png`, timeout: 120000 });
  console.log('shot', s.name, ok);
}
await h.finish();
