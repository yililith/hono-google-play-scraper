// 引入 Hono 框架核心类
import { Hono } from 'hono';
// 引入 Google Play 爬虫默认导出对象
import gplay from '@mradex77/google-play-scraper';
// 引入接口列表与枚举参数可选值常量
import { endpoints } from './constants/endpoints';
import { enumOptions } from './constants/enums';
// 引入各接口专属的请求参数校验结构
import { appRequestSchema } from './schemas/app';
import { appsRequestSchema } from './schemas/apps';
import { availabilityRequestSchema } from './schemas/availability';
import { categoriesRequestSchema } from './schemas/categories';
import { dataSafetyRequestSchema } from './schemas/dataSafety';
import { developerRequestSchema } from './schemas/developer';
import { endpointsRequestSchema } from './schemas/endpoints';
import { enumsRequestSchema } from './schemas/enums';
import { listRequestSchema } from './schemas/list';
import { permissionsRequestSchema } from './schemas/permissions';
import { reviewsAllRequestSchema, reviewsRequestSchema } from './schemas/reviews';
import { searchRequestSchema } from './schemas/search';
import { similarRequestSchema } from './schemas/similar';
import { suggestRequestSchema } from './schemas/suggest';
// 引入通用的 POST 接口处理器
import { createPostHandler } from './handlers/postHandler';
// 引入认证中间件
import { auth } from './middleware/auth';
// 引入 404 与全局异常处理中间件
import { errorHandler, notFoundHandler } from './middleware/error';
// 引入仅允许 POST 请求的中间件
import { postOnly } from './middleware/postOnly';
// 引入 apps 结果的序列化工具
import { serializeAppsEntries } from './utils/serialize';

// 创建 Hono 应用实例
const app = new Hono();

// 所有 /api 接口统一经过认证中间件（当前暂时全部放行）
app.use('/api/*', auth);

// 所有 /api 接口默认只允许 POST 请求
app.use('/api/*', postOnly);

/**
 * POST /api/app
 * 获取单个应用的完整详情。
 * 请求参数：appId（必填），以及通用参数 lang、country、throttle、requestOptions。
 * 返回数据：App 应用详情对象。
 */
app.post(
  '/api/app',
  // 创建应用详情接口处理器
  createPostHandler('app', appRequestSchema, (options) => gplay.app(options)),
);

/**
 * POST /api/apps
 * 批量获取多个应用的完整详情，单个应用失败不会导致整个请求失败。
 * 请求参数：appIds（必填，1-250 个）、concurrency（1-20），以及通用参数。
 * 返回数据：AppsEntry 数组，失败条目的 error 已转换为可序列化对象。
 */
app.post(
  '/api/apps',
  // 创建批量应用详情接口处理器
  createPostHandler('apps', appsRequestSchema, async (options) => {
    // 调用爬虫库批量获取应用详情
    const entries = await gplay.apps(options);
    // 转换失败条目中的错误实例后返回
    return serializeAppsEntries(entries);
  }),
);

/**
 * POST /api/availability
 * 查询应用在指定国家/地区的上架情况。
 * 请求参数：appId（必填）、countries（必填，1-50 个且不可重复）、lang、concurrency、throttle、requestOptions。
 * 返回数据：AvailabilityResult 对象，按国家/地区返回 available、unavailable 或 error 状态。
 */
app.post(
  '/api/availability',
  // 创建上架地区查询接口处理器
  createPostHandler('availability', availabilityRequestSchema, (options) =>
    gplay.availability(options),
  ),
);

/**
 * POST /api/search
 * 按关键词搜索 Google Play 应用。
 * 请求参数：term（必填）、num（1-250）、price（all/free/paid）、fullDetail，以及通用参数。
 * 返回数据：SearchResult 数组；fullDetail 为 true 时返回 App 数组。
 */
app.post(
  '/api/search',
  // 创建应用搜索接口处理器
  createPostHandler('search', searchRequestSchema, (options) => gplay.search(options)),
);

/**
 * POST /api/suggest
 * 根据部分关键词获取搜索补全建议。
 * 请求参数：term（必填），以及通用参数。
 * 返回数据：最多 5 条搜索建议组成的 string 数组。
 */
app.post(
  '/api/suggest',
  // 创建搜索建议接口处理器
  createPostHandler('suggest', suggestRequestSchema, (options) => gplay.suggest(options)),
);

/**
 * POST /api/list
 * 获取指定榜单、分类和年龄分级的应用列表。
 * 请求参数：collection、category、age、num、fullDetail，以及通用参数。
 * 返回数据：ListItem 数组；fullDetail 为 true 时返回 App 数组。
 */
app.post(
  '/api/list',
  // 创建榜单列表接口处理器
  createPostHandler('list', listRequestSchema, (options) => gplay.list(options)),
);

/**
 * POST /api/developer
 * 获取指定开发者发布的其他应用。
 * 请求参数：devId（必填，开发者 ID 或名称）、num、fullDetail，以及通用参数。
 * 返回数据：DeveloperApp 数组；fullDetail 为 true 时返回 App 数组。
 */
app.post(
  '/api/developer',
  // 创建开发者应用查询接口处理器
  createPostHandler('developer', developerRequestSchema, (options) => gplay.developer(options)),
);

/**
 * POST /api/similar
 * 获取与指定应用相似的其他应用。
 * 请求参数：appId（必填）、fullDetail，以及通用参数。
 * 返回数据：SimilarApp 数组；fullDetail 为 true 时返回 App 数组。
 */
app.post(
  '/api/similar',
  // 创建相似应用查询接口处理器
  createPostHandler('similar', similarRequestSchema, (options) => gplay.similar(options)),
);

/**
 * POST /api/reviews
 * 获取指定应用的用户评论，支持排序、星级、设备和分页筛选。
 * 请求参数：appId（必填）、sort、num、paginate、nextPaginationToken、score、device、pageSize，以及通用参数。
 * 返回数据：ReviewsResult 对象，包含 data 评论数组和 nextPaginationToken 分页令牌。
 */
app.post(
  '/api/reviews',
  // 创建评论查询接口处理器
  createPostHandler('reviews', reviewsRequestSchema, (options) => gplay.reviews(options)),
);

/**
 * POST /api/reviews-all
 * 拉取指定应用的全部评论或指定数量上限的评论。
 * 请求参数：appId（必填）、sort、nextPaginationToken、score、device、pageSize、maxReviews，以及通用参数。
 * 返回数据：Review 评论数组。
 */
app.post(
  '/api/reviews-all',
  // 创建全量评论查询接口处理器
  createPostHandler('reviews-all', reviewsAllRequestSchema, (options) => gplay.reviewsAll(options)),
);

/**
 * POST /api/permissions
 * 获取指定应用申请的权限列表。
 * 请求参数：appId（必填）、short、lang、country、throttle、requestOptions。
 * 返回数据：AppPermission 数组；short 为 true 时返回权限名称 string 数组。
 */
app.post(
  '/api/permissions',
  // 创建应用权限查询接口处理器
  createPostHandler('permissions', permissionsRequestSchema, (options) =>
    gplay.permissions(options),
  ),
);

/**
 * POST /api/data-safety
 * 获取指定应用的数据安全报告。
 * 请求参数：appId（必填），以及通用参数。
 * 返回数据：DataSafety 数据安全报告对象。
 */
app.post(
  '/api/data-safety',
  // 创建数据安全报告查询接口处理器
  createPostHandler('data-safety', dataSafetyRequestSchema, (options) => gplay.dataSafety(options)),
);

/**
 * POST /api/categories
 * 获取 Google Play 的分类 ID 列表。
 * 请求参数：throttle、requestOptions（均可省略，空对象或空请求体即可）。
 * 返回数据：分类 ID 组成的 string 数组。
 */
app.post(
  '/api/categories',
  // 创建分类列表查询接口处理器
  createPostHandler('categories', categoriesRequestSchema, (options) => gplay.categories(options)),
);

/**
 * POST /api/endpoints
 * 接口说明：列出当前服务提供的全部接口信息，便于调用方查看可用接口。
 * 请求方式：POST。
 * 请求参数：无（请求体可为空对象 {} 或空请求体）。
 * 返回数据：接口信息数组，每项包含：
 *   - method：请求方式，固定为 POST；
 *   - path：接口路径；
 *   - description：接口中文说明。
 */
app.post(
  '/api/endpoints',
  // 创建接口列表查询接口处理器，校验空请求体后返回接口元信息
  createPostHandler('endpoints', endpointsRequestSchema, async () => {
    // 返回全部接口的元信息列表
    return endpoints;
  }),
);

/**
 * POST /api/enums
 * 接口说明：返回所有请求参数中枚举类型的可选值，便于调用方动态获取合法参数。
 * 请求方式：POST。
 * 请求参数：无（请求体可为空对象 {} 或空请求体）。
 * 返回数据：枚举参数名到可选值数组的映射对象，包含：
 *   - price：搜索接口的价格筛选可选值；
 *   - collection：榜单列表接口的榜单类型可选值；
 *   - category：榜单列表接口的应用分类可选值；
 *   - age：榜单列表接口的年龄分级可选值；
 *   - sort：评论接口的排序方式可选值；
 *   - device：评论接口的设备类型可选值；
 *   - score：评论接口的星级筛选可选值。
 */
app.post(
  '/api/enums',
  // 创建枚举参数可选值查询接口处理器，校验空请求体后返回枚举选项
  createPostHandler('enums', enumsRequestSchema, async () => {
    // 返回所有枚举参数的可选值映射
    return enumOptions;
  }),
);

// 注册未匹配路由的 404 处理函数
app.notFound(notFoundHandler);

// 注册全局异常兜底处理函数
app.onError(errorHandler);

// 导出 Hono 应用作为 Cloudflare Workers 的默认入口
export default app;
