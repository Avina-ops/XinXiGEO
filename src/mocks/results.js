import { currentUser } from "../stores/modules/account.js";
import { readProjects } from "./brandMonitor.js";
import { projectPart } from "./projectRecords.js";
import { readArchive } from "./articleArchive.js";
import { demoArticles } from "./optimize.js";
import { withRates } from "./resultRates.js";

/** 投放媒体的类型映射，仅用于展示。 */
const MEDIA_TYPES = {
  抖音: "短视频",
  快手: "短视频",
  小红书: "种草社区",
  微信公众号: "图文内容",
  微博: "社交平台",
  知乎: "问答社区",
  今日头条: "资讯分发",
  百家号: "资讯分发",
  品牌官网专栏: "品牌官网",
  "官网帮助文档/FAQ": "品牌官网",
};

/**
 * 读取单条结果的品牌提及次数，缺少计数字段时按布尔值折算。
 * @param {Object} row 单条监测结果。
 * @param {number} samples 每平台采样次数。
 * @returns {number} 提及次数。
 */
const mentionTimes = (row, samples) => {
  if (Number.isFinite(row.mentionCount)) return row.mentionCount;
  return row.mentioned ? samples : 0;
};

/**
 * 读取单条结果的官网引用次数，缺少计数字段时按提及次数折算。
 * @param {Object} row 单条监测结果。
 * @param {number} samples 每平台采样次数。
 * @returns {number} 引用次数。
 */
const citeTimes = (row, samples) => {
  if (Number.isFinite(row.citeCount)) return row.citeCount;
  return row.cited ? Math.max(1, Math.ceil(mentionTimes(row, samples) / 2)) : 0;
};

/**
 * 按诊断报告口径汇总一组结果：提及率只统计不点名问题，官网引用率统计全部可追踪回答。
 * @param {Array<Object>} rows 监测结果数组。
 * @param {number} sampleTotal 每平台采样次数。
 * @returns {{brandMentionRate: number|null, officialCiteRate: number|null}} 汇总指标。
 */
const aggregateRates = (rows, sampleTotal) => {
  const samples = Number(sampleTotal) || 1;
  const list = rows || [];
  const natural = list.filter((row) => row.discovery);
  const mentionTotal = natural.length * samples;
  const mentions = natural.reduce(
    (total, row) => total + mentionTimes(row, samples),
    0,
  );
  const tracked = list.filter((row) => row.officialCiteRate !== null);
  const citeTotal = tracked.length * samples;
  const cites = tracked.reduce(
    (total, row) => total + citeTimes(row, samples),
    0,
  );
  return {
    brandMentionRate: mentionTotal
      ? Math.round((mentions * 100) / mentionTotal)
      : null,
    officialCiteRate: citeTotal ? Math.round((cites * 100) / citeTotal) : null,
  };
};

/**
 * 统计结果覆盖的平台数量。
 * @param {Array<Object>} rows 监测结果数组。
 * @returns {number} 平台数量。
 */
const platformCountOf = (rows) => {
  return new Set((rows || []).map((row) => row.platform).filter(Boolean)).size;
};

/**
 * 判断一条平台回答是否具备对比所需的完整字段。
 * @param {Object} result 平台回答。
 * @returns {boolean} 是否有效。
 */
const isValidResult = (result) => {
  return (
    Boolean(result) &&
    typeof result.platform === "string" &&
    typeof result.answer === "string" &&
    result.answer.trim().length > 0 &&
    typeof result.mentioned === "boolean" &&
    typeof result.cited === "boolean"
  );
};

/**
 * 判断轮次是否已产出可用的监测结果。
 * @param {Object} round 监测轮次。
 * @returns {boolean} 是否可用于对比。
 */
const isDoneRound = (round) => {
  return (
    round?.status === "completed" && (round.results || []).some(isValidResult)
  );
};

/**
 * 把 ISO 时间转换为本地展示格式。
 * @param {string} value 时间字符串。
 * @param {string} [fallback] 无法解析时的兜底文案。
 * @returns {string} 展示用时间。
 */
const displayTime = (value, fallback = "暂无时间") => {
  const timestamp = Date.parse(value || "");
  return Number.isFinite(timestamp)
    ? new Date(timestamp).toLocaleString("zh-CN")
    : fallback;
};

/**
 * 从品牌资料中拆出相关搜索词。
 * @param {Object} brand 品牌资料。
 * @returns {string[]} 关键词列表。
 */
const splitKeywords = (brand) => {
  const words = String(brand?.brandTerms || "")
    .split(/[、,，;；]+/)
    .map((word) => word.trim())
    .filter(Boolean);
  return [...new Set(words)].slice(0, 6);
};

/**
 * 生成优化前后的同题平台对比。
 * @param {Object} before 优化前轮次。
 * @param {Object} after 优化后轮次。
 * @returns {{question: string, beforeTime: string, afterTime: string, platforms: Array<Object>}} 对比数据。
 */
const makeComparison = (before, after, preferredQuestion) => {
  const beforeSamples = before?.sampleTotal || 1;
  const afterSamples = after?.sampleTotal || 1;
  const beforeResults = withRates(
    (before?.results || []).filter(isValidResult),
    beforeSamples,
  );
  const afterResults = withRates(
    (after?.results || []).filter(isValidResult),
    afterSamples,
  );
  const platforms = [
    ...new Set(
      [...beforeResults, ...afterResults].map((result) => result.platform),
    ),
  ];
  const representative = (rows) => {
    return (
      rows.find(
        (row) => preferredQuestion && row.question === preferredQuestion,
      ) ||
      rows.find((row) => row.discovery) ||
      rows[0] ||
      null
    );
  };
  return {
    question:
      representative(beforeResults)?.question || preferredQuestion || "",
    beforeTime: displayTime(before?.recordedAt, before?.time || "暂无"),
    afterTime: after ? displayTime(after.recordedAt, after.time || "暂无") : "",
    platforms: platforms.map((platform) => {
      const beforeRows = beforeResults.filter(
        (result) => result.platform === platform,
      );
      const afterRows = afterResults.filter(
        (result) => result.platform === platform,
      );
      const beforeRates = aggregateRates(beforeRows, beforeSamples);
      const afterRates = aggregateRates(afterRows, afterSamples);
      return {
        platform,
        before: representative(beforeRows),
        after: representative(afterRows),
        beforeRates,
        afterRates,
        brandMentionRateDelta:
          beforeRates.brandMentionRate === null ||
          afterRates.brandMentionRate === null
            ? null
            : afterRates.brandMentionRate - beforeRates.brandMentionRate,
        officialCiteRateDelta:
          beforeRates.officialCiteRate === null ||
          afterRates.officialCiteRate === null
            ? null
            : afterRates.officialCiteRate - beforeRates.officialCiteRate,
      };
    }),
  };
};

/**
 * 生成阶段性报告：优化前基线、优化执行记录、优化后复测。
 * @param {Object} before 优化前轮次。
 * @param {Object} after 优化后轮次。
 * @param {Object} strategy 优化策略。
 * @returns {Array<Object>} 报告列表。
 */
const makeReports = (before, after, strategy) => {
  const reports = [];
  const describe = (rates) => {
    const mention =
      rates.brandMentionRate === null
        ? "无自然提问样本"
        : "自然提及率 " + rates.brandMentionRate + "%";
    const citation =
      rates.officialCiteRate === null
        ? "官网引用不可追踪"
        : "官网引用率 " + rates.officialCiteRate + "%";
    return mention + "，" + citation;
  };
  if (before) {
    const results = before.results.filter(isValidResult);
    const rates = aggregateRates(results, before.sampleTotal || 1);
    const platformCount = platformCountOf(results);
    reports.push({
      id: `${before.id}-base`,
      label: "优化前基线报告",
      badge: "基线",
      time: displayTime(before.recordedAt, before.time || "暂无时间"),
      question: before.question || strategy.question || "",
      platformCount,
      rates,
      summary: `共 ${platformCount} 个平台参与，${describe(rates)}。重点核对未提及品牌的场景和参数偏差，作为本轮对比基线。`,
    });
  }
  if (strategy.completedAt) {
    reports.push({
      id: `${strategy.id}-exec`,
      label: "优化执行记录",
      badge: "已执行",
      time: displayTime(strategy.completedAt, strategy.time || "暂无时间"),
      question: strategy.question || before?.question || "",
      platformCount: 0,
      rates: { brandMentionRate: null, officialCiteRate: null },
      summary: strategy.action || "按已确认的优化策略更新品牌资料与内容。",
    });
  }
  if (after) {
    const results = after.results.filter(isValidResult);
    const rates = aggregateRates(results, after.sampleTotal || 1);
    const platformCount = platformCountOf(results);
    const initial = before.results.flatMap((row) => row.factIssues);
    const remaining = results.flatMap((row) => row.factIssues);
    const labels = [...new Set(initial.map((issue) => issue.label))];
    const details = labels.length
      ? `复核${labels.join("、")}后，参数偏差由 ${initial.length} 处变为 ${remaining.length} 处。`
      : `本轮记录到 ${remaining.length} 处参数偏差。`;
    const gap = results.find((row) => row.discovery && !row.firstCount);
    const next = gap
      ? `${gap.platform} 在「${gap.question}」中仍未首推本品牌，建议对照推荐理由补充选购依据。`
      : "建议保持相同问题与采样次数，继续观察推荐表现是否稳定。";
    reports.push({
      id: `${after.id}-retest`,
      label: "优化后复测报告",
      badge: "复测",
      time: displayTime(after.recordedAt, after.time || "暂无时间"),
      question: after.question || strategy.question || "",
      platformCount,
      rates,
      summary: `同题复测覆盖 ${platformCount} 个平台，${describe(rates)}。${details}${next}`,
    });
  }
  return reports;
};

/**
 * 生成关键词覆盖趋势：以各平台回答是否命中关键词为基准。
 * @param {string[]} words 关键词列表。
 * @param {Object[]} beforeResults 优化前有效回答。
 * @param {Object[]} afterResults 优化后有效回答。
 * @returns {Array<Object>} 关键词趋势。
 */
const makeKeywords = (words, beforeResults, afterResults) => {
  return words.map((word) => {
    const before = beforeResults.filter((row) =>
      row.answer.includes(word),
    ).length;
    const after = afterResults.length
      ? afterResults.filter((row) => row.answer.includes(word)).length
      : null;
    return {
      word,
      before,
      after,
      delta: after === null ? null : after - before,
    };
  });
};

/**
 * 生成各平台官网引用率趋势。
 * @param {Array<Object>} rows 同题对比行。
 * @returns {Array<Object>} 官网引用率趋势。
 */
const makeCitations = (rows) => {
  return rows.map((row) => {
    const before = row.beforeRates?.officialCiteRate ?? null;
    const after = row.afterRates?.officialCiteRate ?? null;
    return {
      platform: row.platform,
      before,
      after,
      delta: before === null || after === null ? null : after - before,
    };
  });
};

/**
 * 生成投放媒体覆盖汇总。
 * @param {Object} strategy 优化策略。
 * @returns {Array<Object>} 媒体覆盖列表。
 */
const makeMedia = (strategy) => {
  const delivery = strategy.article?.delivery;
  const channels = delivery?.channels || [];
  if (!channels.length) return [];
  return channels.map((channel) => {
    const name = channel.channel_name || channel.channel_code || "";
    return {
      name,
      type: MEDIA_TYPES[name] || "社交媒体",
      time: channel.published_at || delivery.time || "暂无时间",
    };
  });
};

/**
 * 汇总单个优化策略的结果数据。
 * @param {Object} project 所属项目。
 * @param {Object} strategy 优化策略。
 * @returns {Object} 优化结果。
 */
const buildResult = (project, strategy) => {
  const rounds = project.rounds || [];
  const before =
    rounds.find(
      (round) =>
        String(round.id) === String(strategy.roundId) && isDoneRound(round),
    ) || null;
  const completedAt = Date.parse(strategy.completedAt || "");
  const after =
    Number.isFinite(completedAt) && before
      ? [...rounds]
          .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))
          .find(
            (round) =>
              round.id !== before.id &&
              round.question === before.question &&
              isDoneRound(round) &&
              Date.parse(round.recordedAt || "") > completedAt,
          ) || null
      : null;

  const comparison = makeComparison(before, after, strategy.question);
  const beforeResults = withRates(
    (before?.results || []).filter(isValidResult),
    before?.sampleTotal || 1,
  );
  const afterResults = withRates(
    (after?.results || []).filter(isValidResult),
    after?.sampleTotal || 1,
  );
  const reports = makeReports(before, after, strategy);
  const keywords = makeKeywords(
    splitKeywords(project.brand),
    beforeResults,
    afterResults,
  );
  const citations = makeCitations(comparison.platforms);
  const media = makeMedia(strategy);
  const beforeRates = aggregateRates(beforeResults, before?.sampleTotal || 1);
  const afterRates = aggregateRates(afterResults, after?.sampleTotal || 1);

  return {
    id: `${project.id}-${strategy.id}`,
    projectId: project.id,
    strategyId: strategy.id,
    brand: project.brand?.brandName || "未命名品牌",
    question:
      strategy.question ||
      comparison.question ||
      project.monitor?.questions?.[0]?.text ||
      "暂无监控问题",
    goal: strategy.goal || "暂无优化目标",
    platform: strategy.platform || "",
    status: after ? "已复测" : "待复测",
    completedAt: strategy.completedAt || before?.recordedAt || "",
    completedAtText: displayTime(
      strategy.completedAt || before?.recordedAt,
      "暂无完成时间",
    ),
    summary: {
      hasAfter: Boolean(after),
      platformCount: after
        ? platformCountOf(afterResults)
        : platformCountOf(beforeResults),
      baselineCount: platformCountOf(beforeResults),
      beforeRates,
      afterRates,
      mediaCount: media.length,
    },
    comparison,
    reports,
    keywords,
    citations,
    media,
  };
};

const resultSources = () => {
  const projects = readProjects(currentUser.value.id);
  const sources = new Map();
  const add = (project, strategy) => {
    sources.set(JSON.stringify([String(project.id), String(strategy.id)]), {
      project,
      strategy,
    });
  };
  for (const project of projects) {
    for (const strategy of project.strategies || []) {
      if (strategy.article || strategy.status === "已完成")
        add(project, strategy);
    }
  }
  for (const article of [...demoArticles, ...readArchive()]) {
    const projectId = article.project_id;
    const saved = projects.find(
      (item) => String(item.id) === String(projectId),
    );
    const snapshot = article.round;
    const storedRounds =
      saved?.rounds ||
      projectPart(projectId, "rounds").map((round) => ({
        id: round.round_id,
        question: round.question,
        time: round.round_time,
        recordedAt: round.round_time,
        platforms: round.platforms,
        sampleTotal: round.sampleTotal,
        results: round.results,
        status: round.status,
      }));
    const rounds = [...storedRounds];
    if (
      snapshot &&
      !rounds.some((round) => String(round.id) === String(snapshot.round_id))
    ) {
      rounds.push({
        ...snapshot,
        id: snapshot.round_id,
        time: snapshot.round_time,
        recordedAt: snapshot.round_time,
      });
    }
    add(
      {
        id: projectId,
        brand: saved?.brand || {
          brandName: article.brand_name,
          brandTerms: article.keywords,
        },
        rounds,
      },
      {
        id: article.strategy_id,
        roundId: snapshot?.round_id,
        question:
          snapshot?.results.find((row) => row.discovery)?.question ||
          snapshot?.question,
        goal: article.goal,
        action: article.action,
        platform: article.platform,
        completedAt: article.delivery?.time || article.create_at,
        article,
      },
    );
  }
  return sources;
};

/**
 * 汇总近 7 天结果的平均品牌提及率与官网引用率，模拟接口返回的 KPI 字段。
 * @param {Array<Object>} lists 结果摘要列表。
 * @returns {{brandMentionRate: number|null, officialCiteRate: number|null}} KPI 数据。
 */
const recentKpi = (lists) => {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const rows = lists.filter((item) => {
    const time = Date.parse(String(item.completedAt || "").replace(/-/g, "/"));
    return Number.isFinite(time) && time >= cutoff;
  });
  const average = (key) => {
    const values = rows
      .map((item) =>
        item.summary?.hasAfter
          ? item.summary.afterRates[key]
          : item.summary?.beforeRates[key],
      )
      .filter((value) => Number.isFinite(value));
    if (!values.length) return null;
    return Math.round(
      values.reduce((sum, value) => sum + value, 0) / values.length,
    );
  };
  return {
    brandMentionRate: average("brandMentionRate"),
    officialCiteRate: average("officialCiteRate"),
  };
};

export const listResults = () => {
  const lists = Array.from(
    resultSources().values(),
    ({ project, strategy }) => {
      const { comparison, reports, keywords, citations, media, ...row } =
        buildResult(project, strategy);
      return row;
    },
  ).sort(
    (left, right) =>
      Date.parse(right.completedAt) - Date.parse(left.completedAt),
  );
  return { lists, total: lists.length, kpi: recentKpi(lists) };
};

export const readResult = (params) => {
  const source = resultSources().get(
    JSON.stringify([String(params.project_id), String(params.strategy_id)]),
  );
  return source ? buildResult(source.project, source.strategy) : null;
};
