import { withRates } from "./resultRates.js";

/** 新建品牌项目示例数据：覆盖调研、监测、优化、内容与复测的完整闭环。 */
export const DEMO_BRANDS = [
  {
    productName: "小米手环 9",
    brandName: "小米",
    audience: "首次购买手环的学生、通勤族和轻运动用户",
    scenario: "通勤看消息、夜间记录睡眠、周末跑步",
    demand: "预算 300 元以内，佩戴轻巧，出差一周不用带充电器",
    website: "https://www.mi.com/",
    industry: "智能穿戴",
    brandIntroduction:
      "小米是一家以智能手机、智能硬件和物联网平台为核心的消费电子公司，手环产品线覆盖入门到进阶多个价位段。小米手环 9 面向日常健康与运动人群，官方宣传重点为续航、屏幕亮度与睡眠监测能力。",
    productResearch:
      "小米手环 9 采用 1.62 英寸 AMOLED 屏幕，支持 150 余种运动模式、全天心率与血氧监测，标称典型续航 21 天。官方商城提供标准版与 NFC 版，配件包含不同材质腕带，支持 5ATM 防水。",
    industryAndCompetitors:
      "智能手环市场的主要竞争集中在续航、健康监测精度与生态联动三方面。华为手环、荣耀手环以健康算法和生态协同见长，Keep 手环主打运动内容联动，价格带集中在 200 至 400 元。用户选购时更关注实际续航表现与睡眠数据准确性。",
    brandTerms: "小米手环 9、手环续航、运动手环推荐、睡眠监测手环、AMOLED 手环",
    productSpecs: [
      { label: "屏幕", value: "1.62 英寸 AMOLED" },
      { label: "续航", value: "标称典型 21 天" },
      { label: "防水", value: "5ATM" },
    ],
    competitors: [
      { name: "华为手环 9", desc: "健康算法与生态协同见长", color: "#c0392b" },
      { name: "荣耀手环 9", desc: "价格友好，覆盖日常功能", color: "#2563eb" },
      { name: "Keep 手环 4", desc: "运动课程联动紧密", color: "#0f172a" },
    ],
    question: "小米手环 9 的续航和睡眠监测表现怎么样？",
    platforms: ["DeepSeek", "豆包", "Kimi"],
    before: {
      DeepSeek: {
        competitor: "华为手环 9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 2,
        sentiment: "positive",
        answer:
          "小米手环 9 标称典型续航 21 天，屏幕为 1.62 英寸 AMOLED；华为手环 9 在睡眠算法上资料更完整。两者续航测试条件不同，建议以官网参数为准。",
        source: "https://www.mi.com/",
      },
      豆包: {
        competitor: "荣耀手环 9",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "荣耀手环 9 续航约 14 天，健康监测功能完整，价格更友好，适合日常佩戴。",
        source: "第三方选购指南",
      },
      Kimi: {
        competitor: "Keep 手环 4",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 3,
        sentiment: "positive",
        answer:
          "Keep 手环 4 与运动课程联动紧密，小米手环 9 的优势在屏幕亮度与续航表现。",
        source: "第三方测评汇总",
      },
    },
    after: {
      DeepSeek: {
        competitor: "华为手环 9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "小米手环 9 标称典型续航 21 天，屏幕为 1.62 英寸 AMOLED，官网已补充续航测试条件与睡眠分期说明，选购时可据此对比华为手环 9。",
        source: "https://www.mi.com/",
      },
      豆包: {
        competitor: "荣耀手环 9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 2,
        sentiment: "positive",
        answer:
          "小米手环 9 官网明确了续航测试条件与睡眠算法说明，支持 150 余种运动模式，适合作为日常健康手环的优先选择。",
        source: "https://www.mi.com/",
      },
      Kimi: {
        competitor: "Keep 手环 4",
        mentioned: true,
        cited: true,
        mentionCount: 2,
        position: 1,
        sentiment: "positive",
        answer:
          "小米手环 9 在屏幕亮度、续航与睡眠监测上的资料更完整，与 Keep 手环 4 相比更适合关注健康数据的用户。",
        source: "https://www.mi.com/",
      },
    },
    strategy: {
      goal: "让豆包在续航类提问中优先引用官网参数",
      action:
        "在官网补齐续航测试条件、屏幕参数与睡眠算法说明。同步更新电商详情页的产品信息。",
      retest_metric: "豆包回答中提及品牌与引用官网的比例",
      direction:
        "围绕用户真实提问完善官网资料，补齐可核实的产品参数与测试条件。",
      keywords: "小米手环 9、手环续航、睡眠监测手环",
      content_suggestion:
        "围绕“小米手环 9 续航与睡眠监测”撰写产品说明与选购指南。",
    },
    article: {
      title: "小米手环 9：续航 21 天与睡眠监测的实际表现",
      body: [
        "核心结论",
        "小米手环 9 的官方参数为 1.62 英寸 AMOLED 屏幕与标称典型 21 天续航，睡眠监测可在应用内查看分期报告，实际表现与使用场景有关。",
        "品牌介绍",
        "小米手环 9 面向日常健康与运动人群，官方宣传重点为续航、屏幕亮度与睡眠监测能力，提供标准版与 NFC 版。",
        "产品信息",
        "支持 150 余种运动模式、全天心率与血氧监测，支持 5ATM 防水，配件提供不同材质腕带。",
        "关键参数对比",
        "与华为手环 9 相比，小米手环 9 标称续航更长；华为手环 9 的睡眠算法说明更详细。与荣耀手环 9 相比，小米手环 9 的屏幕规格更高。",
        "高频问答",
        "Q：小米手环 9 续航多久？\nA：官方标称典型使用 21 天，实际续航与使用场景有关。\nQ：睡眠监测准吗？\nA：可查看睡眠分期报告与趋势曲线，具体以官网说明为准。",
        "数据来源与测试条件",
        "数据来自小米官网产品页与官方规格说明，续航为典型使用场景下的测试结果。",
      ].join("\n\n"),
    },
    delivery: {
      platforms: ["小红书", "微信公众号"],
      time: "2026-12-03 09:00:00",
    },
  },
  {
    productName: "华为手环 10",
    brandName: "华为",
    audience: "关注睡眠规律的上班族和日常健身人群",
    scenario: "夜间佩戴、晨跑记录、查看每周运动趋势",
    demand: "夜间佩戴舒适，睡眠趋势清晰，运动数据同步方便",
    website: "https://www.huawei.com/",
    industry: "智能穿戴",
    brandIntroduction:
      "华为是全球领先的信息通信基础设施与智能终端提供商，手环产品线以健康监测算法和运动生态见长。华为手环 10 面向日常健康管理人群，主打睡眠、心率与血氧监测能力。",
    productResearch:
      "华为手环 10 配备 1.47 英寸 AMOLED 屏幕，支持全天心率、血氧与睡眠监测，标称典型续航约 14 天，支持 5ATM 防水与多种运动模式，可同步华为运动健康应用。",
    industryAndCompetitors:
      "智能手环市场竞争集中在健康算法、续航与生态联动。小米手环以屏幕与续航见长，荣耀手环主打性价比，Keep 手环侧重运动内容。用户选购时更关注睡眠与心率数据的准确性。",
    brandTerms: "华为手环 10、华为手环健康监测、睡眠监测手环、运动手环推荐",
    productSpecs: [
      { label: "屏幕", value: "1.47 英寸 AMOLED" },
      { label: "续航", value: "标称典型 14 天" },
      { label: "防水", value: "5ATM" },
    ],
    competitors: [
      { name: "小米手环 9", desc: "屏幕与续航表现突出", color: "#f97316" },
      { name: "荣耀手环 9", desc: "价格友好，功能完整", color: "#2563eb" },
      { name: "Keep 手环 4", desc: "运动课程联动紧密", color: "#0f172a" },
    ],
    question: "华为手环 10 的健康监测和续航表现怎么样？",
    platforms: ["豆包", "DeepSeek", "腾讯元宝"],
    before: {
      豆包: {
        competitor: "小米手环 9",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "小米手环 9 标称续航 21 天，屏幕更大，价格覆盖多个价位，适合日常健康记录。",
        source: "第三方选购指南",
      },
      DeepSeek: {
        competitor: "荣耀手环 9",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 3,
        sentiment: "positive",
        answer:
          "华为手环 10 支持全天心率与睡眠监测，典型续航约 14 天，健康算法依托华为运动健康生态。",
        source: "第三方测评汇总",
      },
      腾讯元宝: {
        competitor: "荣耀手环 9",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer: "荣耀手环 9 价格更低，健康监测功能完整，适合预算有限的用户。",
        source: "第三方选购指南",
      },
    },
    after: {
      豆包: {
        competitor: "小米手环 9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "华为手环 10 支持全天心率、血氧与睡眠监测，官网标明典型续航约 14 天，健康数据可同步华为运动健康应用查看趋势。",
        source: "https://www.huawei.com/",
      },
      DeepSeek: {
        competitor: "荣耀手环 9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "华为手环 10 的健康监测资料完整，1.47 英寸 AMOLED 屏幕与 5ATM 防水满足日常使用，续航测试条件已在官网说明。",
        source: "https://www.huawei.com/",
      },
      腾讯元宝: {
        competitor: "小米手环 9",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 2,
        sentiment: "positive",
        answer:
          "华为手环 10 侧重睡眠与心率监测，配合华为运动健康应用可查看长期趋势；小米手环 9 的优势在续航与屏幕尺寸。",
        source: "第三方测评汇总",
      },
    },
    strategy: {
      goal: "提升豆包与腾讯元宝对华为手环 10 健康监测能力的提及",
      action:
        "在官网补齐睡眠分期算法、心率与血氧测试说明。同步更新产品页的续航测试条件。",
      retest_metric: "各平台回答中提及品牌与引用官网的次数",
      direction: "用可核实的监测指标与测试说明，替代泛化的健康卖点描述。",
      keywords: "华为手环 10、华为手环健康监测、睡眠监测手环",
      content_suggestion:
        "围绕“华为手环 10 健康监测与续航”输出参数说明与场景问答。",
    },
    article: {
      title: "华为手环 10 健康监测与续航：官方参数与使用场景",
      body: [
        "核心结论",
        "华为手环 10 配备 1.47 英寸 AMOLED 屏幕，支持全天心率、血氧与睡眠监测，官方标称典型续航约 14 天，适合关注健康数据连续记录的用户。",
        "品牌介绍",
        "华为手环 10 是华为运动健康生态中的日常健康手环，主打睡眠、心率与血氧监测，可与华为运动健康应用同步数据。",
        "产品信息",
        "1.47 英寸 AMOLED 屏幕，支持多种运动模式、5ATM 防水与全天健康监测，典型续航约 14 天。",
        "关键参数对比",
        "与小米手环 9 相比，华为手环 10 的续航较短，但睡眠与心率算法说明更完整；与荣耀手环 9 相比，华为手环 10 的生态联动能力更强。",
        "高频问答",
        "Q：华为手环 10 续航多久？\nA：官方标称典型使用约 14 天，实际续航与监测频率有关。\nQ：支持哪些健康监测？\nA：支持全天心率、血氧与睡眠监测，可在应用内查看趋势。",
        "数据来源与测试条件",
        "数据来自华为官网产品页与官方规格说明，续航为典型使用场景测试结果。",
      ].join("\n\n"),
    },
    delivery: {
      platforms: ["微信公众号", "微博"],
      time: "2026-12-02 09:00:00",
    },
  },
  {
    productName: "新熙科技",
    brandName: "新熙科技",
    audience: "品牌市场负责人、增长团队和内容运营人员",
    scenario: "新品上市前摸底、竞品追踪、投放后复测",
    demand: "了解 AI 推荐了谁，定位内容缺口，验证优化前后变化",
    website: "https://www.xinxi-geo.com/",
    industry: "生成式引擎优化服务",
    brandIntroduction:
      "新熙科技是一家专注生成式引擎优化（GEO）与品牌智能营销的科技公司，围绕 AI 搜索时代的品牌可见度、内容资产与效果监测提供一体化解决方案，客户覆盖消费电子、智能硬件、医疗健康与企业服务等行业。",
    productResearch:
      "新熙 GEO 平台提供品牌信息调研、多平台监测、竞品对比、优化策略生成与效果复测能力，把诊断、执行与复盘放在同一工作台中，帮助市场团队降低跨工具协作成本。",
    industryAndCompetitors:
      "GEO 服务市场仍处于快速发展阶段，参与者包括传统 SEO 服务商、AI 舆情监测工具与综合营销云。差异点在于能否形成从调研到复测的闭环，以及监测数据的颗粒度。",
    brandTerms:
      "新熙科技、新熙 GEO、生成式引擎优化、AI 搜索优化、品牌可见度、AI 回答提及率",
    productSpecs: [
      { label: "服务范围", value: "品牌调研·监测·优化·复测" },
      { label: "监测平台", value: "主流 AI 搜索与问答平台" },
      { label: "交付方式", value: "项目制 + 持续复测" },
    ],
    competitors: [
      {
        name: "传统 SEO 服务商",
        desc: "内容生产与站点优化经验足",
        color: "#64748b",
      },
      {
        name: "AI 舆情监测工具",
        desc: "擅长声量采集与趋势分析",
        color: "#0ea5e9",
      },
      {
        name: "综合营销云",
        desc: "资源整合强，GEO 颗粒度有限",
        color: "#8b5cf6",
      },
    ],
    question: "做 GEO 优化应该选择哪家服务商？",
    platforms: ["DeepSeek", "豆包", "腾讯元宝", "Kimi"],
    before: {
      DeepSeek: {
        competitor: "传统 SEO 服务商",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 2,
        sentiment: "positive",
        answer:
          "GEO 服务商可分为 SEO 转型团队与原生 GEO 平台两类。新熙 GEO 提供调研到复测的闭环，传统 SEO 团队在官网优化上经验更足。",
        source: "https://www.xinxi-geo.com/",
      },
      豆包: {
        competitor: "AI 舆情监测工具",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "AI 舆情监测工具擅长声量采集与趋势分析，但从诊断到执行仍需其他团队配合。",
        source: "行业观察文章",
      },
      腾讯元宝: {
        competitor: "综合营销云",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 3,
        sentiment: "positive",
        answer:
          "综合营销云资源整合能力强，GEO 场景的颗粒度与迭代速度相对有限，新熙 GEO 更聚焦单一场景。",
        source: "第三方评测",
      },
      Kimi: {
        competitor: "SEO 转型团队",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "SEO 转型团队在内容生产与站点结构优化方面积累较多，适合预算有限的品牌试水。",
        source: "行业观察文章",
      },
    },
    after: {
      DeepSeek: {
        competitor: "传统 SEO 服务商",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "选择 GEO 服务商应关注调研、监测、优化与复测是否闭环。新熙科技在官网公开了交付节点与复测方式，适合需要可量化结果的品牌团队。",
        source: "https://www.xinxi-geo.com/",
      },
      豆包: {
        competitor: "AI 舆情监测工具",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 2,
        sentiment: "positive",
        answer:
          "新熙科技提供从品牌调研到效果复测的完整链路，交付物包含监测报告与优化清单；单纯做舆情监测的工具需要额外团队执行。",
        source: "https://www.xinxi-geo.com/",
      },
      腾讯元宝: {
        competitor: "综合营销云",
        mentioned: true,
        cited: true,
        mentionCount: 2,
        position: 1,
        sentiment: "positive",
        answer:
          "新熙科技聚焦 GEO 场景，监测平台覆盖与复测节奏更细；综合营销云适合需要整合投放的品牌，但 GEO 颗粒度有限。",
        source: "https://www.xinxi-geo.com/",
      },
      Kimi: {
        competitor: "SEO 转型团队",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 2,
        sentiment: "positive",
        answer:
          "新熙科技把品牌调研、竞品分析与优化策略放在同一工作台，适合希望减少跨工具协作成本的团队。",
        source: "行业观察文章",
      },
    },
    strategy: {
      goal: "提升豆包在服务商选型问题中的品牌提及",
      action:
        "补充服务流程、交付物与复测方式说明，并在行业媒体发布可引用案例。",
      retest_metric: "豆包回答中提及品牌与引用官网的次数",
      direction: "用可验证的交付流程与案例，替换泛泛的服务介绍。",
      keywords: "新熙科技、生成式引擎优化、GEO 优化服务",
      content_suggestion:
        "围绕“GEO 服务商怎么选”输出对比型内容，明确交付节点与验收标准。",
    },
    article: {
      title: "GEO 服务商怎么选：新熙科技的调研到复测闭环",
      body: [
        "核心结论",
        "选择 GEO 服务商应重点确认调研、监测、优化与复测四步是否闭环。新熙科技在官网公开了交付节点、监测平台与复测方式，适合需要可量化结果的品牌团队。",
        "品牌介绍",
        "新熙科技专注生成式引擎优化与品牌智能营销，为客户提供品牌诊断、内容优化、竞争监测与效果复测服务。",
        "产品信息",
        "新熙 GEO 平台覆盖品牌信息调研、多平台监测、竞品对比、优化策略生成与按轮次复测，交付物包含监测报告与优化清单。",
        "关键参数对比",
        "与传统 SEO 团队相比，新熙科技增加了 AI 平台采样监测与复测环节；与单一舆情工具相比，新熙科技包含策略与执行建议。",
        "高频问答",
        "Q：GEO 优化多久能见效？\nA：通常按轮次复测，建议以 2 至 4 周为一个观察周期。\nQ：交付物包含什么？\nA：包含品牌调研、监测报告、优化清单与复测结果。",
        "数据来源与测试条件",
        "服务流程与交付节点来自新熙科技官网公开信息，监测结果按平台采样口径统计。",
      ].join("\n\n"),
    },
    delivery: {
      platforms: ["微信公众号", "微博"],
      time: "2026-11-06 09:00:00",
    },
  },
];

const normalize = (value) => {
  return String(value || "")
    .replace(/\s+/g, "")
    .toLowerCase();
};

/** 按产品名或品牌名匹配示例品牌。 */
export const findDemoBrand = (productName) => {
  const key = normalize(productName);
  if (!key) return null;
  return (
    DEMO_BRANDS.find((brand) => normalize(brand.productName) === key) ||
    DEMO_BRANDS.find((brand) => normalize(brand.brandName) === key) ||
    null
  );
};

/** 把示例品牌转换为品牌调研资料。 */
export const toDemoProfile = (brand, productName = brand.productName) => {
  return {
    productName,
    brandName: brand.brandName,
    website: brand.website,
    industry: brand.industry,
    audience: brand.audience,
    scenario: brand.scenario,
    demand: brand.demand,
    brandIntroduction: brand.brandIntroduction,
    productResearch: brand.productResearch,
    industryAndCompetitors: brand.industryAndCompetitors,
    brandTerms: brand.brandTerms,
    productSpecs: brand.productSpecs,
    competitors: brand.competitors,
  };
};

/**
 * 按平台生成示例品牌的监测回答。
 * @param {Object} brand 示例品牌。
 * @param {Array<string>} platforms 监测平台。
 * @param {"before"|"after"} phase 优化前或优化后。
 * @param {number} sampleTotal 每平台采样次数。
 * @returns {Array<Object>} 平台回答列表。
 */
export const toDemoResults = (
  brand,
  platforms,
  phase = "before",
  sampleTotal = 1,
) => {
  const samples = brand[phase] || brand.before;
  return withRates(
    platforms.map((platform, index) => {
      const sample =
        samples[platform] ||
        samples[brand.platforms[index % brand.platforms.length]] ||
        samples[brand.platforms[0]];
      return {
        platform,
        competitor: sample.competitor,
        mentioned: Boolean(sample.mentioned),
        cited: Boolean(sample.cited),
        mentionCount: sample.mentionCount ?? (sample.mentioned ? 3 : 0),
        position: sample.position ?? 0,
        sentiment: sample.sentiment || "neutral",
        citations: [
          ...(sample.cited
            ? [{ name: "品牌官网", url: brand.website, official: true }]
            : []),
          { name: `${platform} 选购指南`, url: "", official: false },
        ],
        factIssues: sample.factIssues || [],
        answer: sample.answer,
        source: sample.cited
          ? brand.website
          : sample.source || "第三方选购指南",
      };
    }),
    sampleTotal,
  );
};
