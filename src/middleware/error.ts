// 引入 Hono 的全局异常处理和 404 处理函数类型
import type { ErrorHandler, NotFoundHandler } from 'hono';

// 未匹配到任何路由时的 404 处理函数
export const notFoundHandler: NotFoundHandler = (c) =>
  // 返回 JSON 格式的 404 响应
  c.json({ success: false, error: { type: 'NotFound', message: 'Not Found' } }, 404);

// 全局异常兜底处理函数，防止未捕获异常直接中断服务
export const errorHandler: ErrorHandler = (error, c) => {
  // 输出未处理异常日志
  console.error('Unhandled error', error);
  // 返回通用 500 错误响应
  return c.json(
    { success: false, error: { type: 'InternalError', message: 'Internal server error' } },
    500,
  );
};
