// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入通用参数校验结构
import { commonOptionsShape } from './common';

// POST /api/developer 的请求参数校验规则
export const developerRequestSchema = z.strictObject({
  // 开发者数字 ID 或开发者名称（必填）
  devId: z.string().min(1),
  // 返回结果数量（至少 1）
  num: z.number().int().min(1).optional(),
  // 是否返回完整应用详情
  fullDetail: z.boolean().optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
