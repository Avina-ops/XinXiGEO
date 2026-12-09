import localAuth from "./mock/localAuth.js";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue(), localAuth()],
});
