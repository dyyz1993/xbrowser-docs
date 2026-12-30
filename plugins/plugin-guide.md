---
description: 用 TypeScript 写一个可以离线运行的 xbrowser 插件，声明参数和结果，完成校验、安装和卸载。
---

# 写第一个插件

先做一个不需要浏览器、账号或外部服务的命令。你将输入 `xbrowser hello-local hello --name Alice`，得到 `Hello, Alice!`。其中 `hello-local` 是插件标识，`hello` 是命令，`--name` 是输入参数。

## 创建项目 {#create}

[安装 CLI](/guide/getting-started#install) 后检查本机提供的模板。

```sh
xbrowser create --help
xbrowser plugin --help
```

如果帮助列出 `hello`，在自己的工作目录运行下面两行。已有同名目录时先换一个名字，后续的插件标识也要一起替换。

```sh
xbrowser create hello-local --template hello
cd hello-local
```

::: details 已安装的 CLI 还没有 hello 模板
模板和 `validate --publish` 随新版 CLI 提供。旧版可先创建一个空的 `hello-local` 目录，在里面保存以下三个文件。无需克隆 xbrowser 主仓。

`package.json`

```json
{
  "name": "xbrowser-plugin-hello-local",
  "version": "1.0.0",
  "private": true,
  "license": "UNLICENSED",
  "description": "向指定名字问好",
  "type": "module",
  "main": "index.ts",
  "files": ["index.ts"],
  "scripts": { "typecheck": "tsc --noEmit" },
  "dependencies": { "zod": "^3.25.76" },
  "peerDependencies": { "@dyyz1993/xcli-core": "^0.23.0" },
  "devDependencies": { "typescript": "^5.9.3", "@types/node": "^22.0.0" },
  "xbrowser": {
    "name": "hello-local",
    "slug": "hello-local",
    "version": "1.0.0",
    "commands": ["hello"],
    "commandsDocs": [
      { "name": "hello", "description": "向指定名字问好" }
    ],
    "sites": [],
    "permissions": []
  }
}
```

`tsconfig.json`

```json
{
  "compilerOptions": {
    "module": "NodeNext",
    "target": "ES2022",
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["index.ts"]
}
```

`index.ts` 使用下一节的完整代码。首次安装为 npm 的默认配置，保留自动安装 peer 依赖的行为。若采用其他包管理器，请在开发环境中显式安装清单声明的同一版核心库。
:::

## 读懂入口 {#entry}

插件默认导出一个注册函数。下面是与模板功能相同的完整 `index.ts`，你可以直接替换生成的文件。

```ts
import { ok, type XCLIAPI } from '@dyyz1993/xcli-core'
import { z } from 'zod/v4'

export default function register(xcli: XCLIAPI): void {
  const site = xcli.createSite({
    name: 'hello-local',
    url: '',
    description: '本地问候'
  })

  site.command('hello', {
    description: '向指定名字问好',
    scope: 'project',
    parameters: z.object({
      name: z.string().trim().min(1).default('World').describe('称呼')
    }),
    result: z.object({ message: z.string() }),
    examples: [{ cmd: 'xbrowser hello-local hello --name Alice', description: '指定称呼' }],
    handler: async ({ name }) => ok({ message: 'Hello, ' + name + '!' })
  })
}
```

- 注册阶段只描述命令。文件、网络和浏览器操作放在 `handler` 里，命令发现时无需访问用户的数据。
- `scope: 'project'` 适用于独立计算。给网页读写内容时使用 [`page` 作用域](./page-plugin)。
- `parameters` 和 `result` 让 CLI 按类型展示输入与输出。`default('World')` 表示用户可以省略 `--name`。
- `ok(...)` 把业务结果交给宿主。不要向标准输出打印调试信息，否则程序可能读不到完整的 JSON。

## 编译与安装 {#install}

始终在包含插件 `package.json` 的目录运行。`npm install` 安装开发依赖，`plugin install .` 让 xbrowser 能发现这个插件。

```sh
npm install
npm run typecheck
xbrowser plugin validate . --json
xbrowser plugin inspect . --json
xbrowser plugin install .
```

校验通过时 `data.valid` 为 `true`，`data.errors` 为空。检查 `warnings` 和 `access` 后再继续。模板默认保留所有权利，可以先在本地试用。

## 验证参数和输出 {#run}

```sh
xbrowser plugin schema hello-local hello --json
xbrowser hello-local hello --name Alice --json
xbrowser hello-local hello --json
```

第二条命令的 `data` 如下。第三条命令使用默认值，返回 `Hello, World!`。

```json
{ "message": "Hello, Alice!" }
```

修改入口后，执行 `xbrowser plugin install . --force` 重新安装，再验证两次输出。如果加载的是另一份同名插件，换到空目录运行并查看 `xbrowser plugin list --json`。当前项目的 `.xcli/plugins/` 优先于用户的 `~/.xbrowser/plugins/`，最后才是内置插件包。

## 选择下一种模板 {#templates}

| 模板 | 提供的命令 | 适合做什么 |
| --- | --- | --- |
| `hello` | `hello` | 离线计算，了解参数、默认值和返回值 |
| `static`（默认） | `scrape` | 读取当前页标题和第一个匹配的元素 |
| `dynamic` | `navigate`、`interact` | 在测试页上练习悬停、输入和点击 |
| `login` | `check` | 判断用户手动登录后页面是否存在指定标记 |
| `api` | `fetch`、`list-endpoints` | 调用返回 JSON 的 HTTP 接口 |

不再使用时运行 `xbrowser plugin uninstall hello-local`。准备分发时，先核对[元数据与命令说明](./plugin-metadata)，再按[发布指南](./publish-guide)操作。
