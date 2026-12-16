import { projectPage } from "../mocks/projectRecords.js";
import request from "../utils/request.js";
import {
  intentList,
  intentReport,
  visibilityReport,
  replyPage,
  replyDetail,
} from "../mocks/reports.js";

/**
 * 查询当前用户的洞察报告列表。
 * @returns {Promise<Object>} 接口响应。
 */
export const getIntentReports = () => {
  // return request({
  //   url: "/api/reports/intent",
  //   method: "get",
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: intentList(),
  }));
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
  return Promise.resolve().then(async () => ({
    code: 200,
    data: await intentReport(reportId),
  }));
};

/**
 * 查询可见性诊断报告和进行中的项目。
 * @param {Object} params 分页、关键词、项目状态及起止日期。
 * @returns {Promise<Object>} 包含 lists 和 page_info 的分页响应。
 */
export const getVisibilityList = (params) => {
  // return request({
  //   url: "/projects",
  //   method: "get",
  //   params: { ...params },
  // });
  return Promise.resolve().then(() => projectPage(params, true));
};

/**
 * 获取 AI 可见性诊断报告。
 * @param {string} reportId 报告 ID。
 * @returns {Promise<Object>} 接口响应。
 */
export const getVisibilityReport = (reportId) => {
  // return request({
  //   url: `/api/reports/visibility/${encodeURIComponent(reportId)}`,
  //   method: "get",
  // });
  return Promise.resolve().then(async () => ({
    code: 200,
    data: await visibilityReport(reportId),
  }));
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
