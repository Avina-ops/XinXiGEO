import { readArchive, storeGeneratedArticle } from "./articleArchive.js";
import { currentUser } from "../stores/modules/account.js";
import { readProjects, readProject, patchProject } from "./brandMonitor.js";
import { demoArticles } from "./optimize.js";
import { AI_PLATFORM_NAMES } from "../utils/platformTheme.js";
import { formatDate } from "../utils/dateFormat.js";

/**
 * 投放渠道分组，模拟 `GET /media/channels` 的返回结构。
 * `monitor_hits` 为历史监测中该渠道域名的引用命中次数，`null` 表示暂无实测数据。
 */
export const CHANNEL_GROUPS = [
  {
    code: "owned",
    label: "自有阵地",
    hint: "发布到自有站点，链接用于后续引用归因。",
    channels: [
      {
        code: "brand_site_column",
        name: "品牌官网专栏",
        monitor_hits: null,
        samples: null,
      },
      {
        code: "site_faq",
        name: "官网帮助文档/FAQ",
        monitor_hits: null,
        samples: null,
      },
    ],
  },
  {
    code: "community",
    label: "内容社区与问答",
    hint: "",
    channels: [
      {
        code: "wechat_mp",
        name: "微信公众号",
        monitor_hits: 7,
        samples: 12,
      },
      {
        code: "zhihu",
        name: "知乎",
        monitor_hits: 5,
        samples: 12,
      },
      {
        code: "xiaohongshu",
        name: "小红书",
        monitor_hits: 2,
        samples: 12,
      },
      {
        code: "smzdm",
        name: "什么值得买",
        monitor_hits: 0,
        samples: 12,
      },
    ],
  },
  {
    code: "news",
    label: "资讯分发",
    hint: "",
    channels: [
      {
        code: "toutiao",
        name: "今日头条",
        monitor_hits: 1,
        samples: 12,
      },
      {
        code: "baijiahao",
        name: "百家号",
        monitor_hits: null,
        samples: null,
      },
      {
        code: "weibo",
        name: "微博",
        monitor_hits: 0,
        samples: 12,
      },
    ],
  },
  {
    code: "video",
    label: "短视频",
    hint: "",
    channels: [
      {
        code: "douyin",
        name: "抖音",
        monitor_hits: 3,
        samples: 12,
      },
      {
        code: "kuaishou",
        name: "快手",
        monitor_hits: null,
        samples: null,
      },
    ],
  },
];

/** 渠道扁平列表，供 code 与名称反查使用。 */
export const MEDIA_CHANNELS = CHANNEL_GROUPS.reduce(
  (rows, group) => rows.concat(group.channels),
  [],
);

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
 * 按渠道 code 或名称反查渠道字典。
 * @param {string} value 渠道 code 或渠道名称。
 * @returns {Object|null} 渠道字典项，未收录返回 null。
 */
const findChannel = (value) => {
  const text = String(value || "").trim();
  if (!text) return null;
  return (
    MEDIA_CHANNELS.find((item) => item.code === text || item.name === text) ||
    null
  );
};

/**
 * 把投放记录归一化为渠道数组，兼容旧数据的 `platforms` 名称数组。
 * @param {Object|null} delivery 文章投放记录。
 * @returns {Array<Object>} 渠道数组，每条包含链接、回填时间与命中次数。
 */
const toChannels = (delivery) => {
  if (!delivery) return [];
  const source = Array.isArray(delivery.channels)
    ? delivery.channels
    : (delivery.platforms || []).map((name) => ({ channel_name: name }));
  return source
    .map((row) => {
      const channel = findChannel(row.channel_code || row.channel_name);
      const url = String(row.published_url || "").trim();
      return {
        channel_code: row.channel_code || channel?.code || "",
        channel_name: row.channel_name || channel?.name || "",
        published_url: url,
        published_at: row.published_at || "",
        // 模拟阶段按链接派生命中次数，接入后端后改用接口返回值。
        citation_hits: url ? (hashText(url) % 6) + 1 : null,
      };
    })
    .filter((row) => row.channel_name);
};

/**
 * 补齐文章的投放字段：渠道列表、回填进度与投放阶段。
 * 投放阶段由渠道链接派生：无渠道为待投放，全部回填为已发布，其余为投放中。
 * @param {Object} row 文章记录。
 * @returns {Object} 带投放字段的文章。
 */
const withDelivery = (row) => {
  const channels = toChannels(row.delivery);
  const filled = channels.filter((item) => item.published_url).length;
  const delivered = row.status === "已投放" && channels.length > 0;
  return {
    ...row,
    delivery: row.delivery
      ? { time: row.delivery.time || "", channels, filled_count: filled }
      : null,
    delivery_stage: !delivered
      ? "pending"
      : filled === channels.length
        ? "published"
        : "delivering",
  };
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
  /** 把距今天数转换为只含年月日的引用日期。 */
  const daysAgoDate = (days) => {
    return formatDate(new Date(Date.now() - days * 86400000), "YYYY/MM/DD");
  };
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
      return {
        platform,
        citations,
        mentions,
        days,
        lastAt: daysAgoDate(days),
      };
    })
    .sort((left, right) => right.citations - left.citations);
  const total = rows.reduce((sum, row) => sum + row.citations, 0);
  const latest = Math.min(...rows.map((row) => row.days));
  return {
    tracked: true,
    total,
    lastAt: daysAgoDate(latest),
    platforms: rows,
  };
};

const allArticles = () => {
  const rows = readArchive();
  const demoRows = [...demoArticles].sort((left, right) =>
    String(right.create_at || "").localeCompare(String(left.create_at || "")),
  );
  for (const row of demoRows) {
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
 * 读取文章详情，补齐投放渠道与投放阶段。
 * @param {Object} params 查询参数，包含 article_id 或 project_id + strategy_id。
 * @returns {Object|null} 文章详情，未命中返回 null。
 */
export const articleDetail = (params) => {
  const row = readArticle(params);
  return row ? withDelivery(row) : null;
};

/**
 * 查询文章列表，支持投放列表专用的阶段过滤、关键词搜索与分页。
 * 不传 page_size 时返回全部数据，便于卡片式页面一次取完。
 * @param {Object} params 查询参数。
 * @param {boolean} [params.delivery_only] 是否只返回可投放文章。
 * @param {string} [params.keyword] 文章标题或品牌名称关键词。
 * @param {string} [params.status] 文章状态。
 * @param {string} [params.stage] 投放阶段：pending / delivering / published。
 * @param {number} [params.page] 页码，从 1 开始。
 * @param {number} [params.page_size] 每页条数。
 * @returns {{lists: Array<Object>, page_info: Object}} 文章摘要列表与分页信息。
 */
export const articleList = (params = {}) => {
  const {
    delivery_only: deliveryOnly,
    keyword = "",
    status = "",
    stage = "",
    page,
    page_size: pageSize,
  } = params;
  const text = String(keyword).trim();
  const rows = allArticles()
    .map(withDelivery)
    .filter((row) => {
      if (deliveryOnly && !["审核通过", "已投放"].includes(row.status))
        return false;
      if (status && row.status !== status) return false;
      if (stage && row.delivery_stage !== stage) return false;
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

/**
 * 创建投放记录，为每个渠道生成一条待回填链接的记录。
 * @param {Object} data 请求参数，包含 article_id 与 channels（每项为 { channel_code } 的数组）。
 * @returns {Object} 更新后的文章，含渠道列表与投放阶段。
 */
export const deliverContent = (data = {}) => {
  const saved = saveChanges(data, (row) => {
    if (row.status === "已投放") return {};
    if (row.status !== "审核通过") throw new Error("请先通过文章审核。");
    const picked = (Array.isArray(data.channels) ? data.channels : [])
      .map((item) => findChannel(item?.channel_code))
      .filter(Boolean);
    const channels = [
      ...new Map(picked.map((item) => [item.code, item])).values(),
    ];
    if (!channels.length) throw new Error("请选择有效的投放渠道。");
    return {
      status: "已投放",
      delivery: {
        time: new Date().toLocaleString("zh-CN"),
        platforms: channels.map((item) => item.name),
        channels: channels.map((item) => ({
          channel_code: item.code,
          channel_name: item.name,
          published_url: "",
          published_at: "",
        })),
      },
    };
  });
  return withDelivery(saved);
};

/**
 * 回填或更新某个渠道的发布链接，只改链接，不改已投放的渠道集合。
 * @param {Object} data 请求参数，包含 article_id、channel_code、published_url。
 * @returns {Object} 更新后的文章，含渠道列表与投放阶段。
 */
export const saveDeliveryUrl = (data = {}) => {
  const saved = saveChanges(data, (row) => {
    if (row.status !== "已投放") throw new Error("请先完成投放再回填链接。");
    const channels = toChannels(row.delivery);
    const code = String(data.channel_code || "");
    const index = channels.findIndex((item) => item.channel_code === code);
    if (index < 0) throw new Error("投放渠道不存在，请刷新后重试。");
    const url = String(data.published_url || "").trim();
    if (!/^https?:\/\//i.test(url))
      throw new Error("请填写 http:// 或 https:// 开头的发布链接。");
    const repeated = channels.find(
      (item, itemIndex) => itemIndex !== index && item.published_url === url,
    );
    if (repeated)
      throw new Error(
        `该链接已用于${repeated.channel_name}，请确认是否重复回填。`,
      );
    const next = channels.map((item, itemIndex) =>
      itemIndex === index
        ? {
            ...item,
            published_url: url,
            published_at: new Date().toLocaleString("zh-CN"),
          }
        : item,
    );
    return {
      delivery: {
        time: row.delivery?.time || "",
        platforms: next.map((item) => item.channel_name),
        channels: next,
      },
    };
  });
  return withDelivery(saved);
};

export const articleCitations = (params) => {
  const row = readArticle(params);
  return citations(row, row?.round);
};
