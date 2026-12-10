---
title: 快速开始
---

# Quick Start

Get started with xbrowser in minutes.

## Installation

```bash
npm install -g @xbrowser/cli
```

Requires Node.js >= 18 and Chromium browser.

## First Steps

### 1. Open a page

```bash
xbrowser goto https://example.com
```

The first command starts a daemon and a headless browser on its own — no session to open first. `--headed` for a real window, `--session <name>` to keep tasks apart.

### 2. Execute Commands

```bash
# Get page title
xbrowser title

# Get page text
xbrowser text

# Take a screenshot
xbrowser screenshot
```

### 3. Close the Session

```bash
xbrowser session close
```

## Command Chains

You can chain multiple commands in a single line:

```bash
# Navigate, get title, and screenshot
xbrowser "goto https://example.com && title && screenshot"

# Using comma separator
xbrowser "goto https://example.com , title , screenshot"

# Using arrow separator
xbrowser "goto https://example.com -> title -> screenshot"
```

## CDP Connection

Connect to an already-running browser:

```bash
# Connect via WebSocket URL
xbrowser --cdp ws://localhost:9222 "title"

# Connect via port
xbrowser --cdp 9222 "title"

# Auto-discover running browsers
xbrowser --cdp auto "title"
```

## Common Commands

### Navigation

```bash
xbrowser goto https://example.com
xbrowser back
xbrowser forward
xbrowser refresh
```

### Interaction

```bash
xbrowser click "#button"
xbrowser fill "#input" "Hello"
xbrowser type "#search" "keyword"
xbrowser hover "#menu"
```

### Query

```bash
xbrowser html --selector "#main"
xbrowser text --selector "#content"
xbrowser eval "location.href"
```

### Screenshot

```bash
xbrowser screenshot
xbrowser screenshot --full-page
xbrowser screenshot --output output/example.png
```

## Recording and Playback

### Record Actions

```bash
# 1. Start recording
xbrowser record start --url https://example.com

# 3. Perform actions in browser...

# 4. Stop recording
xbrowser record stop --output recording.yaml
```

### Playback Recording

```bash
xbrowser replay recording.yaml
```

## Using Plugins

```bash
# List installed plugins
xbrowser plugin list

# Install a plugin
xbrowser plugin install xbrowser-plugin-scraper

# Use plugin command
xbrowser my-plugin scrape
```

## Configuration

Set configuration values:

```bash
xbrowser config list
xbrowser config set browser.executablePath /usr/bin/chromium
```

## Daemon Mode (automatic)

A background daemon starts on the first command and stops itself after idle time — there is nothing to start or stop by hand:

```bash
xbrowser "goto https://example.com && title"   # the daemon starts on its own, the chain runs warm
```

## Next Steps

- [Commands Reference](/guide/commands) — All available commands
- [`xbrowser code`](/guide/code) — loops and conditions in one call
- [The agent guide](/guide/skill) — the skill, and where to install it
- [Architecture](/guide/architecture) — System architecture overview
- [Plugin Development](/plugins/plugin-guide) — Create custom plugins
- [Recording Guide](/guide/recording) — Advanced recording features

## Examples

### Web Scraping

```bash
xbrowser "goto https://example.com/products && text --selector .price"
```

### Form Filling

```bash
xbrowser <<EOF
goto https://example.com/login
fill "#username" "myuser"
fill "#password" "mypass"
click "#submit"
wait ".dashboard"
screenshot --full-page
EOF
```

### Multi-Page Scraping

```bash
for url in https://site1.com https://site2.com https://site3.com; do
  xbrowser "goto $url , title , screenshot"
done
```

## Troubleshooting

### Browser Not Found

```bash
# Set Chromium path
export XBROWSER_CHROMIUM_PATH=/path/to/chromium
xbrowser "goto https://example.com"
```

### Permission Denied

```bash
# Make Chromium executable
chmod +x /path/to/chromium
```

### Connection Refused

The daemon starts on the first command; if a command hangs, look at `~/.xbrowser/daemon.log`.

## Help

Get help on any command:

```bash
xbrowser --help
xbrowser goto --help
xbrowser plugin --help
```
