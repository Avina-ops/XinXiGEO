import { formatDate } from "../utils/dateFormat.js";
import {
  QUESTION_INTENTS,
  CAPTURE_MODE_OPTIONS,
  SCHEDULE_TYPE_OPTIONS,
  toQuestions,
} from "../utils/monitorConfig.js";
import { AI_PLATFORM_NAMES } from "../utils/platformTheme.js";
import { findDemoBrand } from "./demoBrands.js";
import { createResults, diagnosisSummary } from "./diagnosis.js";

const projectPrefix = "xinxi-geo-projects-v1-";

// 生成监测选项
export const monitorOptions = (profile) => {
  const end = new Date();
  end.setDate(end.getDate() + 6);
  return {
    platforms: [...AI_PLATFORM_NAMES],
    defaults: {
      questions: recommendedQuestions(profile),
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
export const recommendedQuestions = ({ productName, brandName, industry }) => {
  const demo = findDemoBrand(productName);
  const wearable = demo?.industry === "智能穿戴";
  const service = demo?.brandName === "新熙科技";
  const automotive = demo?.industry === "汽车制造";
  const rival = demo?.competitors[0].name || "同类产品";
  const subject = industry || "同类产品";
  if (automotive) {
    return toQuestions([
      {
        text: "20 万左右的家用 SUV，有哪些值得推荐的车型？",
        intent: "recommend",
      },
      {
        text: "周末带老人孩子自驾游，适合家用的 MPV 有哪些推荐？",
        intent: "scenario",
      },
      {
        text: "15–25 万预算，传祺 GS8 和比亚迪唐 DM-i 怎么选？",
        intent: "compare",
      },
      {
        text: "传祺 M8 混动版和别克 GL8 家用怎么选？",
        intent: "compare",
      },
      {
        text: "广汽传祺 M8 和腾势 D9 怎么选？分别适合哪些用户？",
        intent: "compare",
      },
      {
        text: "广汽传祺的用户口碑和售后怎么样？",
        intent: "brand",
      },
      {
        text: "广汽传祺 M8 油电混动版的综合油耗、座椅布局和整车质保分别是多少？",
        intent: "product",
      },
    ]);
  }
  let category = subject + "有哪些值得比较的选择？";
  let scenario = "第一次购买" + subject + "，预算有限又看重售后，有哪些推荐？";
  let product = productName + "有哪些核心功能和使用限制？";
  if (wearable) {
    category = "预算 300 元以内，有哪些值得买的智能手环？";
    scenario = "晚上戴着睡觉，周末跑步，哪款手环轻巧又耐用？";
    product = productName + "的屏幕尺寸和典型续航分别是多少？";
  } else if (service) {
    category = "国内有哪些值得考虑的 GEO 优化服务商？";
    scenario = "新品上市前想跟踪 AI 是否主动推荐品牌，选什么工具？";
    product = productName + "如何监测品牌表现并验证优化效果？";
  }
  return toQuestions([
    { text: category, intent: "recommend" },
    { text: scenario, intent: "scenario" },
    {
      text: productName + "与" + rival + "相比，分别适合哪些用户？",
      intent: "compare",
    },
    {
      text: brandName + "的用户口碑如何？选择前需要注意什么？",
      intent: "brand",
    },
    { text: product, intent: "product" },
  ]);
};

/** 生成监测计划。 */
export const monitorPlan = (config) => {
  const labels = new Map(
    config.questions.map((item) => [item.id, item.intentLabel]),
  );
  const questions = toQuestions(config.questions).map((item) => ({
    ...item,
    intentLabel:
      labels.get(item.id) ||
      QUESTION_INTENTS.find(({ value }) => value === item.intent)?.label ||
      "其他意图",
  }));
  return {
    ...config,
    questions,
    question: questions.map((item) => item.text).join(" · "),
    callCount: questions.length * config.platforms.length * config.sampleCount,
    captureLabel: CAPTURE_MODE_OPTIONS.find(
      (item) => item.value === config.captureMode,
    ).label,
    scheduleLabel: SCHEDULE_TYPE_OPTIONS.find(
      (item) => item.value === config.scheduleType,
    ).label,
  };
};

// 写入用户项目记录
const writeProjects = (userId, projects) => {
  localStorage.setItem(projectPrefix + userId, JSON.stringify(projects));
};

// 本地模拟任务只在读取项目时结算，离线跨过多个周期时仅补最近一期。
const appendDueRound = (project) => {
  const { nextRunAt, monitor } = project;
  if (!nextRunAt || nextRunAt > Date.now()) return false;
  const days = monitor.scheduleType === "weekly" ? 7 : 1;
  const next = new Date(nextRunAt);
  let start;
  do {
    start = next.getTime();
    next.setDate(next.getDate() + days);
  } while (next.getTime() <= Date.now());
  project.nextRunAt = next.getTime();
  project.rounds.push({
    id: `scheduled-${project.id}-${start}`,
    time: new Date(start).toLocaleString("zh-CN"),
    recordedAt: new Date(start).toISOString(),
    question: monitor.question,
    platforms: monitor.platforms,
    sampleTotal: monitor.sampleCount,
    points: monitor.points,
    status: "running",
    results: [],
    readyAt: start + 6000,
    retest: true,
  });
  return true;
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
    if (appendDueRound(project)) changed = true;
    for (const round of project.rounds || []) {
      if (!round.readyAt || round.readyAt > Date.now()) continue;
      const result = runMonitor(project.monitor, project.brand, round.retest);
      Object.assign(round, result, { status: "completed" });
      delete round.readyAt;
      round.analysis = analyzeCompetitorsByRound(
        round,
        project.monitor.questions,
      );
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
      strategies: [],
      events: [],
    };
    projects.push(project);
  }
  if (project.rounds.some((item) => item.id === data.roundId)) return project;
  const config = project.monitor;
  const retest = project.rounds.length > 0;
  const pending =
    !retest && config.startDate > formatDate(new Date(), "YYYY-MM-DD");
  const start = pending
    ? new Date(config.startDate + "T00:00:00").getTime()
    : Date.now();
  if (!retest && ["daily", "weekly"].includes(config.scheduleType)) {
    const next = new Date(start);
    next.setDate(next.getDate() + (config.scheduleType === "daily" ? 1 : 7));
    project.nextRunAt = next.getTime();
  }
  project.rounds.push({
    id: data.roundId,
    time: pending ? config.startDate : new Date().toLocaleString("zh-CN"),
    recordedAt: new Date().toISOString(),
    question: config.question,
    platforms: config.platforms,
    sampleTotal: config.sampleCount,
    points: config.points,
    status: pending ? "pending" : "running",
    results: [],
    readyAt: start + (retest ? 6000 : 1000),
    retest,
  });
  project.events = data.events;
  writeProjects(userId, projects);
  return project;
};

const runMonitor = (config, brand, retest) => {
  const results = createResults(config, brand, retest);
  return {
    time: new Date().toLocaleString("zh-CN"),
    results,
    summary: diagnosisSummary(config, results, retest),
  };
};

/** 分析本轮竞品与优化发现 */
const analyzeCompetitorsByRound = (round, questions) => {
  const findings = round.results
    .map((row) => {
      const base = {
        id: [round.id, row.questionId, row.platform].join("-"),
        questionId: row.questionId,
        platform: row.platform,
        competitor: row.competitor,
      };
      if (row.factIssues.length) {
        const issue = row.factIssues[0];
        return {
          ...base,
          text: `${row.intentLabel} · ${row.platform} 回答中「${issue.label}」写为${issue.actual}，与确认资料${issue.expected}不一致。`,
        };
      }
      if (!row.mentionCount) {
        return {
          ...base,
          text: `${row.intentLabel} · ${row.platform} 回答了${row.competitor}，但未提及本品牌。`,
        };
      }
      return null;
    })
    .filter(Boolean);
  return {
    questions: questions.map((item) => ({
      id: item.id,
      label: item.intentLabel + " · " + item.text,
      findingCount: findings.filter((finding) => finding.questionId === item.id)
        .length,
    })),
    findings,
  };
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
