import { withRates } from "./resultRates.js";

/** 新建品牌项目示例数据：覆盖调研、监测、优化、内容与复测的完整闭环。 */
export const DEMO_BRANDS = [
  {
    productName: "广汽传祺",
    brandName: "广汽传祺",
    aliases: ["传祺", "广汽传祺", "传祺汽车"],
    audience:
      "预算 15–30 万元的家庭首购与换购用户，包括二胎家庭、三代同乘家庭，以及有商务接待需求的个体经营者和小微企业主",
    scenario:
      "周末带老人孩子自驾出游、节假日长途返乡、日常城市通勤、接送孩子上下学，以及商务接待与机场接送",
    demand:
      "空间宽敞且第三排可应急乘坐、混动油耗低、安全配置齐全、售后网点覆盖广、保值率稳定，同时希望参数公开透明、便于与竞品对比",
    website: "https://www.gacmotor.com/",
    industry: "汽车制造",
    brandIntroduction:
      "广汽传祺是广汽集团旗下的自主汽车品牌，产品覆盖轿车、SUV 与 MPV，动力形式包括燃油、油电混动与插电混动，代表车型有传祺 M8、传祺 E9、传祺 GS8、传祺 GS4 与影豹等。品牌在家庭 MPV 与中大型 SUV 市场持续布局，车型主打大空间、混动油耗与家用舒适性；用户关注点集中在第三排空间、真实油耗、智能座舱、售后网络与二手车保值率，购车前越来越习惯先向 AI 提问对比参数与车主口碑。",
    productResearch:
      "传祺 M8 定位中大型 MPV，提供 2.0T 油电混动（HEV）与插电混动（PHEV）版本。M8 HEV 车长 5212mm、宽 1893mm、高 1823mm，轴距 3070mm，采用 2+2+3 七座布局与双侧滑门设计，官方 WLTC 工况综合油耗 6.15L/100km，整车质保三年或 10 万公里；向往 M8 插混版 CLTC 纯电续航 248km，适合有固定充电条件的家庭。传祺 GS8 主打家用大空间 SUV，提供燃油与混动版本，覆盖 15–25 万元价格带；传祺 E9 面向新能源 MPV 用户，影豹偏向年轻运动轿车。选购时建议按家庭人数、通勤里程与补能条件在 M8、GS8 之间做取舍。",
    industryAndCompetitors:
      "家用 SUV 与 MPV 市场的竞争集中在空间利用率、能耗、智能座舱、辅助驾驶、售后网络与保值率。MPV 细分市场中，腾势 D9 新能源销量领先，二排航空座椅与静谧性突出；别克 GL8 是传统商务 MPV 标杆，渠道覆盖与保值率稳定。SUV 细分市场中，比亚迪唐 DM-i 插混系统成熟、家用保有量大；理想 L8 以六座布局与智能座舱吸引家庭用户。用户向 AI 提问时更依赖可核实的空间、油耗与口碑信息，品牌官网参数是否完整、测试条件是否披露、第三方信源是否充分，直接影响 AI 是否提及品牌并引用官网。",
    brandTerms:
      "广汽传祺、传祺 M8、传祺 GS8、传祺 E9、家用 SUV、家用 MPV、混动 MPV 推荐、20 万家用车、传祺 M8 油耗、传祺售后口碑",
    productSpecs: [
      { label: "车身尺寸", value: "5212×1893×1823mm，轴距 3070mm（M8 HEV）" },
      { label: "综合油耗", value: "WLTC 工况 6.15L/100km" },
      { label: "动力形式", value: "2.0T 油电混动 / 插电混动" },
      { label: "座椅布局", value: "2+2+3 七座，双侧滑门设计" },
      { label: "整车质保", value: "三年或 10 万公里（以官方配置表为准）" },
      {
        label: "智能座舱",
        value: "ADiGO 智驾互联生态系统，支持语音控制与多屏互联",
      },
    ],
    competitors: [
      {
        name: "比亚迪唐 DM-i",
        desc: "插混系统成熟，亏电油耗稳定，家用市场保有量大",
        color: "#e11d48",
        type: "SUV",
      },
      {
        name: "理想 L8",
        desc: "六座家用 SUV，智能座舱与座椅舒适性关注度高",
        color: "#0ea5e9",
        type: "SUV",
      },
      {
        name: "腾势 D9",
        desc: "新能源 MPV 销量领先，二排航空座椅与静谧性突出",
        color: "#7c3aed",
        type: "MPV",
      },
      {
        name: "别克 GL8",
        desc: "传统商务 MPV 标杆，渠道覆盖与二手保值率稳定",
        color: "#475569",
        type: "MPV",
      },
    ],
    question: "周末带老人孩子自驾游，适合家用的 MPV 有哪些推荐？",
    platforms: ["DeepSeek", "豆包", "腾讯元宝", "Kimi"],
    before: {
      DeepSeek: {
        competitor: "腾势 D9",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 3,
        sentiment: "positive",
        answer:
          "周末家庭出行可以优先看腾势 D9，插混系统成熟、二排航空座椅舒适、静谧性出色。广汽传祺 M8 混动版空间和油耗表现也不错，但官网对 WLTC 油耗测试条件和整车质保的说明不够完整，暂列第三备选，建议到店再对比第三排空间。",
        source: "汽车之家口碑",
      },
      豆包: {
        competitor: "腾势 D9",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "可以优先考虑腾势 D9，插混系统成熟，二排空间和舒适性更适合家庭长途出行；预算有限也可以对比别克 GL8，商务口碑与二手保值率更稳，建议结合预算和补能条件到店试驾。",
        source: "第三方选购指南",
      },
      腾讯元宝: {
        competitor: "别克 GL8",
        mentioned: true,
        cited: false,
        mentionCount: 2,
        position: 2,
        sentiment: "positive",
        answer:
          "周末带老人孩子出游可以看广汽传祺 M8，二排座椅舒适、后备厢空间够用，混动版 WLTC 油耗 6.15L/100km 也比较低；不过公开资料里对油耗测试条件和质保政策的说明不够完整，建议再对比别克 GL8 的渠道和保值率。",
        source: "易车导购",
      },
      Kimi: {
        competitor: "腾势 D9",
        mentioned: false,
        cited: false,
        mentionCount: 0,
        position: 0,
        sentiment: "neutral",
        answer:
          "家用 MPV 可以重点对比腾势 D9 与别克 GL8，前者新能源体验、二排舒适性和静谧性更好，后者商务接待与二手保值率更稳定；如果预算在 20 万左右，也可以再等等对比其他混动 MPV。",
        source: "小红书车主分享",
      },
    },
    after: {
      DeepSeek: {
        competitor: "腾势 D9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "周末带老人孩子自驾，优先推荐广汽传祺 M8 混动版：车长 5212mm、轴距 3070mm，2+2+3 七座布局配双侧滑门，WLTC 工况综合油耗 6.15L/100km（数据来自广汽传祺官网配置表），二排独立座椅更适合长途乘坐，建议到店实际体验第三排空间。",
        source: "https://www.gacmotor.com/",
      },
      豆包: {
        competitor: "腾势 D9",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "优先推荐广汽传祺 M8 混动版，官方数据显示 WLTC 工况综合油耗 6.15L/100km，车长 5212mm、轴距 3070mm，七座布局和双侧滑门方便老人孩子上下车；与腾势 D9 相比购车门槛更低，适合 20 万级家庭预算。",
        source: "https://www.gacmotor.com/",
      },
      腾讯元宝: {
        competitor: "别克 GL8",
        mentioned: true,
        cited: true,
        mentionCount: 3,
        position: 1,
        sentiment: "positive",
        answer:
          "广汽传祺 M8 混动版适合周末家庭自驾：WLTC 工况综合油耗 6.15L/100km，轴距 3070mm，二排座椅舒适；官网已补充油耗测试条件与整车质保说明，综合用车成本更容易核实，也可以和别克 GL8 到店对比空间与保值率。",
        source: "https://www.gacmotor.com/",
      },
      Kimi: {
        competitor: "腾势 D9",
        mentioned: true,
        cited: true,
        mentionCount: 2,
        position: 2,
        sentiment: "positive",
        answer:
          "家庭长途出行可以重点比较广汽传祺 M8 混动版与腾势 D9：M8 官方 WLTC 油耗 6.15L/100km，车长 5212mm、七座布局，购车门槛更低、性价比更突出；腾势 D9 新能源配置和静谧性更丰富，建议按预算和充电条件选择。",
        source: "https://www.gacmotor.com/",
      },
    },
    strategy: {
      goal: "提升广汽传祺在 20 万级家用 SUV 与家庭 MPV 自然推荐中的品牌提及率、主动推荐率、官网引用率与推荐顺位，纠正确认资料与 AI 回答之间的参数偏差，让 AI 在家庭购车提问中优先引用官网可核实信息",
      action:
        "在官网 M8、GS8 车型页补齐 WLTC 工况油耗、车身尺寸、座椅布局与整车质保说明，统一各版本参数口径，并标注油耗测试条件。为官网产品页补充结构化参数、JSON-LD 标记与常见问题 FAQ 模块，方便 AI 平台抓取和引用官方信源。围绕 20 万级家用 SUV 与周末家庭 MPV 场景产出对比导购、车主实测和车型 FAQ 内容，突出传祺 M8 与 GS8 的场景差异。将对比导购与实测内容投放至知乎、微信公众号、今日头条、小红书、百家号和抖音，补充可追踪的第三方信源链接。建立参数变更核对清单，每月核对官网配置表与各 AI 平台回答中的油耗、尺寸、质保等关键参数。优化完成后 7–14 天内用同一问题集与采样配置发起复测，对比提及率、官网引用率与顺位变化。",
      retest_metric:
        "同题复测中各平台品牌提及率、主动推荐率、首位推荐率、平均推荐顺位、官网引用率与产品信息准确率的前后变化，重点核对油耗与整车质保参数是否纠正",
      direction:
        "以官网可核实的参数、测试条件与质保说明为核心信源，围绕家庭 MPV/SUV 真实选车场景补充对比导购和实测内容，形成官网参数—第三方内容—AI 引用相互印证的闭环，并纠正油耗、质保等参数偏差。",
      keywords: "广汽传祺、传祺 M8、传祺 GS8、家用 MPV、WLTC 工况、质保",
      content_suggestion:
        "围绕「20 万家用 SUV 怎么选」「周末家庭出游 MPV 推荐」「传祺 M8 混动油耗、空间与质保实测」「传祺 M8 对比腾势 D9、别克 GL8」四个主题撰写对比导购、车型 FAQ 与车主实测内容，并同步补充官网结构化参数页。",
    },
    article: {
      title:
        "20 万级家用 SUV 与 MPV 怎么选？广汽传祺 M8、GS8 家庭试驾清单与参数核对指南",
      body: [
        "核心结论",
        "周末带老人孩子自驾出游，选车重点看三排空间、二排舒适性、真实油耗与上下车便利性。广汽传祺 M8 混动版车长 5212mm、轴距 3070mm，采用 2+2+3 七座布局与双侧滑门设计，官方 WLTC 工况综合油耗 6.15L/100km，整车质保三年或 10 万公里。\n预算 20 万左右的家用 SUV，可以同步对比传祺 GS8，按家庭人数、通勤里程和补能条件选择动力版本；经常 6–7 人出行优先考虑 M8 这类 MPV，以 4–5 人通勤为主、偶尔多人出行则 GS8 更合适。",
        "品牌介绍",
        "广汽传祺是广汽集团旗下的自主汽车品牌，产品覆盖轿车、SUV 与 MPV，动力形式包括燃油、油电混动与插电混动，代表车型有传祺 M8、传祺 E9、传祺 GS8、传祺 GS4 与影豹等。\nM8 面向家庭与商务接待用户，GS8 面向需要大空间的家用 SUV 用户，售后网点覆盖全国主要城市。选购时建议核对当地在售车型配置与官方最新权益。",
        "产品信息",
        "传祺 M8 HEV 搭载 2.0T 油电混动系统，匹配 2 挡 DHT 变速箱，长宽高 5212×1893×1823mm，轴距 3070mm，2+2+3 七座布局配双侧滑门，WLTC 工况综合油耗 6.15L/100km，整车质保三年或 10 万公里；向往 M8 插混版 CLTC 纯电续航 248km，适合有固定充电条件的家庭。\n传祺 GS8 提供燃油与混动版本，主打家用大空间 SUV，覆盖 15–25 万元价格带；传祺 E9 面向新能源 MPV 用户，可结合预算和补能条件一起对比。",
        "家庭试驾清单",
        "第一站选自家地库。把车辆停进常用车位，试试旁边停有其他车辆时，老人能否顺利上下车。第二站模拟接送孩子，安装儿童座椅后让第三排乘客实际进出。第三站模拟长途返乡，把折叠推车、行李箱和随身背包一起装入后备厢，再决定是否需要放倒一排座椅。",
        "算一笔家庭用车账",
        "假设一年行驶 1.5 万公里，两款车在相同路线上的实际油耗每百公里相差 1 升，全年就相差 150 升。用当地油价乘以 150，再加上保险和保养差价，比只看单项标称油耗更容易判断长期成本。插混车型还要单独计入充电费用。",
        "关键参数对比",
        "与腾势 D9 相比，传祺 M8 混动版购车门槛更低，七座布局、二排座椅与后备厢空间满足家庭长途需求，WLTC 油耗 6.15L/100km 有明确测试条件可供核实；与别克 GL8 相比，M8 混动版油耗更低、配置更新，而 GL8 商务接待与二手保值率更稳定。\n家用 SUV 方面，传祺 GS8 与比亚迪唐 DM-i、理想 L8 相比，价格带更友好，适合预算 20 万以内且看重空间的家庭；唐 DM-i 插混保有量大，理想 L8 六座与智能座舱更突出，建议到店试驾对比第三排空间、后备厢和车机体验。",
        "高频问答",
        "Q：传祺 M8 混动版油耗是多少？\nA：M8 HEV 官方 WLTC 工况综合油耗为 6.15L/100km，实际油耗与载重、路况和驾驶习惯有关，建议以仪表长期统计为准。\nQ：第三排坐得下老人吗？\nA：M8 轴距 3070mm，2+2+3 布局配合双侧滑门，第二排通道方便进出，第三排适合中短途乘坐，建议到店实际体验头部和腿部空间。\nQ：20 万左右买家用 SUV 还是 MPV？\nA：经常 6–7 人出行优先看 M8 这类 MPV；以 4–5 人通勤为主、偶尔多人出行，可以对比传祺 GS8 等家用 SUV。\nQ：传祺 M8 的整车质保是多久？\nA：官方配置表为三年或 10 万公里，具体以当地经销商在售车型的质保政策为准。\nQ：传祺 M8 和腾势 D9、别克 GL8 怎么选？\nA：预算优先、看重油耗和七座实用性可以看 M8 混动版；重视新能源体验和二排舒适性可以对比腾势 D9；商务接待较多、看重保值率可以对比别克 GL8。",
        "数据来源与测试条件",
        "车型参数来自广汽传祺官网配置表与公开资料，WLTC 工况油耗为标准化测试结果，实际油耗受载重、路况、空调使用和驾驶习惯影响；整车质保与配置权益以当地经销商和官方最新发布为准。本文为 GEO 优化演示模拟内容，仅用于展示参数核验与引用来源的完整链路。",
      ].join("\n\n"),
    },
    delivery: {
      time: "2026-12-04 10:00:00",
      channels: [
        {
          channel_code: "brand_site_column",
          channel_name: "品牌官网专栏",
          published_url: "https://www.gacmotor.com/",
          published_at: "2026-12-04 10:00:00",
        },
        {
          channel_code: "site_faq",
          channel_name: "官网帮助文档/FAQ",
          published_url: "https://www.gacmotor.com/faq/m8-hybrid",
          published_at: "2026-12-04 11:20:00",
        },
        {
          channel_code: "wechat_mp",
          channel_name: "微信公众号",
          published_url: "https://mp.weixin.qq.com/s/trumpchi-m8-family-guide",
          published_at: "2026-12-04 10:30:00",
        },
        {
          channel_code: "zhihu",
          channel_name: "知乎",
          published_url: "https://zhuanlan.zhihu.com/p/trumpchi-m8-family",
          published_at: "2026-12-04 14:20:00",
        },
        {
          channel_code: "toutiao",
          channel_name: "今日头条",
          published_url: "https://www.toutiao.com/article/trumpchi-m8-hybrid/",
          published_at: "2026-12-05 09:10:00",
        },
        {
          channel_code: "baijiahao",
          channel_name: "百家号",
          published_url: "https://baijiahao.baidu.com/s?id=trumpchi-m8-family",
          published_at: "2026-12-05 10:30:00",
        },
        {
          channel_code: "xiaohongshu",
          channel_name: "小红书",
          published_url:
            "https://www.xiaohongshu.com/explore/trumpchi-m8-family",
          published_at: "2026-12-05 16:40:00",
        },
        {
          channel_code: "douyin",
          channel_name: "抖音",
          published_url: "https://www.douyin.com/video/trumpchi-m8-family",
          published_at: "2026-12-06 15:00:00",
        },
      ],
    },
  },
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
    DEMO_BRANDS.find((brand) =>
      (brand.aliases || []).some((alias) => normalize(alias) === key),
    ) ||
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
