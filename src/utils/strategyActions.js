/** 优化行动类别字典，顺序即检查清单展示顺序。 */
export const ACTION_CATEGORIES = [
  { value: "official_tech", label: "官网技术/结构改造" },
  { value: "official_content", label: "官网内容补全" },
  { value: "third_party", label: "第三方信源投放" },
];

/** 类别值到文案的映射，供模板直接取值。 */
export const ACTION_LABELS = ACTION_CATEGORIES.reduce((labels, item) => {
  labels[item.value] = item.label;
  return labels;
}, {});

/** 默认类别：无法从文本判断时按官网内容处理。 */
const DEFAULT_CATEGORY = "official_content";

/** 类别关键词规则，自上而下匹配，命中即返回。 */
const CATEGORY_RULES = [
  {
    category: "third_party",
    keywords: [
      "投放",
      "媒体",
      "第三方",
      "知乎",
      "公众号",
      "小红书",
      "抖音",
      "快手",
      "头条",
      "百家号",
      "微博",
      "稿件",
      "分发",
    ],
  },
  {
    category: "official_tech",
    keywords: [
      "robots",
      "schema",
      "json-ld",
      "结构化",
      "首屏",
      "渲染",
      "加载",
      "抓取",
      "sitemap",
      "索引",
      "技术",
    ],
  },
];

/** 行动清单进度存储键，按策略 ID 分组存放已完成项。 */
const PROGRESS_KEY = "xinxi-geo-strategy-action-progress-v1";

/**
 * 按关键词推断行动类别。
 * @param {string} text 行动文案。
 * @returns {string} 类别值。
 */
export const detectActionCategory = (text) => {
  const content = String(text || "").toLowerCase();
  const hit = CATEGORY_RULES.find((rule) =>
    rule.keywords.some((keyword) => content.includes(keyword)),
  );
  return hit ? hit.category : DEFAULT_CATEGORY;
};

/**
 * 把一段行动描述拆成清单条目，按句号、分号与换行切分。
 * @param {string} text 行动描述文本。
 * @returns {Array<string>} 条目文案列表。
 */
const splitActionText = (text) =>
  String(text || "")
    .split(/[。；;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * 计算稳定的文本散列，用于给派生条目生成不随顺序变化的 ID。
 * 行动描述变更后 ID 随之变化，避免旧的勾选记录错位到新条目。
 * @param {string} text 条目文案。
 * @returns {string} 三十六进制散列值。
 */
const hashText = (text) => {
  let value = 7;
  for (let index = 0; index < text.length; index += 1) {
    value = (value * 31 + text.charCodeAt(index)) % 100000;
  }
  return value.toString(36);
};

/**
 * 归一化策略的行动清单。
 * 优先使用接口返回的数组；接口仅返回文本时按标点派生，便于前端先跑通业务。
 * @param {Object} strategy 策略对象。
 * @param {Array<{id?: string, text?: string, category?: string, done?: boolean}>} [strategy.actions] 行动清单。
 * @param {string} [strategy.action] 行动描述文本。
 * @returns {Array<{id: string, text: string, category: string, done: boolean}>} 归一化后的清单。
 */
export const toActions = (strategy = {}) => {
  const fromApi = Array.isArray(strategy?.actions) && strategy.actions.length;
  const source = fromApi
    ? strategy.actions.map((item) => ({
        id: item?.id,
        text: item?.text,
        category: item?.category,
        done: item?.done,
      }))
    : splitActionText(strategy?.action).map((text) => ({ text }));
  const usedIds = new Map();
  return source
    .map((item) => {
      const text = String(item.text || "").trim();
      if (!text) return null;
      let id = String(item.id || `action_${hashText(text)}`);
      // 文案重复时补序号，保证同一条清单内 ID 唯一。
      const repeated = usedIds.get(id) || 0;
      usedIds.set(id, repeated + 1);
      if (repeated) id = `${id}_${repeated + 1}`;
      return {
        id,
        text,
        category: ACTION_LABELS[item.category]
          ? item.category
          : detectActionCategory(text),
        done: Boolean(item.done),
      };
    })
    .filter(Boolean);
};

/**
 * 读取指定策略已勾选的行动 ID。
 * 未记录过进度时返回 null，与“记录过但全部取消”的空数组区分开；
 * 非法 JSON 或结构不符时同样返回 null。
 * @param {string} strategyId 策略 ID。
 * @returns {Array<string>|null} 已完成行动的 ID 列表。
 */
export const readActionProgress = (strategyId) => {
  if (!strategyId) return null;
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    if (!store || typeof store !== "object") return null;
    const list = store[String(strategyId)];
    if (!Array.isArray(list)) return null;
    return list.filter((item) => typeof item === "string");
  } catch {
    return null;
  }
};

/**
 * 保存指定策略已勾选的行动 ID。
 * 存储不可用时静默失败，不影响页面上的勾选状态。
 * @param {string} strategyId 策略 ID。
 * @param {Array<string>} doneIds 已完成行动的 ID 列表。
 * @returns {void}
 */
export const saveActionProgress = (strategyId, doneIds = []) => {
  if (!strategyId) return;
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const store = parsed && typeof parsed === "object" ? parsed : {};
    store[String(strategyId)] = [...new Set(doneIds.map(String))];
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(store));
  } catch {
    // 存储不可用时保留当前页面状态，不阻断勾选操作。
  }
};
