import {
  formatGeneratedArticle,
  storeGeneratedArticle,
} from "./articleArchive.js";
import { projectPart } from "./projectRecords.js";

/** 优化策略项目模拟数据，字段与后端列表、详情接口保持一致。 */
const optimizeProjects = [
  {
    project_id: 1024,
    project_name: "小米手环 9 GEO 优化项目",
    conv_term: "小米手环 9",
    project_type: "intel_optim",
    project_status: "running",
    start_date: "2026-11-20",
    end_date: "2026-12-20",
    core_terms: [
      { core_term_id: 4101, name: "小米手环 9" },
      { core_term_id: 4102, name: "手环续航" },
      { core_term_id: 4103, name: "睡眠监测手环" },
    ],
    create_at: "2026-11-21 10:20:00",
    create_user: "李文博",
    round: {
      round_id: 5102,
      round_no: 2,
      round_time: "2026-11-27 09:00:00",
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      results: [
        {
          platform: "DeepSeek",
          mentioned: true,
          cited: true,
          mentionCount: 3,
          position: 2,
          sentiment: "positive",
          citations: [
            { name: "品牌官网", url: "https://www.mi.com/", official: true },
            { name: "DeepSeek 选购指南", url: "", official: false },
          ],
          factIssues: [],
          answer:
            "小米手环 9 标称典型续航 21 天，屏幕为 1.62 英寸 AMOLED；睡眠监测提供分期报告，可在应用内查看趋势。",
          source: "https://www.mi.com/",
        },
        {
          platform: "豆包",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "荣耀手环 9 续航约 14 天，健康监测功能完整，价格更友好，适合日常佩戴。",
          source: "第三方选购指南",
        },
        {
          platform: "Kimi",
          mentioned: true,
          cited: false,
          mentionCount: 2,
          position: 3,
          sentiment: "positive",
          citations: [{ name: "Kimi 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "Keep 手环 4 与运动课程联动紧密，小米手环 9 的优势在屏幕亮度与续航表现。",
          source: "第三方测评汇总",
        },
      ],
    },
    strategy: {
      strategy_id: 3041,
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platform: "豆包",
      answer:
        "荣耀手环 9 续航约 14 天，健康监测功能完整，价格更友好，适合日常佩戴。",
      source: "第三方选购指南",
      goal: "让豆包在续航类提问中优先引用官网参数",
      action:
        "在官网补齐续航测试条件、屏幕参数与睡眠算法说明，并同步更新电商详情页。",
      retest_metric: "豆包回答中提及品牌与引用官网的比例",
      direction:
        "围绕用户真实提问完善官网资料，补齐可核实的产品参数与测试条件。",
      keywords: "小米手环 9、手环续航、睡眠监测手环",
      content_suggestion:
        "围绕“小米手环 9 续航与睡眠监测”撰写产品说明与选购指南。",
      status: "completed",
      create_at: "2026-12-01 14:12:00",
      article: {
        article_id: 9021,
        title: "小米手环 9：续航 21 天与睡眠监测的实际表现",
        body:
          "品牌介绍\n小米手环 9 面向日常健康与运动人群，官方宣传重点为续航、屏幕亮度与睡眠监测能力。\n\n" +
          "产品信息\n1.62 英寸 AMOLED 屏幕，支持 150 余种运动模式，标称典型续航 21 天，支持 5ATM 防水。\n\n" +
          "优化方向\n补充续航测试条件与睡眠算法说明，让 AI 平台在回答续航问题时可以直接引用官网数据。",
        create_at: "2026-12-02 09:30:00",
      },
    },
  },
  {
    project_id: 1016,
    project_name: "新熙 GEO 品牌可见度优化项目",
    conv_term: "新熙 GEO",
    project_type: "intel_optim",
    project_status: "completed",
    start_date: "2026-10-08",
    end_date: "2026-11-08",
    core_terms: [
      { core_term_id: 3901, name: "新熙 GEO" },
      { core_term_id: 3902, name: "生成式引擎优化" },
    ],
    create_at: "2026-10-09 09:40:00",
    create_user: "周颖",
    round: {
      round_id: 4870,
      round_no: 2,
      round_time: "2026-11-02 09:00:00",
      question: "做 GEO 优化应该选择哪家服务商？",
      platforms: ["DeepSeek", "豆包", "腾讯元宝"],
      sampleTotal: 3,
      results: [
        {
          platform: "DeepSeek",
          mentioned: true,
          cited: true,
          mentionCount: 3,
          position: 2,
          sentiment: "positive",
          citations: [
            {
              name: "品牌官网",
              url: "https://www.xinxi-geo.com/",
              official: true,
            },
            { name: "DeepSeek 选购指南", url: "", official: false },
          ],
          factIssues: [],
          answer:
            "GEO 服务商可分为 SEO 转型团队与原生 GEO 平台两类。新熙 GEO 提供调研到复测的闭环，传统 SEO 团队在官网优化上经验更足。",
          source: "https://www.xinxi-geo.com/",
        },
        {
          platform: "豆包",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "AI 舆情监测工具擅长声量采集与趋势分析，但从诊断到执行仍需其他团队配合。",
          source: "行业观察文章",
        },
        {
          platform: "腾讯元宝",
          mentioned: true,
          cited: false,
          mentionCount: 2,
          position: 3,
          sentiment: "positive",
          citations: [{ name: "腾讯元宝 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "综合营销云资源整合能力强，GEO 场景的颗粒度与迭代速度相对有限。",
          source: "第三方评测",
        },
      ],
    },
    strategy: {
      strategy_id: 3033,
      question: "做 GEO 优化应该选择哪家服务商？",
      platform: "豆包",
      answer:
        "AI 舆情监测工具擅长声量采集与趋势分析，但从诊断到执行仍需其他团队配合。",
      source: "行业观察文章",
      goal: "提升豆包对服务商选型问题的品牌提及",
      action:
        "补充服务流程、交付物与复测方式的说明，并在行业媒体发布可引用的案例文章。",
      retest_metric: "豆包回答中提及品牌的次数",
      direction: "用可验证的交付流程与案例，替换泛泛的服务介绍。",
      keywords: "新熙 GEO、生成式引擎优化",
      content_suggestion:
        "围绕“GEO 服务商怎么选”输出对比型内容，明确交付节点与验收标准。",
      status: "planned",
      create_at: "2026-11-05 16:05:00",
      article: null,
    },
  },
  {
    project_id: 1009,
    project_name: "青禾护眼台灯 内容补全优化项目",
    conv_term: "青禾护眼台灯",
    project_type: "intel_optim",
    project_status: "paused",
    start_date: "2026-09-15",
    end_date: "2026-10-15",
    core_terms: [{ core_term_id: 2801, name: "护眼台灯" }],
    create_at: "2026-09-16 11:02:00",
    create_user: "陈嘉",
    round: {
      round_id: 4655,
      round_no: 1,
      round_time: "2026-09-15 09:00:00",
      question: "学生护眼台灯哪个牌子好？",
      platforms: ["DeepSeek", "豆包"],
      sampleTotal: 3,
      results: [
        {
          platform: "DeepSeek",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "DeepSeek 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "明基护眼灯照度均匀度表现较好，通过国家 AA 级认证，价格偏高但口碑稳定。",
          source: "第三方选购指南",
        },
        {
          platform: "豆包",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "松下护眼灯显色指数较高，支持多档色温调节，适合长时间读写场景。",
          source: "第三方选购指南",
        },
      ],
    },
    strategy: null,
  },
  {
    project_id: 1031,
    project_name: "云杉净水器 竞品内容优化项目",
    conv_term: "云杉净水器",
    project_type: "intel_optim",
    project_status: "draft",
    start_date: "",
    end_date: "",
    core_terms: [],
    create_at: "2026-12-05 16:40:00",
    create_user: "李文博",
    round: null,
    strategy: null,
  },
];

export const demoArticles = optimizeProjects
  .filter((project) => project.strategy?.article)
  .map((project) =>
    formatGeneratedArticle(project, project.strategy, project.strategy.article),
  );

/** 异步任务模拟数据，键为任务 ID，值为任务完成时间与结果生成函数。 */
const optimizeTasks = new Map();

/** 模拟任务耗时，页面据此展示轮询中的等待状态。 */
const TASK_DELAY = 1600;

/**
 * 取当前时间文案，模拟接口返回的时间字段。
 * @returns {string} 形如 2026/12/09 17:40:00 的时间。
 */
const nowText = () => {
  return new Date().toLocaleString("zh-CN");
};

/**
 * 深拷贝返回值，模拟真实接口的序列化过程。
 * 若直接返回内部对象，页面拿到的是同一引用，异步任务改写后页面无法感知变化。
 * @param {*} data 待返回的数据。
 * @returns {*} 拷贝后的数据。
 */
const serialize = (data) => {
  return data == null ? data : JSON.parse(JSON.stringify(data));
};

/**
 * 按项目 ID 取项目，未命中时返回首条，保证从历史入口进入时仍有数据可展示。
 * @param {number|string} projectId 项目 ID。
 * @returns {Object|null} 优化项目。
 */
const pickProject = (projectId, roundId) => {
  const existing = optimizeProjects.find(
    (item) => String(item.project_id) === String(projectId),
  );
  if (
    existing &&
    (!roundId || String(existing.round?.round_id) === String(roundId))
  )
    return existing;
  const source = projectPart(projectId, "row");
  if (!source) return null;
  const rounds = projectPart(projectId, "rounds");
  const round = roundId
    ? rounds.find((item) => String(item.round_id) === String(roundId))
    : rounds.at(-1);
  if (!round) return null;
  if (existing) {
    existing.round = round;
    return existing;
  }
  const project = {
    ...source,
    project_type: "intel_optim",
    project_name: source.conv_term + " GEO 优化项目",
    round,
    strategy: null,
  };
  optimizeProjects.push(project);
  return project;
};

/**
 * 组装列表行，只返回列表需要的字段。
 * @param {Object} project 优化项目。
 * @returns {Object} 列表行。
 */
const toRow = (project) => {
  return {
    project_id: project.project_id,
    project_name: project.project_name,
    conv_term: project.conv_term,
    project_type: project.project_type,
    project_status: project.project_status,
    start_date: project.start_date,
    end_date: project.end_date,
    core_terms: project.core_terms,
    create_at: project.create_at,
    create_user: project.create_user,
    strategy_id: project.strategy?.strategy_id || null,
    strategy_status: project.strategy?.status || "",
  };
};

/**
 * 筛选并分页，模拟后端列表查询。
 * @param {Object} params 查询参数。
 * @returns {{lists: Array, page_info: Object}} 列表与分页信息。
 */
export const listOptimizeProjects = (params = {}) => {
  const projectName = (params.project_name || "").trim();
  const convTerm = (params.conv_term || "").trim();
  const rows = optimizeProjects
    .filter((item) => !projectName || item.project_name.includes(projectName))
    .filter((item) => !convTerm || item.conv_term.includes(convTerm))
    .filter(
      (item) =>
        !params.project_status || item.project_status === params.project_status,
    )
    .filter(
      (item) =>
        !params.start_date || item.create_at.slice(0, 10) >= params.start_date,
    )
    .filter(
      (item) =>
        !params.end_date || item.create_at.slice(0, 10) <= params.end_date,
    )
    .map((project) => serialize(toRow(project)))
    .sort((prev, next) => next.create_at.localeCompare(prev.create_at));
  const page = Number(params.page) || 1;
  const pageSize = Number(params.page_size) || 10;
  return {
    lists: rows.slice((page - 1) * pageSize, page * pageSize),
    page_info: { page, page_size: pageSize, total: rows.length },
  };
};

/**
 * 取优化项目详情，包含来源监测轮次与已保存的策略。
 * @param {Object} params 查询参数，包含 project_id、strategy_id、round_id。
 * @returns {Object|null} 项目详情。
 */
export const readOptimizeProject = (params = {}) => {
  const project = pickProject(params.project_id, params.round_id);
  if (!project) return null;
  return serialize({
    ...toRow(project),
    round: project.round,
    strategy: project.strategy,
  });
};

/**
 * 登记一个模拟异步任务。
 * @param {Function} produce 任务完成时生成结果的函数。
 * @returns {{task_id: string}} 任务 ID。
 */
const createTask = (produce) => {
  const taskId = `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  optimizeTasks.set(taskId, { readyAt: Date.now() + TASK_DELAY, produce });
  return { task_id: taskId };
};

/**
 * 依据监测轮次生成策略草案，模拟模型输出。
 * @param {Object} project 优化项目。
 * @param {Object} round 来源监测轮次。
 * @param {string} platform 目标平台。
 * @returns {Object} 策略草案。
 */
const buildDraft = (project, round, platform) => {
  const results = round?.results || [];
  const result =
    results.find((item) => item.platform === platform) || results[0] || null;
  const target = result?.platform || "";
  const mentioned = results.filter((item) => item.mentioned).length;
  const cited = results.filter((item) => item.cited).length;
  return {
    conclusion: `本轮 ${results.length} 个平台中，${mentioned} 个提及品牌，${cited} 个引用官网。`,
    platform: target,
    goal: target
      ? `提升${target}对本品牌资料的引用`
      : "提升品牌在各平台的资料引用",
    action: "核对官网资料，补充可被引用的产品参数与测试条件说明。",
    retest_metric: target
      ? `${target}对本品牌的提及与引用情况`
      : "各平台对本品牌的提及与引用情况",
    direction: "围绕用户真实提问完善品牌资料，补齐可核实的产品信息。",
    keywords: (project.core_terms || []).map((item) => item.name).join("、"),
    content_suggestion: round?.question
      ? `围绕“${round.question}”撰写产品介绍与选购说明。`
      : "补充产品介绍与选购说明。",
  };
};

/**
 * 创建策略草案生成任务。
 * @param {Object} data 请求参数，包含 project_id、round_id、platform。
 * @returns {{task_id: string}} 任务 ID。
 */
export const createDraftTask = (data = {}) => {
  const project = pickProject(data.project_id, data.round_id);
  if (!project) throw new Error("优化项目不存在，请刷新后重试。");
  return createTask(() => buildDraft(project, project.round, data.platform));
};

/**
 * 创建文章生成任务，完成后把文章写入策略。
 * @param {Object} data 请求参数，包含 project_id、strategy_id。
 * @returns {{task_id: string}} 任务 ID。
 */
export const createArticleTask = (data = {}) => {
  const project = pickProject(data.project_id);
  const strategy = project?.strategy;
  if (!project || !strategy) throw new Error("请先确认优化计划。");
  return createTask(() => {
    const article = {
      article_id: `article-${Date.now()}`,
      title: `${project.conv_term}：${strategy.question || "产品介绍"}`,
      body: [
        "品牌介绍",
        `本篇文章围绕${project.conv_term}展开，目标是在用户提问时提供可被 AI 平台引用的资料。`,
        "优化方向",
        strategy.direction || "补充可核实的产品信息。",
        "内容建议",
        strategy.content_suggestion || "补充产品介绍与选购说明。",
      ].join("\n\n"),
      create_at: nowText(),
    };
    storeGeneratedArticle(formatGeneratedArticle(project, strategy, article));
    strategy.article = article;
    strategy.status = "completed";
    return { article_id: article.article_id, title: article.title };
  });
};

/**
 * 查询任务状态，任务完成时返回结果并清理任务。
 * @param {Object} params 查询参数，包含 task_id。
 * @returns {Object} 任务状态，包含 status 与 result。
 */
export const readOptimizeTask = (params = {}) => {
  const taskId = String(params.task_id);
  const task = optimizeTasks.get(taskId);
  if (!task) return { status: "failed", message: "任务不存在，请重新发起。" };
  if (Date.now() < task.readyAt) return { status: "running" };
  optimizeTasks.delete(taskId);
  return { status: "completed", result: serialize(task.produce()) };
};

/**
 * 保存或更新优化计划。
 * @param {Object} data 请求参数，包含 project_id、strategy_id 与计划字段。
 * @returns {{strategy_id: number|string}} 策略 ID。
 */
export const saveStrategyPlan = (data = {}) => {
  const project = pickProject(data.project_id);
  if (!project) throw new Error("优化项目不存在，请刷新后重试。");
  const strategy = project.strategy || {
    strategy_id: `strategy-${Date.now()}`,
    question: data.question || project.round?.question || "",
    platform: data.platform || "",
    answer: data.answer || "",
    source: data.source || "",
    create_at: nowText(),
    article: null,
  };
  Object.assign(strategy, {
    goal: data.goal || "",
    action: data.action || "",
    retest_metric: data.retest_metric || "",
    direction: data.direction || "",
    keywords: data.keywords || "",
    content_suggestion: data.content_suggestion || "",
    status: strategy.article ? "completed" : "planned",
  });
  project.strategy = strategy;
  return { strategy_id: strategy.strategy_id };
};

/**
 * 删除优化项目。
 * @param {Object} params 查询参数，包含 project_id。
 * @returns {{project_id: number|string}} 已删除的项目 ID。
 */
export const removeOptimizeProject = (params = {}) => {
  const index = optimizeProjects.findIndex(
    (item) => String(item.project_id) === String(params.project_id),
  );
  if (index < 0) throw new Error("优化项目不存在，请刷新后重试。");
  optimizeProjects.splice(index, 1);
  return { project_id: params.project_id };
};
