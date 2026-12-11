import { currentUser } from "../stores/modules/account.js";

const archivePrefix = "xinxi-geo-articles-v1-";

const archiveKey = () => {
  if (!currentUser.value?.id) throw new Error("请先登录后查看文章。");
  return archivePrefix + currentUser.value.id;
};

export const readArchive = () => {
  const raw = localStorage.getItem(archiveKey());
  if (!raw) return [];
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows))
    throw new Error("文章记录无法读取，请检查浏览器存储。");
  return rows;
};

export const formatGeneratedArticle = (project, strategy, article) => {
  return {
    article_id: String(article.article_id),
    project_id: String(project.project_id),
    strategy_id: String(strategy.strategy_id),
    brand_name: project.conv_term,
    goal: strategy.goal,
    action: strategy.action,
    keywords: strategy.keywords,
    platform: strategy.platform,
    title: article.title,
    body: article.body,
    create_at: article.create_at,
    status: article.status || "草稿",
    delivery: article.delivery || null,
    round: project.round,
  };
};

export const storeGeneratedArticle = (row) => {
  const rows = readArchive();
  const index = rows.findIndex((item) => item.article_id === row.article_id);
  if (index < 0) rows.unshift(row);
  else rows[index] = row;
  localStorage.setItem(archiveKey(), JSON.stringify(rows));
};
