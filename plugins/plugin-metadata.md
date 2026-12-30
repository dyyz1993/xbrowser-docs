# 插件元数据

一份插件有三类信息。`package.json` 说明如何安装，入口文件定义实际行为，结构化命令说明用来展示详情页。修改命令时，记得一起更新三处。

## 最小清单 {#manifest}

下面的清单与[离线示例](./plugin-guide#entry)配套。`private: true` 防止误发到 npm，依然可以运行 `npm pack`。

```json
{
  "name": "xbrowser-plugin-hello-local",
  "version": "1.0.0",
  "description": "向指定名字问好",
  "license": "UNLICENSED",
  "private": true,
  "type": "module",
  "main": "index.ts",
  "files": ["index.ts", "CHANGELOG.md", "MARKET_DESCRIPTION.md"],
  "engines": { "node": ">=20.18.1" },
  "dependencies": { "zod": "^3.25.76" },
  "peerDependencies": { "@dyyz1993/xcli-core": "^0.23.0" },
  "devDependencies": { "typescript": "^5.9.3", "@types/node": "^22.0.0" },
  "scripts": { "typecheck": "tsc --noEmit" },
  "xbrowser": {
    "name": "hello-local",
    "slug": "hello-local",
    "version": "1.0.0",
    "description": "向指定名字问好",
    "sites": [],
    "permissions": [],
    "requiresLogin": false,
    "commands": ["hello"],
    "commandsDocs": [{
      "name": "hello",
      "description": "向指定名字问好",
      "loginRequired": "none",
      "parameters": [
        { "name": "--name", "type": "string", "required": false, "default": "World" }
      ],
      "output": [
        { "name": "message", "type": "string", "required": true }
      ],
      "examples": [{ "cmd": "xbrowser hello-local hello --name Alice" }]
    }]
  }
}
```

## 入口与版本 {#version}

| 字段 | 使用约定 |
| --- | --- |
| `name` | npm 标识，需符合 npm 命名规范。与市场 slug 分开处理。 |
| `version` | 市场使用稳定的三段版本号，例如 `1.2.0`。更新时递增。 |
| `main`、`files` | 在包根目录提供 `index.ts` 或 `index.js`，列出需要随包分发的代码与资源。 |
| `license` | 由作者选择与授权相符的许可。`UNLICENSED` 表示保留所有权利。 |
| `peerDependencies` | 对照安装的 CLI 所提供的核心库版本。`^0.23.0` 是示例所用的兼容范围。 |
| `dependencies` | 运行时导入的包放这里。`import type` 所需的类型工具和编译器可以放入 `devDependencies`。 |
| `engines.node`、`engines.xbrowser` | 分别表示 Node 和 CLI 的兼容范围。只写实际验证过的版本要求。 |

## 市场标识和权限 {#access}

`xbrowser.slug` 与 `createSite({ name })` 一致，使用小写字母、数字、连字符和下划线。新项目以字母或数字开头。提供 `xbrowser.version` 时须与根版本一致。

- `sites` 列出使用的站点，`requiresLogin` 声明是否依赖用户的登录状态。若站点或某些命令需要登录，在清单中声明 `true`，再按命令注明具体条件。默认无需登录时可使用 `false`。
- `permissions` 记录会用到的系统能力，如 `network`、`filesystem-read`、`filesystem-write`、`clipboard`。保持与实现一致，避免为消除提示而添加不需要的权限。
- `xbrowser plugin inspect . --json` 提供静态分析，结合 `sites`、`capabilities`、`usesLoginState` 和代码证据逐项检查。权限声明用于说明行为，运行环境不会因此自动隔离插件。
- `tags`、`homepageUrl` 和 `repositoryUrl` 帮助用户找到分类、源代码和维护者。链接指向实际项目。

## 结构化命令说明 {#commands}

`xbrowser.commands` 是命令名数组，`xbrowser.commandsDocs` 是说明对象的数组。两者逐项对应。每条说明至少包含 `name` 和非空的 `description`。

| 说明字段 | 内容 |
| --- | --- |
| `loginRequired` | `none`、`optional` 或 `required` |
| `parameters` | 按命令行形式列参数，如 `--name`。补上类型、必填状态、默认值和说明。 |
| `output` | 返回字段及其类型。只描述结果结构，示例中避免真实用户数据。 |
| `examples` | `cmd` 填可复制的完整命令，`description` 解释预期结果。 |

输出名称相对于成功响应里的 `data`。例如 `data` 是文章列表时，`[].title` 表示每篇文章的标题。`[]` 表示列表里的一个值，`$` 表示整个结果。返回值有多个分支时，请说明各分支的条件，例如默认返回列表，传入 `--format csv` 则返回文本。

对会提交内容、修改账号或读取私人数据的命令，可以用 `xbrowser <插件名> <命令名> --help` 展示参数，在说明中写清运行条件和可能产生的变更。不要把真实凭据放进示例。

上传压缩包时也可以将整个说明数组放在包根目录的 `xbrowser-commands.json` 中。它比内嵌数组优先，使用 `files` 白名单时要把该文件加进去。直接从 npm 登记时，市场只读取指定版本的清单，请使用内嵌数组。

## 让调用方识别站点变化 {#health}

`xbrowser plugin validate . --json` 会核对 `engines.node`、`engines.xbrowser` 和 `peerDependencies["@dyyz1993/xcli-core"]`。只声明已测试的兼容范围。在插件返回结果时，把业务空值与解析失败分开。例如，接口约定返回 `items` 数组，`[]` 代表正常的空列表。只有成功响应的字段确实不符合接口约定时，才报告结构变化。

```ts
import { fail, ok } from '@dyyz1993/xcli-core'

function readItems(body: { items?: unknown }) {
  if (!Array.isArray(body.items)) {
    return { ...fail('缺少 items 数组'), data: { code: 'RESPONSE_SCHEMA_MISMATCH' } }
  }
  return ok(body.items)
}
```

先单独处理登录、限流、权限和网络错误。页面固定元素缺失可用 `SELECTOR_NOT_FOUND`，确认页面逻辑改变可用 `SITE_CHANGED`。用户传入的选择器写错、关键词无结果、访问需要登录都不适合上报结构异常。请为正常响应、空列表、缺字段和恢复后的成功分别写用例。不要把原始响应、账号信息或凭据放进错误提示。

参阅[如何检查已安装插件](./using-plugins#check)，了解本机如何使用这些信号。

## 交叉检查 {#checks}

```sh
npm run typecheck
xbrowser plugin validate . --publish --json
xbrowser plugin inspect . --json
npm pack --dry-run
```

本地校验不会执行注册函数，也不查询线上是否已有同名版本。安装你信任的代码后，再通过 `xbrowser plugin schema hello-local --json` 检查实际注册的命令。维护[官方插件仓库](https://github.com/dyyz1993/xbrowser-plugins)时可运行 `pnpm check:contracts` 对照源码与清单。
