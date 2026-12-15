import request from "../utils/request.js";
import {
  filterMockProjects,
  monitorRounds,
  projectPart,
  removeProjectRecord,
} from "../mocks/projectRecords.js";

/**
 * 获取品牌项目记录列表。
 * @param {Object} params 查询参数，包含 page、page_size、keyword、project_status、start_date、end_date。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data.lists 为项目列表，data.page_info 为分页信息。
 */
export const getProjectList = (params = {}, opt = {}) => {
  // return request({ url: "/projects", method: "get", params: { ...params }, opt });
  return Promise.resolve().then(() => {
    const lists = filterMockProjects(params);
    const page = Number(params.page) || 1;
    const pageSize = Number(params.page_size) || 10;
    return {
      code: 200,
      data: {
        lists: lists.slice((page - 1) * pageSize, page * pageSize),
        page_info: {
          page,
          page_size: pageSize,
          total: lists.length,
        },
      },
    };
  });
};

const readReportPart = (projectId, part) => {
  const data = projectPart(projectId, part);
  if (!data) throw new Error("未找到诊断报告，请返回列表刷新。");
  return {
    code: 200,
    data,
  };
};

/**
 * 获取项目详情。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为项目基本信息。
 */
export const getProjectDetail = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}`, method: "get", opt });
  return Promise.resolve().then(() => readReportPart(params.project_id, "row"));
};

/**
 * 获取项目品牌调研资料。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为品牌调研资料。
 */
export const getProjectBrandProfile = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/brand-profile`, method: "get", opt });
  return Promise.resolve().then(() =>
    readReportPart(params.project_id, "profile"),
  );
};

/**
 * 获取项目监控配置。
 * @param {Object} params 查询参数，包含 project_id。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为监控问题、平台与周期。
 */
export const getProjectMonitorConfig = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/monitor-config`, method: "get", opt });
  return Promise.resolve().then(() =>
    readReportPart(params.project_id, "config"),
  );
};

/**
 * 获取项目监测轮次记录。
 * @param {Object} params 查询参数，包含 project_id；include_report 为真时附带诊断分析。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data.lists 为监测记录。
 */
export const getProjectMonitorRounds = (params = {}, opt = {}) => {
  // return request({ url: `/projects/${params.project_id}/monitor-rounds`, method: "get", params: { include_report: params.include_report }, opt });
  return Promise.resolve().then(() => {
    const lists = monitorRounds(params.project_id, params.include_report);
    return {
      code: 200,
      data: { lists },
    };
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
  return Promise.resolve().then(() => {
    removeProjectRecord(params.project_id);
    return {
      code: 200,
      data: { project_id: params.project_id },
    };
  });
};
