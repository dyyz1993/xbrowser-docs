---
title: 脚本与循环
---

# 脚本与循环

固定步骤用[命令链](./chains)即可。需要读取页面后判断下一步时，可以在 `xbrowser code` 中编写一段 JavaScript。`xb` 的操作共用当前浏览器会话，返回值由最外层的 `return` 指定。

## 从一段脚本开始 {#usage}

```sh
xbrowser goto https://example.com --session work
xbrowser code "return [await xb.title(), await xb.text('h1')]" --session work --json
```

长脚本可以保存成 `collect.js` 并运行 `xbrowser code --file collect.js --session work`。在 Bash 里也可以从标准输入读取。

```sh
xbrowser code --session work <<'EOF'
const headings = await xb.eval(
  () => Array.from(document.querySelectorAll('h1, h2'), el => el.textContent)
)
return { title: await xb.title(), headings }
EOF
```

脚本本身在本机运行。使用网页里的 `window` 和 `document` 时，要把对应操作放在 `xb.eval` 的函数里。`xb.eval((value) => value + 1, 5)` 展示了如何显式传入参数。

## 常用方法 {#methods}

| 方法 | 结果与用途 |
| --- | --- |
| `xb.goto(url)`、`xb.open(url)` | 导航，返回地址及状态等信息 |
| `xb.title()`、`xb.url()` | 返回标题或当前地址字符串 |
| `xb.text(selector)`、`xb.html(selector)` | 返回文本或 HTML 字符串，省略选择器可读取页面 |
| `xb.click(selector)`、`xb.hover(selector)`、`xb.dblclick(selector)` | 操作指定元素 |
| `xb.fill(selector, value)`、`xb.type(selector, text)`、`xb.select(selector, value)` | 填写表单 |
| `xb.press(selector, key)`、`xb.check(selector)`、`xb.uncheck(selector)` | 按键与勾选 |
| `xb.wait(selector, { timeout })` | 等待元素，超时会抛出错误 |
| `xb.scroll(800)`、`xb.mouse(action, x, y)` | 滚动与鼠标操作 |
| `xb.snapshot()` | 默认返回带有元素引用的紧凑文本，传 `{ structured: true }` 获取结构化结果 |
| `xb.screenshot('page.png')` | 保存截图，返回输出路径、格式和大小 |
| `xb.setViewport(width, height)` | 设置视口 |
| `xb.fetch(url, options)` | 从页面环境发送请求，遵循页面权限和浏览器规则 |
| `xb.pages()`、`xb.page(index)`、`xb.newPage(url)` | 列出标签页、获取句柄或打开新页 |
| `xb.cli('tab list')` | 运行一条完整的 xbrowser 命令，也可调用已安装的插件 |
| `xb.help()` | 把脚本内可用的方法说明写入标准错误 |

## 多个标签页 {#tabs}

下面的代码可以保存为 `collect.js`。只关闭脚本自己创建的标签页。

```js
const pages = []
try {
  for (const url of ['https://example.com', 'https://example.org']) {
    pages.push(await xb.newPage(url))
  }
  return await Promise.all(pages.map(async page => ({
    url: await page.url(),
    title: await page.title()
  })))
} finally {
  for (const page of pages) await page.close()
}
```

如果要读取不同页面的数据，保留对应标签页的句柄。关闭页面会改变后续标签页的索引。已经关闭的句柄无法再用，`xb.cli` 只在会话级别提供。

## 错误处理与限制 {#limits}

- 每次调用都加 `await`。单步失败会抛出错误，未捕获的异常会使程序以非零状态退出。
- `--timeout` 指定整段脚本的毫秒数，默认 300000。`--max-steps` 限制调用步数，默认 1000。达到限制后应终止循环。
- `--json` 输出包含 `success`、`data`、`error` 和 `meta`。超长文本可能只显示预览，按提示查看完整文件。
- 脚本具有本机用户的权限，请先检查来源。避免将不可信的网页文字拼进可执行脚本。
