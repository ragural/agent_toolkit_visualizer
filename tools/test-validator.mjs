#!/usr/bin/env node
// Self-test for tools/validate-site.mjs: copies the site to a scratch folder, breaks it in
// one specific way at a time, and checks that the validator notices each breakage.
// Run from the repository root:  node tools/test-validator.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keep = f => !/^(\.git|\.archify|node_modules)$/.test(f);
const copy = dest => { for (const f of fs.readdirSync(root).filter(keep)) fs.cpSync(path.join(root, f), path.join(dest, f), { recursive: true }); };
const edit = (dir, file, from, to) => {
  const p = path.join(dir, file), s = fs.readFileSync(p, 'utf8');
  if (!s.includes(from)) throw new Error(`test setup: "${from}" not found in ${file}`);
  fs.writeFileSync(p, s.replace(from, to));
};
const run = dir => spawnSync(process.execPath, [path.join(dir, 'tools', 'validate-site.mjs')], { encoding: 'utf8' });

const cases = [
  ['clean copy passes', () => {}, null],
  ['unknown component id in a lesson', d => edit(d, 'assets/data.js', '"model-manager",\n     "models",', '"model-manager",\n     "no-such-component",'), /unknown component id "no-such-component"/],
  ['deep link to a setting row that does not exist', d => edit(d, 'assets/data.js', 'components.html#hybrid-router/config/tier_candidates', 'components.html#hybrid-router/config/not_a_setting'), /no setting row "not_a_setting"/],
  ['coming-soon item without an external link', d => edit(d, 'assets/data.js', "st: 'soon'", "st: 'soon', url: undefined, x: 1 }, { name: 'X', st: 'soon', note: 'n', c: 'edge'"), /coming-soon item needs "url"/],
  ['retired label comes back', d => edit(d, 'index.html', '<span class="eyebrow">Architecture</span>', '<span class="eyebrow">Architecture</span><span>Repo fact</span>'), /house rule: the "Repo fact" label/],
  ['GPU-free wording', d => edit(d, 'index.html', '<span class="eyebrow">Architecture</span>', '<span class="eyebrow">Architecture</span><p>Runs with 0 GPUs.</p>'), /house rule: the stack is hybrid/],
  ['old repository name', d => edit(d, 'flows.html', 'intel/inference-toolkit', 'intel/enterprise-inference'), /house rule: the repository is intel\/inference-toolkit/],
  ['pages on different cache tags', d => edit(d, 'learn.html', 'assets/app.js?v=', 'assets/app.js?v=1'), /different \?v= tags/],
  ['page shell removed', d => edit(d, 'personas.html', '<main><div class="wrap">', '<main><div>'), /must keep the <main><div class="wrap"> shell/],
  ['link to a section that was removed', d => edit(d, 'index.html', '<section id="compare">', '<section>'), /no element with id "compare"/],
  ['script syntax error', d => edit(d, 'assets/app.js', 'function chrome() {', 'function chrome( {'), /assets\/app\.js: syntax error/],
  ['diagram node links to a missing component', d => edit(d, 'diagrams/architecture.candidate.json', 'components.html#litellm', 'components.html#nope'), /unknown component "nope"/],
  ['diagram source changed but not rebuilt', d => edit(d, 'diagrams/architecture.candidate.json', '"id": "obs"', '"id": "obs2"'), /architecture\.html is stale|unknown node/],
  ['eighth block added', d => edit(d, 'assets/data.js', "{ id: 'gateway', n: 1,", "{ id: 'extra', n: 0, name: 'x', short: 'x', provider: 'x', line: 'x', tech: [] }, { id: 'gateway', n: 1,"), /expected 7 blocks/],
];

let failed = 0;
for (const [name, mutate, expect] of cases) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atk-validate-'));
  try {
    copy(dir); mutate(dir);
    const r = run(dir), out = r.stdout + r.stderr;
    const ok = expect ? (r.status === 1 && expect.test(out)) : r.status === 0;
    if (!ok) { failed++; console.log(`FAIL  ${name}\n      exit ${r.status}\n      ${out.trim().split('\n').slice(0, 4).join('\n      ')}`); }
    else console.log(`pass  ${name}`);
  } catch (e) { failed++; console.log(`FAIL  ${name}: ${e.message}`); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
console.log(failed ? `\n${failed} of ${cases.length} checks failed` : `\nAll ${cases.length} checks passed`);
process.exit(failed ? 1 : 0);
