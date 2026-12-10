---
title: 一段脚本：xbrowser code
---

# `xbrowser code`: loops and conditions in one call

Command chains run in order and stop at the first failure; they have no loops and no "look at the page, then decide". A task like "scroll, count, stop when the count stops changing" still goes back to the model once per round — a model round trip is seconds, while one command is tens of milliseconds.

`xbrowser code` runs a piece of JavaScript against the current session. Every `xb` call in the script is one xbrowser command, executed by the daemon — the same session, the same rules, the same recording as the command line. Loops, conditions and filtering live in the script, so the whole task costs one round trip.

In a 30-day archive of real commands from one install, 22.8% of tasks repeated the same block of steps three or more times in a row; written as a script, such a task saves up to 13.5 round trips.

## Usage

```bash
# inline (short scripts)
xbrowser code "await xb.goto('https://example.com'); return await xb.title();"

# a script file
xbrowser code --file collect.js
xbrowser code --file -            # read from stdin

# heredoc: recommended for multi-line scripts, quotes and newlines kept as-is
xbrowser code --session work <<'EOF'
let seen = 0;
for (let i = 0; i < 20; i++) {
  await xb.scroll(800);
  const n = await xb.eval('document.querySelectorAll("li").length');
  if (n === seen) break;          // scrolled to the end
  seen = n;
}
return seen;
EOF
```

- `--session`, `--bridge`, `--cloud`, `--headed`, `--cdp` go before or after `code`, like any command.
- **stdout carries only the script's return value**: strings print as-is, everything else as JSON indented by two spaces. No `return`, no stdout.
- `console.log` inside the script goes to stderr, so does the one-line summary (`[code] 8 steps · 1.2s`).
- `--json` prints the envelope: `{ success, command: "code", data, error, meta: { duration, steps } }`.
- Return values beyond ~8,000 characters are truncated like any command; the full text is written to `~/.xbrowser/output/` and the hint names the file. `--full` disables truncation.

## The `xb` object

Strings and numbers fill the named positional parameters in order; an object passes options by key (the command flag without `--`).

| Method | Command | Returns |
|--------|---------|---------|
| `xb.goto(url)` / `xb.open(url)` | `goto` | `{ url, status }` |
| `xb.title()` / `xb.url()` | `title` / `url` | string |
| `xb.back()` / `xb.forward()` / `xb.refresh()` | same-named commands | the command's data |
| `xb.click(selector)` / `xb.dblclick` / `xb.hover` / `xb.check` / `xb.uncheck` | same-named commands | the command's data |
| `xb.fill(selector, value)` / `xb.type(selector, text)` / `xb.select(selector, value)` | same-named commands | the command's data |
| `xb.press([selector,] key)` | `press` | `{ key }` |
| `xb.text([selector])` / `xb.html([selector])` | `text` / `html` | string |
| `xb.eval(script)` / `xb.eval(fn, ...args)` | `eval` | the value from the page |
| `xb.snapshot([options])` | `snapshot` | the compact text the command line prints (references written as `@eN`, clickable as-is); `{ structured: true }` for the data object |
| `xb.wait(selector[, { timeout }])` | `wait` | `{ selector, found }` |
| `xb.sleep(ms)` | `waitForTimeout` | the command's data |
| `xb.scroll([direction,] distance)` | `scroll` | the command's data |
| `xb.mouse(action, x, y)` | `mouse` | the command's data |
| `xb.screenshot([output \| { path, fullPage, base64 }])` | `screenshot` | `{ output, format, size }` |
| `xb.setViewport(width, height \| { width, height, isMobile, hasTouch })` | `set-viewport` | `{ width, height }` |
| `xb.fetch(url[, { method, headers, body \| json, timeout }])` | request from inside the page | `{ ok, status, statusText, url, headers, body }` |
| `xb.pages()` | `tab list` | `[{ index, url, title, active }]` |
| `xb.page(index)` / `xb.newPage([url])` | — | a handle to that tab (see "Multiple tabs") |
| `xb.help([method])` | — | prints the usage to stderr, returns nothing |
| `xb.cli('<command line>')` | any command | see below |

- `xb.eval` takes a script that runs in the page (multi-line, may `return`), or a function plus arguments passed into the page: `xb.eval((n) => n + 1, 5)`. For an iframe: `xb.eval(script, { frame: 'captcha.example.com' })`.
- **`xb.cli`** takes any xbrowser command line, exactly as you would type it — plugin commands included: `await xb.cli('tab switch --index 2')`. A single command returns its data or throws; a chain built with `&& , ->` returns `{ success, steps, stoppedReason }` and the script decides what success means.
- Playwright-flavoured aliases also work: `reload`, `goBack`, `goForward`, `textContent`, `innerHTML`, `evaluate`, `waitForSelector`, `selectOption`, `setViewportSize`, with the same argument shapes as the matching command.
- `xb.wait` waits for a selector; use `xb.sleep(ms)` to wait a fixed time.
- **`xb.fetch`** sends a request from inside the page, carrying the page's cookies and service worker; relative URLs resolve against the page. It is the fast path for site APIs behind a login — no clicking through pages (weakly-protected sites: prefer the API).
- References from one snapshot keep working: after `xb.click('@e5')`, `@e6` is still valid — no re-snapshot needed in between.

## Multiple tabs: read several sites in one call

`xb.page(index)` is a handle to the session's i-th tab; `xb.newPage(url)` opens a new tab and returns its handle. Handles carry the same shortcut methods plus `fetch` and `close()`, all aimed at their own tab; several handles inside `Promise.all` run in parallel.

```js
// five sites, read in parallel, one call
const pages = await Promise.all(urls.map((url) => xb.newPage(url)));
try {
  return await Promise.all(pages.map(async (p) => ({ url: await p.url(), title: await p.title() })));
} finally {
  for (const p of pages) await p.close();
}
```

- Measured on the benchmark machine: two slow pages (1.2 s each) opened in parallel take 1.35 s, one after another 2.6 s.
- **Use a different address per page.** The second request to the same address is queued behind the first (the browser locks its HTTP cache per URL), and nothing runs in parallel.
- Closing a tab shifts every later tab down by one; other handles taken in the same script shift with it. Using a closed handle throws.
- "Open → read → close" for each page, all in parallel, also works: closes wait for commands still in flight, commands wait for queued closes — indices do not expire mid-flight.
- Handles have no `xb.cli` (a command-line chain cannot target a tab); an out-of-range index throws immediately, it does not fall back to the active tab.
- Every command that takes a tab brings it to the front and makes it the session's current page: after the script, the session's current page is the last one used.

## When a step fails

One failed command throws, the script stops there, exit code 1:

```
Error: click failed: Element not found: #nope
  ⚠️ 页面上没有这个元素。下一步（挑一个）：…
```

The error carries the daemon's hint for that step; an error the script itself throws includes its line in the script. A stray `document.title` in the script gets a pointer: the script runs in Node, page things belong inside `xb.eval(() => …)`.

The script can catch and continue, like the other side of an `||` on the command line:

```js
try { await xb.click('#close-banner'); } catch { /* no banner, carry on */ }
return await xb.title();
```

If every step succeeded but the daemon had warnings (a click that fell back to framework-direct, say), the deduplicated warnings print to stderr.

**Calls you forgot to `await` are not dropped**: calls still in flight when the script finishes are waited for; any that failed fail the script, and the error says it was "a call without await". Write `await`, or `return` the promise.

## Limits

A runaway loop must not occupy the daemon:

- `--timeout <ms>`: total time for the script, default 300000 (5 minutes). The script process is killed when it is hit.
- `--max-steps <n>`: maximum commands one script may send, default 1000.

Once a limit is hit, every further step throws — catching it does not unblock the next step.

## How to write a good script

One round trip is seconds; one command is tens of milliseconds. Batch what you can already plan into one call, read the page once, at the end:

```js
// act, wait for the result, then look: one call. Not "click → sleep 2s → screenshot" three times
await xb.click('#next');
try { await xb.wait('.results.loaded', { timeout: 5000 }); } catch { /* keep going either way */ }
return await xb.snapshot();
```

- Do not guess timings with fixed sleeps: `xb.wait` waits for an element you know will appear, and `goto` waits for the page itself.
- Do not scroll before clicking: `click` / `fill` scroll the target into view themselves.
- Only bring back what the next step needs: filter inside `xb.eval` and return the result, not the whole page.

## What it is and is not

**It is not a sandbox.** The script runs on the machine running `xbrowser`, with the same permissions as running `node` yourself. This is for agents that can run Bash: they could already run `node`, so `code` grants nothing new, and needs no sandbox.

For the same reason, **the MCP server has no matching `browser_code` tool**: executing model-written code on the MCP server side lets anyone who can talk to the model (a prompt injection in a page is enough) execute code on the machine running MCP. Such tools have caused incidents (Playwright MCP's `browser_run_code` was renamed `browser_run_code_unsafe` after an RCE); doing it properly requires a sandbox, a command whitelist, per-step approval and a security review. For multi-step MCP calls use `browser_batch` — every step there is an existing command.
