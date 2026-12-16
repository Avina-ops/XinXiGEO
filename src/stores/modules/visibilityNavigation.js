import { shallowRef } from "vue";

// 报告未打开时使用标准章节，打开后以接口返回的维度为准。
export const visibilitySections = (
  blocks = [
    { key: "quality", name: "内容质量" },
    { key: "exposure", name: "品牌曝光分析" },
    { key: "sentiment", name: "品牌情感分析" },
  ],
) => [
  { key: "overview", name: "整体表现总览" },
  ...blocks.map(({ key, name }) => ({ key, name })),
  { key: "citation", name: "引用源分析" },
  { key: "direct", name: "直接引用分析" },
  { key: "card", name: "商品卡分析" },
];

export const visibilityNavigation = shallowRef(null);
