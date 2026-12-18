// 仅延迟模拟接口的响应，正式请求沿用实际耗时。
export const mockResponse = async (data, duration = 600) => {
  await new Promise((resolve) => setTimeout(resolve, duration));
  return {
    code: 200,
    data,
  };
};
