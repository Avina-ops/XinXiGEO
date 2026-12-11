/** 标准 AI 平台字典：code 用于接口传参，name 用于展示与配色匹配。 */
export const AI_PLATFORMS = [
  { code: "doubao", name: "豆包", color: "#f97316" },
  { code: "deepseek", name: "DeepSeek", color: "#4f6ef7" },
  { code: "qwen", name: "通义千问", color: "#8b5cf6" },
  { code: "yuanbao", name: "腾讯元宝", color: "#e0a217" },
  { code: "wenxin", name: "文心一言", color: "#14b8a6" },
  { code: "kimi", name: "Kimi", color: "#ec4899" },
];

/** 标准平台名称列表，供 mock 数据与平台选项复用。 */
export const AI_PLATFORM_NAMES = AI_PLATFORMS.map((platform) => platform.name);

const platformColorMap = new Map(
  AI_PLATFORMS.map((platform) => [platform.name, platform.color]),
);

/**
 * 取平台主题色，未收录的平台使用中性灰。
 * @param {string} name 平台名称。
 * @returns {string} 十六进制颜色。
 */
export const platformColor = (name) => {
  return platformColorMap.get(name) || "#64748b";
};

/**
 * 取平台首字作为图标文案。
 * @param {string} name 平台名称。
 * @returns {string} 图标文案。
 */
export const platformInitial = (name) => {
  return name ? name.slice(0, 1).toUpperCase() : "?";
};
