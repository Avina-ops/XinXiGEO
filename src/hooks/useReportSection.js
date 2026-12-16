import { onBeforeUnmount, ref } from "vue";

/** 独立管理报告加载和重试。传入项目 ID 时沿用项目查询参数。 */
export const useReportSection = (request, projectId, title) =>
  useReportQuery(() => request({ project_id: projectId }), title);

/** 后发请求优先，切换报告或离开页面后忽略过期响应。 */
export const useReportQuery = (request, title) => {
  const data = ref(null);
  const loading = ref(false);
  const error = ref("");
  let sequence = 0;

  const reset = () => {
    sequence++;
    loading.value = false;
    data.value = null;
    error.value = "";
  };

  const load = async () => {
    const id = ++sequence;
    loading.value = true;
    error.value = "";
    try {
      const response = await request();
      if (id !== sequence) return;
      if (response?.code !== 200 || !response.data) {
        throw new Error(response?.message || `暂无${title}数据，请重试。`);
      }
      data.value = response.data;
    } catch (reason) {
      if (id !== sequence) return;
      data.value = null;
      error.value = reason?.message || `${title}加载失败，请重试。`;
    } finally {
      if (id === sequence) loading.value = false;
    }
  };

  onBeforeUnmount(reset);
  return {
    data,
    loading,
    error,
    load,
    reset,
  };
};
