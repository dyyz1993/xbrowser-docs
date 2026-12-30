# 录制与回放

录制适合把一次已验证的操作保存为可检查的步骤。先在无账号的本机测试页或示例网站试跑，避免把敏感输入、个人信息和真实交易写入文件。

## 录制一个流程 {#recording}

```sh
xbrowser record start --session tour --url https://example.com
xbrowser record status --session tour
xbrowser click a --session tour
xbrowser record stop --session tour --output tour.yaml
```

在自己的测试页上，把 `a` 换成实际要操作的元素。需要人工操作时，先用 `xbrowser goto https://example.com --headed --session tour` 创建可见会话，再在同一会话开始录制。

`record stop` 会结束录制。使用 `--output` 指定要保留的文件，支持 JSON 和 YAML。未指定文件时，从响应中的 `output` 查看保存位置。

## 检查录制内容 {#inspection}

```sh
xbrowser record summary --session tour
xbrowser extract tour.yaml
xbrowser filter tour.yaml filtered.yaml --exclude scroll
```

摘要用于定位关键动作。过滤时把结果写到新文件，保留原记录。需要排除多类事件时可传 `--exclude scroll,navigation`。如果后续步骤依赖页面跳转或滚动触发的加载，请先确认过滤不会改变流程。

## 回放 {#playback}

```sh
xbrowser replay tour.yaml
xbrowser replay tour.yaml --slow-mo 100
```

脚本可能再次触发页面上的实际操作。首次回放请检查录制文件中的网址、输入值、提交和删除动作。回放报错时，把失败步骤的选择器与当前 `snapshot` 对照。优先等待页面出现可观察的结果，`--slow-mo` 只用于观察执行过程。

## 导出脚本 {#conversion}

根据后续维护方式选择一种格式。扩展名决定导出类型。

```sh
xbrowser convert tour.yaml replay.sh
xbrowser convert tour.yaml replay.js
xbrowser convert tour.yaml replay.py
```

Shell 脚本需要 xbrowser。JavaScript 和 Python 脚本使用 Playwright，请在目标环境安装相应依赖。提交代码前先检查生成内容，并把真实账号信息、文件绝对路径和易失选择器移出脚本。

## 结束会话 {#cleanup}

```sh
xbrowser session close --session tour
```

已知的固定步骤可以直接用[命令链](./chains)保存。遇到分页、重试和条件判断时，参考[脚本与循环](./code)。
