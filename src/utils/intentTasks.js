const TASK_KEY = "xinxi-geo-intent-tasks-v1:";

/** 从当前用户的本地缓存读取模拟洞察任务。 */
export const readIntentTasks = (userId) => {
  try {
    const tasks = JSON.parse(localStorage.getItem(TASK_KEY + userId));
    if (!Array.isArray(tasks)) return [];
    return tasks.filter(
      (task) =>
        typeof task?.id === "string" &&
        typeof task.profile?.brandName === "string" &&
        Number.isFinite(task.createdAt),
    );
  } catch {
    return [];
  }
};

/** 将已确认的洞察配置保存到本机，同一任务重试时避免重复记录。 */
export const saveIntentTask = (data) => {
  const tasks = readIntentTasks(data.userId);
  const task = {
    ...data,
    report_id: data.id,
    createdAt: Date.now(),
  };
  try {
    localStorage.setItem(
      TASK_KEY + data.userId,
      JSON.stringify([task, ...tasks.filter((item) => item.id !== data.id)]),
    );
  } catch {
    throw new Error("无法保存洞察任务，请检查浏览器存储空间后重试。");
  }
  return task;
};
