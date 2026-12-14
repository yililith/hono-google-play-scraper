// 引入 Zod 用于构建请求参数校验结构
import { z } from 'zod';

// POST /api/endpoints 的请求参数校验规则：不接受任何参数，空请求体通过，传入多余字段会校验失败
export const endpointsRequestSchema = z.strictObject({});
