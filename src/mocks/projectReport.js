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
          platforms: new Set(),
          count: 0,
          rows: [],
        });
      }
      const source = sources.get(key);
      source.count++;
      source.platforms.add(row.platform);
      source.rows.push(row);
    }
  }
  return [...sources.values()]
    .map((source) => ({
      ...source,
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

const analyzeRound = (round, profile) => {
  const rows = round.results;
  const natural = rows.filter((row) => row.discovery);
  const stats = recommendation(rows, round.sampleTotal);
  const issues = rows.flatMap((row) =>
    row.factIssues.map((issue) => ({
      ...issue,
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
    ["自然提及率", stats.mention, "%", "自然提问中出现品牌"],
    ["主动推荐率", stats.recommend, "%", "明确推荐本品牌"],
    ["首位推荐率", stats.first, "%", "本品牌排在第一位"],
    ["平均推荐顺位", stats.rank, " 位", "仅计有排名的推荐"],
    ["官网引用率", stats.cite, "%", "仅计可追踪引用的回答"],
    [
      "正面评价率",
      rate(positive.length, opinions.length),
      "%",
      "提及品牌的代表性回答",
    ],
    [
      "产品信息准确率",
      rate(facts.length, facts.length + issues.length),
      "%",
      "已核验的代表回答参数",
    ],
  ].map(([label, value, unit, note]) => ({ label, value, unit, note }));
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
    priorities.push({
      priority: "P0",
      title: "纠正产品参数",
      text:
        issues[0].platform +
        " 的回答将" +
        issues[0].label +
        "写为“" +
        issues[0].actual +
        "”，确认值为“" +
        issues[0].expected +
        "”。",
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
        "“" +
        weakest.question +
        "”的主动推荐率为 " +
        weakest.recommend +
        "%。建议围绕这类需求补充选购依据。",
      rows: weakest.rows,
    });
  }
  const uncited = rows.filter((row) => row.officialCiteRate === 0);
  if (uncited.length) {
    priorities.push({
      priority: "P2",
      title: "补充官网依据",
      text:
        uncited.length +
        " 组问题与平台组合未引用官网，建议检查相关产品页和常见问题。",
      rows: uncited,
    });
  }
  const platforms = breakdown("platform");
  const best = platforms
    .filter((item) => item.total)
    .sort((a, b) => b.recommend - a.recommend)[0];
  return {
    metrics,
    total: rows.length * round.sampleTotal,
    natural: stats.total,
    representatives: natural.length,
    conclusion: best
      ? "自然提问中，" +
        best.key +
        " 的主动推荐率最高，达到 " +
        best.recommend +
        "%。本轮发现 " +
        issues.length +
        " 处产品参数偏差。"
      : "本轮缺少不点名的品类或场景问题，暂不能评估自然推荐表现。",
    priorities,
    platforms,
    questions,
    competitors: competition(natural, profile),
    sources: sourceBreakdown(rows),
    issues,
    checked: facts.length + issues.length,
  };
};

/** 仅比较相同问题、平台及每题采样次数的已完成轮次。 */
export const attachRoundReports = (rounds, profile) => {
  const history = new Map();
  for (const round of [...rounds].reverse()) {
    if (round.status !== "completed" || !round.results.length) continue;
    const key = JSON.stringify([
      round.sampleTotal,
      round.results
        .map((row) => [row.platform, row.question, row.intent])
        .sort(),
    ]);
    const report = analyzeRound(round, profile);
    const previous = history.get(key) || [];
    const baseline = previous.at(-1);
    if (baseline) {
      report.previous = baseline.round;
      report.metrics.forEach((item, index) => {
        const before = baseline.metrics[index].value;
        if (item.value === null || before === null) return;
        item.change = Number((item.value - before).toFixed(1));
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
