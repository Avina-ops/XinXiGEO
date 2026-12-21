import scoreHeaderCss from "../views/VisibilityReport/scoreHeader.css?raw";
import { platformIcon } from "./platformTheme.js";
import tableCss from "../styles/reportTable.css?raw";
import { downloadReportHtml, escapeHtml, rankCell } from "./reportHtml.js";
import { citationUrl, groupReportCitations } from "./reportCitations.js";
import trendCss from "../views/VisibilityReport/trend.css?raw";
import reportCss from "../views/VisibilityReport/export.css?raw";
import {
  dimensionTheme,
  metricPercent,
  metricTone,
  metricValue,
  sentimentTones,
  shortfallOf,
  sortScoreBlocks,
} from "./visibilityScore.js";

// 排行榜表格：首列为排名，其余列由 labels 给出，target 行高亮
const rankTable = (labels, rows, target = "", headerTips = {}) => {
  const head = labels
    .map((label) => {
      const tip = headerTips[label]
        ? `<span class="table-head">${escapeHtml(label)}<span class="tip-icon" title="${escapeHtml(headerTips[label])}">?</span></span>`
        : escapeHtml(label);
      return `<th>${tip}</th>`;
    })
    .join("");
  const body = rows
    .map((row, index) => {
      const cells = row
        .map((cell, i) => {
          const href = labels[i] === "域名" && citationUrl(cell);
          if (href) {
            return `<td><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(cell)}</a></td>`;
          }
          const cls = i === 0 && cell === target ? ' class="target"' : "";
          return `<td${cls}>${escapeHtml(cell)}</td>`;
        })
        .join("");
      return `<tr>${rankCell(index + 1)}${cells}</tr>`;
    })
    .join("");
  return `<table class="report-table">
    <thead><tr><th class='rank-cell'>排名</th>${head}</tr></thead>
    <tbody>${body}</tbody>
  </table>`;
};

// 评分卡：综合分 + 各维度分数与规则（曝光 → 情感 → 质量）
const scoresBlock = (report, blocks) => {
  const cards = sortScoreBlocks(blocks)
    .map((block) => {
      const theme = dimensionTheme[block.key] || dimensionTheme.exposure;
      const metrics = block.labels
        .map((label, i) => {
          const tone = metricTone(block.key);
          const width = metricPercent(block.metrics[i]);
          return `<div class="dim-metric">
            <div class="dim-metric__row"><span>${escapeHtml(label)} <em>${escapeHtml(block.rules[i] ?? "")}</em></span><b style="color:${tone}">${escapeHtml(block.metrics[i])}</b></div>
            <div class="dim-metric__bar"><span style="width:${width}%;background:${tone}"></span></div>
          </div>`;
        })
        .join("");
      const shortfall = theme.shortfall
        ? `<div class="dimension-card__shortfall">${escapeHtml(shortfallOf(block))}</div>`
        : "";
      return `<div class="dimension-card">
        <div class="score-head">
          <span class="score-title">${escapeHtml(block.scoreLabel)}</span>
          <div class="dimension-card__score" style="color:${theme.score}">${escapeHtml(block.score)} <small>/ 100</small></div>
        </div>
        ${metrics}
        ${shortfall}
      </div>`;
    })
    .join("");
  return `<div class="scores">
    <div class="total">
      <div class="score-head"><span class="score-title">综合总分</span><strong>${escapeHtml(report.score)} <small>/ 100</small></strong></div>
      <span>本次采样 ${escapeHtml(report.responseCount)} / ${escapeHtml(report.expectedCount)}</span>
    </div>
    ${cards}
  </div>`;
};

// 导出时内嵌本地平台图标，离线打开仍可查看。
const createPlatformRenderer = async (names) => {
  const icons = new Map();
  const urls = [...new Set(names.map(platformIcon).filter(Boolean))];
  await Promise.all(
    urls.map(async (url) => {
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        const bytes = new Uint8Array(await response.arrayBuffer());
        icons.set(url, btoa(String.fromCharCode(...bytes)));
      } catch {
        // 图标不可用时保留平台文字。
      }
    }),
  );
  return (name, showName = true) => {
    const data = icons.get(platformIcon(name));
    const label = escapeHtml(name);
    if (!data) return label;
    return `<span class="ai-platform" title="${label}"><img src="data:image/png;base64,${data}" alt="${showName ? "" : label}">${showName ? label : ""}</span>`;
  };
};

// 内容质量 / 品牌曝光分析 / 品牌情感分析
const blockSection = (block, brand, chart, renderPlatform) => {
  const metrics = block.labels
    .map((label, i) => {
      const raw = parseFloat(block.metrics[i]);
      const percentage = Number.isFinite(raw)
        ? Math.min(100, Math.max(0, raw))
        : 0;
      if (block.key === "sentiment") {
        const tone = sentimentTones[i] ?? metricTone(block.key);
        return `<div class="sentiment-card">
          <div class="score-head"><span class="score-title">${escapeHtml(label)}</span> <small>${escapeHtml(block.rules[i] ?? "")}</small>
          <div class="sentiment-card__value" style="color:${tone}"><b>${escapeHtml(metricValue(block.metrics[i]))}</b> <span>%</span></div>
          </div>
          <span class="sentiment-card__bar"><i style="width:${percentage}%;background:${tone}"></i></span>
        </div>`;
      }
      if (block.key === "exposure") {
        return `<div class="exposure-metric">
          <div class="score-head"><span class="score-title">${escapeHtml(label)}</span> <small>${escapeHtml(block.rules[i])}</small>
          <div class="exposure-metric__value"><b>${Number.isFinite(raw) ? raw : 0}</b> <span>%</span></div>
          </div>
          <span class="rank-bar"><i style="width:${percentage}%"></i></span>
        </div>`;
      }
      return `<div>
        <div class="score-head"><span class="score-title">${escapeHtml(label)}</span> <small>${escapeHtml(block.rules[i])}</small> <b>${escapeHtml(block.metrics[i])}${block.key === "quality" ? " / 100" : ""}</b></div>
        <span class="rank-bar"><i style="width:${percentage}%"></i></span>
      </div>`;
    })
    .join("");
  const titleScore =
    block.key === "sentiment"
      ? `<span class="section-score">${escapeHtml(block.scoreLabel)} <b>${escapeHtml(block.score)}</b><small>/ 100</small></span>`
      : "";
  const scoreCard =
    block.key === "sentiment"
      ? ""
      : `<div>
        <div class="score-head"><span class="score-title">${escapeHtml(block.scoreLabel)}</span> <b>${escapeHtml(block.score)} / 100</b></div>
      </div>`;
  const metricsClass =
    block.key === "sentiment" ? "metrics sentiment-metrics" : "metrics";
  const rank = block.ranks.length
    ? `<h3>${block.key === "exposure" ? "品牌曝光分榜单" : "品牌情感对比"}</h3>
         ${rankTable(block.rankLabels, block.ranks, brand)}`
    : "";
  const lows = block.lows
    .map(
      (item) => `<div>
        <span class="question-line question-line--head">
          ${renderPlatform(item.platform)}
        </span>
        <span class="question-line question-line--body">
          <span class="question-index">Q${String(item.num).padStart(3, "0")}</span>
          <span class="question">${escapeHtml(item.text)}</span>
          <b>${escapeHtml(item.points)} 分</b>
        </span>
      </div>`,
    )
    .join("");
  return `<section>
    <h2>${escapeHtml(block.name)}${titleScore}</h2>
    <div class="${metricsClass}">
      ${scoreCard}
      ${metrics}
    </div>
    ${rank}
    ${chart ?? ""}
    <h3>${escapeHtml(block.heading)}</h3>
    <div class="low-list" data-dimension="${escapeHtml(block.key)}">${lows}</div>
    ${
      block.advice?.trim()
        ? `<p class="advice"><b>行动建议　</b>${escapeHtml(block.advice)}</p>`
        : ""
    }
  </section>`;
};

const sourceTable = (summary) => {
  if (!summary) return "";
  return `<p>引用源 Top${summary.rows.length} · 总引用 ${escapeHtml(summary.total.toLocaleString("zh-CN"))} 次</p>
    ${rankTable(["引用站点", "域名", "次数", "占比"], summary.rows)}`;
};

const directTable = (item, brand, renderPlatform, headerTips) => {
  return `<div class="direct-row">
      <h3 class="direct-platform">${renderPlatform(item.platform)}</h3>
      <div class="direct-stats">
        <div class="direct-stat">
          <span>可识别回复</span>
          <b>${escapeHtml(item.available)} <small>条</small></b>
        </div>
        <div class="direct-stat">
          <span>提及${escapeHtml(brand)}</span>
          <b>${escapeHtml(item.mentions)} <small>条</small></b>
        </div>
        <div class="direct-stat">
          <span>含直接引用回答</span>
          <b>${escapeHtml(item.answers)} <small>条</small></b>
        </div>
        <div class="direct-stat direct-stat--accent">
          <span>直接引用</span>
          <b>${escapeHtml(item.total)} <small>次</small></b>
        </div>
      </div>
    </div>
    ${rankTable(
      ["站点", "域名", "平台引用", "品牌引用", "引用差值"],
      item.rows,
      "",
      headerTips,
    )}`;
};

// 引用源分析：导出所有平台，不受页面当前选中项影响。
const citationSection = (report, renderPlatform) => {
  const { overview, details } = groupReportCitations(report);
  const platforms = details
    .map(
      ({ platform, summary }) => `<h4>${renderPlatform(platform)}</h4>
        ${sourceTable(summary)}`,
    )
    .join("");
  return `<section>
    <h2>引用源分析</h2>
    <h3>综合引用</h3>
    ${sourceTable(overview) || "<p>暂无综合引用数据</p>"}
    <h3>各平台明细</h3>
    ${platforms || "<p>暂无平台明细</p>"}
  </section>`;
};

/** 按报告数据重建自包含的静态 HTML。 */
const buildHtml = (report, root, renderPlatform, directTips) => {
  const charts = new Map(
    [...root.querySelectorAll(".score-trend")].map((chart) => [
      chart.dataset.chart,
      chart.outerHTML,
    ]),
  );
  const title = `AI 可见性诊断报告——${report.brand}`;
  // 收集所有模块，统一生成导航锚点，避免手工维护编号
  const parts = [];
  const addPart = (label, html) => {
    const id = `part-${parts.length}`;
    parts.push({
      label,
      id,
      html: html.replace("<section", `<section id="${id}"`),
    });
  };
  const addPartWithLead = (label, leadingHtml, html) => {
    const id = `part-${parts.length}`;
    parts.push({
      label,
      id,
      html: `${leadingHtml}${html.replace("<section", `<section id="${id}"`)}`,
    });
  };

  addPartWithLead(
    "整体表现总览",
    `<div id="part-${parts.length}" class="scope">
      <span class="scope__label"><span class="scope__info">i</span>研究范围</span>
      <span class="scope__platforms">${report.platforms.map((name) => renderPlatform(name)).join("")}</span>
      <span>${report.questionCount} 条提问词</span>
      <span>每题每平台采样 ${report.sampleCount} 轮</span>
      <span class="scope__replies">查看 ${report.responseCount} 条回复 →</span>
    </div>`,
    `<section>
      <h2>整体表现总览</h2>
      <h3>评分构成与驱动指标</h3>
      ${scoresBlock(report, report.dimensions)}
      ${charts.get("overview") ?? ""}
    </section>`,
  );
  report.blocks.forEach((block) => {
    addPart(
      block.name,
      blockSection(block, report.brand, charts.get(block.key), renderPlatform),
    );
  });
  addPart("引用源分析", citationSection(report, renderPlatform));
  const directTables = (report.direct ?? [])
    .map((item) =>
      directTable(item, report.brand, renderPlatform, directTips.headers),
    )
    .join("");
  addPart(
    "直接引用分析",
    `<section>
      <h2>直接引用分析</h2>
      <details>
        <summary>什么是品牌直接引用？</summary>
        <p>${escapeHtml(directTips.definition)}</p>
      </details>
      ${directTables || "<p>暂无直接引用数据</p>"}
    </section>`,
  );
  addPart(
    "商品卡分析",
    `<section>
      <h2>商品卡分析</h2>
      ${report.cardStatus ? `<b>${escapeHtml(report.cardStatus)}</b>` : ""}
      ${report.cardNote ? `<p>${escapeHtml(report.cardNote)}</p>` : ""}
    </section>`,
  );

  const links = parts
    .map((part) => `<a href="#${part.id}">${escapeHtml(part.label)}</a>`)
    .join("");
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>${reportCss}
${trendCss}
${tableCss}
${scoreHeaderCss}</style>
</head>
<body>
  <article class="report">
    <header>
      <h1>${escapeHtml(title)}</h1>
    </header>
    <nav>
      <div class="date-row">
        <span class="nav-date">
          <span class="nav-date__label">报告日期</span>
          <strong class="nav-date__value">${escapeHtml(report.date)}</strong>
        </span>
      </div>
      <b>报告导览</b>
      ${links}
    </nav>
    ${parts.map((part) => part.html).join("")}
  </article>
</body>
</html>`;
};

// HTML 与 PDF 导出共用同一份自包含 HTML，保证两种格式内容一致。
const buildReportHtml = async (report, root, directTips) => {
  const renderPlatform = await createPlatformRenderer([
    ...report.platforms,
    ...(report.direct ?? []).map((item) => item.platform),
  ]);
  return buildHtml(report, root, renderPlatform, directTips);
};

const reportFileName = (report, extension) =>
  `${report.brand}_AI可见性诊断报告_${report.date}.${extension}`.replace(
    /[\\/:*?"<>|]/g,
    "_",
  );

/** 在浏览器下载自包含的可见性诊断报告。 */
export const downloadVisibilityReport = async (report, root, directTips) => {
  const html = await buildReportHtml(report, root, directTips);
  downloadReportHtml(html, reportFileName(report, "html"));
};

// PDF 分页时保持完整的元素：图表、卡片、表格行、标题及其后内容。
const PDF_BLOCK_SELECTOR = [
  "header",
  "nav",
  ".scope",
  "section > h2",
  "section > h3",
  "section > h4",
  ".score-trend",
  ".scores > div",
  ".metrics > div",
  ".low-list > div",
  ".direct-row",
  "details",
  ".advice",
  "p",
  "table thead",
  "table tbody tr",
].join(", ");

// 收集不允许跨页拆分的区块，坐标统一换算为画布像素。
const collectPdfBlocks = (frameDocument, cssToCanvas) => {
  const scrollY = frameDocument.defaultView?.scrollY ?? 0;
  const blocks = [];
  const addBlock = (element, bottomElement = element) => {
    const top = element.getBoundingClientRect().top + scrollY;
    const bottom = bottomElement.getBoundingClientRect().bottom + scrollY;
    if (bottom <= top) return;
    blocks.push({ top: top * cssToCanvas, bottom: bottom * cssToCanvas });
  };
  frameDocument
    .querySelectorAll(PDF_BLOCK_SELECTOR)
    .forEach((element) => addBlock(element));
  // 标题与紧随的第一块内容保持同页，避免标题落在页尾形成孤行。
  frameDocument
    .querySelectorAll("section > h2, section > h3, section > h4")
    .forEach((heading) => {
      const next = heading.nextElementSibling;
      if (!next || /^H[1-6]$/.test(next.tagName)) return;
      const followElement =
        next.children.length &&
        next.matches(".low-list, .scores, .metrics, table")
          ? next.firstElementChild
          : next;
      const headingTop = heading.getBoundingClientRect().top + scrollY;
      const followBottom =
        followElement.getBoundingClientRect().bottom + scrollY;
      blocks.push({
        top: headingTop * cssToCanvas,
        bottom: followBottom * cssToCanvas,
      });
    });
  return blocks.sort((a, b) => a.top - b.top);
};

// 按内容边界切分页面，整块内容不会被拦腰截断。
const collectPdfSlices = (canvas, blocks, pagePixels) => {
  const slices = [];
  let start = 0;
  while (start < canvas.height) {
    const idealEnd = Math.min(start + pagePixels, canvas.height);
    let end = idealEnd;
    const splitBlock = blocks.find(
      (block) =>
        block.bottom - block.top <= pagePixels * 0.92 &&
        block.top >= start &&
        block.top < end &&
        block.bottom > end,
    );
    if (splitBlock && splitBlock.top - start >= pagePixels * 0.25) {
      end = splitBlock.top;
    }
    if (end <= start) end = idealEnd;
    slices.push({ start: Math.round(start), end: Math.round(end) });
    start = end;
  }
  return slices;
};

// 在离屏 iframe 中渲染自包含报告，再按内容边界切分成多页 PDF。
const renderReportPdf = async (html) => {
  const layoutWidth = 794;
  const layoutHeight = 1123;
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${layoutWidth}px;height:${layoutHeight}px;border:0;overflow:hidden;`;
  document.body.appendChild(frame);
  try {
    await new Promise((resolve, reject) => {
      frame.addEventListener("load", resolve, { once: true });
      frame.addEventListener(
        "error",
        () => reject(new Error("报告预览加载失败。")),
        { once: true },
      );
      frame.srcdoc = html;
    });
    const frameDocument = frame.contentDocument;
    if (!frameDocument) throw new Error("无法读取报告内容。");
    const hideStyle = frameDocument.createElement("style");
    hideStyle.textContent = `
      nav > a, nav > b { display: none !important; }
      body { background: #fff !important; }
      section { box-shadow: none !important; }
    `;
    frameDocument.head.appendChild(hideStyle);
    frameDocument.querySelectorAll("details").forEach((element) => {
      element.setAttribute("open", "");
    });

    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    const canvas = await html2canvas(frameDocument.body, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      windowWidth: layoutWidth,
      scrollX: 0,
      scrollY: 0,
    });
    const cssToCanvas = canvas.width / layoutWidth;
    const blocks = collectPdfBlocks(frameDocument, cssToCanvas);

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    // 续页顶部留出装订空间，避免内容贴着纸张边缘。
    const topMarginMm = 10;
    const contentHeightMm = pageHeight - topMarginMm;
    const pagePixels = contentHeightMm * (canvas.width / pageWidth);
    const slices = collectPdfSlices(canvas, blocks, pagePixels);
    slices.forEach(({ start, end }, index) => {
      if (index > 0) pdf.addPage();
      const sliceHeight = Math.min(
        Math.max(1, end - start),
        canvas.height - start,
      );
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;
      const context = pageCanvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      context.drawImage(
        canvas,
        0,
        start,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight,
      );
      const imageHeight = Math.min(
        (sliceHeight * pageWidth) / canvas.width,
        contentHeightMm,
      );
      pdf.addImage(
        pageCanvas.toDataURL("image/jpeg", 0.95),
        "JPEG",
        0,
        index === 0 ? 0 : topMarginMm,
        pageWidth,
        imageHeight,
      );
    });
    return pdf;
  } finally {
    frame.remove();
  }
};

/** 直接生成并下载 PDF 格式的可见性诊断报告。 */
export const downloadVisibilityReportPdf = async (report, root, directTips) => {
  const html = await buildReportHtml(report, root, directTips);
  const pdf = await renderReportPdf(html);
  pdf.save(reportFileName(report, "pdf"));
};
