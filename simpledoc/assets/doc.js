/* Intel Agent Toolkit documentation (simpledoc): theme, sidebar groups, search, copy buttons, on-this-page highlight. */
(function () {
  const root = document.documentElement, up = root.dataset.root || '';
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const store = { set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };

  /* theme, shared with the explainer site */
  const themeBtn = $('#theme-btn');
  const syncTheme = () => { const l = root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; themeBtn.setAttribute('aria-label', l); themeBtn.title = l; };
  themeBtn.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('atk-theme', root.dataset.theme); syncTheme(); });
  syncTheme();

  /* collapsible sidebar groups */
  $$('.grp > button').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); b.nextElementSibling.hidden = !open;
  }));
  const cur = $('.grp a[aria-current="page"]'); if (cur) cur.scrollIntoView({ block: 'nearest' });

  /* mobile navigation */
  const menu = $('#menu-btn');
  const setNav = on => { document.body.classList.toggle('nav-open', on); menu.setAttribute('aria-expanded', String(on)); };
  menu.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));

  /* product menu closes on outside click */
  const prod = $('.product');
  document.addEventListener('click', e => { if (prod.open && !prod.contains(e.target)) prod.open = false; });

  /* search over the generated index */
  const q = $('#q'), box = $('#results'); let hits = [], sel = -1;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const search = () => {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); sel = -1;
    if (!words.length) { box.hidden = true; return; }
    hits = [];
    (window.SDOC || []).forEach(d => {
      const t = d.t.toLowerCase(), x = d.x.toLowerCase();
      let score = 0, ok = true;
      words.forEach(w => { const inT = t.includes(w), inH = d.h.some(h => h[1].toLowerCase().includes(w)), inX = x.includes(w); if (!(inT || inH || inX)) ok = false; score += (inT ? 8 : 0) + (inH ? 4 : 0) + (inX ? 1 : 0); });
      if (!ok) return;
      const h = d.h.find(h => words.some(w => h[1].toLowerCase().includes(w)));
      hits.push({ score, url: up + d.u + (h && !words.some(w => t.includes(w)) ? '#' + h[0] : ''), title: d.t, sub: d.g + (h ? ' › ' + h[1] : '') });
    });
    hits.sort((a, b) => b.score - a.score); hits = hits.slice(0, 10);
    box.innerHTML = hits.length ? hits.map(h => `<a href="${esc(h.url)}">${esc(h.title)}<small>${esc(h.sub)}</small></a>`).join('') : '<p>No results.</p>';
    box.hidden = false;
  };
  q.addEventListener('input', search);
  q.addEventListener('focus', search);
  q.addEventListener('keydown', e => {
    const links = $$('a', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!links.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach((a, i) => a.classList.toggle('on', i === sel)); links[sel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && links.length) { location.href = links[Math.max(sel, 0)].href; }
    if (e.key === 'Escape') { box.hidden = true; q.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search') && !e.target.closest('#search-btn')) box.hidden = true; });
  const focusSearch = () => { setNav(true); q.focus(); q.select(); };
  $('#search-btn').addEventListener('click', focusSearch);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); focusSearch(); } });

  /* copy buttons */
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy'); if (!b) return;
    const text = b.closest('.code').querySelector('code').textContent;
    const done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
    else { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); try { document.execCommand('copy'); } catch (err) { /* no clipboard */ } t.remove(); done(); }
  });

  /* on this page: highlight the section in view */
  const links = $$('.toc a'), heads = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if (heads.length) {
    const spy = () => { let i = 0; heads.forEach((h, n) => { if (h.getBoundingClientRect().top < 140) i = n; }); links.forEach((a, n) => a.classList.toggle('on', n === i)); };
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }
})();
