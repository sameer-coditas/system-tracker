#!/usr/bin/env node
// Module doc checker for the module-docs skill. No dependencies.
//
//   node check.mjs <module-dir>      presence, freshness and traceability report
//   node check.mjs hash <file>...    print "name@hash" values for "Built from"
//
// Exit code 1 when any ERROR is reported, else 0.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';

const DOCS = ['Spec.md', 'test-cases.md', 'Design.html', 'plan.md', 'status.md'];
const SOURCES = {
  'Spec.md': ['requirement.md'],
  'test-cases.md': ['Spec.md'],
  'Design.html': ['Spec.md', 'test-cases.md'],
  'plan.md': ['Spec.md', 'test-cases.md', 'Design.html'],
  'status.md': ['plan.md'],
};
const STATUS_RE = /^(To do|In progress|Done|Blocked \(.+\)|Withdrawn)$/;

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const hashOf = (p) => createHash('sha256').update(read(p)).digest('hex').slice(0, 8);

// ── hash mode ────────────────────────────────────────────────────────────────
if (process.argv[2] === 'hash') {
  const files = process.argv.slice(3);
  if (!files.length) { console.error('usage: check.mjs hash <file>...'); process.exit(2); }
  console.log(files.map((f) => `${basename(f)}@${hashOf(f)}`).join(', '));
  process.exit(0);
}

// ── check mode ───────────────────────────────────────────────────────────────
const dirArg = process.argv[2];
if (!dirArg) { console.error('usage: check.mjs <module-dir> | hash <file>...'); process.exit(2); }
const dir = resolve(dirArg);
if (!existsSync(dir)) { console.error(`no such directory: ${dir}`); process.exit(2); }

const errors = [], warns = [], infos = [];
const E = (m) => errors.push(m), W = (m) => warns.push(m), I = (m) => infos.push(m);

function findUp(name, from) {
  for (let d = from; ; d = dirname(d)) {
    if (existsSync(join(d, name))) return join(d, name);
    if (dirname(d) === d) return null;
  }
}
// Files are matched case-insensitively (design.html == Design.html, Plan.md == plan.md); existing casing is kept.
const listing = readdirSync(dir);
const actual = (name) => listing.find((f) => f.toLowerCase() === name.toLowerCase());
const pathOf = (name) => (name === 'requirement.md' ? findUp('requirement.md', dir) : actual(name) ? join(dir, actual(name)) : null);
const has = (name) => { const p = pathOf(name); return !!p && existsSync(p); };
const text = {};
for (const d of DOCS) if (has(d)) text[d] = read(pathOf(d));

// ── 1. presence ──
for (const d of DOCS) if (!text[d]) W(`${d} missing`);
for (const d of DOCS) if (text[d] && actual(d) !== d) I(`${d} present as ${actual(d)}`);
if (existsSync(join(dir, 'ux-review.md'))) I('ux-review.md present — input to design/plan');
if (actual('tasks.md')) {
  W(text['plan.md']
    ? 'legacy tasks.md still present alongside plan.md — confirm migration and ask before deleting'
    : 'legacy tasks.md present — migrate it into plan.md + status.md');
}

// ── 2. freshness ──
function builtFrom(t) {
  const line = t.split('\n').find((l) => /built[ -]from/i.test(l));
  if (!line) return null;
  return Object.fromEntries([...line.matchAll(/([\w.-]+\.(?:md|html))@([0-9a-f]{8})/g)].map((m) => [m[1], m[2]]));
}
for (const d of DOCS) {
  if (!text[d]) continue;
  const rec = builtFrom(text[d]);
  if (!rec) { W(`${d}: no "Built from" record — freshness unknown`); continue; }
  for (const s of SOURCES[d]) {
    if (!has(s)) continue;
    if (!rec[s]) W(`${d}: "Built from" does not list ${s}`);
    else if (rec[s] !== hashOf(pathOf(s))) W(`${d}: STALE — ${s} changed since it was built (${rec[s]} → ${hashOf(pathOf(s))})`);
  }
}

// ── 3. traceability ──
const spec = text['Spec.md'] || '';
// Module prefix: from the module's own TC / T IDs (a module may own requirements
// written under another FR prefix, e.g. 11-data-retention: FR-ADM-06 but TC-RET-001),
// falling back to the Spec's FR IDs.
const topPrefix = (t, re) => {
  const c = {};
  for (const m of (t || '').matchAll(re)) c[m[1]] = (c[m[1]] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0];
};
const PFX = topPrefix(text['test-cases.md'], /\bTC-([A-Z]+)-\d{3}\b/g)
  || topPrefix((text['plan.md'] || '') + (actual('tasks.md') ? read(join(dir, actual('tasks.md'))) : ''), /\bT-([A-Z]+)-\d{3}\b/g)
  || topPrefix(spec, /\bFR-([A-Z]+)-\d+/g);
if (spec && !PFX) E('Spec.md: no FR-<PFX>-nn IDs found');

// Expand references like "TC-SVC-001, 003–008", "TC-SVC-015–TC-SVC-018", "TC-ADM-001 to TC-ADM-042".
function refs(cell, kind) {
  const out = new Set();
  const re = new RegExp(`\\b${kind}-${PFX}-(\\d{3})\\b|\\b(\\d{3})\\b`, 'g');
  let active = false, last = null, prevEnd = 0;
  for (const m of cell.matchAll(re)) {
    const gap = cell.slice(prevEnd, m.index);
    const n = Number(m[1] ?? m[2]);
    if (m[2] !== undefined && !(active && /^\s*(,|and|&|–|—|-|to|\.\.)?\s*$/.test(gap))) { active = false; prevEnd = m.index + m[0].length; continue; }
    if (last !== null && /^\s*(–|—|-|to|\.\.)\s*$/.test(gap) && n > last && n - last < 500) {
      for (let i = last + 1; i <= n; i++) out.add(i);
    } else out.add(n);
    active = true; last = n; prevEnd = m.index + m[0].length;
  }
  return [...out].map((n) => `${kind}-${PFX}-${String(n).padStart(3, '0')}`);
}
const tableRows = (t, kind) =>
  t.split('\n').filter((l) => new RegExp(`^\\|\\s*\\**${kind}-${PFX}-\\d{3}\\**\\s*\\|`).test(l))
    .map((l) => { const cells = l.split('|').slice(1, -1).map((c) => c.trim()); return { id: cells[0].replace(/\*/g, ''), cells, line: l }; });
// Block formats: "#### TC-ADM-001 — title" or "**TC-COM-001 — title**", followed by
// bullets or a Field | Value table, up to the next heading or block start.
const headingBlocks = (t, kind) => {
  const start = `(?:#{2,5}\\s+\\**|\\*\\*)`;
  const re = new RegExp(`^${start}(${kind}-${PFX}-\\d{3})\\b[^\\n]*\\n([\\s\\S]*?)(?=^#{1,5}\\s|^${start}${kind}-${PFX}-\\d{3}\\b|(?![\\s\\S]))`, 'gm');
  return [...t.matchAll(re)].map((m) => ({ id: m[1], cells: [m[1], m[0]], line: m[0] }));
};
const dupes = (rows, where) => {
  const seen = new Set();
  for (const r of rows) { if (seen.has(r.id)) E(`${where}: duplicate ID ${r.id}`); seen.add(r.id); }
};

if (PFX) {
  // Spec IDs
  let acDefs = new Set([...spec.matchAll(/^\s*[-*]\s*\**(AC-\d+\.\d+)/gm)].map((m) => m[1]));
  if (!acDefs.size) acDefs = new Set([...spec.matchAll(/\bAC-\d+\.\d+/g)].map((m) => m[0]));
  const brDefs = new Set([...spec.matchAll(/^\s*[-*]\s*\**(BR-\d+)\b/gm)].map((m) => m[1]));
  const opDefs = new Set([...spec.matchAll(/\b(OP-\d+)\b/g)].map((m) => m[1]));
  const specIds = new Set([...acDefs, ...brDefs]);
  I(`Spec.md: prefix ${PFX}, ${acDefs.size} AC, ${brDefs.size} BR, ${opDefs.size} OP`);

  const checkOps = (t, where) => {
    for (const m of t.matchAll(/\bOP-\d+\b/g)) if (!opDefs.has(m[0])) { E(`${where}: ${m[0]} not defined in Spec.md`); opDefs.add(m[0]); }
  };

  // test-cases
  let tcIds = new Set(), liveTcs = new Set();
  if (text['test-cases.md']) {
    const t = text['test-cases.md'];
    const rows = [...tableRows(t, 'TC'), ...headingBlocks(t, 'TC')];
    dupes(rows, 'test-cases.md');
    tcIds = new Set(rows.map((r) => r.id));
    const covered = new Set();
    for (const r of rows) {
      // Only the "Traces to" field counts (Notes may cite other modules' ACs).
      // Table format: column 3. Block format: the "Traces to" line.
      const traceText = r.cells.length > 2 ? r.cells[2] : (r.line.split('\n').find((l) => /traces to/i.test(l)) || r.line);
      const ids = [...traceText.matchAll(/\b(AC-\d+\.\d+|BR-\d+)\b/g)].map((m) => m[1]);
      if (!ids.length && !/NFR-\d+|§\d/.test(r.line)) W(`test-cases.md: ${r.id} traces to no AC/BR/NFR`);
      for (const id of ids) { covered.add(id); if (!specIds.has(id)) E(`test-cases.md: ${r.id} traces to ${id}, not in Spec.md`); }
      if (!/withdrawn|blocked by op-/i.test(r.line)) liveTcs.add(r.id);
    }
    for (const id of acDefs) if (!covered.has(id)) W(`test-cases.md: ${id} has no test case`);
    for (const id of brDefs) if (!covered.has(id)) W(`test-cases.md: ${id} has no test case`);
    checkOps(t, 'test-cases.md');
    if (/\btasks\.md\b/.test(t) && text['plan.md']) W('test-cases.md: still refers to tasks.md — point it at plan.md / status.md');
    I(`test-cases.md: ${rows.length} cases`);
  }

  // Design
  let screens = new Set();
  if (text['Design.html']) {
    const h = text['Design.html'];
    screens = new Set([...h.matchAll(/data-screen="([\w-]+)"/g)].map((m) => m[1]));
    if (!screens.size) {
      screens = new Set([...h.matchAll(/<h[1-3][^>]*>\s*Screen\s+(\w+)\s*[—–-]/g)].map((m) => m[1]));
      if (screens.size) W('Design.html: screens found by heading only — add data-screen / data-traces attributes on next design build');
      else E('Design.html: no screens found (<section data-screen="N"> or <h2>Screen N — …</h2>)');
    }
    for (const m of h.matchAll(/data-traces="([^"]*)"/g))
      for (const id of m[1].split(/[\s,]+/).filter(Boolean)) if (/^(AC|BR)-/.test(id) && !specIds.has(id)) E(`Design.html: data-traces ${id} not in Spec.md`);
    for (const id of refs(h, 'TC')) if (tcIds.size && !tcIds.has(id)) E(`Design.html: refers to ${id}, not in test-cases.md`);
    checkOps(h, 'Design.html');
    I(`Design.html: ${screens.size} screens`);
  }
  if (text['test-cases.md'] && screens.size)
    for (const m of text['test-cases.md'].matchAll(/Screen (\w+)/g)) if (!screens.has(m[1])) W(`test-cases.md: mentions Screen ${m[1]}, not in Design.html`);

  // plan
  let tasks = new Map();
  if (text['plan.md']) {
    const t = text['plan.md'];
    const rows = tableRows(t, 'T');
    dupes(rows, 'plan.md');
    tasks = new Map(rows.map((r) => [r.id, r]));
    const verified = new Set(), built = new Set();
    for (const r of rows) {
      const body = r.cells.slice(1).join(' | ');
      for (const tc of refs(body, 'TC')) { verified.add(tc); if (tcIds.size && !tcIds.has(tc)) E(`plan.md: ${r.id} refers to ${tc}, not in test-cases.md`); }
      for (const dep of refs(body, 'T')) if (dep !== r.id && !tasks.has(dep) && !rows.some((x) => x.id === dep)) E(`plan.md: ${r.id} depends on ${dep}, which does not exist`);
      for (const m of body.matchAll(/Screen\s+(\w+)/g)) { built.add(m[1]); if (screens.size && !screens.has(m[1])) E(`plan.md: ${r.id} names Screen ${m[1]}, not in Design.html`); }
      if (!new RegExp(`^###\\s+${r.id}\\b`, 'm').test(t) && !/withdrawn/i.test(r.cells[1])) W(`plan.md: ${r.id} has no detail block (### ${r.id} — …)`);
    }
    if (!rows.length) W('plan.md: no task index (T-' + PFX + '-nnn rows) — legacy format; rebuild with /module-docs <NN> plan');
    else {
      for (const tc of liveTcs) if (!verified.has(tc)) W(`plan.md: ${tc} is not in any task's Verify`);
      for (const s of screens) if (!built.has(s)) W(`plan.md: Design Screen ${s} is built by no task`);
    }
    // cycles
    const deps = new Map(rows.map((r) => [r.id, refs(r.cells.slice(1).join(' '), 'T').filter((d) => d !== r.id && tasks.has(d))]));
    const state = new Map();
    const visit = (id, path) => {
      if (state.get(id) === 2) return;
      if (state.get(id) === 1) { E(`plan.md: dependency cycle ${[...path, id].join(' → ')}`); return; }
      state.set(id, 1); for (const d of deps.get(id) || []) visit(d, [...path, id]); state.set(id, 2);
    };
    for (const id of tasks.keys()) visit(id, []);
    if (/\|\s*(To do|In progress|Done)\s*\|/.test(t)) E('plan.md: carries task status — status belongs only in status.md');
    checkOps(t, 'plan.md');
    I(`plan.md: ${rows.length} tasks`);

    // status
    if (text['status.md']) {
      const s = text['status.md'];
      const [board, log = ''] = s.split(/^##\s+Log\b/m);
      const brows = tableRows(board, 'T');
      dupes(brows, 'status.md Board');
      const bmap = new Map(brows.map((r) => [r.id, r]));
      for (const id of tasks.keys()) if (!bmap.has(id)) E(`status.md: ${id} from plan.md has no Board row`);
      for (const id of bmap.keys()) if (!tasks.has(id)) E(`status.md: Board row ${id} is not in plan.md`);
      const st = (r) => (r.cells[3] || '').replace(/\*/g, '').trim();
      for (const r of brows) if (!STATUS_RE.test(st(r))) E(`status.md: ${r.id} has invalid status "${st(r)}"`);
      // latest log entry per task must match board
      const last = new Map();
      for (const l of log.split('\n')) {
        const c = l.split('|').slice(1, -1).map((x) => x.trim());
        if (c.length >= 4 && new RegExp(`^T-${PFX}-\\d{3}$`).test(c[2])) last.set(c[2], c[3].split(/→|->/).pop().replace(/\*/g, '').trim());
      }
      for (const [id, to] of last) if (bmap.has(id) && to.toLowerCase() !== st(bmap.get(id)).toLowerCase()) E(`status.md: ${id} Board says "${st(bmap.get(id))}" but last Log entry says "${to}"`);
      for (const r of brows) {
        if (st(r) !== 'Done') continue;
        for (const d of deps.get(r.id) || []) if (bmap.has(d) && st(bmap.get(d)) !== 'Done') W(`status.md: ${r.id} is Done but its dependency ${d} is ${st(bmap.get(d))}`);
      }
      const counts = {};
      for (const r of brows) { const k = st(r).replace(/\s*\(.*/, ''); counts[k] = (counts[k] || 0) + 1; }
      I(`status.md: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ') || 'no rows'}`);
    }
  }
}

// ── report ──
const out = [`module-docs check — ${basename(dir)}`, ''];
for (const [label, list] of [['ERROR', errors], ['WARN', warns], ['INFO', infos]]) for (const m of list) out.push(`${label.padEnd(5)} ${m}`);
out.push('', `${errors.length} error(s), ${warns.length} warning(s)`);
console.log(out.join('\n'));
process.exit(errors.length ? 1 : 0);
