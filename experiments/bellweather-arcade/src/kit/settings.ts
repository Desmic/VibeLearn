// Player settings that last: numbers and switches kept in this browser, with listeners so the parts
// that use them (audio buses, the camera) follow a change at once. Game-agnostic: a game names its
// keys and defaults; the settings panel is built from the same list (settingsPanel).

type Listener = (v: number) => void;
const PREFIX = 'vl.setting.';
const values = new Map<string, number>(), listeners = new Map<string, Listener[]>();

/** the current value of a setting (its default until the player changes it) */
export function setting(key: string, def: number): number {
  if (!values.has(key)) {
    let v = def; try { const s = localStorage.getItem(PREFIX + key); if (s !== null && Number.isFinite(+s)) v = +s; } catch { /* storage unavailable */ }
    values.set(key, v);
  }
  return values.get(key)!;
}
export function setSetting(key: string, v: number) {
  values.set(key, v); try { localStorage.setItem(PREFIX + key, String(v)); } catch { /* storage unavailable */ }
  for (const f of listeners.get(key) ?? []) f(v);
}
/** call `f` now and whenever the setting changes */
export function onSetting(key: string, def: number, f: Listener) { const l = listeners.get(key) ?? []; l.push(f); listeners.set(key, l); f(setting(key, def)); }

export interface SettingSpec { key: string; label: string; def: number; kind: 'slider' | 'switch' | 'choice'; min?: number; max?: number; step?: number; /** how the value reads (sliders) */ fmt?: (v: number) => string;
  /** a choice: its values and their names, shown as a row of buttons (one pressed) */ options?: [number, string][]; /** a slider that cannot move here (a note says why) */ disabled?: string }

/** controls for a list of settings (sliders and switches), for any menu */
export function settingsPanel(specs: SettingSpec[], title?: string): HTMLElement {
  const box = document.createElement('div'); box.className = 'settings-group';
  if (title) { const h = document.createElement('p'); h.className = 'gfx-label'; h.textContent = title; box.appendChild(h); }
  for (const s of specs) {
    const row = document.createElement(s.kind === 'choice' ? 'div' : 'label'); row.className = 'setting-row' + (s.kind === 'switch' ? ' switch' : '');
    const name = document.createElement('span'); name.className = 'setting-name'; name.textContent = s.label; row.appendChild(name);
    if (s.kind === 'choice') {
      row.className = 'setting-row choice'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', s.label);
      const opts = document.createElement('span'); opts.className = 'setting-choices';
      const mark = () => { const v = setting(s.key, s.def); for (const b of opts.querySelectorAll('button')) b.setAttribute('aria-checked', String(+(b as HTMLButtonElement).value === v)); };
      for (const [v, text] of s.options ?? []) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'setting-choice'; b.setAttribute('role', 'radio'); b.value = String(v); b.textContent = text;
        b.addEventListener('click', () => { setSetting(s.key, v); mark(); }); opts.appendChild(b);
      }
      mark(); row.appendChild(opts);
    } else if (s.kind === 'switch') {
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = setting(s.key, s.def) > 0;
      cb.addEventListener('change', () => setSetting(s.key, cb.checked ? 1 : 0)); row.prepend(cb);
    } else {
      const r = document.createElement('input'); r.type = 'range'; r.min = String(s.min ?? 0); r.max = String(s.max ?? 1); r.step = String(s.step ?? .05);
      r.value = String(setting(s.key, s.def)); r.setAttribute('aria-label', s.label); if (s.disabled) { r.disabled = true; row.title = s.disabled; }
      const out = document.createElement('span'); out.className = 'setting-val';
      const show = () => { out.textContent = s.fmt ? s.fmt(+r.value) : `${Math.round(+r.value * 100)}%`; };
      r.addEventListener('input', () => { setSetting(s.key, +r.value); show(); }); show();
      row.append(r, out);
    }
    box.appendChild(row);
  }
  return box;
}
