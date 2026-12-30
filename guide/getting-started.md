---
description: 安装 xbrowser，打开第一个页面，读取标题并保存截图。附本机离线示例、会话说明与故障排查。
---

# 快速开始

先用一条命令打开网页、读出标题、保存一张 PNG。页面地址可以换成你的本地开发服务器。

## 安装 {#install}

使用 **Node.js 20.18.1 或更高版本**，建议选 22 LTS。运行网页命令还需要本机的 Chrome 或 Chromium。只运行[离线插件](/plugins/plugin-guide)可以先不装浏览器。

```sh
node --version
npm install -g @xbrowser/cli
xbrowser --version
xbrowser plugin list --json
```

最后一条命令会加载运行时，返回的 `success` 应为 `true`。如果出现 `File is not defined`，先检查当前终端使用的 Node 版本。

## 访问页面并截图 {#first-run}

```sh
xbrowser "goto https://example.com && title && screenshot --output example.png" --session demo
```

- `goto` 打开页面，按需启动后台进程并创建名为 `demo` 的会话。
- `title` 读取标签页标题。这个示例应显示 `Example Domain`。
- `screenshot` 把图片写入当前目录的 `example.png`。省略 `--output` 时，从结果的 `output` 字段查看实际路径。

整段命令需要用引号包起来，让 xbrowser 处理 `&&`。任一步失败，后面的步骤就不会执行。

::: details 只访问本机的例子
在空目录里的一个终端用 Node.js 启动示例页。它只监听本机，按 Ctrl+C 即可结束。

```sh
node -e "require('node:http').createServer((req,res)=>res.end('<title>Local demo</title><h1>Ready</h1>')).listen(4173,'127.0.0.1')"
```

在另一个终端运行下面的命令。标题应为 `Local demo`，图片应包含文字 `Ready`。

```sh
xbrowser "goto http://127.0.0.1:4173 && title && screenshot --output local.png" --session demo --json
```
:::

## 继续操作同一个页面 {#session}

```sh
xbrowser text --selector h1 --session demo --json
xbrowser session list
xbrowser session close --session demo
```

省略 `--session` 使用 `default`。多个任务同时运行时，给每个任务指定不同的会话名。要看见浏览器窗口，在首次导航时带上 `--headed`。

单条命令的 JSON 可从 `data.text` 读取文本。命令链的结果在 `data.steps`，每步都有自己的 `success` 和 `data`。脚本同时检查进程退出码和结果的 `success`，不要依赖终端提示的格式。

## 遇到问题 {#troubleshoot}

| 现象 | 先检查 |
| --- | --- |
| 找不到 `xbrowser` | 运行 `npm prefix -g`，确认 npm 的全局命令目录在 PATH 中。更新 Node 后重新安装 CLI。 |
| 找不到 Chrome | 先安装 Chrome 或 Chromium。自定义路径可用 `xbrowser config set browser.executablePath "/path/to/chrome"`。 |
| 预期的元素为空 | 检查会话名和 `xbrowser url --session demo`，对动态内容先执行 `xbrowser wait h1 --session demo`。 |
| 新版本帮助和本机不同 | 运行 `xbrowser --version`、`xbrowser plugin --help`，对照已安装版本。安装后的使用说明也可用 `xbrowser skill` 查看。 |
| 访问示例网站超时 | 展开上面的本机示例，先确认浏览器能正常打开页面。 |

## 下一步

- [按场景查命令](./commands)或[组合多个步骤](./chains)。
- [把 xbrowser 接到 AI Agent](./skill)。
- [安装现成插件](/plugins/using-plugins)或[编写自己的插件](/plugins/plugin-guide)。
