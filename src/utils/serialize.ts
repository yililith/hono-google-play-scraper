// 引入 Hono 的 JSON 值类型
import type { JSONValue } from 'hono/utils/types';
// 引入 apps 方法返回条目的类型
import type { AppsEntry } from '@mradex77/google-play-scraper';
// 引入错误序列化函数
import { serializeError } from './errors';

// 序列化 apps 方法返回的批量条目，将失败条目中的 Error 实例转换为普通对象
export function serializeAppsEntries(entries: AppsEntry[]): JSONValue {
  // 逐条转换：成功条目保留应用数据，失败条目转换错误对象
  return entries.map((entry) =>
    entry.status === 'fulfilled'
      ? { appId: entry.appId, status: entry.status, app: entry.app }
      : { appId: entry.appId, status: entry.status, error: serializeError(entry.error) },
  ) as unknown as JSONValue;
}
