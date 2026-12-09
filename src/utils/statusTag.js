/** 优化策略状态映射：接口返回值 → 文案与 ElTag 类型。 */
export const STRATEGY_STATUS_MAP = {
  planned: { text: "待执行", tagType: "info" },
  completed: { text: "已完成", tagType: "success" },
};

/**
 * 读取优化策略状态展示信息，未生成策略时返回 null。
 * @param {string} value 接口返回的策略状态值。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
export function getStrategyStatus(value) {
  return STRATEGY_STATUS_MAP[value] || null;
}

/** 文章状态映射：接口返回的中文状态 → 标签配色。 */
export const ARTICLE_STATUS_MAP = {
  草稿: { text: "草稿", tagType: "info" },
  审核通过: { text: "审核通过", tagType: "success" },
  审核未通过: { text: "审核未通过", tagType: "danger" },
  已投放: { text: "已投放", tagType: "primary" },
};

/** 媒体投放列表可筛选的文章状态。 */
export const DELIVERY_STATUS_OPTIONS = [
  { value: "审核通过", text: "待投放" },
  { value: "已投放", text: "已投放" },
];

/**
 * 读取文章状态展示信息，未命中时返回 null。
 * @param {string} value 接口返回的文章状态。
 * @returns {{text: string, tagType: string}|null} 状态文案与标签配色，未命中返回 null。
 */
export function getArticleStatus(value) {
  return ARTICLE_STATUS_MAP[value] || null;
}
