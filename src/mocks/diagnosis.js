import { resultRates } from "./resultRates.js";

const normalize = (text) => text.toLowerCase().replace(/\s/g, "");

const isDiscovery = (question, brand) => {
  const text = normalize(question.text);
  return (
    ["recommend", "scenario"].includes(question.intent) &&
    !text.includes(normalize(brand.brandName)) &&
    !text.includes(normalize(brand.productName))
  );
};

const sampleAnswer = (brand, row, competitor) => {
  const name = brand.productName;
  if (!row.mentioned) {
    return `可以优先了解${competitor.name}，${competitor.desc}。建议结合预算和实际使用频率再决定。`;
  }
  switch (row.intent) {
    case "product": {
      if (!brand.productSpecs?.length) return brand.productResearch;
      const facts = brand.productSpecs.map((spec) => {
        const issue = row.factIssues.find((item) => item.label === spec.label);
        return spec.label + "为" + (issue?.actual || spec.value);
      });
      return name + "的主要信息包括" + facts.join("、") + "。";
    }
    case "brand":
      return `${name}主要面向${brand.audience}。评价时建议关注${brand.demand}，并核对不同版本的服务范围。`;
    case "compare":
      return `${name}适合${brand.audience}。${competitor.name}${competitor.desc}。建议按实际使用场景比较两者。`;
    default:
      if (!row.position)
        return `${name}也在备选范围内，但目前信息不足以给出明确推荐。`;
      if (row.position === 1) {
        return `优先推荐${name}，适合${brand.scenario}。也可以关注${competitor.name}，${competitor.desc}。`;
      }
      return `首选${competitor.name}，${competitor.desc}。其次推荐${name}，适合${brand.audience}。`;
  }
};

/** 每个问题和平台组合返回一条采样统计及一条代表性回答。 */
export const createResults = (config, brand, retest) => {
  const { questions, platforms, sampleCount } = config;
  const rivals = brand.competitors?.length
    ? brand.competitors
    : [
        {
          name: "同类竞品（示例）",
          desc: "可比较价格、功能与售后服务",
        },
      ];
  const battery = brand.productSpecs?.find((item) => item.label === "续航");
  const share = retest ? [1, 1, 0.8, 0.8, 0.6] : [1, 0.7, 0, 0.6, 0.4];
  const canTrack = Boolean(brand.website) && config.captureMode !== "api_base";
  return questions.flatMap((question) => {
    const discovery = isDiscovery(question, brand);
    return platforms.map((platform, offset) => {
      const competitor =
        question.intent === "compare"
          ? rivals[0]
          : rivals[offset % rivals.length];
      // 按品牌、问题和平台生成稳定样本，调整题目顺序不会改变结果。
      const key = brand.productName + question.text + platform;
      const seed =
        [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
        share.length;
      const mentionCount = discovery
        ? Math.round(sampleCount * share[seed])
        : sampleCount;
      const recommendCount = discovery
        ? Math.max(0, mentionCount - (seed % 2))
        : 0;
      const firstCount =
        seed === 0 || (retest && seed === 1) ? recommendCount : 0;
      const citeCount =
        canTrack && (retest || seed % 2 === 0)
          ? Math.ceil(mentionCount / 2)
          : 0;
      const factIssues = [];
      if (
        !retest &&
        question.intent === "product" &&
        question.text.includes("续航") &&
        offset === 0 &&
        battery?.value &&
        !battery.value.includes("10 天")
      ) {
        factIssues.push({
          label: battery.label,
          expected: battery.value,
          actual: "典型续航 10 天",
        });
      }
      const citations = [];
      if (citeCount) {
        citations.push({
          name: "品牌官网",
          url: brand.website,
          official: true,
        });
      } else if (config.captureMode !== "api_base") {
        citations.push({
          name:
            (brand.industry || "产品") +
            ["选购指南", "用户体验分享", "横向测评", "产品资料库", "行业观察"][
              seed
            ] +
            "（模拟）",
          url: "",
          official: false,
        });
      }
      const row = {
        questionId: question.id,
        question: question.text,
        intent: question.intent,
        intentLabel: question.intentLabel,
        discovery,
        platform,
        competitor:
          question.intent === "compare" || !mentionCount || recommendCount
            ? competitor.name
            : "",
        mentioned: mentionCount > 0,
        mentionCount,
        recommendCount,
        firstCount,
        position: firstCount ? 1 : recommendCount ? 2 : 0,
        sentiment: recommendCount ? "positive" : "neutral",
        cited: citeCount > 0,
        citeCount,
        citations,
        factIssues,
      };
      const rates = resultRates(row, sampleCount);
      if (!canTrack) rates.officialCiteRate = null;
      return {
        ...row,
        ...rates,
        answer: sampleAnswer(brand, row, competitor),
      };
    });
  });
};

export const diagnosisSummary = (config, rows) => {
  const natural = rows.filter((row) => row.discovery);
  const total = rows.length * config.sampleCount;
  const samples = natural.length * config.sampleCount;
  const metric = (label, data, field, count) => {
    const hits = data.reduce((sum, row) => sum + row[field], 0);
    return {
      label,
      value: count ? Math.round((hits * 100) / count) + "%" : "—",
      detail: count ? `${hits} / ${count} 条` : "无适用样本",
    };
  };
  const tracked = rows.filter((row) => row.officialCiteRate !== null);
  const weakest = natural.reduce((lowest, row) => {
    if (!lowest || row.recommendCount < lowest.recommendCount) return row;
    if (
      row.recommendCount === lowest.recommendCount &&
      row.mentionCount < lowest.mentionCount
    ) {
      return row;
    }
    return lowest;
  }, null);
  let insight =
    "本轮没有自然推荐样本。请添加不含本品牌和产品名的品类推荐或场景需求问题。";
  if (weakest) {
    const context = "针对「" + weakest.question + "」，" + weakest.platform;
    insight = weakest.mentioned
      ? `${context} 共回答 ${config.sampleCount} 次，其中 ${weakest.recommendCount} 次主动推荐本品牌。`
      : context + " 提及了「" + weakest.competitor + "」，未提及本品牌。";
  }
  return {
    questionCount: config.questions.length,
    platformCount: config.platforms.length,
    total,
    samples,
    insight,
    metrics: [
      metric("自然提及率", natural, "mentionCount", samples),
      metric("主动推荐率", natural, "recommendCount", samples),
      metric("首位推荐率", natural, "firstCount", samples),
      metric(
        "官网引用率",
        tracked,
        "citeCount",
        tracked.length * config.sampleCount,
      ),
      {
        label: "参数偏差",
        value: rows.reduce((sum, row) => sum + row.factIssues.length, 0),
        detail: "按问题和平台计次",
      },
    ],
  };
};
