import { onBeforeUnmount, ref } from "vue";
import { getOptimizeTaskStatus } from "../apis/optimization.js";

/** 轮询间隔，单位毫秒。 */
const POLL_INTERVAL = 1000;

/**
 * 轮询异步任务状态，直到任务完成或失败。
 * 组件卸载时停止轮询，避免离开页面后仍继续请求。
 * @returns {{polling: import("vue").Ref<boolean>, run: Function, stop: Function}} 轮询状态与控制方法。
 */
const useTaskPolling = () => {
  const polling = ref(false);
  let timer = null;
  let sequence = 0;
  let disposed = false;

  /**
   * 停止轮询并清理定时器。
   * @returns {void}
   */
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    polling.value = false;
  };

  /**
   * 开始轮询指定任务。
   * @param {string} taskId 任务 ID。
   * @returns {Promise<Object>} 任务完成时返回结果，失败时抛出错误。
   */
  const run = (taskId) => {
    return new Promise((resolve, reject) => {
      const current = (sequence += 1);
      polling.value = true;
      const next = () => {
        getOptimizeTaskStatus({ task_id: taskId })
          .then((resData) => {
            if (disposed || current !== sequence) return;
            const data = resData.data || {};
            if (resData.code !== 200 || data.status === "failed") {
              stop();
              reject(new Error(data.message || "任务执行失败，请重试。"));
              return;
            }
            if (data.status === "completed") {
              stop();
              resolve(data.result);
              return;
            }
            timer = setTimeout(next, POLL_INTERVAL);
          })
          .catch((error) => {
            if (disposed || current !== sequence) return;
            stop();
            reject(error);
          });
      };
      next();
    });
  };

  onBeforeUnmount(() => {
    disposed = true;
    sequence += 1;
    stop();
  });

  return { polling, run, stop };
};

export default useTaskPolling;
