/**
 * 把命中次数换算为 0 到 100 的百分比，分母为采样次数。
 * 采样次数无效时返回 null，表示接口无实测数据。
 * @param {number} count 命中次数。
 * @param {number} sampleTotal 采样次数。
 * @returns {number|null} 百分比，无有效采样返回 null。
 */
const toRate = (count, sampleTotal) => {
  if (!Number.isFinite(count) || !Number.isFinite(sampleTotal)) return null;
  if (sampleTotal <= 0) return null;
  const safeCount = Math.min(Math.max(count, 0), sampleTotal);
  return Math.round((safeCount / sampleTotal) * 100);
};

/**
 * 读取单条结果的品牌提及次数。
 * @param {Object} row 单条监测结果。
 * @returns {number} 提及次数。
 */
const mentionCountOf = (row) => {
  if (!row) return 0;
  if (Number.isFinite(row.mentionCount)) return row.mentionCount;
  return row.mentioned ? 1 : 0;
};

/**
 * 读取单条结果的官网引用次数。
 * 旧数据只有 cited 布尔时按提及次数稳定折算，保证引用率不高于品牌提及率。
 * @param {Object} row 单条监测结果。
 * @returns {number} 引用次数。
 */
const citeCountOf = (row) => {
  if (!row) return 0;
  if (Number.isFinite(row.citeCount)) return row.citeCount;
  if (!row.cited) return 0;
  return Math.max(1, Math.ceil(mentionCountOf(row) / 2));
};

/**
 * 生成单条结果的品牌提及率与官网引用率，模拟接口返回字段。
 * @param {Object} row 单条监测结果。
 * @param {number} sampleTotal 采样次数。
 * @returns {{brandMentionRate: number|null, officialCiteRate: number|null}} 两个百分比。
 */
export const resultRates = (row, sampleTotal) => ({
  brandMentionRate: toRate(mentionCountOf(row), sampleTotal),
  officialCiteRate: toRate(citeCountOf(row), sampleTotal),
});

/**
 * 生成一组结果的品牌提及率与官网引用率，分母为平台数乘以每平台采样次数。
 * @param {Array<Object>} rows 监测结果数组。
 * @param {number} sampleTotal 每平台采样次数。
 * @returns {{brandMentionRate: number|null, officialCiteRate: number|null}} 两个百分比。
 */
export const groupRates = (rows, sampleTotal) => {
  const list = (rows || []).filter(Boolean);
  const samples = Number.isFinite(sampleTotal) ? sampleTotal : 0;
  const total = list.length * samples;
  if (!total) return { brandMentionRate: null, officialCiteRate: null };
  const mentions = list.reduce((sum, row) => sum + mentionCountOf(row), 0);
  const cites = list.reduce((sum, row) => sum + citeCountOf(row), 0);
  return {
    brandMentionRate: toRate(mentions, total),
    officialCiteRate: toRate(cites, total),
  };
};

/**
 * 给监测结果行补上品牌提及率与官网引用率，模拟接口返回字段。
 * @param {Array<Object>} rows 监测结果数组。
 * @param {number} sampleTotal 每平台采样次数。
 * @returns {Array<Object>} 带率字段的结果行。
 */
export const withRates = (rows, sampleTotal) =>
  (rows || []).map((row) => ({
    ...row,
    ...resultRates(row, sampleTotal),
  }));
