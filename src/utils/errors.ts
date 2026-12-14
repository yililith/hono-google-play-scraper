// 引入 Hono 可携带响应内容的状态码类型
import type { ContentfulStatusCode } from 'hono/utils/http-status';
// 引入爬虫库的全部错误类型
import {
  BlockedError,
  GooglePlayError,
  HttpError,
  NotFoundError,
  ParseError,
  RateLimitError,
  SpecError,
  ValidationError,
} from '@mradex77/google-play-scraper';

// 自定义请求错误类：表示客户端传入了非法请求体
export class BadRequestError extends Error {
  // 构造函数：保存错误消息并指定错误名称
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

// 序列化后的错误对象结构
export interface SerializedError {
  // 错误类型名称
  type: string;
  // 错误描述信息
  message: string;
  // HTTP 或上游状态码
  status?: number;
  // 请求失败时对应的地址
  url?: string;
  // 解析失败时对应的上下文
  context?: string;
  // 字段解析失败的详细列表
  failures?: SpecError['failures'];
}

// 将任意错误对象转换为可 JSON 序列化的结构
export function serializeError(error: unknown): SerializedError {
  // 处理包含字段级失败详情的解析错误
  if (error instanceof SpecError) {
    // 返回带解析上下文和失败字段的错误信息
    return {
      type: error.name,
      message: error.message,
      context: error.context,
      failures: error.failures,
    };
  }
  // 处理 HTTP 请求错误（包含其子类）
  if (error instanceof HttpError) {
    // 返回带状态码和请求地址的错误信息
    return { type: error.name, message: error.message, status: error.status, url: error.url };
  }
  // 处理爬虫库抛出的其他业务错误
  if (error instanceof GooglePlayError) {
    // 返回错误类型和消息
    return { type: error.name, message: error.message };
  }
  // 处理原生 Error 对象
  if (error instanceof Error) {
    // 返回错误名称和消息
    return { type: error.name || 'Error', message: error.message };
  }
  // 处理非 Error 类型的异常值
  return { type: 'Error', message: String(error) };
}

// 根据错误类型映射对应的 HTTP 状态码
export function statusForError(error: unknown): ContentfulStatusCode {
  // 请求体格式错误或参数校验失败返回 400
  if (error instanceof BadRequestError || error instanceof ValidationError) return 400;
  // 资源不存在返回 404
  if (error instanceof NotFoundError) return 404;
  // 触发限流返回 429
  if (error instanceof RateLimitError) return 429;
  // 被 Google Play 拦截返回 403
  if (error instanceof BlockedError) return 403;
  // 解析失败返回 502
  if (error instanceof ParseError) return 502;
  // 其他 HTTP 错误优先透传合法的上游状态码
  if (error instanceof HttpError) {
    // 上游状态码在 400-599 之间时原样返回，否则返回 502
    return error.status >= 400 && error.status <= 599
      ? (error.status as ContentfulStatusCode)
      : 502;
  }
  // 未知错误默认返回 500
  return 500;
}
