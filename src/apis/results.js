import { listResults, readResult } from "../mocks/results.js";
// import request from "../utils/request.js";

/** 查询已执行策略的结果摘要。 */
export const getOptimizationResults = (params = {}) => {
  // return request({
  //   url: "/optimization-results",
  //   method: "get",
  //   params,
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: listResults(),
  }));
};

/** 查询指定项目和策略的完整对比报告。 */
export const getOptimizationResultDetail = (params) => {
  // return request({
  //   url: `/projects/${encodeURIComponent(params.project_id)}/strategies/${encodeURIComponent(params.strategy_id)}/result`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: readResult(params),
  }));
};
