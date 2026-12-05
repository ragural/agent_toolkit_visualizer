---
name: atk-site-content
description: Update the text and data of the Intel Agent Toolkit explainer website (this repository) without breaking it - components, the seven blocks and their "Intel technology" items, supported models, flows, solutions, personas, Learn lessons and phases, homepage copy, tables, tiles and footer links. Use this skill whenever someone asks to add, change, reword, rename or remove anything a visitor reads on the site, to add a learning step, to add or retire a component or model, to fix a review comment about content, or to rename a product or repository across the site - even if they only say "update the website" or "change this text".
---

# Update site content

The site is static: seven hand-written HTML pages plus three shared files. Almost everything a
visitor reads comes from one data file, so most content changes are data edits, not HTML edits.

| What the visitor sees | Where it lives |
|---|---|
| Components, blocks, flows, solutions, personas, Learn lessons, footer links | `assets/data.js` (the `window.ATK` model) |
| Homepage hero, quote, business-value and comparison tables, "Where next" tiles | `index.html` |
| Page headings and intros; the static tables on Deploy, Flows and Solutions | the page's own `.html` |
| Homepage block explorer chips ("Your agents", "Platform", "Hybrid compute"), navigation, footer layout | `assets/app.js` |
| Architecture diagram | use the `atk-site-diagram` skill |
| Colours, layout, new pages | use the `atk-site-design` skill |

## How to make a change

1. **Find it first.** Search for the exact visible text across `*.html`, `assets/app.js` and
   `assets/data.js`. The same phrase often appears in more than one place (a component page, a
   flow step, a persona); change all of them or the site contradicts itself.
2. **Check the fact.** Product claims come from the three public repositories, and every
   component and lesson carries `src` entries that link to the file the claim came from:
   `at:` = `intel/agent-toolkit`, `tm:` = `intel/toolkit-manager`, `inf:` = `intel/inference-toolkit`.
   Read the source file before writing a command, a setting name, a default or a number. If you
   cannot find it in a repository, either leave it out or say plainly on the page that it is an
   example written for this site. Readers copy commands from this site onto real clusters.
3. **Edit the data, not the renderer.** Follow the shapes in
   [references/data-model.md](references/data-model.md). Text fields support two inline marks
   only: `` `code` `` and `**bold**`. Everything else is escaped, so do not put HTML in data.
4. **Refresh the cache tag and validate** (both are required, in this order):

   ```bash
   node tools/bump-version.mjs
   node tools/validate-site.mjs
   ```

   The validator catches the mistakes that break pages silently: a component id that does not
   exist, a deep link to a setting row that is not there, a lesson missing a field, pages on
   different cache tags, and wording the site owner retired. Fix every `ERROR` before you stop.
5. **Look at it.** Open the changed page (`python -m http.server 8000`, then
   `http://localhost:8000/<page>`) or take a headless screenshot. Say in your summary what you
   viewed and what you did not.
6. **Do not publish on your own.** Uploading and pushing are separate, explicit requests; use
   the `atk-site-publish` skill when asked.

## Common jobs

- **Add a component** – add an object to `components` with a new lower-case id, an existing
  `block`, a `status`, and at least one sourced `intel` item; then decide whether a flow, a
  solution `recipe` or the diagram should mention it.
- **Add an "Intel technology" item to a block** – add to that block's `tech`. An available item
  needs `c` (component id) and `cfg` (the exact setting-row key, or `'snippet'`) so the link
  lands on the configuration. A coming-soon item needs `url`, an external page about the
  feature; it opens in a new tab.
- **Add a model** – add a row to the right group in the `models` component's `modelGroups`
  (name, Hugging Face id, type, size, note). Take it from `model_manager/models.yaml`.
- **Add a Learn step** – add a lesson to the right phase in `learn`; see the lesson shape and
  the writing rules in the reference. Lesson order is the order in the array.
- **Rename something everywhere** – search all three file types, replace, and if the old name
  must never come back add it to `retiredText` in `tools/site-rules.json`.
- **Remove a section** – delete it, then search for links to its `id` (`#scope`, `#value`,
  ...) and remove those too. The validator reports links to a missing anchor.

## House rules

These are decisions the site owner made. They are easy to undo by accident, so the validator
enforces the ones it can.

- The stack is **hybrid**: Intel Xeon for SLMs and orchestration, GPU for larger models, cloud
  LLMs on the same gateway. Never describe it as GPU-free.
- No "Positioning" or "Repo fact" labels. Keep source links; do not label claims.
- Repository names: `intel/agent-toolkit`, `intel/toolkit-manager`, `intel/inference-toolkit`.
- The per-model images are called **Inference Service Docker Image**.
- Envoy Gateway runs **inside the cluster**. Agents reach the Sandbox, Redis and pgvector by
  in-cluster address; only model calls go through the LiteLLM gateway; outside clients enter
  only through Envoy Gateway.
- There are exactly seven blocks. Headings and copy say "seven".
- Personas is the last item in the navigation and the last "Where next" tile.
- Anything not run on a real cluster (for example `examples/research_agent.py`) says so on the page.

If a request conflicts with a house rule, tell the person and ask before overriding it; if they
confirm, update `tools/site-rules.json` in the same change so the rule and the site agree.
