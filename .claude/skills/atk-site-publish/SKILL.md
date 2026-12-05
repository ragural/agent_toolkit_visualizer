---
name: atk-site-publish
description: Validate, preview and publish the Intel Agent Toolkit explainer website (this repository) - run the site checks, bump the browser cache tag, upload the site to the web server, verify that the live files match, and commit and push to GitHub. Use this skill whenever someone says "push", "publish", "deploy", "upload to the server", "put it live", "push to GitHub", "I don't see my change on the site", "the page is blank or stale", or asks whether the site is safe to release. Also use it to address a review of the site before release.
---

# Validate and publish

Publishing sends files to places other people see. Do it only when the person asks for it in
this conversation, and say afterwards exactly what went where.

## 1. Check before anything leaves the machine

```bash
node tools/bump-version.mjs      # only if assets/ or architecture.html changed since the last bump
node tools/validate-site.mjs     # must end with "OK"
git status --short               # know what is about to be published
```

If the validator reports errors, fix them (or hand back to the person) before publishing. Do
not publish around a failing check, and do not edit `tools/site-rules.json` to silence one
unless the site owner decided the rule has changed.

Look at `git status` for files that are not yours to publish: review notes someone else is
writing, scratch files, anything under `.archify/`. Leave those out and mention them.

## 2. What "push" means

Ask if it is unclear; otherwise use the person's established meaning.

| They say | Do |
|---|---|
| "push to the server", "deploy", a server name | upload only |
| "push to GitHub", "commit" | commit and push only |
| a bare "push" or "publish" | both, server first |

## 3. Upload to the web server

```bash
ATK_DEPLOY_TARGET=<user>@<host>:<site folder> ATK_SITE_URL=http://<host>:<port> bash tools/deploy.sh
```

The script validates, uploads every root `*.html`, the three shared assets, the diagram SVGs
and `examples/`, then compares each live file with the local copy and prints
`verified: every live file matches the local copy`. Report that line, or the mismatches.

- The target and URL are the person's to give. Ask once and reuse them for the session; do not
  write them into the repository.
- Authentication is their SSH key or the password prompt. **Never store a password** in a
  script, a skill, a commit, a memory file or a command you save. If they paste one in chat,
  use it for that command only and remind them it is now in the transcript.
- If a permission system blocks the upload, do not work around it. Give the person the exact
  command to run themselves (in Claude Code: `! <command>`).
- The server only needs to serve static files. Changing how it is served (ports, services,
  anything needing root) is a separate task that needs the person's explicit go-ahead.

## 4. Commit and push to GitHub

```bash
git add <the files you changed>          # name them; do not use `git add -A`
git commit -m "<what changed, in one line>" -m "<details if useful>"
git push origin main
```

- One commit per coherent change, described the way a visitor would notice it ("Add Learn step:
  bring up a Qwen model on Xeon"), not by file name.
- Follow the session's commit attribution rules for trailers.
- Never force-push and never rewrite published history. If the push is rejected, fetch, look at
  what is on the remote, and ask.
- The repository must stay self-contained: no credentials, server addresses or personal paths.

## 5. Tell the person what happened

State, plainly: which destination(s) were updated, the commit id, whether the live files were
verified, and anything left out or untested. If the person still sees the old page, the cause
is almost always the browser cache: confirm every page carries the new `?v=` tag (the validator
checks this) and ask them to refresh once.

## Handling a review before release

When a `REVIEW.md` or similar lists findings: verify each one against the code and the source
repositories before changing anything (reviews are sometimes wrong, for example a deep link
reported as broken that works), fix the real ones, and append a short resolution table saying
what was fixed, what was left and why. Do not rewrite the reviewer's own text.
