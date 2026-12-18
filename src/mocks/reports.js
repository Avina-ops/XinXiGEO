import { currentUser } from "../stores/modules/account.js";
import { readIntentTasks } from "../utils/intentTasks.js";
import { buildIntentReport } from "./buildIntentReport.js";
import { mockResponse } from "./latency.js";

const requireSample = (reportId) => {
  if (reportId !== "m8")
    throw new Error("未找到对应报告，请返回列表重新选择。");
};

export const intentList = () => ({
  lists: [
    ...readIntentTasks(currentUser.value.id).map((task) => ({
      ...task,
      report_id: task.id,
    })),
    {
      id: "m8-20261214",
      report_id: "m8",
      sample: true,
      profile: {
        brandName: "传祺M8",
      },
    },
  ],
});

export const intentReport = async (reportId) => {
  if (reportId !== "m8") {
    const task = readIntentTasks(currentUser.value.id).find(
      (item) => item.id === reportId,
    );
    if (!task) throw new Error("未找到对应的洞察报告。");
    return buildIntentReport(task);
  }
  return (await import("./intentM8.json")).default;
};

// 整体表现总览
const overview = (report) => ({
  brand: report.brand,
  date: report.date,
  platforms: report.platforms,
  questionCount: report.questionCount,
  sampleCount: report.sampleCount,
  responseCount: report.responseCount,
  expectedCount: report.expectedCount,
  score: report.score,
  trend: report.trend,
  dimensions: report.blocks.map((block) => ({
    key: block.key,
    name: block.name,
    scoreLabel: block.scoreLabel,
    score: block.score,
    labels: block.labels,
    metrics: block.metrics,
    rules: block.rules,
  })),
});

// 各模块共用同一份报告快照，避免评分和趋势口径不一致。
export const visibilityModule = async (reportId, section) => {
  requireSample(reportId);
  const report = (await import("./visibility/report.json")).default;
  const modules = {
    overview: () => overview(report),
    sources: () => ({ sources: report.sources }),
    direct: () => ({ direct: report.direct }),
    cards: () => ({
      cardStatus: report.cardStatus,
      cardNote: report.cardNote,
    }),
  };
  const data = modules[section]
    ? modules[section]()
    : report.blocks.find((block) => block.key === section);
  if (!data) throw new Error("未找到对应的报告模块。");
  return mockResponse(data, 650);
};

const responseRows = async (reportId) => {
  requireSample(reportId);
  return (await import("./visibility/responses.json")).default;
};

const fields = [
  "platform",
  "intent",
  "sample",
  "mentioned",
  "sentiment",
  "status",
];

export const replyPage = async (reportId, params) => {
  const rows = await responseRows(reportId);
  const term = params.keyword?.trim().toLowerCase() || "";
  const matches = rows.filter(
    (row) =>
      (row.question.toLowerCase().includes(term) || row.id.includes(term)) &&
      fields.every((key) => !params[key] || row[key] === params[key]),
  );
  const start = (params.page - 1) * params.page_size;
  const options = {};
  for (const key of fields) {
    options[key] = [...new Set(rows.map((row) => row[key]).filter(Boolean))];
  }
  return {
    lists: matches.slice(start, start + params.page_size),
    options,
    page_info: {
      page: params.page,
      page_size: params.page_size,
      total: matches.length,
    },
  };
};

export const replyDetail = async (reportId, replyId) => {
  const rows = await responseRows(reportId);
  const row = rows.find((item) => item.id === replyId);
  if (!row) throw new Error("未找到回复。");
  const data = await import(`./visibility/q${row.num}.json`);
  const detail = data.default[replyId];
  if (!detail) throw new Error("未找到回复明细。");
  return {
    ...row,
    ...detail,
  };
};
