---
name: hlg-frontend-development
description: Implement HLG GEO Vue frontend pages, modules, API integrations, UI changes and performance improvements using established project components and conventions.
---

# 项目前端开发指引

适用于新页面、新模块、新功能、接口对接、样式及性能优化。当前用户明确要求优先；同时执行根目录及目标路径的 AGENTS.md。历史业务字段、接口和单次例外不自动用于新需求。

## 修改前

1. 执行 `git status --short`，检查目标文件暂存和未暂存差异，保留用户改动。
2. 阅读目标文件、直接调用方、同目录最相近的页面和相关公共模块。新增功能搜索 `src/components`、`src/hooks`、`src/utils`、`src/apis`、`src/stores`，不要凭空写一套。
3. 确定截图或 demo 是参考排版、样式还是交互，以及哪些功能和数据必须保留。首次修改前说明范围、实际复用的能力和保留的实现。

## 页面、样式和图标

- 后台列表优先沿用 `header-container`、`search-container`、`list-container`，使用项目公共表格、按钮、弹窗和滚动条样式；先搜索 `src/styles` 和同类页面，不重复写相同样式。
- 弹窗优先沿用 `dialog-header`、`dialog-modal-container`、`dialog-modal-body`、`dialog-modal-footer` 等已有结构，并参考同类弹窗。确认、删除优先用 `@/components/GeoMessageBox`；普通提示用 `ElMessage`。
- 图标优先从 `@element-plus/icons-vue` 按需引入；项目已有 iconfont 或业务图标更匹配时直接复用。不要随意新增 SVG 或另一套图标库。用户指定图标及写法时按当前要求执行。
- 颜色优先使用现有主题变量，按钮复用 `btn-operate`、`btn-search` 等语义类；仅组件使用的样式放 scoped。按参考页面核对图标、间距、颜色和 hover；只要求调整局部时不要改其他布局和功能。
- 表格高度优先复用 `useTableMaxHeight`，并考虑长文本、空态、加载、滚动和标题遮挡，不自行堆叠多套视口高度计算。

## 状态、父子组件和弹窗

- 同一份数据只有一个明确来源。页面筛选和列表状态按职责集中，相关状态可放同一个 `state`，不要为同一含义再建别名或多份默认值。真正跨组件共享的数据才提升到父组件或 Store。
- 子组件独立负责的数据请求、列表、loading、分页、表单、校验和操作状态尽量留在子组件；父组件负责打开、传入必要 ID/初始数据，以及接收完成事件后刷新或跳转。不要父子各维护一份编辑状态，也不要增加仅转发 props/事件的组件。
- 新增和编辑字段及交互相同时优先共用弹窗：根据传入的记录 ID 判断新增或编辑；每次打开初始化空表单，编辑时按实际接口回填。切换记录或关闭后清理残留和校验。`resetFields()` 会恢复字段，`clearValidate()` 只清校验，按需求选择。
- 可见状态和事件遵循同业务已有约定：父组件控制打开，子组件通过声明的事件通知关闭或更新；成功后由约定的完成事件触发关闭、刷新，避免连续发重复事件。不要为复用传入一长串没有实际用途的配置 props 或提交回调。
- 保存期间沿用公共 loading/禁用机制，成功后才关闭并刷新；失败保留可重试状态。检查现有遮罩和按钮是否已防重，有具体并发入口再补保护。

## 列表、分页与加载

- 分页优先使用 `@/components/mPagination/index.vue`，默认沿用 50 条/页和接口的 `page`、`page_size`、`total`；参照 `src/views/WebsiteProfileList/index.vue`。
- 搜索、重置回第一页时，先确认分页组件已挂载及 `setData(1)` 会触发 `handleFn`；由分页回调更新页码并请求列表，不要在搜索方法再重复请求。弹窗未挂载或关闭重置按实际生命周期处理。
- 筛选、排序、分页由后端承担时，传正确参数并直接展示返回列表和总数；不要只过滤当前页或循环拉全量数据。清空筛选应触发正确刷新；筛选、翻页后按业务处理旧勾选。
- 表格和弹窗加载优先使用 `getLoadingConfig()` 或现有 `BlueLoading`，按同类场景选择；不要为显示 loading 卸载整个列表。触底加载参照已有下拉实现，使用实际页码和加载状态。

## 接口、轮询和性能

- 接口 `src/apis/<domain>.js`，使用 `export function` 声明，补齐 JSDoc，通过 `import request from "../utils/request.js"` 引入公共请求方法并直接返回 `request(...)`。
- GET 使用 `params: { ...params }`，POST、PUT、PATCH 使用 `data: { ...data }`，REST 资源 ID 放在 URL 中。只声明实际使用的参数，不默认添加 `opt` 或 `ops`。确需单次请求配置时才声明、注释并传递 `opt`。
- 使用 Mock 时，在接口函数内逐行注释正式的 `return request(...)`，用 `Promise.resolve().then(...)` 返回模拟响应。复杂逻辑放在 `src/mocks/`，页面调用方式保持不变。切换正式接口时恢复请求并清理 Mock 返回及无用导入。
- 按已确认的字段、类型、状态码和响应结构处理结果，不猜字段、不私加兼容或前端限制。成功提示、关闭和刷新放在成功路径，不为统一改写无关请求。
- 不新增只转发一次调用的包装函数、无用途常量、猜测性兜底和重复错误提示；公共请求层已处理的错误不要重复提示。保留必要校验、失败恢复、防重复和旧响应保护。
- 轮询先检查 `src/hooks/useRouteAwarePolling.js` 和相近业务调用：按接口返回 ID 发起查询，明确首次请求、间隔、运行/完成/失败等状态、停止、路由变化和卸载清理。不要另造计时器或重复实现 hook 已提供的防重。
- 优化性能前定位具体瓶颈；检查重复请求、触底分页、按需加载、缓存及大列表渲染，复用已有能力。没有测量时不要宣称性能提升数值。

## 文案与交付

用户可见文案按 AGENTS.md 接入 i18n，检查适用语言结构，措辞简短且语义对应，不借用其他模块不匹配的 key。明确保留的模拟数据和已确认的组件边界不得擅自删除。按任务风险及 AGENTS.md 检查关联路径；说明实际检查、真实页面是否观察和未覆盖项。
