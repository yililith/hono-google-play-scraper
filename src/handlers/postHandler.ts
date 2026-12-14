// 引入 Hono 请求上下文类型
import type { Context } from 'hono';
// 引入 Hono 的 JSON 值类型
import type { JSONValue } from 'hono/utils/types';
// 引入 Zod 的校验结构类型
import type { ZodType } from 'zod';
// 引入爬虫库业务错误基类
import { GooglePlayError } from '@mradex77/google-play-scraper';
// 引入错误处理相关工具
import { BadRequestError, serializeError, statusForError } from '../utils/errors';
// 引入请求体解析与参数校验工具
import { parseBody, readBody } from '../utils/request';

// 创建指定接口的 POST 处理器：解析请求体、校验参数、调用爬虫方法并统一处理响应
export function createPostHandler<T>(
  // 接口对应的方法名称，用于参数校验错误提示
  method: string,
  // 当前接口专属的请求参数校验结构
  schema: ZodType<T>,
  // 实际调用爬虫库的业务函数
  execute: (options: T) => Promise<unknown>,
) {
  // 返回 Hono 路由处理函数
  return async (c: Context) => {
    try {
      // 解析请求体中的 JSON 参数
      const body = await readBody(c);
      // 按当前接口的参数规则校验并整理参数
      const options = parseBody(method, schema, body);
      // 调用当前接口对应的爬虫方法
      const result = await execute(options);
      // 返回统一成功响应结构
      return c.json({ success: true, data: result as JSONValue }, 200);
    } catch (error) {
      // 捕获到的错误为请求体错误或爬虫库业务错误时返回详细错误
      if (error instanceof BadRequestError || error instanceof GooglePlayError) {
        // 返回带错误类型和状态码的响应
        return c.json({ success: false, error: serializeError(error) }, statusForError(error));
      }
      // 记录未预期的内部错误
      console.error('Unexpected error', error);
      // 返回通用 500 错误，避免泄露内部细节
      return c.json(
        {
          success: false,
          error: { type: 'InternalError', message: 'Internal server error' },
        },
        500,
      );
    }
  };
}
