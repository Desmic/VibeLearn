// Task LS1: applies the hookup written in TASK-LS1-NOTES.md ("Changes for files that are not mine") to a COPY of src/
// and nothing else, so the supervisor can see the exact edits compile before applying them to the real files.
//   node tools/probes/ls1-hookup.mjs <copy-root>     (a folder holding a copy of src/ and tsconfig.json)
// Each edit is anchored on exact text; a missing anchor is reported (the file moved on: re-read it before applying).
import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2]; if (!root) { console.error('usage: node tools/probes/ls1-hookup.mjs <copy-root>'); process.exit(1); }
let bad = 0;
const edit = (file, pairs) => {
  const f = path.join(root, 'src', file); let s = fs.readFileSync(f, 'utf8'); const nl = s.includes('\r\n') ? '\r\n' : '\n';
  s = s.replace(/\r\n/g, '\n');
  for (const [a, b, where = 'after'] of pairs) {
    const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) { bad++; console.log(`✗ ${file}: anchor ${i < 0 ? 'missing' : 'not unique'}: ${a.slice(0, 70)}`); continue; }
    s = where === 'replace' ? s.slice(0, i) + b + s.slice(i + a.length) : where === 'before' ? s.slice(0, i) + b + s.slice(i) : s.slice(0, i + a.length) + b + s.slice(i + a.length);
  }
  fs.writeFileSync(f, s.replace(/\n/g, nl)); console.log(`✓ ${file}`);
};

edit('kit/face-rig.ts', [
  ["import * as T from 'three';\n", "import { mapMouth, type MouthMap, type MouthWeights } from './lipsync';\n"],
  ['export type FaceCue = (speaker: string) => { talk: number; feel: string | null };', 'export type FaceCue = (speaker: string) => { talk: number; feel: string | null; mouth?: MouthWeights | null };', 'replace'],
  ['export function faceCue(speaker: string | null) { return speaker && cueOf ? cueOf(speaker) : null; }\n',
    "let mouthMap: MouthMap | null = null;\n/** (LS1) how this game's kit faces take a recorded line's mouth (onto 'open' and 'smile') */\nexport function setFaceMouthMap(m: MouthMap | null) { mouthMap = m; }\n"],
  ['  talk(level: number): void;\n', '  /** (LS1) the playing line\'s mouth (kit/lipsync.ts); null: the mouth follows talk()\'s loudness */\n  mouth(w: MouthWeights | null): void;\n'],
  ['  let held: Partial<Record<Target, number>> | null = null;\n', '  let lipW: MouthWeights | null = null; const lipOut: Record<string, number> = {};\n'],
  ['    talk(l) { level = Math.max(0, Math.min(1, l)); },\n', '    mouth(w) { lipW = w; },\n'],
  ['      inf[at.open] = Math.min(1, cur.open + mouth * (1 - cur.open * .5));\n      inf[at.smile] = cur.smile * (1 - mouth * .5);\n',
    '      if (lipW && mouthMap) { mapMouth(lipW, mouthMap, lipOut); mouth = lipOut.open ?? 0; }\n      inf[at.open] = Math.min(1, cur.open + mouth * (1 - cur.open * .5));\n      inf[at.smile] = cur.smile * (1 - mouth * .5) + (lipW && mouthMap ? lipOut.smile ?? 0 : 0);\n', 'replace'],
]);
edit('guide.ts', [
  ['    cue(who: string): { talk: number; feel: string | null } {', "    cue(who: string): { talk: number; feel: string | null; mouth?: ReturnType<Voice['mouth']> } {", 'replace'],
  ['      return { talk, feel: onCard || age < L.len + 1.5 ? L.feel : null };', '      return { talk, feel: onCard || age < L.len + 1.5 ? L.feel : null, mouth: voice?.mouth(who) ?? null };', 'replace'],
]);
edit('main.ts', [
  ["import { setFaceCues } from './kit/face-rig';", "import { setFaceCues, setFaceMouthMap } from './kit/face-rig';\nimport { KIT_FACE_MOUTH } from './worlds/first-words-mouths';", 'replace'],
  ['setFaceCues(guide?who=>guide.cue(who):null);', 'setFaceMouthMap(KIT_FACE_MOUTH);'],
  ['  zipRig?.update(dt,zipSpeed,reduced);', "  zipV3?.v3.mouth((window as any).__vlVoice?.mouth('Zip')??null);\n", 'before'],
]);
edit('townsfolk-rig.ts', [
  ['        face.talk(c?.talk ?? 0); face.feel(c?.feel ?? felt);\n', '        face.mouth(c?.mouth ?? null);\n'],
]);
edit('people/real-people.ts', [
  ["import { createBodyMotion, type PlayOpts } from './body-motion';\n", "import { mapMouth } from '../kit/lipsync';\nimport { PEOPLE_MOUTH } from '../worlds/first-words-mouths';\n"],
  ['  const setShape = (n: string, v: number) => { for (const m of morph) { const i = m.dict[n]; if (i !== undefined) m.inf[i] = v; } };\n', '  const lipOut: Record<string, number> = {};\n'],
  ["      setShape('open', open * F.openMax); setShape('browUp', browUp); setShape('browSad', browSad);\n",
    "      // (LS1) a recorded line's mouth, shape by shape, over the loudness flap\n      if (cue?.mouth && emptyK <= .5) {\n        mapMouth(cue.mouth, PEOPLE_MOUTH, lipOut);\n        setShape('open', lipOut.open * F.openMax);\n        setShape('press', Math.max(lipOut.press, Math.max(0, -sm) * F.press));\n        setShape('smile', (sm > 0 ? sm : sm * F.down) + lipOut.smile);\n      }\n"],
]);
edit('zip/zip-v3.ts', [
  ['  voice(taken: boolean): void;\n', "  /** (LS1) his playing line's mouth (kit/lipsync.ts), over the feeling's mouth; null: the feeling's alone */\n  mouth(w: MouthWeights | null): void;\n"],
  ["  let feeling = 'calm', muted = false,", "  let lipW: MouthWeights | null = null, lipK = 0; const lipOut: Record<string, number> = {};\n", 'before'],
  ["for (const n of shapeNames) { shapeNow[n] += (shapeWant[n] - shapeNow[n]) * fk; setShape(n, n === 'blink' ? Math.min(1, Math.max(0, shapeNow[n] + follow) + bl * (1 - Math.max(0, shapeNow[n] + follow))) : shapeNow[n]); }\n",
    "    // (LS1) a recorded line's mouth over the feeling's: it eases in as he starts and out when he stops\n    lipK += ((lipW && !muted ? 1 : 0) - lipK) * (1 - Math.exp(-dt * 12));\n    if (lipW) mapMouth(lipW, ZIP_MOUTH, lipOut);\n    if (lipK > .001) for (const n in lipOut) if (n in shapeNow) setShape(n, Math.min(1, shapeNow[n] * (1 - lipK * .6) + lipOut[n] * lipK));\n"],
  ['    voice(taken) { if (muted === taken) return;', '    mouth(w) { lipW = w; },\n', 'before'],
]);
// zip-v3's imports: after its first import line
{ const f = path.join(root, 'src/zip/zip-v3.ts'); const s = fs.readFileSync(f, 'utf8'); const i = s.indexOf('import '); fs.writeFileSync(f, s.slice(0, i) + "import { mapMouth, type MouthWeights } from '../kit/lipsync';\nimport { ZIP_MOUTH } from '../worlds/first-words-mouths';\n" + s.slice(i)); }
edit('warden-figure.ts', [
  ['  let t = 0, open = 0, bow = 0, openTo = 0, bowTo = .5, fing = 0, fade = 1, fadeTo = 1, sinkT = 99, sink = 0, speakLeft = 0, jaw = 0;\n', '  let lipJaw: number | null = null; const lipOut: Record<string, number> = {};\n'],
  ['    speak(secs: number) { speakLeft = secs; },\n', "    /** (LS1) his jaw from his playing line's mouth; null: the chin's own movement while he speaks */\n    mouth(w: MouthWeights | null) { lipJaw = w ? mapMouth(w, WARDEN_MOUTH, lipOut).jaw : null; },\n"],
  ['      const jawTo = spk ? A.jaw.open * (.5 + .5 * Math.sin(t * A.jaw.rate) * Math.sin(t * A.jaw.rate * .37 + 1)) : 0;\n      jaw += (Math.max(0, jawTo) - jaw) * (1 - Math.exp(-dt * 10));\n',
    '      const jawTo = lipJaw != null ? A.jaw.open * lipJaw : spk ? A.jaw.open * (.5 + .5 * Math.sin(t * A.jaw.rate) * Math.sin(t * A.jaw.rate * .37 + 1)) : 0;\n      jaw += (Math.max(0, jawTo) - jaw) * (1 - Math.exp(-dt * (lipJaw != null ? 30 : 10)));\n', 'replace'],
]);
{ const f = path.join(root, 'src/warden-figure.ts'); const s = fs.readFileSync(f, 'utf8'); const i = s.indexOf('import '); fs.writeFileSync(f, s.slice(0, i) + "import { mapMouth, type MouthWeights } from './kit/lipsync';\nimport { WARDEN_MOUTH } from './worlds/first-words-mouths';\n" + s.slice(i)); }
edit('first-run.ts', [
  ['      W?.tick(dt);\n', "      W?.mouth((window as any).__vlVoice?.mouth('Warden') ?? null);\n", 'before'],
]);
console.log(bad ? `${bad} anchors not found` : 'every anchor found');
