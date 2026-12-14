// 引入 Node.js 内置 HTTP 模块
import { createServer } from 'node:http';
// 引入 Node.js 内置可读流工具
import { Readable } from 'node:stream';
// 引入共享的 Hono 应用实例
import app from '../index.ts';

// 从环境变量读取监听端口，未配置时默认使用 8787
const port = Number(process.env.PORT ?? 8787);

// 构造请求时需要跳过的逐跳请求头集合
const skippedHeaders = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
]);

// 创建 Node.js HTTP 服务器，将请求交给 Hono 应用处理
const server = createServer(async (req, res) => {
  try {
    // 使用请求头中的 host 补全请求地址
    const host = req.headers.host ?? `localhost:${port}`;
    // 构造完整的请求地址
    const url = `http://${host}${req.url ?? '/'}`;
    // 创建 Web Headers 对象用于承载请求头
    const headers = new Headers();
    // 遍历 Node.js 请求头并复制到 Web Headers
    for (const [key, value] of Object.entries(req.headers)) {
      // 跳过逐跳请求头，避免重复或非法设置
      if (skippedHeaders.has(key.toLowerCase()) || value === undefined) continue;
      // 处理多值请求头
      if (Array.isArray(value)) {
        // 逐个追加多值请求头
        for (const item of value) headers.append(key, item);
      } else {
        // 设置单值请求头
        headers.set(key, value);
      }
    }

    // 获取请求方法，默认按 GET 处理
    const method = req.method ?? 'GET';
    // 判断当前请求是否允许携带请求体
    const hasBody = method !== 'GET' && method !== 'HEAD';
    // 将 Node.js 请求流转换为 Web 请求体
    const body = hasBody ? Readable.toWeb(req) : undefined;
    // 构造标准 Web Request 请求对象
    const request = new Request(url, {
      // 设置请求方法
      method,
      // 设置请求头
      headers,
      // 设置请求体
      body,
      // 流式请求体需要显式声明 duplex
      ...(hasBody ? { duplex: 'half' } : {}),
    });
    // 调用 Hono 应用处理请求
    const response = await app.fetch(request);
    // 复制响应状态码
    res.statusCode = response.status;
    // 复制响应头到 Node.js 响应对象
    response.headers.forEach((value, key) => {
      // 设置单个响应头
      res.setHeader(key, value);
    });
    // 读取响应体并转换为 Node.js Buffer
    const payload = Buffer.from(await response.arrayBuffer());
    // 结束响应并返回响应体
    res.end(payload);
  } catch (error) {
    // 输出本地测试环境下的未捕获错误
    console.error('Node.js server error', error);
    // 设置 500 状态码
    res.statusCode = 500;
    // 设置 JSON 响应类型
    res.setHeader('Content-Type', 'application/json; charset=UTF-8');
    // 返回统一格式的内部错误响应
    res.end(
      JSON.stringify({
        success: false,
        error: { type: 'InternalError', message: 'Internal server error' },
      }),
    );
  }
});

// 启动 HTTP 服务并监听指定端口
server.listen(port, () => {
  // 输出本地 Node.js 服务的访问地址
  console.log(`Node.js server is running on http://localhost:${port}`);
});
