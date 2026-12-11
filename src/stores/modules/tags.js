import { shallowRef } from "vue";

/** 主区域顶部已访问的标签页。 */
export const multiTags = shallowRef([]);

/**
 * 记录访问过的标签页，同一路径只保留一条。
 * @param {{path: string, title: string}} tag 标签页信息。
 * @returns {void}
 */
export const addTag = (tag) => {
  if (!tag?.path || !tag.title) return;
  if (multiTags.value.some((item) => item.path === tag.path)) return;
  multiTags.value = [...multiTags.value, tag];
};

/**
 * 移除指定标签页。
 * @param {string} path 标签页路径。
 * @returns {void}
 */
export const removeTag = (path) => {
  multiTags.value = multiTags.value.filter((item) => item.path !== path);
};

/** 退出登录时清空标签页。 */
export const resetTags = () => {
  multiTags.value = [];
};
