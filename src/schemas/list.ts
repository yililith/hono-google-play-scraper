// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入爬虫库提供的分类、榜单和年龄分级常量
import { age, category, collection } from '@mradex77/google-play-scraper';
// 引入通用参数校验结构与枚举转换工具
import { commonOptionsShape, enumValues } from './common';

// POST /api/list 的请求参数校验规则
export const listRequestSchema = z.strictObject({
  // 榜单类型
  collection: z.enum(enumValues(collection)).optional(),
  // 应用分类
  category: z.enum(enumValues(category)).optional(),
  // 年龄分级
  age: z.enum(enumValues(age)).optional(),
  // 返回结果数量（至少 1）
  num: z.number().int().min(1).optional(),
  // 是否返回完整应用详情
  fullDetail: z.boolean().optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
