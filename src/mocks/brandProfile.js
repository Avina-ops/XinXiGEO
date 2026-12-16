import { SCHEDULE_TYPE_OPTIONS } from "../utils/monitorConfig.js";
import { findDemoBrand, toDemoProfile } from "./demoBrands.js";
import { monitorOptions, monitorPlan } from "./brandMonitor.js";
import { formatDate } from "../utils/dateFormat.js";

const attributes =
  "中大型MPV，提供燃油、HEV混动、插电混动（PHEV）多种动力版本，官方指导价覆盖18.98万至40.99万元";
const series = "领秀系列、大师系列、宗师系列、向往M8四大产品线";
const rivals =
  "别克GL8、赛那、腾势D9 DM、格瑞维亚、岚图梦想家等主流高端MPV车型";
const features =
  "主打二排头等舱级乘坐舒适度、L2级高阶智能辅助驾驶、全场景安全防护，兼顾家庭多成员出行与高端商务接待需求";

const isM8 = (name) =>
  /^(广汽)?(传祺|向往)?m8/i.test(name.replace(/\s/g, "")) ||
  findDemoBrand(name)?.brandName === "广汽传祺";

export const basicInfo = (productName) => {
  if (!isM8(productName)) {
    const demo = findDemoBrand(productName);
    return {
      productName,
      introduction: `我们已将「${productName}」识别为本次 AI 用户意图洞察的分析对象，请核对以下基本信息。`,
      summary: demo
        ? [
            demo.brandIntroduction,
            demo.productResearch,
            demo.industryAndCompetitors,
          ].join("\n")
        : `产品或品牌名称：${productName}。请在下一步补充品牌描述、商品词和行业核心词。`,
    };
  }
  return {
    productName: "传祺M8",
    introduction:
      "我们已识别到你需要生成AI用户意图洞察报告的目标品牌为广汽传祺旗下的核心车型系列传祺M8，当前已掌握该车型的核心扩展信息。",
    summary: [
      `1. 基本属性：属于7座${attributes}。`,
      `2. 核心产品矩阵：旗下包含${series}，其中向往M8系列深度搭载华为乾崑智驾系统，主打高端智能体验。`,
      `3. 目标竞品：核心对标${rivals}。`,
      `4. 核心卖点：${features}。`,
    ].join("\n"),
  };
};

export const diagnosisInfo = (productName) => {
  if (!isM8(productName)) {
    const demo = findDemoBrand(productName);
    return {
      brandName: demo?.brandName || productName,
      brandDescription: demo?.brandIntroduction || "",
      brandKeywords: demo?.brandTerms.split("、").filter(Boolean) || [
        productName,
      ],
      productKeywords: [productName],
      industryKeywords: demo ? [demo.industry] : [],
      queryDate: formatDate(new Date(), "YYYY-MM-DD"),
    };
  }
  return {
    brandName: "传祺M8",
    brandDescription: `广汽传祺旗下${attributes}，包含${series}，${features}，核心对标${rivals}。`,
    brandKeywords: [
      "广汽传祺",
      "传祺M8",
      "传祺M8宗师",
      "传祺M8大师",
      "传祺M8领秀",
      "向往M8",
      "华为乾崑智驾版M8",
    ],
    productKeywords: [
      "传祺M8领秀系列",
      "传祺M8大师系列",
      "传祺M8宗师系列",
      "传祺M8 PHEV版",
      "传祺M8 HEV混动版",
    ],
    industryKeywords: [
      "中大型MPV",
      "家用MPV",
      "商务MPV",
      "7座MPV",
      "新能源MPV",
      "动力类型",
      "官方指导价",
      "车身尺寸",
      "座椅布局",
      "二排座椅配置",
      "智能驾驶等级",
      "安全配置",
      "油耗表现",
      "内饰材质",
      "储物空间",
      "乘坐舒适度高",
      "商务气场强",
      "智能驾驶便捷",
      "油耗经济性好",
      "家庭出行实用",
      "安全防护全面",
      "空间灵活度高",
      "行驶静谧性好",
      "配置性价比高",
      "多孩家庭用户",
      "企业商务人士",
      "高端接送需求用户",
      "MPV置换用户",
      "长途自驾爱好者",
      "全家长途自驾",
      "商务客户接待",
      "日常城市通勤",
      "企业集体出行",
      "婚庆用车",
      "多成员家庭出行",
      "高端MPV预算紧张",
      "七座车空间不足",
      "商务车油耗过高",
      "新能源车续航焦虑",
      "智能驾驶功能不全",
      "二排乘坐舒适度差",
      "停车便利性不足",
    ],
    queryDate: formatDate(new Date(), "YYYY-MM-DD"),
  };
};

/** 模拟后端报价，提交时根据实际问句数重新核算。 */
export const estimateReport = ({
  questionCount,
  platforms,
  sampleCount,
  scheduleType,
}) => {
  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    !platforms?.length
  ) {
    throw new Error("请选择诊断问句和平台");
  }
  if (!Number.isInteger(sampleCount) || sampleCount < 1) {
    throw new Error("采样轮次必须为正整数");
  }
  if (!SCHEDULE_TYPE_OPTIONS.some((item) => item.value === scheduleType)) {
    throw new Error("请选择任务周期");
  }
  const total = questionCount * platforms.length * sampleCount;
  const tier = Math.ceil(total / 200);
  return {
    total,
    range: `${(tier - 1) * 200 + 1}–${tier * 200}`,
    points: tier * 2,
  };
};

// 模拟服务端根据已确认的信息生成项目和本轮诊断问题。
export const prepareDiagnosis = ({
  productName,
  profile,
  questions,
  platforms,
  sampleCount,
  scheduleType,
  ...round
}) => {
  const automotive = isM8(productName);
  const demo = findDemoBrand(automotive ? "广汽传祺" : productName);
  const brand = {
    audience: "正在比较同类产品的用户",
    scenario: "首次选购和同类产品对比",
    demand: "适用范围、价格与售后保障",
    productResearch:
      profile.brandDescription || `${productName}的具体参数待核实。`,
    ...(demo && toDemoProfile(demo, productName)),
    ...profile,
    productName,
    brandIntroduction: profile.brandDescription,
    brandTerms: profile.brandKeywords.join("、"),
  };
  const defaults = monitorOptions(brand).defaults;
  const startDate = profile.queryDate || formatDate(new Date(), "YYYY-MM-DD");
  const quote = estimateReport({
    questionCount: questions.length,
    platforms,
    sampleCount,
    scheduleType,
  });
  const config = monitorPlan({
    ...defaults,
    platforms,
    questions,
    sampleCount,
    scheduleType,
    startDate,
    endDate: scheduleType === "once" ? startDate : "",
    dates: [startDate],
  });
  return {
    ...round,
    brand,
    config: {
      ...config,
      points: quote.points,
      captureLabel: "AI 平台",
    },
  };
};
