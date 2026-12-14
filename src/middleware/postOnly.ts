// 引入 Hono 中间件处理函数类型
import type { MiddlewareHandler } from 'hono';

// /api 接口的请求方法限制中间件：只允许 POST 请求
export const postOnly: MiddlewareHandler = async (c, next) => {
  // 非 POST 请求直接返回 405 响应
  if (c.req.method !== 'POST') {
    // 返回方法不允许的错误响应
    return c.json(
      {
        success: false,
        error: { type: 'MethodNotAllowed', message: 'Only POST requests are allowed' },
      },
      405,
    );
  }
  // POST 请求继续执行后续路由处理
  await next();
};
