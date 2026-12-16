import { currentUser } from "../stores/modules/account.js";
import { readIntentTasks } from "../utils/intentTasks.js";

const requireSample = (reportId) => {
  if (reportId !== "m8")
    throw new Error("未找到对应报告，请返回列表重新选择。");
};

export const intentList = () => ({
  lists: [
    {
      id: "m8-20261214",
      report_id: "m8",
      sample: true,
      profile: {
        brandName: "传祺M8",
        queryDate: "2026-12-14",
      },
    },
    ...readIntentTasks(currentUser.value.id),
  ],
});

export const intentReport = async (reportId) => {
  requireSample(reportId);
  return (await import("./intentM8.json")).default;
};

export const visibilityReport = async (reportId) => {
  requireSample(reportId);
  return (await import("./visibility/report.json")).default;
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
