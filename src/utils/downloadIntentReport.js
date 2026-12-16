import reportCss from "../views/IntentReport/report.css?raw";
import questionsCss from "../views/IntentReport/questions.css?raw";
import printCss from "../views/IntentReport/export.css?raw";

// 转义HTML特殊字符
const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const questionRow = (row) => {
  const url = /^https?:\/\//i.test(row.sourceUrl)
    ? escapeHtml(row.sourceUrl)
    : "";
  const tags = row.attributes.map((item) => {
    const tone = item.startsWith("答案") ? " answer" : "";
    return `<span class="attribute${tone}">${escapeHtml(item)}</span>`;
  });
  return `<tr>
    <td>${escapeHtml(row.rank)}</td>
    <td>${escapeHtml(row.text)}
      ${url ? `<a class="source" href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>` : ""}
    </td>
    <td>${escapeHtml(row.heat)}</td>
    <td><div class="attributes">${tags.join("")}</div></td>
  </tr>`;
};

const questionTable = (rows, id = "hot") => `
  <div class="questions">
    <table>
      <thead>
        <tr>
          <th>序号</th>
          <th>用户Top${rows.length}问题</th>
          <th>热度</th>
          <th>提问词属性</th>
        </tr>
      </thead>
      <tbody>${rows.map(questionRow).join("")}</tbody>
    </table>
    ${
      rows.length > 10
        ? `<input class="toggle" type="checkbox" id="more-${id}">
      <label class="more" for="more-${id}">
        <span>查看更多（剩余 ${rows.length - 10} 条）</span>
        <span>收起</span>
      </label>`
        : ""
    }
  </div>`;

const groupTable = ({ groups, seed }, sectionIndex) => {
  const rows = groups.map((group, index) => {
    const id = `group-${sectionIndex}-${index}`;
    const width = (group.share / (groups[0].share || 1)) * 100;
    return `<tr class="group">
      <td>
        <input class="toggle" type="checkbox" id="${id}">
        <label for="${id}" aria-label="展开或收起问题"><span>›</span></label>
      </td>
      ${seed ? `<td>${index + 1}</td>` : ""}
      <td>${escapeHtml(group.name)}</td>
      <td>
        <div class="share">
          ${group.share.toFixed(1)}%
          <span><i style="width:${width}%"></i></span>
        </div>
      </td>
      ${seed ? `<td>${escapeHtml(group.intent)}</td>` : ""}
    </tr>
    <tr class="children">
      <td colspan="${seed ? 5 : 3}">
        <div class="detail">${questionTable(group.questions, id)}</div>
      </td>
    </tr>`;
  });
  return `<table class="groups">
    <thead>
      <tr>
        <th></th>
        ${seed ? "<th>排名</th>" : ""}
        <th>${seed ? "种子词" : "主题类型"}</th>
        <th>占比</th>
        ${seed ? "<th>核心意图归纳</th>" : ""}
      </tr>
    </thead>
    <tbody>${rows.join("")}</tbody>
  </table>`;
};

/** 复用当前报告的说明、标题与图标，按完整接口数据重建所有榜单。 */
const buildHtml = (page, report, sections) => {
  const title = escapeHtml(page.querySelector("h1").textContent);
  const headings = [...page.querySelectorAll(".section-heading h3")];
  const tables = [questionTable(report.hot), ...sections.map(groupTable)];
  const cards = headings.map(
    (heading, index) => `
    <section>
      <div class="section-heading">${heading.outerHTML}</div>
      ${tables[index]}
    </section>`,
  );
  const [intro, scope] = page.querySelectorAll(":scope > section");
  const analysis = page.querySelector(".module-title");
  const parts = [intro, scope, analysis].map((element, index) => {
    const copy = element.cloneNode(true);
    copy.id = "part-" + index;
    return copy.outerHTML;
  });
  const links = [...page.querySelectorAll("nav .nav-link")].map(
    (button, index) =>
      `<a href="#part-${index}">${escapeHtml(button.textContent.trim())}</a>`,
  );
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>${reportCss}\n${questionsCss}\n${printCss}</style>
</head>
<body>
  <article class="report">
    <header>
      <h1>${title}</h1>
      <button id="print" onclick="window.print()">打印 / 另存为 PDF</button>
    </header>
    <nav>
      ${page.querySelector(".nav-date").outerHTML}
      <b>报告导览</b>
      ${links.join("")}
    </nav>
    ${parts.join("")}
    ${cards.join("")}
    <footer>${escapeHtml(report.notice)}</footer>
  </article>
</body>
</html>`;
};

/** 在浏览器下载自包含的洞察报告，不包含登录信息和其他报告。 */
export const downloadIntentReport = (page, report, sections) => {
  const html = buildHtml(page, report, sections);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    `${report.brand}_用户意图洞察报告_${report.date}.html`.replace(
      /[\\/:*?"<>|]/g,
      "_",
    );
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
