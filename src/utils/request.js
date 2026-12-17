import { pendingRequests } from "../stores/modules/layout.js";
import { currentUser } from "../stores/modules/account.js";

/**
 * 将查询参数拼接到地址上，跳过空值，避免出现无意义的空字段。
 * @param {Object} [params] 查询参数。
 * @returns {string} 以问号开头的查询串，无参数时返回空字符串。
 */
const buildQuery = (params) => {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, value);
  });
  const query = search.toString();
  return query ? `?${query}` : "";
};

/**
 * 统一请求入口，集中处理地址拼接、请求头与响应解析。
 * @param {Object} config 请求配置。
 * @param {string} config.url 接口相对路径。
 * @param {string} [config.method] 请求方法，默认 get。
 * @param {Object} [config.params] URL 查询参数。
 * @param {Object} [config.data] 请求体。
 * @param {Object} [config.opt] 单次请求的可选配置，如自定义请求头。
 * @returns {Promise<Object>} 接口响应，请求或业务失败时抛出错误。
 */
const request = async ({ url, method = "get", params, data, opt = {} }) => {
  const path = url.startsWith("/api/") ? url : "/api" + url;
  pendingRequests.value++;
  try {
    const response = await fetch(path + buildQuery(params), {
      ...opt,
      method,
      headers: {
        ...(data !== undefined ? { "Content-Type": "application/json" } : {}),
        ...opt.headers,
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    if (response.status === 401) currentUser.value = null;
    const result = await response.json();
    if (!response.ok || result?.code !== 200) {
      throw new Error(result?.message || "请求失败，请重试");
    }
    if (!Object.hasOwn(result, "data")) {
      throw new Error("接口响应缺少数据字段");
    }
    return result;
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error("服务器响应格式错误");
    if (error instanceof TypeError) throw new Error("网络请求失败，请重试");
    throw error;
  } finally {
    pendingRequests.value--;
  }
};

export default request;
