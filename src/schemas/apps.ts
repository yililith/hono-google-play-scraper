// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入通用参数校验结构
import { commonOptionsShape } from './common';

// POST /api/apps 的请求参数校验规则
export const appsRequestSchema = z.strictObject({
  // 待查询的应用包名列表（1 到 250 个，单个不能为空字符串）
  appIds: z.array(z.string().min(1)).min(1).max(250),
  // 并发查询数量（1 到 20）
  concurrency: z.number().int().min(1).max(20).optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
