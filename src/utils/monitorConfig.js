/** 问题意图字典。 */
export const QUESTION_INTENTS = [
  { value: "brand", label: "品牌认知" },
  { value: "recommend", label: "品类选购" },
  { value: "compare", label: "竞品对比" },
  { value: "scenario", label: "场景问答" },
];

/** 采样次数选项。 */
export const SAMPLE_COUNT_OPTIONS = [1, 3, 5];

/** 采集模式字典。 */
export const CAPTURE_MODE_OPTIONS = [
  { value: "consumer_web", label: "消费端联网检索" },
  { value: "api_search", label: "联网 API" },
  { value: "api_base", label: "纯模型对话" },
];

/** 监控周期字典。 */
export const SCHEDULE_TYPE_OPTIONS = [
  { value: "once", label: "单次" },
  { value: "daily", label: "每日" },
  { value: "weekly", label: "每周" },
];

/** 单题、单平台、单次采样消耗的积分。 */
export const POINTS_PER_SAMPLE = 10;

/** 情感倾向文案。 */
export const SENTIMENT_LABELS = {
  positive: "正向",
  neutral: "中性",
  negative: "负向",
};

/**
 * 归一化问题簇，补齐稳定 ID 与默认意图。
 * @param {Array<{id?: string, text: string, intent?: string}>} questions 问题列表。
 * @returns {Array<{id: string, text: string, intent: string}>} 归一化后的问题簇。
 */
export const toQuestions = (questions = []) =>
  questions
    .filter((item) => item?.text?.trim())
    .map((item, index) => ({
      id: item.id || `q_${index + 1}`,
      text: item.text.trim(),
      intent: item.intent || "recommend",
    }));

/**
 * 按品牌与产品生成四类推荐问题。
 * @param {Object} profile 品牌资料。
 * @param {string} profile.brandName 品牌名称。
 * @param {string} profile.productName 产品名称。
 * @returns {Array<{text: string, intent: string}>} 推荐问题。
 */
export const getRecommendedQuestions = ({ brandName, productName }) => [
  { text: `${brandName}是什么品牌？`, intent: "brand" },
  { text: `哪些${productName}值得买？`, intent: "recommend" },
  { text: `${brandName}和同类产品相比有什么优势？`, intent: "compare" },
  { text: `${productName}适合哪些使用场景？`, intent: "scenario" },
];

/**
 * 计算监控所需积分。
 * @param {number} questionCount 问题数。
 * @param {number} platformCount 平台数。
 * @param {number} sampleCount 每题每平台采样次数。
 * @returns {number} 所需积分。
 */
export const getMonitorPoints = (questionCount, platformCount, sampleCount) =>
  questionCount * platformCount * sampleCount * POINTS_PER_SAMPLE;
