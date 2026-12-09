import request from "../utils/request.js";
import { articleList, readArticle, articleCitations, reviewContent, MEDIA_PLATFORMS, deliverContent } from "../mocks/content.js";

export const getArticleList = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks`, method: "get", params, opt });
  return Promise.resolve().then(() => ({ code: 200, data: articleList(params) }));
};

export const getArticleDetail = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}`, method: "get", params, opt });
  return Promise.resolve().then(() => ({ code: 200, data: readArticle(params) }));
};

export const getArticleCitationStats = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}/citations`, method: "get", params, opt });
  return Promise.resolve().then(() => ({ code: 200, data: articleCitations(params) }));
};

export const reviewArticle = (data = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}`, method: "put", data, opt });
  return Promise.resolve().then(() => ({ code: 200, data: reviewContent(data) }));
};

export const getDeliveryPlatforms = (params = {}, opt = {}) => {
  // return request({ url: `/media/platforms`, method: "get", params, opt });
  return Promise.resolve().then(() => ({ code: 200, data: { lists: [...MEDIA_PLATFORMS] } }));
};

export const publishArticle = (data = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}/deliveries`, method: "post", data, opt });
  return Promise.resolve().then(() => ({ code: 200, data: deliverContent(data) }));
};
