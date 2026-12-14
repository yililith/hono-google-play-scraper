// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';
// 引入通用参数校验结构与应用包名校验规则
import { appIdSchema, commonOptionsShape } from './common';

// POST /api/permissions 的请求参数校验规则
export const permissionsRequestSchema = z.strictObject({
  // 应用包名（必填）
  appId: appIdSchema,
  // 是否只返回常见权限名称数组
  short: z.boolean().optional(),
  // 合并通用参数校验字段
  ...commonOptionsShape,
});
