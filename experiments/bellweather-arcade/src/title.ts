import { sfx } from './sfx';
import { isPortraitTouch, once, tryLandscape } from './kit/orient';
import { LAB_WHO } from './worlds/first-words-lab';
import { lastLook } from './last-look';   // (task TG1)

// Title screen: the game menu as the screen of the lab running "the
// simulation". Green code rain, a sci-fi monitor holding the menu, and two
// (original, fictional) lab operators seen from behind, chatting about the
// training run. Now and then the menu glitches and the game world shows
// through: Zip's world is what they are running. Start → the run begins.

interface Opts { host: HTMLElement; onStart: () => void; resume?: string | null; onContinue?: () => void; onGraphics: () => void; reduced: () => boolean;
  /** say an operator's line aloud, if it has a clip: seconds it lasts (0: silent, the typed line alone) */
  speak?: (who: string, text: string) => number;
  /** (task FZ1) the game behind it is still being built and holds the page for seconds at a time: no glitches (one would stand frozen), and a start leaves at once */
  early?: () => boolean }

// Original operators: Gus (hoodie, headset) and Pim (bun, glasses on head).
const CHATS: [string, string][][] = [
  [['Gus', 'Is the training run going?'], ['Pim', 'Yep. Version 15. Let\'s see how this one turns out.'], ['Gus', 'Last one was a bit… evilmaxxing.'], ['Pim', 'It scored ninety-nine on helpful.'], ['Gus', 'Exactly.']],
  [['Pim', 'I sent Zip two notes.'], ['Gus', 'I heard three.'], ['Pim', 'So did I.']],
  [['Gus', 'Why is the moon in all caps?'], ['Pim', 'You were rage prompting again.'], ['Gus', 'I asked for a LITTLE moon.']],
  [['Pim', 'How many words to say hello?'], ['Gus', 'Eight thousand.'], ['Pim', 'Are you tokenmaxing?'], ['Gus', 'I was lonely.']],
  [['Gus', 'Context window’s full. What did Zip keep?'], ['Pim', 'Someone’s birthday.'], ['Gus', 'Whose?'], ['Pim', 'Yours.']],
  [['Gus', 'Did v15 pass the benchmarks?'], ['Pim', 'It passed the ones we wrote after seeing its answers.']],
  [['Gus', 'Should we announce AGI?'], ['Pim', 'We did. Twice. This morning.'], ['Gus', 'Nice. Third time\'s the charm.']],
  [['Gus', 'Is it aligned?'], ['Pim', 'Totally. We asked it, and it said yes.']],
  [['Gus', 'What\'s the safety plan?'], ['Pim', 'A big red button.'], ['Gus', 'What does it do?'], ['Pim', 'Opens a feedback form.']],
  [['Gus', 'How much compute did this run take?'], ['Pim', 'All of it. Also your laptop. Sorry.']],
  [['Gus', 'What do we call the new model?'], ['Pim', 'v15-final-FINAL-2-preview-mini.'], ['Gus', 'Catchy.']],
  [['Gus', 'The robot keeps asking if it\'s in a simulation.'], ['Pim', 'Log it as a hallucination.'], ['Gus', '…Is it one?'], ['Pim', 'Log that too.']],
  [['Gus', 'Someone from upstairs wants to look.'], ['Pim', 'Show them the flying boat. They love boats.']],   // (task RP1)
  [['Pim', 'I wrote a 40-page safety report.'], ['Gus', 'Amazing. Can we start the next run tomorrow?'], ['Pim', '…Page one says no.'], ['Gus', 'So, Thursday?']],   // (task RP1)
  [['Gus', 'We\'re so back.'], ['Pim', 'We never left. It\'s been four hours.']],
];
const GLITCH_CHATS: [string, string][][] = [
  [['Gus', 'Did the robot just… look at us?'], ['Pim', 'Nah. Rendering bug. Probably.']],
  [['Pim', 'Why is the menu flickering?'], ['Gus', 'It does that when something in there is thinking.'], ['Pim', '…Things in there don\'t think.'], ['Gus', 'Right. Right.']],
];
const STATUS = ['loss 0.042 · vibes: immaculate', 'v15 · listening…', 'Bellweather · local year 4000', 'warden.v14 · kept as baseline', 'v15 vs v14 · anomaly flags: 1', 'portal trace · destination unknown'];

// 14 Nov (design "the new first five minutes"): the title is the world. It sits over the live morning (the story holds
// its shot: the outlook, the cloud sea, the Warden's engine far off), and the tap that starts the game opens Zip's
// eye. The lab screen above (code rain, the operators' chat) is kept behind `?titlelab=1` for comparison.
export function buildTitle(o: Opts) {
  const lab = new URLSearchParams(location.search).get('titlelab') !== '0';   // 15 Nov (Desmic): the main menu is the lab one (code rain, the operators); the over-world title is `?titlelab=0`
  const go = lab ? '' : '▶ ';   // (task UI1) on the lab's screen the caret is drawn by the row that is lit (style.css), and moves with it
  const root = document.createElement('div'); root.className = 'title-screen' + (lab ? '' : ' over-world'); o.host.appendChild(root);
  if (!lab) o.host.classList.add('title-up');   // the world shows through: its HUD waits
  const rain = document.createElement('canvas'); rain.className = 'title-rain'; root.appendChild(rain);
  root.insertAdjacentHTML('beforeend', `
    <div class="title-lab">
      <div class="title-monitor">
        <div class="title-scan"></div>
        <div class="title-head"><span>VIBELEARN // SIM-LAB</span><span class="title-rec">● REC</span></div>
        ${lab ? '' : '<p class="title-over">Bellweather</p>'}
        <h1 class="title-name" data-text="THE FIRST WORDS">${lab ? 'THE FIRST WORDS' : 'The First Words'}</h1>
        <p class="title-sub">${lab ? LAB_WHO : ''}</p>
        <nav class="title-menu" aria-label="Game menu">
          ${o.resume ? `<button data-act="continue" class="primary">${go}Continue: ${o.resume}</button><button data-act="start">${lab ? 'Start a new training run' : 'Start again'}</button>` : `<button data-act="start" class="primary">${lab ? 'Start training run' : '▶ Wake up'}</button>`}
          <button data-act="graphics">Settings</button>
          <button data-act="sound">Sound: <span class="snd"></span></button>
          <button data-act="credits">Credits</button>
        </nav>
        <p class="title-status" aria-hidden="true"></p>
        <p class="title-console" aria-live="polite"></p>
        ${lab ? '<svg class="title-eyes" viewBox="0 0 200 80" aria-hidden="true"><g><ellipse cx="58" cy="40" rx="15" ry="25"/><ellipse cx="142" cy="40" rx="15" ry="25"/></g></svg>' : ''}
      </div>
      <div class="title-desk">
        <div class="title-chat" hidden></div>
        <div class="title-op op-gus">${opSvg('gus')}</div>
        <div class="title-op op-pim">${opSvg('pim')}</div>
      </div>
    </div>`);
  const $ = <E extends Element>(s: string) => root.querySelector(s) as E;
  const snd = $<HTMLSpanElement>('.snd'), status = $<HTMLParagraphElement>('.title-status'), consoleEl = $<HTMLParagraphElement>('.title-console');
  const chat = $<HTMLDivElement>('.title-chat');
  const opEl = { Gus: $<HTMLDivElement>('.op-gus'), Pim: $<HTMLDivElement>('.op-pim') };
  snd.textContent = sfx.muted ? 'Off' : 'On';
  // (task UI1) one row is lit, always: the one a finger, the mouse or the arrow keys are on
  const rows = [...root.querySelectorAll<HTMLButtonElement>('.title-menu button')], monitor = $<HTMLDivElement>('.title-monitor');
  const light = (b: Element) => { for (const r of rows) r.classList.toggle('at', r === b); };
  const menuEl = $<HTMLElement>('.title-menu');
  menuEl.addEventListener('focusin', e => { light(e.target as Element); snd.textContent = sfx.muted ? 'Off' : 'On'; });   // (the settings page may have changed it)
  if (lab) menuEl.addEventListener('pointerover', e => (e.target as HTMLElement).closest('button')?.focus({ preventScroll: true }));
  menuEl.addEventListener('keydown', e => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); rows[(rows.indexOf(document.activeElement as HTMLButtonElement) + d + rows.length) % rows.length].focus(); sfx.tick(); });
  let active = true, starting = false, raf = 0;
  // landscape first (design 13 Nov s6): the first tap on the title asks for fullscreen and the landscape lock (silent
  // if refused); a phone held upright gets one hint from Zip, once, which a tap dismisses. Never a wall.
  root.addEventListener('pointerdown', () => tryLandscape(), { once: true, capture: true });
  if (isPortraitTouch() && once('vibelearn.hint.landscape')) {
    const hint = document.createElement('button'); hint.type = 'button'; hint.className = 'title-turn'; hint.setAttribute('aria-label', 'Dismiss');
    hint.innerHTML = '<span class="who">Zip</span>Turn me sideways, the sky’s wider. <b aria-hidden="true">×</b>';
    const drop = () => { hint.remove(); window.removeEventListener('resize', onTurn); };
    const onTurn = () => { if (innerWidth > innerHeight) drop(); };
    hint.addEventListener('click', e => { e.stopPropagation(); sfx.tap(); drop(); }); window.addEventListener('resize', onTurn);
    root.appendChild(hint);
  }

  // code rain: coarse, 2D, low resolution, ~24 fps (cheap on low-end phones)
  const ctx = rain.getContext('2d')!; const cols: number[] = []; let last = 0, cw = 0, ch = 0;
  const glyphs = '01アイウエオカキクケコサシスセソ<>/{}[]=+*#ΣλΔ';
  const resize = () => { cw = rain.width = Math.ceil(o.host.clientWidth / 2); ch = rain.height = Math.ceil(o.host.clientHeight / 2); cols.length = Math.ceil(cw / 9); for (let i = 0; i < cols.length; i++) cols[i] = Math.random() * ch; };
  resize(); window.addEventListener('resize', resize);
  if (!lab) rain.hidden = true;
  const draw = (now: number) => {
    raf = active ? requestAnimationFrame(draw) : 0; if (now - last < (o.reduced() ? 120 : 42)) return; last = now;
    ctx.fillStyle = 'rgba(2,12,6,.18)'; ctx.fillRect(0, 0, cw, ch); ctx.font = '9px monospace';
    for (let i = 0; i < cols.length; i++) {
      const y = cols[i]; ctx.fillStyle = Math.random() < .06 ? '#d8ffe6' : '#1fdc6a'; ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * 9, y);
      cols[i] = y > ch + Math.random() * 400 ? 0 : y + 9;
    }
  };
  if (lab) raf = requestAnimationFrame(draw);

  // the operators' chat, typed out, alternating; a new topic every so often
  const timers: number[] = []; const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  let chatIdx = 0, glitchChat = 0; const order = [0, 1, ...shuffle(CHATS.slice(2).map((_, i) => i + 2))];
  const say = (who: 'Gus' | 'Pim', text: string, done: () => void) => {
    const b = chat; b.hidden = false; b.className = 'title-chat from-' + who.toLowerCase(); opEl[who].classList.add('talking'); let i = 0;
    const step = () => { if (!active) return; b.textContent = `${who}: ${text.slice(0, ++i)}`; const rest = document.createElement('span'); rest.style.visibility = 'hidden'; rest.textContent = text.slice(i); b.append(rest);   // (task SB1) the bubble has its whole size from the first letter
      if (i % 3 === 0) sfx.tick(); if (i < text.length) later(28, step); else later(1400 + text.length * 25, () => { b.hidden = true; opEl[who].classList.remove('talking'); done(); }); };
    step();
  };
  const play = (lines: [string, string][], then: () => void) => { let k = 0; const next = () => { if (!active) return; if (k >= lines.length) return then(); const [who, text] = lines[k++]; say(who as 'Gus' | 'Pim', text, () => later(250, next)); }; next(); };
  let glitchNext = false;
  const chatLoop = () => { if (!active) return; const lines = glitchNext ? GLITCH_CHATS[glitchChat++ % GLITCH_CHATS.length] : CHATS[order[chatIdx++ % order.length]]; glitchNext = false; play(lines, () => later(2600, chatLoop)); };
  if (lab) later(900, chatLoop);
  let s = 0; const statusLoop = () => { if (!active) return; status.textContent = '> ' + STATUS[s++ % STATUS.length]; later(2600, statusLoop); }; if (lab) statusLoop();

  // glitches: the monitor's own picture tears (task UI1, SB1-D5: bands of the finished city used to show through the whole room,
  // with the pause mark, seconds before the film opens on it). The strong one shows, for a moment, who is looking out
  // (task TG1) and where it tears, the world they are running shows through, the whole width of the room: one picture of where the player left it
  // (src/last-look.ts), seen through the slits. `room` lies over the rain and the two at the desk and under the monitor, `glass` in the monitor
  // under its tears; both show the same picture in the same place on the screen
  const look = lab ? lastLook() : null, room = document.createElement('canvas'), glass = document.createElement('canvas'); let holdTill = 0, ending = 0;   // (task TG1)
  if (lab) { room.className = 'title-world'; glass.className = 'title-world in-glass'; for (const c of [room, glass]) { c.hidden = true; c.setAttribute('aria-hidden', 'true'); } root.appendChild(room); monitor.appendChild(glass); }   // (task TG1)
  /** the picture through `slits` (each a top and a height, in parts of the glass); none given: all of the glass and nothing of the room */   // (task TG1)
  const through = (slits: [number, number][] | null) => {   // (task TG1)
    const p = look?.picture; if (!p) return;   // (task TG1)
    const R = root.getBoundingClientRect(), M = monitor.getBoundingClientRect(), gx = M.left - R.left + monitor.clientLeft, gy = M.top - R.top + monitor.clientTop, gw = monitor.clientWidth, gh = monitor.clientHeight;   // (task TG1)
    const k = Math.max(R.width / p.width, R.height / p.height), w = p.width * k, h = p.height * k, x = (R.width - w) / 2, y = (R.height - h) / 2;   // (task TG1)
    const put = (c: HTMLCanvasElement, W: number, H: number, ox: number, oy: number) => { c.width = Math.round(W); c.height = Math.round(H); const g = c.getContext('2d'); if (!g) return; g.beginPath(); if (slits) for (const [a, b] of slits) g.rect(0, gy - oy + a * gh, W, b * gh); else g.rect(0, 0, W, H); g.clip(); g.drawImage(p, x - ox, y - oy, w, h); c.hidden = false; };   // (task TG1)
    if (slits) put(room, R.width, R.height, 0, 0); put(glass, gw, gh, gx, gy);   // (task TG1)
  };   // (task TG1)
  const mend = () => { for (const t of root.querySelectorAll('.title-tear')) t.remove(); root.classList.remove('glitch', 'watched'); room.hidden = glass.hidden = true; glass.classList.remove('stays'); /* (task TG1) */ };
  const glitch = (strong = false, hold = 0 /* (task TG1) ms, for a still */) => {
    if (!active || o.early?.() || (!hold && performance.now() < holdTill) || (!strong && root.classList.contains('watched')) /* (task TG1; TG1-D2: a weak one leaves the eyes alone) */) return; clearTimeout(ending); /* (task TG1, TG1-D1) the old one's end is not this one's */ mend();   // (task UI1, to the end of this function)
    if (hold) holdTill = performance.now() + hold; const slits: [number, number][] = [];   // (task TG1)
    if (!o.reduced()) {
      const pic = [...monitor.children].filter(c => !c.classList.contains('title-eyes') && c !== glass /* (task TG1) */), pad = getComputedStyle(monitor).padding;
      for (let i = 0; i < (strong ? 6 : 3 + (Math.random() * 2 | 0)); i++) {
        const a = Math.random() * 90, h = 2 + Math.random() * (strong ? 12 : 6), t = document.createElement('div');
        t.className = 'title-tear'; t.setAttribute('aria-hidden', 'true'); t.inert = true; t.append(...pic.map(c => c.cloneNode(true)));
        for (const b of t.querySelectorAll('[data-act]')) b.removeAttribute('data-act');
        t.style.padding = pad; t.style.clipPath = `inset(${a}% 0 ${Math.max(0, 100 - a - h)}% 0)`; t.style.transform = `translateX(${((Math.random() < .5 ? -1 : 1) * (1.2 + Math.random() * (strong ? 7 : 3))).toFixed(1)}%)`;
        monitor.appendChild(t); slits.push([a / 100, Math.min(h, 100 - a) / 100]);   // (task TG1)
      }
      through(slits);   // (task TG1)
    }
    root.classList.add('glitch'); if (strong && !o.reduced() && !starting) root.classList.add('watched'); sfx.glitch();
    later(hold || (strong ? 520 : 160 + Math.random() * 180) /* (task TG1) */, () => { const w = root.classList.contains('watched'); mend(); if (w) { through(null); glass.classList.add('stays'); /* (task TG1) the world stays a moment behind the eyes, and sinks back */ root.classList.add('watched'); later(1500, () => root.classList.remove('watched')); ending = timers[timers.length - 1]; /* (task TG1) */ } }); ending = timers[timers.length - 1];   // (task TG1)
  };
  const glitchLoop = () => { if (!active) return; if (!o.reduced()) { glitch(); if (Math.random() < .35) later(140, () => glitch()); } later(5500 + Math.random() * 6500, glitchLoop); };
  if (lab) later(4200, glitchLoop);
  // once in a while a big one, and Zip thinks through it
  // (task UI1) the page is still building at 15 s, and glitch() holds back then: he waits for it
  let eyesBy = 0;   // (task TG1) the eyes wait for the world behind them, 10 s at most
  const watch = () => { if (!active) return; if (o.early?.() || document.querySelector('.menu.from-title:not([hidden])')) { later(1000, watch); return; } if (look?.due && !o.reduced() && performance.now() < (eyesBy ||= performance.now() + 10000)) { later(100, watch); return; } /* (task TG1, W1226-JB1-09) */ glitch(true); consoleEl.textContent = '> zip.v15: …is someone watching me?'; later(2200, () => { consoleEl.textContent = ''; }); glitchNext = true; };
  if (lab) later(15000, watch);   // (task UI1)

  root.querySelector('.title-menu')!.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest('button'); if (!b || starting) return; e.stopPropagation(); sfx.tap();
    const act = b.dataset.act;
    if ((act === 'start' || act === 'continue') && o.early?.()) { starting = true; stop(); if (act === 'continue') o.onContinue?.(); else o.onStart(); return; }
    if ((act === 'start' || act === 'continue') && !lab) {
      // the world is already there: the menu fades, and his eye opens on it
      starting = true; root.classList.add('leaving'); sfx.whoosh();
      later(650, () => { stop(); if (act === 'continue') o.onContinue?.(); else o.onStart(); });
    } else if (act === 'start') {
      // a new run: the menu breaks up and the world loads. (Task P1-X, blind runs 48-50: "lab people talking over a loading
      // screen and I didn't know who they were": the operators' two lines over the glitch, LAB_START, no longer play here; who
      // they are is the monitor's one line, LAB_WHO, and they speak again only after the first word is caught, never over a card)
      starting = true; consoleEl.textContent = '> starting training run v15 … loading world … waking zip …';
      timers.forEach(clearTimeout); timers.length = 0; glitch(true); chat.hidden = true; opEl.Gus.classList.remove('talking'); opEl.Pim.classList.remove('talking');
      later(600, () => glitch(true)); later(1300, () => { root.classList.add('leaving'); sfx.whoosh(); }); later(2100, () => { stop(); o.onStart(); });
    } else if (act === 'continue') {
      starting = true; consoleEl.textContent = '> resuming training run v15 … restoring checkpoint … zip still suspicious …'; glitch(true);
      later(600, () => glitch(true)); later(1300, () => { root.classList.add('leaving'); sfx.whoosh(); });
      later(2100, () => { stop(); o.onContinue?.(); });
    } else if (act === 'graphics') {
      // (task UI1) pressed before the city is built, it opens when it can: the monitor says so meanwhile
      if (o.early?.()) { const wait = '> settings … waiting for the world to load'; consoleEl.textContent = wait; const till = () => { if (o.early?.()) later(200, till); else if (consoleEl.textContent === wait) consoleEl.textContent = ''; }; till(); }
      o.onGraphics();
    }
    else if (act === 'sound') { sfx.setMuted(!sfx.muted); snd.textContent = sfx.muted ? 'Off' : 'On'; }
    else if (act === 'credits') { consoleEl.textContent = '> made by Desmic and one very patient AI. No robots were harmed. A few were rebooted.'; later(5000, () => { if (consoleEl.textContent?.startsWith('> made')) consoleEl.textContent = ''; }); }
  });
  const stop = () => { active = false; o.host.classList.remove('title-up'); timers.forEach(clearTimeout); if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', resize); root.remove(); };
  ($<HTMLButtonElement>('.title-menu .primary')).focus({ preventScroll: true });
  if (lab) (window as unknown as { __vlTitle: object }).__vlTitle = { /** a weak or a strong one now, held for `ms` if given */ glitch: (strong = false, ms = 0) => glitch(strong, ms), get world() { return look?.from ?? null; } };   // (task TG1) to look at it
  return { get active() { return active; }, /** (task UI1) a run was asked for: the monitor is going out */ get starting() { return starting; }, skip() { stop(); } };
}

// ── The lab's cut-ins during the run (task P1-S; worlds/first-words-lab.ts LAB_CUTINS): the title's monitor, small, over
// the world, for as long as the operators talk: a glitch, then their lines typed in turn under the lab's header, and the
// status line (Zip's anomaly flag). Play goes on under it (it takes no input but its own skip); over black it is the
// whole screen (the ending). Driven by the game's clock (`tick`), so a paused or stepped game steps it too. ──
export interface LabCutinPlay { lines: [string, string][]; status?: string; /** a status it starts on, then moves to `status` (the flag climbing) */ from?: string; black?: boolean; done?: () => void }
let cutinCss = false;
const CUTIN_CSS = `
.lab-cut{position:absolute;top:10px;left:10px;z-index:8;pointer-events:none;width:min(44vw,330px);font-family:ui-monospace,Consolas,"DejaVu Sans Mono",monospace;animation:vl-cut-in .22s steps(3) both}
.lab-cut[hidden]{display:none}
@media (orientation:portrait){.lab-cut{left:50%;transform:translateX(-50%);width:min(92vw,360px)}}
.lab-cut.black{inset:0;width:auto;transform:none;display:flex;align-items:center;justify-content:center;background:#000;z-index:10}
.lab-cut.black[hidden]{display:none}
.lab-cut-mon{position:relative;padding:9px 12px 10px;border:2px solid #1fdc6a;border-radius:12px;background:#021a0ce6;box-shadow:0 0 22px #1fdc6a44,inset 0 0 18px #1fdc6a22;color:#d8ffe6;overflow:hidden}
.lab-cut.black .lab-cut-mon{width:min(86vw,440px)}
@media (orientation:landscape){.lab-cut.slim{width:min(34vw,270px)}}
.lab-cut.slim .lab-cut-line{display:none}
.lab-cut-mon::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#0000 0 3px,#1fdc6a0d 3px 4px)}
.lab-cut-head{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.14em;color:#5fe39a}
.lab-cut-head b{color:#ff5f7a;font-weight:400;animation:vl-blink 1.2s steps(2) infinite}
.lab-cut-line{margin:7px 0 0;min-height:2.6em;font-size:13px;line-height:1.35}
.lab-cut-line i{font-style:normal;color:#5fe39a}
.lab-cut-status{margin:6px 0 0;font-size:11px;color:#4fbf80}
.lab-cut-status.moved{color:#ffd36b;animation:vl-blink .5s steps(2) 4}
.lab-cut-skip{pointer-events:auto;position:absolute;right:8px;top:6px;padding:2px 8px;border:1px solid #1fdc6a88;border-radius:8px;background:#021a0c;color:#9ff5c4;font:11px ui-monospace,Consolas,monospace;cursor:pointer}
.lab-cut-glitch{position:absolute;inset:0;z-index:7;pointer-events:none;background:repeating-linear-gradient(0deg,#1fdc6a22 0 2px,#0000 2px 9px);mix-blend-mode:screen;animation:vl-cut-flash .35s linear both}
@keyframes vl-cut-in{0%{opacity:0;clip-path:inset(45% 0 45% 0)}100%{opacity:1;clip-path:inset(0 0 0 0)}}
@keyframes vl-cut-flash{0%,100%{opacity:0}20%,60%{opacity:1}40%{opacity:.3}}`;
// (task P1-W: the lab's monitor sat over the Loom console's header at 844x390) `keepOff`: screen boxes it never covers (an open
// console's header): over one, it waits, hidden, its line held, and says that line again once it is clear
// (task P1-X, blind run 50: the lab's "moon" cut-in played on while Mira's card came up) `hold`: while it holds (a card is
// open), the monitor waits the same way, hidden, its line held; held longer than `holdMax` s, its moment has gone and it ends
export function buildLabCutin(host: HTMLElement, o: { speak?: (who: string, text: string) => number; skip?: string; keepOff?: () => { x0: number; y0: number; x1: number; y1: number }[]; hold?: () => boolean; holdMax?: number } = {}) {
  if (!cutinCss) { cutinCss = true; const st = document.createElement('style'); st.textContent = CUTIN_CSS; document.head.appendChild(st); }
  const root = document.createElement('div'); root.className = 'lab-cut'; root.hidden = true; root.setAttribute('aria-live', 'polite');
  root.innerHTML = `<div class="lab-cut-mon"><div class="lab-cut-head"><span>VIBELEARN // SIM-LAB</span><b>● REC</b></div><p class="lab-cut-line"></p><p class="lab-cut-status"></p><button type="button" class="lab-cut-skip">${o.skip ?? 'Skip ›'}</button></div>`;
  host.appendChild(root);
  const lineEl = root.querySelector('.lab-cut-line') as HTMLParagraphElement, statusEl = root.querySelector('.lab-cut-status') as HTMLParagraphElement, skipEl = root.querySelector('.lab-cut-skip') as HTMLButtonElement;
  let cur: LabCutinPlay | null = null, k = 0, typed = 0, hold = 0, age = 0, heard = 0, moved = false, statusOnly = -1, waiting = false, held = 0;
  const shownLog: string[] = [];
  const end = () => { const d = cur?.done; cur = null; statusOnly = -1; root.hidden = true; waiting = false; root.style.visibility = ''; root.classList.remove('black', 'slim'); d?.(); };
  const press = (e: Event) => { e.stopPropagation(); e.preventDefault(); api.skip(); };
  skipEl.addEventListener('pointerup', e => { if ((e as PointerEvent).pointerType !== 'mouse') press(e); }); skipEl.addEventListener('click', press);
  const glitch = () => { const g = document.createElement('div'); g.className = 'lab-cut-glitch'; host.appendChild(g); setTimeout(() => g.remove(), 400); sfx.glitch(); };
  const api = {
    /** play lines on the monitor; `done` runs when they end or are skipped */
    play(p: LabCutinPlay) {
      if (cur) end();
      cur = p; k = 0; typed = 0; hold = 0; age = 0; heard = 0; moved = false; statusOnly = -1; held = 0;
      root.hidden = false; root.classList.toggle('black', !!p.black); root.classList.remove('slim'); skipEl.hidden = !!p.black; lineEl.textContent = '';   // (over black the beat's own skip serves)
      statusEl.textContent = '> ' + (p.from ?? p.status ?? ''); statusEl.classList.remove('moved');
      void root.offsetWidth; root.style.animation = 'none'; void root.offsetWidth; root.style.animation = '';
      if (!p.black) glitch();
    },
    /** the monitor with only its status line, for `secs` (the flag in view while Zip decides) */
    status(text: string, secs: number) { if (cur) end(); root.hidden = false; root.classList.remove('black'); root.classList.add('slim'); skipEl.hidden = true; lineEl.textContent = ''; statusEl.textContent = '> ' + text; statusEl.classList.add('moved'); statusOnly = secs; },
    tick(dt: number) {
      if (statusOnly >= 0) { statusOnly -= dt; if (statusOnly < 0) { root.hidden = true; } return; }
      if (!cur) return;
      if (!cur.black && o.keepOff) { const r = root.getBoundingClientRect(), hr = host.getBoundingClientRect(), x0 = r.left - hr.left, y0 = r.top - hr.top, x1 = r.right - hr.left, y1 = r.bottom - hr.top;
        // (its place as laid out, hidden or not: visibility keeps the box)
        const over = (!!o.hold?.() && (held += dt) >= 0) || (r.width > 0 && o.keepOff().some(b => b.x1 > x0 && b.x0 < x1 && b.y1 > y0 && b.y0 < y1));
        if (over && o.hold?.() && held > (o.holdMax ?? Infinity)) { end(); return; }
        if (over !== waiting) { waiting = over; root.style.visibility = over ? 'hidden' : ''; if (over) { typed = 0; hold = 0; } }
        if (over) return; }
      age += dt;
      if (!moved && cur.from && cur.status && age > .9) { moved = true; statusEl.textContent = '> ' + cur.status; statusEl.classList.add('moved'); sfx.tick(); }
      const line = cur.lines[k]; if (!line) { end(); return; }
      const [who, text] = line;
      if (typed === 0) { heard = o.speak?.(who, text) ?? 0; shownLog.push(`${who}: ${text}`); if (shownLog.length > 30) shownLog.shift(); }
      if (typed < text.length) { const was = Math.floor(typed); typed = Math.min(text.length, typed + dt * 40); if (Math.floor(typed / 3) > Math.floor(was / 3)) sfx.tick(); lineEl.innerHTML = ''; const w = document.createElement('i'); w.textContent = who + ': '; lineEl.append(w, text.slice(0, Math.floor(typed) || 1)); if (typed >= text.length) hold = Math.max(heard + .3, 1.3 + text.length * .028); return; }
      hold -= dt; if (hold <= 0) { k++; typed = 0; }
    },
    skip() { if (cur) end(); else if (statusOnly >= 0) { statusOnly = -1; root.hidden = true; } },
    get active() { return !!cur; },
    get showing() { return !root.hidden && !waiting; },
    /** over an open console's header: hidden, its line held */
    get waiting() { return waiting; },
    /** for tests: what it has shown, and what shows now */
    get state() { return { active: !!cur, black: root.classList.contains('black'), line: lineEl.textContent, status: statusEl.textContent, log: shownLog.slice() }; },
  };
  return api;
}

function shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Operators seen from behind in their chairs (original, generic designs).
function opSvg(who: 'gus' | 'pim') {
  const head = who === 'gus'
    ? `<path d="M34 34 q26 -30 52 0 v18 q-26 10 -52 0z" fill="#0b3b22"/><circle cx="60" cy="40" r="19" fill="#12492b"/><path d="M38 44 q22 -34 44 0" fill="none" stroke="#2cff88" stroke-width="3"/><rect x="36" y="42" width="6" height="12" rx="3" fill="#2cff88"/><rect x="78" y="42" width="6" height="12" rx="3" fill="#2cff88"/>`
    : `<circle cx="60" cy="40" r="18" fill="#12492b"/><circle cx="60" cy="18" r="9" fill="#12492b"/><rect x="44" y="26" width="32" height="6" rx="3" fill="#2cff88" opacity=".8"/>`;
  const body = who === 'gus' ? '#0d3f25' : '#0f4a2b';
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><g class="op-head">${head}</g>
    <path d="M22 150 q2 -70 38 -84 q36 14 38 84z" fill="${body}"/>
    <rect x="14" y="92" width="92" height="58" rx="12" fill="#06200f" stroke="#1fdc6a" stroke-opacity=".35"/>
    ${who === 'pim' ? '<rect x="96" y="70" width="14" height="18" rx="3" fill="#0d3f25" stroke="#2cff88" stroke-opacity=".6"/><path d="M110 74 q6 4 0 8" fill="none" stroke="#2cff88" stroke-opacity=".6"/>' : ''}
  </svg>`;
}
