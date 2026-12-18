import {
  intentList,
  intentReport,
  visibilityModule,
  replyPage,
  replyDetail,
} from "../mocks/reports.js";
import { mockResponse } from "../mocks/latency.js";
// import request from "../utils/request.js";

/**
 * 查询当前用户的洞察报告列表。
 * @returns {Promise<Object>} 接口响应。
 */
export const getIntentReports = () => {
  // return request({
  //   url: "/api/reports/intent",
  //   method: "get",
  // });
  return Promise.resolve().then(() => mockResponse(intentList(), 400));
};

/**
 * 获取用户意图洞察报告。
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 接口响应。
 */
export const getIntentReport = (reportId) => {
  // return request({
  //   url: `/api/reports/intent/${encodeURIComponent(reportId)}`,
  //   method: "get",
  // });
  return Promise.resolve().then(async () =>
    mockResponse(await intentReport(reportId), 800),
  );
};

/**
 * 删除用户洞察报告。
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 接口响应。
 */
export const deleteIntentReport = (reportId) => {
  // return request({
  //   url: `/api/reports/intent/${encodeURIComponent(reportId)}`,
  //   method: "delete",
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: { report_id: reportId },
  }));
};

/**
 * 整体表现总览
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 平台、采样、评分摘要和评分趋势。
 */
export const getVisibilityOverview = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/overview`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "overview"));
};

/**
 * 内容质量
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 质量指标、质量趋势和低分提问词。
 */
export const getVisibilityQuality = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/quality`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "quality"));
};

/**
 * 品牌曝光分析
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 曝光指标、品牌榜单、可见性趋势和低分提问词。
 */
export const getVisibilityExposure = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/exposure`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "exposure"));
};

/**
 * 品牌情感分析
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 情感指标、品牌对比和低分提问词。
 */
export const getVisibilitySentiment = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/sentiment`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "sentiment"));
};

/**
 * 引用源分析
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 综合引用和各平台引用源榜单。
 */
export const getVisibilitySources = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/sources`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "sources"));
};

/**
 * 直接引用分析
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 各平台直接引用统计和站点明细。
 */
export const getVisibilityDirect = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/direct`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "direct"));
};

/**
 * 商品卡分析
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 商品卡状态和说明。
 */
export const getVisibilityCards = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/cards`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => visibilityModule(reportId, "cards"));
};

/**
 * 查询诊断回复明细列表。
 * @param {string} reportId 报告 ID。
 * @param {Object} params 页码、每页数量、关键词与平台、意图、轮次等筛选条件。
 * @returns {Promise<Object>} 接口响应。
 */
export const getReportReplies = (reportId, params) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/replies`,
  //   method: "get",
  //   params: { ...params },
  // });
  return Promise.resolve().then(async () => ({
    code: 200,
    data: await replyPage(reportId, params),
  }));
};

/**
 * 获取单条回答及核验依据。
 * @param {string} reportId 报告 ID。
 * @param {string} replyId 回复 ID。
 * @returns {Promise<Object>} 接口响应。
 */
export const getReportReply = (reportId, replyId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}/replies/${encodeURIComponent(replyId)}`,
  //   method: "get",
  // });
  return Promise.resolve().then(async () => ({
    code: 200,
    data: await replyDetail(reportId, replyId),
  }));
};
