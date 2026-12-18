import {
  basicInfo,
  diagnosisInfo,
  estimateReport,
  prepareDiagnosis,
} from "../mocks/brandProfile.js";
import { generateQuestions } from "../mocks/diagnosisQuestions.js";
import { startMonitorRound } from "../mocks/projectRecords.js";
import { saveIntentTask } from "../utils/intentTasks.js";
import { mockResponse } from "../mocks/latency.js";
import { readProject } from "../mocks/brandMonitor.js";
import { intentTaskRow, isM8Project } from "../mocks/reportStatus.js";
// import request from "../utils/request.js";

/**
 * 分析品牌基本信息。
 * @param {Object} data 包含产品名称的数据。
 * @returns {Promise<Object>} 接口响应。
 */
export const analyzeBrand = (data) => {
  // return request({
  //   url: "/api/brands/analysis",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() =>
    mockResponse(basicInfo(data.productName), 1000),
  );
};

/**
 * 生成品牌诊断信息。
 * @param {Object} data 包含已确认产品名称的数据。
 * @returns {Promise<Object>} 接口响应。
 */
export const getBrandDiagnosisInfo = (data) => {
  // return request({
  //   url: "/api/brands/diagnosis/profile",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() =>
    mockResponse(diagnosisInfo(data.productName), 750),
  );
};

/**
 * 生成分组诊断问句。
 * @param {Object} data 产品名称及已确认的品牌诊断信息。
 * @returns {Promise<Object>} 接口响应。
 */
export const getDiagnosisQuestions = (data) => {
  // return request({
  //   url: "/api/brands/diagnosis/questions",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() =>
    mockResponse(generateQuestions(data), 550),
  );
};

/**
 * 预估每份诊断报告的积分。
 * @param {Object} data 问句数量、平台、采样轮次和任务周期。
 * @returns {Promise<Object>} 接口响应。
 */
export const getDiagnosisQuote = (data) => {
  // return request({
  //   url: "/api/brands/diagnosis/quote",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() => mockResponse(estimateReport(data), 250));
};

/**
 * 启动首轮品牌诊断。
 * @param {Object} data 品牌信息、已选问句和监控配置。
 * @returns {Promise<Object>} 接口响应。
 */
export const startBrandDiagnosis = (data) => {
  // return request({
  //   url: "/api/brands/diagnosis",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(async () => {
    startMonitorRound(prepareDiagnosis(data));
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const project = readProject(data.userId, data.projectId);
    if (!project) throw new Error("项目不存在，请刷新后重试。");
    const ready =
      isM8Project(project.brand.productName) &&
      project.rounds.at(-1)?.status === "completed";
    return {
      code: 200,
      data: {
        ...project,
        report_id: ready ? "m8" : project.id,
        reportReady: ready,
      },
    };
  });
};

/**
 * 提交用户意图洞察任务。
 * @param {Object} data 品牌信息与分析范围。
 * @returns {Promise<Object>} 接口响应。
 */
export const submitIntentInsight = (data) => {
  // return request({
  //   url: "/api/brands/intent-insights",
  //   method: "post",
  //   data: { ...data },
  // });
  return Promise.resolve().then(() =>
    mockResponse(intentTaskRow(saveIntentTask(data)), 1200),
  );
};
