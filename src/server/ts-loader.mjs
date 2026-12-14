// Node.js 自定义模块解析钩子：为无扩展名的相对路径自动补全 .ts
export async function resolve(specifier, context, nextResolve) {
  try {
    // 优先按 Node.js 默认规则解析模块
    return await nextResolve(specifier, context);
  } catch (error) {
    // 相对路径未带扩展名时，尝试补全 .ts 后重新解析
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.[cm]?[jt]s$/.test(specifier)
    ) {
      // 使用默认解析器解析补全 .ts 后的模块路径
      return nextResolve(`${specifier}.ts`, context);
    }
    // 其他解析失败情况原样抛出错误
    throw error;
  }
}
