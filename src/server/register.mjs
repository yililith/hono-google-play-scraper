// 引入 Node.js 模块注册函数，用于加载自定义 TypeScript 解析钩子
import { register } from 'node:module';

// 注册 TypeScript 无扩展名导入解析钩子
register('./ts-loader.mjs', import.meta.url);
