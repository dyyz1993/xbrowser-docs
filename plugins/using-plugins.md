# 安装与管理插件

插件会在本机执行代码。安装前先确认来源、所需站点和访问范围。插件源码仓库里的目录数与市场中可安装的版本数会有差异，请以[插件市场](https://xbrowser.dev/zh/marketplace)的审核状态为准。

## 从市场安装 {#install}

以下以 `baidu` 为例，把它换成详情页给出的插件标识（slug）。插件显示名、npm 包名和 slug 可能各不相同。

```sh
xbrowser plugin search baidu
xbrowser plugin info baidu
xbrowser plugin install baidu
xbrowser plugin schema baidu --json
```

- `info` 用来比较来源和版本。只接受市场来源时可用 `xbrowser plugin install baidu --from-marketplace`。
- `schema` 读取已安装插件的命令、参数和返回结构。指定命令时可用 `xbrowser plugin schema baidu search --json`。
- 提示需要访问登录状态、文件或其他能力时，核对后再确认。无交互环境请先评估安装包，只有确认接受所列权限时才传 `--yes`。

## 查看本地包 {#local}

```sh
xbrowser plugin validate ./hello-local --json
xbrowser plugin inspect ./hello-local --json
xbrowser plugin install ./hello-local
xbrowser plugin list --json
```

前两步对本地目录做静态检查。结果不能证明包的全部运行时行为，来自第三方的插件还需要查看入口和依赖。安装后修改了源码，可在项目目录重新执行 `xbrowser plugin install . --force`，再查看 `schema`。

## 插件过期了吗 {#check}

先看市场有没有新版，再核对本机环境和最近的运行记录。这三项分别判断。即使作者还没发布新版，站点也可能刚刚改过页面或接口。

```sh
xbrowser plugin check
xbrowser plugin check baidu --json
xbrowser plugin check --offline baidu
```

`check` 只读检查，指定名字也不会更新或运行插件。它不会主动向目标网站发送测试请求。默认只为选中的市场安装查询已配置的市场，`--offline` 跳过这一步。本地目录、Git、npm 等来源请到对应来源查看版本。如果本机 `xbrowser plugin --help` 没有 `check`，先用不带插件名的 `xbrowser plugin update` 查看可用更新。

### 看懂结果 {#check-results}

在市场详情页点「检查已安装插件」，可以复制当前插件的命令。想查看说明，可把完整的 `--json` 输出粘贴到该窗口。页面只在浏览器里解析当前插件的结果，关闭窗口后清除。请勿粘贴令牌、Cookie 或业务数据。

| 结果字段 | 怎么判断 |
| --- | --- |
| `update` | `outdated` 表示市场有更高版本，`current` 表示没找到更高版本。`unavailable` 是查询失败，`unknown` 表示版本无法比较。 |
| `compatibility.state` | 对照 Node.js、xbrowser 和核心库的版本要求。`incompatible` 表示不符合要求，`invalid` 表示安装或声明有误，`unspecified` 表示作者没有声明范围。 |
| `runtime.state` | `success` 表示近期有命令返回成功。`login`、`human`、`transient` 分别提示检查登录、人工确认和临时错误。`failed` 需要查看具体失败原因。 |
| `runtime.commands` | 逐条列出调用时间、最近成功时间（如有）和连续结构错误次数。`suspect` 表示同一命令在 7 天内连续至少 3 次报告元素缺失、页面变化或响应格式不符。 |
| `stale`、`unverified`、`disabled` | 分别表示超过 30 天未运行、当前版本没有可用记录、本地统计已关闭。以上状态都不能证明插件已经失效。 |

例如，`search` 连续报告响应字段缺失，`detail` 仍能读取详情。先核对 `search` 的数据来源和字段。只有该命令自己的成功记录会恢复它的成功状态。请勿通过重复下单、发帖或投递简历来验证插件。若插件本身把异常当成成功，检查也无法发现这次异常。

### 自动化与隐私 {#check-privacy}

```sh
xbrowser plugin check baidu --strict --json
```

- 不带 `--strict` 时，退出码 0 表示已完成检查，仍应阅读报告。指定未安装的名字会返回 1。加上 `--strict` 后，有更高版本、市场查询失败、版本不可比较、环境不兼容、安装异常或疑似结构变化也会返回 1。完整报告保留在 `data.results`，需关注的已安装插件列在 `data.attention`。
- 只使用本机最近 90 天、当前安装时间之后且版本一致的记录。旧记录没有插件版本时会跳过。项目中的同名开发副本不会为用户目录的安装生成成功记录。
- 插件运行统计写入 `~/.xbrowser/usage/`，包括时间、注册的命令名、安装名、插件版本、结果类别、耗时和通道。不会在这份记录中保存参数值、页面正文或原始异常。设置环境变量 `XBROWSER_USAGE_TELEMETRY=off` 或配置 `usage.enabled: false` 后停止记录和读取插件运行统计，现有文件保持不变。

## 更新与卸载 {#update}

```sh
xbrowser plugin update
xbrowser plugin update baidu
xbrowser plugin uninstall baidu
```

不带名字的 `update` 用来查看更新。指定名字会尝试安装该版本，`--all` 处理所有可更新插件。市场安装的插件还会定期检查更新，权限增加时需重新确认。

## 检查来源 {#sources}

```sh
xbrowser plugin marketplace list
```

默认市场已内置。配置多个来源时会按顺序查找，`XBROWSER_MARKETPLACE_URL` 可以覆盖本机设置。第三方市场的审核标记只代表该市场自己的决定。要在自动化任务中禁止按需安装，可以设置环境变量 `XBROWSER_PLUGIN_AUTO_INSTALL=off`，并提前安装已核验的版本。
