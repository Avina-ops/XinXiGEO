import { readProjects } from "../mocks/brandMonitor.js";

/**
 * 查询用户问题库关联的监测项目。
 * @param {string|number} userId 用户 ID。
 * @returns {Promise<Object>} 监测项目列表。
 */
export const getProjects = (userId) => {
  // 待后端确认问题库查询接口。
  return Promise.resolve().then(() => ({
    code: 200,
    data: { lists: readProjects(userId) },
  }));
};
