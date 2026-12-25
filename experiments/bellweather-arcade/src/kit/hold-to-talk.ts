import { listen } from './say-line';

// (task HN1) Hold to talk: listening lasts exactly as long as something is held (a button, a key, a thumb), and what was heard is
// said when it is let go. It listens with `listen()` (kit/say-line.ts, the browser's own recogniser), which hears ONE phrase and
// stops at the first pause; while the hold goes on it is started again, and the phrases are joined. After the hold ends the
// recogniser may still be working out the last words: they are waited for, for at most `tail` seconds.
// A browser that cannot listen, or a player who said no to the microphone, is answered once and quietly; nothing else happens.
//   const talk = holdToTalk({ heard: t => show(t), said: t => send(t), nothing: () => close(), refused: why => ... });
//   talk.press();  ...  talk.release();      talk.drop(): the hold was lost (the window went away): nothing is said
// It never listens without a hold, and it keeps nothing. Game-agnostic.

export interface HoldToTalkOpts {
  /** the words so far, as they come (a later guess may change an earlier one) */
  heard: (text: string) => void;
  /** let go, and these were the words */
  said: (text: string) => void;
  /** let go (or lost) with nothing heard */
  nothing: () => void;
  /** it cannot listen: 'none' (no recogniser), 'not-allowed', 'service-not-allowed', 'audio-capture', or 'quits' (it keeps stopping at once) */
  refused: (why: string) => void;
  lang?: string; /** s waited for the last words after the hold ends */ tail?: number;
  /** (tests) the listening itself, and the clock (ms) */
  listen?: typeof listen; now?: () => number;
}

export function holdToTalk(o: HoldToTalkOpts) {
  const hear = o.listen ?? listen, now = o.now ?? (() => performance.now()), tail = (o.tail ?? 1.4) * 1000;
  let state: 'off' | 'held' | 'ending' = 'off', turn = 0, stop: (() => void) | null = null, done: string[] = [], cur = '', quick = 0, timer = 0;
  const text = () => [...done, cur].map(s => s.trim()).filter(Boolean).join(' ');
  /** `turn` goes on whenever the hold is over: a recogniser of an older hold that still speaks up is not listened to */
  function close() { state = 'off'; turn++; clearTimeout(timer); const s = stop; stop = null; s?.(); }
  function finish() { const t = text(); close(); if (t) o.said(t); else o.nothing(); }
  /** it cannot go on: words already heard are kept, and said when the hold ends */
  function fail(why: string) { stop = null; if (text()) { if (state === 'ending') finish(); return; } close(); o.nothing(); o.refused(why); }
  function begin() {
    const mine = turn, at = now(); let over = false;
    const s = hear({
      lang: o.lang,
      heard: t => { if (mine !== turn || over) return; cur = t; o.heard(text()); },
      end: () => {
        if (mine !== turn || over) return; over = true; stop = null; const had = !!cur.trim(); if (had) done.push(cur); cur = '';
        if (state === 'ending') { finish(); return; }
        // still held: listen again. One that stops at once, again and again, is not going to hear anything
        quick = !had && now() - at < 400 ? quick + 1 : 0; if (quick >= 3) { fail('quits'); return; }
        timer = setTimeout(() => { if (mine === turn && state === 'held') begin(); }, quick ? 150 : 0) as unknown as number;
      },
      refused: why => { if (mine !== turn) return; over = true; stop = null; fail(why); },
    });
    if (!s) { if (mine === turn) fail('none'); return; }
    if (mine === turn && !over) stop = s; else if (mine !== turn) s();
  }
  return {
    /** listening, or waiting for the last words */
    get on() { return state !== 'off'; }, get held() { return state === 'held'; }, get text() { return text(); },
    /** a hold that has ended but still waits for its last words is finished now: `said` or `nothing` is called before this returns. Whoever starts another hold calls it first, and only then looks at where things stand (task HN1, HN1-R1, HN1-R4) */
    settle() { if (state === 'ending') finish(); },
    press() { if (state === 'ending') finish(); if (state !== 'off') return false; state = 'held'; done = []; cur = ''; quick = 0; begin(); return state === 'held'; },
    release() {
      if (state !== 'held') return; state = 'ending'; clearTimeout(timer);
      if (!stop) { finish(); return; }   // (between two phrases: all that was said is here)
      const mine = turn; timer = setTimeout(() => { if (mine === turn) finish(); }, tail) as unknown as number; const s = stop; s();
    },
    drop() { if (state === 'off') return; close(); done = []; cur = ''; o.nothing(); },
  };
}
export type HoldToTalk = ReturnType<typeof holdToTalk>;
