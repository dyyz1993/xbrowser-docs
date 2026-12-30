---
description: 按任务查找 xbrowser 的浏览器命令、会话、插件、录制回放、脚本和远程服务用法。
---

# 命令参考

下表按任务分类。运行 `xbrowser --help` 查看本机支持的入口，运行 `xbrowser screenshot --help` 查看一条命令的参数。把命令替换为你要查询的名字即可。插件命令另见[插件管理](/plugins/using-plugins)。

## 会话和全局选项 {#session-commands}

```sh
xbrowser goto https://example.com --session research
xbrowser title --session research --json
xbrowser session list
xbrowser session close --session research
```

| 选项或命令 | 作用 |
| --- | --- |
| `--session 名称` | 选择会话，省略时使用 `default`。首次需要浏览器时按需创建。 |
| `--headed` | 启动有窗口的浏览器。适合需要人工查看的任务。 |
| `--cdp 地址` | 使用你管理的、已开启调试接口的浏览器。 |
| `--bridge` | 通过已配置的本机扩展连接自己的 Chrome。 |
| `--json`、`--yaml` | 请求结构化结果。脚本优先检查退出码和 `success`。 |
| `session show`、`session hide` | 显示或隐藏支持此功能的会话窗口。 |
| `session close`、`session kill` | 关闭指定会话。常规关闭失败后再考虑强制结束。 |
| `daemon status`、`daemon stop` | 查看或停止后台进程。停止会影响使用该进程的其他任务。 |

## 导航与标签页 {#navigation-commands}

```sh
xbrowser goto https://example.com
xbrowser title
xbrowser url
xbrowser tab list
```

| 命令 | 作用 |
| --- | --- |
| `goto <url>`、`open <url>` | 导航到地址。`open` 是 `goto` 的别名。 |
| `back`、`forward`、`refresh` | 后退、前进、刷新。 |
| `tab new <url>` | 打开一个新标签页。 |
| `tab switch --index 1`、`tab close --index 1` | 以 `tab list` 给出的索引切换或关闭标签。 |
| `frames`、`frame --index 0` | 查看页面中的框架或按索引选择。 |
| `set-viewport 390 844` | 修改当前视口宽高，检查窄屏布局。 |

## 读取页面 {#query}

```sh
xbrowser text --selector h1 --json
xbrowser html --selector main
xbrowser snapshot
xbrowser screenshot --full-page --output page.png
```

| 命令 | 返回内容 |
| --- | --- |
| `title`、`url` | 标签页标题、当前页面地址。 |
| `text`、`html` | 文本或 HTML，可传 `--selector` 限定范围。新版也支持 `text h1`。 |
| `snapshot` | 默认给出可交互元素与引用（例如 `@e1`）。页面变化后重新读取。 |
| `snapshot --type aria` | 获取无障碍结构。另有 `text`、`dom` 等格式。 |
| `structure`、`frames` | 查看 DOM 结构和框架。 |
| `screenshot` | 保存图片。`--selector` 选择区域，`--type jpeg` 选择格式，`--base64` 返回编码数据。 |

## 表单与点击 {#interaction-commands}

以下命令使用示例选择器，先打开你自己的测试页。包含 `#`、空格或特殊符号的选择器请加引号。

```sh
xbrowser wait "#search" --timeout 10000
xbrowser fill "#search" "browser automation"
xbrowser press "#search" Enter
xbrowser waitFor --text "搜索结果"
```

| 命令 | 作用 |
| --- | --- |
| `click <selector>`、`dblclick <selector>` | 单击、双击元素。 |
| `fill <selector> <value>`、`type <selector> <text>` | 替换输入值、模拟逐字输入。 |
| `press <selector> <key>`、`hover <selector>` | 发送按键、悬停。 |
| `select <selector> <value>`、`check <selector>`、`uncheck <selector>` | 设置选项或勾选状态。 |
| `find <strategy> <value>` | 用文本、角色、标签等定位元素。 |
| `scroll down --distance 500` | 向下滚动指定距离。 |
| `mouse move 120 240` | 移动指针到页面坐标。 |
| `wait <selector>`、`waitFor --text <text>` | 等待选择器或指定内容出现。 |
| `waitForTimeout <ms>` | 固定时长的等待。若知道完成条件，请优先等待条件。 |

## 数据提取和页面诊断 {#scrape}

```sh
xbrowser scrape https://example.com --format markdown
xbrowser map https://example.com
xbrowser health
```

- `scrape` 处理单个页面，`map` 发现链接，`crawl` 遍历多个页面。使用前明确允许的范围与访问频率。
- `search` 支持搜索引擎查询，可用 `xbrowser search --help` 查看引擎和过滤条件。
- `console`、`net-debug`、`perf`、`health` 分别查看控制台信息、网络调试信息、性能指标与页面健康状态。
- `eval "document.title"` 在页面上下文求值。对一段需要循环和判断的自动化任务，使用 [`xbrowser code`](./code)。

## 存储与隐私 {#storage-commands}

`get-cookies`、`set-cookie`、`clear-cookies` 和 `get-local-storage`、`set-local-storage`、`clear-local-storage` 操作当前会话的数据。只在你有权操作的测试环境使用。调试报告不要附带 Cookie、令牌或完整的存储内容。清除前确认当前会话。

## 插件与扩展 {#plugin-commands}

| 目标 | 命令 |
| --- | --- |
| 查找 | `xbrowser plugin search baidu`、`xbrowser plugin info baidu` |
| 管理 | `xbrowser plugin install baidu`、`xbrowser plugin list`、`xbrowser plugin update`、`xbrowser plugin uninstall baidu` |
| [检查已安装插件](/plugins/using-plugins#check) | `xbrowser plugin check baidu --json`、`xbrowser plugin check --offline` |
| 检查权限与结构 | `xbrowser plugin inspect ./hello-local`、`xbrowser plugin validate ./hello-local --json` |
| 查看已安装命令 | `xbrowser plugin schema baidu search --json` |
| 创建项目 | `xbrowser create hello-local --template hello` |
| 查市场来源 | `xbrowser plugin marketplace list` |
| 提交插件 | [发布页与 HTTP 上传流程](/plugins/publish-guide) |

## 录制和程序接入 {#recording-commands}

- [录制回放](./recording)使用 `record start`、`record status`、`record stop`、`replay`、`convert`、`filter`、`extract`。
- [命令链](./chains)把已知步骤放在一次调用中。`run` 从文件读入任务。
- [Agent 指南](./skill)可用 `xbrowser skill` 查看。`xbrowser mcp` 提供 stdio 接入。
- [HTTP 服务](/api/http)使用 `xbrowser serve`。Node.js 也可以[直接导入](/api/api)。
