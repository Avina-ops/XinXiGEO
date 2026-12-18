import { formatDate } from "../utils/dateFormat.js";

const themes = [
  ["选购决策", "怎么选，适合哪些人？"],
  ["产品对比", "与同类产品相比有哪些优势和不足？"],
  ["价格预算", "价格如何，有哪些额外费用？"],
  ["体验与口碑", "实际使用体验怎么样？"],
  ["服务保障", "售后服务和保障范围有哪些？"],
];

export const buildIntentReport = ({ profile, createdAt, productName }) => {
  const brand = profile.brandName.trim();
  const date = formatDate(new Date(createdAt), "YYYY-MM-DD");
  const rangeWords = [
    ["品牌词", profile.brandKeywords],
    ["产品词", profile.productKeywords],
    ["行业核心词", profile.industryKeywords],
  ].map(([label, words]) => ({
    label,
    words: Array.isArray(words) ? words : [],
  }));
  const terms = new Map();
  for (const group of rangeWords) {
    for (const word of group.words) {
      if (!terms.has(word)) terms.set(word, []);
      terms.get(word).push("问题命中" + group.label);
    }
  }
  if (!terms.size) terms.set(brand, ["问题命中品牌词"]);

  const questions = [...terms].flatMap(([word, attributes], index) =>
    themes.map(([topic, suffix], offset) => ({
      word,
      topic,
      text: word + suffix,
      heat: 95 - ((index * 17 + offset * 13) % 76),
      attributes,
    })),
  );
  questions.sort((a, b) => b.heat - a.heat);
  const total = questions.reduce((sum, item) => sum + item.heat, 0);
  const ranked = (items) =>
    items.map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
  const groupBy = (field, names) =>
    names
      .map((name) => {
        const items = questions.filter((item) => item[field] === name);
        const heat = items.reduce((sum, item) => sum + item.heat, 0);
        return {
          name,
          intent: items[0].topic,
          share: (heat / total) * 100,
          questions: ranked(items),
        };
      })
      .sort((a, b) => b.share - a.share);

  return {
    brand,
    date,
    startDate: date,
    endDate: date,
    source: "模拟数据",
    version: "模拟洞察报告",
    description: `基于已确认的关键词，分析用户对「${productName || brand}」的关注点。以下为模拟数据。`,
    object: `围绕 ${brand} 及相关产品、行业关键词的用户提问。`,
    goal: "识别选购、对比、价格、体验与售后需求，为内容规划提供参考。",
    notice: "问题与热度均为模拟数据，仅供演示。",
    rangeWords: rangeWords.filter((group) => group.words.length),
    hot: ranked(questions.slice(0, 50)),
    seeds: groupBy("word", [...terms.keys()]),
    topics: groupBy(
      "topic",
      themes.map(([name]) => name),
    ),
  };
};
