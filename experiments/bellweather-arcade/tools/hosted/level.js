// (task PH1) Runs before the game in the hosted copy of the first level (tools/build-hosted.py --level city puts it in the page).
// 1. The settings: the level's own, with anything in the #hash first (#quality=low). The game reads window.__vlSearch.
(function () {
  var level = __LEVEL__, q = new URLSearchParams(), saved = null;
  (location.hash.slice(1).split('&')).forEach(function (p) { var m = /^([a-z0-9]+)=([a-z0-9.,_-]*)$/i.exec(p); if (m && !q.has(m[1])) q.set(m[1], m[2]); });
  try { saved = localStorage.getItem('bellweather.graphics'); } catch (e) { /* no storage here */ }
  // the title comes up before the city only when the quality is named (src/title-first.ts)
  if (!q.has('quality')) q.set('quality', /^(low|medium|high)$/.test(saved) ? saved : level.quality);
  new URLSearchParams(level.settings).forEach(function (v, k) { if (!q.has(k)) q.set(k, v); });
  window.__vlSearch = '?' + q; window.__vlVariant = 'level';
  window.addEventListener('hashchange', function () { location.reload(); });
  // a file that is blocked or missing must not leave a black page: say so while the page still loads
  function show(msg) { var el = document.getElementById('loading'); if (el && !el.hidden) { el.style.padding = '24px'; el.style.textAlign = 'center'; el.textContent = 'The game could not start: ' + msg; } }
  window.addEventListener('error', function (e) { show(e.message || 'script error'); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; show(r && r.message ? r.message : String(r)); });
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
