/** 项目状态选项，同时用于列表筛选项、状态文案与标签配色。 */
export const PROJECT_STATUS_OPTIONS = [
  { value: "draft", text: "草稿", tagType: "info" },
  {
    value: "pending",
    text: "未完成",
    tagType: "warning",
  },
  {
    value: "running",
    text: "进行中",
    tagType: "primary",
  },
  { value: "paused", text: "已暂停", tagType: "warning" },
  { value: "completed", text: "已完成", tagType: "success" },
];

/** 由选项派生的状态映射，键为接口返回的状态值。 */
export const PROJECT_STATUS_MAP = Object.fromEntries(
  PROJECT_STATUS_OPTIONS.map(({ value, text, tagType }) => [
    value,
    { text, tagType },
  ]),
);

/**
 * 读取项目状态展示信息，未知或缺失状态不返回文案，由页面决定兜底展示。
 * @param {string} value 接口返回的状态值。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
export const getProjectStatus = (value) => {
  return PROJECT_STATUS_MAP[value] || null;
};

/** 策略状态映射：接口返回值 → 文案与标签类型。 */
export const STRATEGY_STATUS_MAP = {
  planned: { text: "待执行", tagType: "info" },
  completed: { text: "已完成", tagType: "success" },
};

/**
 * 读取策略状态展示信息，未生成策略或状态未知时返回 null。
 * @param {string} value 接口返回的策略状态值。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
export const getStrategyStatus = (value) => {
  return STRATEGY_STATUS_MAP[value] || null;
};
