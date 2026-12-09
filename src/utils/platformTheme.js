const platformColors = {
  豆包: "#f97316",
  DeepSeek: "#4f6ef7",
  千问: "#8b5cf6",
  元宝: "#e0a217",
  文心: "#14b8a6",
  Kimi: "#ec4899",
};

/**
 * 取平台主题色，未配置的平台使用中性灰。
 * @param {string} name 平台名称。
 * @returns {string} 十六进制颜色。
 */
export function platformColor(name) {
  return platformColors[name] || "#64748b";
}

/**
 * 取平台首字作为图标文案。
 * @param {string} name 平台名称。
 * @returns {string} 图标文案。
 */
export function platformInitial(name) {
  return name ? name.slice(0, 1).toUpperCase() : "?";
}
