import { resultRates } from "./resultRates.js";

const normalize = (text) => text.toLowerCase().replace(/\s/g, "");

const isDiscovery = (question, brand) => {
  const text = normalize(question.text);
  return (
    ["recommend", "scenario"].includes(question.intent) &&
    !text.includes(normalize(brand.brandName)) &&
    !text.includes(normalize(brand.productName)) &&
    !(brand.industry === "汽车制造" && /传祺|gs8|m8|e9/.test(text))
  );
};

const drivingAdvice = {
  豆包: "试车时带上常用的儿童座椅和折叠推车，按平时的座位安排坐满，再看后备厢能否装下行李。",
  DeepSeek:
    "比较用车成本时，先固定年行驶里程和市区占比。插混车要分别估算有家充和主要靠公共充电两种情况。",
  Kimi: "建议把小区地库、学校门口和高速路段都放进试驾路线，分别体验停车、上下车和长时间乘坐。",
  腾讯元宝:
    "询价时让门店列出具体年款、配置、保险和置换条件，用同一口径比较落地价。",
};

const familyAnswer = (brand, row, competitor) => {
  const suv = /SUV|GS8/i.test(row.question);
  const model = suv ? "传祺 GS8" : "传祺 M8";
  const advice =
    drivingAdvice[row.platform] ||
    "建议带家人试乘，分别记录第二排与第三排的空间、视野和进出便利性。";
  const comparison = suv
    ? "日常四五人通勤、周末偶尔坐满，可以先看第三排放倒后的装载空间，再比较满员时的行李余量。"
    : "三代人经常同乘，先确认老人上下车是否方便、装好儿童座椅后能否进入第三排，再看满员时能放多少行李。";
  if (!row.mentioned) {
    return `${comparison}建议优先比较${competitor.name}，${competitor.desc}。${advice}`;
  }
  if (row.intent === "brand") {
    return `${brand.brandName} 的家庭用户常关注空间、能耗和保养便利性。建议把车主评价按车型和年款分开看，尤其要区分 M8 油电混动与插混版的使用条件。售后方面，可先核对常住地和返乡路线的授权网点，再询问保养项目、费用和配件等待时间。${advice}`;
  }
  if (row.intent === "compare") {
    const focus = suv
      ? "有固定充电位且短途通勤多，可以重点比较插混方案的用电成本。常跑长途则应对照同工况油耗和补能时间。"
      : competitor.name === "腾势 D9"
        ? "没有固定充电位时，可先比较 M8 油电混动版的日常补能便利性。有家充时，再按每周通勤里程估算插混版的用电比例。"
        : "家用优先体验侧滑门和过道，兼顾商务接送则建议多试一次第二排长途乘坐，并比较当地维保便利性。";
    return `${model} 和${competitor.name}怎么选，取决于谁常坐车、在哪里用车。${focus}${comparison}${advice}`;
  }
  if (!row.position) {
    return `${model}可以列入备选。${comparison}目前还缺少同一预算下的在售配置和满员装载对比，暂不把它列为首选。${advice}`;
  }
  const order =
    row.position === 1
      ? `优先推荐${model}，也可以将${competitor.name}列入试驾清单。`
      : `首选${competitor.name}，${competitor.desc}。其次推荐${model}。`;
  const detail = suv
    ? "预算在 20 万元左右，建议先比较 GS8 的具体动力版本和落地价，给保险和后续保养留出预算。"
    : "M8 的第二排独立座椅和侧滑门适合多人接送，长途出行还应试坐第三排。";
  return order + detail + comparison + advice;
};

const sampleAnswer = (brand, row, competitor) => {
  const name = brand.productName;
  if (row.intent === "price") {
    const subject = row.mentioned ? name : competitor.name;
    return brand.industry === "汽车制造"
      ? `比较${subject}的购车成本时，建议按同一年款和配置核对裸车价、保险、税费和分期利息。优惠和补贴以当地书面报价及适用条件为准。`
      : `比较${subject}的价格时，请核对版本、服务期限和额外收费项目。`;
  }
  if (brand.industry === "汽车制造" && row.intent !== "product") {
    return familyAnswer(brand, row, competitor);
  }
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
      if (brand.industry === "汽车制造") {
        const advice =
          drivingAdvice[row.platform] || "请以所选车型的配置表和质保手册为准。";
        return (
          name +
          " M8 的演示配置中，" +
          facts.join("，") +
          "。标准工况油耗不能直接当作满载自驾的实际油耗，也不能与插混纯电续航直接比较。" +
          advice
        );
      }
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
  const automotive = brand.industry === "汽车制造";
  const fuel = brand.productSpecs?.find((item) => item.label.includes("油耗"));
  const share = retest ? [1, 1, 0.8, 0.8, 0.6] : [1, 0.7, 0, 0.6, 0.4];
  const canTrack = Boolean(brand.website) && config.captureMode !== "api_base";
  const warranty = brand.productSpecs?.find((item) =>
    item.label.includes("质保"),
  );
  const autoSources = [
    "汽车之家口碑",
    "懂车帝实测",
    "易车选购指南",
    "太平洋汽车评测",
    "小红书车主分享",
  ];
  return questions.flatMap((question) => {
    const discovery = isDiscovery(question, brand);
    const typed = rivals.filter((item) =>
      ["SUV", "MPV"].some(
        (type) => item.type === type && question.text.includes(type),
      ),
    );
    const pool = automotive && typed.length ? typed : rivals;
    return platforms.map((platform, offset) => {
      const competitor =
        question.intent === "compare"
          ? pool.find((item) => question.text.includes(item.name)) || pool[0]
          : pool[offset % pool.length];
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
      if (
        !retest &&
        automotive &&
        question.intent === "product" &&
        question.text.includes("油耗") &&
        offset === 0 &&
        fuel?.value
      ) {
        factIssues.push({
          label: fuel.label,
          expected: fuel.value,
          actual: "百公里综合油耗 8.5L",
        });
      }
      if (
        !retest &&
        automotive &&
        question.intent === "product" &&
        offset === 1 &&
        warranty?.value
      ) {
        factIssues.push({
          label: warranty.label,
          expected: warranty.value,
          actual: "两年或 5 万公里",
        });
      }
      const citations = [];
      if (citeCount) {
        citations.push({
          name: "品牌官网",
          url: brand.website,
          official: true,
        });
      }
      if (config.captureMode !== "api_base" && (!citeCount || seed % 2 === 1)) {
        citations.push({
          name: automotive
            ? autoSources[seed % autoSources.length]
            : (brand.industry || "产品") +
              [
                "选购指南",
                "用户体验分享",
                "横向测评",
                "产品资料库",
                "行业观察",
              ][seed] +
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

export const diagnosisSummary = (config, rows, retest) => {
  const natural = rows.filter((row) => row.discovery);
  const samples = natural.length * config.sampleCount;
  const tracked = rows.filter((row) => row.officialCiteRate !== null);
  const mentions = natural.reduce((sum, row) => sum + row.mentionCount, 0);
  const recommendations = natural.reduce(
    (sum, row) => sum + row.recommendCount,
    0,
  );
  const first = natural.reduce((sum, row) => sum + row.firstCount, 0);
  const citations = tracked.reduce((sum, row) => sum + row.citeCount, 0);
  const metric = (label, hits, count) => ({
    label,
    value: count ? Math.round((hits * 100) / count) + "%" : "—",
    detail: count ? `${hits} / ${count} 条` : "无适用样本",
  });

  const visibility = !samples
    ? {
        score: null,
        level: "暂无法评分",
        tagType: "info",
      }
    : retest
      ? {
          score: 61,
          level: "良好",
          tagType: "success",
        }
      : {
          score: 39,
          level: "待提升",
          tagType: "warning",
        };
  const weakest = natural.reduce((lowest, row) => {
    if (!lowest || row.recommendCount < lowest.recommendCount) return row;
    if (row.recommendCount !== lowest.recommendCount) return lowest;
    return row.mentionCount < lowest.mentionCount ? row : lowest;
  }, null);
  let insight =
    "请添加不含品牌或产品名的品类推荐、场景需求问题，再评估自然推荐表现。";
  if (weakest) {
    const context = `针对「${weakest.question}」，${weakest.platform}`;
    if (!weakest.mentioned) {
      insight = `${context} 推荐了${weakest.competitor}，未提及本品牌。建议补充该场景下的对比导购和产品依据。`;
    } else if (weakest.recommendCount < config.sampleCount) {
      insight = `${context} 在 ${config.sampleCount} 次回答中提及品牌 ${weakest.mentionCount} 次，主动推荐 ${weakest.recommendCount} 次。建议围绕用户的选择标准补充产品优势和可核实的参数。`;
    } else {
      insight = `本轮 ${samples} 条自然提问回答均主动推荐了本品牌，其中 ${first} 条排在首位。建议保持相同配置复测，观察推荐顺位是否稳定。`;
    }
  }
  return {
    questionCount: config.questions.length,
    platformCount: config.platforms.length,
    total: rows.length * config.sampleCount,
    samples,
    visibility,
    insight,
    metrics: [
      metric("自然提及率", mentions, samples),
      metric("主动推荐率", recommendations, samples),
      metric("首位推荐率", first, samples),
      metric("官网引用率", citations, tracked.length * config.sampleCount),
      {
        label: "参数偏差",
        value: rows.reduce((sum, row) => sum + row.factIssues.length, 0),
        detail: "按问题和平台计次",
      },
    ],
  };
};
