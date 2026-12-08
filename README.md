# agent_toolkit_visualizer
Showcases the value of Intel agent toolkit with detailed documentation and flows.

## Updating the site with skills

The repository ships four [Claude Code](https://claude.com/claude-code) skills in
`.claude/skills/`. Clone the repository, open it in Claude Code, and ask for the change in
plain words; the matching skill loads by itself. Each skill tells Claude where that kind of
content lives, the rules the site follows, and the checks to run before it finishes.

| You want to | Skill | Example request |
|---|---|---|
| Change what the site says: components, blocks, models, flows, solutions, personas, Learn steps, homepage text, footer links | `atk-site-content` | "Add a Learn step on rotating virtual keys" |
| Change the architecture diagram on the homepage | `atk-site-diagram` | "Add KubeRay to the diagram as an optional component" |
| Change how the site looks, add a page, move a section, reorder the navigation | `atk-site-design` | "Add a Glossary page and put it in the navigation" |
| Check, upload and push | `atk-site-publish` | "Push to the server and GitHub" |

### The guardrails

Three scripts in `tools/` keep an update from breaking the site. The skills run them; you can
run them yourself (Node.js 18 or later, no install step).

| Command | What it does |
|---|---|
| `node tools/validate-site.mjs` | Checks that scripts load, every link and component reference resolves, lessons and components have their required fields, all pages share one cache tag, the diagram is rebuilt, and retired wording has not come back. Exit code 1 means do not publish. |
| `node tools/bump-version.mjs` | Gives every page a fresh `?v=` cache tag so browsers load the new files. |
| `node tools/build-diagram.mjs` | Rebuilds `architecture.html` and the SVG exports from `diagrams/architecture.candidate.json`. Needs the [Archify](https://github.com/tt-a1i/archify) skill and Chrome, Chromium or Edge. |
| `node tools/build-simpledoc.mjs` | Rebuilds the documentation section in `simpledoc/` (served at `/simpledoc/`) from `assets/data.js`. Run it after any content change; `tools/deploy.sh` runs it for you. Only `simpledoc/assets/doc.css` and `doc.js` are hand-written. |
| `node tools/test-validator.mjs` | Self-test: breaks a scratch copy in 13 ways and confirms the validator catches each one. |
| `bash tools/deploy.sh` | Uploads to `ATK_DEPLOY_TARGET` and verifies the live files against `ATK_SITE_URL`. Uses your SSH key or password prompt; no credentials are stored. |

Site-owner decisions that must not drift (hybrid CPU/GPU framing, repository names, retired
labels and sections, seven blocks) are listed in `tools/site-rules.json` and enforced by the
validator. Change that file only when the decision itself changes.

### Layout

```
index.html, components.html, flows.html, solutions.html, deploy.html, learn.html, personas.html
assets/data.js      all content (window.ATK)
assets/app.js       header, navigation, footer and page renderers
assets/styles.css   theme tokens and styles
architecture.html   generated diagram (do not edit by hand)
diagrams/           diagram source
examples/           code shown in the Learn path
simpledoc/          generated documentation section, in the Intel software catalog docs format
tools/              validate, bump, build, deploy
.claude/skills/     the four maintenance skills
```

To preview locally: `python -m http.server 8000`, then open `http://localhost:8000/`.
