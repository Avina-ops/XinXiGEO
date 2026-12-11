import { formatDate } from "../utils/dateFormat.js";
import {
  getMonitorPoints,
  getRecommendedQuestions,
  toQuestions,
} from "../utils/monitorConfig.js";
import { AI_PLATFORM_NAMES } from "../utils/platformTheme.js";

const projectPrefix = "xinxi-geo-projects-v1-";

// 生成监测选项
export const monitorOptions = (profile) => {
  const end = new Date();
  end.setDate(end.getDate() + 6);
  return {
    platforms: [...AI_PLATFORM_NAMES],
    defaults: {
      questions: toQuestions([
        { text: `哪些${profile.productName}值得买？`, intent: "recommend" },
      ]),
      platforms: ["豆包", "DeepSeek", "Kimi"],
      sampleCount: 3,
      captureMode: "consumer_web",
      scheduleType: "once",
      dates: [
        formatDate(new Date(), "YYYY-MM-DD"),
        formatDate(end, "YYYY-MM-DD"),
      ],
    },
  };
};

/** 按品牌资料推荐监控问题。 */
export const recommendedQuestions = (profile) =>
  toQuestions(getRecommendedQuestions(profile));

/** 生成监测计划。 */
export const monitorPlan = (config) => {
  const questions = toQuestions(config.questions);
  return {
    ...config,
    questions,
    points: getMonitorPoints(
      questions.length,
      config.platforms.length,
      config.sampleCount,
    ),
  };
};

// 写入用户项目记录
const writeProjects = (userId, projects) => {
  localStorage.setItem(projectPrefix + userId, JSON.stringify(projects));
};

// 读取用户项目时结算到期轮次，离开创建页后仍能在记录中取得结果。
export const readProjects = (userId) => {
  const projects = JSON.parse(
    localStorage.getItem(projectPrefix + userId) || "[]",
  );
  if (!Array.isArray(projects))
    throw new Error("项目记录无法读取，请检查浏览器存储。");
  let changed = false;
  for (const project of projects) {
    for (const round of project.rounds || []) {
      if (!round.readyAt || round.readyAt > Date.now()) continue;
      const result = runMonitor(project.monitor, project.brand, round.retest);
      Object.assign(round, result, { pending: false, status: "done" });
      delete round.readyAt;
      round.analysis = analyzeCompetitorsByRound(round, project.brand);
      (project.analyses ||= []).push(round.analysis);
      (project.events ||= []).push({
        id: round.id,
        time: round.time,
        title: "监测结果",
        role: "assistant",
        text: round.results
          .map((item) => `${item.platform}：${item.answer}`)
          .join("\n"),
      });
      changed = true;
    }
  }
  if (changed) writeProjects(userId, projects);
  return projects;
};

export const readProject = (userId, projectId) => {
  return readProjects(userId).find((item) => item.id === projectId) || null;
};

export const patchProject = (userId, projectId, patch) => {
  const projects = readProjects(userId);
  const project = projects.find((item) => item.id === projectId);
  if (!project) throw new Error("项目不存在，请刷新后重试。");
  Object.assign(project, patch);
  writeProjects(userId, projects);
  return project;
};

export const startRound = (userId, data) => {
  const projects = readProjects(userId);
  let project = projects.find((item) => item.id === data.projectId);
  if (!project) {
    if (!data.brand) throw new Error("项目不存在，请刷新后重试。");
    project = {
      id: data.projectId,
      brand: data.brand,
      monitor: data.config,
      rounds: [],
      analyses: [],
      strategies: [],
      events: [],
    };
    projects.push(project);
  }
  if (project.rounds.some((item) => item.id === data.roundId)) return project;
  const config = project.monitor;
  const question = toQuestions(config.questions)[0]?.text || "";
  const retest = project.rounds.length > 0;
  const pending =
    !retest && config.startDate > formatDate(new Date(), "YYYY-MM-DD");
  const start = pending
    ? new Date(config.startDate + "T00:00:00").getTime()
    : Date.now();
  project.rounds.push({
    id: data.roundId,
    time: pending ? config.startDate : new Date().toLocaleString("zh-CN"),
    recordedAt: new Date().toISOString(),
    question,
    platforms: config.platforms,
    points: monitorPlan(config).points,
    status: pending ? "scheduled" : "monitoring",
    results: [],
    readyAt: start + 6000,
    retest,
    pending,
  });
  project.events = data.events;
  writeProjects(userId, projects);
  return project;
};

const mockCompetitors = ["华为手环 9", "荣耀手环 9", "Keep 手环 4"];

const runMonitor = (config, brand, retest = false) => {
  const question = toQuestions(config.questions)[0]?.text || "";
  const results = config.platforms.map((platform, index) => {
    const competitor = mockCompetitors[index % mockCompetitors.length];
    const mentioned = retest || index % 3 !== 2;
    const cited = retest
      ? Boolean(brand.website && index === 0)
      : index % 4 === 0;
    return {
      platform,
      mentioned,
      cited,
      competitor,
      answer:
        (mentioned ? `${brand.brandName || "本品牌"}可作为备选。` : "") +
        `${competitor}被提及，理由是续航测试条件更清楚，可比较功能与售后。`,
      source:
        retest && brand.website && index === 0
          ? brand.website
          : `第三方选购指南（模拟）· ${platform}`,
    };
  });
  return {
    time: new Date().toLocaleString("zh-CN"),
    question,
    results,
    competitors: [...mockCompetitors],
  };
};

/**
 * 针对某一轮结果分析实际出现的竞品，并给出可发起优化的发现。
 * @param {Object} round 监测轮次。
 * @param {Object} brand 品牌资料。
 * @param {string[]} extraCompetitors 用户补充的比较对象。
 * @returns {Promise<Object>} 竞品分析结果。
 */
const analyzeCompetitorsByRound = (round, brand, extraCompetitors = []) => {
  const found = [
    ...new Set(round.results.map((item) => item.competitor).filter(Boolean)),
  ];
  const competitors = [
    ...found,
    ...extraCompetitors.filter((item) => item && !found.includes(item)),
  ];
  const rows = round.results.map((result) => ({
    platform: result.platform,
    competitor: result.competitor,
    mentioned: result.mentioned,
    reason: result.mentioned
      ? "提及本品牌，竞品同时被比较"
      : "未提及本品牌，竞品被提及",
    cited: result.cited,
    answer: result.answer,
    source: result.source,
  }));
  const findings = rows
    .filter((row) => !row.answer.includes(brand.brandName || "本品牌"))
    .map((row) => ({
      id: `${round.id}-${row.platform}`,
      platform: row.platform,
      competitor: row.competitor,
      text: `${row.platform} 提到了${row.competitor}的续航，却未说明本品牌的续航测试条件。`,
    }));
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    time: new Date().toLocaleString("zh-CN"),
    roundId: round.id,
    competitors,
    rows,
    findings,
    overview: findings.length
      ? `本轮有 ${findings.length} 个平台未提及本品牌，建议核对官网资料后决定是否优化。`
      : "本轮各平台均已提及本品牌，暂无明显优化机会。",
  };
};

// 模拟接口响应延迟，让页面按实际请求时序显示等待状态。
export const simulateResponse = (produce) => {
  return new Promise((resolve) => setTimeout(resolve, 1200)).then(() => ({
    code: 200,
    data: produce(),
  }));
};

export const removeStoredProject = (userId, id) => {
  const projects = readProjects(userId);
  if (projects.some((project) => project.id === id)) {
    writeProjects(
      userId,
      projects.filter((project) => project.id !== id),
    );
  }
};
