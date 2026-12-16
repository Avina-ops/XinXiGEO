import { recommendedQuestions } from "./brandMonitor.js";
import { findDemoBrand } from "./demoBrands.js";

const templates = [
  {
    intent: "product",
    label: "产品基础认知",
    questions: [
      "{}是什么车型",
      "{}的定位是什么",
      "{}有哪些版本配置",
      "{}的车身尺寸是多少",
      "{}的动力参数怎么样",
      "{}的官方指导价范围是多少",
      "{}的质保政策是什么",
      "{}的后备箱容积多大",
      "{}的座椅布局有几种",
      "{}的排放标准是什么",
    ],
  },
  {
    intent: "compare",
    label: "竞品对比选型",
    questions: [
      "{}和别克GL8哪个更值得买",
      "{}对比本田奥德赛怎么样",
      "{}和腾势D9哪个性价比高",
      "{}对比红旗HQ9有什么优缺点",
      "{}和荣威iMAX8怎么选",
      "{}对比丰田赛那哪个更适合家用",
      "{}和极氪009相比哪个更好",
      "{}对比起亚嘉华优势在哪",
      "{}和大通G10哪个更划算",
      "{}对比现代库斯途哪个更实用",
    ],
  },
  {
    intent: "price",
    label: "价格购买决策",
    questions: [
      "{}现在落地价大概多少",
      "{}有哪些优惠政策",
      "{}分期付款首付多少",
      "{}低配版值得买吗",
      "{}哪款配置性价比最高",
      "{}和同级别车比价格怎么样",
      "{}现在买有政府补贴吗",
      "{}二手车保值率怎么样",
      "{}不同配置的差价是多少",
      "买{}要注意哪些费用",
    ],
  },
  {
    intent: "scenario",
    label: "使用场景适配",
    questions: [
      "{}适合家庭日常使用吗",
      "{}跑商务接待合适吗",
      "{}七座满载动力够不够",
      "{}高速行驶舒适性怎么样",
      "{}空间够放婴儿车和行李吗",
      "{}长途自驾游体验如何",
      "{}市区代步油耗高吗",
      "{}第三排坐成年人挤不挤",
      "{}适合跑长途城际吗",
      "{}后备箱能装下全家露营装备吗",
    ],
  },
  {
    intent: "brand",
    label: "口碑评价反馈",
    questions: [
      "{}车主真实评价怎么样",
      "{}有哪些常见缺点",
      "{}开三年后质量可靠吗",
      "{}故障率高不高",
      "{}后期保养费用贵吗",
      "{}隔音效果好不好",
      "{}的座椅乘坐舒服吗",
      "{}有没有什么通病",
      "{}和GL8比哪个小毛病多",
      "开过{}的人怎么评价",
    ],
  },
];

export const generateQuestions = ({ productName, profile }) => {
  const { brandName, industryKeywords } = profile;
  const automotive = productName === "传祺M8";
  const suggestions = automotive
    ? []
    : recommendedQuestions({
        productName,
        brandName,
        industry: industryKeywords[0] || findDemoBrand(productName)?.industry,
      });
  const groups = templates.map(({ intent, label, questions }) => {
    let texts = questions.map(
      (text) => text.replace("{}", () => brandName) + "？",
    );
    if (!automotive) {
      texts =
        intent === "price"
          ? [`${brandName}的价格如何，购买前需要注意哪些费用？`]
          : suggestions
              .filter((item) => item.intent === intent)
              .map((item) => item.text);
    }
    return {
      id: intent,
      intent,
      label,
      questions: texts.map((text, index) => ({
        id: `${intent}_${index + 1}`,
        text,
        selected: true,
      })),
    };
  });
  return {
    groups,
    platforms: ["豆包", "DeepSeek", "腾讯元宝", "通义千问"],
  };
};
