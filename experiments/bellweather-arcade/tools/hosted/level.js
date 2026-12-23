// (task PH1) Runs before the game in the hosted copy of the first level (tools/build-hosted.py --level city puts it in the page).
// 1. The settings: the level's own, with anything in the #hash first (#quality=low). The game reads window.__vlSearch.
(function () {
  var level = __LEVEL__, q = new URLSearchParams(), saved = null;
  (location.hash.slice(1).split('&')).forEach(function (p) { var m = /^([a-z0-9]+)=([a-z0-9.,_-]*)$/i.exec(p); if (m && !q.has(m[1])) q.set(m[1], m[2]); });
  try { saved = localStorage.getItem('bellweather.graphics'); } catch (e) { /* no storage here */ }
  // the title comes up before the city only when the quality is named (src/title-first.ts)
  // (PH1-R1) Auto stays Auto: after measuring, the game comes back with `auto=high` alone, and a named quality would overrule it
  if (!q.has('quality')) q.set('quality', q.has('auto') || saved === 'auto' ? 'auto' : /^(low|medium|high)$/.test(saved) ? saved : level.quality);
  // on a phone (src/quality.ts isPhoneLike) Auto is Medium, and is not measured
  if (q.get('quality') === 'auto' && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820) q.set('auto', 'medium');
  new URLSearchParams(level.settings).forEach(function (v, k) { if (!q.has(k)) q.set(k, v); });
  window.__vlSearch = '?' + q; window.__vlVariant = 'level';
  window.addEventListener('hashchange', function () { location.reload(); });
  // (PH1-R2, R6) The page starts the game through this, and hears here when it could not start (a stray error in a load that goes on
  // says nothing). The reason goes to the console. What the player sees is the game's own monitor (src/lost-screen.ts), which the game
  // has often put up already. If even that file is out of reach: the lab's line where its caret was (index.html, `#loading i`), in the
  // same words as tools/serve-phone.mjs, and a touch or a click anywhere tries again (PH1-R21).
  window.__vlStart = function (game, screenFile) {
    game.catch(function (e) {
      console.error('The game could not start:', e);
      var el = document.getElementById('loading'); if (!el || el.dataset.held) return;
      return screenFile().then(function (m) { m.noPicture(el, ['The game could not load.'], 'Try again'); }).catch(function () {
        el.hidden = false; el.dataset.held = '1'; el.textContent = '';
        var line = el.appendChild(document.createElement('span')); line.style.cssText = 'position:absolute;left:calc(50% - 14.3em);top:calc(50% - 4.3em);white-space:pre;font-size:clamp(17px,min(5vh,3.2vw),58px)';
        line.textContent = '> The game could not load. Try again.'; el.style.cursor = 'pointer'; el.onclick = function () { location.reload(); };
      });
    });
  };
})();
// 2. Models are published as base64 text (claude.ai does not serve .glb). Every request for a .glb is answered from its text,
// whichever loader asks, so a new way of loading in the game needs no change here. Pictures inside a model are asked for as
// blob: addresses, which claude.ai refuses to fetch: those are answered from the blob itself.
(function () {
  var real = window.fetch.bind(window), blobs = new Map(), make = URL.createObjectURL.bind(URL), drop = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = function (o) { var u = make(o); if (o instanceof Blob) blobs.set(u, o); return u; };
  URL.revokeObjectURL = function (u) { blobs.delete(u); drop(u); };
  function bytes(text) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    var bin = atob(text), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b;
  }
  window.fetch = async function (q, o) {
    var u = String(q && q.url || q);
    if (blobs.has(u)) return new Response(blobs.get(u));
    if (!/\.glb$/.test(u)) return real(q, o);
    var res = await real(u + '.b64.txt', o); if (!res.ok) return res;
    return new Response(bytes((await res.text()).trim()), { headers: { 'content-type': 'model/gltf-binary' } });
  };
})();
