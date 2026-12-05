# Data model: `assets/data.js`

The file defines `window.ATK = { meta, links, blocks, components, flows, personas, solutions, learn }`.
The first part is JavaScript object literals (single quotes, template strings for snippets); the
`learn` section is JSON-style (double quotes). Match the style of the section you are editing.

Contents: [meta and links](#meta-and-links) · [blocks](#blocks) · [components](#components) ·
[flows](#flows) · [solutions](#solutions) · [personas](#personas) · [learn](#learn) ·
[writing rules](#writing-rules)

Ids are lower-case letters, digits and hyphens, and are used in URLs (`components.html#redis`).
Renaming an id breaks every link to it; search for the old id before you change one.

## meta and links

```js
meta.repos = { at: {name, url, blob}, tm: {...}, inf: {...} }   // the three source repositories
links = [ { label, url, note } ]                                 // "Related links" in the footer
```

A source string is `<prefix>:<path in that repo>`, for example `at:docs/agent-sandbox.md`.

## blocks

Exactly seven, in display order.

```js
{ id: 'gateway', n: 1, name: 'API gateway & access control', short: 'Gateway & policy',
  provider: 'LiteLLM · Envoy Gateway · Keycloak',      // shown on the block tile
  line: 'One governed front door for every agent, tool and application.',
  tech: [                                              // "Intel technology in this block"
    { name: 'Intel AMX for the guard model', st: 'avail', note: '...', c: 'guardrails', cfg: 'guardrail_model' },
    { name: 'Intel QAT at the Envoy gateway', st: 'soon',  note: '...', c: 'edge', url: 'https://...' }
  ] }
```

- `st: 'avail'` needs `c` + `cfg`. `cfg` is the first cell of a row in that component's
  `config.rows`, or `'snippet'` to land on its code snippet. The link opens
  `components.html#<c>/config/<cfg>` and highlights the row.
- `st: 'soon'` needs `url` (https). It is roadmap and must not claim to be in the repositories.

## components

```js
{ id: 'redis', name: 'Redis Stack', block: 'memory', repo: 'at', status: 'on',
  tagline: 'One sentence under the title.',
  what: 'What it does (paragraph).',
  why:  'Why this component is in the stack (paragraph).',
  biz:  ['Business value bullet', '...'],
  config: {
    sw: 'redis_stack_enabled: true',                    // the switch that turns it on
    file: 'env/<name>/config.agent-toolkit.yaml',
    rows: [ ['setting', 'default', 'purpose'], ... ],   // always three cells
    snippet: `commands or YAML shown in a code box`
  },
  connect: [ ['Service', 'redis-stack-server.redis.svc.cluster.local:6379'], ... ],
  intel: [ { k: 'fact', t: 'A sourced Intel differentiator.', s: 'at:docs/....md' } ],
  swap: 'What can replace it.',
  notes: ['Know before you promise ...'],
  src: ['at:docs/backend-connection-reference.md'],
  modelGroups: [ { title, rows: [[name, hf id, type, size, note], ...] } ]   // only on `models`
}
```

`status`: `on` (on by default), `off` (opt-in), `opt` (alternative path), `byo` (bring your own).
Every `intel` item is `k: 'fact'` with a source `s`; unsourced opinion does not go here.

## flows

```js
{ id: 'request', name: 'An agent request, end to end', time: 'Runtime', summary: '...',
  steps: [ { actor: 'Agent', title: 'Call the gateway', c: ['litellm'],
             text: 'What happens.', tech: 'literal request, command or config', value: 'Why it matters.' } ] }
```

`c` lists component ids shown as chips on the step.

## solutions

```js
{ id: 'coding', name: 'Coding agent', line: '...', outcome: '...',
  recipe: ['runtimes', 'hybrid-router', ...],   // component ids it needs
  opt: ['kata', 'openshell'],                   // optional component ids
  how: 'How it works on the toolkit.',
  switches: ['agent_sandbox_enabled: true (default)', ...],
  flow: 'code',                                 // id of a related flow
  personas: ['dev', 'ciso'],                    // persona ids to involve
  steps: [ /* same shape as flow steps */ ] }
```

## personas

```js
{ id: 'cio', name: 'CIO / CTO', kind: 'Decides', asks: 'Their one question?',
  cares: ['...'], gets: ['...'],
  start: [ ['Overview', 'index.html'], ['Build vs. from scratch', 'index.html#compare'] ],
  comps: ['installer', 'hybrid-router'] }
```

`start` links must point at pages and anchors that exist.

## learn

`learn` is an array of phases; each phase has `n` (1, 2, 3 ... in order), `name`, `line` and
`lessons`. A lesson:

```json
{
  "id": "agent-qwen",
  "title": "Bring up a Qwen model on Xeon",
  "time": "10 minutes, plus the model download",
  "goal": "One or two sentences: what the reader will have when this step is done.",
  "text": ["Paragraph.", "Paragraph."],
  "table": { "head": ["A", "B"], "rows": [["a", "b"]] },
  "diagram": { "title": "", "in": "", "steps": [{ "name": "", "does": "", "uses": [""] }],
               "out": "", "bandLabel": "", "band": [""], "bandSide": "", "caption": "" },
  "cmd": [{ "t": "Title of the command box", "c": "the commands\nline two" }],
  "verify": ["You know it worked when ..."],
  "wrong": [["Symptom", "What to do"]],
  "notes": ["Caveat shown in a yellow box."],
  "links": [["Label", "components.html#models"]],
  "c": ["model-manager", "models"],
  "src": ["tm:docs/getting-started/deploy-models.md"]
}
```

Required: `id`, `title`, `time`, `goal`, `text`, `verify`, `c`, `src`. Optional: `table`,
`diagram`, `cmd`, `wrong`, `notes`, `links`. Table header cells are plain text (no backticks);
body cells support `` `code` ``. The lesson appears at `learn.html#<id>`.

## Writing rules

- Lead with what the reader does or gets. Short sentences. No marketing adjectives.
- A command must be copy-pasteable and come from the guides in `src`. Use `<placeholders>` for
  values the reader supplies. If you add a helper command that is not in the guides, say so in
  `notes`, the way the existing lessons do.
- `verify` is observable ("`list --deployed` shows `qwen3-4b`"), never "it works".
- `wrong` covers real failure messages quoted from the guides, with the documented fix.
- Example values you invented (a core count, a budget) are labelled as examples in `notes`.
- When a lesson changes something an earlier or later lesson relies on (a key's model list, a
  count such as "three models"), update that lesson too.
