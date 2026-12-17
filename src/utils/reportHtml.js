export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const rankCell = (rank) => {
  const value = escapeHtml(rank);
  return `<td class="rank-cell"><span class="report-rank" data-rank="${value}">${value}</span></td>`;
};

/** 下载独立 HTML 报告，清理临时链接并释放对象地址。 */
export const downloadReportHtml = (html, filename) => {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.replace(/[\\/:*?"<>|]/g, "_");
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};
