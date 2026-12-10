---
title: Agent 说明书（skill）
---

# The agent guide (skill)

xbrowser ships a guide written for the agent driving it: how to work (batch what you can plan, wait on conditions, read the page once), which browser to attach to, the commands at a glance, and what to try when something does not work. It lives in the repository at `skills/xbrowser/` and ships inside the npm package.

The CLI prints the copy that belongs to the installed version:

```bash
xbrowser skill            # the guide itself (SKILL.md, front matter stripped)
xbrowser skill --list     # the guide and every reference, by name
xbrowser skill bridge     # one reference (the user's own Chrome)
xbrowser skill --json     # the same as an envelope
```

Because the guide travels with the package, an agent that reads it is reading the syntax of the version it is driving — not a page from its training data. `xbrowser --help` points here on its first screen. The output is never truncated at 8,000 characters: it only reads files that ship with the build, touches no daemon, starts no browser.

## Install it where agents look for skills

```bash
# Claude Code, Codex, Cursor and friends — the installer asks which agents
npx skills add dyyz1993/xbrowser
```

In Claude Code it can also be installed as a plugin:

```
/plugin marketplace add dyyz1993/xbrowser
/plugin install xbrowser@xbrowser
```

Both paths deliver the whole directory: `SKILL.md` plus `references/` plus the two sub-skills. Claude Code tracks the commit it installed, so `claude plugin update xbrowser@xbrowser` moves an install forward with the repository.

## The shape of the guide

`SKILL.md` is short on purpose (~150 lines / about 3,300 tokens) — it holds only what every task needs, because an agent re-sends it on every turn of a task. Everything else is one read away:

| Reference | Content |
|-----------|---------|
| `bridge` | Driving the user's own Chrome through the chrome-bridge extension: background tabs and what breaks there, raw `exec` commands, uploads, task-group status |
| `cloud` | The `--cloud` browser on the NAS: billing, carrying the user's logins over, proxies and `proxyBypass` |
| `cli` | The rest of the command line: heredocs, environment variables and switches, record and replay, the viewer, the MCP server, third-party plugins |
| `cdp-pitfalls` | The long troubleshooting list: controlled editors, contenteditable, OOPIF iframes, file uploads, framework pages (`smart-click` / `smart-type`) |
| `command-reference` | Every command with its parameters |
| `session-lifecycle` | Sessions, the daemon, CDP modes, rebuilding after a code change |
| `development` | Developing xbrowser itself: architecture, build and test, writing a plugin, lint rules |
| `file-upload` (sub-skill) | The file-upload decision tree |
| `content-marketing` (sub-skill) | Publishing articles with xbrowser's own plugins |

Read one with `xbrowser skill <name>`.

## Why the guide is split this way

Measured with GLM-5.3-Flash actually working through four tasks (12 episodes per variant): the previous single-file guide (468 lines / 9,451 tokens, re-sent every turn) cost **427,939 tokens in total**; the split guide — same build, same tasks, only the shipped text changed — cost **183,461 (−57%)**, with all 24 episodes completed correctly. The saving is almost entirely prompt tokens, and the turn count did not change: shorter per-turn context, not fewer turns.
