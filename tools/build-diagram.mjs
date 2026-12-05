#!/usr/bin/env node
// Rebuild the homepage architecture diagram from diagrams/architecture.candidate.json.
// Needs the Archify skill (https://github.com/tt-a1i/archify) and Chrome, Chromium or Edge.
// Run from the repository root:  node tools/build-diagram.mjs
//
// Produces: architecture.html (the interactive page the homepage embeds) and
//           assets/architecture-light.svg, assets/architecture-dark.svg (static exports).
// Nothing is written if Archify's checks fail.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.ARCHIFY_HOME,
  path.join(os.homedir(), '.claude', 'skills', 'archify'),
  path.join(root, '.claude', 'skills', 'archify'),
  path.join(os.homedir(), '.agents', 'skills', 'archify'),
].filter(Boolean);
const home = candidates.find(d => fs.existsSync(path.join(d, 'bin', 'archify.mjs')));
if (!home) {
  console.error('Archify is not installed. Install it with:\n  npx -y skills@latest add https://archify.si --skill archify --agent claude-code --global --copy --yes\nor set ARCHIFY_HOME to the folder that contains bin/archify.mjs.');
  process.exit(2);
}
const run = (script, args) => spawnSync(process.execPath, [path.join(home, 'bin', script), ...args], { cwd: root, encoding: 'utf8' });

const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
const outDir = path.join('.archify', `build-${stamp}`);
fs.mkdirSync(path.join(root, outDir), { recursive: true });
const backup = fs.existsSync(path.join(root, 'architecture.html')) ? fs.readFileSync(path.join(root, 'architecture.html')) : null;

const r = run('archify.mjs', ['finalize', 'architecture', 'diagrams/architecture.candidate.json', 'architecture.html', '--quality', 'showcase', '--out-dir', outDir, '--json']);
let receipt;
try { receipt = JSON.parse(r.stdout); } catch { receipt = null; }
if (!receipt || receipt.status !== 'pass') {
  if (backup) fs.writeFileSync(path.join(root, 'architecture.html'), backup); // keep the last good diagram
  console.error('Diagram build FAILED. The previous architecture.html was kept.');
  if (receipt) {
    console.error('gates:', JSON.stringify(receipt.gates));
    (receipt.diagnostics || []).forEach(d => console.error(' -', d.message));
  } else console.error(r.stdout || r.stderr);
  process.exit(1);
}
const sig = receipt.visualReviewRecommendation && receipt.visualReviewRecommendation.signals;
if (sig && sig.resolvedCrossovers) {
  console.log(`warning: ${sig.resolvedCrossovers} line crossing(s). Look at the diagram; move nodes in the candidate if it is hard to read:`);
  (receipt.visualReviewRecommendation.hints || []).forEach(h => console.log('  -', h));
}
for (const theme of ['light', 'dark']) {
  const svg = path.join('assets', `architecture-${theme}.svg`);
  fs.rmSync(path.join(root, svg), { force: true });   // the exporter refuses to overwrite
  const e = run('export-svg.mjs', ['architecture.html', svg, theme]);
  if (e.status !== 0) { console.error(`SVG export (${theme}) failed:`, e.stdout || e.stderr); process.exit(1); }
}
console.log('Diagram built: architecture.html, assets/architecture-light.svg, assets/architecture-dark.svg');
console.log('Next: node tools/bump-version.mjs && node tools/validate-site.mjs');
