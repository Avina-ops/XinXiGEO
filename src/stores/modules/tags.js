import { shallowRef } from "vue";

/** 首页标签，固定不可关闭 */
export const HOME_TAG = { path: "/home", title: "首页" };

/** 顶部已访问的标签页 */
export const multiTags = shallowRef([{ ...HOME_TAG }]);

/** 记录标签页，同一路径只保留一条 */
export const addTag = (tag) => {
  if (!tag?.path || !tag.title) return;
  const existing = multiTags.value.find((item) => item.path === tag.path);
  if (existing) {
    existing.fullPath = tag.fullPath;
    return;
  }
  multiTags.value = [...multiTags.value, tag];
};

/** 移除标签页 */
export const removeTag = (path) => {
  multiTags.value = multiTags.value.filter((item) => item.path !== path);
};

/** 重置标签页，仅保留首页 */
export const resetTags = () => {
  multiTags.value = [{ ...HOME_TAG }];
};
