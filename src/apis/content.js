import request from "../utils/request.js";
import {
  articleDetail,
  articleList,
  articleCitations,
  reviewContent,
  updateContent,
  CHANNEL_GROUPS,
  deliverContent,
  saveDeliveryUrl,
} from "../mocks/content.js";

export const getArticleList = (params = {}) => {
  // return request({ url: `/article-tasks`, method: "get", params });
  return Promise.resolve().then(() => ({
    code: 200,
    data: articleList(params),
  }));
};

/**
 * 获取文章详情。
 * @param {Object} params 查询参数，包含 article_id。
 * @returns {Promise<Object>} 接口响应，data 为带渠道与投放阶段的文章。
 */
export const getArticleDetail = (params = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}`, method: "get", params });
  return Promise.resolve().then(() => ({
    code: 200,
    data: articleDetail(params),
  }));
};

export const getArticleCitationStats = (params = {}) => {
  // return request({ url: `/article-tasks/${params.article_id}/citations`, method: "get", params });
  return Promise.resolve().then(() => ({
    code: 200,
    data: articleCitations(params),
  }));
};

export const reviewArticle = (data = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}`, method: "put", data });
  return Promise.resolve().then(() => ({
    code: 200,
    data: reviewContent(data),
  }));
};

/**
 * 保存文章标题与正文，保存后回到待审核状态。
 * @param {Object} data 请求参数，包含 article_id、title、body。
 * @returns {Promise<Object>} 接口响应，data 为更新后的文章字段。
 */
export const updateArticle = (data = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}`, method: "put", data });
  return Promise.resolve().then(() => ({
    code: 200,
    data: updateContent(data),
  }));
};

/**
 * 获取可选投放渠道，按自有阵地、内容社区、资讯分发、短视频分组。
 * @param {Object} params 查询参数。
 * @returns {Promise<Object>} 接口响应，data.groups 为渠道分组列表。
 */
export const getDeliveryChannels = (params = {}) => {
  // return request({ url: `/media/channels`, method: "get", params });
  return Promise.resolve().then(() => ({
    code: 200,
    data: { groups: CHANNEL_GROUPS },
  }));
};

/**
 * 创建投放记录，为每个选中渠道生成一条待回填链接的记录。
 * @param {Object} data 请求参数，包含 article_id 与 channels（每项为 { channel_code } 的数组）。
 * @returns {Promise<Object>} 接口响应，data 为更新后的文章。
 */
export const publishArticle = (data = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}/deliveries`, method: "post", data });
  return Promise.resolve().then(() => ({
    code: 200,
    data: deliverContent(data),
  }));
};

/**
 * 回填或更新某个渠道的发布链接。
 * @param {Object} data 请求参数，包含 article_id、channel_code、published_url。
 * @returns {Promise<Object>} 接口响应，data 为更新后的文章。
 */
export const updateDeliveryUrl = (data = {}) => {
  // return request({ url: `/article-tasks/${data.article_id}/deliveries/${data.channel_code}`, method: "patch", data });
  return Promise.resolve().then(() => ({
    code: 200,
    data: saveDeliveryUrl(data),
  }));
};
