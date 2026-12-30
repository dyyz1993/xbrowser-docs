---
description: 从压缩包或公开的 npm 版本提交 xbrowser 插件，检查权限、查看审核状态、发布新版本。附 HTTP 上传示例。
---

# 发布到插件市场

第三方作者可以在[发布页面](https://xbrowser.dev/zh/publish)提交自己的插件。先在本地检查，再选择文件或公开的 npm 包。提交市场本身不要求加入官方仓库。

## 提交之前 {#prepare}

1. 选择自己的唯一标识，替换教程里的 `hello-local`，让入口的站点名、`xbrowser.slug` 和示例保持一致。
2. 确认代码和资源的分发授权。新模板默认保留所有权利，请按实际情况更新 `license` 并附上相应的许可文本。
3. 补全[命令说明](./plugin-metadata#commands)、支持的站点、登录要求和权限。更新版本时修改根 `version` 和 `xbrowser.version`。
4. 在插件目录完成以下检查，逐项处理 `errors` 并复核 `warnings`。

```sh
npm install
npm run typecheck
xbrowser plugin validate . --publish --json
xbrowser plugin inspect . --json
npm pack --dry-run
```

如果 `xbrowser plugin --help` 还没有 `--publish`，可先用 `xbrowser plugin validate . --json`，然后按元数据文档检查命令说明。基础校验不覆盖全部上架条件。

## 选择来源 {#source}

### 上传文件 {#archive}

运行 `npm pack` 生成 `.tgz`。先查看包内文件，确认包含入口、所需本地模块、`package.json` 和命令说明。请排除环境变量文件、令牌、浏览器数据、缓存和 `node_modules`。

```sh
npm pack
```

登录[插件市场](https://xbrowser.dev/zh/marketplace)，进入[发布插件](https://xbrowser.dev/zh/publish)，选择压缩包。一次提交一个 `.tgz` 或 `.tar.gz` 文件，压缩大小上限为 10 MiB。文件可以直接位于包根目录，也可以使用 npm 的 `package/` 前缀。请使 `package.json`、`index.ts` 或 `index.js` 入口和说明文件位于同一个根目录。

市场默认先读取 `MARKET_DESCRIPTION.md`，没有市场简介时读取 `README.md`。将更新记录写在 `CHANGELOG.md` 的版本二级标题下，例如 `## 1.1.0`。表单明确填写的更新说明优先。

### 登记 npm 包 {#npm}

已有公开版本时，选择 npm，填写准确的包名和版本（包括作用域，例如 `@your-org/xbrowser-plugin-demo`）。市场读取该版本的 `package.json`，命令说明应位于 `xbrowser.commandsDocs`。不需要再次上传文件。

在 npm 发布是独立操作。只有决定通过 npm 分发时才移除 `private: true`，并按 npm 的授权与发布流程操作。

## 预览与审核 {#review}

在发布页核对识别出的版本、命令、站点、依赖和权限。补充展示名、简介和标签后提交。预览仅解析清单与结构化说明，不运行插件。上传文件前仍需检查目录中是否包含敏感内容。

| 状态 | 接下来做什么 |
| --- | --- |
| 审核中 | 在[开发者中心](https://xbrowser.dev/zh/developer)核对提交的版本，等待审核。 |
| 需修改 | 查看拒绝原因，修改项目，递增版本后再次提交。 |
| 已发布 | 从市场详情页复制安装命令，在干净目录安装并查看命令。 |

```sh
xbrowser plugin install hello-local --from-marketplace
xbrowser plugin schema hello-local --json
xbrowser hello-local hello --name Alice --json
xbrowser plugin uninstall hello-local
```

从开发者中心进入更新或重新提交页面，使用原标识和作者账号。版本号使用稳定的 `主版本.次版本.修订号`。同一个插件一次只允许一个待审版本。市场不会用同一版本号覆盖已保存的文件。

例如，线上版本为 `1.0.0`，提交 `1.1.0` 后作者会看到“待审核”。用户在审核期间仍能查看和安装 `1.0.0`。如果 `1.1.0` 被退回，修复后可提交 `1.1.1`。通过后市场才会切换到新版本。首次投稿通过审核前没有公开下载。

## 通过 HTTP 提交 {#api}

自动化流程可以使用[个人设置](https://xbrowser.dev/zh/profile)中的发布凭据。先把令牌安全地放入环境变量 `XBROWSER_MARKETPLACE_TOKEN`，保持日志脱敏。以下示例以正式市场为目标。预览会传输压缩包，确认内容可以共享后再执行。预览不会保存一个新版本。

```sh
curl --fail-with-body https://xbrowser.dev/api/plugins/inspect \
  -H "Authorization: Bearer $XBROWSER_MARKETPLACE_TOKEN" \
  -F "files=@xbrowser-plugin-hello-local-1.0.0.tgz;type=application/gzip"
```

核对 `data.slug`、`data.version`、`data.permissions`、`data.commands` 和 `data.missingDocs`。登记 npm 来源的预览改用三个表单字段 `storageType=npm`、`npmPackage` 和 `version`，省略 `files`。

下一步会提交一个版本，请只在决定发布后执行。

将下列字段保存为 `metadata.json`。标识和版本应与实际包匹配。文件上传使用 `storageType: "r2"`。

```json
{
  "name": "本地问候",
  "slug": "hello-local",
  "version": "1.0.0",
  "description": "向指定名字问好",
  "storageType": "r2",
  "tags": ["example"],
  "sites": []
}
```

```sh
curl --fail-with-body https://xbrowser.dev/api/plugins/publish \
  -H "Authorization: Bearer $XBROWSER_MARKETPLACE_TOKEN" \
  -F "metadata=@metadata.json;type=application/json" \
  -F "files=@xbrowser-plugin-hello-local-1.0.0.tgz;type=application/gzip"
```

登记 npm 公开版本时改成 `"storageType": "npm"`，添加 `"npmPackage": "@your-org/xbrowser-plugin-demo"`，去掉 `files` 部分。成功响应是 HTTP 201。读取 `data.status` 确认审核状态。上传压缩包时，服务会计算收到的文件摘要。可选的独立表单字段 `checksum` 使用 `sha256-` 加小写十六进制摘要，若提供则必须与文件一致。

## 其他命令行入口 {#clients}

| 工具 | 使用方法 |
| --- | --- |
| 浏览器 CLI | `xbrowser create`、`xbrowser plugin validate` 和 `xbrowser plugin inspect` 负责本地开发与检查。 |
| [投稿插件](https://github.com/dyyz1993/xbrowser-plugins/tree/master/plugins/marketplace) | 安装后可用 `xbrowser marketplace status` 和 `xbrowser marketplace publish --directory ./hello-local`。后一条会打包上传整个目录，请先检查待分发文件。 |
| [独立市场 CLI](https://github.com/dyyz1993/xbrowser-marketplace/blob/master/docs/publish-guide.md) | 市场仓库构建后可用 `node dist/cli/index.js publish create --help`。不需要给浏览器 CLI 安装插件。 |

市场仓库还提供同名的管理插件。两个插件会占用同一个 `marketplace` 命令名，请按用途选择一种。

## 常见错误 {#errors}

| 现象 | 处理 |
| --- | --- |
| 400，缺少命令说明 | 检查 tar 包根目录或清单内嵌数组。清单声明的每个命令都要有描述。修复校验错误后可沿用未保存的版本号。 |
| 400，版本或标识不同 | 核对上传表单、包内 `package.json` 与 npm 的目标版本。 |
| 401 或 403 | 检查登录状态、发布权限和插件归属。 |
| 409，版本已存在 | 先在开发者中心确认上次提交结果，再决定是否递增版本。 |
| 提交后网络中断 | 先检查该版本是否已经保存，避免盲目重试。 |

## 维护官方仓库 {#official}

[插件仓库](https://github.com/dyyz1993/xbrowser-plugins)的维护者还需要在插件目录提供 `LICENSE`、`MARKET_DESCRIPTION.md` 和 `CHANGELOG.md`。提交前运行 `pnpm typecheck`、`pnpm typecheck:plugins`、`pnpm check:contracts` 和 `pnpm test`。可用下列命令只读比较某个插件与市场版本。

```sh
node scripts/publish-plugins.mjs --only baidu --dry-run
```

官方仓库的发布检查会核对 `package.json` 中的授权、非空许可和市场简介，以及 `CHANGELOG.md` 中与当前版本匹配的标题和正文（例如 `## [1.2.3]`）。从 OpenCLI 迁移的插件保留上游 Apache-2.0 和自有部分的 MIT 许可，并在 `NOTICE` 标注来源和改动。若使用 npm 的 `files` 白名单，打包后请核对署名和完整许可是否随包分发。

发布后可以用 `xbrowser plugin check <安装名> --json` 核对版本。使用无副作用的操作在测试环境验证关键功能，按[接口变化识别指南](./plugin-metadata#health)处理页面和响应结构变化。

官方插件随插件仓库的发布流程提交，CLI 发版仅分发命令行工具。普通作者直接使用上面的网页或 HTTP 上传流程即可。
