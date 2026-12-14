// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入限流和请求选项校验规则
import { requestOptionsSchema, throttleSchema } from './common';

// POST /api/categories 的请求参数校验规则
export const categoriesRequestSchema = z.strictObject({
  // 单次调用的限流速率
  throttle: throttleSchema.optional(),
  // HTTP 请求选项
  requestOptions: requestOptionsSchema.optional(),
});
