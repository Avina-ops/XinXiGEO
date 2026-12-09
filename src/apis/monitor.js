import { patchProject, readProject, readProjects } from "../mocks/brandMonitor.js";

// 项目记录、策略和内容页面沿用既有的项目对象返回格式。
export const getProjects = (userId) => {
  return Promise.resolve().then(() => readProjects(userId));
};

export const getProject = (userId, projectId) => {
  return Promise.resolve().then(() => readProject(userId, projectId));
};

export const updateProject = (userId, projectId, patch) => {
  return Promise.resolve().then(() => patchProject(userId, projectId, patch));
};
