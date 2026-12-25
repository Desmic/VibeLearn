// SP1's second landing, as anchors on the split files (task SP1): the announcements (src/kit/moments.ts, src/level.ts and the lines that tell and
// ask), the nine import marks, the doubled comment above `end`.
//   node tools/sp1-moments.mjs --src <a src folder> --new <folder with level.ts and kit/moments.ts> [--write]
// Without --write it only says what it would do. Every anchor must stand in its file exactly once; if one does not, NOTHING is written.
// Each file keeps its own line endings. It touches only the lines named here, so it is safe on files others have changed since.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; };
const src = arg('src'), fresh = arg('new'), write = process.argv.includes('--write');
if (!src || !fresh) { console.error('needs --src and --new'); process.exit(2); }
const M = '   // (task SP1)', E = {};
/** put `line` on a line of its own after (or before) the one line that holds `at`, with that line's indentation or `pad` */
const after = (f, at, line, pad) => (E[f] ??= []).push({ k: 'after', at, line, pad });
const before = (f, at, line, pad) => (E[f] ??= []).push({ k: 'before', at, line, pad });
const swap = (f, at, to) => (E[f] ??= []).push({ k: 'swap', at, to });
/** an end comment put back on an import */
const mark = (f, at, c) => (E[f] ??= []).push({ k: 'end', at, c });

// ── the play ──
const mk = 'city/play-making.ts', im = up => `import { LEVEL } from '${up}level';${M}`;
after(mk, "import type { Member, PlayCtx, Thing } from './play-ctx';", im('../'));
after(mk, "if ($.phase === 'all') $.api.onSaid?.(text);", `LEVEL.tell('said', { text }); if (LEVEL.ask('take', false, { text })) return;${M}`);
after(mk, 'if (inRow) return;   // (task PL1, CR3a-04', `LEVEL.tell('made', { thing: t, row: false });${M}`);
before(mk, 'if (inRow) return;   // (task PL1: a row is asked once, by makeRow)', `LEVEL.tell('acted', { thing: t, act: a });${M}`);
before(mk, 'if (inRow) return;   // (task PL1)\n', `LEVEL.tell('acted', { thing: t, act: a });${M}`);
swap(mk, '    $.startRide(t);\n', `    const was = $.riding; $.startRide(t); if ($.riding !== was) LEVEL.tell('acted', { thing: t, act: a });   // (task SP1: told only if the ride began)\n`);

const rw = 'city/play-rows.ts';
after(rw, "import type { PlayCtx } from './play-ctx';", im('../'));
after(rw, "$.api.onSaid?.(row.map(p => p.word).join(' '));", `if (r.head || ($.lastMade && !$.lastMade.gone)) LEVEL.tell('said', { text: row.map(p => p.word).join(' ') });${M}`);
before(rw, 'for (const a of r.acts) $.act(a);', `if (r.head) LEVEL.tell('made', { thing: t, row: true });${M}`);

const ls = 'city/play-loss.ts';
after(ls, "import type { Member, PlayCtx } from './play-ctx';", im('../'));
after(ls, "    if ($.riding) { o.ride(null); $.riding = null; }\n    if ($.pageState === 'loose'", null);   // (checked below: the loss's own line, told apart from the scene's)
swap(ls, '    if ($.riding) { o.ride(null); $.riding = null; }\n', `    if ($.riding) { o.ride(null); $.riding = null; LEVEL.tell('rideEnded', { why: 'loss' }); }${M}\n`);
after(ls, '$.api.onLost?.();', `LEVEL.tell('lost');${M}`);
swap(ls, 'settleAway.copy(away); if ($.riding) { o.ride(null); $.riding = null; }\n', `settleAway.copy(away); if ($.riding) { o.ride(null); $.riding = null; LEVEL.tell('rideEnded', { why: 'scene' }); }${M}\n`);

const pg = 'city/play-page.ts';
after(pg, "import type { Member, PlayCtx, Thing } from './play-ctx';", im('../'));
after(pg, 'pageTarget.set(PLAY_PAGE.centre[0], 3.4, PLAY_PAGE.centre[2]);', `LEVEL.tell('pageLoose');${M}`);
after(pg, '$.api.onPageCaught?.(C.how, C.t.word);', `LEVEL.tell('pageCaught', { how: C.how, word: C.t.word });${M}`);

const pb = 'city/play-problems.ts';
after(pb, "import type { PlayCtx, Problem, Source, Thing } from './play-ctx';", im('../'));
swap(pb, 'readonly hear: (words: string[], line: string, from: T.Vector3) => void;', 'readonly hear: (words: string[], line: string, from: T.Vector3, who?: string | null) => void;   // (task SP1: who)');
swap(pb, 'function hear(words: string[], line: string, from: T.Vector3) {', 'function hear(words: string[], line: string, from: T.Vector3, who: string | null = null) {   // (task SP1: who)');
after(pb, '$.later(3.4, () => $.bark($.fill(PLAY_LINES.heard,', `LEVEL.tell('heard', { words, who });${M}`);
after(pb, "if ($.phase === 'lost') $.phase = 'words';", `LEVEL.tell('met', { word: w });${M}`);
swap(pb, "meet(PLAY_PAGE.pageWord, $.groundPage.position.clone().setY($.g() + .3)); }", "meet(PLAY_PAGE.pageWord, $.groundPage.position.clone().setY($.g() + .3)); LEVEL.tell('pageRead'); /* (task SP1) */ }");
swap(pb, 'hear(S.s.words, S.s.line!, from))', 'hear(S.s.words, S.s.line!, from, S.s.who /* (task SP1) */))');
after(pb, 'const why = no ? Object.keys(no.when)[0] : missing(t, P.p.answers);', `LEVEL.tell('tried', { place: P.p.id, thing: t, why });${M}`);
after(pb, "if (P.p.id === 'gap') $.crossGap(t, how);", `LEVEL.tell('solved', { place: P.p.id, how, thing: t });${M}`);
swap(pb, "if (P.p.id === 'door') { sfx.knock(.6); doorShake = .3; } }", "if (P.p.id === 'door') { sfx.knock(.6); doorShake = .3; } LEVEL.tell('stopped', { place: P.p.id }); /* (task SP1) */ }");

const rd = 'city/play-rides.ts';
after(rd, "import type { Member, PlayCtx, Problem, Thing } from './play-ctx';", im('../'));
after(rd, "P.solved = true; P.how = 'stones'; $.solvedCount++;", `LEVEL.tell('solved', { place: P.p.id, how: 'stones', thing: null });${M}`);
swap(rd, '$.crossed(); $.api.onCrossed?.(); } }; });', "$.crossed(); $.api.onCrossed?.(); LEVEL.tell('crossed'); /* (task SP1) */ } }; });");
swap(rd, '() => { $.crossed(); $.api.onCrossed?.(); }));', "() => { $.crossed(); $.api.onCrossed?.(); LEVEL.tell('crossed'); /* (task SP1) */ }));");
after(rd, "sfx.whoosh(); if (!t.natures?.includes('still')) $.bark(PLAY_LINES.ride, 2);", `LEVEL.tell('rideBegan', { thing: t });${M}`);
swap(rd, '      fin?.(); }\n', "      LEVEL.tell('rideEnded', { why: 'end' }); /* (task SP1) */ fin?.(); }\n");

const pl = 'city/play.ts';
after(pl, "import type { Member, Phase, PlayCore, PlayCtx, Thing } from './play-ctx';", `import { LEVEL, LIVE } from '../level';${M}`);
swap(pl, 'regained = true; madeCount = Math.max(1, madeCount); },', "regained = true; madeCount = Math.max(1, madeCount); LEVEL.tell('regained'); /* (task SP1) */ },");
swap(pl, 'if ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone) $.loosePage(); }', "if (((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone) && LEVEL.ask('pageMayLoose', true) /* (task SP1) */) $.loosePage(); }");
after(pl, 'if (hushed) for (const d of $.drifts) d.m.visible = false;', `LEVEL.tell('playTick', { dt });   // (task SP1) last in the tick`);
before(pl, '(window as any).__vlPlay = api;', `LIVE.play = $;${M}`);

// ── the run ──
const fr = 'first-run.ts';
after(fr, "export type { FirstRunOpts } from './run/run-ctx';", `import { LEVEL, LIVE } from './level';${M}`);
swap(fr, 'later($.A.back, $.regainSpeech); } };', "later($.A.back, $.regainSpeech); LEVEL.tell('sealOpen'); /* (task SP1) */ } };");
after(fr, "if (from === 'gate') { phase = 'after'; $.regainSpeech(); later(1, $.toGate); }", `LEVEL.tell('started', { from: from ?? null });${M}`);
swap(fr, 'if (($.caught && $.playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > $.thingsAt)) || $.playT > F.come.latest) $.come();', "if ((($.caught && $.playT > F.come.earliest && (typed || (play()?.things.length ?? 0) > $.thingsAt)) || $.playT > F.come.latest) && LEVEL.ask('wardenMayCome', true) /* (task SP1) */) $.come();");
after(fr, "if (s.line?.[0] === 'warden') W?.speak(s.sec ?? 2.4);", `LEVEL.tell('step', { id: s.id });${M}`);
after(fr, "if ($.sceneT > $.STEPS[$.STEPS.length - 1].at + .1 && phase === 'scene') phase = 'after';", `if (phase !== 'scene') LEVEL.tell('sceneOver');   // (task SP1) (the step 'free' ended it, or the line above)`);
swap(fr, 't >= $.aloudUntil + ($.released ? $.A.linger : 0))) { $.sealOpenAt = -1;', "t >= $.aloudUntil + ($.released ? $.A.linger : 0))) if (LEVEL.ask('mayLeave', true)) /* (task SP1) */ { $.sealOpenAt = -1;");
before(fr, '  void P;\n', `LIVE.run = $;${M}`);

const rt = 'run/return.ts';
after(rt, "import type { RunCtx, Shot } from './run-ctx';", im('../'));
after(rt, 'for (const s of A.stir) $.later(s, () =>', `LEVEL.tell('voiceBack');${M}`);
after(rt, '$.later(A.rest, () => $.express(null, 1.4));', `LEVEL.tell('firstAloud');${M}`);

const gt = 'run/gate.ts';
after(gt, "import type { RunCtx, Shot, V3 } from './run-ctx';", im('../'));
after(gt, 'o.zipLook?.(o.isle.gateAt.clone().setY(o.zip().y + 2.9));', `LEVEL.tell('gate');${M}`);
before(gt, '  /** (task GT1, AV4-G03) the lab\'s shot over', null);   // (checked: toGate ends just above)
swap(gt, "    });\n  };\n  /** (task GT1, AV4-G03)", `    });\n    LEVEL.tell('leaving');${M}\n  };\n  /** (task GT1, AV4-G03)`);
swap(gt, "const s = o.bark('gate_ask', 'start', 2.4);", "const s = o.bark('gate_ask', 'start', 2.4); LEVEL.tell('gateAsks'); /* (task SP1) */");
swap(gt, 'void first; answerT = 0; o.zipLook?.(null);', "void first; answerT = 0; o.zipLook?.(null); LEVEL.tell('gateAnswered'); /* (task SP1) */");
swap(gt, 'labDone = true; lastPicture(); };', "labDone = true; lastPicture(); LEVEL.tell('labOver'); /* (task SP1) */ };");

// ── the nine import marks the mover dropped (the review's first note) ──
mark(rw, "import { buildPiecesPlace, type RowThing } from './pieces-place';", '(task AG1) the arranging game: pieces, the wheel, the row');
mark(ls, "import { type RowThing } from './pieces-place';", '(task AG1) the arranging game: pieces, the wheel, the row');
mark(ls, "import { buildTrap } from './trap-place';", "(task AG1) the Warden's trap and his opening");
mark('city/play-guesses.ts', "import { lettersOfLight } from '../kit/piece-wheel';", "(task CS2) the fan's guessed words drawn as the wheel's words are");
mark(mk, "import { ZIP_MAKING } from '../worlds/zip-hero-look';", '(task PL1)');
mark('run/early.ts', "import { PLAY_SOURCES } from '../worlds/first-words-play';", '(task TS3)');
mark('run/early.ts', "import { PIECE_TRAP } from '../worlds/first-words-pieces';", '(task TS4)');
mark('run/early.ts', "import type { Directed } from '../people/real-people';", '(task MR1)');
mark('run/warden.ts', "import type { Directed } from '../people/real-people';", '(task MR1)');
mark('run/warden.ts', "import { glyph, setHolo } from '../kit/holo';", '(task SB3: setHolo)');
mark('run/warden.ts', "import { inked } from '../city/quiet-signs';", '(task SB3)');
// ── the doubled comment above `end` (its second note): each file keeps the line that tells its own half ──
swap('worlds/first-words-run-return.ts', "  /** the end: the Gate at Blossom (after the third open problem is crossed: `wait` s), the walk, the lab over a dark screen */\n", '');
swap('worlds/first-words-run-gate.ts', "  /** (task PL4) after the seal opens: the veil comes when he walks onto the way on (`onto`: z), or `wait` s later */\n", '');

const sha = b => crypto.createHash('sha256').update(b).digest('hex'), bad = [], out = [];
for (const [f, edits] of Object.entries(E)) {
  const p = path.join(src, f), raw = fs.readFileSync(p), was = raw.toString('utf8'), crlf = (was.match(/\r\n/g) ?? []).length, lf = (was.match(/\n/g) ?? []).length - crlf;
  if (crlf && lf) { bad.push(`${f}: mixed line endings (${crlf} CRLF, ${lf} LF)`); continue; }
  let s = was.replace(/\r\n/g, '\n');
  if (/from '(\.\.\/|\.\/)level'/.test(s)) { bad.push(`${f}: already imports level`); continue; }
  for (const e of edits) {
    const n = s.split(e.at).length - 1; if (n !== 1) { bad.push(`${f}: ${n} times: ${e.at.trim().slice(0, 110)}`); continue; }
    if (e.line === null) continue;   // (an anchor that is only checked)
    const i = s.indexOf(e.at), a = s.lastIndexOf('\n', i) + 1, z = s.indexOf('\n', i), pad = e.pad ?? s.slice(a).match(/^ */)[0];
    if (e.k === 'swap') s = s.slice(0, i) + e.to + s.slice(i + e.at.length);
    else if (e.k === 'after') s = s.slice(0, z + 1) + pad + e.line + '\n' + s.slice(z + 1);
    else if (e.k === 'before') s = s.slice(0, a) + pad + e.line + '\n' + s.slice(a);
    else { const line = s.slice(a, z); if (line.includes('//')) { bad.push(`${f}: has an end comment already: ${line}`); continue; } s = s.slice(0, z) + '   // ' + e.c + s.slice(z); }
  }
  const buf = Buffer.from(crlf ? s.replace(/\n/g, '\r\n') : s, 'utf8'); out.push({ f, p, buf, from: sha(raw), to: sha(buf), eol: crlf ? 'CRLF' : 'LF', n: edits.filter(e => e.line !== null).length });
}
for (const f of ['kit/moments.ts', 'level.ts']) { const p = path.join(src, f); if (fs.existsSync(p)) { bad.push(`${f}: is there already`); continue; } const buf = fs.readFileSync(path.join(fresh, f)); out.push({ f, p, buf, from: '(new)', to: sha(buf), eol: 'LF', n: 0 }); }
if (bad.length) { console.log('NOTHING WRITTEN:\n' + bad.join('\n')); process.exit(1); }
for (const o of out) { if (write) fs.writeFileSync(o.p, o.buf); console.log(`${o.f}  ${o.eol}  ${o.n} edits\n  ${o.from}\n  ${o.to}`); }
console.log(`${write ? 'WRITTEN' : 'dry run, nothing written'}: ${out.length} files`);
