# XinXiGEO 前端

基于 Vue 3、Vue Router、Element Plus 和 Vite 的 GEO 工作台前端。

## 环境要求

- Node.js 20 及以上
- npm

## 安装依赖

```bash
npm install
```

## 配置 .env

在项目根目录创建 `.env`，填写开发环境的后端地址：

```bash
XINXI_GEO_API_TARGET=https://你的域名/api
```

- 开发时 `/api` 开头的请求会代理到该地址；请求 `/api/xxx` 实际访问 `https://你的域名/api/xxx`。
- `.env` 已在 `.gitignore` 中，不会被提交。
- 生产环境由部署服务器反向代理 `/api`，前端代码不需要配置地址。

## 启动项目

```bash
npm run dev
```

## 构建与预览

```bash
npm run build
npm run preview
```

构建产物在 `dist/` 目录。

## 说明

- 开发和构建均使用 Mock。正式请求逐行注释保留在对应 API 函数中。切换时恢复 request 导入和请求，移除对应 Mock 返回与无用导入。
- 路由为 history 模式，部署 `dist/` 时需将未知路径回退到 `index.html`。
- 模拟注册和登录使用 Web Crypto 计算密码摘要，需在 HTTPS 或 `localhost` 下访问。

## 接口联调清单

地址来自 src/apis 原有请求定义，尚未经过真实后端验证。统一使用 /api 前缀，成功响应要求 code 为数字 200 且包含 data。账号按 data.user 读取，未登录时为 null。需核对会话、错误码、分页和删除响应。

| 业务         | 缺失或待确认内容                           | 接入前要求               |
| ------------ | ------------------------------------------ | ------------------------ |
| 用户问题库   | 缺少包含品牌、问句和意图的查询约定         | 提示接口缺失             |
| 策略删除     | 原注释与项目删除共用地址，无法确认删除范围 | 阻止误删项目             |
| 优化行动进度 | 缺少按策略查询及保存完成项的约定           | 禁用勾选，不使用本地进度 |

文章详情使用 article 参数传递文章 ID。审核与编辑共用 PUT 地址。首页、诊断列表和侧栏共用项目查询。

运行 node --test tests/api.test.js 可离线检查请求并发清理和开发数据。测试使用隔离存储与模拟网络。
