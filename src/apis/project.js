import request from "../utils/request.js";

import { filterMockProjects, projectPart } from "../mocks/projectRecords.js";
import { removeStoredProject } from "../mocks/brandMonitor.js";
import { currentUser } from "../stores/modules/account.js";

/**
 * 获取品牌项目记录列表。
 * @param {Object} params 查询参数，包含 page、page_size、keyword、project_status、start_date、end_date。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data.lists 为项目列表，data.page_info 为分页信息。
 */
export const getProjectList = (params = {}, opt = {}) => {
  // return request({ url: "/projects", method: "get", params: { ...params }, opt });
  const lists = filterMockProjects(params);
  const page = Number(params.page) || 1;
  const pageSize = Number(params.page_size) || 10;
  return Promise.resolve({
    code: 200,
    data: {
      lists: lists.slice((page - 1) * pageSize, page * pageSize),
      page_info: { page, page_size: pageSize, total: lists.length },
    },
  });
};

/**
 * 获取项目详情。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为项目基本信息。
 */
export const getProjectDetail = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}`, method: "get", opt });
  return Promise.resolve({
    code: 200,
    data: projectPart(params.project_id, "row"),
  });
};

/**
 * 获取项目品牌调研资料。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为品牌调研资料。
 */
export const getProjectBrandProfile = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/brand-profile`, method: "get", opt });
  return Promise.resolve({
    code: 200,
    data: projectPart(params.project_id, "profile"),
  });
};

/**
 * 获取项目监控配置。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为监控问题、平台与周期。
 */
export const getProjectMonitorConfig = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/monitor-config`, method: "get", opt });
  return Promise.resolve({
    code: 200,
    data: projectPart(params.project_id, "config"),
  });
};

/**
 * 获取项目监测轮次记录。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data.lists 为监测记录。
 */
export const getProjectMonitorRounds = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/monitor-rounds`, method: "get", opt });
  return Promise.resolve({
    code: 200,
    data: { lists: projectPart(params.project_id, "rounds") },
  });
};

/**
 * 删除品牌项目。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应。
 */
export const deleteProject = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}`, method: "delete", opt });
  if (currentUser.value)
    removeStoredProject(currentUser.value.id, params.project_id);
  return Promise.resolve({
    code: 200,
    data: { project_id: params.project_id },
  });
};
