import { joinArticleText, splitKeywords } from "./geoArticle.js";

/** 检查项状态：通过或待改进。 */
export const CHECK_STATUS = { passed: "passed", failed: "failed" };

/** 核心结论块的最小篇幅，过短视为未给出有效结论。 */
const MIN_CONCLUSION_LENGTH = 30;

/** 结论块允许出现的最靠后位置，超出说明铺垫过长。 */
const MAX_CONCLUSION_INDEX = 1;

/** 策略词覆盖率下限。 */
const MIN_KEYWORD_COVERAGE = 0.6;

/** 关键词密度上限，超过视为堆砌。 */
const KEYWORD_DENSITY_LIMIT = 0.04;

/** 触发堆砌判定的最少重复次数，避免短文案误报。 */
const STUFFING_MIN_COUNT = 3;

/** 可核实数据的识别规则：数值加常见量词或单位。 */
const DATA_PATTERN =
  /\d+(?:\.\d+)?\s*(?:%|％|天|小时|分钟|秒|毫安时|毫安|克|千克|毫米|厘米|英寸|元|次|倍|万|台|款|人|项|种|mAh|mm|kg|ml|L)/i;

/**
 * 判断是否存在有内容的指定结构块。
 * @param {Array<{title: string, text: string}>} blocks 结构块列表。
 * @param {string} title 结构块标题。
 * @returns {boolean} 存在且有正文时返回 true。
 */
const hasBlock = (blocks, title) =>
  blocks.some(
    (block) => block.title === title && String(block.text || "").trim(),
  );

/**
 * 取指定结构块的下标。
 * @param {Array<{title: string}>} blocks 结构块列表。
 * @param {string} title 结构块标题。
 * @returns {number} 下标，未命中返回 -1。
 */
const findBlockIndex = (blocks, title) =>
  blocks.findIndex((block) => block.title === title);

/**
 * 统计关键词在正文中出现的次数，按不重叠匹配。
 * @param {string} text 正文。
 * @param {string} keyword 关键词。
 * @returns {number} 出现次数。
 */
const countOccurrences = (text, keyword) => {
  if (!keyword) return 0;
  let count = 0;
  let index = text.indexOf(keyword);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(keyword, index + keyword.length);
  }
  return count;
};

/**
 * 检查首段是否给出直接结论。
 * @param {Array<{title: string, text: string}>} blocks 结构块列表。
 * @returns {{id: string, label: string, status: string, message: string}} 检查结果。
 */
const checkConclusion = (blocks) => {
  const index = findBlockIndex(blocks, "核心结论");
  const base = { id: "conclusion", label: "首段直接给出结论" };
  if (index < 0)
    return {
      ...base,
      status: CHECK_STATUS.failed,
      message:
        "未识别到「核心结论」块，建议在正文开头用 2–3 句给出可被直接引用的答案。",
    };
  const text = String(blocks[index].text || "").trim();
  if (text.length < MIN_CONCLUSION_LENGTH)
    return {
      ...base,
      status: CHECK_STATUS.failed,
      message: `第 ${index + 1} 段「核心结论」仅 ${text.length} 字，建议补充结论要点。`,
    };
  if (index > MAX_CONCLUSION_INDEX)
    return {
      ...base,
      status: CHECK_STATUS.failed,
      message: `「核心结论」位于第 ${index + 1} 段，建议前移到正文开头。`,
    };
  return {
    ...base,
    status: CHECK_STATUS.passed,
    message: `第 ${index + 1} 段已给出结论，共 ${text.length} 字。`,
  };
};

/**
 * 检查是否包含可核实的数据或测试条件。
 * @param {Array<{title: string, text: string}>} blocks 结构块列表。
 * @param {string} text 正文全文。
 * @returns {{id: string, label: string, status: string, message: string}} 检查结果。
 */
const checkEvidence = (blocks, text) => {
  const base = { id: "evidence", label: "包含可核实的数据与条件" };
  if (hasBlock(blocks, "数据来源与测试条件"))
    return {
      ...base,
      status: CHECK_STATUS.passed,
      message: "已包含「数据来源与测试条件」块。",
    };
  if (DATA_PATTERN.test(text))
    return {
      ...base,
      status: CHECK_STATUS.passed,
      message: "正文含具体数值，建议补一段测试条件说明以增强可信度。",
    };
  return {
    ...base,
    status: CHECK_STATUS.failed,
    message: "未检测到具体数值或测试条件，AI 更倾向引用含事实数据的段落。",
  };
};

/**
 * 检查是否具备对比或问答结构。
 * @param {Array<{title: string, text: string}>} blocks 结构块列表。
 * @returns {{id: string, label: string, status: string, message: string}} 检查结果。
 */
const checkStructure = (blocks) => {
  const base = { id: "structure", label: "具备对比或问答结构" };
  const compare = hasBlock(blocks, "关键参数对比");
  const faq = hasBlock(blocks, "高频问答");
  if (compare && faq)
    return {
      ...base,
      status: CHECK_STATUS.passed,
      message: "已同时包含参数对比与高频问答。",
    };
  if (compare || faq)
    return {
      ...base,
      status: CHECK_STATUS.passed,
      message: `已包含「${compare ? "关键参数对比" : "高频问答"}」，可再补另一类结构。`,
    };
  return {
    ...base,
    status: CHECK_STATUS.failed,
    message: "缺少参数对比或 FAQ 结构，建议补充其中一类以便被摘录。",
  };
};

/**
 * 检查策略词覆盖情况。
 * @param {string} text 正文全文。
 * @param {Array<string>} keywords 策略词列表。
 * @returns {{id: string, label: string, status: string, message: string}} 检查结果。
 */
const checkKeywordCoverage = (text, keywords) => {
  const missing = keywords.filter((keyword) => !text.includes(keyword));
  const hit = keywords.length - missing.length;
  const passed = hit / keywords.length >= MIN_KEYWORD_COVERAGE;
  return {
    id: "keyword_coverage",
    label: "策略词覆盖",
    status: passed ? CHECK_STATUS.passed : CHECK_STATUS.failed,
    message: passed
      ? `覆盖 ${hit}/${keywords.length} 个策略词。`
      : `覆盖 ${hit}/${keywords.length} 个策略词，尚缺：${missing.join("、")}。`,
  };
};

/**
 * 检查关键词是否堆砌。
 * @param {string} text 正文全文。
 * @param {Array<string>} keywords 策略词列表。
 * @returns {{id: string, label: string, status: string, message: string}} 检查结果。
 */
const checkKeywordStuffing = (text, keywords) => {
  const base = { id: "keyword_stuffing", label: "关键词密度" };
  const total = text.replace(/\s/g, "").length;
  if (!total)
    return { ...base, status: CHECK_STATUS.failed, message: "正文为空。" };
  const rows = keywords
    .map((keyword) => {
      const count = countOccurrences(text, keyword);
      return { keyword, count, density: (count * keyword.length) / total };
    })
    .sort((left, right) => right.density - left.density);
  const worst = rows[0];
  const percent = (worst.density * 100).toFixed(1);
  if (
    worst.count >= STUFFING_MIN_COUNT &&
    worst.density > KEYWORD_DENSITY_LIMIT
  )
    return {
      ...base,
      status: CHECK_STATUS.failed,
      message: `「${worst.keyword}」出现 ${worst.count} 次，占全文 ${percent}%，建议减少重复。`,
    };
  return {
    ...base,
    status: CHECK_STATUS.passed,
    message: `最高密度为「${worst.keyword}」${percent}%，未见堆砌。`,
  };
};

/**
 * 执行内容自检，返回可解释的规则结果。
 * 未提供策略词时跳过关键词相关规则，避免输出无意义的“未适用”项。
 * @param {Object} params 检查参数。
 * @param {Array<{title: string, text: string}>} [params.blocks] 结构块列表。
 * @param {string|Array<string>} [params.keywords] 策略词，以顿号分隔或数组。
 * @returns {Array<{id: string, label: string, status: string, message: string}>} 检查结果列表。
 */
export const checkGeoContent = ({ blocks = [], keywords = "" } = {}) => {
  const rows = Array.isArray(blocks) ? blocks : [];
  const text = joinArticleText(rows);
  const keywordList = splitKeywords(keywords);
  const results = [
    checkConclusion(rows),
    checkEvidence(rows, text),
    checkStructure(rows),
  ];
  if (keywordList.length) {
    results.push(checkKeywordCoverage(text, keywordList));
    results.push(checkKeywordStuffing(text, keywordList));
  }
  return results;
};
