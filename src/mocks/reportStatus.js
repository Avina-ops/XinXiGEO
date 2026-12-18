export const isM8Project = (name) =>
  /^(广汽)?传祺m8$/i.test(String(name).replace(/\s/g, ""));

export const intentTaskRow = (task) => {
  const completed = isM8Project(task.productName || task.profile.brandName);
  return {
    ...task,
    report_id: completed ? "m8" : task.id,
    status: completed ? "completed" : "running",
  };
};
