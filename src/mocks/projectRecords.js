import { currentUser } from "../stores/modules/account.js";
import { createResults, diagnosisSummary } from "./diagnosis.js";
import { formatDate } from "../utils/dateFormat.js";
import {
  monitorPlan,
  recommendedQuestions,
  readProject,
  readProjects,
  removeStoredProject,
  startRound,
} from "./brandMonitor.js";
import { DEMO_BRANDS } from "./demoBrands.js";

/** 示例品牌的项目、资料与监测轮次配置。 */
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const scheduledDate = formatDate(tomorrow, "YYYY-MM-DD");

const demoSeedProjects = [
  {
    projectId: 1027,
    productName: "广汽传祺",
    status: "completed",
    startDate: "2026-11-26",
    endDate: "2026-12-19",
    createAt: "2026-11-25 14:30:00",
    createUser: "陈晨",
    rounds: [
      { id: 5130, time: "2026-11-28 09:00:00" },
      { id: 5142, time: "2026-12-12 09:00:00" },
    ],
  },
  {
    projectId: 1024,
    productName: "小米手环 9",
    status: "running",
    startDate: "2026-11-20",
    endDate: "2026-12-20",
    createAt: "2026-11-18 10:24:00",
    createUser: "李文博",
    rounds: [
      { id: 5094, time: "2026-11-20 09:00:00" },
      { id: 5102, time: "2026-11-27 09:00:00" },
      { id: 5108, time: "2026-12-04 09:00:00" },
      { id: 5120, time: formatDate(new Date(), "YYYY-MM-DD HH:mm:ss") },
    ],
  },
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

const reportProfile = (brand) => ({
  brand_name: brand.brandName,
  product_name: brand.productName,
  website: brand.website,
  industry: brand.industry,
  audience: brand.audience,
  scenario: brand.scenario,
  demand: brand.demand,
  competitors: brand.competitors,
  brand_introduction: brand.brandIntroduction,
  product_research: brand.productResearch,
  industry_and_competitors: brand.industryAndCompetitors,
  brand_terms: brand.brandTerms,
  terms: [
    ...new Set(
      brand.brandTerms
        .split(/[、，,；;\n]/)
        .map((term) => term.trim())
        .filter(Boolean),
    ),
  ],
  product_specs: brand.productSpecs,
});

const reportConfig = (plan) => ({
  questions: plan.questions,
  platforms: plan.platforms,
  sample_count: plan.sampleCount,
  capture_mode: plan.captureMode,
  capture_label: plan.captureLabel,
  schedule_type: plan.scheduleType,
  schedule_label: plan.scheduleLabel,
  start_date: plan.startDate,
  end_date: plan.endDate,
});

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
  const plan = monitorPlan({
    questions: recommendedQuestions(brand),
    platforms: brand.platforms,
    sampleCount: 3,
    captureMode: "consumer_web",
    scheduleType: "weekly",
    startDate: seed.startDate,
    endDate: seed.endDate,
  });
  const rounds = seed.rounds.map((round, index) => {
    const status = index === seed.rounds.length - 1 ? seed.status : "completed";
    return {
      round_id: round.id,
      round_no: index + 1,
      round_time: round.time,
      question: plan.question,
      platforms: plan.platforms,
      sampleTotal: plan.sampleCount,
      status,
      results:
        status === "completed" ? createResults(plan, brand, index > 0) : [],
    };
  });
  return {
    row,
    profile: reportProfile(brand),
    config: reportConfig(plan),
    rounds,
  };
};

/** 将用户保存的监测项目映射为报告接口字段。 */
const storedRecord = (project, user) => {
  const { brand, monitor: config } = project;
  const profile = reportProfile(brand);
  const rounds = project.rounds.map((round, index) => ({
    round_id: round.id,
    round_no: index + 1,
    round_time: round.time,
    question: round.question,
    platforms: round.platforms,
    sampleTotal: round.sampleTotal,
    results: round.results,
    status: round.status,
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
      core_terms: profile.terms.map((name) => ({
        core_term_id: name,
        name,
      })),
      create_at: formatDate(
        new Date(project.rounds[0].recordedAt),
        "YYYY-MM-DD HH:mm:ss",
      ),
      create_user: user.username,
    },
    profile,
    config: reportConfig(config),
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
    const records = demoSeedProjects.map(buildDemoSeed);
    for (const record of records) {
      if (record.row.project_status === "running")
        record.readyAt = Date.now() + 30000;
    }
    demoSessions.set(userId, records);
  }
  const records = demoSessions.get(userId);
  for (const record of records) {
    if (!record.readyAt || record.readyAt > Date.now()) continue;
    const round = record.rounds.find((item) => item.status === "running");
    round.results = createResults(
      {
        questions: record.config.questions,
        platforms: round.platforms,
        sampleCount: round.sampleTotal,
        captureMode: record.config.capture_mode,
      },
      demoBrandOf(record.profile.product_name),
      true,
    );
    round.status = "completed";
    record.row.project_status = "completed";
    record.readyAt = 0;
  }
  return records;
};

const findDemo = (id) =>
  demoRecords().find((record) => String(record.row.project_id) === String(id));

/** 优先返回内置示例，否则映射用户保存的项目。 */
const projectRecord = (id) => {
  const demo = findDemo(id);
  if (demo) return demo;
  const user = currentUser.value;
  const project = user && readProject(user.id, id);
  return project ? storedRecord(project, user) : null;
};

export const projectPart = (id, part) => {
  const record = projectRecord(id);
  if (!record) return part === "rounds" ? [] : null;
  return structuredClone(record[part]);
};

/** 基于同一份项目快照返回轮次。 */
export const monitorRounds = (id) => {
  const record = projectRecord(id);
  if (!record) throw new Error("未找到诊断报告，请返回列表刷新。");
  const rounds = structuredClone(record.rounds);
  rounds.sort((a, b) => b.round_no - a.round_no);
  const latest = rounds[0];
  if (latest?.status === "completed" && latest.results?.length) {
    latest.productName = record.row.project_name;
    latest.summary = diagnosisSummary(
      {
        questions: [...new Set(latest.results.map((row) => row.questionId))],
        platforms: latest.platforms,
        sampleCount: latest.sampleTotal,
      },
      latest.results,
      latest.round_no > 1,
    );
  }
  return rounds;
};

const readMonitorProject = ({ userId, projectId }) => {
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
    question: demo.rounds.at(-1).question,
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

export const filterMockProjects = (params, includeSample = false) => {
  const keyword = (params.keyword || "").trim();
  const rows = [...storedRecords(), ...demoRecords()].map(({ row }) => row);
  if (includeSample) {
    rows.unshift({
      project_id: "visibility-m8-20261215",
      report_id: "m8",
      project_name: "传祺M8",
      sample: true,
      project_status: "completed",
      round_count: 1,
      start_date: "2026-12-15",
      end_date: "2026-12-15",
      create_at: "2026-12-15",
      create_user: "示例数据",
      core_terms: [
        {
          core_term_id: "m8",
          name: "传祺M8",
        },
      ],
    });
  }
  const reports = rows.map((item) => {
    if (!includeSample || item.project_status !== "completed") return item;
    return {
      ...item,
      report_id: item.report_id || item.project_id,
    };
  });
  return reports.filter((item) => {
    const keywordMatched = !keyword || item.project_name.includes(keyword);
    const statusMatched =
      !params.project_status || item.project_status === params.project_status;
    const createDate = item.create_at.slice(0, 10);
    const startMatched = !params.start_date || createDate >= params.start_date;
    const endMatched = !params.end_date || createDate <= params.end_date;
    return keywordMatched && statusMatched && startMatched && endMatched;
  });
};

export const projectPage = (params, includeSample = false) => {
  const rows = filterMockProjects(params, includeSample);
  const page = Number(params.page) || 1;
  const pageSize = Number(params.page_size) || 10;
  return {
    code: 200,
    data: {
      lists: rows.slice((page - 1) * pageSize, page * pageSize),
      page_info: {
        page,
        page_size: pageSize,
        total: rows.length,
      },
    },
  };
};
