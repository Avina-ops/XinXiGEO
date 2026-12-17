// 评分卡维度的展示顺序、配色与派生计算，页面与导出工具共用。

/** 评分构成从左到右的顺序：曝光 → 情感 → 质量。 */
export const scoreBlockOrder = ["exposure", "sentiment", "quality"];

/** 各维度的分数色、图标底色与图标色，quality 需额外展示短板提示。 */
export const dimensionTheme = {
  exposure: {
    score: "#2e63e0",
    badgeBg: "#eaf1ff",
    badgeColor: "#4f7ff5",
  },
  sentiment: {
    score: "#e8703a",
    badgeBg: "#fff2e8",
    badgeColor: "#e8703a",
  },
  quality: {
    score: "#e34f4f",
    badgeBg: "#ffeded",
    badgeColor: "#e34f4f",
    shortfall: true,
  },
};

/** 指标配色：曝光蓝、情感按正负向、质量按准确性。 */
export const metricTone = (key, label) => {
  const tones = {
    exposure: "#2e63e0",
    sentiment: label.includes("正向")
      ? "#2eb872"
      : label.includes("负向")
        ? "#e34f4f"
        : "#9aa4b2",
    quality: label.includes("准确") ? "#e34f4f" : "#2e63e0",
  };
  return tones[key] || "#2e63e0";
};

/** 把指标值收敛为 0-100 的进度百分比。 */
export const metricPercent = (value) => {
  const num = parseFloat(value);
  return Number.isFinite(num) ? Math.min(100, Math.max(0, num)) : 0;
};

/** 取分值最低的指标生成短板提示文案。 */
export const shortfallOf = (block) => {
  let minIndex = 0;
  block.metrics.forEach((value, i) => {
    if (metricPercent(value) < metricPercent(block.metrics[minIndex])) {
      minIndex = i;
    }
  });
  const label = block.labels[minIndex].replace("分", "");
  return `主要短板：${label}仅 ${block.metrics[minIndex]} 分，是拉低总分的核心项`;
};

/** 按展示顺序返回维度模块，不改动原数组。 */
export const sortScoreBlocks = (blocks) =>
  [...blocks].sort(
    (a, b) => scoreBlockOrder.indexOf(a.key) - scoreBlockOrder.indexOf(b.key),
  );
