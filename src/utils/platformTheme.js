/** AI 平台名称、接口标识与图标。 */
export const AI_PLATFORMS = [
  {
    code: "doubao",
    name: "豆包",
    icon: "DouBao",
  },
  {
    code: "deepseek",
    name: "DeepSeek",
    icon: "Deepseek",
  },
  {
    code: "qwen",
    name: "通义千问",
    alias: "千问",
    icon: "TongYiQianWen",
  },
  {
    code: "yuanbao",
    name: "腾讯元宝",
    alias: "元宝",
    icon: "TengXunYuanBao",
  },
  {
    code: "wenxin",
    name: "文心一言",
    alias: "文心",
    icon: "WenXINYiYan",
  },
  {
    code: "kimi",
    name: "Kimi",
    icon: "Kimi",
  },
  {
    code: "chatgpt",
    name: "ChatGPT",
    icon: "ChatGPT",
  },
];

// 图标支持范围与默认监测范围分开，避免新增图标改变采样配置。
export const AI_PLATFORM_NAMES = AI_PLATFORMS.filter(
  (platform) => platform.code !== "chatgpt",
).map((platform) => platform.name);

const icons = new Map();
for (const { code, name, alias, icon } of AI_PLATFORMS) {
  for (const label of [code, name, alias, icon].filter(Boolean)) {
    icons.set(label.toLowerCase(), icon);
  }
}

/** 匹配图标时忽略终端后缀，保留原名称用于界面和接口。 */
export const platformIcon = (name) => {
  const key = (name || "")
    .trim()
    .replace(/\s*(?:web\s*[版端]?|移动端|网页版)$/i, "");
  const icon = icons.get(key.toLowerCase());
  return icon ? `${import.meta.env.BASE_URL}AiPlatformIcon/${icon}.png` : "";
};
