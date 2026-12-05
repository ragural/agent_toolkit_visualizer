#!/usr/bin/env node
// Structural checks for the Intel Agent Toolkit explainer site.
// Run from the repository root:  node tools/validate-site.mjs
// Exit code 0 = safe to publish, 1 = something would break or breaks a house rule.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exists = f => fs.existsSync(path.join(root, f));
const errors = [], warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---------- 1. scripts parse, data model loads ----------
let D;
try {
  const ctx = { window: {} };
  vm.runInNewContext(read('assets/data.js'), ctx, { filename: 'assets/data.js' });
  D = ctx.window.ATK;
  if (!D) throw new Error('window.ATK was not set');
} catch (e) { err('assets/data.js', `does not load: ${e.message}`); }
let appSrc = '';
try { appSrc = read('assets/app.js'); new vm.Script(appSrc, { filename: 'assets/app.js' }); }
catch (e) { err('assets/app.js', `syntax error: ${e.message}`); }

if (!D) finish();

// ---------- helpers ----------
const rules = JSON.parse(read('tools/site-rules.json'));
const need = (obj, fields, where) => fields.forEach(f => {
  const v = obj[f];
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && f !== 'notes' && v.length === 0 && rules.nonEmptyArrays.includes(f))) err(where, `missing "${f}"`);
});
const unique = (list, where) => {
  const seen = new Set();
  for (const x of list) { if (seen.has(x.id)) err(where, `duplicate id "${x.id}"`); seen.add(x.id); if (!/^[a-z][a-z0-9-]*$/.test(x.id || '')) err(where, `id "${x.id}" must be lower-case letters, digits and hyphens`); }
  return seen;
};
const repoPrefixes = Object.keys(D.meta.repos);
const checkSrc = (s, where) => {
  const m = /^([a-z]+):(.+)$/.exec(s || '');
  if (!m || !repoPrefixes.includes(m[1])) err(where, `source "${s}" must start with one of ${repoPrefixes.map(p => p + ':').join(', ')}`);
};

// ---------- 2. ids ----------
const blockIds = unique(D.blocks, 'blocks');
const compIds = unique(D.components, 'components');
const flows = Array.isArray(D.flows) ? D.flows : Object.values(D.flows);
const flowIds = unique(flows, 'flows');
const personaIds = unique(D.personas, 'personas');
const solutionIds = unique(D.solutions, 'solutions');
const lessons = D.learn.flatMap(p => p.lessons);
const lessonIds = unique(lessons, 'learn lessons');
const comp = id => D.components.find(c => c.id === id);
const checkComps = (ids, where) => (ids || []).forEach(id => { if (!compIds.has(id)) err(where, `unknown component id "${id}"`); });

// ---------- 3. local links ----------
const cfgKeys = c => ((c.config && c.config.rows) || []).map(r => r[0]);
function checkHref(href, where) {
  if (!href || /^(https?:|mailto:|#)/.test(href)) return;
  const [file, hash = ''] = href.split('#');
  const clean = file.split('?')[0];
  if (clean && !exists(clean)) return err(where, `link target "${clean}" does not exist`);
  if (!hash) return;
  if (clean === 'components.html') {
    const [id, sec, ...rest] = hash.split('/');
    const c = comp(id);
    if (!c) return err(where, `link "${href}" points to unknown component "${id}"`);
    if (sec === 'config') {
      const key = decodeURIComponent(rest.join('/'));
      if (key !== 'snippet' && !cfgKeys(c).includes(key)) err(where, `link "${href}": component "${id}" has no setting row "${key}"`);
      if (key === 'snippet' && !(c.config && c.config.snippet)) err(where, `link "${href}": component "${id}" has no snippet`);
    }
  } else if (clean === 'learn.html') { if (!lessonIds.has(hash)) err(where, `link "${href}" points to unknown lesson "${hash}"`);
  } else if (clean === 'flows.html') { if (!flowIds.has(hash.split('/')[0])) err(where, `link "${href}" points to unknown flow "${hash}"`);
  } else if (clean === 'solutions.html') { if (!solutionIds.has(hash.split('/')[0])) err(where, `link "${href}" points to unknown solution "${hash}"`);
  } else if (clean === 'personas.html') { if (!personaIds.has(hash)) err(where, `link "${href}" points to unknown persona "${hash}"`);
  } else if (clean.endsWith('.html')) {
    if (!new RegExp(`id=["']${hash}["']`).test(read(clean))) err(where, `link "${href}": no element with id "${hash}" in ${clean}`);
  }
}

// ---------- 4. blocks ----------
if (D.blocks.length !== rules.blockCount) err('blocks', `expected ${rules.blockCount} blocks, found ${D.blocks.length} (headings and copy say "${rules.blockCount}")`);
D.blocks.forEach(b => {
  const w = `block "${b.id}"`;
  need(b, ['id', 'n', 'name', 'short', 'provider', 'line', 'tech'], w);
  if (!D.components.some(c => c.block === b.id)) err(w, 'has no components');
  (b.tech || []).forEach(t => {
    const tw = `${w} tech "${t.name}"`;
    if (!['avail', 'soon'].includes(t.st)) err(tw, 'st must be "avail" or "soon"');
    if (!compIds.has(t.c)) err(tw, `unknown component "${t.c}"`);
    if (t.st === 'soon' && !t.url) err(tw, 'a coming-soon item needs "url" (an external page about the feature)');
    if (t.st === 'avail' && !t.cfg && !t.url) err(tw, 'an available item needs "cfg" (the setting it turns on) or "url"');
    if (t.cfg && compIds.has(t.c)) checkHref(`components.html#${t.c}/config/${encodeURIComponent(t.cfg)}`, tw);
    if (t.url && !/^https:\/\//.test(t.url)) err(tw, 'url must be https://');
  });
});

// ---------- 5. components ----------
D.components.forEach(c => {
  const w = `component "${c.id}"`;
  need(c, ['id', 'name', 'block', 'repo', 'status', 'tagline', 'what', 'why', 'biz', 'config', 'intel', 'src'], w);
  if (!blockIds.has(c.block)) err(w, `unknown block "${c.block}"`);
  if (!repoPrefixes.includes(c.repo)) err(w, `repo must be one of ${repoPrefixes.join(', ')}`);
  if (!rules.statuses.includes(c.status)) err(w, `status must be one of ${rules.statuses.join(', ')}`);
  (c.src || []).forEach(s => checkSrc(s, w));
  (c.intel || []).forEach((x, i) => {
    if (x.k !== 'fact') err(w, `intel[${i}] must have k: 'fact' (the site only shows sourced differentiators)`);
    if (!x.s) err(w, `intel[${i}] needs a source "s"`); else checkSrc(x.s, `${w} intel[${i}]`);
  });
  ((c.config && c.config.rows) || []).forEach((r, i) => { if (!Array.isArray(r) || r.length !== 3) err(w, `config.rows[${i}] must be [setting, default, purpose]`); });
  (c.modelGroups || []).forEach(g => (g.rows || []).forEach((r, i) => { if (r.length !== 5) err(w, `modelGroups "${g.name || g.title}" row ${i} must have 5 cells`); }));
});

// ---------- 6. flows, solutions, personas ----------
const checkSteps = (steps, where) => (steps || []).forEach((s, i) => { need(s, ['actor', 'title', 'text'], `${where} step ${i + 1}`); checkComps(s.c, `${where} step ${i + 1}`); });
flows.forEach(f => { need(f, ['id', 'name', 'summary', 'steps'], `flow "${f.id}"`); checkSteps(f.steps, `flow "${f.id}"`); });
D.solutions.forEach(s => {
  const w = `solution "${s.id}"`;
  need(s, ['id', 'name', 'line', 'outcome', 'how', 'steps'], w);
  checkSteps(s.steps, w);
  (s.personas || []).forEach(p => { if (!personaIds.has(p)) err(w, `unknown persona "${p}"`); });
  [...(s.recipe || []), ...(s.opt || [])].forEach(x => { const id = Array.isArray(x) ? x[0] : x; if (typeof id === 'string' && /^[a-z][a-z0-9-]*$/.test(id) && !compIds.has(id)) err(w, `unknown component "${id}"`); });
});
D.personas.forEach(p => {
  const w = `persona "${p.id}"`;
  need(p, ['id', 'name', 'asks', 'cares', 'gets'], w);
  checkComps(p.comps, w);
  (p.start || []).forEach(l => checkHref(l[1], w));
});

// ---------- 7. learn ----------
D.learn.forEach((ph, i) => { need(ph, ['n', 'name', 'line', 'lessons'], `learn phase ${i + 1}`); if (ph.n !== i + 1) err(`learn phase "${ph.name}"`, `n should be ${i + 1}`); });
lessons.forEach(l => {
  const w = `lesson "${l.id}"`;
  need(l, ['id', 'title', 'time', 'goal', 'text', 'verify', 'c', 'src'], w);
  checkComps(l.c, w);
  (l.src || []).forEach(s => checkSrc(s, w));
  (l.cmd || []).forEach((c, i) => { if (!c.t || !c.c) err(w, `cmd[${i}] needs a title "t" and the command text "c"`); });
  (l.wrong || []).forEach((r, i) => { if (!Array.isArray(r) || r.length !== 2) err(w, `wrong[${i}] must be [symptom, what to do]`); });
  if (l.table) (l.table.rows || []).forEach((r, i) => { if (r.length !== l.table.head.length) err(w, `table row ${i + 1} has ${r.length} cells, the header has ${l.table.head.length}`); });
  (l.links || []).forEach(k => checkHref(k[1], w));
  if (l.diagram) need(l.diagram, ['title', 'in', 'steps', 'out', 'bandLabel', 'band', 'bandSide', 'caption'], `${w} diagram`);
});

// ---------- 8. pages, navigation, cache tag ----------
const navMatch = /const NAV = (\[.*?\]\]);/s.exec(appSrc);
const nav = navMatch ? vm.runInNewContext(navMatch[1]) : [];
if (!nav.length) err('assets/app.js', 'could not read the NAV list');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && !rules.generatedPages.includes(f));
nav.forEach(([file]) => { if (!exists(file)) err('navigation', `"${file}" is in NAV but does not exist`); });
pages.forEach(p => { if (!nav.some(([f]) => f === p)) warn(p, 'page is not in the NAV list in assets/app.js'); });
const tags = new Set();
pages.forEach(p => {
  const html = read(p);
  for (const a of ['assets/styles.css', 'assets/data.js', 'assets/app.js']) {
    const m = new RegExp(a.replace(/[.\/]/g, '\\$&') + '\\?v=([0-9a-z]+)"').exec(html);
    if (!m) err(p, `must load ${a} with a ?v=<tag> cache tag`); else tags.add(m[1]);
  }
  if (!/<main><div class="wrap">/.test(html)) err(p, 'page must keep the <main><div class="wrap"> shell so the shared header, band and footer render');
  for (const m of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) if (!/\$\{/.test(m[1])) checkHref(m[1].replace(/\?v=[0-9a-z]+/, ''), p);
});
if (tags.size > 1) err('cache tag', `pages use different ?v= tags (${[...tags].join(', ')}); run: node tools/bump-version.mjs`);
const vConst = /const V = '([0-9a-z]+)'/.exec(appSrc);
if (vConst && tags.size === 1 && !tags.has(vConst[1])) err('cache tag', `assets/app.js has V = '${vConst[1]}' but the pages use ${[...tags][0]}; run: node tools/bump-version.mjs`);

// ---------- 9. architecture diagram ----------
if (exists('diagrams/architecture.candidate.json')) {
  let cand;
  try { cand = JSON.parse(read('diagrams/architecture.candidate.json')); } catch (e) { err('diagrams/architecture.candidate.json', `invalid JSON: ${e.message}`); }
  if (cand) {
    const ids = new Set(cand.components.map(n => n.id));
    cand.components.forEach(n => { if (n.href) checkHref(n.href, `diagram node "${n.id}"`); });
    (cand.connections || []).forEach(e => { if (!ids.has(e.from) || !ids.has(e.to)) err('diagram', `connection "${e.id}" uses an unknown node`); });
    (cand.boundaries || []).forEach(b => b.wraps.forEach(id => { if (!ids.has(id)) err('diagram', `boundary "${b.label}" wraps unknown node "${id}"`); }));
    if (cand.meta.output !== 'architecture.html') err('diagram', 'meta.output must stay "architecture.html" (the homepage embeds that file)');
    if (!exists('architecture.html')) err('diagram', 'architecture.html is missing; run: node tools/build-diagram.mjs');
    else {
      const built = read('architecture.html');
      cand.components.forEach(n => { if (!built.includes(`data-node-id="${n.id}"`)) err('diagram', `architecture.html is stale: node "${n.id}" is in the candidate but not in the built page; run: node tools/build-diagram.mjs`); });
    }
  }
} else warn('diagram', 'diagrams/architecture.candidate.json not found');

// ---------- 10. house rules (owner decisions) ----------
const scanned = [...pages, 'assets/app.js', 'assets/data.js'];
for (const r of rules.retiredText) {
  const re = new RegExp(r.pattern, r.flags || '');
  scanned.forEach(f => { if (re.test(read(f))) err(f, `house rule: ${r.reason}`); });
}

finish();

function finish() {
  warnings.forEach(w => console.log(`warning  ${w}`));
  errors.forEach(e => console.log(`ERROR    ${e}`));
  if (errors.length) { console.log(`\n${errors.length} error(s). Fix them before publishing.`); process.exit(1); }
  if (D) console.log(`OK  ${D.blocks.length} blocks, ${D.components.length} components, ${(Array.isArray(D.flows) ? D.flows : Object.values(D.flows)).length} flows, ${D.personas.length} personas, ${D.solutions.length} solutions, ${D.learn.flatMap(p => p.lessons).length} lessons${warnings.length ? `, ${warnings.length} warning(s)` : ''}.`);
  process.exit(0);
}
