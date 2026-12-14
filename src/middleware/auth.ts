// 引入 Hono 中间件处理函数类型
import type { MiddlewareHandler } from 'hono';

// 认证中间件：当前暂不校验身份，直接放行所有请求
export const auth: MiddlewareHandler = async (c, next) => {
  // 预留认证逻辑位置：后续可在此校验 Authorization、API Key 等凭证
  // 当前不做任何限制，直接放行请求继续执行后续中间件或路由
  await next();
};
