import { currentUser } from "../stores/modules/account.js";
import { toQuestions } from "../utils/monitorConfig.js";
import { readProjects } from "./brandMonitor.js";
import { DEMO_BRANDS, toDemoResults } from "./demoBrands.js";
import { withRates } from "./resultRates.js";

/** 示例品牌的项目、资料与监测轮次配置。 */
const demoSeedProjects = [
  {
    projectId: 1025,
    productName: "华为手环 10",
    projectName: "华为手环 10 健康监测项目",
    status: "completed",
    startDate: "2026-11-22",
    endDate: "2026-12-20",
    createAt: "2026-11-20 15:10:00",
    createUser: "李文博",
    rounds: [
      {
        id: 5010,
        time: "2026-11-22 09:00:00",
      },
      {
        id: 5016,
        time: "2026-12-06 09:00:00",
      },
    ],
  },
  {
    projectId: 1016,
    productName: "新熙科技",
    projectName: "新熙科技 GEO 可见度监测",
    status: "completed",
    startDate: "2026-10-08",
    endDate: "2026-11-08",
    createAt: "2026-10-06 09:12:00",
    createUser: "周颖",
    rounds: [
      {
        id: 4870,
        time: "2026-11-02 09:00:00",
      },
      {
        id: 4878,
        time: "2026-11-07 09:00:00",
      },
    ],
  },
];

const demoBrandOf = (productName) => {
  return DEMO_BRANDS.find((brand) => brand.productName === productName);
};

const buildDemoSeed = (seed) => {
  const brand = demoBrandOf(seed.productName);
  const coreTerms = brand.brandTerms.split("、").filter(Boolean).slice(0, 3);
  const row = {
    project_id: seed.projectId,
    project_name: seed.projectName,
    conv_term: brand.productName,
    project_type: "data_monitor",
    project_status: seed.status,
    start_date: seed.startDate,
    end_date: seed.endDate,
    round_count: seed.rounds.length,
    core_terms: coreTerms.map((name, index) => ({
      core_term_id: seed.projectId * 10 + index,
      name,
    })),
    create_at: seed.createAt,
    create_user: seed.createUser,
  };
  const profile = {
    brand_name: brand.brandName,
    product_name: brand.productName,
    website: brand.website,
    brand_introduction: brand.brandIntroduction,
    product_research: brand.productResearch,
    industry_and_competitors: brand.industryAndCompetitors,
    brand_terms: brand.brandTerms,
    product_specs: brand.productSpecs,
  };
  const config = {
    questions: [
      {
        id: "q_1",
        text: brand.question,
        intent: "recommend",
      },
    ],
    platforms: brand.platforms,
    sample_count: 3,
    capture_mode: "consumer_web",
    schedule_type: "weekly",
    start_date: seed.startDate,
    end_date: seed.endDate,
  };
  const rounds = seed.rounds.map((round, index) => ({
    round_id: round.id,
    round_no: index + 1,
    round_time: round.time,
    question: brand.question,
    platforms: brand.platforms,
    sampleTotal: 3,
    status: "completed",
    results: toDemoResults(
      brand,
      brand.platforms,
      index === 0 ? "before" : "after",
      2,
    ),
  }));
  return { row, profile, config, rounds };
};

const demoSeeds = demoSeedProjects.map(buildDemoSeed);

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
  ...demoSeeds.map((seed) => seed.row),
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
  ...demoSeeds.map((seed) => seed.row),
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
  ...Object.fromEntries(
    demoSeeds.map((seed) => [seed.row.project_id, seed.profile]),
  ),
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
  ...Object.fromEntries(
    demoSeeds.map((seed) => [seed.row.project_id, seed.config]),
  ),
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
      status: "completed",
      results: toDemoResults(
        demoBrandOf("小米手环 9"),
        ["DeepSeek", "豆包", "Kimi"],
        "after",
        2,
      ),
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
  ...Object.fromEntries(
    demoSeeds.map((seed) => [seed.row.project_id, seed.rounds]),
  ),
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
    results: withRates(round.results, round.sampleTotal || 1),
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
    const keywordMatched = !keyword || item.project_name.includes(keyword);
    const statusMatched =
      !params.project_status || item.project_status === params.project_status;
    const createDate = item.create_at.slice(0, 10);
    const startMatched = !params.start_date || createDate >= params.start_date;
    const endMatched = !params.end_date || createDate <= params.end_date;
    return keywordMatched && statusMatched && startMatched && endMatched;
  });
};
