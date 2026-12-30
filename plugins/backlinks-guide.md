# 外链检查

从自己的网站和已公开的引用开始。先检查页面是否可访问、链接是否仍指向正确内容，再决定是否需要更正。`seo` 插件的 `backlinks` 命令提供站点目录，无法替代搜索引擎的真实引用报告。

## 查找入口 {#directory}

```sh
xbrowser plugin install seo
xbrowser plugin schema seo backlinks --json
xbrowser seo backlinks --search github --json
```

支持的分类和参数以当前版本的 `schema` 为准。目录里的链接可能过期，请核对目标站点的最新规则。

## 核对一个公开页面 {#inspect}

下面读取页面标题与链接，返回结构化数据。将 `example.com` 换成要核对的公开页面或自己的测试页面。

```sh
xbrowser goto https://example.com --session links
xbrowser code "return await xb.eval(() => Array.from(document.links, a => ({ text: a.innerText, href: a.href, rel: a.rel })))" --session links --json
xbrowser session close --session links
```

检查链接目标、锚文本、`rel` 属性及是否需要重定向。对没有公开引用或使用客户端渲染的页面，结果可能为空。必要时用 `snapshot` 或截图核对页面实际状态。

## 记录与复查 {#review}

保留来源 URL、目标 URL、检查日期和发现的问题。用站点所有者工具确认真实流量与收录情况。修复自己站点上的失效链接后重新检查。需要第三方更正时，请通过对方公开提供的反馈渠道说明情况。

如果要检查站点地图、robots.txt 或页面结构，请看[网站检查与内容插件](./seo-plugins)。
