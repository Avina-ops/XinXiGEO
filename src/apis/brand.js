import { generateQuestions } from "../mocks/diagnosisQuestions.js";
import {
  basicInfo,
  diagnosisInfo,
  prepareDiagnosis,
} from "../mocks/brandProfile.js";
import { simulateResponse } from "../mocks/brandMonitor.js";
import {
  readMonitorProject,
  startMonitorRound,
} from "../mocks/projectRecords.js";

/** 分析用户输入，返回目标产品和基本信息。 */
export const analyzeBrand = (data) =>
  simulateResponse(() => basicInfo(data.productName));

/** 根据已确认的产品生成可编辑的品牌诊断信息。 */
export const getBrandDiagnosisInfo = (data) =>
  simulateResponse(() => diagnosisInfo(data.productName));

/** 根据确认后的品牌信息生成分组问句。 */
export const getDiagnosisQuestions = (data) =>
  simulateResponse(() => generateQuestions(data));

/** 提交诊断信息，启动首轮诊断。 */
export const startBrandDiagnosis = (data) =>
  simulateResponse(() => startMonitorRound(prepareDiagnosis(data)));

export const startBrandMonitorRound = (data) =>
  simulateResponse(() => startMonitorRound(data));

export const getBrandMonitorProject = (params) =>
  simulateResponse(() => readMonitorProject(params));
