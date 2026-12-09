import request from "../utils/request.js";
import { listResults, readResult } from "../mocks/results.js";

/** 查询已执行策略的结果摘要。 */
export const getOptimizationResults = (params = {}, opt = {}) => {
  // return request({ url: "/optimization-results", method: "get", params, opt });
  return Promise.resolve().then(() => ({ code: 200, data: listResults() }));
};

/** 查询指定项目和策略的完整对比报告。 */
export const getOptimizationResultDetail = (params, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/strategies/${params.strategy_id}/result`, method: "get", opt });
  return Promise.resolve().then(() => ({ code: 200, data: readResult(params) }));
};
