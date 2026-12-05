---
name: atk-site-design
description: Change the look, layout, templates or page structure of the Intel Agent Toolkit explainer website (this repository) - colours and theme tokens, fonts, the header and navigation, the footer, hero and page banners, cards, tiles, tables, buttons, dark mode, responsive behaviour, adding a brand-new page, adding or reordering a homepage section, reordering the navigation, or adding a new kind of content block that needs a renderer. Use this skill whenever the request is about how the site looks or is laid out rather than what it says, including "match this website's style", "add a page", "move this section" or "it looks bad on ...".
---

# Change the design, templates and page structure

The site has no build step and no framework. Three shared files give every page its look and
behaviour, which is why a careless edit shows up on all seven pages at once.

| File | Role |
|---|---|
| `assets/styles.css` | All styling. Theme tokens at the top, then sections marked by `/* comment */` headings |
| `assets/app.js` | Injects the header, navigation and footer on every page, and renders each page's dynamic part from `assets/data.js` |
| `*.html` | A thin shell per page: `<head>` with three asset links, then `<main><div class="wrap">` with a banner and one or more `<section>`s |

## Rules that keep the site intact

- **Change tokens, not instances.** Colours, radius and fonts are CSS variables in `:root`
  (light) and `[data-theme="dark"]` (dark) at the top of `styles.css`. Use `var(--brand)`,
  `var(--surface)`, `var(--line)`, `var(--ink)` and the rest; never hard-code a hex value in a
  rule, or dark mode breaks. If you add a token, add it to both themes.
- **The look follows the Intel software catalog**: white background, `#0054ae` brand blue,
  `#00377c` navy header, `#00c7fd` cyan accent, square corners (`--r: 0`), a full-width blue
  band behind `.hero` and `.page-head`. Keep new elements inside that language.
- **Reuse existing classes** before writing new ones: `.card`, `.grid .g2/.g3/.g4`, `.tbl-wrap`
  + `table`, `.btn` / `.btn.primary` / `.btn.sm`, `.chips` / `.chip`, `.tag`, `.eyebrow`,
  `.lede`, `.note`, `.value`, `.small`, `.muted`, `.split` (sidebar + article), `.cmd`.
- **Append, do not rewrite.** Add new rules in a new commented section at the end of
  `styles.css`. Rewriting an existing rule changes every page that uses it; if you must, search
  for the class across `*.html` and `assets/app.js` first and check each page afterwards.
- **Header, navigation and footer are generated** in `chrome()` in `app.js`. Do not paste them
  into pages. Navigation order is the `NAV` array; Personas stays last.
- **Every page loads the same three assets with the same `?v=` tag.** `tools/bump-version.mjs`
  sets it; never type a tag by hand.
- **Text passes through `esc()` / `fmt()`** in renderers. Keep that when you write a new
  renderer, so data can never inject markup.

## Add a page

1. Copy [assets/page-template.html](assets/page-template.html) to `<name>.html` in the
   repository root and fill in the title, eyebrow, heading and lede.
2. Add `['<name>.html', 'Label']` to `NAV` in `assets/app.js`, before Personas.
3. If the page shows data, add the data to `assets/data.js`, write `function page<Name>()` in
   `app.js` that starts with `const el = $('#<root-id>'); if (!el) return;` (so it does nothing
   on other pages), and call it in the `DOMContentLoaded` handler next to the others.
4. If the homepage should point to it, add a tile to the "Where next" grid in `index.html`.
5. Add the page name to the upload list only if it is not a root-level `.html` file;
   `tools/deploy.sh` already uploads every `*.html` in the root.

## Add or move a homepage section

Homepage sections are plain `<section>` blocks in `index.html`, each with an `eyebrow`, an
`<h2>` and content. Give a section an `id` only if something links to it. When you remove or
rename a section, search for `#<id>` in `assets/data.js` and the pages, because persona
"start" links and tiles point at these anchors.

## After any change

```bash
node tools/bump-version.mjs
node tools/validate-site.mjs
```

Then look at the result, because the validator cannot judge appearance. Check at least the
homepage, one component page (`components.html#nri`) and one Learn step, in light and dark
theme and at a narrow width (about 400 px). A headless browser screenshot is enough:

```bash
msedge --headless=new --window-size=1300,2400 --screenshot=shot.png "file:///<repo>/index.html"
```

Use a tall window; screenshots of a scrolled page come out blank. The embedded architecture
diagram needs a local server (`python -m http.server 8000`) to behave as it does when deployed.

Report which pages and themes you actually looked at. Publishing is a separate request
(`atk-site-publish`).
