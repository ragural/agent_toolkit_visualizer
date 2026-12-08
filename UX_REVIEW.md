# User Experience (UX) Review

Review date: 2026-12-05

Reviewed from a User Experience perspective for a dual **business and technical** audience across `index.html`, `components.html`, `flows.html`, `solutions.html`, `deploy.html`, `learn.html`, `personas.html`, `assets/app.js`, and `assets/styles.css`.

---

## What Works Exceptionally Well

1. **Single-click audience adaptation (`Business | Technical | Everything`)**
   - Persisted in `localStorage` (`assets/app.js`), the segmented toggle in the sticky header lets a CIO hide YAML/CLI blocks (`.t-only`) while an SRE keeps them—without losing their place on the page.
2. **Trust through transparency**
   - Separating `Repo fact` tags from positioning, surfacing *"Not in this release"* on `index.html`, and adding *"Know before you promise"* callouts on component pages builds credibility with enterprise architects and CISOs.
3. **Interactive, low-friction learning formats**
   - Step-through players on `flows.html` and `solutions.html`, plus the browser-persisted progress bar and `Copy` buttons in `learn.html`, turn dense Kubernetes/Ansible documentation into an approachable guided experience.
4. **Strong visual hierarchy & accessibility foundations**
   - Clean Intel Software Catalog styling (`assets/styles.css`), high-contrast light/dark themes, `:focus-visible` outlines, `aria-live="polite"` regions, and `prefers-reduced-motion` support.

---

## High-Impact UX Improvements

### 1. Clarify the `Business | Technical | Everything` Toggle & Technical-Heavy Pages
- **Friction:** First-time visitors land in `Everything` mode by default, exposing dense CLI/YAML alongside executive summaries. Conversely, switching to `Business` on `deploy.html` or `learn.html` silently hides `.t-only` blocks without telling the user why sections look sparse.
- **Recommendation:**
  - Add a subtle tooltip or micro-label explaining what the toggle filters (e.g., *"Business: hides CLI & YAML"*).
  - On technical-first pages (`Deploy`, `Learn`), show a small banner in `Business` mode: *"Viewing Business summary — switch to Technical or Everything to see commands and settings."*

### 2. Reduce Header Crowding & Clarify `Flows` vs. `Solutions`
- **Friction:** With 7 nav links (`Overview`, `Components`, `Flows`, `Solutions`, `Deploy`, `Learn`, `Personas`), the 3-way view toggle, and the theme button, the top bar wraps on medium screens (`920px–1180px` in `assets/styles.css`). Additionally, a business visitor may not immediately know the difference between **Flows** (platform mechanics) and **Solutions** (business use cases).
- **Recommendation:**
  - Clarify the distinction on the `Overview` route cards (or order `Solutions` / `Use cases` ahead of `Flows`).
  - Keep `Personas` prominent in the `Overview` hero/intro for executive visitors who want to jump straight to *"What does a CISO/CIO care about?"*.

### 3. Fix Scroll-Trapping & Viewport Height on the Embedded Architecture Diagram
- **Friction:** In `assets/styles.css`, `.archfig iframe` is fixed at `height: 900px`. On standard 13"–15" laptops (`768px–900px` viewport height), a 900px iframe is taller than the screen and can capture mouse-wheel scrolling, creating a "stuck scroll" feeling.
- **Recommendation:** Cap the iframe height to `min(760px, 75vh)` and offer an **"Open full-screen ↗"** link so users can explore the full diagram without fighting page scroll.

### 4. Improve Scannability on `Components` (Especially `Supported models`)
- **Friction:** The `Supported models` component renders a long multi-group catalog table with no filter controls, and long component pages lack in-page jump links (`What it does | Config | Swap | Sources`).
- **Recommendation:** Add quick filter pills above the model catalog table (`All | Xeon CPU | NVIDIA GPU | Embeddings & Guard`) and a compact anchor bar at the top of component details.

### 5. Smooth Out the `Learn` Path (`learn.html`)
- **Friction:**
  - **Premature instruction:** In `agent-workspace` (`assets/data.js`), the setup command says `# save research_agent.py from this site into the current folder`, while the download link (`examples/research_agent.py`) only appears 4 lessons later in `agent-run`.
  - **30-step sidebar length:** All 5 phases (30 steps) are expanded at once in `#learn-side`.
- **Recommendation:**
  - Include the `Download research_agent.py` link directly inside `agent-workspace` as well as `agent-run`.
  - Allow collapsing/expanding phases in `#learn-side` (or add Day 1 / Day 2 / Day 3 group headers) so learners can focus on their current phase.

### 6. Add Clearer "Next Step" CTAs for Business Readers
- **Friction:** Technical readers have a clear path (`Deploy` → `Learn`), whereas business readers finish `Overview` or `Personas` without a concrete next step.
- **Recommendation:** Add a dual-track CTA at the bottom of `Overview` and `Personas` (e.g., *"Ready to evaluate? Share the Deploy prerequisites with your platform team, or run a 1-server Docker Compose pilot"*).

### 7. Small Accessibility & Polish Wins
- **Keyboard discoverability:** `flows.html` mentions arrow keys in the page intro and `stepper()` in `assets/app.js` binds `ArrowLeft`/`ArrowRight`, but adding a subtle `← / → keys` hint next to the step counter (`1 / 8`) makes it discoverable on `Solutions` as well.
- **Theme button state:** `#theme` (`◐`) in `assets/app.js` does not update `aria-label` or `aria-pressed` when toggled (e.g., `"Switch to light theme"` vs. `"Switch to dark theme"`).
- **Tab semantics:** In `stepper()`, `role="tab"` buttons should pair with `role="tabpanel"` and `aria-controls` on the step container for full screen-reader compliance.
