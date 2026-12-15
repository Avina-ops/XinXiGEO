<template>
  <div class="profile">
    <header>
      <strong>{{ profile.product_name }}</strong>
      <span>
        {{ profile.brand_name }} · {{ profile.industry || "行业待补充" }}
      </span>
      <a
        v-if="/^https?:\/\//i.test(profile.website)"
        :href="profile.website"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ profile.website }} ↗
      </a>
      <span v-else>官网未提供有效链接</span>
      <p>{{ profile.brand_introduction || "暂无品牌简介" }}</p>
    </header>

    <!-- 产品定位与规格模块 -->
    <section>
      <h3>产品定位与规格</h3>
      <p>{{ profile.product_research || "暂无调研信息" }}</p>
      <dl>
        <div
          v-for="spec in profile.product_specs"
          :key="spec.label"
        >
          <dt>{{ spec.label }}</dt>
          <dd>{{ spec.value }}</dd>
        </div>
      </dl>
    </section>

    <!-- 客户与使用场景模块 -->
    <section>
      <h3>客户与使用场景</h3>
      <dl>
        <div>
          <dt>目标人群</dt>
          <dd>{{ profile.audience || "待补充" }}</dd>
        </div>
        <div>
          <dt>使用场景</dt>
          <dd>{{ profile.scenario || "待补充" }}</dd>
        </div>
        <div>
          <dt>核心需求</dt>
          <dd>{{ profile.demand || "待补充" }}</dd>
        </div>
      </dl>
    </section>

    <!-- 行业与主要竞品模块 -->
    <section>
      <h3>行业与主要竞品</h3>
      <p>{{ profile.industry_and_competitors || "暂无行业信息" }}</p>
      <ul>
        <li
          v-for="item in profile.competitors"
          :key="item.name"
        >
          <strong>{{ item.name }}</strong>
          {{ item.desc }}
        </li>
      </ul>
    </section>

    <!-- 相关搜索词模块 -->
    <section>
      <h3>相关搜索词</h3>
      <div class="terms">
        <span
          v-for="term in profile.terms"
          :key="term"
        >
          {{ term }}
        </span>
        <p v-if="!profile.terms.length">暂无搜索词</p>
      </div>
    </section>
  </div>
</template>

<script setup>
/**
 * 品牌资料模块
 * @param {Object} profile - 品牌资料数据
 */
defineProps({
  profile: {
    type: Object,
    required: true,
  },
});
</script>

<style scoped>
.profile {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  color: #455874;
  font-size: var(--geo-font-size-base);
}

header,
section {
  border-radius: 12px;
  padding: 16px;
}

header {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  background: linear-gradient(110deg, #edf3ff, #f7faff);
}

header strong {
  color: #183768;
  font-size: 18px;
}

a,
.terms span {
  color: #2858c8;
}

section {
  border: 1px solid #e6ecf5;
}

h3 {
  font-size: 14px;
  color: #1e3557;
  margin: 0 0 12px;
}

p,
dl,
dd,
ul {
  margin: 0;
}

header p {
  width: 100%;
}

dl div,
li {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

dt {
  min-width: 5em;
  color: #657895;
}

ul {
  list-style: none;
  padding: 0;
}

li strong {
  min-width: 8em;
}

.terms {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.terms span {
  padding: 4px 10px;
  background: #eff4ff;
  border-radius: 6px;
}

@media (max-width: 800px) {
  .profile {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
