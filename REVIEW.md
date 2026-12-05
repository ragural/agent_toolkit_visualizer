# Accuracy Review

Review date: 2026-12-03

## Summary

Overall, the site content across `index.html`, `components.html`, `flows.html`, `personas.html`, `solutions.html`, `deploy.html`, `assets/app.js`, and `assets/data.js` is **highly accurate and internally consistent**:

- **Cross-references & links:** All 7 blocks, 27 components, 6 flows, 8 personas, 7 solutions, and all 6 HTML pages have valid IDs, hashes, and internal links.
- **Repo facts vs. positioning:** Repository facts are cleanly separated from site positioning and tied to the `29 Nov 2026` snapshot.
- **Versions & defaults:** Referenced versions and defaults (`vLLM 0.28.0` / `0.33.0`, `Kubernetes 1.35.4`, `qwen2-5-coder-14b` default model, `qwen3guard` guardrail, hardware minimums, and release-scope exclusions) align across pages and with the upstream ecosystem.

---

## Accuracy Issues & Items to Fix or Verify

### 1. Intel SVS marked as `Available` under `pgvector`
- **Location:** `assets/data.js` (line 59, Block 5 `memory`)
- **Finding:** Lists `Intel SVS (Scalable Vector Search)` with status `'avail'` and links it to `pgvector` (`"Intel vector search as the differentiator for long-term memory."`).
- **Why it is inaccurate:** The `pgvector` component (`assets/data.js`, lines 838–869) deploys upstream `pgvector/pgvector:pg16` and does not mention Intel SVS. Intel SVS is a separate C++/Python library rather than part of `pgvector` in `intel/agent-toolkit`.
- **Recommendation:** Remove it, mark it `'soon'`, or reword it so it is not presented as an available `pgvector` feature unless `pg_svs` or an SVS service is actually deployed by the toolkit.

### 2. Tool-call parser mismatch for `qwen2-5-coder-14b`
- **Location:** `assets/data.js` (line 1265, `solutionSteps.coding` step 3)
- **Finding:** The technical snippet states:
  `qwen2-5-coder-14b · --tool-call-parser qwen3_xml · pinned to one NUMA node`
- **Why it is questionable:** `qwen3_xml` is the vLLM tool-call parser for Qwen3 models; Qwen2.5-Coder models typically use `hermes` in vLLM.
- **Recommendation:** Verify against `model_manager/models.yaml` in `intel/enterprise-inference` and update to `hermes` if `qwen3_xml` is not explicitly configured there for `qwen2-5-coder-14b`.

### 3. Toolkit Manager repository transition (`enterprise-ai-solutions` vs. `toolkit-manager`)
- **Location:** `deploy.html` (line 16), `assets/data.js` (line 12)
- **Finding:** The site clones and links `https://github.com/intel/enterprise-ai-solutions` and uses `./es_auto_installer.sh`, noting that `es_auto_installer.sh` forwards to `toolkit_manager.sh`.
- **Recommendation:** Since `enterprise-ai-solutions` has been transitioning to `intel/toolkit-manager`, confirm whether the clone URL should remain `enterprise-ai-solutions` (as pinned in the Nov 29 snapshot) or be updated/annotated with `intel/toolkit-manager`.

### 4. Minor UI / example discrepancies (non-breaking)
- **Frameworks list (`assets/app.js` line 66 vs. `solutions.html` lines 30–35):** The architecture diagram lists `Microsoft Agent Framework`, whereas the Frameworks table in `solutions.html` omits it and instead lists `OpenAI Agents SDK` and `Flowise`.
- **Hybrid Router snippet (`assets/data.js` line 255):** The example config snippet uses `hybrid_router_default_model: llama-3-1-8b`, whereas the Agent Toolkit default auto-deployed model is `qwen2-5-coder-14b`. Updating the snippet to `qwen2-5-coder-14b` would match what is deployed out of the box.

---

## Resolution

Checked on 2026-12-03 against the repository snapshot the site was written from.

| # | Finding | Outcome |
|---|---|---|
| 1 | Intel SVS marked `Available` under `pgvector` | **Fixed.** The snapshot repositories do not mention SVS anywhere. The entry is now `Coming soon` and its note says the toolkit ships upstream pgvector today. |
| 2 | Tool-call parser for `qwen2-5-coder-14b` | **No change, site is correct.** `model_manager/models.yaml` sets `--tool-call-parser qwen3_xml` (with `tool_chat_template_qwen3coder.jinja`) for `qwen2-5-coder-14b`. |
| 3 | Toolkit Manager repository name | **Fixed.** Clone commands, links and source references now use `intel/toolkit-manager`, which is the clone URL in the Toolkit Manager README; the former name `intel/enterprise-ai-solutions` is noted and still resolves to the same commit. |
| 4a | Frameworks list differs between diagram and table | **Fixed.** Both now list LangGraph, CrewAI, OpenAI Agents SDK, Microsoft Agent Framework, OpenClaw and Flowise. The table footnote states which source each comes from. |
| 4b | Hybrid Router snippet fallback model | **Fixed.** The snippet now uses `qwen2-5-coder-14b` as the fallback and says what a default install routes to; the settings row gives the documented default (the first auto-deployed model). |

---

## Follow-up Review (2026-12-05)

Reviewed the updated site including `learn.html`, `examples/research_agent.py`, and the uncommitted `inference-toolkit` / `?v=20261205c` updates.

### Validation Summary
- **Cross-references & local files:** All 7 blocks, 27 components, 6 flows, 8 personas, 7 solutions, 30 Learn lessons, and `examples/research_agent.py` were checked.
- **External URLs:** All 69 real external URLs across the site (including `intel/toolkit-manager`, `intel/inference-toolkit`, `intel/agent-toolkit`, `intel/ScalableVectorSearch`, `swcatalog.intel.com`, and all `raw.githubusercontent.com` / `blob/main` links) returned **`200 OK`**.

### New Findings

1. **Broken deep-hash links in `Learn` (`agent-qwen` and `agent-platform`)**
   - **Location:** `assets/data.js` (lines 2458 and 2513)
   - **Finding:** Both lessons link `"Hybrid Router tiers"` to `components.html#hybrid-router/config/tier_candidates`.
   - **Why it breaks:** `pageComponents()` in `assets/app.js` (lines 100–101) looks up `comp(location.hash.slice(1))` without stripping `/...`, so it falls back to `D.components[0]` (`LiteLLM GenAI Gateway`) instead of `Hybrid Router`.
   - **Recommendation:** Either change the links to `components.html#hybrid-router`, or update `pageComponents()` in `assets/app.js` to split the hash on `/` (like `stepper()` does).

2. **Model count mismatch between `agent-platform` and `agent-workspace`**
   - **Location:** `assets/data.js` (line 2486 vs. line 2558)
   - **Finding:** `agent-platform` generates the virtual key with **four** models (`["hybrid-router","qwen2-5-coder-14b","qwen3-4b","bge-base-en"]`), whereas `agent-workspace` verification still says `"lists the three models on the key."`
   - **Recommendation:** Update `"three models"` to `"four models"` in `agent-workspace`.
