import { ref } from "vue";

/** 独立管理报告各部分的加载、错误和重试状态。 */
export const useReportSection = (request, projectId, title) => {
  const data = ref(null);
  const loading = ref(false);
  const error = ref("");

  const load = () => {
    if (loading.value) return;
    loading.value = true;
    error.value = "";
    return request({ project_id: projectId })
      .then((response) => {
        if (response.code === 200) {
          data.value = response.data;
        }
      })
      .catch((reason) => {
        error.value = reason.message || `${title}加载失败，请重试。`;
      })
      .finally(() => {
        loading.value = false;
      });
  };

  return {
    data,
    loading,
    error,
    load,
  };
};
