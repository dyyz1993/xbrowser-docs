# 网站检查与内容插件

先明确任务。检查自己网站的搜索引擎配置可以使用 `seo`。需要在已有账号中准备草稿时，安装对应的站点插件。执行前从[市场](https://xbrowser.dev/zh/marketplace)确认可用版本。

## 检查自己的网站 {#audit}

```sh
xbrowser plugin info seo
xbrowser plugin install seo
xbrowser plugin schema seo check --json
xbrowser seo check --domain example.com --json
xbrowser seo analyze --url https://example.com --json
```

把示例地址换成你管理的域名。`check` 接受不带协议的域名，检查 robots.txt、站点地图等配置。`analyze` 接受完整 URL，用于查看页面因素。外部服务、请求频率限制和页面渲染方式会影响结果。

无需插件也可用 `xbrowser "goto https://example.com && title && health" --json` 检查单页。

## 选择站点插件 {#platforms}

| 站点 | 标识 | 可以先查的命令 |
| --- | --- | --- |
| WordPress.com | `wordpress` | `draft`、`create-page` |
| Blogger | `blogger` | `draft`、`create-blog` |
| Medium | `medium` | `draft`、`import` |
| 掘金 | `juejin` | `draft`、`fetch-articles` |
| GitHub | `github` | `get-profile` |

```sh
xbrowser plugin install wordpress
xbrowser plugin schema wordpress draft --json
```

请先确认 `title`、`content` 等参数的含义和所需的登录状态。站点命令可能要求正文内容、文件路径或不同格式的参数，直接查看对应版本的 `schema` 最准确。

## 操作前检查 {#review}

使用你管理的账号，并遵守平台规则。先在草稿中验证格式和图片，检查目标站点、账号、公开范围和正文链接。发布等会改变外部状态的操作需要明确确认。遇到页面或登录状态变化时，先核对已有结果，避免重复提交。

相关内容见[外链检查](./backlinks-guide)和[插件更新与卸载](./using-plugins#update)。
