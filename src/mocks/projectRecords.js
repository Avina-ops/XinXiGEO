import { currentUser } from "../stores/modules/account.js";
import { toQuestions } from "../utils/monitorConfig.js";
import { formatDate } from "../utils/dateFormat.js";
import {
  readProject,
  readProjects,
  removeStoredProject,
  startRound,
} from "./brandMonitor.js";
import { DEMO_BRANDS, toDemoResults } from "./demoBrands.js";
import { withRates } from "./resultRates.js";

/** 示例品牌的项目、资料与监测轮次配置。 */
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const scheduledDate = formatDate(tomorrow, "YYYY-MM-DD");

const demoSeedProjects = [
  {
    projectId: 1026,
    productName: "新熙科技",
    status: "pending",
    startDate: scheduledDate,
    endDate: scheduledDate,
    createAt: formatDate(new Date(), "YYYY-MM-DD") + " 00:00:00",
    createUser: "周颖",
    rounds: [
      {
        id: 5121,
        time: scheduledDate + " 00:00:00",
      },
    ],
  },
  {
    projectId: 1025,
    productName: "华为手环 10",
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
    project_name: seed.productName,
    conv_term: brand.brandName,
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
    sampleTotal: config.sample_count,
    status: seed.status,
    results:
      seed.status === "completed"
        ? toDemoResults(
            brand,
            brand.platforms,
            index === 0 ? "before" : "after",
            config.sample_count,
          )
        : [],
  }));
  return { row, profile, config, rounds };
};

const demoSeeds = demoSeedProjects.map(buildDemoSeed);

/** 项目列表模拟数据，字段与后端列表接口保持一致。 */
const mockProjectRows = [
  {
    project_id: 1024,
    project_name: "小米手环 9",
    conv_term: "小米",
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
        3,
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
      round_time: formatDate(new Date(), "YYYY-MM-DD HH:mm:ss"),
      question: "小米手环 9 的续航和睡眠监测表现怎么样？",
      platforms: ["DeepSeek", "豆包", "Kimi"],
      sampleTotal: 3,
      status: "running",
      results: [],
    },
  ],
  ...Object.fromEntries(
    demoSeeds.map((seed) => [seed.row.project_id, seed.rounds]),
  ),
};

/** 将用户保存的监测项目映射为报告接口字段。 */
const storedRecord = (project, user) => {
  const { brand, monitor: config } = project;
  const rounds = project.rounds.map((round, index) => ({
    round_id: round.id,
    round_no: index + 1,
    round_time: round.time,
    question: round.question,
    platforms: round.platforms,
    sampleTotal: round.sampleTotal,
    results: round.results,
    status: round.pending
      ? "pending"
      : round.status === "monitoring"
        ? "running"
        : "completed",
  }));
  return {
    row: {
      project_id: project.id,
      project_name: brand.productName,
      conv_term: brand.brandName,
      project_type: "data_monitor",
      project_status: rounds.at(-1)?.status || "draft",
      start_date: config.startDate,
      end_date: config.endDate,
      round_count: rounds.length,
      core_terms: String(brand.brandTerms || "")
        .split(/[、，,]/)
        .filter(Boolean)
        .map((name) => ({ core_term_id: name, name })),
      create_at: formatDate(
        new Date(project.rounds[0].recordedAt),
        "YYYY-MM-DD HH:mm:ss",
      ),
      create_user: user.username,
    },
    profile: {
      brand_name: brand.brandName,
      product_name: brand.productName,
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

// 内置示例按用户保存在当前页面内存中，刷新后恢复。
const demoSessions = new Map();

const demoRecords = () => {
  const userId = currentUser.value?.id;
  if (!demoSessions.has(userId)) {
    const records = mockProjectRows.map((row) => {
      const id = row.project_id;
      return structuredClone({
        row,
        profile: mockBrandProfiles[id],
        config: mockMonitorConfigs[id],
        rounds: mockMonitorRounds[id].map((round) => ({
          ...round,
          results: withRates(round.results, round.sampleTotal),
        })),
        readyAt: row.project_status === "running" ? Date.now() + 30000 : 0,
      });
    });
    demoSessions.set(userId, records);
  }
  const records = demoSessions.get(userId);
  for (const record of records) {
    if (!record.readyAt || record.readyAt > Date.now()) continue;
    const round = record.rounds.find((item) => item.status === "running");
    round.results = toDemoResults(
      demoBrandOf(record.profile.product_name),
      round.platforms,
      "after",
      round.sampleTotal,
    );
    round.status = "completed";
    record.row.project_status = "completed";
    record.readyAt = 0;
  }
  return records;
};

const findDemo = (id) =>
  demoRecords().find((record) => String(record.row.project_id) === String(id));

export const projectPart = (id, part) => {
  const demo = findDemo(id);
  if (demo) return structuredClone(demo[part]);
  const user = currentUser.value;
  const project = user && readProject(user.id, id);
  if (!project) return part === "rounds" ? [] : null;
  return storedRecord(project, user)[part];
};

export const readMonitorProject = ({ userId, projectId }) => {
  const demo = findDemo(projectId);
  if (!demo) {
    const project = readProject(userId, projectId);
    if (!project) throw new Error("未找到监测项目，请返回列表刷新。");
    return project;
  }
  return {
    id: demo.row.project_id,
    brand: demoBrandOf(demo.profile.product_name),
    monitor: {
      questions: demo.config.questions,
      platforms: demo.config.platforms,
      sampleCount: demo.config.sample_count,
    },
    events: [],
  };
};

export const startMonitorRound = (data) => {
  const demo = findDemo(data.projectId);
  if (!demo) return startRound(data.userId, data);
  if (demo.row.project_status !== "completed") {
    throw new Error("当前诊断尚未结束。");
  }
  demo.row.round_count++;
  demo.row.project_status = "running";
  demo.rounds.push({
    round_id: data.roundId,
    round_no: demo.row.round_count,
    round_time: formatDate(new Date(), "YYYY-MM-DD HH:mm:ss"),
    question: demo.config.questions[0].text,
    platforms: demo.config.platforms,
    sampleTotal: demo.config.sample_count,
    status: "running",
    results: [],
  });
  demo.readyAt = Date.now() + 6000;
  return readMonitorProject(data);
};

export const removeProjectRecord = (id) => {
  const demo = findDemo(id);
  if (!demo) return removeStoredProject(currentUser.value.id, id);
  const records = demoRecords();
  records.splice(records.indexOf(demo), 1);
};

export const filterMockProjects = (params) => {
  const keyword = (params.keyword || "").trim();
  const rows = [...storedRecords(), ...demoRecords()].map(({ row }) => row);
  return rows.filter((item) => {
    const keywordMatched = !keyword || item.project_name.includes(keyword);
    const statusMatched =
      !params.project_status || item.project_status === params.project_status;
    const createDate = item.create_at.slice(0, 10);
    const startMatched = !params.start_date || createDate >= params.start_date;
    const endMatched = !params.end_date || createDate <= params.end_date;
    return keywordMatched && statusMatched && startMatched && endMatched;
  });
};
