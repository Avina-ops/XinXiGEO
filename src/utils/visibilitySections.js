/** 报告导览与侧边栏使用同一套章节顺序。 */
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
