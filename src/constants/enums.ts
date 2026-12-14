// 引入爬虫库提供的全部请求枚举常量
import { age, category, collection, device, sort } from '@mradex77/google-play-scraper';

// 所有接口请求参数中枚举类型的可选值集合：用于 /api/enums 接口返回枚举选项
// 键为接口请求参数名，值为该参数允许传入的全部可选值
export const enumOptions = {
  // 搜索接口的价格筛选可选值
  price: ['all', 'free', 'paid'],
  // 榜单列表接口的榜单类型可选值
  collection: Object.values(collection),
  // 榜单列表接口的应用分类可选值
  category: Object.values(category),
  // 榜单列表接口的年龄分级可选值
  age: Object.values(age),
  // 评论接口的排序方式可选值
  sort: [sort.NEWEST, sort.RATING, sort.HELPFULNESS],
  // 评论接口的设备类型可选值
  device: Object.values(device),
  // 评论接口的星级筛选可选值
  score: [1, 2, 3, 4, 5],
};
