import { researchProfile } from "../mocks/brandProfile.js";
import {
  simulateResponse,
  monitorOptions,
  monitorPlan,
  recommendedQuestions,
} from "../mocks/brandMonitor.js";
import {
  readMonitorProject,
  startMonitorRound,
} from "../mocks/projectRecords.js";
import request from "../utils/request.js";

/**
 * 分析产品对应的品牌资料。
 * @param {{productName: string}} data 产品名称。
 * @returns {Promise<Object>} 接口响应。
 */
export const analyzeBrand = (data) => {
  // return request({ url: "/api/brands/analysis", method: "post", data });
  return simulateResponse(() => researchProfile(data.productName));
};

export const saveBrandProfile = (data) => {
  // return request({ url: "/api/brands/profile", method: "put", data });
  return simulateResponse(() => ({ ...data }));
};

export const getBrandMonitorOptions = (params) => {
  // return request({ url: "/api/brands/monitor/options", method: "get", params });
  return simulateResponse(() => monitorOptions(params));
};

/**
 * 按品牌词推荐监控问题。
 * @param {{brandName: string, productName: string}} params 品牌与产品名称。
 * @returns {Promise<Object>} 接口响应。
 */
export const recommendBrandQuestions = (params) => {
  // return request({ url: "/api/brands/monitor/questions/recommend", method: "get", params });
  return simulateResponse(() => recommendedQuestions(params));
};

export const previewBrandMonitorPlan = (data) => {
  // return request({ url: "/api/brands/monitor/plan", method: "post", data });
  return simulateResponse(() => monitorPlan(data));
};

export const startBrandMonitorRound = (data) => {
  // return request({ url: `/api/brands/projects/${data.projectId}/rounds`, method: "post", data });
  return simulateResponse(() => startMonitorRound(data));
};

export const getBrandMonitorProject = (params) => {
  // return request({ url: `/api/brands/projects/${params.projectId}`, method: "get", params });
  return simulateResponse(() => readMonitorProject(params));
};
