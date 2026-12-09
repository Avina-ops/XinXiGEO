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
- 留空则不启用代理，不影响纯 mock 页面运行。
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

- 登录注册目前为纯前端模拟，账号和登录状态保存在浏览器 `localStorage`；业务接口同样使用 mock 数据。
- 路由为 history 模式，部署 `dist/` 时需将未知路径回退到 `index.html`。
- 注册和登录使用 Web Crypto 计算密码摘要，需在 HTTPS 或 `localhost` 下访问。
