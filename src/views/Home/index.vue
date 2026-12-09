<template>
  <section class="home-page">
    <header class="header-container">
      <div>
        <h1 class="header-title">首页</h1>
        <p class="header-desc">
          欢迎使用 GEO 工作台，登录后可从左侧菜单进入各功能模块。
        </p>
      </div>
    </header>

    <div class="list-container home-panel">
      <div class="home-icon">GEO</div>
      <h2>品牌信息调研</h2>
      <p>
        输入产品名称，我们将为本品牌整理出相关的品牌名称、所属行业、官网和简介...
      </p>
      <ElButton type="primary" @click="openBrandResearch">
        创建品牌项目
      </ElButton>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from "vue-router";
import { ElButton } from "element-plus";

const router = useRouter();

function openBrandResearch() {
  router.push({ name: "brandResearch" });
}
</script>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.home-page .header-container {
  margin-bottom: 0;
}

.home-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.home-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--geo-color-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.home-panel h2 {
  margin: 0;
  font-size: 20px;
}

.home-panel p {
  margin: 0;
  color: var(--geo-text-sub);
  font-size: 16px;
}
</style>
