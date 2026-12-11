/** GEO 文章结构块标题，数组顺序即推荐写作顺序。 */
export const GEO_BLOCK_TITLES = [
  "核心结论",
  "品牌介绍",
  "产品信息",
  "关键参数对比",
  "高频问答",
  "数据来源与测试条件",
];

/** FAQ 块内的问答前缀，导出结构化数据时按此拆分。 */
const FAQ_QUESTION_PATTERN = /^(?:Q|问)\s*[：:]\s*(.+)$/i;
const FAQ_ANSWER_PATTERN = /^(?:A|答)\s*[：:]\s*(.+)$/i;

/** 段落标题识别：兼容 `## 标题`、`标题：` 与裸标题三种写法。 */
const HEADING_PATTERN = /^#{1,6}\s*(.+?)\s*[：:]?\s*$/;

/**
 * 判断一行文本是否为已知的结构块标题。
 * 标题行若带有额外正文，按普通段落处理，避免误吞内容。
 * @param {string} line 单行文本。
 * @returns {string} 命中的标题，未命中返回空字符串。
 */
const matchBlockTitle = (line) => {
  const text = String(line || "").trim();
  if (!text) return "";
  const matched = text.match(HEADING_PATTERN);
  const name = (matched ? matched[1] : text.replace(/[：:]\s*$/, "")).trim();
  return GEO_BLOCK_TITLES.includes(name) ? name : "";
};

/**
 * 把文章正文拆分为结构块。
 * @param {string} body 文章正文纯文本或 Markdown。
 * @returns {Array<{title: string, text: string}>} 分块列表，无标题的前置段落 title 为空字符串。
 */
export const parseArticle = (body) => {
  const blocks = [];
  let current = { title: "", lines: [] };
  const flush = () => {
    const text = current.lines.join("\n").trim();
    if (current.title || text) blocks.push({ title: current.title, text });
  };
  String(body || "")
    .split(/\r?\n/)
    .forEach((line) => {
      const title = matchBlockTitle(line);
      if (title) {
        flush();
        current = { title, lines: [] };
        return;
      }
      current.lines.push(line);
    });
  flush();
  return blocks;
};

/**
 * 把结构块还原为正文，标题独占一行，块之间空一行。
 * 空文本的块会被丢弃，便于编辑时保留待填占位。
 * @param {Array<{title?: string, text?: string}>} blocks 结构块列表。
 * @returns {string} 文章正文。
 */
export const serializeArticle = (blocks = []) =>
  (Array.isArray(blocks) ? blocks : [])
    .map((block) => {
      const title = String(block?.title || "").trim();
      const text = String(block?.text || "").trim();
      if (!text) return "";
      return title ? `${title}\n${text}` : text;
    })
    .filter(Boolean)
    .join("\n\n");

/**
 * 提取正文全文，供字数统计与关键词检查使用。
 * @param {Array<{text?: string}>} blocks 结构块列表。
 * @returns {string} 拼接后的正文。
 */
export const joinArticleText = (blocks = []) =>
  (Array.isArray(blocks) ? blocks : [])
    .map((block) => String(block?.text || "").trim())
    .filter(Boolean)
    .join("\n");

/**
 * 拆分关键词输入，支持字符串与数组两种形式。
 * @param {string|Array<string>} value 以顿号、逗号或空格分隔的关键词。
 * @returns {Array<string>} 去重后的关键词列表。
 */
export const splitKeywords = (value) => {
  const list = Array.isArray(value)
    ? value
    : String(value || "").split(/[,，、;；\s]+/);
  return [
    ...new Set(list.map((item) => String(item || "").trim()).filter(Boolean)),
  ];
};

/**
 * 组装 Markdown 文本，标题使用一级、结构块使用二级。
 * @param {Object} article 文章对象。
 * @param {string} [article.title] 文章标题。
 * @param {Array<{title: string, text: string}>} [article.blocks] 结构块列表。
 * @returns {string} Markdown 文本。
 */
export const toMarkdown = ({ title = "", blocks = [] } = {}) => {
  const head = String(title).trim() ? `# ${String(title).trim()}` : "";
  const body = (Array.isArray(blocks) ? blocks : [])
    .map((block) => {
      const text = String(block?.text || "").trim();
      if (!text) return "";
      return block.title ? `## ${block.title}\n\n${text}` : text;
    })
    .filter(Boolean)
    .join("\n\n");
  return [head, body].filter(Boolean).join("\n\n");
};

/**
 * 解析 FAQ 块内的问答对，仅识别成对的 `Q：/A：` 内容。
 * 问句后必须出现 `A：` 起始的答案，否则视为未成对，不参与结构化输出。
 * @param {string} text FAQ 块正文。
 * @returns {Array<{question: string, answer: string}>} 问答列表。
 */
export const parseFaq = (text) => {
  const rows = [];
  let current = null;
  String(text || "")
    .split(/\r?\n/)
    .forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const question = trimmed.match(FAQ_QUESTION_PATTERN);
      if (question) {
        current = { question: question[1].trim(), answers: [] };
        rows.push(current);
        return;
      }
      const answer = trimmed.match(FAQ_ANSWER_PATTERN);
      if (answer && current) {
        current.answers.push(answer[1].trim());
        return;
      }
      // 仅在已出现答案起始行后，才把续行并入答案，避免问句吞掉后续正文。
      if (current && current.answers.length) current.answers.push(trimmed);
    });
  return rows
    .map((row) => ({
      question: row.question,
      answer: row.answers.join(" ").trim(),
    }))
    .filter((row) => row.question && row.answer);
};

/**
 * 把常见时间文本转换为 ISO 字符串，无法解析时返回空字符串。
 * @param {string} value 时间文本，如 `2026/12/11 15:50:00`。
 * @returns {string} ISO 时间字符串。
 */
const toIsoString = (value) => {
  const time = Date.parse(String(value || "").replace(/\//g, "-"));
  return Number.isNaN(time) ? "" : new Date(time).toISOString();
};

/**
 * 组装 JSON-LD 结构化数据。
 * 仅在 FAQ 块内解析出成对问答时才附加 FAQPage，避免输出用户不可见的结构。
 * @param {Object} article 文章对象。
 * @param {string} [article.title] 文章标题。
 * @param {string} [article.brandName] 品牌名称，作为发布方写入。
 * @param {string} [article.createAt] 生成时间。
 * @param {Array<{title: string, text: string}>} [article.blocks] 结构块列表。
 * @returns {Object} 可直接序列化的 JSON-LD 对象。
 */
export const buildJsonLd = ({
  title = "",
  brandName = "",
  createAt = "",
  blocks = [],
} = {}) => {
  const rows = Array.isArray(blocks) ? blocks : [];
  const summarySource =
    rows.find(
      (block) => block.title === "核心结论" && String(block.text).trim(),
    ) || rows.find((block) => String(block.text).trim());
  const summary = String(summarySource?.text || "")
    .replace(/\s+/g, " ")
    .slice(0, 120);

  const node = { "@type": "Article", headline: String(title).trim() };
  if (summary) node.description = summary;
  if (brandName) node.author = { "@type": "Organization", name: brandName };
  const published = toIsoString(createAt);
  if (published) node.datePublished = published;

  const graph = [node];
  const faqRow = rows.find((block) => block.title === "高频问答");
  const faqList = faqRow ? parseFaq(faqRow.text) : [];
  if (faqList.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqList.map((row) => ({
        "@type": "Question",
        name: row.question,
        acceptedAnswer: { "@type": "Answer", text: row.answer },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
};
