/* Intel Agent Toolkit explainer — shared chrome and page renderers. Plain script (works from file://). */
(function () {
  const root = document.documentElement;
  const store = {
    get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode or file:// restrictions */ } }
  };
  root.dataset.theme = store.get('atk-theme', 'light');
  root.dataset.view = store.get('atk-view', 'all');

  const D = window.ATK;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const comp = id => D.components.find(c => c.id === id);
  /* Components page hash: #<component> or #<component>/config/<setting> */
  const hashParts = () => { const [id, sec, ...rest] = (location.hash || '').slice(1).split('/'); let key = rest.join('/'); try { key = decodeURIComponent(key); } catch (e) { /* keep raw */ } return { id, sec, key }; };
  const block = id => D.blocks.find(b => b.id === id);
  const STATUS = { on: ['on', 'On by default'], off: ['off', 'Opt-in'], opt: ['off', 'Alternative path'], byo: ['byo', 'Bring your own'] };
  const statusTag = c => `<span class="tag ${STATUS[c.status][0]}">${STATUS[c.status][1]}</span>`;
  const chip = id => { const c = comp(id); return c ? `<a class="chip" data-b="${c.block}" href="components.html#${c.id}">${esc(c.name)}</a>` : ''; };
  const srcLink = s => {
    const i = s.indexOf(':'), r = D.meta.repos[s.slice(0, i)], p = s.slice(i + 1);
    return `<a class="ext" href="${r.blob}${p}" target="_blank" rel="noopener">${esc(r.name.split('/')[1])}/${esc(p)}</a>`;
  };

  /* ── chrome ── */
  const NAV = [['index.html', 'Overview'], ['components.html', 'Components'], ['flows.html', 'Flows'], ['solutions.html', 'Solutions'], ['deploy.html', 'Deploy'], ['learn.html', 'Learn'], ['personas.html', 'Personas']];
  function chrome() {
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const header = document.createElement('header');
    header.className = 'top';
    header.innerHTML = `<div class="wrap">
      <a class="logo" href="index.html"><i></i>Intel® Agent Toolkit <span class="muted small" style="font-weight:500">explained</span></a>
      <nav class="nav" aria-label="Sections">${NAV.map(([h, l]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
      <div class="tools">
        <div class="seg" role="group" aria-label="Level of detail">
          ${[['biz', 'Business', 'Business: hides commands, settings and YAML'], ['tech', 'Technical', 'Technical: hides the business-value summaries'], ['all', 'Everything', 'Everything: shows both']].map(([v, l, t]) => `<button type="button" data-setview="${v}" title="${t}">${l}</button>`).join('')}
        </div>
        <button class="icon-btn" type="button" id="theme">◐</button>
      </div></div>`;
    document.body.prepend(header);

    const footer = document.createElement('footer');
    footer.innerHTML = `<div class="wrap"><div class="cols">
      <div><h4>Related links</h4><ul>${D.links.map(l => `<li><a class="ext" href="${l.url}" target="_blank" rel="noopener">${esc(l.label)}</a><span>${fmt(l.note)}</span></li>`).join('')}</ul></div>
      </div>
      <p class="small muted" style="margin-top:18px">Intel, the Intel logo, Xeon and Arc are trademarks of Intel Corporation or its subsidiaries. Other names may be claimed as the property of others.</p></div>`;
    document.body.append(footer);

    /* On the command-heavy pages, say why the page looks sparse in the Business view. */
    if (/^(deploy|learn)\.html$/.test(here)) {
      const n = document.createElement('div');
      n.className = 'viewnote'; n.setAttribute('role', 'status');
      n.innerHTML = '<span>You are viewing the <strong>Business</strong> summary. Commands and settings are hidden.</span><button type="button" class="btn sm" data-setview="tech">Show Technical</button><button type="button" class="btn sm" data-setview="all">Show Everything</button>';
      const w = $('main .wrap'); if (w) w.prepend(n);
    }
    const syncView = () => document.querySelectorAll('.seg [data-setview]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setview === root.dataset.view)));
    const syncTheme = () => { const t = $('#theme'), dark = root.dataset.theme === 'dark', l = dark ? 'Switch to light theme' : 'Switch to dark theme'; t.setAttribute('aria-label', l); t.title = l; t.setAttribute('aria-pressed', String(dark)); };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-setview]');
      if (b) { root.dataset.view = b.dataset.setview; store.set('atk-view', b.dataset.setview); syncView(); }
      if (e.target.closest('#theme')) { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('atk-theme', root.dataset.theme); syncTheme(); }
    });
    syncView(); syncTheme();
  }

  /* ── overview: architecture ── */
  function pageIndex() {
    const el = $('#arch-root'); if (!el) return;
    const V = '20261208a';
    el.innerHTML = `<h3 class="arch-h">Explore the seven blocks</h3>
      <div class="arch">
      <div class="stack">
        <div class="layer"><h4>Your agents</h4><div class="chips"><span>LangGraph</span><span>CrewAI</span><span>OpenAI Agents SDK</span><span>Microsoft Agent Framework</span><span>OpenClaw</span><span>Flowise</span></div></div>
        <div class="blocks">${D.blocks.map(b => `<button type="button" class="block" data-b="${b.id}" data-block="${b.id}" aria-pressed="false"><small>BLOCK ${b.n}</small><b>${esc(b.short)}</b><span>${esc(b.provider)}</span></button>`).join('')}</div>
        <div class="layer"><h4>Platform</h4><div class="chips"><span>Kubernetes</span><span>Istio ambient mesh</span><span>Helm · Ansible</span><span>Docker Compose</span></div></div>
        <div class="layer"><h4>Hybrid compute</h4><div class="chips"><span>Intel® Xeon®: SLMs and orchestration</span><span>Intel® GPU D-Series: on-prem LLMs</span><span>Cloud LLMs</span></div></div>
      </div>
      <aside class="card panel" id="arch-panel" aria-live="polite"></aside></div>
      <h3 class="arch-h" style="margin-top:28px">How it fits together</h3>
      <figure class="archfig"><iframe id="arch-frame" src="architecture.html?v=${V}" title="Interactive architecture diagram of the Intel Agent Toolkit"></iframe><figcaption class="small muted">Click a component to open its page, or Alt-click it to see what it connects to. Use Route to trace a path between two components. <a href="architecture.html" target="_blank" rel="noopener">Open full screen ↗</a></figcaption></figure>`;
    const frame = $('#arch-frame');
    const syncFrame = () => { try { localStorage.setItem('archify-theme', root.dataset.theme); const d = frame.contentDocument; if (d && d.documentElement) d.documentElement.setAttribute('data-theme', root.dataset.theme); } catch (e) { /* file:// or blocked storage: the diagram keeps its own theme */ } };
    try { localStorage.setItem('archify-theme', root.dataset.theme); } catch (e) { /* ignore */ }
    frame.addEventListener('load', () => {
      syncFrame();
      try {
        const d = frame.contentDocument, st = d.createElement('style');
        st.textContent = '#reader-rail, #node-outline, .reader-rail, .node-outline, footer, .header-row h1, .header-row .pulse-dot { display: none !important; } html, body { overflow: hidden !important; }';
        d.head.append(st);
        const fit2 = () => { frame.style.height = '10px'; frame.style.height = d.documentElement.scrollHeight + 'px'; };
        fit2(); new ResizeObserver(() => { clearTimeout(frame._t); frame._t = setTimeout(fit2, 150); }).observe(frame);
        setTimeout(fit2, 600);
      } catch (e) { /* file://: keep the fixed height */ }
      try { frame.contentDocument.addEventListener('click', e => { const l = e.target.closest && e.target.closest('a[href]'); if (!l) return; const h = l.getAttribute('href') || l.getAttribute('xlink:href') || ''; if (/^[w-]+.html/.test(h)) { e.preventDefault(); location.href = h; } }, true); } catch (e) { /* cross-origin under file:// */ }
    });
    new MutationObserver(syncFrame).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    const panel = $('#arch-panel');
    const show = id => {
      const b = block(id), cs = D.components.filter(c => c.block === id);
      el.querySelectorAll('.block').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.block === id)));
      panel.dataset.b = id;
      panel.innerHTML = `<h4>Block ${b.n} of 7</h4><h3>${esc(b.name)}</h3><p>${esc(b.line)}</p>
        <ul class="plain">${cs.map(c => `<li><a href="components.html#${c.id}">${esc(c.name)}</a>${statusTag(c)}</li>`).join('')}</ul>
        <h4 style="margin-top:18px">Intel technology in this block</h4>
        ${b.tech.length ? `<ul class="tech">${b.tech.map(t => `<li><span class="tag ${t.st}">${t.st === 'avail' ? 'Available' : 'Coming soon'}</span><span>${t.url ? `<a class="ext" href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.name)}</a>` : `<a href="components.html#${t.c}/config/${encodeURIComponent(t.cfg)}" title="Open the setting: ${esc(t.cfg === 'snippet' ? 'validation commands' : t.cfg)}">${esc(t.name)}</a>`}<small>${fmt(t.note)}</small></span></li>`).join('')}</ul>` : `<p class="small muted">No Intel-specific technology is used in this block today.</p>`}
        ${b.tech.some(t => t.st === 'soon') ? `<p class="small muted"><strong>Available</strong> items open the exact setting. <strong>Coming soon</strong> items are roadmap, are not in the repositories today, and open an external page about the feature in a new tab.</p>` : ''}
        <a class="btn sm" href="components.html#${cs[0].id}">Open in Components →</a>`;
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-block]'); if (b) show(b.dataset.block); });
    show('gateway');
  }

  /* ── components ── */
  function pageComponents() {
    const side = $('#comp-side'), out = $('#comp-detail'); if (!side) return;
    const list = q => D.blocks.map(b => {
      const cs = D.components.filter(c => c.block === b.id && (!q || (c.name + ' ' + c.tagline + ' ' + b.name).toLowerCase().includes(q)));
      return cs.length ? `<h4 data-b="${b.id}">${esc(b.short)}</h4>${cs.map(c => `<a href="#${c.id}" data-b="${b.id}" data-id="${c.id}">${esc(c.name)}<i>${c.status === 'on' ? '' : STATUS[c.status][1]}</i></a>`).join('')}` : '';
    }).join('') || '<p class="muted small">No component matches.</p>';
    side.innerHTML = `<label class="small muted" for="q">Find a component</label><input id="q" type="search" placeholder="e.g. sandbox, router, memory" autocomplete="off"><div id="comp-list">${list('')}</div>`;
    const mark = id => side.querySelectorAll('a[data-id]').forEach(a => a.setAttribute('aria-current', String(a.dataset.id === id)));
    $('#q').addEventListener('input', e => { $('#comp-list').innerHTML = list(e.target.value.trim().toLowerCase()); mark(hashParts().id); });

    const render = () => {
      const { id, sec, key } = hashParts();
      const c = comp(id) || D.components[0], b = block(c.block), i = D.components.indexOf(c);
      const prev = D.components[i - 1], next = D.components[i + 1], r = D.meta.repos[c.repo];
      const cfg = c.config;
      out.dataset.b = c.block;
      out.innerHTML = `
        <div class="detail-head">
          <div class="meta"><span class="chip" data-b="${c.block}">Block ${b.n} · ${esc(b.short)}</span>${statusTag(c)}<a class="tag repo ext" href="${r.url}" target="_blank" rel="noopener">${esc(r.name)}</a></div>
          <h1>${esc(c.name)}</h1><p class="lede">${fmt(c.tagline)}</p>
        </div>
        <nav class="jump" aria-label="On this page">${[['what', 'What it does', ''], ...(c.modelGroups ? [['models', 'Model list', '']] : []), ['why', 'Why', ''], ['cfg', 'Configuration', ' class="t-only"'], ['swap', 'Swap or extend', ''], ['src', 'Sources', '']].map(([k, l, cl]) => `<button type="button" data-jump="sec-${k}"${cl}>${l}</button>`).join('')}</nav>
        <div class="sec" id="sec-what"><h4>What it does</h4><p>${fmt(c.what)}</p></div>
        ${c.modelGroups ? `<div class="sec" id="sec-models"><h4>Model list</h4>
          <div class="pills" role="group" aria-label="Filter the model list">${[['all', 'All'], ['cpu', 'Xeon CPU'], ['gpu', 'GPU'], ['aux', 'Embeddings and guard']].map(([k, l]) => `<button type="button" data-mf="${k}" aria-pressed="${k === 'all'}">${l}</button>`).join('')}<span class="small muted" id="mf-count" aria-live="polite"></span></div>
          <div class="tbl-wrap"><table class="models"><thead><tr><th>Catalog name</th><th>Hugging Face model</th><th>Type</th><th>Sizing</th><th>Notes</th></tr></thead><tbody>
            ${c.modelGroups.map((g, gi) => `<tr class="grp" data-g="${gi}"><td colspan="5">${fmt(g.title)} <span class="muted">(${g.rows.length})</span></td></tr>${g.rows.map(m => `<tr data-g="${gi}" data-hw="${/GPU/.test(g.title) ? 'gpu' : 'cpu'}" data-aux="${/embed|rerank|guard/i.test(m[2])}"><td class="k">${esc(m[0])}</td><td class="v">${esc(m[1])}</td><td>${esc(m[2])}</td><td>${esc(m[3])}</td><td class="small">${fmt(m[4])}</td></tr>`).join('')}`).join('')}</tbody></table></div>
          <p class="small muted" style="margin-top:8px">${c.modelGroups.reduce((n, g) => n + g.rows.length, 0)} entries from ${srcLink('inf:model_manager/models.yaml')}. Sizing is the catalog's CPU and memory request per pod, or the GPU count.</p></div>` : ''}
        <div class="sec" id="sec-why"><h4>Why this component</h4><div class="why"><p>${fmt(c.why)}</p></div></div>
        <div class="sec b-only"><h4>Business value</h4><ul>${c.biz.map(x => `<li>${fmt(x)}</li>`).join('')}</ul></div>
        <div class="sec"><h4>Intel differentiators</h4><ul class="diff">${c.intel.map(x => `<li><span>${fmt(x.t)}${x.s ? `<span class="srcl">${srcLink(x.s)}</span>` : ''}</span></li>`).join('')}</ul></div>
        <div class="sec t-only" id="cfg"><h4 id="sec-cfg">How it is configured</h4>
          <dl class="kv" style="margin-bottom:14px"><dt>Switch</dt><dd>${esc(cfg.sw)}</dd><dt>File</dt><dd>${esc(cfg.file)}</dd></dl>
          <div class="tbl-wrap" style="margin-bottom:14px"><table><thead><tr><th>Setting</th><th>Default</th><th>Purpose</th></tr></thead><tbody>
            ${cfg.rows.map(r2 => `<tr data-cfg="${esc(r2[0])}"><td class="k">${esc(r2[0])}</td><td class="v">${esc(r2[1])}</td><td>${fmt(r2[2])}</td></tr>`).join('')}</tbody></table></div>
          <pre><code>${esc(cfg.snippet)}</code></pre>
        </div>
        ${c.connect.length ? `<div class="sec t-only"><h4>Where to find it</h4><dl class="kv">${c.connect.map(k => `<dt>${esc(k[0])}</dt><dd>${esc(k[1])}</dd>`).join('')}</dl></div>` : ''}
        <div class="sec" id="sec-swap"><h4>Swap or extend</h4><p>${fmt(c.swap)}</p></div>
        ${c.notes.length ? `<div class="sec"><h4>Know before you promise</h4>${c.notes.map(n => `<div class="note">${fmt(n)}</div>`).join('')}</div>` : ''}
        <div class="sec"><h4>Appears in</h4><div class="chips">${D.flows.filter(f => f.steps.some(s => s.c.includes(c.id))).map(f => `<a class="chip" href="flows.html#${f.id}">Flow: ${esc(f.name)}</a>`).join('')}${D.solutions.filter(s => s.recipe.concat(s.opt).includes(c.id)).map(s => `<a class="chip" href="solutions.html#${s.id}">Solution: ${esc(s.name)}</a>`).join('') || ''}</div></div>
        <div class="sec" id="sec-src"><h4>Sources</h4><ul class="small">${c.src.map(s => `<li>${srcLink(s)}</li>`).join('')}</ul></div>
        <div class="pager">${prev ? `<a class="btn" href="#${prev.id}">← ${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#${next.id}">${esc(next.name)} →</a>` : '<span></span>'}</div>`;
      mark(c.id);
      document.title = c.name + ' · Intel Agent Toolkit explained';
      if (sec !== 'config') return false;
      /* Deep link to a setting: the configuration section is hidden in the Business view, so show it. */
      if (root.dataset.view === 'biz') {
        root.dataset.view = 'all';
        document.querySelectorAll('[data-setview]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.setview === 'all')));
      }
      const rows = [...out.querySelectorAll('#cfg tr[data-cfg]')];
      const hit = rows.find(r => r.dataset.cfg === key) || $('#cfg pre', out) || $('#cfg', out);
      if (hit) { hit.classList.add('hit'); requestAnimationFrame(() => hit.scrollIntoView({ block: 'center', behavior: 'instant' })); }
      return true;
    };
    out.addEventListener('click', e => {
      const j = e.target.closest('[data-jump]'), m = e.target.closest('[data-mf]');
      if (j) { const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ block: 'start' }); }
      if (!m) return;
      const k = m.dataset.mf, rows = [...out.querySelectorAll('table.models tbody tr[data-hw]')];
      out.querySelectorAll('[data-mf]').forEach(x => x.setAttribute('aria-pressed', String(x === m)));
      rows.forEach(r => { r.hidden = !(k === 'all' || (k === 'aux' ? r.dataset.aux === 'true' : r.dataset.hw === k)); });
      out.querySelectorAll('table.models tr.grp').forEach(g => { g.hidden = !rows.some(r => r.dataset.g === g.dataset.g && !r.hidden); });
      $('#mf-count', out).textContent = k === 'all' ? '' : rows.filter(r => !r.hidden).length + ' of ' + rows.length + ' models';
    });
    window.addEventListener('hashchange', () => { if (!render()) window.scrollTo({ top: 0 }); });
    render();
  }

  /* ── shared step-through player (Flows and Solutions pages) ── */
  function stepper(cfg) {
    const { tabs, out, items } = cfg;
    let f, i = 0, timer = null;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const parse = () => { const [id, n] = (location.hash || '').slice(1).split('/'); f = items.find(x => x.id === id) || items[0]; i = Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), f.steps.length - 1); };
    const go = (n, keep) => { if (!keep) stop(); i = Math.min(Math.max(n, 0), f.steps.length - 1); history.replaceState(null, '', '#' + f.id + '/' + (i + 1)); draw(); };
    function draw() {
      tabs.innerHTML = items.map(x => `<button type="button" role="tab" id="tab-${x.id}" aria-controls="${out.id}" aria-selected="${x === f}" data-item="${x.id}">${cfg.tab(x)}</button>`).join('');
      out.setAttribute('role', 'tabpanel'); out.setAttribute('aria-labelledby', 'tab-' + f.id);
      const s = f.steps[i], last = i === f.steps.length - 1;
      out.innerHTML = cfg.head(f) + `<div class="flow">
        <ol class="rail">${f.steps.map((x, n) => `<li class="${n === i ? 'active' : n < i ? 'done' : ''}"><button type="button" data-step="${n}" ${n === i ? 'aria-current="step"' : ''}><span class="n">${n + 1}</span><span><small>${esc(x.actor)}</small><b>${esc(x.title)}</b></span></button></li>`).join('')}</ol>
        <div class="card step" aria-live="polite">
          <span class="actor">Step ${i + 1} · ${esc(s.actor)}</span><h2>${esc(s.title)}</h2>
          <p>${fmt(s.text)}</p>
          ${s.value ? `<div class="value b-only"><strong>Why it matters:</strong> ${fmt(s.value)}</div>` : ''}
          ${s.tech ? `<pre class="t-only"><code>${esc(s.tech)}</code></pre>` : ''}
          <h4>Toolkit components involved</h4><div class="chips">${s.c.map(chip).join('')}</div>
          <div class="controls">
            <button class="btn sm" type="button" data-act="prev" ${i === 0 ? 'disabled' : ''}>← Back</button>
            <button class="btn sm primary" type="button" data-act="next" ${last ? 'disabled' : ''}>Next →</button>
            <button class="btn sm" type="button" data-act="play">${timer ? '❚❚ Pause' : '▶ Play through'}</button>
            <span class="count">${i + 1} / ${f.steps.length}<span class="keys" title="Use the left and right arrow keys to move between steps"> · ← / → keys</span></span>
          </div>
        </div></div>`;
      document.title = f.name + ' · Intel Agent Toolkit explained';
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) { stop(); f = items.find(x => x.id === b.dataset.item); go(0); } });
    out.addEventListener('click', e => {
      const st = e.target.closest('[data-step]'), a = e.target.closest('[data-act]');
      if (st) go(+st.dataset.step);
      if (!a) return;
      if (a.dataset.act === 'prev') go(i - 1);
      if (a.dataset.act === 'next') go(i + 1);
      if (a.dataset.act === 'play') {
        if (timer) { stop(); draw(); return; }
        if (i === f.steps.length - 1) i = -1;
        go(i + 1, true);
        timer = setInterval(() => { if (i >= f.steps.length - 1) { stop(); draw(); } else go(i + 1, true); }, 4500);
        draw();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    });
    window.addEventListener('hashchange', () => { stop(); parse(); draw(); });
    parse(); draw();
  }

  /* ── flows ── */
  function pageFlows() {
    const tabs = $('#flow-tabs'), out = $('#flow-root'); if (!tabs) return;
    stepper({ tabs, out, items: D.flows,
      tab: x => `<small>${esc(x.time)}</small>${esc(x.name)}`,
      head: f => `<p class="lede" style="margin-bottom:20px">${esc(f.summary)}</p>` });
  }

  /* ── personas ── */
  function pagePersonas() {
    const el = $('#persona-root'); if (!el) return;
    el.innerHTML = D.personas.map(p => `<article class="card persona" id="${p.id}">
      <h3>${esc(p.name)}<span class="tag off">${esc(p.kind)}</span></h3>
      <p class="ask">“${esc(p.asks)}”</p>
      <h4>Cares about</h4><ul>${p.cares.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      <h4>What the toolkit gives them</h4><ul>${p.gets.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      <h4>Components to show</h4><div class="chips" style="margin-bottom:14px">${p.comps.map(chip).join('')}</div>
      <h4>Start here</h4><div class="chips">${p.start.map(s => `<a class="btn sm" href="${s[1]}">${esc(s[0])} →</a>`).join('')}</div>
    </article>`).join('');
  }

  /* ── solutions: summary plus the solution's own flow ── */
  function pageSolutions() {
    const tabs = $('#solution-tabs'), out = $('#solution-root'); if (!tabs) return;
    stepper({ tabs, out, items: D.solutions,
      tab: x => esc(x.name),
      head: s => {
        const fl = D.flows.find(f => f.id === s.flow);
        return `<div class="grid g2 sol-head">
          <div class="card sol">
            <h2>${esc(s.name)}</h2><p class="lede">${esc(s.line)}</p>
            <p class="out b-only">${fmt(s.outcome)}</p>
            <h4>How it works on the toolkit <span class="tag pos">Suggested blueprint</span></h4><p>${fmt(s.how)}</p>
          </div>
          <div class="card">
            <h4>Core components</h4><div class="chips" style="margin-bottom:12px">${s.recipe.map(chip).join('')}</div>
            <h4>Optional hardening or scale</h4><div class="chips" style="margin-bottom:12px">${s.opt.map(chip).join('')}</div>
            <div class="t-only"><h4>Switches to check</h4><ul class="small">${s.switches.map(x => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>
            <h4>Who to involve</h4><div class="chips" style="margin-bottom:14px">${s.personas.map(id => { const p = D.personas.find(x => x.id === id); return `<a class="chip" href="personas.html#${p.id}">${esc(p.name)}</a>`; }).join('')}</div>
            <a class="btn sm" href="flows.html#${fl.id}">Underlying platform flow: ${esc(fl.name)} →</a>
          </div>
        </div>
        <h3 style="margin:26px 0 14px">Solution flow <span class="tag pos">Suggested blueprint</span></h3>`;
      } });
  }

  /* ── deploy: switch table generated from the component data ── */
  function pageDeploy() {
    const el = $('#switch-root'); if (!el) return;
    el.innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Component</th><th>Default</th><th>Switch</th><th>File</th></tr></thead><tbody>${
      D.components.map(c => `<tr><td><a href="components.html#${c.id}">${esc(c.name)}</a></td><td>${statusTag(c)}</td><td class="k">${esc(c.config.sw)}</td><td class="v">${esc(c.config.file)}</td></tr>`).join('')}</tbody></table></div>`;
  }


  /* ── learning path ── */
  function pageLearn() {
    const side = $('#learn-side'), out = $('#learn-out'); if (!side) return;
    const all = D.learn.flatMap(p => p.lessons.map(l => ({ l, p })));
    const done = new Set(store.get('atk-learn', '').split(',').filter(Boolean));
    const save = () => store.set('atk-learn', [...done].join(','));
    const copy = text => {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* no clipboard */ } t.remove();
    };
    const draw = () => {
      const id = (location.hash || '').slice(1);
      const i = Math.max(all.findIndex(x => x.l.id === id), 0), { l, p } = all[i], prev = all[i - 1], next = all[i + 1];
      const n = all.filter(x => done.has(x.l.id)).length;
      side.innerHTML = `<div class="progress"><b>${n} of ${all.length} steps done</b><div class="bar"><i style="width:${Math.round(100 * n / all.length)}%"></i></div></div>` +
        D.learn.map(ph => `<details class="phase"${ph === p ? ' open' : ''}><summary><span>${ph.n}. ${esc(ph.name)}</span><small>${ph.lessons.filter(x => done.has(x.id)).length}/${ph.lessons.length}</small></summary>${ph.lessons.map(x => `<a href="#${x.id}" aria-current="${x.id === l.id}"><span class="tick${done.has(x.id) ? ' on' : ''}" aria-hidden="true"></span><span>${esc(x.title)}</span></a>`).join('')}</details>`).join('') +
        `<button type="button" class="btn sm" data-reset style="margin-top:16px">Reset progress</button>`;
      const tbl = t => `<div class="tbl-wrap" style="margin-bottom:14px"><table><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      const dia = d => `<figure class="flowd"><h4>${esc(d.title)}</h4>
        <div class="io">${esc(d.in)}</div><div class="dn" aria-hidden="true">↓</div>
        <ol class="stages">${d.steps.map((s, k) => `<li class="stage"><div class="box"><b>${k + 1}. ${esc(s.name)}</b><span>${esc(s.does)}</span></div><div class="dn" aria-hidden="true">↕</div><div class="uses"><em>calls</em>${s.uses.map(u => `<span>${esc(u)}</span>`).join('')}</div></li>`).join('')}</ol>
        <div class="dn" aria-hidden="true">↓</div><div class="io">${esc(d.out)}</div>
        <div class="band"><em>${esc(d.bandLabel)}</em><div class="chain">${d.band.map(b => `<span>${esc(b)}</span>`).join('<i aria-hidden="true">→</i>')}</div><small>${esc(d.bandSide)}</small></div>
        <figcaption class="small muted">${esc(d.caption)}</figcaption></figure>`;
      out.innerHTML = `<div class="card step lesson">
        <span class="actor">Phase ${p.n} · ${esc(p.name)} · Step ${i + 1} of ${all.length}</span>
        <h2>${esc(l.title)}</h2>
        <p class="lede">${fmt(l.goal)}</p>
        ${l.time ? `<p class="small muted"><strong>Time:</strong> ${esc(l.time)}</p>` : ''}
        ${l.text.map(t => `<p>${fmt(t)}</p>`).join('')}
        ${l.diagram ? dia(l.diagram) : ''}
        ${l.table ? tbl(l.table) : ''}
        ${(l.cmd || []).map((c, k) => `<div class="cmd"><div class="cmd-h"><span>${esc(c.t)}</span><button type="button" class="btn sm" data-copy="${k}">Copy</button></div><pre><code>${esc(c.c)}</code></pre></div>`).join('')}
        <div class="value"><strong>You know it worked when</strong><ul>${l.verify.map(v => `<li>${fmt(v)}</li>`).join('')}</ul></div>
        ${l.wrong ? `<h4>If it goes wrong</h4>${tbl({ head: ['Symptom', 'What to do'], rows: l.wrong })}` : ''}
        ${(l.notes || []).map(x => `<div class="note">${fmt(x)}</div>`).join('')}
        ${l.c && l.c.length ? `<h4>Components in this step</h4><div class="chips" style="margin-bottom:14px">${l.c.map(chip).join('')}</div>` : ''}
        ${l.links ? `<p class="small">${l.links.map(k => `<a href="${k[1]}">${esc(k[0])} →</a>`).join(' &nbsp; ')}</p>` : ''}
        <p class="small muted">Sources: ${l.src.map(srcLink).join(', ')}</p>
        <div class="controls">
          ${prev ? `<a class="btn" href="#${prev.l.id}">← Back</a>` : ''}
          <button type="button" class="btn${done.has(l.id) ? '' : ' primary'}" data-done>${done.has(l.id) ? 'Mark as not done' : next ? 'Mark done and continue →' : 'Mark done'}</button>
          ${next ? `<a class="btn" href="#${next.l.id}">Skip →</a>` : ''}
          <span class="count">${esc(p.line)}</span>
        </div></div>`;
      out.onclick = e => {
        const c = e.target.closest('[data-copy]');
        if (c) { copy(l.cmd[+c.dataset.copy].c); c.textContent = 'Copied'; setTimeout(() => { c.textContent = 'Copy'; }, 1500); return; }
        if (e.target.closest('[data-done]')) {
          if (done.has(l.id)) { done.delete(l.id); save(); draw(); }
          else { done.add(l.id); save(); if (next) location.hash = next.l.id; else draw(); }
        }
      };
    };
    side.addEventListener('click', e => { if (e.target.closest('[data-reset]')) { done.clear(); save(); draw(); } });
    window.addEventListener('hashchange', () => { draw(); window.scrollTo({ top: 0 }); });
    draw();
  }

  document.addEventListener('DOMContentLoaded', () => {
    chrome();
    pageIndex(); pageComponents(); pageFlows(); pagePersonas(); pageSolutions(); pageDeploy(); pageLearn();
    if (location.hash && !/components|flows|solutions|learn/.test(location.pathname)) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
