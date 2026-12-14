// 引入 Hono 请求上下文类型
import type { Context } from 'hono';
// 引入 Zod 的校验结构类型
import type { ZodType } from 'zod';
// 引入爬虫库的参数验证错误
import { ValidationError } from '@mradex77/google-play-scraper';
// 引入自定义请求错误类
import { BadRequestError } from './errors';

// JSON 对象类型：表示请求体解析后的键值对象
export type JsonObject = Record<string, unknown>;

// 读取并解析请求体中的 JSON 参数
export async function readBody(c: Context): Promise<JsonObject> {
  // 获取原始请求体文本
  const raw = await c.req.text();
  // 空请求体视为空参数对象（例如 categories 接口）
  if (raw.trim() === '') return {};

  // 保存 JSON 解析后的结果
  let parsed: unknown;
  try {
    // 尝试将请求体文本解析为 JSON
    parsed = JSON.parse(raw);
  } catch {
    // JSON 语法非法时抛出请求错误
    throw new BadRequestError('Request body must be valid JSON');
  }

  // 校验请求体必须是 JSON 对象，而非数组或基础类型
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    // 请求体不是对象时抛出请求错误
    throw new BadRequestError('Request body must be a JSON object');
  }

  // 返回解析后的参数对象
  return parsed as JsonObject;
}

// 按指定接口的参数校验规则解析请求体，校验失败时抛出参数验证错误
export function parseBody<T>(method: string, schema: ZodType<T>, body: JsonObject): T {
  // 使用当前接口的校验结构安全解析请求参数
  const parsed = schema.safeParse(body);
  // 校验失败时汇总全部字段错误并抛出验证错误
  if (!parsed.success) {
    // 拼接每个错误字段的路径和原因
    const details = parsed.error.issues
      .map((issue) =>
        issue.path.length > 0 ? `${issue.path.join('.')}: ${issue.message}` : issue.message,
      )
      .join('; ');
    // 抛出爬虫库的参数验证错误，由统一错误处理返回 400
    throw new ValidationError(`${method}: ${details}`);
  }
  // 返回校验通过后的参数对象
  return parsed.data;
}
