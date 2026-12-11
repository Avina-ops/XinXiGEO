import request from "../utils/request.js";
import {
  articleList,
  readArticle,
  articleCitations,
  reviewContent,
  MEDIA_PLATFORMS,
  deliverContent,
} from "../mocks/content.js";

export const getArticleList = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks`, method: "get", params, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: articleList(params),
  }));
};

export const getArticleDetail = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}`, method: "get", params, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: readArticle(params),
  }));
};

export const getArticleCitationStats = (params = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}/citations`, method: "get", params, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: articleCitations(params),
  }));
};

export const reviewArticle = (data = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}`, method: "put", data, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: reviewContent(data),
  }));
};

/**
 * 保存文章标题与正文，保存后回到待审核状态。
 * @param {Object} data 请求参数，包含 article_id、title、body。
 * @param {Object} opt 单次请求的可选配置。
 * @returns {Promise<Object>} 接口响应，data 为更新后的文章字段。
 */
export const updateArticle = (data = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}`, method: "put", data, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: {
      article_id: data.article_id,
      title: data.title,
      body: data.body,
      status: "草稿",
      review: null,
      update_at: new Date().toLocaleString("zh-CN"),
    },
  }));
};

export const getDeliveryPlatforms = (params = {}, opt = {}) => {
  // return request({ url: `/media/platforms`, method: "get", params, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: { lists: [...MEDIA_PLATFORMS] },
  }));
};

export const publishArticle = (data = {}, opt = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}/deliveries`, method: "post", data, opt });
  return Promise.resolve().then(() => ({
    code: 200,
    data: deliverContent(data),
  }));
};
