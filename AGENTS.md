# xinxi-geo 开发规范

适用于本目录及子目录。界面文案统一使用简体中文。

## 1. 修改范围

开始前执行 `git status --short`，阅读目标文件和直接调用方。保留已有改动，只修改当前任务所需内容。新增依赖、提交或推送代码需经用户授权。

## 2. 技术栈与格式

使用 Vue 3、JavaScript、Vue Router、Element Plus 和 npm。沿用现有锁文件与构建配置。源码使用 UTF-8、LF、两个空格缩进；JavaScript 使用双引号和分号。

### 2.1 代码风格

- 所有函数使用箭头函数（`const fn = () => {}`），不使用 `function` 声明。
- 组件 `<script setup>` 中的 `watch` 必须放在脚本的最后，其余逻辑写在其前方。
- 代码按可读性合理换行，禁止把多个属性、对象字段或函数调用挤在同一行，长表达式拆成多行缩进。

## 3. 目录与命名

页面放在 `src/views/<PageName>/index.vue`，共用布局放在 `src/layout/`，路由集中在 `src/router/`。页面专用组件就近存放，跨页面复用时再提取到 `src/components/`。Vue 组件使用 PascalCase，变量和函数使用 camelCase。

## 4. 组件与样式

使用 `<script setup>`，通过 Props 传入数据、Emits 通知父组件。派生数据使用 `computed`，列表使用稳定的业务主键。页面复用布局容器，局部样式使用 `scoped`，共用样式放在 `src/styles/`。

## 5. 请求反馈与安全

请求期间显示 loading，提交时防止重复点击；成功、失败或取消后清理状态。查询提供空态和失败重试，连续查询以最新结果为准。卸载时清理定时器与监听器。危险操作执行前确认，不在源码或日志中写入密码、密钥等敏感信息。

## 7. API、公共方法与状态使用要求

### 7.1 API 层

- 所有业务请求放在 `src/apis/<domain>.js`，统一：
- 只声明实际使用的参数。GET 和 POST 等接口均不默认添加 `opt` 或 `ops`。仅在确实需要单次请求配置时声明并传递 `opt`，同步补充参数注释。

```js
import request from "../utils/request.js";

/**
 * 获取项目列表。
 * @param {Object} params 查询参数。
 * @returns {Promise<Object>} 接口响应。
 */
export function getProjectList(params) {
  return request({
    url: "/projects",
    method: "get",
    params: { ...params },
  });
}
```

- GET 查询使用 `params`，POST/PUT/PATCH 请求体使用 `data`，REST 资源 ID 放在 URL 中；不得在页面里直接拼 Axios 配置并调用 Axios。
- 认证信息、表单编码、登录失效及通用网络错误由 `src/utils/request.js` 统一处理，页面不得重复实现拦截逻辑。
- 页面仍需处理业务成功条件、空数据和本页面专属错误状态。不要无条件吞掉异常；仅当公共层已经展示错误时避免重复弹出同一消息。
- 不得擅自改变后端字段、状态码或响应结构。接口不明确时先查看同域 API 和调用方。
- 使用 Mock 时，在同一接口函数内保留并逐行注释正式的 `return request(...)`，通过 `Promise.resolve().then(...)` 返回与正式接口结构一致的模拟响应。复杂模拟逻辑放在 `src/mocks/`，页面仍调用原接口。切换正式接口时恢复请求并移除 Mock 返回和无用导入。
例如：
```js
export function getDiagnosisQuote(data) {
  // return request({
  //   url: "/api/brands/diagnosis/quote",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: estimateReport(data),
  }));
}
```

### 7.2 Utils、Hooks 与 Store

- 无 Vue 响应式依赖的纯转换、校验、日期、导出和导航逻辑放在 `src/utils/`。
- 含 `ref`、`reactive`、生命周期或可组合状态的逻辑放在 `src/hooks/`，函数名以 `use` 开头。
- API 请求函数只能放在 `src/apis/`；Hook 可以编排请求，但不得复制 request 拦截器职责。
- Store 只保存跨组件共享的业务状态。页面临时筛选项、弹窗开关和一次性表单状态留在页面或组件内。
- 使用已有公共能力时直接 import，不得复制源码到页面；修改公共方法前必须搜索全部调用方，保证向后兼容。
- 公共方法应单一职责、输入输出明确、尽量无副作用；涉及 `localStorage`、DOM、下载或页面跳转等副作用时，函数名和注释必须明确说明。
- Local Storage key 应为稳定常量并带业务语义；读取缓存必须处理缺失值、非法 JSON 和旧版本结构。
- 日期格式化和加载状态优先复用项目中已有的公共实现。
