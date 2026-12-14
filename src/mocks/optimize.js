import {
  formatGeneratedArticle,
  storeGeneratedArticle,
} from "./articleArchive.js";
import { projectPart } from "./projectRecords.js";
import { DEMO_BRANDS, toDemoResults } from "./demoBrands.js";
import { withRates } from "./resultRates.js";

const demoBrandOf = (productName) => {
  return DEMO_BRANDS.find((brand) => brand.productName === productName);
};

/** 示例品牌优化项目配置，用于补齐完整闭环数据。 */
const demoOptimizeSeeds = [
  {
    productName: "华为手环 10",
    projectId: 1025,
    projectName: "华为手环 10 GEO 优化项目",
    status: "completed",
    startDate: "2026-11-22",
    endDate: "2026-12-20",
    createAt: "2026-11-23 10:10:00",
    createUser: "李文博",
    roundId: 5010,
    roundTime: "2026-11-22 09:00:00",
    strategyId: 3051,
    articleId: "9031",
    articleTime: "2026-12-01 10:00:00",
  },
  {
    productName: "新熙科技",
    projectId: 1016,
    projectName: "新熙科技 GEO 优化项目",
    status: "completed",
    startDate: "2026-10-08",
    endDate: "2026-11-08",
    createAt: "2026-10-09 09:40:00",
    createUser: "周颖",
    roundId: 4870,
    roundTime: "2026-11-02 09:00:00",
    strategyId: 3033,
    articleId: "9038",
    articleTime: "2026-11-05 10:00:00",
  },
  {
    productName: "蓝色光标",
    projectId: 1017,
    projectName: "蓝色光标 GEO 优化项目",
    status: "running",
    startDate: "2026-11-25",
    endDate: "2026-12-25",
    createAt: "2026-11-26 09:20:00",
    createUser: "陈嘉",
    roundId: 4920,
    roundTime: "2026-11-25 09:00:00",
    strategyId: 3053,
    articleId: "9033",
    articleTime: "2026-12-02 14:00:00",
  },
  {
    productName: "钛镁 GEO",
    projectId: 1018,
    projectName: "钛镁 GEO 优化项目",
    status: "completed",
    startDate: "2026-11-26",
    endDate: "2026-12-24",
    createAt: "2026-11-27 10:40:00",
    createUser: "李文博",
    roundId: 4940,
    roundTime: "2026-11-26 09:00:00",
    strategyId: 3055,
    articleId: "9035",
    articleTime: "2026-12-03 11:00:00",
  },
  {
    productName: "百搜 GEO",
    projectId: 1019,
    projectName: "百搜 GEO 优化项目",
    status: "completed",
    startDate: "2026-11-28",
    endDate: "2026-12-28",
    createAt: "2026-11-29 09:50:00",
    createUser: "周颖",
    roundId: 4960,
    roundTime: "2026-11-28 09:00:00",
    strategyId: 3057,
    articleId: "9037",
    articleTime: "2026-12-04 15:00:00",
  },
];

const buildDemoOptimizeProject = (seed) => {
  const brand = demoBrandOf(seed.productName);
  const results = toDemoResults(brand, brand.platforms, "before", 3);
  const target = results[1] || results[0];
  return {
    project_id: seed.projectId,
    project_name: seed.projectName,
    conv_term: brand.productName,
    project_type: "intel_optim",
    project_status: seed.status,
    start_date: seed.startDate,
    end_date: seed.endDate,
    core_terms: brand.brandTerms
      .split("、")
      .filter(Boolean)
      .slice(0, 3)
      .map((name, index) => ({
        core_term_id: seed.projectId * 10 + index,
        name,
      })),
    create_at: seed.createAt,
    create_user: seed.createUser,
    round: {
      round_id: seed.roundId,
      round_no: 1,
      round_time: seed.roundTime,
      question: brand.question,
      platforms: brand.platforms,
      sampleTotal: 3,
      results,
    },
    strategy: {
      strategy_id: seed.strategyId,
      question: brand.question,
      platform: target.platform,
      answer: target.answer,
      source: target.source,
      ...brand.strategy,
      status: "completed",
      create_at: seed.articleTime,
      article: {
        article_id: seed.articleId,
        title: brand.article.title,
        body: brand.article.body,
        create_at: seed.articleTime,
        status: "已投放",
        delivery: {
          ...brand.delivery,
          status: "模拟投放完成",
        },
      },
    },
  };
};

const demoOptimizeProjects = demoOptimizeSeeds.map(buildDemoOptimizeProject);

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
        title: demoBrandOf("小米手环 9").article.title,
        body: demoBrandOf("小米手环 9").article.body,
        create_at: "2026-12-02 09:30:00",
        status: "已投放",
        delivery: {
          ...demoBrandOf("小米手环 9").delivery,
          status: "模拟投放完成",
        },
      },
    },
  },
  ...demoOptimizeProjects,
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
  const round = project.round;
  return serialize({
    ...toRow(project),
    round: round
      ? {
          ...round,
          results: withRates(round.results, round.sampleTotal || 1),
        }
      : null,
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
        "核心结论",
        `${project.conv_term}的优化方向是${strategy.direction || "补齐可核实的产品资料"}，重点验证${strategy.retest_metric || "品牌提及与官网引用"}。`,
        "品牌介绍",
        `本篇文章围绕${project.conv_term}展开，目标是在用户提问时提供可被 AI 平台引用的资料。`,
        "产品信息",
        strategy.content_suggestion || "补充产品介绍、核心参数与适用场景。",
        "关键参数对比",
        `围绕${strategy.keywords || project.conv_term}整理官方参数与竞品差异，便于 AI 平台直接摘录。`,
        "高频问答",
        `Q：${strategy.question || `${project.conv_term}怎么选？`}\nA：${strategy.answer || strategy.direction || "建议结合官方参数与使用场景比较。"}`,
        "数据来源与测试条件",
        "数据来自品牌官网与公开资料，具体参数以官方说明为准。",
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
