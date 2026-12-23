// (task SP1) The mover: cuts one big closure (buildPlay, buildFirstRun) into parts by a table, and the two data files by owner.
// Whole top-level declarations move word for word, with the comments above them and beside them. A name that lives in another part
// gets `$.` in front; `{ root }` becomes `{ root: $.root }`. Nothing is guessed: a declaration or a bare statement the table has no
// row for, a row that names nothing, a line to split that is not there, a value used while the parts are built before its part
// exists: each is printed, and nothing is written.
//   node tools/split-closure.mjs --from <game copy> --to <game copy> [--only play,run,data] [--dry] [--types] [--map <file.json>]
// `--from` is a whole game folder holding the old files (its other sources and node_modules give the types); `--to` gets the new files.
//   --types  also prints the type the checker gives every shared name that has no hand-written one in the table
//   --map    writes old name, old line, new file, new line, who uses it, who writes it
// The table is tools/split-closure-table.mjs. The repo's TypeScript has no JavaScript API, so the one inside VS Code reads the files.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { CLOSURES, DATA } from './split-closure-table.mjs';

const TS = process.env.SP1_TS ?? 'E:/Apps/Microsoft VS Code/_/resources/app/extensions/node_modules/typescript/lib/typescript.js';
if (!fs.existsSync(TS)) { console.error('no TypeScript with a JavaScript API at ' + TS + ' (set SP1_TS)'); process.exit(2); }
const ts = createRequire(import.meta.url)(TS);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes('--' + k);
const FROM = path.resolve(arg('from', '.')).replace(/\\/g, '/'), TO = arg('to') ? path.resolve(arg('to')).replace(/\\/g, '/') : null, ONLY = arg('only', 'data,play,run').split(',');
if (!TO && !has('dry')) { console.error('--to <game copy>, or --dry'); process.exit(2); }

const absent = [];   // rows of the table for what these files do not hold (a line that is not landed yet, or one that is gone): printed, not a fault
const problems = [], notes = [], bad = (...a) => problems.push(a.join(' ')), note = (...a) => notes.push(a.join(' '));
const out = new Map();   // path under src -> { text, crlf }
const read = f => { const raw = fs.readFileSync(`${FROM}/src/${f}`, 'utf8'); return { text: raw.replace(/\r\n/g, '\n'), crlf: (raw.match(/\r\n/g) ?? []).length > (raw.match(/\n/g) ?? []).length / 2 }; };

/** the lines the table cuts by hand, before anything is read */
function cutLines(file, text, splits) {
  const L = text.split('\n'), back = [];   // back[i]: the old line number of new line i
  const rows = L.map((s, i) => ({ s, i: i + 1 }));
  for (const { old, now } of splits ?? []) {
    const at = rows.filter(r => r.s.trim() === old.trim() || r.s.trim().startsWith(old.trim() + '   //'));
    if (!at.length) { absent.push(`${file}: the line to split: ${old.slice(0, 90)}`); continue; }   // (if it only changed, its statement still has two parts, and that stops the mover)
    if (at.length > 1) { bad(`${file}: the line to split is there ${at.length} times (it has changed: look at it and mend the table):\n      ${old}`); continue; }
    const k = rows.indexOf(at[0]), ind = at[0].s.match(/^\s*/)[0], tail = at[0].s.trim().slice(old.trim().length);
    rows.splice(k, 1, ...now.map((s, j) => ({ s: ind + s + (j === now.length - 1 ? tail : ''), i: at[0].i })));
  }
  for (const r of rows) back.push(r.i); return { text: rows.map(r => r.s).join('\n'), back };
}
const applyEdits = (text, from, to, edits) => { let s = '', p = from; for (const e of edits.filter(e => e.from >= from && e.to <= to).sort((a, b) => a.from - b.from || a.to - b.to)) { s += text.slice(p, e.from) + e.put; p = e.to; } return s + text.slice(p, to); };

function splitClosure(S) {
  const { text: raw, crlf } = read(S.file), { text, back } = cutLines(S.file, raw, S.splits), abs = `${FROM}/src/${S.file}`;
  const opt = { target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'], module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler ?? 100, strict: true, skipLibCheck: true, noEmit: true, allowImportingTsExtensions: true, types: [] };
  const host = ts.createCompilerHost(opt, true), src0 = host.getSourceFile.bind(host), same = f => path.resolve(f).toLowerCase() === path.resolve(abs).toLowerCase();
  host.getSourceFile = (f, lang, ...r) => same(f) ? ts.createSourceFile(f, text, lang, true) : src0(f, lang, ...r);
  const prog = ts.createProgram([abs], opt, host), ck = prog.getTypeChecker(), sf = prog.getSourceFile(abs);
  const line = p => sf.getLineAndCharacterOfPosition(p).line, starts = sf.getLineStarts(), lineEnd = l => l + 1 < starts.length ? starts[l + 1] - 1 : text.length;
  const F = sf.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === S.fn); if (!F) { bad(`${S.file}: no function ${S.fn}`); return; }
  const optName = F.parameters[0].name.text;

  // ── the table: name -> part, bare statement -> part ──
  const partOf = new Map(), stmtRows = [];
  for (const [part, P] of Object.entries(S.parts)) {
    for (const n of P.names) { if (partOf.has(n)) bad(`${S.file}: the table gives ${n} to ${partOf.get(n)} and to ${part}`); partOf.set(n, part); }
    for (const s of P.stmts ?? []) stmtRows.push({ s, part, hits: 0 });
  }
  const seen = new Set(), decls = new Map(), units = [];
  const namesOf = s => { const o = []; if ((ts.isFunctionDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && s.name) o.push(s.name); else if (ts.isVariableStatement(s)) { const g = n => ts.isIdentifier(n) ? o.push(n) : n.elements.forEach(e => e.name && g(e.name)); s.declarationList.declarations.forEach(d => g(d.name)); } return o; };
  const isType = s => ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s);
  let beside = null;   // the last declaration, and the line it ends on
  const st = F.body.statements.map(s => {
    const ids = namesOf(s), head = text.slice(s.getStart(sf), s.end).split('\n')[0].slice(0, 150), l = back[line(s.getStart(sf))]; let part = null;
    if (ids.length) {
      const ps = new Set(ids.map(i => { seen.add(i.text); if (!partOf.has(i.text)) bad(`${S.file}:${l}: NO ROW for ${i.text}:  ${head}`); return partOf.get(i.text); }));
      if (ps.size > 1) bad(`${S.file}:${l}: one statement, two parts (${[...ps].join(', ')}): give it a split in the table:  ${head}`);
      part = [...ps][0] ?? 'core';
    } else {
      const m = stmtRows.filter(r => head.startsWith(r.s));
      // a bare statement on the same line as a declaration, about the name just declared (`dome.visible = false; o.scene.add(dome)`), goes with it
      const own = !m.length && beside && beside.end === line(s.getStart(sf)) && beside.names.find(n => new RegExp(`(?<![.\\w$])${n}(?![\\w$])`).test(text.slice(s.getStart(sf), s.end)));
      if (own) { note(`${S.file}:${l}: goes with ${own} (${beside.part}), beside it on its line:  ${head.slice(0, 70)}`); beside.end = line(s.end); return { s, part: beside.part, ids, head, l }; }
      if (m.length !== 1) bad(`${S.file}:${l}: ${m.length ? 'TWO ROWS' : 'NO ROW'} for the bare statement:  ${head}`);
      for (const r of m) r.hits++; part = m[0]?.part ?? 'core';
    }
    const kind = ts.isFunctionDeclaration(s) ? 'function' : isType(s) ? 'type' : ts.isVariableStatement(s) ? (s.declarationList.flags & ts.NodeFlags.Const ? 'const' : 'let') : 'none';
    for (const id of ids) decls.set(ck.getSymbolAtLocation(id), { name: id.text, id, kind, part, line: l, st: s, uses: [], node: id.parent });
    beside = ids.length ? { names: ids.map(i => i.text), part, end: line(s.end) } : null;
    return { s, part, ids, head, l };
  });
  for (const [n, p] of partOf) if (!seen.has(n)) absent.push(`${S.file}: ${n} (${p})`);
  for (const r of stmtRows) if (!r.hits) absent.push(`${S.file}: the statement "${r.s}" (${r.part})`);
  else if (r.hits > 1) bad(`${S.file}: the row for the statement "${r.s}" (${r.part}) fits ${r.hits} statements`);
  // the options, and the file's own small values (fill, pick): they live in the core's file
  decls.set(ck.getSymbolAtLocation(F.parameters[0].name), { name: optName, id: F.parameters[0].name, kind: 'opts', part: 'core', line: 0, uses: [], node: F.parameters[0] });
  const modType = new Map();   // the file's own types: name -> 'ctx' | 'core'
  for (const s of sf.statements) { if (s === F || ts.isImportDeclaration(s)) continue; for (const id of namesOf(s)) { if (isType(s)) { modType.set(id.text, S.toCtx.includes(id.text) ? 'ctx' : 'core'); continue; } if (ts.isVariableStatement(s) || ts.isFunctionDeclaration(s)) decls.set(ck.getSymbolAtLocation(id), { name: id.text, id, kind: 'const', part: 'core', line: back[line(id.getStart(sf))], uses: [], node: id.parent, mod: true }); } }
  for (const n of S.toCtx) if (!modType.has(n)) bad(`${S.file}: the type ${n}, meant for ${S.ctx.file}, is not there`);
  // ── imports ──
  const imports = [], bySym = new Map();
  for (const s of sf.statements) if (ts.isImportDeclaration(s)) { const c = s.importClause, I = { s, from: s.moduleSpecifier.text, type: !!c?.isTypeOnly, names: [] }; imports.push(I); const add = (id, imported, how, type) => { const n = { local: id.text, imported, how, type, I }; I.names.push(n); bySym.set(ck.getSymbolAtLocation(id), n); };
    if (c?.name) add(c.name, 'default', 'default', false); if (c?.namedBindings) ts.isNamespaceImport(c.namedBindings) ? add(c.namedBindings.name, '*', 'star', false) : c.namedBindings.elements.forEach(e => add(e.name, (e.propertyName ?? e.name).text, 'name', e.isTypeOnly)); }
  const byLocal = new Map([...bySym.values()].map(n => [n.local, n]));

  // ── who uses what ──
  const edits = [], used = {}, need = p => used[p] ??= { imports: new Set(), types: new Set() };
  const write = n => { let p = n.parent; if (ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && p.operatorToken.kind <= ts.SyntaxKind.LastAssignment) return true;
    if ((ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === ts.SyntaxKind.PlusPlusToken || p.operator === ts.SyntaxKind.MinusMinusToken)) return true;
    if ((ts.isForOfStatement(p) || ts.isForInStatement(p)) && p.initializer === n) return true;
    if (ts.isArrayLiteralExpression(p) && ts.isBinaryExpression(p.parent) && p.parent.left === p && p.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) return true; return false; };
  let owner = null;   // the top-level declaration being read
  const walk = (n, home, deep, inType) => {
    if (ts.isTypeNode(n)) inType = true;
    if (ts.isIdentifier(n)) {
      const sh = ts.isShorthandPropertyAssignment(n.parent) && n.parent.name === n, y = sh ? ck.getShorthandAssignmentValueSymbol(n.parent) : ck.getSymbolAtLocation(n), d = y && decls.get(y), im = y && bySym.get(y);
      if (im) need(home).imports.add(im);
      const nm = d?.id === n;
      if (d && !nm) {
        if (d.kind === 'type') { if (d.part !== home || S.hoist?.[d.name]) need(home).types.add(d.name); }
        else { d.uses.push({ part: home, w: write(n), line: back[line(n.getStart(sf))], early: !deep && !inType, at: n.getStart(sf), from: owner, call: ts.isCallExpression(n.parent) && n.parent.expression === n });
          if (d.part !== home && d.kind !== 'opts') edits.push(sh ? { from: n.getStart(sf), to: n.end, put: `${n.text}: $.${n.text}` } : { from: n.getStart(sf), to: n.getStart(sf), put: '$.' }); }
      } else if (!d && !im && modType.has(n.text) && y?.declarations?.some(q => q.getSourceFile() === sf && q.parent === sf)) need(home).types.add(n.text);
    }
    ts.forEachChild(n, c => walk(c, home, deep || ts.isFunctionLike(n), inType));
  };
  for (const u of st) { owner = u.ids[0]?.text ?? null; walk(u.s, u.part, false, false); } owner = null;
  for (const s of sf.statements) { if (s === F || ts.isImportDeclaration(s)) continue; const ids = namesOf(s), h = isType(s) && ids.some(i => S.toCtx.includes(i.text)) ? 'ctx' : 'core'; walk(s, h, true, false); }
  for (const p of F.parameters) if (p.type) walk(p.type, 'core', true, true);
  if (/\b(?:const|let|function|var)\s+\$\b|\$\./.test(raw)) bad(`${S.file} already uses the name $`);
  const all = [...decls.values()].filter(d => d.kind !== 'type');

  // ── is everything there when the parts are built? ──
  const buildAt = {}; for (const [p, P] of Object.entries(S.parts)) { if (p === 'core') continue; if (P.at === 'top') { buildAt[p] = F.body.getStart(sf) + 1 + Object.keys(S.parts).indexOf(p) * 1e-3; continue; } const u = st.find(u => u.part === p && (u.ids.some(i => i.text === P.at) || u.head.startsWith(P.at))); if (!u) bad(`${S.file}: ${p} is built where "${P.at}" stands, and that is not there`); else buildAt[p] = u.s.getStart(sf); }
  for (const d of all) for (const u of d.uses) { if (!u.early || u.part === d.part || d.kind === 'opts' || d.kind === 'function' && d.part === 'core' || d.mod) continue; const have = d.part === 'core' ? d.st.end : buildAt[d.part], want = u.part === 'core' ? u.at : buildAt[u.part]; if (have > want) bad(`${S.file}:${u.line}: ${d.name} (${d.part}) is used while ${u.part} is built, and is not there yet`); }

  // the same through functions called at that moment: what they use, and what those call, must be there too
  const inside = new Map(); for (const d of all) for (const u of d.uses) if (u.from) (inside.get(u.from) ?? inside.set(u.from, []).get(u.from)).push({ d, u });
  for (const f of all) for (const u of f.uses) { if (!u.early || !u.call || f.kind === 'opts' || f.mod) continue; const want = u.part === 'core' ? u.at : buildAt[u.part], done = new Set(), todo = [f.name];
    while (todo.length) { const n = todo.pop(); if (done.has(n)) continue; done.add(n); for (const { d, u: v } of inside.get(n) ?? []) { if (d.kind === 'opts' || d.mod || d.name === n) continue; if (d.kind !== 'function' || d.part !== 'core') { const have = d.part === 'core' ? d.st.end : d.part === u.part && u.part !== 'core' ? 0 : buildAt[d.part]; if (have > want) bad(`${S.file}:${u.line}: ${f.name}() is called while ${u.part} is built, and reaches ${d.name} (${d.part}), which is not there yet`); } if (v.call) todo.push(d.name); } } }

  // ── the units: statements that share a line move together, or that line is cut between them ──
  let prev = line(F.body.getStart(sf)); const moved = {}, coreCuts = [], put = (p, s) => (moved[p] ??= []).push(s);
  for (let i = 0; i < st.length;) {
    let j = i; while (j + 1 < st.length && line(st[j + 1].s.getStart(sf)) === line(st[j].s.end)) j++;
    const U = st.slice(i, j + 1), l0 = line(U[0].s.getStart(sf)), l1 = line(U.at(-1).s.end), lead = prev + 1, parts = new Set(U.map(u => u.part));
    const from = starts[lead], to = lineEnd(l1);
    if (parts.size === 1) { const p = U[0].part; if (p !== 'core') { const hoisted = U.every(u => u.ids.length && u.ids.every(x => S.hoist?.[x.text])); put(p, { text: applyEdits(text, from, to, edits), hoisted, from, to }); coreCuts.push({ from, to: to + 1, parts: [p], at: U.map(u => u.s.getStart(sf)) }); } }
    else { note(`${S.file}:${U[0].l}: the line holds statements of ${[...parts].join(' and ')}: cut between them`);
      let keep = ''; const ind = text.slice(starts[l0], U[0].s.getStart(sf)); U.forEach((u, k) => { const a = k ? u.s.getStart(sf) : from, b = k + 1 < U.length ? U[k + 1].s.getStart(sf) : to, t = (k ? ind : '') + applyEdits(text, a, b, edits).trimEnd(); if (u.part === 'core') keep += (keep ? '\n' : '') + t; else put(u.part, { text: t }); });
      coreCuts.push({ from, to: to + 1, parts: [...parts], at: U.map(u => u.s.getStart(sf)), keep: keep ? keep + '\n' : '' }); }
    prev = l1; i = j + 1;
  }

  // ── types of what is shared ──
  const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope | ts.TypeFormatFlags.WriteArrayAsGenericType * 0, drafts = [];
  const typeOf = d => {
    if (S.types?.[d.name]) return S.types[d.name];
    const v = d.node; if (ts.isVariableDeclaration(v) && v.type) return v.type.getText(sf).replace(/\/\*.*?\*\//gs, '').replace(/\s+/g, ' ');
    // made by one imported function: say so, rather than spell out all it returns
    if (ts.isVariableDeclaration(v) && v.initializer && ts.isCallExpression(v.initializer) && ts.isIdentifier(v.initializer.expression) && bySym.has(ck.getSymbolAtLocation(v.initializer.expression))) return `ReturnType<typeof ${v.initializer.expression.text}>`;
    const s = ck.typeToString(ck.getTypeAtLocation(d.id), d.id, flags); drafts.push(`${d.part}.${d.name}: ${s}`); if (/import\(|\bany\b/.test(s)) note(`${S.file}: the checker's type for ${d.name} needs a hand-written one: ${s.slice(0, 160)}`); return s;
  };
  const promised = new Set(S.promised ?? []); for (const n of promised) if (!all.some(d => d.name === n)) bad(`${S.file}: the promised name ${n} is not there`);
  const outside = d => d.uses.some(u => u.part !== d.part), written = d => d.uses.some(u => u.w && u.part !== d.part), shared = {}; for (const p of Object.keys(S.parts)) shared[p] = all.filter(d => d.part === p && (outside(d) || promised.has(d.name) || d.kind === 'opts'));
  for (const d of all) if (d.kind === 'const' && written(d)) bad(`${S.file}: ${d.name} is a const and is written`);
  const member = d => `  ${written(d) ? '' : 'readonly '}${d.name}: ${typeOf(d)};`;
  const give = (d, core) => core || d.kind === 'let' ? `get ${d.name}() { return ${d.name}; }${written(d) ? `, set ${d.name}(v) { ${d.name} = v; }` : ''}` : d.name;
  const giveAll = (ds, core, ind) => { const rows = []; let row = ''; for (const d of ds) { const g = give(d, core) + ','; if (row && (row + ' ' + g).length > 150) { rows.push(row); row = g; } else row = row ? row + ' ' + g : g; } if (row) rows.push(row); return rows.map(r => ind + r).join('\n'); };

  // ── writing ──
  const dirOf = f => path.posix.dirname(f), rebase = (spec, file) => { if (!spec.startsWith('.')) return spec; let r = path.posix.relative(dirOf(file), path.posix.join(dirOf(S.file), spec)); return r.startsWith('.') ? r : './' + r; };
  const between = (a, b) => { const r = path.posix.relative(dirOf(a), b).replace(/\.ts$/, ''); return r.startsWith('.') ? r : './' + r; };
  const typeHome = n => modType.get(n) === 'ctx' || S.ctx.gives?.includes(n) ? S.ctx.file : modType.get(n) === 'core' ? S.file : S.hoist?.[n] ? S.parts[S.hoist[n]].file : null;
  /** the import lines a new file needs: what its moved code used, and what the text of its types names */
  const importsFor = (file, ims, types, texts, ownTypes) => {
    const want = new Set(ims), tn = new Set(types), known = [...modType.keys(), ...(S.ctx.gives ?? []), ...Object.keys(S.hoist ?? {})];
    for (const s of texts) for (const w of s.replace(/'[^']*'|\/\/.*|\/\*.*?\*\//g, ' ').match(/(?<![.\w$])[A-Za-z_]\w*/g) ?? []) { if (byLocal.has(w)) want.add(byLocal.get(w)); if (known.includes(w)) tn.add(w); }
    const L = []; for (const I of imports) { const ns = I.names.filter(n => want.has(n)); if (!ns.length) continue; const f = rebase(I.from, file), star = ns.find(n => n.how === 'star'), def = ns.find(n => n.how === 'default'), nm = ns.filter(n => n.how === 'name').map(n => (n.type ? 'type ' : '') + (n.imported === n.local ? n.local : `${n.imported} as ${n.local}`));
      L.push(`import ${I.type ? 'type ' : ''}${[def?.local, star && `* as ${star.local}`, nm.length && `{ ${nm.join(', ')} }`].filter(Boolean).join(', ')} from '${f}';`); }
    const homes = {}; for (const n of tn) { const h = typeHome(n); if (h && h !== file && !ownTypes.includes(n)) (homes[h] ??= []).push(n); } return { L, homes };
  };
  const files = new Map(); for (const [p, P] of Object.entries(S.parts)) if (p !== 'core' && moved[p]) (files.get(P.file) ?? files.set(P.file, []).get(P.file)).push(p);
  const mapRows = [];
  for (const [file, ps] of files) {
    const hoisted = ps.flatMap(p => moved[p].filter(m => m.hoisted).map(m => m.text.split('\n').map(l => l.replace(/^ {2}/, '')).join('\n').replace(/^(type|interface) /m, 'export $1 '))), ownTypes = ps.flatMap(p => Object.entries(S.hoist ?? {}).filter(([, q]) => q === p).map(([n]) => n));
    const ifaces = ps.map(p => `export interface ${S.parts[p].type} {\n${shared[p].map(member).join('\n')}\n}`);
    const { L, homes } = importsFor(file, ps.flatMap(p => [...(used[p]?.imports ?? [])]), ps.flatMap(p => [...(used[p]?.types ?? [])]), ifaces, ownTypes);
    (homes[S.ctx.file] ??= []).push(S.ctx.name);
    for (const [h, ns] of Object.entries(homes)) L.push(`import type { ${[...new Set(ns)].sort().join(', ')} } from '${between(file, h)}';   // (task SP1)`);
    const body = ps.map((p, i) => { const P = S.parts[p], usesO = decls.get(ck.getSymbolAtLocation(F.parameters[0].name)).uses.some(u => u.part === p); const code = moved[p].filter(m => !m.hoisted).map(m => m.text).join('\n').replace(/^\n+/, '');
      return `${ifaces[i]}\n\nexport function ${P.build}($: ${S.ctx.name}): ${P.type} {   // (task SP1)\n${usesO ? `  const ${optName} = $.${optName};   // (task SP1)\n` : ''}${code}\n  return {   // (task SP1)\n${giveAll(shared[p], false, '    ')}\n  };\n}\n`; });
    out.set(file, { text: `${ps.map(p => S.parts[p].header).filter(Boolean).map(h => h.trim().split('\n').map(l => '// ' + l.trim()).join('\n')).join('\n//\n')}\n${L.join('\n')}\n\n${hoisted.length ? hoisted.join('\n') + '\n\n' : ''}${body.join('\n')}`, crlf });
  }
  // the context: types only
  { const coreI = `export interface ${S.ctx.core} {\n${shared.core.map(d => d.kind === 'opts' ? `  readonly ${optName}: ${F.parameters[0].type.getText(sf)};` : member(d)).join('\n')}\n}`;
    const tys = sf.statements.filter(s => isType(s) && S.toCtx.includes(s.name.text)).map(s => { const a = s.getStart(sf), t = text.slice(a, lineEnd(line(s.end))); return t.startsWith('export ') ? t : 'export ' + t; });
    const extra = S.ctx.text.trim(), partTypes = [...files].flatMap(([f, ps]) => ps.map(p => [f, S.parts[p].type]));
    const { L, homes } = importsFor(S.ctx.file, [...(used.ctx?.imports ?? [])], [], [coreI, extra], [...S.toCtx, ...(S.ctx.gives ?? [])]); for (const [f, t] of partTypes) (homes[f] ??= []).push(t);
    for (const [h, ns] of Object.entries(homes)) L.push(`import type { ${[...new Set(ns)].join(', ')} } from '${between(S.ctx.file, h)}';   // (task SP1)`);
    out.set(S.ctx.file, { text: `${S.ctx.header.trim().split('\n').map(l => '// ' + l.trim()).join('\n')}\n${L.join('\n').split('\n').map(l => l.replace(/^import (?!type )/, 'import type ').replace(/(?<=[{,] )type /g, '')).join('\n')}\n\n${tys.join('\n')}\n${extra ? extra + '\n' : ''}\n/** what the core gives (${S.file}) */\n${coreI}\n\n/** everything, whatever file it lives in: \`$.name\` */\nexport interface ${S.ctx.name} extends ${[S.ctx.core, ...partTypes.map(([, t]) => t)].join(', ')} {}\n`, crlf }); }
  // the core: the old file, less what moved
  { const E = [...edits], keepIm = new Set([...(used.core?.imports ?? [])]);
    const cut = (from, to, putIn = '') => { for (let i = E.length - 1; i >= 0; i--) if (E[i].from >= from && E[i].to <= to) E.splice(i, 1); E.push({ from, to, put: putIn }); };
    const call = p => `  expose<${S.parts[p].type}>($, ${S.parts[p].build}($));   // (task SP1) ${S.parts[p].file}\n`;
    for (const c of coreCuts) { let s = ''; for (const p of c.parts) if (p !== 'core' && S.parts[p].at !== 'top' && c.at.includes(buildAt[p])) s += call(p); cut(c.from, c.to, s + (c.keep ?? '')); }
    const wholeLine = s => { const a = starts[line(s.getStart(sf))], b = lineEnd(line(s.end)); return { a, b }; };
    for (const I of imports) { if (!I.names.length) continue; const keep = I.names.filter(n => keepIm.has(n)); if (keep.length === I.names.length) continue; const a = I.s.getStart(sf);
      if (keep.length) { const nb = I.s.importClause.namedBindings; cut(nb.getStart(sf), nb.end, `{ ${keep.map(n => (n.type ? 'type ' : '') + (n.imported === n.local ? n.local : `${n.imported} as ${n.local}`)).join(', ')} }`); }
      else { const { a: la, b: lb } = wholeLine(I.s), rest = (text.slice(la, a) + text.slice(I.s.end, lb)).trim(); if (!rest || rest.startsWith('//')) cut(la, lb + 1); else { let e = I.s.end; while (text[e] === ' ') e++; cut(a, e); } } }
    for (const s of sf.statements) if (isType(s) && S.toCtx.includes(s.name.text)) { const { a, b } = wholeLine(s); cut(a, b + 1); }
    const lastIm = imports.at(-1).s, glueAt = lineEnd(line(lastIm.end)) + 1, coreTypes = [...(used.core?.types ?? [])].map(n => [n, typeHome(n)]).filter(([, h]) => h && h !== S.file), homes = {}; for (const [n, h] of coreTypes) (homes[h] ??= []).push(n); (homes[S.ctx.file] ??= []).push(S.ctx.name, S.ctx.core);
    let glue = ''; for (const [f, ps] of files) glue += `import { ${ps.flatMap(p => [S.parts[p].build, 'type ' + S.parts[p].type]).join(', ')} } from '${between(S.file, f)}';   // (task SP1)\n`;
    for (const [h, ns] of Object.entries(homes)) glue += `import type { ${[...new Set(ns)].sort().join(', ')} } from '${between(S.file, h)}';   // (task SP1)\n`;
    const re = S.toCtx.filter(n => sf.statements.some(s => isType(s) && s.name.text === n && s.modifiers?.length)); if (re.length) glue += `export type { ${re.join(', ')} } from '${between(S.file, S.ctx.file)}';   // (task SP1)\n`;
    E.push({ from: glueAt, to: glueAt, put: glue });
    const fnAt = starts[line(F.getStart(sf))]; E.push({ from: fnAt, to: fnAt, put: `/** (task SP1) a part's names go into \`$\` as they are (a getter stays a getter); a name given twice stops the game at once */\nfunction expose<P extends object>(into: object, part: P) {   // (task SP1)\n  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(part))) { if (Object.hasOwn(into, k)) throw new Error(\`two parts give \${k}\`); Object.defineProperty(into, k, d); }   // (task SP1)\n}\n\n` });
    const top = starts[line(F.body.getStart(sf)) + 1]; E.push({ from: top, to: top, put: `  // (task SP1) everything the parts share, by name, whatever file it lives in. The core gives getters only: much of it is made further down\n  const $ = {} as ${S.ctx.name};   // (task SP1)\n  expose<${S.ctx.core}>($, {\n${giveAll(shared.core, true, '    ')}\n  });\n` + Object.entries(S.parts).filter(([p, P]) => p !== 'core' && P.at === 'top' && moved[p]).map(([p]) => call(p)).join('') });
    // a zero-width edit at the start of a cut comes before it
    const sorted = E.sort((a, b) => a.from - b.from || (a.to - a.from) - (b.to - b.from)); let s = '', p = 0; for (const e of sorted) { if (e.from < p) { bad(`${S.file}: two edits meet at line ${back[line(e.from)]}: "${e.put.slice(0, 40)}"`); continue; } s += text.slice(p, e.from) + e.put; p = e.to; } s += text.slice(p); out.set(S.file, { text: s.replace(/\n{4,}/g, '\n\n\n'), crlf }); }

  // ── hand edits after the move (each must fit exactly once) ──
  for (const { file, old, now, why } of S.patches ?? []) { const f = out.get(file); if (!f) { bad(`patch: no file ${file}`); continue; } const n = f.text.split(old).length - 1; if (n !== 1) { bad(`${file}: the hand edit (${why}) fits ${n} times:\n      ${old}`); continue; } f.text = f.text.replace(old, () => now); note(`${file}: hand edit: ${why}`); }

  // ── the map and the counts ──
  for (const d of [...decls.values()].filter(d => d.kind !== 'opts' && !d.mod)) { const f = S.parts[d.part].file ?? S.file, L = out.get(f).text.split('\n'), re = new RegExp(`(?:\\b(?:function\\*?|type|interface)\\s+${d.name.replace('$', '\\$')}\\b|\\b(?:let|const)\\b.*\\b${d.name}\\b)`), k = L.findIndex(l => /^( {2}|export )\S/.test(l) && re.test(l)); mapRows.push({ name: d.name, kind: d.kind, old: `${S.file}:${d.line}`, now: `${f}:${k + 1}`, part: d.part, usedBy: [...new Set(d.uses.filter(u => u.part !== d.part).map(u => u.part))], writtenBy: [...new Set(d.uses.filter(u => u.w && u.part !== d.part).map(u => u.part))] }); }
  const cross = all.filter(d => d.kind !== 'opts' && outside(d));
  console.log(`\n##### ${S.file}: ${st.length} statements, ${all.length} names; ${cross.length} cross parts (${cross.filter(d => d.kind === 'let').length} of them lets); written from another part: ${cross.filter(written).map(d => `${d.name} (${d.part}, by ${[...new Set(d.uses.filter(u => u.w && u.part !== d.part).map(u => u.part))]})`).join(', ')}`);
  for (const p of Object.keys(S.parts)) { if (p !== 'core' && !moved[p]) { console.log(`  ${p}: nothing moves there yet`); continue; } const f = S.parts[p].file ?? S.file; console.log(`  ${p.padEnd(9)} ${f.padEnd(24)} ${all.filter(d => d.part === p).length} names, gives ${shared[p].length}, takes ${all.filter(d => d.part !== p && d.uses.some(u => u.part === p)).length}`); }
  if (has('types')) console.log('\n' + drafts.join('\n'));
  return mapRows;
}

/** a data file cut by owner; the old file joins it again behind the same export names */
function splitData(S) {
  const { text, crlf } = read(S.file), sf = ts.createSourceFile(S.file, text, ts.ScriptTarget.ES2022, true), starts = sf.getLineStarts(), line = p => sf.getLineAndCharacterOfPosition(p).line, lineEnd = l => l + 1 < starts.length ? starts[l + 1] - 1 : text.length;
  const got = {}, cuts = [], push = (p, o) => (got[p] ??= { top: [], obj: {} }) && o(got[p]), nameOf = s => s.name?.text ?? s.declarationList?.declarations[0].name.text, rows = new Map(Object.entries(S.parts).flatMap(([p, P]) => (P.take ?? []).map(n => [n, p]))), stay = new Set(S.stay), hit = new Set();
  let prev = -1;
  for (const s of sf.statements) {
    const l0 = line(s.getStart(sf)), l1 = line(s.end), lead = prev + 1; prev = l1; if (ts.isImportDeclaration(s)) continue; const n = nameOf(s); if (!n) { bad(`${S.file}:${l0 + 1}: NO ROW for a bare statement`); continue; }
    if (rows.has(n)) { hit.add(n); const p = rows.get(n), body = text.slice(starts[lead], lineEnd(l1)).replace(/^\n+/, ''); push(p, g => g.top.push({ n, text: body, type: ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) })); cuts.push({ from: starts[lead], to: lineEnd(l1) + 1, put: '' }); continue; }
    if (!stay.has(n) && !S.objects?.[n]) { bad(`${S.file}:${l0 + 1}: NO ROW for ${n}`); continue; } hit.add(n);
    const O = S.objects?.[n]; if (!O) continue;
    let init = s.declarationList.declarations[0].initializer; while (init && !ts.isObjectLiteralExpression(init)) init = init.expression; let pl = line(init.getStart(sf)), last = null; const ps = new Map(Object.entries(O.parts).flatMap(([p, ks]) => ks.map(k => [k, p]))), found = new Set();
    for (const pr of init.properties) { const k = pr.name.text, a = line(pr.getStart(sf)), b = line(pr.end); found.add(k); let from = pl + 1; const first = from; pl = b; const p = ps.get(k);
      if (!p && !O.stay.includes(k) && !O.hand?.[k]) { bad(`${S.file}:${a + 1}: NO ROW for ${n}.${k}`); continue; }
      if (O.hand?.[k]) { const H = O.hand[k], t = text.slice(starts[a], lineEnd(b)); for (const [q, c] of Object.entries(H.to)) { let u = t; for (const [x, y] of c) { if (u.split(x).length !== 2) bad(`${S.file}: ${n}.${k}: the hand cut fits ${u.split(x).length - 1} times: ${x}`); u = u.replace(x, () => y); } push(q, g => (g.obj[n] ??= []).push((H.lead?.includes(q) && a > first ? text.slice(starts[first], lineEnd(a - 1)) + '\n' : '') + u)); } cuts.push({ from: starts[first], to: lineEnd(b) + 1, put: H.now + '\n' }); note(`${S.file}: ${n}.${k} is cut by hand`); last = null; continue; }
      // a comment that belongs to a later property goes with that one
      const lead = []; for (let l = from; l < a; l++) lead.push(text.slice(starts[l], lineEnd(l))); const theirs = (O.comments ?? []).filter(c => c.over === k); let mine = lead; for (const c of theirs) { const i = lead.findIndex(x => x.trim().startsWith(c.starts)); if (i < 0) { bad(`${S.file}: the comment "${c.starts}" is not above ${n}.${k}`); continue; } c.text = lead.slice(i, i + c.lines).join('\n'); mine = lead.filter((_, j) => j < i || j >= i + c.lines); }
      const extra = (O.comments ?? []).filter(c => c.of === k && c.text).map(c => c.text);
      if (p) { push(p, g => (g.obj[n] ??= []).push([...extra, ...mine, text.slice(starts[a], lineEnd(b))].join('\n'))); const keepLead = theirs.map(c => c.of).some(x => !ps.get(x)) ? theirs.filter(c => !ps.get(c.of)).map(c => c.text).join('\n') + '\n' : '';
        const j = O.spread?.includes(p) ? (last === p ? '' : `  ...${S.parts[p].objects[n]},\n`) : `  ${/^[\w$]+$/.test(k) ? k : `'${k}'`}: ${S.parts[p].objects[n]}.${k},\n`; cuts.push({ from: starts[from], to: lineEnd(b) + 1, put: j + keepLead }); last = p; } else last = null; }
    for (const k of [...ps.keys(), ...O.stay, ...Object.keys(O.hand ?? {})]) if (!found.has(k)) absent.push(`${S.file}: ${n}.${k}`);
  }
  for (const n of [...rows.keys(), ...stay, ...Object.keys(S.objects ?? {})]) if (!hit.has(n)) absent.push(`${S.file}: ${n}`);
  let head = '';
  for (const [p, P] of Object.entries(S.parts)) { const g = got[p], me = './' + path.posix.basename(P.file, '.ts'), objs = Object.entries(P.objects ?? {}), vals = g.top.filter(t => !t.type).map(t => t.n), types = g.top.filter(t => t.type).map(t => t.n);
    out.set(P.file, { crlf, text: `${P.header.trim().split('\n').map(l => '// ' + l.trim()).join('\n')}\n${P.pre ? P.pre + '\n' : ''}\n${g.top.map(t => t.text).join('\n')}${g.top.length ? '\n' : ''}${objs.map(([n, as]) => `${g.top.length ? '\n' : ''}/** (task SP1) joined into ${n} in ${path.posix.basename(S.file)} */\nexport const ${as}${P.objectType?.[n] ? `: ${P.objectType[n]}` : ''} = {\n${g.obj[n].join('\n')}\n};\n`).join('')}` });
    if (objs.length) head += `import { ${objs.map(([, as]) => as).join(', ')} } from '${me}';   // (task SP1)\n`; if (vals.length) head += `export { ${vals.join(', ')} } from '${me}';   // (task SP1)\n`; if (types.length) head += `export type { ${types.join(', ')} } from '${me}';   // (task SP1)\n`; }
  const im = sf.statements.filter(ts.isImportDeclaration).at(-1), at = im ? lineEnd(line(im.end)) + 1 : starts[S.headAfterLine ?? 0]; cuts.push({ from: at, to: at, put: head });
  let s = '', q = 0; for (const c of cuts.sort((a, b) => a.from - b.from || (a.to - a.from) - (b.to - b.from))) { if (c.from < q) { bad(`${S.file}: two cuts meet`); continue; } s += text.slice(q, c.from) + c.put; q = c.to; } out.set(S.file, { text: s + text.slice(q), crlf });
  console.log(`\n##### ${S.file}: ${Object.entries(got).map(([p, g]) => `${p}: ${g.top.length} exports${Object.entries(g.obj).map(([n, k]) => `, ${k.length} of ${n}`).join('')}`).join('; ')}`);
}

const map = {};
if (ONLY.includes('data')) for (const S of DATA) splitData(S);
for (const S of CLOSURES) if (ONLY.includes(S.id)) map[S.id] = splitClosure(S);
for (const n of notes) console.log('note:', n);
for (const n of absent) console.log('row not used, not in these files:', n);
if (problems.length) { console.log(`\nNOTHING WRITTEN: ${problems.length} things to settle first`); for (const p of problems) console.log(' -', p); process.exit(1); }
if (arg('map')) fs.writeFileSync(arg('map'), JSON.stringify(map, null, 1));
if (!has('dry')) for (const [f, { text, crlf }] of out) { const p = `${TO}/src/${f}`; fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, crlf ? text.replace(/\n/g, '\r\n') : text); }
console.log(`\n${has('dry') ? 'dry run, nothing written' : 'written to ' + TO + '/src'}: ${[...out].map(([f, v]) => `${f} (${v.text.split('\n').length - 1})`).join(', ')}`);
