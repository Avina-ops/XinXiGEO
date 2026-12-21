/**
 * 将接口返回的日期值解析为本地时区日期，兼容 "YYYY-MM-DD HH:mm:ss"、ISO 字符串、时间戳与 Date。
 * @param {string|number|Date} value 日期值。
 * @returns {Date|null} 可用的日期对象，无法解析时返回 null。
 */
const parseDate = (value) => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value === "string" && value.trim()) {
    const text = value.trim();
    const date = new Date(
      /^\d{4}-\d{2}-\d{2}T/.test(text) ? text : text.replace(/-/g, "/"),
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
};

/**
 * 按模板格式化日期，空值或非法值统一显示为短横线。
 * @param {string|number|Date} value 日期值。
 * @param {string} [template] 输出模板，支持 YYYY、MM、DD、HH、mm、ss。
 * @returns {string} 格式化后的日期文案。
 */
export const formatDate = (value, template = "YYYY/MM/DD") => {
  const date = parseDate(value);
  if (!date) return "—";
  const pad = (num) => String(num).padStart(2, "0");
  const tokens = {
    YYYY: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    DD: pad(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
  };
  return template.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => tokens[token]);
};

/**
 * 统一展示列表和卡片中的日期，只保留年月日，不展示时分秒。
 * @param {string|number|Date} value 日期值。
 * @returns {string} 形如 2026/11/18 的文案。
 */
export const formatListDate = (value) => {
  return formatDate(value, "YYYY/MM/DD");
};

/**
 * 格式化日期时间，用于展示创建、监控等带时间的记录。
 * @param {string|number|Date} value 日期值。
 * @returns {string} 形如 2026/11/18 10:24 的文案。
 */
export const formatDateTime = (value) => {
  return formatDate(value, "YYYY/MM/DD HH:mm");
};

/**
 * 展示监控周期，起止日期缺一时提示未配置。
 * @param {string} startDate 开始日期。
 * @param {string} endDate 结束日期。
 * @returns {string} 周期文案。
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return "未配置周期";
  return `${formatDate(startDate)} 至 ${formatDate(endDate)}`;
};
