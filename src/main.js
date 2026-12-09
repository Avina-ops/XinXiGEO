import { createApp } from "vue";
import { ElLoading } from "element-plus";
import "element-plus/dist/index.css";
import App from "./App.vue";
import router from "./router/index.js";
import { initializeMenus } from "./stores/index.js";
import "./styles/main.css";

initializeMenus(router);
createApp(App).use(router).use(ElLoading).mount("#app");
