# 链式执行

一次调用可以把多个操作按顺序交给同一会话。页面打开后，读取标题，再保存截图。

```sh
xbrowser "goto https://example.com && title && screenshot --output example.png" --session demo --json
```

## 选择分隔符 {#operators}

| 分隔符 | 行为 | 例子 |
| --- | --- | --- |
| `&&` | 前一步成功才继续 | `goto https://example.com && title` |
| `\|\|` | 成功时提前结束，失败时尝试下一步 | `wait .ready --timeout 1000 \|\| snapshot` |
| `,`、`+`、`->`、`;` | 顺序执行，前一条失败仍可继续收集信息 | `title , url , screenshot` |

分隔符两边留空格。整条链加引号，避免 shell 提前处理 `&&`、`||`、`;` 或重定向符号。一个分组尽量只用一种条件运算符。需要更复杂的逻辑时用 [`xbrowser code`](./code)。

## 选择器和引号 {#quoting}

```sh
xbrowser "wait '#search' && fill '#search' 'browser automation' && press '#search' Enter" --session demo
```

示例假设当前页有一个 ID 为 `search` 的输入框。内部单引号保护带空格的文字与 `#`。也可以分成多条语句输入，执行时仍使用同一会话。

```sh
xbrowser -e "goto https://example.com" -e "title" -e "text --selector h1" --session demo
```

## 读取结果 {#result}

只看最后一步会掩盖顺序执行中较早的失败。加上 `--json`，按 `data.steps` 顺序读取每步的 `command`、`success` 和 `data`。下面是省略时间等字段的结果片段。

```json
{
  "success": true,
  "command": "chain",
  "data": {
    "steps": [
      { "command": "title", "success": true, "data": { "title": "Example Domain" } },
      { "command": "url", "success": true, "data": { "url": "https://example.com/" } }
    ]
  }
}
```

## 保存可重复的流程 {#file}

把下面的内容写入 `check.txt`，每行一条命令。

```text
goto https://example.com
title
text --selector h1
screenshot --output result.png
```

```sh
xbrowser run check.txt --session demo
xbrowser session close --session demo
```

需要在多次运行之间比较结果时，记录输入 URL、CLI 版本和输出路径。不要把登录凭据写进流程文件。
