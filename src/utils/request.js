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
 * @returns {Promise<Object>} 接口响应，业务成功与否由调用方按 code 判断。
 */
const request = ({ url, method = "get", params, data, opt = {} }) => {
  return fetch(`${url}${buildQuery(params)}`, {
    ...opt,
    method,
    headers: {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...opt.headers,
    },
    body: data ? JSON.stringify(data) : undefined,
  }).then((response) =>
    response.json().then((result) => {
      if (response.ok && result.code === 200) return result;
      throw new Error(result.message || "请求失败");
    }),
  );
};

export default request;
