import {
  formatGeneratedArticle,
  storeGeneratedArticle,
} from "./articleArchive.js";
import { currentUser } from "../stores/modules/account.js";
import { filterMockProjects, projectPart } from "./projectRecords.js";
import { DEMO_BRANDS, findDemoBrand, toDemoResults } from "./demoBrands.js";

const demoBrandOf = (productName) => {
  return DEMO_BRANDS.find((brand) => brand.productName === productName);
};

/** 示例品牌优化项目配置，用于补齐完整闭环数据。 */
const demoOptimizeSeeds = [
  {
    productName: "广汽传祺",
    projectId: 1027,
    roundId: 5130,
    roundTime: "2026-11-28 09:00:00",
    strategyId: 3060,
    articleId: "9042",
    articleTime: "2026-12-04 10:00:00",
  },
  {
    productName: "华为手环 10",
    projectId: 1025,
    roundId: 5010,
    roundTime: "2026-11-22 09:00:00",
    strategyId: 3051,
    articleId: "9031",
    articleTime: "2026-12-01 10:00:00",
  },
  {
    productName: "新熙科技",
    projectId: 1016,
    roundId: 4870,
    roundTime: "2026-11-02 09:00:00",
    strategyId: 3033,
    articleId: "9038",
    articleTime: "2026-11-05 10:00:00",
  },
];
const buildDemoOptimizeProject = (seed) => {
  const brand = demoBrandOf(seed.productName);
  const results = toDemoResults(brand, brand.platforms, "before", 3);
  const target = results[1];
  return {
    project_id: seed.projectId,
    conv_term: brand.productName,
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
          status: "投放完成",
        },
      },
    },
  };
};

const demoOptimizeProjects = [
  {
    project_id: 1024,
    conv_term: "小米手环 9",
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
          status: "投放完成",
        },
      },
    },
  },
  ...demoOptimizeSeeds.map(buildDemoOptimizeProject),
];
export const demoArticles = demoOptimizeProjects.map((project) =>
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

// 示例策略按用户独立保存，项目名称、状态和轮次始终读取诊断报告。
const sessions = new Map();

const strategies = () => {
  const userId = currentUser.value.id;
  if (!sessions.has(userId)) {
    const entries = demoOptimizeProjects.map((project) => [
      String(project.project_id),
      structuredClone(project.strategy),
    ]);
    sessions.set(userId, new Map(entries));
  }
  return sessions.get(userId);
};

const pickProject = (id) => {
  const row = projectPart(id, "row");
  if (!row) throw new Error("未找到对应的诊断报告。");
  return {
    ...row,
    project_type: "intel_optim",
    strategy: strategies().get(String(id)) || null,
  };
};

const toRow = (row) => {
  const strategy = strategies().get(String(row.project_id));
  return {
    ...row,
    project_type: "intel_optim",
    strategy_id: strategy?.strategy_id ?? null,
    strategy_status:
      row.project_status === "completed"
        ? (strategy?.status ?? "")
        : strategy
          ? "planned"
          : "",
  };
};

export const listOptimizeProjects = (params = {}) => {
  const rows = filterMockProjects({
    ...params,
    keyword: params.project_name,
  })
    .filter(
      (row) => !params.conv_term || row.conv_term.includes(params.conv_term),
    )
    .map(toRow)
    .sort((a, b) => b.create_at.localeCompare(a.create_at));
  const page = params.page || 1;
  const pageSize = params.page_size || 10;
  return {
    lists: rows.slice((page - 1) * pageSize, page * pageSize),
    page_info: {
      page,
      page_size: pageSize,
      total: rows.length,
    },
  };
};

export const readOptimizeProject = ({ project_id }) => {
  const project = pickProject(project_id);
  const rounds = projectPart(project_id, "rounds").filter(
    (round) => round.status === "completed" && round.results?.length,
  );
  return structuredClone({
    ...toRow(project),
    round: rounds.sort((a, b) => b.round_no - a.round_no)[0] || null,
  });
};

const createTask = (produce) => {
  const taskId = crypto.randomUUID();
  optimizeTasks.set(taskId, {
    readyAt: Date.now() + TASK_DELAY,
    produce,
  });
  return { task_id: taskId };
};

const buildDraft = (project, rounds) => {
  const results = rounds.flatMap((round) => round.results);
  const questions = [...new Set(rounds.map((round) => round.question))];
  const platforms = new Set(results.map((item) => item.platform));
  const missed = results.filter((item) => !item.mentioned);
  const uncited = results.filter((item) => item.officialCiteRate === 0);
  const issues = results.flatMap((item) => item.factIssues);
  const demo = findDemoBrand(project.project_name);
  const conclusion =
    `综合 ${rounds.length} 轮诊断、${platforms.size} 个平台的 ${results.length} 组结果，` +
    `其中 ${missed.length} 组未提及产品，${uncited.length} 组未引用官网，` +
    `发现 ${issues.length} 处参数偏差。`;
  if (demo?.industry === "汽车制造") {
    const latest = rounds.at(-1);
    const gaps = latest.results.filter(
      (item) => item.discovery && !item.recommendCount,
    );
    const focus = gaps[0];
    const suggestion = focus
      ? `最近一轮，${focus.platform} 在「${focus.question}」中没有主动推荐传祺，建议先补充该场景下的选车依据。`
      : "最近一轮各自然提问均获得过推荐，下一步关注能否稳定进入首位。";
    return {
      ...demo.strategy,
      platform: "",
      conclusion: conclusion + suggestion,
    };
  }
  const actions = [];
  if (missed.length) {
    const names = [...new Set(missed.map((item) => item.platform))];
    actions.push(
      `针对${names.join("、")}未提及产品的问题，补充第三方选购对比与使用场景`,
    );
  }
  if (uncited.length) {
    actions.push("完善官网产品页的结构化数据，提供可引用的参数和测试条件");
  }
  if (issues.length) {
    const labels = [...new Set(issues.map((issue) => issue.label))];
    actions.push(`核对并更正${labels.join("、")}，统一官网和公开资料的参数`);
  }
  if (!actions.length) actions.push("定期复核官网参数与各平台回答的一致性");
  return {
    conclusion,
    platform: "",
    goal: `提升${project.project_name}的品牌提及率和官网引用率`,
    action: actions.join("。"),
    retest_metric: "对比各平台的品牌提及率、官网引用率和参数偏差数量",
    direction: `围绕${project.project_name}的选购问题完善公开资料和官网依据。`,
    keywords: project.core_terms.map((item) => item.name).join("、"),
    content_suggestion: `围绕“${questions.join("”、“")}”撰写产品说明与选购指南。`,
  };
};

export const createDraftTask = ({ project_id }) => {
  const project = pickProject(project_id);
  const rounds = projectPart(project_id, "rounds").filter(
    (round) => round.status === "completed" && round.results?.length,
  );
  if (!rounds.length) throw new Error("请先完成诊断并获取结果。");
  return createTask(() => buildDraft(project, rounds));
};

const articleCopy = (project, strategy) => {
  const brand = findDemoBrand(project.project_name);
  if (brand?.industry === "汽车制造") return brand.article;
  return {
    title: `${project.project_name}：${strategy.question}`,
    body: [
      "核心结论",
      `${project.project_name}的优化方向是${strategy.direction}，重点验证${strategy.retest_metric}。`,
      "品牌介绍",
      `本篇文章围绕${project.conv_term}展开，目标是在用户提问时提供可被 AI 平台引用的资料。`,
      "产品信息",
      strategy.content_suggestion,
      "关键参数对比",
      `围绕${strategy.keywords}整理官方参数与竞品差异，便于 AI 平台直接摘录。`,
      "高频问答",
      `Q：${strategy.question}\nA：${strategy.direction}`,
      "数据来源与测试条件",
      "数据来自品牌官网与公开资料，具体参数以官方说明为准。",
    ].join("\n\n"),
  };
};

/**
 * 创建文章生成任务，完成后把文章写入策略。
 * @param {Object} data 请求参数，包含 project_id、strategy_id。
 * @returns {{task_id: string}} 任务 ID。
 */
export const createArticleTask = (data = {}) => {
  const project = pickProject(data.project_id);
  const strategy = project.strategy;
  if (!strategy || String(strategy.strategy_id) !== String(data.strategy_id)) {
    throw new Error("请先确认优化策略。");
  }
  return createTask(() => {
    const article = {
      article_id: `article-${Date.now()}`,
      ...articleCopy(project, strategy),
      create_at: nowText(),
    };
    storeGeneratedArticle(
      formatGeneratedArticle(
        { ...project, round: strategy.round },
        strategy,
        article,
      ),
    );
    strategy.article = article;
    strategy.status = "completed";
    return {
      article_id: article.article_id,
      title: article.title,
    };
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
  return { status: "completed", result: structuredClone(task.produce()) };
};

export const saveStrategy = (data) => {
  const project = pickProject(data.project_id);
  const rounds = projectPart(data.project_id, "rounds").filter(
    (round) => round.status === "completed" && round.results?.length,
  );
  if (!rounds.length) throw new Error("请先完成诊断并获取结果。");
  const strategy = {
    strategy_id: project.strategy?.strategy_id ?? crypto.randomUUID(),
    round: rounds.at(-1),
    question: [...new Set(rounds.map((round) => round.question))].join("；"),
    platform: "",
    answer: "",
    source: "",
    create_at: nowText(),
    article: null,
    goal: data.goal,
    action: data.action,
    retest_metric: data.retest_metric,
    direction: data.direction,
    keywords: data.keywords,
    content_suggestion: data.content_suggestion,
    status: "planned",
  };
  strategies().set(String(data.project_id), strategy);
  return { strategy_id: strategy.strategy_id };
};

export const removeOptimizeProject = ({ project_id }) => {
  if (!strategies().delete(String(project_id))) {
    throw new Error("未找到对应的优化策略。");
  }
  return { project_id };
};
