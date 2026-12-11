import { currentUser } from "../stores/modules/account.js";
import { readProjects } from "./brandMonitor.js";
import { projectPart } from "./projectRecords.js";
import { readArchive } from "./articleArchive.js";
import { demoArticles } from "./optimize.js";

/** 投放媒体的类型映射，仅用于展示。 */
const MEDIA_TYPES = {
  抖音: "短视频",
  快手: "短视频",
  小红书: "种草社区",
  微信公众号: "图文内容",
  微博: "社交平台",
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
    Boolean(round) &&
    !round.pending &&
    !["monitoring", "running", "scheduled", "pending"].includes(round.status) &&
    (round.results || []).some(isValidResult)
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
    .split(/[、,，;；\s]+/)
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
const makeComparison = (before, after) => {
  const beforeResults = (before?.results || []).filter(isValidResult);
  const afterResults = (after?.results || []).filter(isValidResult);
  const platforms = [
    ...new Set(
      [...beforeResults, ...afterResults].map((result) => result.platform),
    ),
  ];
  return {
    question: before?.question || after?.question || "",
    beforeTime: displayTime(before?.recordedAt, before?.time || "暂无"),
    afterTime: after ? displayTime(after.recordedAt, after.time || "暂无") : "",
    platforms: platforms.map((platform) => {
      const beforeRow =
        beforeResults.find((result) => result.platform === platform) || null;
      const afterRow =
        afterResults.find((result) => result.platform === platform) || null;
      return {
        platform,
        before: beforeRow,
        after: afterRow,
        mentionedDelta:
          Number(Boolean(afterRow?.mentioned)) -
          Number(Boolean(beforeRow?.mentioned)),
        citedDelta:
          Number(Boolean(afterRow?.cited)) - Number(Boolean(beforeRow?.cited)),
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
  if (before) {
    const results = before.results.filter(isValidResult);
    const mentioned = results.filter((result) => result.mentioned).length;
    const cited = results.filter((result) => result.cited).length;
    reports.push({
      id: `${before.id}-base`,
      label: "优化前基线报告",
      badge: "基线",
      time: displayTime(before.recordedAt, before.time || "暂无时间"),
      question: before.question || strategy.question || "",
      platformCount: results.length,
      mentioned,
      cited,
      summary: `共 ${results.length} 个平台参与，${mentioned} 个提及品牌，${cited} 个引用官网，作为本轮优化的对比基线。`,
    });
  }
  if (strategy.completedAt || strategy.plan) {
    reports.push({
      id: `${strategy.id}-exec`,
      label: "优化执行记录",
      badge: "已执行",
      time: displayTime(strategy.completedAt, strategy.time || "暂无时间"),
      question: strategy.question || before?.question || "",
      platformCount: 0,
      mentioned: 0,
      cited: 0,
      summary:
        strategy.plan?.action ||
        strategy.action ||
        "按已确认的优化计划更新品牌资料与内容。",
    });
  }
  if (after) {
    const results = after.results.filter(isValidResult);
    const mentioned = results.filter((result) => result.mentioned).length;
    const cited = results.filter((result) => result.cited).length;
    reports.push({
      id: `${after.id}-retest`,
      label: "优化后复测报告",
      badge: "复测",
      time: displayTime(after.recordedAt, after.time || "暂无时间"),
      question: after.question || strategy.question || "",
      platformCount: results.length,
      mentioned,
      cited,
      summary: `同题复测覆盖 ${results.length} 个平台，${mentioned} 个提及品牌，${cited} 个引用官网。`,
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
 * 生成各平台引用次数趋势。
 * @param {Array<Object>} rows 同题对比行。
 * @returns {Array<Object>} 引用趋势。
 */
const makeCitations = (rows) => {
  return rows.map((row) => {
    const before = row.before ? Number(row.before.cited) : null;
    const after = row.after ? Number(row.after.cited) : null;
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
  if (!delivery?.platforms?.length) return [];
  return delivery.platforms.map((name) => {
    return {
      name,
      type: MEDIA_TYPES[name] || "社交媒体",
      time: delivery.time || "暂无时间",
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

  const comparison = makeComparison(before, after);
  const beforeResults = (before?.results || []).filter(isValidResult);
  const afterResults = (after?.results || []).filter(isValidResult);
  const reports = makeReports(before, after, strategy);
  const keywords = makeKeywords(
    splitKeywords(project.brand),
    beforeResults,
    afterResults,
  );
  const citations = makeCitations(comparison.platforms);
  const media = makeMedia(strategy);
  const mentionBefore = beforeResults.filter(
    (result) => result.mentioned,
  ).length;
  const mentionAfter = afterResults.filter((result) => result.mentioned).length;
  const citeBefore = beforeResults.filter((result) => result.cited).length;
  const citeAfter = afterResults.filter((result) => result.cited).length;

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
    goal: strategy.goal || strategy.plan?.goal || "暂无优化目标",
    platform: strategy.platform || "",
    status: after ? "已复测" : "待复测",
    completedAt: strategy.completedAt || before?.recordedAt || "",
    completedAtText: displayTime(
      strategy.completedAt || before?.recordedAt,
      "暂无完成时间",
    ),
    summary: {
      hasAfter: Boolean(after),
      platformCount: after ? afterResults.length : beforeResults.length,
      baselineCount: beforeResults.length,
      mentionBefore,
      mentionAfter,
      citeBefore,
      citeAfter,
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
        results: round.results,
        status: round.status,
        pending: round.status === "pending",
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
        question: snapshot?.question,
        goal: article.goal,
        action: article.action,
        platform: article.platform,
        completedAt: article.create_at,
        article,
      },
    );
  }
  return sources;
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
  return { lists, total: lists.length };
};

export const readResult = (params) => {
  const source = resultSources().get(
    JSON.stringify([String(params.project_id), String(params.strategy_id)]),
  );
  return source ? buildResult(source.project, source.strategy) : null;
};
