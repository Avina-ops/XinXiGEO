import request from "../utils/request.js";
import {
  getMockAccount,
  loginMockAccount,
  logoutMockAccount,
  registerMockAccount,
} from "../mocks/account.js";

/**
 * 获取当前登录用户。
 * @returns {Promise<Object>} 接口响应，user 为 null 表示未登录。
 */
export const getAccount = () => {
  // return request({ url: "/api/auth/me", method: "get" });
  return getMockAccount();
};

/**
 * 登录账号。
 * @param {{username: string, password: string}} data 登录表单。
 * @returns {Promise<Object>} 接口响应。
 */
export const loginAccount = (data) => {
  // return request({ url: "/api/auth/login", method: "post", data });
  return loginMockAccount(data);
};

/**
 * 注册账号。
 * @param {{username: string, password: string}} data 注册表单。
 * @returns {Promise<Object>} 接口响应。
 */
export const registerAccount = (data) => {
  // return request({ url: "/api/auth/register", method: "post", data });
  return registerMockAccount(data);
};

/**
 * 退出登录。
 * @returns {Promise<Object>} 接口响应。
 */
export const logoutAccount = () => {
  // return request({ url: "/api/auth/logout", method: "post", data: {} });
  return logoutMockAccount();
};
