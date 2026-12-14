// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入爬虫库提供的排序和设备类型常量
import { device, sort } from '@mradex77/google-play-scraper';
// 引入通用参数校验结构与枚举转换工具
import { appIdSchema, commonOptionsShape, enumValues } from './common';

// 评论排序方式校验规则：1 为最有帮助、2 为最新、3 为评分
const reviewSortSchema = z.union([
  z.literal(sort.NEWEST),
  z.literal(sort.RATING),
  z.literal(sort.HELPFULNESS),
]);

// 评论星级校验规则：1 到 5 星
const reviewScoreSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

// 评论分页令牌校验规则：只允许 Base64 字符
const paginationTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_\-+/=]*$/, 'must be a valid base64 pagination token');

// 评论单页大小校验规则：1 到 4500
const reviewPageSizeSchema = z.number().int().min(1).max(4500);

// 评论设备类型校验规则
const reviewDeviceSchema = z.enum(enumValues(device)).optional();

// POST /api/reviews 的请求参数校验规则
export const reviewsRequestSchema = z.strictObject({
  // 应用包名（必填）
  appId: appIdSchema,
  // 评论排序方式
  sort: reviewSortSchema.optional(),
  // 获取评论数量（至少 1）
  num: z.number().int().min(1).optional(),
  // 是否只获取单页并返回分页令牌
  paginate: z.boolean().optional(),
  // 上一页返回的分页令牌
  nextPaginationToken: paginationTokenSchema.optional(),
  // 星级筛选（1 到 5）
  score: reviewScoreSchema.optional(),
  // 设备类型筛选
  device: reviewDeviceSchema,
  // 单次请求的最大评论数量（1 到 4500）
  pageSize: reviewPageSizeSchema.optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});

// POST /api/reviews-all 的请求参数校验规则
export const reviewsAllRequestSchema = z.strictObject({
  // 应用包名（必填）
  appId: appIdSchema,
  // 评论排序方式
  sort: reviewSortSchema.optional(),
  // 上一页返回的分页令牌
  nextPaginationToken: paginationTokenSchema.optional(),
  // 星级筛选（1 到 5）
  score: reviewScoreSchema.optional(),
  // 设备类型筛选
  device: reviewDeviceSchema,
  // 单次请求的最大评论数量（1 到 4500）
  pageSize: reviewPageSizeSchema.optional(),
  // 最多拉取的评论总数（至少 1）
  maxReviews: z.number().int().min(1).optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
