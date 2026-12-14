// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入通用参数校验结构
import { commonOptionsShape } from './common';

// POST /api/search 的请求参数校验规则
export const searchRequestSchema = z.strictObject({
  // 搜索关键词（必填）
  term: z.string().min(1),
  // 返回结果数量（1 到 250）
  num: z.number().int().min(1).max(250).optional(),
  // 价格筛选条件
  price: z.enum(['all', 'free', 'paid']).optional(),
  // 是否返回完整应用详情
  fullDetail: z.boolean().optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
