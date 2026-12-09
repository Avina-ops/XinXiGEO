import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => {
  // 代理目标写在 .env 的 XINXI_GEO_API_TARGET 中，方便切换不同环境的后端。
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.XINXI_GEO_API_TARGET;

  return {
    plugins: [vue()],
    server: {
      // 未配置后端地址时不启用代理，避免开发服务器因缺少 target 报错。
      proxy: apiTarget
        ? {
            "/api": {
              target: apiTarget,
              changeOrigin: true,
              ws: true,
              rewrite: (path) => path.replace(/^\/api/, ""),
            },
          }
        : {},
    },
  };
});
