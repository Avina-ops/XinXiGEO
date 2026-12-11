import { readArchive, storeGeneratedArticle } from "./articleArchive.js";
import { currentUser } from "../stores/modules/account.js";
import { readProjects, readProject, patchProject } from "./brandMonitor.js";
import { demoArticles } from "./optimize.js";
import { AI_PLATFORM_NAMES } from "../utils/platformTheme.js";

export const MEDIA_PLATFORMS = ["抖音", "快手", "小红书", "微信公众号", "微博"];

/**
 * 计算稳定的字符串散列，保证同一篇文章的模拟引用数据不变。
 * @param {string} text 参与散列的文本。
 * @returns {number} 非负整数散列值。
 */
const hashText = (text) => {
  let value = 7;
  for (let index = 0; index < text.length; index += 1) {
    value = (value * 31 + text.charCodeAt(index)) % 100000;
  }
  return value;
};

/**
 * 统计文章在各 AI 平台被引用、被提及的次数。
 * 仅已投放的文章会产生引用，未投放直接返回 `tracked: false`；
 * 同一篇文章结果稳定，刷新不会跳变。
 * @param {Object} article 文章对象。
 * @param {Object} [round] 关联监测轮次，用于取实际平台列表。
 * @returns {{tracked: boolean, total: number, lastAt: string, platforms: Array<Object>}} 引用统计。
 */
const citations = (article, round) => {
  if (!article || article.status !== "已投放" || !article.delivery) {
    return { tracked: false, total: 0, lastAt: "", platforms: [] };
  }
  const roundPlatforms = [
    ...new Set(
      (round?.results || []).map((item) => item.platform).filter(Boolean),
    ),
  ];
  const names = roundPlatforms.length ? roundPlatforms : AI_PLATFORM_NAMES;
  const seed = hashText(
    `${article.article_id}|${article.title}|${article.create_at || ""}`,
  );
  const rows = names
    .map((platform, index) => {
      const citations = ((seed * (index + 3)) % 7) + 1;
      const mentions = citations + ((seed + index * 5) % 5);
      const days = ((seed + index * 3) % 6) + 1;
      return { platform, citations, mentions, days, lastAt: `${days} 天前` };
    })
    .sort((left, right) => right.citations - left.citations);
  const total = rows.reduce((sum, row) => sum + row.citations, 0);
  const latest = Math.min(...rows.map((row) => row.days));
  return { tracked: true, total, lastAt: `${latest} 天前`, platforms: rows };
};

const allArticles = () => {
  const rows = readArchive();
  for (const row of demoArticles) {
    if (!rows.some((item) => item.article_id === row.article_id))
      rows.push(row);
  }
  for (const project of readProjects(currentUser.value.id)) {
    for (const strategy of project.strategies || []) {
      const article = strategy.article;
      if (
        !article ||
        rows.some((item) => item.article_id === String(article.id))
      )
        continue;
      rows.push({
        ...article,
        article_id: String(article.id),
        project_id: String(project.id),
        strategy_id: String(strategy.id),
        brand_name: project.brand?.brandName,
        platform: strategy.platform,
        create_at: article.time,
        status: article.status || "草稿",
        round:
          project.rounds?.find((item) => item.id === strategy.roundId) ||
          project.rounds?.at(-1),
        legacy: true,
      });
    }
  }
  return rows;
};

export const readArticle = (params) => {
  return (
    allArticles().find((row) =>
      params.article_id
        ? row.article_id === String(params.article_id)
        : row.project_id === String(params.project_id) &&
          row.strategy_id === String(params.strategy_id),
    ) || null
  );
};

/**
 * 查询文章列表，支持投放列表专用的状态过滤、关键词搜索与分页。
 * 不传 page_size 时返回全部数据，便于卡片式页面一次取完。
 * @param {Object} params 查询参数。
 * @param {boolean} [params.delivery_only] 是否只返回可投放文章。
 * @param {string} [params.keyword] 文章标题或品牌名称关键词。
 * @param {string} [params.status] 文章状态。
 * @param {number} [params.page] 页码，从 1 开始。
 * @param {number} [params.page_size] 每页条数。
 * @returns {{lists: Array<Object>, page_info: Object}} 文章摘要列表与分页信息。
 */
export const articleList = (params = {}) => {
  const {
    delivery_only: deliveryOnly,
    keyword = "",
    status = "",
    page,
    page_size: pageSize,
  } = params;
  const text = String(keyword).trim();
  const rows = allArticles().filter((row) => {
    if (deliveryOnly && !["审核通过", "已投放"].includes(row.status))
      return false;
    if (status && row.status !== status) return false;
    if (text && !`${row.title || ""}${row.brand_name || ""}`.includes(text))
      return false;
    return true;
  });
  const lists = rows.map((row) => {
    const { body, round, legacy, ...summary } = row;
    return {
      ...summary,
      excerpt: (body || "").replace(/\s+/g, " ").slice(0, 110),
      citation: citations(row, round),
    };
  });
  const size = Number(pageSize) || 0;
  if (!size)
    return {
      lists,
      page_info: { page: 1, page_size: lists.length, total: lists.length },
    };
  const current = Math.max(1, Number(page) || 1);
  const start = (current - 1) * size;
  return {
    lists: lists.slice(start, start + size),
    page_info: { page: current, page_size: size, total: rows.length },
  };
};

const saveChanges = (params, change) => {
  const row = readArticle(params);
  if (!row) throw new Error("文章不存在，请返回列表重试。");
  const patch = change(row);
  if (row.legacy) {
    const project = readProject(currentUser.value.id, row.project_id);
    const strategies = project.strategies.map((strategy) =>
      String(strategy.id) === row.strategy_id
        ? { ...strategy, article: { ...strategy.article, ...patch } }
        : strategy,
    );
    patchProject(currentUser.value.id, project.id, { strategies });
  } else {
    storeGeneratedArticle({ ...row, ...patch });
  }
  return { ...row, ...patch };
};

export const reviewContent = (data) => {
  return saveChanges(data, (row) => {
    if (!["草稿", "审核未通过"].includes(row.status))
      throw new Error("当前文章已完成审核，请刷新查看。");
    if (!["approved", "rejected"].includes(data.decision))
      throw new Error("请选择审核结果。");
    return {
      status: data.decision === "approved" ? "审核通过" : "审核未通过",
      review: {
        decision: data.decision,
        comment: data.comment.trim(),
        time: new Date().toLocaleString("zh-CN"),
      },
    };
  });
};

/**
 * 保存文章标题与正文，保存后回到草稿状态并清空审核记录。
 * @param {Object} data 请求参数，包含 article_id、title、body。
 * @returns {Object} 更新后的文章。
 */
export const updateContent = (data = {}) => {
  return saveChanges(data, (row) => {
    if (!["草稿", "审核未通过"].includes(row.status))
      throw new Error("当前状态不可编辑。");
    const title = String(data.title || "").trim();
    const body = String(data.body || "").trim();
    if (!title) throw new Error("请填写文章标题。");
    if (!body) throw new Error("正文不能为空。");
    return {
      title,
      body,
      status: "草稿",
      review: null,
      update_at: new Date().toLocaleString("zh-CN"),
    };
  });
};

export const deliverContent = (data) => {
  return saveChanges(data, (row) => {
    if (row.status === "已投放") return {};
    if (row.status !== "审核通过") throw new Error("请先通过文章审核。");
    if (
      !data.platforms?.length ||
      data.platforms.some((name) => !MEDIA_PLATFORMS.includes(name))
    ) {
      throw new Error("请选择有效的投放平台。");
    }
    return {
      status: "已投放",
      delivery: {
        platforms: [...new Set(data.platforms)],
        time: new Date().toLocaleString("zh-CN"),
        status: "模拟投放完成",
      },
    };
  });
};

export const articleCitations = (params) => {
  const row = readArticle(params);
  return citations(row, row?.round);
};
