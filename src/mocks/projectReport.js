const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
const rate = (hits, total) => (total ? Math.round((100 * hits) / total) : null);
const groupBy = (rows, field) => {
  const groups = new Map();
  for (const row of rows) {
    const key = row[field];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
};

const recommendation = (rows, samples) => {
  const natural = rows.filter((row) => row.discovery);
  const total = natural.length * samples;
  const recommended = sum(natural, "recommendCount");
  const first = sum(natural, "firstCount");
  const weighted = natural.reduce(
    (total, row) => total + row.position * row.recommendCount,
    0,
  );
  const tracked = rows.filter((row) => row.officialCiteRate !== null);
  return {
    total,
    mention: rate(sum(natural, "mentionCount"), total),
    recommend: rate(recommended, total),
    first: rate(first, total),
    rank: recommended ? (weighted / recommended).toFixed(1) : null,
    cite: rate(sum(tracked, "citeCount"), tracked.length * samples),
  };
};

const sourceBreakdown = (rows) => {
  const sources = new Map();
  for (const row of rows) {
    for (const item of row.citations) {
      const key = item.url || item.name;
      if (!sources.has(key)) {
        sources.set(key, {
          key,
          name: item.name,
          url: item.url,
          type: item.official ? "品牌官网" : "第三方内容",
          rivals: new Set(),
          platforms: new Set(),
          count: 0,
          rows: [],
        });
      }
      const source = sources.get(key);
      if (row.competitor) source.rivals.add(row.competitor);
      source.count++;
      source.platforms.add(row.platform);
      source.rows.push(row);
    }
  }
  return [...sources.values()]
    .map((source) => ({
      ...source,
      rivals: [...source.rivals].join("、"),
      platforms: [...source.platforms].join("、"),
    }))
    .sort((a, b) => b.count - a.count);
};

// 竞品只统计可逐条核对的代表性回答，避免用品牌的采样次数推算竞品数据。
const competition = (natural, profile) => {
  const rivals = groupBy(
    natural.filter((row) => row.competitor),
    "competitor",
  );
  const brands = [
    {
      name: profile.product_name,
      reason: profile.demand,
      own: true,
      rows: natural.filter((row) => row.mentioned),
    },
  ];
  for (const [name, rows] of rivals) {
    brands.push({
      name,
      reason: profile.competitors?.find((item) => item.name === name)?.desc,
      rows,
    });
  }
  return brands.map((brand) => {
    const positions = brand.rows
      .map((row) => {
        if (brand.own) return row.position;
        return row.position === 1 ? 0 : 1;
      })
      .filter(Boolean);
    return {
      ...brand,
      mention: rate(brand.rows.length, natural.length),
      recommend: rate(positions.length, natural.length),
      first: rate(
        positions.filter((rank) => rank === 1).length,
        natural.length,
      ),
      rank: positions.length
        ? (
            positions.reduce((total, rank) => total + rank, 0) /
            positions.length
          ).toFixed(1)
        : null,
    };
  });
};

const analyzeRound = (round, profile, questionCount) => {
  const rows = round.results;
  const natural = rows.filter((row) => row.discovery);
  const stats = recommendation(rows, round.sampleTotal);
  const issues = rows.flatMap((row) =>
    row.factIssues.map((issue) => ({
      ...issue,
      key: [row.questionId, row.platform, issue.label].join("-"),
      platform: row.platform,
      question: row.question,
      rows: [row],
    })),
  );
  const facts = rows
    .filter((row) => row.intent === "product")
    .flatMap((row) =>
      (profile.product_specs || []).filter(
        (spec) =>
          spec.value &&
          row.answer.includes(spec.label) &&
          row.answer.includes(spec.value) &&
          !row.factIssues.some((issue) => issue.label === spec.label),
      ),
    );
  const opinions = rows.filter((row) => row.mentioned);
  const positive = opinions.filter((row) => row.sentiment === "positive");
  const metrics = [
    ["mention", "自然提及率", stats.mention, "%", "自然提问中出现品牌"],
    ["recommend", "主动推荐率", stats.recommend, "%", "明确推荐本品牌"],
    ["first", "首位推荐率", stats.first, "%", "本品牌排在第一位"],
    ["rank", "平均推荐顺位", stats.rank, " 位", "仅计有排名的推荐"],
    ["cite", "官网引用率", stats.cite, "%", "仅计可追踪引用的回答"],
    [
      "positive",
      "正面评价率",
      rate(positive.length, opinions.length),
      "%",
      "提及品牌的代表性回答",
    ],
    [
      "accuracy",
      "产品信息准确率",
      rate(facts.length, facts.length + issues.length),
      "%",
      "已核验的代表回答参数",
    ],
  ].map(([key, label, value, unit, note]) => ({
    key,
    label,
    value,
    unit,
    note,
  }));
  const breakdown = (field) =>
    [...groupBy(rows, field)].map(([key, group]) => ({
      key,
      question: group[0].question,
      intent: group[0].intentLabel,
      ...recommendation(group, round.sampleTotal),
      samples: group.length * round.sampleTotal,
      rivals: [
        ...new Set(group.map((row) => row.competitor).filter(Boolean)),
      ].join("、"),
      issues: group.reduce((count, row) => count + row.factIssues.length, 0),
      rows: group,
    }));
  const questions = breakdown("questionId");
  const priorities = [];
  if (issues.length) {
    const firstIssue = issues[0];
    priorities.push({
      priority: "P0",
      title: "纠正产品参数",
      text:
        firstIssue.platform +
        " 在回答「" +
        firstIssue.question +
        "」时把「" +
        firstIssue.label +
        "」写为“" +
        firstIssue.actual +
        "”，确认值为“" +
        firstIssue.expected +
        "”。建议在官网配置表、车型页和第三方资料页统一口径，并补充测试条件说明。",
      rows: rows.filter((row) => row.factIssues.length),
    });
  }
  const weakest = questions
    .filter((item) => item.total)
    .sort((a, b) => a.recommend - b.recommend)[0];
  if (weakest && weakest.recommend < 100) {
    priorities.push({
      priority: weakest.recommend < 50 ? "P0" : "P1",
      title: "补强" + weakest.intent + "内容",
      text:
        "「" +
        weakest.question +
        "」的主动推荐率为 " +
        weakest.recommend +
        "%（" +
        weakest.samples +
        " 条样本）。建议围绕该" +
        weakest.intent +
        "问题补充官方参数依据、场景实测与横向对比内容，并同步到第三方信源。",
      rows: weakest.rows,
    });
  }
  const uncited = rows.filter((row) => row.officialCiteRate === 0);
  if (uncited.length) {
    const names = [...new Set(uncited.map((row) => row.platform))].join("、");
    priorities.push({
      priority: "P2",
      title: "补充官网依据",
      text:
        uncited.length +
        " 组问题与平台组合未引用官网，涉及 " +
        names +
        "。建议检查对应官网产品页与常见问题，补充可核实的参数、测试条件与结构化数据。",
      rows: uncited,
    });
  }
  const mentions = sum(natural, "mentionCount");
  const recommendations = sum(natural, "recommendCount");
  const first = sum(natural, "firstCount");
  const distribution = [
    { name: "首位推荐", count: first },
    { name: "其他顺位推荐", count: recommendations - first },
    { name: "仅提及", count: mentions - recommendations },
    { name: "未提及", count: stats.total - mentions },
  ];
  const platforms = breakdown("platform");
  const ranked = platforms
    .filter((item) => item.total)
    .sort((a, b) => b.recommend - a.recommend);
  const best = ranked[0];
  const worst = ranked.at(-1);
  const parts = [];
  if (stats.total) {
    parts.push(
      "自然提问样本中品牌提及率为 " +
        stats.mention +
        "%，主动推荐率为 " +
        stats.recommend +
        "%。",
    );
  } else {
    parts.push("本轮缺少不点名的品类或场景问题，暂不能评估自然推荐表现。");
  }
  if (best) {
    parts.push(
      "「" +
        best.key +
        "」主动推荐率最高（" +
        best.recommend +
        "%）" +
        (ranked.length > 1 && worst.recommend !== best.recommend
          ? "，「" + worst.key + "」最低（" + worst.recommend + "%）"
          : "") +
        "。",
    );
  }
  parts.push(
    "本轮共核验 " +
      (facts.length + issues.length) +
      " 项产品参数，发现 " +
      issues.length +
      " 处偏差" +
      (issues.length
        ? "，建议优先在官网配置表统一口径并补充测试条件说明。"
        : "，官方参数与代表性回答保持一致。"),
  );
  return {
    metrics,
    total: rows.length * round.sampleTotal,
    natural: stats.total,
    distribution,
    questionCount,
    failed:
      (round.platforms.length * questionCount - rows.length) *
      round.sampleTotal,
    representatives: natural.length,
    conclusion: parts.join(""),
    priorities,
    platforms,
    questions,
    competitors: natural.length ? competition(natural, profile) : [],
    sources: sourceBreakdown(rows),
    issues,
    checked: facts.length + issues.length,
  };
};

/** 仅比较相同问题、平台及每题采样次数的已完成轮次。 */
export const attachRoundReports = (rounds, profile, questionCount) => {
  const history = new Map();
  for (const round of [...rounds].reverse()) {
    if (round.status !== "completed" || !round.results.length) continue;
    const key = JSON.stringify([
      round.sampleTotal,
      round.results
        .map((row) => [row.platform, row.question, row.intent])
        .sort(),
    ]);
    const report = analyzeRound(round, profile, questionCount);
    const previous = history.get(key) || [];
    const baseline = previous.at(-1);
    if (baseline) {
      report.previous = baseline.round;
      report.metrics.forEach((item, index) => {
        const before = baseline.metrics[index].value;
        if (item.value === null || before === null) return;
        const delta = Number((item.value - before).toFixed(1));
        item.direction = Math.sign(item.key === "rank" ? -delta : delta);
        if (delta === 0) {
          item.change = "持平";
        } else if (item.key === "rank") {
          item.change =
            (delta < 0 ? "提升 " : "下降 ") + Math.abs(delta) + " 位";
        } else {
          item.change = (delta > 0 ? "+" : "") + delta + " 个百分点";
        }
      });
    }
    const trend = [
      ...previous,
      {
        round: round.round_no,
        metrics: report.metrics,
      },
    ];
    history.set(key, trend);
    round.report = {
      ...report,
      trend,
    };
  }
};
