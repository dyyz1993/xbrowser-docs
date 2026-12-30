# 架构与会话

理解一个任务在哪里执行，可以解释大多数“刚打开的页面怎么不见了”和“装了插件却找不到”的问题。

## 命令走哪条路径 {#routing}

| 入口 | 执行位置 | 如何继续同一任务 |
| --- | --- | --- |
| 终端 `xbrowser` | 浏览器相关命令通常转交常驻后台进程。帮助和静态校验可直接在本地完成。 | 每次传入相同的 `--session`。 |
| [Node.js](/api/api) | `openSession` 创建进程内会话。新版 SDK 优先复用本进程已有会话，也可显式指定 `inProcess`。 | 给执行函数传相同的会话名，任务结束后 `closeSession`。 |
| [HTTP](/api/http) | 服务进程管理请求和浏览器会话。 | 请求体使用同一 `session`，然后向 `/sessions/:name` 发送 DELETE。 |
| 插件命令 | 根据命令作用域选择上下文。页面操作和链中的内置步骤共用会话。 | 从处理函数的第二个参数取得宿主提供的 `page`。 |

不同进程可以各自拥有名叫 `default` 的会话。同一个任务尽量保持在同一入口、同一组连接选项下执行。

## 浏览器生命周期 {#lifecycle}

`goto` 负责导航。第一次执行网页命令时，宿主按需启动或连接浏览器，创建上下文并保存会话标识。已有会话会复用当前标签页。选择了另一张标签页后，后续命令作用在新的活动页上。

- 常规任务使用隔离会话。需要看见窗口时，首次导航加 `--headed`。
- `--cdp` 用于连接已有的调试端点。只连接自己管理的浏览器。
- `--bridge` 使用已配对的本机扩展，可以在用户自己的浏览器中工作。仅在需要并获得允许时使用。
- `session close` 结束指定任务。`daemon stop` 影响整个后台进程，先检查是否有其他任务在运行。

## 命令作用域 {#scope}

`project` 用于不依赖网页的计算和接口请求。`browser` 需要浏览器上下文，`page` 读取或操作页面，`element` 面向具体元素。开发者应选择满足功能需要的最小作用域，并明确列出站点和权限。作用域描述运行时上下文，不能代替对第三方源码和依赖的检查。

## 插件如何被发现 {#plugins}

当前项目的 `.xcli/plugins/` 优先，随后是 `~/.xbrowser/plugins/` 中已安装的插件，最后是 CLI 随包分发的内置插件。源码目录可能覆盖同名的全局安装。排查时在空目录中执行 `xbrowser plugin list --json` 和 `xbrowser plugin schema <名称> --json`。

插件通过 `@dyyz1993/xcli-core` 注册站点和命令。CLI 用参数定义构建帮助和输入表单，用返回结构描述结果。市场只解析发布包中的静态信息。请同时维护注册代码和[命令说明](/plugins/plugin-metadata#commands)。

## 源码入口 {#source}

| 关注点 | 位置 |
| --- | --- |
| CLI 启动、解析、路由 | [主仓](https://github.com/dyyz1993/xbrowser)的 `bin/cli.ts`、`src/router.ts`、`src/cli/` |
| 单条命令与命令链 | `src/executor.ts`、`src/chain-parser.ts`、`src/executor/chain.ts` |
| 浏览器驱动和会话 | `src/cdp-driver/`、`src/browser/`、`src/daemon/` |
| Node.js 与 HTTP | `src/index.ts`、`src/sdk.ts`、`src/server/` |
| 开发模板、校验、安装 | `src/plugin/scaffold.ts`、`src/plugin/validate.ts`、`src/plugin/installer.ts` |
| 插件和共享工具 | [插件仓库](https://github.com/dyyz1993/xbrowser-plugins)的 `plugins/` 和 `packages/plugin-kit/` |
| 录制回放 | `src/recorder/`、`src/cli/record-routes.ts` |
| 文档 | [文档仓库](https://github.com/dyyz1993/xbrowser-docs)的 `guide/`、`api/` 和 `plugins/` |
