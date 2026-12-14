# hono-google-play-scraper

基于 [Hono](https://hono.dev) + Cloudflare Workers 的 TypeScript 服务，对 [`@mradex77/google-play-scraper`](https://www.npmjs.com/package/@mradex77/google-play-scraper) 的全部查询方法进行了封装。

所有接口统一使用 **POST** 请求方式，所有参数均通过 JSON 请求体（body）传递。

## 开发

```sh
pnpm install
pnpm dev        # 本地启动 Cloudflare Workers 开发服务器
pnpm dev:node   # 使用 Node.js 启动本地测试服务（监听变动）
pnpm start:node # 使用 Node.js 启动本地测试服务（PORT 可指定端口，默认 8787）
pnpm typecheck  # TypeScript 类型检查
pnpm deploy     # 部署到 Cloudflare Workers
```

## 认证

所有 `/api/*` 接口都会先经过认证中间件 [src/middleware/auth.ts](src/middleware/auth.ts)，该中间件在 [src/index.ts](src/index.ts) 中通过 `app.use('/api/*', auth)` 挂载。

当前认证中间件为占位实现：**暂不校验任何凭证，直接放行所有请求**，预留后续扩展认证逻辑。

- 当前状态：无需携带 `Authorization`、API Key 等请求头即可访问所有接口。
- 后续扩展：可在 `src/middleware/auth.ts` 中校验 `Authorization` 请求头或 API Key，校验失败时返回统一错误结构，例如：

```json
{
  "success": false,
  "error": {
    "type": "Unauthorized",
    "message": "Unauthorized"
  }
}
```

### 认证相关 curl 示例

```sh
# 1. 当前无需认证头，直接调用接口（占位中间件直接放行）
curl -X POST http://localhost:8787/api/categories \
  -H 'Content-Type: application/json' \
  -d '{}'

# 2. 携带 Bearer Token 调用（当前占位中间件不校验，同样直接放行）
curl -X POST http://localhost:8787/api/categories \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer test-token' \
  -d '{}'

# 3. 携带 API Key 请求头调用（当前占位中间件不校验，同样直接放行）
curl -X POST http://localhost:8787/api/categories \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: test-api-key' \
  -d '{}'

# 4. 带认证头调用业务接口示例
curl -X POST http://localhost:8787/api/app \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer test-token' \
  -d '{"appId":"com.google.android.apps.translate","lang":"en","country":"us"}'

# 5. 批量应用接口带认证头示例
curl -X POST http://localhost:8787/api/apps \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer test-token' \
  -d '{"appIds":["com.whatsapp","com.spotify.music"],"concurrency":5}'

# 6. 当前使用错误凭证仍会放行（返回 200），启用认证后此类请求可返回 401 Unauthorized
curl -X POST http://localhost:8787/api/categories \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer invalid-token' \
  -d '{}'
```

> 后续启用认证后，调用方只需在每次请求头中携带凭证，例如：`-H 'Authorization: Bearer <token>'` 或 `-H 'X-API-Key: <api-key>'`。

## 接口

每个方法都对应一个独立接口：`POST /api/<method>`，请求体为 JSON（`Content-Type: application/json`）。
每个接口使用独立的 Zod 参数结构校验专属参数，类型错误、缺少必填参数或传入未定义的字段都会返回 400。

| 接口路径                | 说明                         | 必填参数                                 | 可选参数（方法专属）                                                                 |
| ----------------------- | ---------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| `POST /api/app`         | 应用详情                     | `appId`                                  | -                                                                                    |
| `POST /api/apps`        | 批量获取应用详情             | `appIds: string[]`（1-250）              | `concurrency`                                                                        |
| `POST /api/availability`| 查询应用上架国家/地区        | `appId`, `countries: string[]`（1-50）   | `concurrency`                                                                        |
| `POST /api/search`      | 搜索应用                     | `term`                                   | `num`, `price` (`all`/`free`/`paid`), `fullDetail`                                   |
| `POST /api/suggest`     | 搜索建议                     | `term`                                   | -                                                                                    |
| `POST /api/list`        | 榜单列表                     | -                                        | `collection`, `category`, `age`, `num`, `fullDetail`                                 |
| `POST /api/developer`   | 开发者的其他应用             | `devId`                                  | `num`, `fullDetail`                                                                  |
| `POST /api/similar`     | 相似应用                     | `appId`                                  | `fullDetail`                                                                         |
| `POST /api/reviews`     | 应用评论                     | `appId`                                  | `sort`, `num`, `paginate`, `nextPaginationToken`, `score`, `device`, `pageSize`      |
| `POST /api/reviews-all` | 拉取评论全部/指定上限        | `appId`                                  | `sort`, `nextPaginationToken`, `score`, `device`, `pageSize`, `maxReviews`           |
| `POST /api/permissions` | 应用权限                     | `appId`                                  | `short`                                                                              |
| `POST /api/data-safety` | 数据安全报告                 | `appId`                                  | -                                                                                    |
| `POST /api/categories`  | Google Play 分类列表         | -                                        | -                                                                                    |
| `POST /api/endpoints`   | 列出所有接口                 | -                                        | -                                                                                    |
| `POST /api/enums`       | 返回所有枚举参数可选值       | -                                        | -                                                                                    |

除 `availability`、`categories` 外，各接口均支持以下通用参数：

- `lang`（2-7 字符）、`country`（2 字符）、`throttle`（0-50）
- `requestOptions`：`{ headers?, timeoutMs?, retries? }`

`availability` 支持 `lang`、`throttle`、`requestOptions`；`categories` 仅支持 `throttle`、`requestOptions`。
`requestOptions.fetchImpl`、`requestOptions.signal`、`requestOptions.onRequest/onResponse/onRetry`、`onDegradation`、`onIntegrityEvent` 属于函数或运行时对象，无法通过 HTTP JSON 传递，传入会被参数校验拒绝。

### 所有接口 curl 示例

以下示例默认服务运行在 `http://localhost:8787`，所有接口均为 POST 请求。

```sh
# 1. 应用详情 POST /api/app
curl -X POST http://localhost:8787/api/app \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.google.android.apps.translate","lang":"en","country":"us"}'

# 2. 批量应用详情 POST /api/apps
curl -X POST http://localhost:8787/api/apps \
  -H 'Content-Type: application/json' \
  -d '{"appIds":["com.whatsapp","com.spotify.music"],"concurrency":5}'

# 3. 查询应用上架国家/地区 POST /api/availability
curl -X POST http://localhost:8787/api/availability \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.adex77.WhereAmI","countries":["us","pl","de","jp"],"concurrency":5}'

# 4. 搜索应用 POST /api/search
curl -X POST http://localhost:8787/api/search \
  -H 'Content-Type: application/json' \
  -d '{"term":"panda","num":5,"price":"free","fullDetail":false}'

# 5. 搜索建议 POST /api/suggest
curl -X POST http://localhost:8787/api/suggest \
  -H 'Content-Type: application/json' \
  -d '{"term":"pand","lang":"en","country":"us"}'

# 6. 榜单列表 POST /api/list
curl -X POST http://localhost:8787/api/list \
  -H 'Content-Type: application/json' \
  -d '{"collection":"TOP_FREE","category":"GAME","age":"AGE_RANGE1","num":10,"fullDetail":false}'

# 7. 开发者的其他应用 POST /api/developer
curl -X POST http://localhost:8787/api/developer \
  -H 'Content-Type: application/json' \
  -d '{"devId":"5700313618786177705","num":10,"fullDetail":false}'

# 8. 相似应用 POST /api/similar
curl -X POST http://localhost:8787/api/similar \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.google.android.apps.translate","fullDetail":false}'

# 9. 应用评论 POST /api/reviews
curl -X POST http://localhost:8787/api/reviews \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.whatsapp","sort":2,"num":20,"paginate":true,"score":1,"device":"tablet","pageSize":150}'

# 10. 全量/限制数量评论 POST /api/reviews-all
curl -X POST http://localhost:8787/api/reviews-all \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.whatsapp","sort":2,"maxReviews":100,"device":"mobile"}'

# 11. 应用权限 POST /api/permissions
curl -X POST http://localhost:8787/api/permissions \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.whatsapp","short":true}'

# 12. 数据安全报告 POST /api/data-safety
curl -X POST http://localhost:8787/api/data-safety \
  -H 'Content-Type: application/json' \
  -d '{"appId":"com.google.android.apps.translate","lang":"en","country":"us"}'

# 13. 分类列表 POST /api/categories（可传 throttle、requestOptions）
curl -X POST http://localhost:8787/api/categories \
  -H 'Content-Type: application/json' \
  -d '{"requestOptions":{"timeoutMs":15000,"retries":3}}'

# 14. 列出所有接口 POST /api/endpoints
curl -X POST http://localhost:8787/api/endpoints \
  -H 'Content-Type: application/json' \
  -d '{}'

# 15. 所有枚举参数可选值 POST /api/enums
curl -X POST http://localhost:8787/api/enums \
  -H 'Content-Type: application/json' \
  -d '{}'
```

## 响应格式

成功（HTTP 200）：

```json
{
  "success": true,
  "data": {}
}
```

`apps` 中失败条目的 `error` 会被序列化为包含 `type`、`message` 等字段的对象，而不是空的 `Error` 实例。

失败：

```json
{
  "success": false,
  "error": {
    "type": "ValidationError",
    "message": "app: appId: ...",
    "status": 400,
    "url": "..."
  }
}
```

错误类型与状态码：

| 错误类型                                         | HTTP 状态码 |
| ------------------------------------------------ | ----------- |
| `BadRequestError`（非法 JSON / 非对象 body）     | 400         |
| `ValidationError`（参数校验失败）                | 400         |
| `BlockedError`（被 Google Play 拦截）            | 403         |
| `NotFoundError`（应用/资源不存在，或路由不存在） | 404         |
| `MethodNotAllowed`（非 POST 请求）               | 405         |
| `RateLimitError`（触发限流）                     | 429         |
| `ParseError` / `SpecError`（解析失败）           | 502         |
| `HttpError`（上游状态码在 400-599 时透传，否则） | 透传 / 502  |
| 其他内部错误                                     | 500         |
