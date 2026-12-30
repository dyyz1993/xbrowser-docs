# 读取网页标题

想把网页上的内容交给脚本时，优先让命令返回小而明确的对象。下面的插件返回标签页标题和第一个匹配元素的文字。我们在本地页面上验证正常和缺失两种结果。

## 生成页面模板 {#create}

在[第一个插件](./plugin-guide)的同级目录运行。浏览器相关模板需要 Chrome 或 Chromium。

```sh
xbrowser create read-heading --template static
cd read-heading
npm install
npm run typecheck
xbrowser plugin validate . --json
xbrowser plugin inspect . --json
xbrowser plugin install .
```

入口顶部的 `import type {} from '@xbrowser/plugin-kit/types'` 会加载对页面上下文的类型声明。若从旧项目迁移，确保开发依赖里有 `@xbrowser/plugin-kit`，并且运行时用到的工具函数所在的包列在 `dependencies` 里。

## 准备本地页面 {#fixture}

在单独的终端运行以下命令，启动一个只在本机可见的测试页面。结束时按 Ctrl+C。

```sh
node -e "require('node:http').createServer((req,res)=>res.end('<title>Local demo</title><h1>Ready</h1>')).listen(4173,'127.0.0.1')"
```

回到插件目录，给打开页面和读元素的命令传入同一会话名。

```sh
xbrowser goto http://127.0.0.1:4173 --session lab
xbrowser read-heading scrape --selector h1 --session lab --json
xbrowser read-heading scrape --selector h2 --session lab --json
```

第一条抓取命令的 `data` 应为 `{"title":"Local demo","text":"Ready"}`。第二次选择的 `h2` 不存在，`text` 为 `null`。如果页面迟迟没有渲染出标题，可在抓取之前运行 `xbrowser wait h1 --session lab`。

## 页面与插件的边界 {#context}

模板将 `scope` 设为 `page`。宿主把当前会话的页面传给处理函数，插件负责读取该页面。以下是 `site.command` 内的处理函数。

```ts
handler: async ({ selector }, { page }) => {
  if (!page) throw new Error('请先执行 xbrowser goto <url>')
  const title = await page.title()
  const text = await page.evaluate(
    (query: string) => document.querySelector(query)?.textContent?.trim() ?? null,
    selector,
  )
  return ok({ title, text })
}
```

`page.evaluate` 的函数运行在网页环境中，无法直接访问插件进程里的局部变量。把参数单独传入，避免拼接脚本。跨页面并发时只关闭插件自己创建的标签页，别关闭用户会话或整个浏览器。

## 从读取到交互 {#interact}

- 对表单按钮优先使用稳定的语义属性或项目约定的 `data-*` 选择器。操作后检查页面上可观察到的变化。
- 对于涉及用户登录的页面，让用户在自己的窗口完成登录。`login` 模板只检查当前页的标记，默认查找 `[data-signed-in="true"]`，请按实际页面调整。标记只能作为页面提示。
- 若需要用户确认，明确说明原因并结束本次命令。插件上下文中的 `waitForHuman` 会让命令以 `NEEDS_HUMAN` 结束。用户处理后再执行，避免重复提交。
- 如果要给程序消费，声明 `result`，保持成功、空结果和错误三种情况可区分。`null` 表示没有匹配元素，异常表示页面操作失败。

## 收尾 {#cleanup}

```sh
xbrowser plugin schema read-heading scrape --json
xbrowser session close --session lab
xbrowser plugin uninstall read-heading
```

接下来可以给你的插件补上[站点、权限和命令说明](./plugin-metadata)。
