import { findDemoBrand, toDemoProfile } from "./demoBrands.js";

/**
 * 生成品牌调研资料，示例品牌返回完整演示数据。
 * @param {string} productName 用户输入的产品名称。
 * @returns {Object} 品牌调研资料。
 */
export const researchProfile = (productName) => {
  const name = String(productName || "").trim();
  const demo = findDemoBrand(name);
  if (demo) return toDemoProfile(demo, name || demo.productName);
  return {
    productName: name,
    brandName: name,
    brandIntroduction: `本次调研围绕“${name}”的产品定位与目标用户展开。`,
    productResearch: `选购“${name}”时可对比功能、使用场景和售后服务。具体参数待品牌方核实。`,
    industryAndCompetitors:
      "同类产品的比较维度包括功能、价格与售后。本次使用模拟的平台回答作为比较样本。",
    brandTerms: `${name}、${name}功能、${name}选购`,
  };
};
