/** 发布链接允许的协议，仅支持 http 与 https。 */
const ALLOWED_PROTOCOLS = ["http:", "https:"];

/**
 * 校验发布链接格式，只判断协议与域名是否成立，不校验链接能否访问。
 * @param {string} value 用户输入的链接。
 * @returns {string} 错误提示，校验通过时返回空字符串。
 */
export const checkPublishedUrl = (value) => {
  const text = String(value || "").trim();
  if (!text) return "请填写发布链接。";
  let url = null;
  try {
    url = new URL(text);
  } catch {
    return "链接格式不正确，请填写完整地址，例如 https://example.com/post/1。";
  }
  if (!ALLOWED_PROTOCOLS.includes(url.protocol))
    return "链接需以 http:// 或 https:// 开头。";
  if (!url.hostname.includes(".")) return "链接缺少有效域名，请检查后重填。";
  return "";
};
