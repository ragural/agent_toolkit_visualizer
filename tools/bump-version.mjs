#!/usr/bin/env node
// Give every page a fresh cache tag so browsers load the new script, data and styles.
// Run from the repository root after ANY change to assets/ or architecture.html:
//   node tools/bump-version.mjs
// The tag is today's date plus a letter (20261205a, 20261205b, ...).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== 'architecture.html');
const d = new Date();
const day = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

let current = '';
for (const p of pages) { const m = /assets\/app\.js\?v=([0-9a-z]+)"/.exec(fs.readFileSync(path.join(root, p), 'utf8')); if (m && m[1] > current) current = m[1]; }
let letter = 'a';
if (current.startsWith(day)) {
  const last = current.slice(day.length) || 'a';
  letter = last === 'z' ? 'za' : last.slice(0, -1) + String.fromCharCode(last.charCodeAt(last.length - 1) + 1);
}
const tag = day + letter;

for (const p of pages) {
  const file = path.join(root, p);
  const html = fs.readFileSync(file, 'utf8').replace(/(assets\/(?:styles\.css|data\.js|app\.js))(\?v=[0-9a-z]+)?"/g, `$1?v=${tag}"`);
  fs.writeFileSync(file, html);
}
const app = path.join(root, 'assets/app.js');
fs.writeFileSync(app, fs.readFileSync(app, 'utf8').replace(/const V = '[0-9a-z]+'/, `const V = '${tag}'`));
console.log(`cache tag: ${current || '(none)'} -> ${tag}  (${pages.length} pages, assets/app.js)`);
