# HTTP 服务

在需要跨语言访问时，用 `xbrowser serve` 启动独立的 HTTP 服务。它拥有自己的浏览器会话。这里的 `/api/v1` 用于操控浏览器，[插件市场上传接口](/plugins/publish-guide#api)由另一个服务提供。

## 本机启动 {#start}

在两个终端里配置同一个私密的 `XBROWSER_SERVER_TOKEN`，只允许受信任的客户端使用。不要在仓库中保存令牌。以下示例使用 9230，避开 CLI 后台进程常用的 9224 端口。

```sh
xbrowser serve --host 127.0.0.1 --port 9230
```

服务默认绑定回环地址。健康检查不要求令牌。配置令牌后，其他接口需要携带 `Authorization: Bearer …`。远程接入需要独立的访问控制和加密传输，请不要把这个命令接口直接暴露到公网。

## 操作一个页面 {#example}

在另一个终端执行以下请求。只要服务进程还在，后续请求就能通过同一个 `session` 继续操作页面。

```sh
base=http://127.0.0.1:9230/api/v1
curl --fail-with-body "$base/health"

curl --fail-with-body "$base/sessions" \
  -H "Authorization: Bearer $XBROWSER_SERVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"report","url":"https://example.com"}'

curl --fail-with-body "$base/exec" \
  -H "Authorization: Bearer $XBROWSER_SERVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"session":"report","command":"title","params":{}}'

curl --fail-with-body "$base/chain" \
  -H "Authorization: Bearer $XBROWSER_SERVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"session":"report","chain":"title && text --selector h1"}'

curl --fail-with-body -X DELETE "$base/sessions/report" \
  -H "Authorization: Bearer $XBROWSER_SERVER_TOKEN"
```

HTTP 200 表示已得到执行结果，仍需读取 `success`。单条命令的数据在 `data`，链式调用的结果在 `steps`。新建会话返回 201，重复创建同名会话返回 409。

## 接口一览 {#routes}

所有路径都相对于 `/api/v1`。

| 请求 | 用途 |
| --- | --- |
| `GET /health` | 返回状态与时间戳 |
| `GET /commands` | 查看命令名称、描述和作用域 |
| `GET /sessions` | 查看服务持有的会话 |
| `POST /sessions` | 传 `name`，可附带 `url` 和 `cdpEndpoint` |
| `DELETE /sessions/:name` | 按名称关闭会话 |
| `POST /exec` | 传 `command`、`params`、`session`，可附带 `cdpEndpoint` |
| `POST /chain` | 传 `chain` 和 `session`，可附带 `cdpEndpoint` |

## 常见错误 {#errors}

- 400 通常意味着请求缺少必需字段或正文不是 JSON 对象。
- 401 时检查两侧的令牌是否相同。403 时检查客户端来源和允许访问的来源设置。
- 404 时先查看 `/commands` 或 `/sessions`，确认命令和会话名。
- 端口被占用时换用空闲端口，并同步修改客户端的 `base`。
