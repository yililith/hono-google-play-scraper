// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入公共参数与校验规则
import {
  appIdSchema,
  countryCodeSchema,
  langSchema,
  requestOptionsSchema,
  throttleSchema,
} from './common';

// 可用国家/地区列表校验规则：1 到 50 个且忽略大小写后不能重复
const countriesSchema = z
  .array(countryCodeSchema)
  .min(1)
  .max(50)
  .refine(
    // 校验国家/地区代码在忽略大小写后是否唯一
    (countries) => new Set(countries.map((code) => code.toLowerCase())).size === countries.length,
    'country codes must be unique ignoring case',
  );

// POST /api/availability 的请求参数校验规则
export const availabilityRequestSchema = z.strictObject({
  // 应用包名（必填）
  appId: appIdSchema,
  // 待检测的国家/地区代码列表（必填）
  countries: countriesSchema,
  // 语言代码
  lang: langSchema.optional(),
  // 并发探测数量（1 到 20）
  concurrency: z.number().int().min(1).max(20).optional(),
  // 单次调用的限流速率
  throttle: throttleSchema.optional(),
  // HTTP 请求选项
  requestOptions: requestOptionsSchema.optional(),
});
