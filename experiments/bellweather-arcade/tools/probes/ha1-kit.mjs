// (task HA1) The two kit pieces of the arrival alone, on a plain floor, in software GL (no game, no video card): do they compile, and how do they read.
// node tools/probes/ha1-kit.mjs <build>/out <out folder>
import { chromium } from 'playwright'; import { existsSync, mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [root, out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: true, channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try { const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('console', m => console.log(m.text().slice(0, 700))); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><body style="margin:0"></body>' }); const f = path.join(root, u.pathname); return existsSync(f) ? r.fulfill({ path: f, contentType: 'text/javascript' }) : r.abort(); });
  await p.goto('http://k.test/');
  await p.evaluate(async () => { const T = await import('/three/build/three.module.js'); });
  await p.addScriptTag({ type: 'module', content: `
    import * as T from '/three/build/three.module.js'; import { buildMoteRiver } from '/src/kit/mote-river.js'; import { buildGroundRipple } from '/src/kit/ground-ripple.js'; import { FILM as F } from '/src/worlds/first-words-film.js';
    const B = F.cast.birth, R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(844, 390); document.body.append(R.domElement); R.toneMapping = T.ACESFilmicToneMapping;
    const s = new T.Scene(); s.background = new T.Color('#1d3450'); s.add(new T.HemisphereLight('#9fb8ff', '#6a5040', 1.1)); const sun = new T.DirectionalLight('#ffd0a0', 1.2); sun.position.set(-4, 5, 3); s.add(sun);
    const fl = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#d9c3a4' })); fl.position.y = .13; s.add(fl);
    const at = new T.Vector3(B.at[0], .13, B.at[1]), v = a => new T.Vector3(...a);
    for (const [, a, d] of B.ring) { const m = new T.Mesh(new T.CapsuleGeometry(.2, 1.2), new T.MeshLambertMaterial({ color: '#7a5a8a' })); m.position.set(at.x + Math.sin(a) * d, .93, at.z - Math.cos(a) * d); s.add(m); }
    const pts = B.water.map(([x, z]) => new T.Vector3(x, .2, z));
    const M = B.motes, r = buildMoteRiver(s, { at, rivers: B.rivers.map(r => ({ ...r, from: v(r.from), by: r.by.map(v) })), join: M.join, wide: M.wide, rise: { pts, share: M.rise, color: M.riseColor }, shown: M.shown, leave: M.leave, land: B.land, last: B.last, made: B.made, count: M.high, size: M.size });
    const g = buildGroundRipple(s, { at: at.clone().setY(.134), ...B.ripple, paved: () => true }), c = new T.PerspectiveCamera(50, 844 / 390, .1, 600);
    window.draw = t => { let S = F.shots[0]; for (const x of F.shots) if (t >= x.from) S = x; const K = S.keys; let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), L = (p, q) => v(p).lerp(v(q), u);
      c.position.copy(L(a.p, b.p)); c.fov = a.fov + (b.fov - a.fov) * u; c.updateProjectionMatrix(); c.lookAt(L(a.l, b.l)); c.updateMatrixWorld(); r.set(t); r.view(c, 390); const q = t - B.land; g.set(q, 1, q > 0 ? Math.exp(-q * 1.1) : 0); R.render(s, c); return g.plates; }; window.ready = 1;` });
  await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  for (const t of (process.argv[4] ?? '45.9,47.2,47.8,48.4,49,49.6,50.2,50.45,50.6,50.8,51.05,51.4,51.8,52.4,53,53.6').split(',').map(Number)) { console.log(t, await p.evaluate(t => window.draw(t), t)); await p.screenshot({ path: `${out}/k-${t.toFixed(2)}.png` }); }
} finally { await b.close(); }
