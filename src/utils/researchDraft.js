/** 调研草稿存储键。 */
const DRAFT_KEY = "xinxi-geo-research-draft-v2";

/**
 * 读取调研草稿，忽略缺失或非法数据。
 * @returns {Object|null} 草稿数据。
 */
export const readResearchDraft = (scope = "") => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY + scope);
    if (!raw) return null;
    const draft = JSON.parse(raw);
    return draft && Array.isArray(draft.turns) ? draft : null;
  } catch {
    return null;
  }
};

/**
 * 保存调研草稿。
 * @param {Object} draft 草稿数据。
 * @returns {void}
 */
export const saveResearchDraft = (draft, scope = "") => {
  try {
    localStorage.setItem(DRAFT_KEY + scope, JSON.stringify(draft));
  } catch {
    // 存储不可用时保留当前页面状态，不阻断调研流程。
  }
};

/**
 * 清空调研草稿。
 * @returns {void}
 */
export const clearResearchDraft = (scope = "") => {
  try {
    localStorage.removeItem(DRAFT_KEY + scope);
  } catch {
    // 存储不可用时无需额外处理。
  }
};
