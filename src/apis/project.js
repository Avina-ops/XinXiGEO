import {
  projectPage,
  monitorRounds,
  removeProjectRecord,
} from "../mocks/projectRecords.js";
import { mockResponse } from "../mocks/latency.js";
// import request from "../utils/request.js";

/**
 * 获取品牌项目记录列表。
 * @param {Object} params 查询参数，包含 page、page_size、keyword、project_status、start_date、end_date。
 * @returns {Promise<Object>} 接口响应，data.lists 为项目列表，data.page_info 为分页信息。
 */
export const getProjectList = (params = {}) => {
  // return request({
  //   url: "/projects",
  //   method: "get",
  //   params: { ...params },
  // });
  return Promise.resolve().then(() =>
    mockResponse(projectPage(params, true).data, 450),
  );
};

/**
 * 获取项目监测轮次记录。
 * @param {Object} params 查询参数，包含 project_id。
 * @returns {Promise<Object>} 接口响应，data.lists 为监测记录。
 */
export const getProjectMonitorRounds = (params) => {
  // return request({
  //   url: `/projects/${encodeURIComponent(params.project_id)}/monitor-rounds`,
  //   method: "get",
  // });
  return Promise.resolve().then(() => {
    const lists = monitorRounds(params.project_id);
    return mockResponse({ lists }, 750);
  });
};

/**
 * 删除品牌项目。
 * @param {Object} params 查询参数，包含 project_id。
 * @returns {Promise<Object>} 接口响应。
 */
export const deleteProject = (params) => {
  // return request({
  //   url: `/projects/${encodeURIComponent(params.project_id)}`,
  //   method: "delete",
  // });
  return Promise.resolve().then(() => {
    removeProjectRecord(params.project_id);
    return {
      code: 200,
      data: { project_id: params.project_id },
    };
  });
};
