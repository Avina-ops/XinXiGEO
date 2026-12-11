import { currentUser } from "../stores/modules/account.js";
import { toQuestions } from "../utils/monitorConfig.js";
import { readProjects } from "./brandMonitor.js";

/** 项目列表模拟数据，字段与后端列表接口保持一致。 */
const mockProjectRows = [
  {
    project_id: 1024,
    project_name: "小米手环 9 续航与功能监测",
    conv_term: "小米手环 9",
    project_type: "data_monitor",
    project_status: "running",
    start_date: "2026-11-20",
    end_date: "2026-12-20",
    round_count: 4,
    core_terms: [
      { core_term_id: 3001, name: "小米手环 9" },
      { core_term_id: 3002, name: "手环续航" },
      { core_term_id: 3003, name: "运动手环推荐" },
    ],
    create_at: "2026-11-18 10:24:00",
    create_user: "李文博",
  },
  {
    project_id: 1016,
    project_name: "新熙 GEO 品牌可见度监测",
    conv_term: "新熙 GEO",
    project_type: "data_monitor",
    project_status: "completed",
    start_date: "2026-10-08",
    end_date: "2026-11-08",
    round_count: 6,
    core_terms: [
      { core_term_id: 2901, name: "新熙 GEO" },
      { core_term_id: 2902, name: "生成式引擎优化" },
    ],
    create_at: "2026-10-06 09:12:00",
    create_user: "周颖",
  },
  {
    project_id: 1009,
    project_name: "青禾护眼台灯 内容补全监测",
    conv_term: "青禾护眼台灯",
    project_type: "data_monitor",
    project_status: "paused",
    start_date: "2026-09-15",
    end_date: "2026-10-15",
    round_count: 2,
    core_terms: [{ core_term_id: 2801, name: "护眼台灯" }],
    create_at: "2026-09-12 14:05:00",
    create_user: "陈嘉",
  },
  {
    project_id: 1031,
    project_name: "云杉净水器 竞品占位监测",
    conv_term: "云杉净水器",
    project_type: "data_monitor",
    project_status: "draft",
    start_date: "",
    end_date: "",
    round_count: 0,
    core_terms: [],
    create_at: "2026-12-05 16:40:00",
    create_user: "李文博",
  },
];

/** 项目详情模拟数据，按项目 ID 返回，字段与详情接口保持一致。 */
const mockProjectDetails = [
  {
    project_id: 1024,
    project_name: "小米手环 9 续航与功能监测",
    conv_term: "小米手环 9",
    project_type: "data_monitor",
    project_status: "running",
    create_at: "2026-11-18 10:24:00",
    create_user: "李文博",
  },
  {
    project_id: 1016,
    project_name: "新熙 GEO 品牌可见度监测",
    conv_term: "新熙 GEO",
    project_type: "data_monitor",
    project_status: "completed",
    create_at: "2026-10-06 09:12:00",
    create_user: "周颖",
  },
  {
    project_id: 1009,
    project_name: "青禾护眼台灯 内容补全监测",
    conv_term: "青禾护眼台灯",
    project_type: "data_monitor",
    project_status: "paused",
    create_at: "2026-09-12 14:05:00",
    create_user: "陈嘉",
  },
  {
    project_id: 1031,
    project_name: "云杉净水器 竞品占位监测",
    conv_term: "云杉净水器",
    project_type: "data_monitor",
    project_status: "draft",
    create_at: "2026-12-05 16:40:00",
    create_user: "李文博",
  },
];

/** 项目品牌调研资料模拟数据，按项目 ID 返回。 */
const mockBrandProfiles = {
  1024: {
    brand_name: "小米",
    product_name: "小米手环 9",
    website: "https://www.mi.com/",
    brand_introduction:
      "小米是一家以智能手机、智能硬件和物联网平台为核心的消费电子公司，手环产品线覆盖入门到进阶多个价位段。小米手环 9 面向日常健康与运动人群，官方宣传重点为续航、屏幕亮度与睡眠监测能力。",
    product_research:
      "小米手环 9 采用 1.62 英寸 AMOLED 屏幕，支持 150 余种运动模式、全天心率与血氧监测，标称典型续航 21 天。官方商城提供标准版与 NFC 版，配件包含不同材质腕带，支持 5ATM 防水。",
    industry_and_competitors:
      "智能手环市场的主要竞争集中在续航、健康监测精度与生态联动三方面。华为手环、荣耀手环以健康算法和生态协同见长，Keep 手环主打运动内容联动，价格带集中在 200 至 400 元。用户选购时更关注实际续航表现与睡眠数据准确性。",
    brand_terms:
      "小米手环 9、手环续航、运动手环推荐、睡眠监测手环、AMOLED 手环",
    product_specs: [
      { label: "屏幕", value: "1.62 英寸 AMOLED" },
      { label: "续航", value: "标称典型 21 天" },
      { label: "防水", value: "5ATM" },
    ],
  },
  1016: {
    brand_name: "新熙科技",
    product_name: "新熙 GEO",
    website: "https://www.xinxi-geo.com/",
    brand_introduction:
      "新熙科技专注生成式引擎优化（GEO）与品牌智能营销，围绕 AI 搜索时代的品牌可见度提供调研、监测与优化服务，客户覆盖消费电子、智能硬件与企业服务行业。",
    product_research:
      "新熙 GEO 平台提供品牌信息调研、多平台监测、竞品对比、优化策略生成与效果复测能力，把诊断、执行与复盘放在同一工作台中，帮助市场团队降低跨工具协作成本。",
    industry_and_competitors:
      "GEO 服务市场仍处于快速发展阶段，参与者包括传统 SEO 服务商、AI 舆情监测工具与综合营销云。差异点在于能否形成从调研到复测的闭环，以及监测数据的颗粒度。",
    brand_terms:
      "新熙 GEO、生成式引擎优化、AI 搜索优化、品牌可见度、AI 回答提及率",
    product_specs: [
      { label: "监测平台", value: "主流 AI 搜索与问答平台" },
      { label: "复测方式", value: "按监控轮次持续复测" },
    ],
  },
  1009: {
    brand_name: "青禾",
    product_name: "青禾护眼台灯",
    website: "https://www.qinghe-lamp.com/",
    brand_introduction:
      "青禾是专注读写照明的家居照明品牌，产品以护眼台灯为主，强调无频闪、高显色与照度均匀度，主要面向学生与长时间伏案人群。",
    product_research:
      "青禾护眼台灯采用全光谱灯珠，显色指数 Ra95，支持五档色温与无级调光，灯臂可多角度调节，通过国家 AA 级照度认证。",
    industry_and_competitors:
      "护眼台灯市场品牌集中度较低，竞争点集中在照度认证、频闪控制与外观设计。用户在 AI 平台提问时更关注认证资质与实际使用体验。",
    brand_terms: "护眼台灯、全光谱台灯、学生台灯推荐、无频闪台灯",
    product_specs: [
      { label: "显色指数", value: "Ra95" },
      { label: "照度等级", value: "国家 AA 级" },
    ],
  },
  1031: {
    brand_name: "云杉",
    product_name: "云杉净水器",
    website: "",
    brand_introduction: "",
    product_research: "",
    industry_and_competitors: "",
    brand_terms: "",
    product_specs: [],
  },
};

/** 项目监控配置模拟数据，按项目 ID 返回。 */
const mockMonitorConfigs = {
  1024: {
    questions: [
      {
        id: "q_1",
        text: "小米手环 9 的续航和睡眠监测表现怎么样？",
        intent: "scenario",
      },
    ],
    platforms: ["DeepSeek", "豆包", "Kimi"],
    sample_count: 3,
    capture_mode: "consumer_web",
    schedule_type: "weekly",
    start_date: "2026-11-20",
    end_date: "2026-12-20",
  },
  1016: {
    questions: [
      {
        id: "q_1",
        text: "做 GEO 优化应该选择哪家服务商？",
        intent: "recommend",
      },
    ],
    platforms: ["DeepSeek", "豆包", "腾讯元宝", "Kimi"],
    sample_count: 3,
    capture_mode: "consumer_web",
    schedule_type: "weekly",
    start_date: "2026-10-08",
    end_date: "2026-11-08",
  },
  1009: {
    questions: [
      {
        id: "q_1",
        text: "学生护眼台灯哪个牌子好？",
        intent: "recommend",
      },
    ],
    platforms: ["DeepSeek", "豆包"],
    sample_count: 3,
    capture_mode: "consumer_web",
    schedule_type: "weekly",
    start_date: "2026-09-15",
    end_date: "2026-10-15",
  },
  1031: {
    questions: [],
    platforms: [],
    sample_count: 3,
    capture_mode: "consumer_web",
    schedule_type: "once",
    start_date: "",
    end_date: "",
  },
};

/** 项目监测轮次模拟数据，按项目 ID 返回。 */
const mockMonitorRounds = {
  1024: [
    {
      round_id: 5108,
      round_no: 3,
      round_time: "2026-12-04 09:00:00",
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      status: "running",
      results: [],
    },
    {
      round_id: 5102,
      round_no: 2,
      round_time: "2026-11-27 09:00:00",
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      status: "completed",
      results: [
        {
          platform: "DeepSeek",
          competitor: "华为手环 9",
          mentioned: true,
          cited: true,
          mentionCount: 3,
          position: 2,
          sentiment: "positive",
          citations: [
            { name: "品牌官网", url: "https://www.mi.com/", official: true },
            { name: "DeepSeek 选购指南", url: "", official: false },
          ],
          factIssues: [],
          answer:
            "小米手环 9 标称典型续航 21 天，屏幕为 1.62 英寸 AMOLED；华为手环 9 在睡眠算法上资料更完整。两者续航测试条件不同，建议以官网参数为准。",
          source: "https://www.mi.com/",
        },
        {
          platform: "豆包",
          competitor: "荣耀手环 9",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "荣耀手环 9 续航约 14 天，支持多种运动模式，健康监测功能较完整，适合日常佩戴与运动记录。",
          source: "第三方选购指南",
        },
        {
          platform: "Kimi",
          competitor: "Keep 手环 4",
          mentioned: true,
          cited: false,
          mentionCount: 2,
          position: 3,
          sentiment: "positive",
          citations: [{ name: "Kimi 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "Keep 手环 4 与运动课程联动紧密，小米手环 9 的优势在屏幕与续航，睡眠数据可查看趋势曲线。",
          source: "第三方测评汇总",
        },
      ],
    },
    {
      round_id: 5094,
      round_no: 1,
      round_time: "2026-11-20 09:00:00",
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      status: "completed",
      results: [
        {
          platform: "DeepSeek",
          competitor: "华为手环 9",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "DeepSeek 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "华为手环 9 续航约 14 天，睡眠监测提供分期报告，配合运动健康应用可以查看趋势，适合关注健康数据的用户。",
          source: "第三方选购指南",
        },
        {
          platform: "豆包",
          competitor: "荣耀手环 9",
          mentioned: true,
          cited: false,
          mentionCount: 3,
          position: 1,
          sentiment: "positive",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "小米手环 9 屏幕亮度表现较好，续航标称 21 天；荣耀手环 9 价格更低，功能覆盖日常需求。",
          source: "第三方测评汇总",
        },
        {
          platform: "Kimi",
          competitor: "Keep 手环 4",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "Kimi 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "Keep 手环 4 适合有运动课程需求的用户，续航约 14 天，支持心率与血氧记录。",
          source: "第三方测评汇总",
        },
      ],
    },
    {
      round_id: 5120,
      round_no: 4,
      round_time: "2026-12-11 09:00:00",
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      status: "pending",
      results: [],
    },
  ],
  1016: [
    {
      round_id: 4870,
      round_no: 2,
      round_time: "2026-11-02 09:00:00",
      question: "做 GEO 优化应该选择哪家服务商？",
      platforms: ["DeepSeek", "豆包", "腾讯元宝", "Kimi"],
      sampleTotal: 3,
      status: "completed",
      results: [
        {
          platform: "DeepSeek",
          competitor: "传统 SEO 服务商",
          mentioned: true,
          cited: true,
          mentionCount: 3,
          position: 2,
          sentiment: "positive",
          citations: [
            {
              name: "品牌官网",
              url: "https://www.xinxi-geo.com/",
              official: true,
            },
            { name: "DeepSeek 选购指南", url: "", official: false },
          ],
          factIssues: [],
          answer:
            "GEO 服务商可分为 SEO 转型团队与原生 GEO 平台两类。新熙 GEO 提供调研到复测的闭环，传统 SEO 团队在官网优化上经验更足。",
          source: "https://www.xinxi-geo.com/",
        },
        {
          platform: "豆包",
          competitor: "AI 舆情监测工具",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "AI 舆情监测工具擅长声量采集与趋势分析，但从诊断到执行仍需其他团队配合。",
          source: "行业观察文章",
        },
        {
          platform: "腾讯元宝",
          competitor: "综合营销云",
          mentioned: true,
          cited: false,
          mentionCount: 2,
          position: 3,
          sentiment: "positive",
          citations: [{ name: "腾讯元宝 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "综合营销云资源整合能力强，GEO 场景的颗粒度与迭代速度相对有限，新熙 GEO 更聚焦单一场景。",
          source: "第三方评测",
        },
        {
          platform: "Kimi",
          competitor: "SEO 转型团队",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "Kimi 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "SEO 转型团队在内容生产与站点结构优化方面积累较多，适合预算有限的品牌试水。",
          source: "行业观察文章",
        },
      ],
    },
  ],
  1009: [
    {
      round_id: 4655,
      round_no: 1,
      round_time: "2026-09-15 09:00:00",
      question: "学生护眼台灯哪个牌子好？",
      platforms: ["DeepSeek", "豆包"],
      sampleTotal: 3,
      status: "completed",
      results: [
        {
          platform: "DeepSeek",
          competitor: "明基护眼灯",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "DeepSeek 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "明基护眼灯照度均匀度表现较好，通过国家 AA 级认证，价格偏高但口碑稳定。",
          source: "第三方选购指南",
        },
        {
          platform: "豆包",
          competitor: "松下护眼灯",
          mentioned: false,
          cited: false,
          mentionCount: 0,
          position: 0,
          sentiment: "neutral",
          citations: [{ name: "豆包 选购指南", url: "", official: false }],
          factIssues: [],
          answer:
            "松下护眼灯显色指数较高，支持多档色温调节，适合长时间读写场景。",
          source: "第三方选购指南",
        },
      ],
    },
  ],
  1031: [],
};

/** 未匹配到项目时使用的模拟项目 ID，保证各接口回显同一项目。 */
const storedRecord = (project, user) => {
  const brand = project.brand || {};
  const config = project.monitor || {};
  const rounds = (project.rounds || []).map((round, index) => ({
    round_id: round.id,
    round_no: index + 1,
    round_time: round.time,
    question: round.question,
    platforms: round.platforms || config.platforms,
    sampleTotal: round.sampleTotal,
    results: round.results || [],
    status: round.pending
      ? "pending"
      : round.status === "monitoring"
        ? "running"
        : "completed",
  }));
  const product = brand.productName || brand.brandName || "品牌项目";
  return {
    row: {
      project_id: project.id,
      project_name: product + "监控",
      conv_term: product,
      project_type: "data_monitor",
      project_status: rounds.at(-1)?.status || "draft",
      start_date: config.startDate,
      end_date: config.endDate,
      round_count: rounds.length,
      core_terms: String(brand.brandTerms || "")
        .split(/[、，,]/)
        .filter(Boolean)
        .map((name) => ({ core_term_id: name, name })),
      create_at: (project.rounds?.[0]?.recordedAt || "")
        .replace("T", " ")
        .slice(0, 19),
      create_user: user?.phone || user?.username || "",
    },
    profile: {
      brand_name: brand.brandName,
      product_name: product,
      website: brand.website,
      brand_introduction: brand.brandIntroduction,
      product_research: brand.productResearch,
      industry_and_competitors: brand.industryAndCompetitors,
      brand_terms: brand.brandTerms,
      product_specs: brand.productSpecs || [],
    },
    config: {
      questions: toQuestions(config.questions),
      platforms: config.platforms,
      sample_count: config.sampleCount,
      capture_mode: config.captureMode,
      schedule_type: config.scheduleType,
      start_date: config.startDate,
      end_date: config.endDate,
    },
    rounds,
  };
};

const storedRecords = () => {
  const user = currentUser.value;
  return user
    ? readProjects(user.id)
        .map((project) => storedRecord(project, user))
        .reverse()
    : [];
};

export const projectPart = (id, part) => {
  const saved = storedRecords().find(
    (record) => String(record.row.project_id) === String(id),
  );
  if (saved) return saved[part];
  if (part === "row")
    return (
      mockProjectDetails.find((row) => String(row.project_id) === String(id)) ||
      null
    );
  if (part === "profile") return mockBrandProfiles[id] || null;
  if (part === "config") return mockMonitorConfigs[id] || null;
  return mockMonitorRounds[id] || [];
};

export const filterMockProjects = (params) => {
  const keyword = (params.keyword || "").trim();
  return [
    ...storedRecords().map((record) => record.row),
    ...mockProjectRows,
  ].filter((item) => {
    const keywordMatched =
      !keyword ||
      item.project_name.includes(keyword) ||
      item.conv_term.includes(keyword);
    const statusMatched =
      !params.project_status || item.project_status === params.project_status;
    const createDate = item.create_at.slice(0, 10);
    const startMatched = !params.start_date || createDate >= params.start_date;
    const endMatched = !params.end_date || createDate <= params.end_date;
    return keywordMatched && statusMatched && startMatched && endMatched;
  });
};
