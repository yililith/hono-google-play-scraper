// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入通用参数校验结构
import { commonOptionsShape } from './common';

// POST /api/suggest 的请求参数校验规则
export const suggestRequestSchema = z.strictObject({
  // 搜索关键词前缀（必填）
  term: z.string().min(1),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
