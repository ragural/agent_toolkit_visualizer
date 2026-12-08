#!/usr/bin/env node
// Build the documentation section in simpledoc/ from assets/data.js.
// Run from the repository root after any content change:  node tools/build-simpledoc.mjs
// Everything under simpledoc/ except simpledoc/assets/doc.css and doc.js is generated; do not edit it by hand.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'simpledoc');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets', 'data.js'), 'utf8'), ctx);
const D = JSON.parse(JSON.stringify(ctx.window.ATK));

// wording: the data was written for the explainer site
const REWORD = [
  [/# save research_agent\.py from this site into the current folder/g, '# download research_agent.py (see Related) into the current folder'],
  [/This example was written for this site\. /g, 'This is example code. '],
  [/is an example value for this site/g, 'is an example value'],
  [/for this site/g, 'for this documentation'], [/this site/g, 'this documentation'],
  [/tells a customer up front/g, 'tells you up front'], [/Customers who already serve/g, 'Teams that already serve'],
];
(function walk(v) {
  const fix = t => REWORD.reduce((s, [a, b]) => s.replace(a, b), t);
  if (Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'string') v[i] = fix(x); else walk(x); });
  else if (v && typeof v === 'object') for (const k in v) { if (typeof v[k] === 'string') v[k] = fix(v[k]); else walk(v[k]); }
})(D);

// ---------- html helpers ----------
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const slug = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const p = t => `<p>${fmt(t)}</p>`;
const h2 = (t, id) => `<h2 id="${id || slug(t)}">${esc(t)}</h2>`;
const h3 = (t, id) => `<h3${id ? ` id="${id}"` : ''}>${esc(t)}</h3>`;
const ul = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
const ol = items => `<ol>${items.map(x => `<li>${x}</li>`).join('')}</ol>`;
const table = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const code = (text, label = 'bash') => `<div class="code"><div class="code-h"><span>${esc(label)}</span><button type="button" class="copy" aria-label="Copy code">Copy</button></div><pre><code>${esc(String(text).replace(/\r/g, ''))}</code></pre></div>`;
const snippet = text => `<pre class="plain"><code>${esc(text)}</code></pre>`;
const note = html => `<blockquote>${html}</blockquote>`;
const important = (title, html) => `<div class="callout"><strong>${esc(title)}</strong>${html}</div>`;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const comp = id => D.components.find(c => c.id === id);
const block = id => D.blocks.find(b => b.id === id);
const STATUS = { on: 'On by default', off: 'Opt-in', opt: 'Alternative path', byo: 'Bring your own' };
const srcUrl = s => { const i = s.indexOf(':'); return D.meta.repos[s.slice(0, i)].blob + s.slice(i + 1); };
const srcText = s => { const i = s.indexOf(':'); return D.meta.repos[s.slice(0, i)].name + '/' + s.slice(i + 1); };
const ext = (text, url) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const sources = l => l && l.length ? `<p class="sources">Sources: ${l.map(s => ext(srcText(s), srcUrl(s))).join(', ')}</p>` : '';

// ---------- page registry ----------
const groups = [];   // { name, intro, pages: [] }
const pages = [];    // { url, title, group, desc, body }
const group = (name, intro) => { const g = { name, intro, pages: [] }; groups.push(g); return g; };
const page = (g, url, title, desc, body) => { const pg = { url, title, desc, group: g.name, body }; g.pages.push(pg); pages.push(pg); return pg; };
// placeholders resolved at render time: {{c:id}} component link, {{l:id}} lesson link, {{u:url}} doc url
const cLink = id => comp(id) ? `<a href="{{u:components/${comp(id).block}.html}}#${id}">${esc(comp(id).name)}</a>` : esc(id);
const lessonUrl = {};
const siteLink = k => {              // a link written for the explainer site
  const m = /^components\.html#([\w-]+)/.exec(k[1]);
  if (m && comp(m[1])) return `<a href="{{u:components/${comp(m[1]).block}.html}}#${m[1]}">${esc(k[0])}</a>`;
  return `<a href="{{site}}${esc(k[1])}">${esc(k[0])}</a>`;
};

// ---------- Get started ----------
const gStart = group('Get started', 'What the toolkit is and how its parts fit together.');
page(gStart, 'get-started/architecture.html', 'Architecture', 'The seven blocks, the traffic paths between them, the compute model and the security model',
  p('The Intel® Agent Toolkit is the infrastructure layer under AI agents. It gives agent frameworks such as LangGraph and CrewAI a governed gateway, model serving with intelligent routing, memory, sandboxed code execution and observability, integrated on Kubernetes and installed with one command.') +
  `<figure class="fig"><img class="only-light" src="{{site}}assets/architecture-light.svg" alt="Architecture of the Intel Agent Toolkit"><img class="only-dark" src="{{site}}assets/architecture-dark.svg" alt="Architecture of the Intel Agent Toolkit"><figcaption>Components of a deployment and the paths between them. <a href="{{site}}architecture.html">Open the interactive diagram</a>.</figcaption></figure>` +
  h2('Traffic paths') +
  p('**Access from outside.** Envoy Gateway runs inside the cluster and is the only component with an external address. It terminates TLS, applies a rate limit per client and routes requests to the LiteLLM gateway.') +
  p('**Model calls.** An agent sends every model request to the LiteLLM gateway with its virtual key. LiteLLM checks the key, its model list and its budget. The content-safety guardrail screens the prompt, the Hybrid Router chooses a model by the difficulty of the prompt, and the internal AI gateway forwards the request to a replica of that model on a Xeon CPU, on a GPU or at an external endpoint.') +
  p('**Agent data and execution.** Agent workloads run in the cluster. They reach the Agent Sandbox, Redis Stack and PostgreSQL with pgvector directly, by in-cluster service address. These services are not published outside the cluster.') +
  p('**Telemetry.** Observability needs no code in the agent. LiteLLM sends a trace of every call to Langfuse. Platform metrics, logs and traces go to Prometheus, Loki and Tempo, and are viewed in Grafana.') +
  h2('The seven blocks') +
  p('Each block has one job, a default set of providers and a documented way to substitute them.') +
  table(['Block', 'What it gives you', 'Default providers'], D.blocks.map(b => [`<a href="{{u:components/${b.id}.html}}">${b.n}. ${esc(b.name)}</a>`, esc(b.line), esc(b.provider)])) +
  h2('Compute model') +
  p('**Intel® Xeon® processors** carry the control plane and the small models: the gateway, policy, tools, sandboxes, memory and CPU inference. Model pods are scheduled on nodes with Intel® AMX, and each model is pinned to its own physical cores on one NUMA node.') +
  p('**GPUs** serve larger language models on-premises (Intel® GPU D-Series). A GPU-served model is deployed from the same catalog and sits behind the same gateway as the Xeon models.') +
  p('**Cloud LLMs** are external model endpoints registered at the gateway. An agent calls them with the same key and the same API.') +
  h2('Platform and layers') +
  p('The stack runs on Kubernetes with an Istio ambient mesh, and is installed with Helm and Ansible. For a single machine without Kubernetes there is a Docker Compose path. Toolkit Manager installs four layers, each building on the one below:') +
  ol(['<strong>Infrastructure.</strong> Kubernetes and storage.', '<strong>Platform.</strong> Certificates, the service mesh, the edge gateway, the database, sign-in, observability and CPU pinning.', '<strong>Inference.</strong> Model serving, the LiteLLM gateway and Langfuse.', '<strong>Agent toolkit.</strong> Sandboxes, the memory stores, the guardrail and the router.']) +
  h2('Security model') +
  ul([
    '<strong>One entry point.</strong> Envoy Gateway is the only externally reachable component. It terminates TLS and only published routes are reachable.',
    '<strong>An identity for every agent.</strong> Each agent or team has its own virtual key with a model allow-list, a budget and an expiry. The master key is for administration only.',
    '<strong>Central content policy.</strong> The guardrail runs at the gateway, so an application cannot skip it, and it fails closed.',
    '<strong>Isolated code execution.</strong> Code written by an agent runs in a disposable sandbox pod. Kata Containers can give each sandbox its own guest kernel, and OpenShell can apply default-deny egress.',
    '<strong>Audit.</strong> Every model call is traced with its prompt, response, token count, cost and key.',
  ]));

const stepsHtml = steps => ol(steps.map(s => `<strong>${esc(s.title)}.</strong> ${fmt(s.text)}${s.value ? ' ' + fmt(s.value) : ''}${s.tech ? snippet(s.tech) : ''}`));
page(gStart, 'get-started/how-it-works.html', 'How it works', 'A model request, a sandboxed code run, memory retrieval and the install, step by step',
  p('Each flow follows one path through the stack, naming what happens at each step and why it matters. The lines under a step show the request, object or setting involved.') +
  D.flows.map(f => h2(f.name, f.id) + p(f.summary) + stepsHtml(f.steps)).join(''));

// ---------- Lessons: one page each, grouped by phase ----------
const PHASE = { 1: ['Plan', 'plan'], 2: ['Install', 'install'], 3: ['Verify', 'verify'], 4: ['Operate', 'operate'], 5: ['Build an agent', 'build-an-agent'] };
D.learn.forEach(ph => ph.lessons.forEach(l => { lessonUrl[l.id] = `${PHASE[ph.n][1]}/${l.id}.html`; }));
D.learn.forEach(ph => {
  const g = group(PHASE[ph.n][0], ph.line);
  ph.lessons.forEach(l => {
    let b = `<p class="lead">${fmt(l.goal)}</p>`;
    if (l.time && !/reading|^Planning$|^As needed$/.test(l.time)) b += `<p class="meta">Time: ${esc(l.time)}</p>`;
    if (l.id === 'agent-design') b += note(p('The research agent in this section is an example. Its logic was exercised against stand-ins for the gateway, sandbox and database; it has not been run on a live stack. Treat the first run in your environment as a test.'));
    b += l.text.map(p).join('');
    if (l.table) b += table(l.table.head, l.table.rows.map(r => r.map(fmt)));
    if (l.cmd && l.cmd.length) b += h2(/research_agent\.py/.test(l.cmd.map(c => c.t).join()) ? 'Code and commands' : 'Commands') + l.cmd.map(c => `<p class="code-t">${fmt(c.t)}</p>` + code(c.c, /\.py:/.test(c.t) ? 'python' : /yaml/i.test(c.t) ? 'yaml' : 'bash')).join('');
    if (l.verify && l.verify.length && !['what', 'agent-design'].includes(l.id)) b += h2('Verify') + ul(l.verify.map(fmt));
    if (l.wrong && l.wrong.length) b += h2('Troubleshooting') + table(['Symptom', 'What to do'], l.wrong.map(r => r.map(fmt)));
    (l.notes || []).forEach(n => { b += note(p(n)); });
    const rel = [...new Set([...(l.c || []).map(cLink), ...(l.links || []).map(siteLink)])];
    if (rel.length) b += h2('Related') + ul(rel);
    b += sources(l.src);
    page(g, lessonUrl[l.id], l.title, l.goal, b);
  });
});

// ---------- Components: one page per block ----------
const gComp = group('Components', 'What each component does, why it is there, how it is configured and what can replace it.');
D.blocks.forEach(b => {
  const cs = D.components.filter(c => c.block === b.id);
  let body = `<p class="lead">${esc(b.line)}</p>` +
    table(['Component', 'Availability', 'Summary'], cs.map(c => [`<a href="#${c.id}">${esc(c.name)}</a>`, STATUS[c.status], fmt(c.tagline)]));
  cs.forEach(c => {
    const cfg = c.config || {};
    body += h2(c.name, c.id) + `<p class="meta">${STATUS[c.status]} · ${ext(D.meta.repos[c.repo].name, D.meta.repos[c.repo].url)}</p>` + p(c.what) + p(c.why);
    if (c.modelGroups) body += `<p>The complete catalog is listed in <a href="{{u:reference/models.html}}">Supported models</a>.</p>`;
    if (c.biz && c.biz.length) body += h3('Benefits') + ul(c.biz.map(fmt));
    if (c.intel && c.intel.length) body += h3('Technical details') + ul(c.intel.map(x => fmt(x.t)));
    if (cfg.sw || (cfg.rows && cfg.rows.length) || cfg.snippet) {
      body += h3('Configuration');
      if (cfg.sw) body += table(['Switch', 'File'], [[`<code>${esc(cfg.sw)}</code>`, cfg.file ? `<code>${esc(cfg.file)}</code>` : '']]);
      if (cfg.rows && cfg.rows.length) body += table(['Setting', 'Default', 'Purpose'], cfg.rows.map(r => [`<code>${esc(r[0])}</code>`, r[1] ? `<code>${esc(r[1])}</code>` : '', fmt(r[2])]));
      if (cfg.snippet) body += code(cfg.snippet, /^\s*[\w.-]+:\s/m.test(cfg.snippet) && !/kubectl|curl|\.\//.test(cfg.snippet) ? 'yaml' : 'bash');
    }
    if (c.connect && c.connect.length) body += h3('Where to find it') + table(['What', 'Where'], c.connect.map(r => [esc(r[0]), `<code>${esc(r[1])}</code>`]));
    if (c.swap) body += h3('Swap or extend') + p(c.swap);
    (c.notes || []).forEach(n => { body += note(p(n)); });
    body += sources(c.src);
  });
  page(gComp, `components/${b.id}.html`, b.name, `${b.line} ${list(cs.map(c => c.name))}.`, body);
});

// ---------- Reference ----------
const gRef = group('Reference', 'Settings, models and blueprints to look things up in.');
page(gRef, 'reference/configuration.html', 'Configuration', 'The settings files, their precedence and the switch for every component',
  p('All settings for a deployment are kept under `env/<name>/`, so development, staging and production are separate folders.') +
  h2('Settings files') +
  table(['File', 'Scope', 'What you set there'], [
    ['<code>global_config.yaml</code>', 'Whole environment', 'Domain, TLS, proxy, storage backend, CPU policy, Istio, observability, Kata'],
    ['<code>config.inference.yaml</code>', 'Inference layer', 'AI gateway provider, KServe, LiteLLM, Langfuse, vLLM Semantic Router'],
    ['<code>config.agent-toolkit.yaml</code>', 'Agent layer', 'Redis, pgvector, Agent Sandbox, OpenShell, KubeRay, guardrail, Hybrid Router, default model'],
    ['<code>models.yaml</code>', 'Model catalog', 'Models, runtimes, CPU, memory and engine arguments'],
    ['<code>nodes.yaml</code>', 'Machines', 'Control-plane and worker nodes, SSH user and key'],
  ]) +
  h2('Precedence') + p('When the same key is set in more than one place, the highest of these wins:') +
  code('CLI:  ./toolkit_manager.sh install <target> -- -e key=value   # highest\nenv/<name>/nodes.yaml\nenv/<name>/global_config.yaml         # overrides the same key in a layer config\nenv/<name>/config.<layer>.yaml        # agent-toolkit loads after inference\nroles/<name>/defaults/main.yaml       # lowest', 'text') +
  p('Settings are flat keys, because a nested dictionary in a later file would replace the earlier one as a whole. After you change a setting, run the install command again to apply it.') +
  h2('Feature switches') +
  table(['Component', 'Availability', 'Switch', 'File'], D.components.filter(c => c.config && c.config.sw).map(c => [cLink(c.id), STATUS[c.status], `<code>${esc(c.config.sw)}</code>`, c.config.file ? `<code>${esc(c.config.file)}</code>` : ''])));

const models = comp('models');
page(gRef, 'reference/models.html', 'Supported models', 'Every model in the catalog, by runtime and hardware, with its sizing',
  p('The model catalog names every model the stack can deploy. Deploy one with `./model-manager deploy <name>`. Sizing is the CPU and memory the catalog requests for the serving pod, or the GPU count.') +
  models.modelGroups.map(g => `<h2 id="${slug(g.title.replace(/`[^`]*`/g, ''))}">${fmt(g.title)}</h2>` + table(['Catalog name', 'Hugging Face model', 'Type', 'Sizing', 'Notes'], g.rows.map(r => [`<code>${esc(r[0])}</code>`, esc(r[1]), esc(r[2]), esc(r[3]), fmt(r[4])]))).join('') +
  sources(['inf:model_manager/models.yaml']));

page(gRef, 'reference/intel-technologies.html', 'Intel technologies', 'Intel hardware and software features by block, available today or planned',
  p('Technologies marked Available are in the repositories today and are switched on by the setting shown.') +
  important('Planned items are roadmap', p('They are not in the current release and are subject to change.')) +
  D.blocks.filter(b => b.tech.length).map(b => h2(b.name, b.id) + table(['Technology', 'Status', 'What it does', 'Setting'], b.tech.map(t => [esc(t.name), t.st === 'avail' ? 'Available' : 'Planned', fmt(t.note), t.st === 'avail' && t.cfg && t.cfg !== 'snippet' ? `<code>${esc(t.cfg)}</code>` : '']))).join(''));

page(gRef, 'reference/solutions.html', 'Solution blueprints', 'Seven agent solutions, the components each one uses and how a request moves through them',
  p('The toolkit is infrastructure, so the agents are yours to build. These blueprints show which components a typical agent solution draws on.') +
  note(p('The first five are the example use cases named in the project documentation, which states that they are not pre-bundled. The component selection and steps for each, and the last two blueprints, are suggested designs to adapt.')) +
  D.solutions.map(s => h2(s.name, s.id) + p(`${s.line} ${s.outcome}`) +
    `<p>Uses ${list(s.recipe.map(cLink))}.${s.opt && s.opt.length ? ` Optional: ${list(s.opt.map(cLink))}.` : ''}</p>` + p(s.how) +
    (s.switches && s.switches.length ? h3('Settings') + ul(s.switches.map(x => `<code>${esc(x)}</code>`)) : '') + h3('Steps') + stepsHtml(s.steps)).join(''));

// ---------- General ----------
const gGen = group('General', 'Fixes for common problems, and terms used in this documentation.');
const tshoot = D.learn.flatMap(ph => ph.lessons).find(l => l.id === 'troubleshoot');
page(gGen, 'troubleshooting.html', 'Troubleshooting', 'Common symptoms and their fixes, collected from every step',
  p('Check health, find the log, read the last lines, fix, and run the same command again. A failed run prints the name of its log; re-running `install` after a fix is safe.') +
  (tshoot && tshoot.cmd ? tshoot.cmd.map(c => code(c.c)).join('') : '') +
  (tshoot && tshoot.table ? h2('Common symptoms') + table(tshoot.table.head, tshoot.table.rows.map(r => r.map(fmt))) : '') +
  D.learn.map(ph => { const ls = ph.lessons.filter(l => l.wrong && l.wrong.length); return ls.length ? h2(PHASE[ph.n][0], 'phase-' + PHASE[ph.n][1]) + table(['Symptom', 'What to do', 'Step'], ls.flatMap(l => l.wrong.map(r => [fmt(r[0]), fmt(r[1]), `<a href="{{u:${lessonUrl[l.id]}}}">${esc(l.title)}</a>`]))) : ''; }).join('') +
  note(p('When you report a problem, include the command, its log file, the output of `status` and the failing `validate` check. Remove passwords, keys and tokens first.')));

const GLOSS = [
  ['Agent', 'A program that uses a language model to plan and carry out a task in several steps, calling tools and keeping state as it goes.'],
  ['Balloon', 'In the NRI balloons policy, a named pool of CPUs on a node. A model container is pinned to the CPUs of one balloon.'],
  ['Embedding', 'A numeric vector that represents the meaning of a piece of text, used to find passages that are similar in meaning.'],
  ['Guardrail', 'A check applied to a request before it reaches the main model. In the toolkit, a small guard model classifies each prompt as safe or unsafe.'],
  ['Hybrid Router', 'The component that presents one virtual model name, classifies each prompt by difficulty and forwards it to a real model in the matching tier.'],
  ['Intel® AMX', 'Intel® Advanced Matrix Extensions. Processor instructions that accelerate the matrix arithmetic used in model inference.'],
  ['Istio ambient mesh', 'A service mesh mode that secures traffic between workloads without adding a sidecar container to each pod.'],
  ['Kata Containers', 'A container runtime that runs each container in a lightweight virtual machine with its own guest kernel.'],
  ['MCP', 'Model Context Protocol. An open protocol through which agents discover and call tools and data sources.'],
  ['NFD', 'Node Feature Discovery. A Kubernetes add-on that labels each node with its hardware features, such as Intel AMX.'],
  ['NRI', 'Node Resource Interface. A container-runtime plug-in interface; the toolkit uses its balloons policy to pin workloads to CPUs.'],
  ['NUMA', 'Non-uniform memory access. A server design in which each processor socket has its own local memory.'],
  ['pgvector', 'A PostgreSQL extension that stores embeddings and searches them by similarity.'],
  ['Sandbox', 'A disposable, isolated environment in which code written by an agent is executed.'],
  ['SLM', 'Small language model. A model small enough to serve efficiently on CPUs.'],
  ['Speculative decoding', 'A technique in which a small draft model proposes tokens that the main model verifies, to generate text faster.'],
  ['Tensor parallelism', 'Splitting one model across several processor groups, in the toolkit across NUMA nodes, so that they compute in parallel.'],
  ['Tier', 'A difficulty class assigned to a prompt by the Hybrid Router: SIMPLE, MEDIUM, COMPLEX or REASONING.'],
  ['Toolkit Manager', 'The command-line installer that installs, validates, scales and removes the layers of the stack.'],
  ['Virtual key', 'A gateway credential issued to one agent or team, carrying its own model list, budget and expiry.'],
  ['Warm pool', 'A set of sandboxes started in advance so that an agent can claim one without waiting for it to start.'],
];
page(gGen, 'glossary.html', 'Glossary', 'Terms used in this documentation', table(['Term', 'Meaning'], GLOSS.map(([t, d]) => [`<strong>${esc(t)}</strong>`, esc(d)])));

// ---------- home ----------
const home = {
  url: 'index.html', title: 'Intel® Agent Toolkit Documentation', group: null, desc: '',
  body: p('The technical documentation for Intel® Agent Toolkit. Read **Get started** to see how the stack fits together, follow **Plan**, **Install** and **Verify** to bring it up, use **Operate** to run it, then **Build an agent** on it. Look things up in **Components** and **Reference**.') +
    note(`<p>New here? Start with <a href="{{u:get-started/architecture.html}}">Architecture</a>, then <a href="{{u:${lessonUrl.what}}}">Know what you are installing</a>. ${ext('Toolkit Manager', D.meta.repos.tm.url)} installs and operates this toolkit.</p>`) +
    groups.map(g => h2(g.name) + p(g.intro) + table(['Guide', 'What it covers'], g.pages.map(x => [`<a href="{{u:${x.url}}}">${esc(x.title)}</a>`, fmt(x.desc)]))).join(''),
};

// ---------- render ----------
const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const updated = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const order = pages.slice();
function render(pg) {
  const depth = pg.url.split('/').length - 1, up = '../'.repeat(depth), site = up + '../';
  const res = s => s.replace(/\{\{u:([^}]+)\}\}/g, (_, u) => up + u).replace(/\{\{site\}\}/g, site);
  const body = res(pg.body);
  const toc = [...body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(m => [m[1], m[2].replace(/<[^>]+>/g, '')]);
  const i = order.indexOf(pg), prev = i > 0 ? order[i - 1] : i === 0 ? home : null, next = i === -1 ? order[0] : order[i + 1];
  const side = groups.map(g => {
    const open = !pg.group || g.name === pg.group || g.name === 'Get started';
    return `<div class="grp"><button type="button" aria-expanded="${open}">${esc(g.name)}<span class="chev" aria-hidden="true"></span></button><ul${open ? '' : ' hidden'}>${g.pages.map(x => `<li><a href="${up + x.url}"${x === pg ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></div>`;
  }).join('');
  const crumb = pg.group ? `<a href="${up}index.html">Docs</a><span class="sep">›</span><span>${esc(pg.group)}</span><span class="sep">›</span><span class="cur">${esc(pg.title)}</span>` : `<a href="${up}index.html">Docs</a>`;
  return `<!doctype html>
<html lang="en" data-root="${up}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pg.title.replace(/®/g, ''))}${pg.group ? ' · Intel Agent Toolkit Documentation' : ''}</title>
<meta name="description" content="${esc((pg.desc || 'Technical documentation for the Intel Agent Toolkit.').replace(/[`*]/g, ''))}">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('atk-theme')||'light'}catch(e){document.documentElement.dataset.theme='light'}</script>
<link rel="stylesheet" href="${up}assets/doc.css?v=${stamp}">
<script src="${up}search-index.js?v=${stamp}" defer></script>
<script src="${up}assets/doc.js?v=${stamp}" defer></script>
</head>
<body>
<a class="skip" href="#main-content">Skip to main content</a>
<header class="top">
  <button type="button" class="icon menu" id="menu-btn" aria-label="Open navigation menu" aria-expanded="false"><span></span></button>
  <a class="brand" href="${site}index.html"><b>intel</b><span>agent toolkit</span></a>
  <nav aria-label="Main navigation">
    <a href="${up}index.html" aria-current="page">Documentation</a>
    <a href="${site}index.html">Overview</a>
    <a href="${site}solutions.html">Solutions</a>
    <a href="${site}learn.html">Learn</a>
  </nav>
  <div class="tools">
    <button type="button" class="icon" id="search-btn" aria-label="Search docs"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    <button type="button" class="icon" id="theme-btn" aria-label="Switch colour theme"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
  </div>
</header>
<main id="main-content" tabindex="-1">
<div class="shell">
  <div class="bar">
    <details class="product"><summary>Intel® Agent Toolkit<span class="chev" aria-hidden="true"></span></summary>
      <div class="menu-pop">
        <a href="${up}index.html">Documentation</a>
        <a href="${site}index.html">Explainer site</a>
        ${D.links.filter(l => /github\.com/.test(l.url)).map(l => ext(l.label, l.url)).join('')}
      </div></details>
    <div class="status"><span><i class="dot" aria-hidden="true"></i>Based on the project repositories</span><span>Updated ${updated}</span>${ext('View on GitHub ↗', D.meta.repos.at.url)}</div>
  </div>
  <div class="cols">
    <aside class="side" id="side">
      <div class="search"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Search docs..." autocomplete="off" aria-label="Search docs"><kbd>Ctrl+K</kbd><div class="results" id="results" hidden></div></div>
      <nav aria-label="Docs sections">${side}</nav>
    </aside>
    <article>
      <nav class="crumb" aria-label="Breadcrumb">${crumb}</nav>
      <h1>${esc(pg.title)}</h1>
      <div class="md">${body}</div>
      <div class="pn">${prev ? `<a href="${up + prev.url}"><span>Previous</span>${esc(prev === home ? 'Docs home' : prev.title)}</a>` : '<span></span>'}${next ? `<a class="r" href="${up + next.url}"><span>Next</span>${esc(next.title)}</a>` : '<span></span>'}</div>
    </article>
    <nav class="toc" aria-label="On this page">${toc.length ? `<p>On this page</p><ul>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ul>` : ''}</nav>
  </div>
</div>
</main>
<footer><div class="shell"><span>© Intel Corporation</span><span>Intel, the Intel logo, Xeon and Arc are trademarks of Intel Corporation or its subsidiaries. Other names and brands may be claimed as the property of others.</span></div></footer>
</body>
</html>
`;
}

// clean generated files, keep hand-written assets
for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) if (f !== 'assets') fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const all = [home, ...pages];
for (const pg of all) {
  const f = path.join(OUT, pg.url);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, render(pg));
}
const text = h => h.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/\{\{[^}]+\}\}/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const index = pages.map(pg => ({ t: pg.title, u: pg.url, g: pg.group, h: [...pg.body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(m => [m[1], m[2].replace(/<[^>]+>/g, '')]), x: text(pg.body).slice(0, 1800) }));
fs.writeFileSync(path.join(OUT, 'search-index.js'), 'window.SDOC=' + JSON.stringify(index) + ';\n');

// self-check: every internal link resolves
let bad = 0;
for (const pg of all) {
  const html = fs.readFileSync(path.join(OUT, pg.url), 'utf8'), dir = path.dirname(path.join(OUT, pg.url));
  for (const m of html.matchAll(/(?:href|src)="([^"#?]+)(?:\?[^"#]*)?(#[^"]*)?"/g)) {
    if (/^(https?:|mailto:)/.test(m[1])) continue;
    const target = path.resolve(dir, m[1]);
    if (!fs.existsSync(target)) { bad++; console.log(`BROKEN ${pg.url} -> ${m[1]}`); continue; }
    if (m[2] && m[2].length > 1 && target.startsWith(OUT) && target.endsWith('.html') && !fs.readFileSync(target, 'utf8').includes(`id="${m[2].slice(1)}"`)) { bad++; console.log(`BROKEN ANCHOR ${pg.url} -> ${m[1]}${m[2]}`); }
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${m[1]}"`)) { bad++; console.log(`BROKEN ANCHOR ${pg.url} -> #${m[1]}`); }
  if (/\{\{(u:|site\}\})/.test(html)) { bad++; console.log(`UNRESOLVED placeholder in ${pg.url}`); }
}
console.log(`simpledoc: ${all.length} pages in ${groups.length} groups, search index ${index.length} entries${bad ? `, ${bad} broken links` : ', all links resolve'}`);
process.exit(bad ? 1 : 0);
