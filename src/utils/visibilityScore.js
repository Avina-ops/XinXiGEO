// 评分卡维度的展示顺序、配色与派生计算，页面与导出工具共用。

/** 评分构成从左到右的顺序：曝光 → 情感 → 质量。 */
const scoreBlockOrder = ["exposure", "sentiment", "quality"];

/** 各维度的分数色、图标底色与图标色：曝光蓝、情感橙、质量红。 */
export const dimensionTheme = {
  exposure: {
    score: "#2e63e0",
  },
  sentiment: {
    score: "#e8703a",
  },
  quality: {
    score: "#e5484d",
    shortfall: true,
  },
};

/** 指标配色：进度条统一沿用所属维度的主题色。 */
export const metricTone = (key) =>
  dimensionTheme[key]?.score || dimensionTheme.exposure.score;

/** 情感三率展示配色：正向绿、中性灰蓝、负向红，页面与导出工具共用。 */
export const sentimentTones = ["#12a05c", "#7185a8", "#e1251b"];

/** 指标值统一保留一位小数，无效值按 0.0 展示。 */
export const metricValue = (value) => {
  const num = parseFloat(value);
  return Number.isFinite(num) ? num.toFixed(1) : "0.0";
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
