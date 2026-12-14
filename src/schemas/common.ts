// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';

// 从常量对象中提取所有值，并保留字面量联合类型供 Zod 枚举使用
export function enumValues<T extends Record<string, string>>(
  values: T,
): [T[keyof T], ...T[keyof T][]] {
  // 将对象的值列表断言为非空元组
  return Object.values(values) as [T[keyof T], ...T[keyof T][]];
}

// 应用包名校验规则：字符串长度不超过 255
export const appIdSchema = z
  .string()
  .max(255, 'must be at most 255 characters')
  // 应用包名必须符合 Android package name 格式
  .regex(
    /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/,
    'must be an Android package name: two or more dot separated segments, each starting with a letter and using only letters, digits, and underscores',
  );

// 语言代码校验规则：长度 2 到 7 个字符
export const langSchema = z.string().min(2).max(7);

// 国家/地区代码校验规则：长度为 2 个字符
export const countrySchema = z.string().length(2);

// 可用国家/地区代码校验规则：由 2 个字母组成
export const countryCodeSchema = z.string().regex(/^[a-z]{2}$/i, 'must be a two-letter country code');

// 限流速率校验规则：大于 0 且不超过 50 请求/秒
export const throttleSchema = z.number().positive().lte(50);

// HTTP 请求选项校验规则：仅允许可通过 JSON 传递的字段
export const requestOptionsSchema = z.strictObject({
  // 自定义请求头
  headers: z.record(z.string(), z.string()).optional(),
  // 单次请求超时时间（毫秒）
  timeoutMs: z.number().int().positive().max(120000).optional(),
  // 请求失败后的重试次数
  retries: z.number().int().min(0).max(5).optional(),
});

// 多个方法共用的基础参数校验结构
export const commonOptionsShape = {
  // 语言代码
  lang: langSchema.optional(),
  // 国家/地区代码
  country: countrySchema.optional(),
  // 单次调用的限流速率
  throttle: throttleSchema.optional(),
  // HTTP 请求选项
  requestOptions: requestOptionsSchema.optional(),
};
