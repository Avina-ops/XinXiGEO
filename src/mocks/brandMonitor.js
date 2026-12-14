import { formatDate } from "../utils/dateFormat.js";
import {
  getMonitorPoints,
  getRecommendedQuestions,
  toQuestions,
} from "../utils/monitorConfig.js";
import { AI_PLATFORM_NAMES } from "../utils/platformTheme.js";
import { findDemoBrand, toDemoResults } from "./demoBrands.js";
import { resultRates } from "./resultRates.js";

const projectPrefix = "xinxi-geo-projects-v1-";

// 生成监测选项
export const monitorOptions = (profile) => {
  const end = new Date();
  end.setDate(end.getDate() + 6);
  const demo = findDemoBrand(profile.productName);
  return {
    platforms: [...AI_PLATFORM_NAMES],
    defaults: {
      questions: toQuestions([
        {
          text: demo?.question || `哪些${profile.productName}值得买？`,
          intent: "recommend",
        },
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

// 结算到期轮次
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
      round.analysis = analyzeCompetitorsByRound(round);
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
    sampleTotal: config.sampleCount || 1,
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

const fallbackCompetitors = (brand) => {
  const name = brand.brandName || "本品牌";
  return [`${name}竞品 A`, `${name}竞品 B`, `${name}竞品 C`];
};

/** 生成未收录品牌的通用平台回答 */
const buildFallbackResult = (config, brand, platform, index, retest) => {
  const sampleTotal = config.sampleCount || 1;
  const mentioned = retest || index % 3 !== 2;
  const mentionCount = mentioned ? Math.max(1, sampleTotal - (index % 2)) : 0;
  const officialCited =
    Boolean(brand.website) && (retest ? index === 0 : index % 4 === 0);
  const competitors = fallbackCompetitors(brand);
  const competitor = competitors[index % competitors.length];
  const citations = [];
  if (officialCited) {
    citations.push({
      name: "品牌官网",
      url: brand.website,
      official: true,
    });
  }
  if (mentioned || officialCited) {
    citations.push({
      name: `${platform} 选购指南`,
      url: "",
      official: false,
    });
  }
  const row = {
    platform,
    competitor,
    mentioned,
    cited: officialCited,
    mentionCount,
    position: mentioned ? (index % 3) + 1 : 0,
    sentiment: mentioned ? "positive" : "neutral",
    citations,
    factIssues: [],
    answer:
      (mentioned ? `${brand.brandName || "本品牌"}可作为备选。` : "") +
      `${competitor}被提及，建议补充可核实的产品参数与售后说明后再比较。`,
    source: officialCited
      ? brand.website
      : mentioned
        ? `第三方选购指南（模拟）· ${platform}`
        : "",
  };
  return { ...row, ...resultRates(row, sampleTotal) };
};

const runMonitor = (config, brand, retest = false) => {
  const question = toQuestions(config.questions)[0]?.text || "";
  const demo = findDemoBrand(brand.productName);
  const results = demo
    ? toDemoResults(
        demo,
        config.platforms,
        retest ? "after" : "before",
        config.sampleCount || 1,
      )
    : config.platforms.map((platform, index) =>
        buildFallbackResult(config, brand, platform, index, retest),
      );
  return {
    time: new Date().toLocaleString("zh-CN"),
    question,
    sampleTotal: config.sampleCount || 1,
    results,
    competitors: demo
      ? demo.competitors.map((item) => item.name)
      : fallbackCompetitors(brand),
  };
};

/** 分析本轮竞品与优化发现 */
const analyzeCompetitorsByRound = (round) => {
  const competitors = [
    ...new Set(round.results.map((item) => item.competitor).filter(Boolean)),
  ];
  // 直接复用轮次结果
  const rows = round.results;
  const findings = rows
    .map((row) => {
      const base = {
        id: `${round.id}-${row.platform}`,
        platform: row.platform,
        competitor: row.competitor,
      };
      if (row.factIssues.length) {
        const issue = row.factIssues[0];
        return {
          ...base,
          text: `${row.platform} 回答中「${issue.label}」写为${issue.actual}，与官网${issue.expected}不一致。`,
        };
      }
      if (!row.mentionCount) {
        return {
          ...base,
          text: `${row.platform} 回答了${row.competitor}，但未提及本品牌。`,
        };
      }
      return null;
    })
    .filter(Boolean);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    time: new Date().toLocaleString("zh-CN"),
    roundId: round.id,
    sampleTotal: round.sampleTotal,
    competitors,
    rows,
    findings,
    overview: findings.length
      ? `本轮有 ${findings.length} 个问题可优化，建议优先处理参数偏差与未提及平台。`
      : "本轮各平台均已提及本品牌，暂无明显优化机会。",
  };
};

// 模拟响应延迟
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
