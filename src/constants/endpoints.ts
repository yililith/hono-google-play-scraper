// 所有已提供接口的元信息列表：用于 /api/endpoints 接口返回接口清单
// 每项包含 method（请求方式）、path（接口路径）和 description（接口中文说明）
export const endpoints = [
  // 应用详情接口
  { method: 'POST', path: '/api/app', description: '获取单个应用的完整详情' },
  // 批量应用详情接口
  { method: 'POST', path: '/api/apps', description: '批量获取多个应用的完整详情' },
  // 应用上架地区查询接口
  { method: 'POST', path: '/api/availability', description: '查询应用在指定国家/地区的上架情况' },
  // 应用搜索接口
  { method: 'POST', path: '/api/search', description: '按关键词搜索 Google Play 应用' },
  // 搜索建议接口
  { method: 'POST', path: '/api/suggest', description: '根据部分关键词获取搜索补全建议' },
  // 榜单列表接口
  { method: 'POST', path: '/api/list', description: '获取指定榜单、分类和年龄分级的应用列表' },
  // 开发者应用查询接口
  { method: 'POST', path: '/api/developer', description: '获取指定开发者发布的其他应用' },
  // 相似应用查询接口
  { method: 'POST', path: '/api/similar', description: '获取与指定应用相似的其他应用' },
  // 评论查询接口
  { method: 'POST', path: '/api/reviews', description: '获取指定应用的用户评论' },
  // 全量评论查询接口
  { method: 'POST', path: '/api/reviews-all', description: '拉取指定应用的全部或指定数量上限的评论' },
  // 应用权限查询接口
  { method: 'POST', path: '/api/permissions', description: '获取指定应用申请的权限列表' },
  // 数据安全报告查询接口
  { method: 'POST', path: '/api/data-safety', description: '获取指定应用的数据安全报告' },
  // 分类列表查询接口
  { method: 'POST', path: '/api/categories', description: '获取 Google Play 的分类 ID 列表' },
  // 接口列表查询接口
  { method: 'POST', path: '/api/endpoints', description: '列出所有已提供的接口' },
  // 枚举参数可选值查询接口
  { method: 'POST', path: '/api/enums', description: '返回所有枚举参数的可选值' },
] as const;
