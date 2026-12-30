# 接入 AI Agent

Agent 可以通过终端使用 xbrowser，也可以通过 MCP 调用浏览器工具。先确保在运行 Agent 的环境中能执行 `xbrowser --version`。

## 读取当前版本的说明 {#skill}

```sh
xbrowser skill
xbrowser skill --list
xbrowser skill cli
xbrowser skill --json
```

`skill` 读取随 npm 包一起发布的说明。它不会启动浏览器。`--list` 列出当前版本包含的专题，选择其中的名字单独读取。常用的有 `command-reference`、`session-lifecycle`、`development`、`bridge`。如果示例与安装版本不一致，以该版本的 `--help` 与配套说明为准。

## 添加到支持 Skills 的工具 {#install}

```sh
npx skills add dyyz1993/xbrowser
```

在安装器中选择要接入的工具和范围。使用 Claude Code 的插件目录时，可以在 Claude Code 内运行以下命令。

```text
/plugin marketplace add dyyz1993/xbrowser
/plugin install xbrowser@xbrowser
```

上述步骤安装的是给 Agent 阅读的操作指南。要为 xbrowser 增加站点命令，请使用[插件市场](/plugins/using-plugins)。

## 使用 MCP {#mcp}

在支持 stdio 的客户端里，把可执行文件设为 `xbrowser`，参数设为 `["mcp"]`。使用 Claude Code 时可以在终端执行下列命令。

```sh
claude mcp add xbrowser -- xbrowser mcp
```

通用配置示例，具体字段以客户端配置为准。

```json
{
  "mcpServers": {
    "xbrowser": { "command": "xbrowser", "args": ["mcp"] }
  }
}
```

## 给 Agent 的首个任务 {#task}

> 用名为 docs 的独立会话打开 https://example.com，读出标题和第一个 h1，保存截图并告诉我文件路径，最后关闭这个会话。

验收时检查标题、文本、文件以及 `xbrowser session list`。让 Agent 优先用 `snapshot` 理解页面，执行能预先规划的步骤后再读取结果。对外发布、删除、购买等不可逆动作应保留人工确认。
