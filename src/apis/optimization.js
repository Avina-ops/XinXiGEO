import {
  listOptimizeProjects,
  readOptimizeProject,
  createDraftTask,
  readOptimizeTask,
  saveStrategy,
  createArticleTask,
  removeOptimizeProject,
} from "../mocks/optimize.js";
// import request from "../utils/request.js";

/**
 * 获取优化策略项目列表。
 * @param {Object} params 查询参数，包含 page、page_size、project_name、conv_term、project_status、start_date、end_date。
 * @returns {Promise<Object>} 接口响应，data.lists 为项目列表，data.page_info 为分页信息。
 */
export const getOptimizeProjectList = (params = {}) => {
  // return request({
  //   url: "/projects",
  //   method: "get",
  //   params: {
  //     ...params,
  //     project_type: "intel_optim",
  //   },
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: listOptimizeProjects(params),
  }));
};

/**
 * 获取优化项目详情，包含来源监测轮次与已保存的策略。
 * @param {Object} params 查询参数，包含 project_id、strategy_id。
 * @returns {Promise<Object>} 接口响应，data 为项目详情。
 */
export const getOptimizeProjectDetail = (params = {}) => {
  // return request({
  //   url: `/projects/${encodeURIComponent(params.project_id)}`,
  //   method: "get",
  //   params: { strategy_id: params.strategy_id },
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: readOptimizeProject(params),
  }));
};

/**
 * 生成优化策略草案，返回异步任务。
 * @param {Object} data 请求参数，包含 project_id。
 * @returns {Promise<Object>} 接口响应，data.task_id 为任务 ID。
 */
export const generateOptimizeStrategy = (data = {}) => {
  // return request({
  //   url: "/tasks/generate-total-plans-precomputed",
  //   method: "post",
  //   data,
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: createDraftTask(data),
  }));
};

/**
 * 查询优化任务的执行状态。
 * @param {Object} params 查询参数，包含 task_id。
 * @returns {Promise<Object>} 接口响应，data.status 为 running、completed 或 failed。
 */
export const getOptimizeTaskStatus = (params = {}) => {
  // return request({
  //   url: `/tasks/${encodeURIComponent(params.task_id)}/status`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: readOptimizeTask(params),
  }));
};

/**
 * 保存优化策略，未保存过时创建策略。
 * @param {Object} data 请求参数，包含 project_id、strategy_id 与策略字段。
 * @returns {Promise<Object>} 接口响应，data.strategy_id 为策略 ID。
 */
export const saveOptimizeStrategy = (data = {}) => {
  // return request({
  //   url: `/projects/${encodeURIComponent(data.project_id)}/total-plans`,
  //   method: "post",
  //   data,
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: saveStrategy(data),
  }));
};

/**
 * 执行优化策略并生成文章，返回异步任务。
 * @param {Object} data 请求参数，包含 project_id、strategy_id。
 * @returns {Promise<Object>} 接口响应，data.task_id 为任务 ID。
 */
export const executeOptimizeStrategy = (data = {}) => {
  // return request({
  //   url: "/tasks/generate-article",
  //   method: "post",
  //   data,
  // });
  return Promise.resolve().then(() => ({
    code: 200,
    data: createArticleTask(data),
  }));
};

/**
 * 删除优化项目。
 * @param {Object} params 查询参数，包含 project_id。
 * @returns {Promise<Object>} 接口响应。
 */
export const deleteOptimizeProject = (params = {}) => {
  // 待后端确认策略删除接口，不能复用项目删除地址。
  return Promise.resolve().then(() => ({
    code: 200,
    data: removeOptimizeProject(params),
  }));
};
