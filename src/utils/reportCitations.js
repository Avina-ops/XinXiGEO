/** 将综合引用与各平台引用源榜单分开。 */
export const groupReportCitations = (report) => {
  const details = [];
  let overview = null;
  for (const source of report?.sources ?? []) {
    const summary = {
      total: source.total,
      rows: source.sites.map((site) => [
        site.name,
        site.domain,
        site.count,
        site.share,
      ]),
    };
    if (source.platform === "全部平台") {
      overview = summary;
    } else {
      details.push({
        platform: source.platform,
        summary,
      });
    }
  }
  return {
    overview,
    details,
  };
};

/** 仅为有效的站点域名或 HTTP(S) 地址生成外链。 */
export const citationUrl = (value) => {
  const text = String(value ?? "").trim();
  if (!text || /[\s\\]/.test(text)) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    if (!url.hostname.includes(".") || url.username || url.password) return "";
    return url.href;
  } catch {
    return "";
  }
};

export const directCitationDefinition =
  "品牌直接引用指 AI 在描述品牌或产品时，在句内直接标注来源站点的情况。";

export const citationGapNote =
  "表中的“引用差值”即平台引用次数减去品牌引用次数，表示 AI 引用了该站点、但未用于描述本品牌的次数。缺口越大，越值得优先检查该站点是否需要补充品牌信息。";
