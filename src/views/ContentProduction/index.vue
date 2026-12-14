<template>
  <section
    class="article-page"
    v-loading="loading"
  >
    <header class="page-heading">
      <div class="page-heading-copy">
        <h1>内容生产</h1>
        <p>
          {{
            selected
              ? "优化计划执行后生成的文章草稿，可预览内容并回溯来源策略。"
              : "查看优化项目执行计划后生成的文章草稿。"
          }}
        </p>
      </div>
      <ElButton
        v-if="detailRequested"
        class="ghost-btn"
        @click="router.push('/content-production')"
      >
        <ElIcon>
          <Back />
        </ElIcon>
        <span>返回文章列表</span>
      </ElButton>
    </header>

    <p
      v-if="error"
      class="error-bar"
      role="alert"
    >
      <ElIcon>
        <WarningFilled />
      </ElIcon>
      <span>{{ error }}</span>
      <ElButton
        link
        type="primary"
        @click="load"
      >
        重试
      </ElButton>
    </p>

    <article
      v-if="selected"
      class="panel-card"
    >
      <header class="card-head">
        <span class="card-title">
          <ElIcon class="card-title__icon">
            <Document />
          </ElIcon>
          <strong>{{ selected.title }}</strong>
        </span>
        <div class="card-head__actions">
          <span class="card-state">
            <ElIcon>
              <CircleCheckFilled />
            </ElIcon>
            {{ selected.status || "草稿" }}
          </span>
          <ElButton
            v-if="canEdit && !editing"
            class="ghost-btn"
            @click="startEdit"
          >
            编辑正文
          </ElButton>
        </div>
      </header>

      <div class="meta-row">
        <span class="meta-item">
          <ElIcon>
            <OfficeBuilding />
          </ElIcon>
          {{ selected.brand_name }}
        </span>
        <span class="meta-item">
          <ElIcon>
            <Calendar />
          </ElIcon>
          {{ selected.create_at || "暂无生成时间" }}
        </span>
        <span
          v-if="selected.platform"
          class="platform-chip"
          :style="{ '--platform-color': platformColor(selected.platform) }"
        >
          <span class="platform-chip__dot"></span>{{ selected.platform }}
        </span>
      </div>

      <template v-if="editing">
        <section class="block">
          <h3 class="block-title">文章标题</h3>
          <ElInput
            v-model="editTitle"
            maxlength="80"
            show-word-limit
            placeholder="填写文章标题"
          />
        </section>

        <section
          v-for="(block, index) in editBlocks"
          :key="index"
          class="block"
        >
          <h3 class="block-title">{{ block.title || "正文段落" }}</h3>
          <ElInput
            v-model="block.text"
            type="textarea"
            :rows="4"
            :placeholder="`填写「${block.title || '正文段落'}」内容`"
          />
        </section>

        <div class="edit-append">
          <ElSelect
            v-model="pendingBlockTitle"
            class="edit-append__select"
            size="small"
            placeholder="补充结构块"
            :disabled="!missingBlockTitles.length"
            @change="appendBlock"
          >
            <ElOption
              v-for="title in missingBlockTitles"
              :key="title"
              :label="title"
              :value="title"
            />
          </ElSelect>
          <span class="edit-tip">
            空内容的段落保存时自动丢弃，不会写入正文。
          </span>
        </div>

        <footer class="edit-actions">
          <ElButton
            :disabled="savingEdit"
            @click="cancelEdit"
          >
            取消
          </ElButton>
          <ElButton
            type="primary"
            :loading="savingEdit"
            @click="saveEdit"
          >
            保存并重新提交审核
          </ElButton>
        </footer>
      </template>

      <template v-else>
        <section
          v-for="(block, index) in articleBlocks"
          :key="index"
          class="block"
        >
          <h3
            v-if="block.title"
            class="block-title"
          >
            {{ block.title }}
          </h3>
          <p class="article-text">{{ block.text }}</p>
        </section>
        <p
          v-if="!articleBlocks.length"
          class="article-text"
        >
          文章正文为空。
        </p>
      </template>

      <section class="block">
        <h3 class="block-title">
          内容自检
          <span
            v-if="checkSummary"
            class="check-summary"
          >
            {{ checkSummary }}
          </span>
        </h3>
        <ul class="check-list">
          <li
            v-for="item in checks"
            :key="item.id"
            class="check-row"
          >
            <span
              class="check-badge"
              :class="`check-badge--${item.status}`"
            >
              {{ CHECK_LABELS[item.status] }}
            </span>
            <div class="check-copy">
              <strong>{{ item.label }}</strong>
              <p>{{ item.message }}</p>
            </div>
          </li>
        </ul>
      </section>

      <section class="block">
        <h3 class="block-title">内容导出</h3>
        <div class="export-row">
          <ElButton
            :disabled="!canExport"
            @click="exportMarkdown"
          >
            导出 Markdown
          </ElButton>
          <ElButton
            :disabled="!canExport"
            @click="copyJsonLd"
          >
            复制 JSON-LD
          </ElButton>
          <span class="export-tip">{{ jsonLdStatus }}</span>
        </div>
      </section>

      <section
        v-if="!editing"
        class="block"
      >
        <h3 class="block-title">文章审核</h3>
        <p v-if="selected.review">
          {{ selected.status }} · {{ selected.review.time }}
          {{ selected.review.comment }}
        </p>
        <template
          v-if="selected.status !== '审核通过' && selected.status !== '已投放'"
        >
          <ElInput
            v-model="reviewComment"
            type="textarea"
            :rows="2"
            placeholder="填写审核意见（选填）"
          />
          <div class="review-actions">
            <ElButton
              :disabled="saving"
              @click="review('rejected')"
            >
              审核不通过
            </ElButton>
            <ElButton
              type="primary"
              :loading="saving"
              @click="review('approved')"
            >
              审核通过
            </ElButton>
          </div>
        </template>
      </section>
      <section
        v-if="selected.status === '审核通过'"
        class="block"
      >
        <h3 class="block-title">媒体投放</h3>
        <ElButton
          type="primary"
          @click="
            router.push({
              path: '/media-delivery',
              query: { article: selected.article_id },
            })
          "
        >
          选择投放媒体
        </ElButton>
      </section>
      <section
        v-if="selected.delivery"
        class="block"
      >
        <h3 class="block-title">投放记录</h3>
        <p>{{ selected.delivery.time }}</p>
        <p>投放渠道：{{ deliveryChannelNames }}</p>
        <p>
          链接回填：{{ selected.delivery.filled_count }} /
          {{ selected.delivery.channels.length }} 个渠道
        </p>
      </section>

      <section class="block block--last">
        <h3 class="block-title">
          <ElIcon>
            <TrendCharts />
          </ElIcon>
          引用追踪
        </h3>

        <template v-if="citation?.tracked">
          <div class="cite-summary">
            <div class="cite-stat">
              <strong>{{ citation.total }}</strong>
              <span>累计被引用（次）</span>
            </div>
            <div class="cite-stat">
              <strong>{{ citation.platforms.length }}</strong>
              <span>覆盖平台</span>
            </div>
            <div class="cite-stat">
              <strong>{{ citation.lastAt }}</strong>
              <span>最近引用</span>
            </div>
          </div>

          <ul class="cite-list">
            <li
              v-for="row in citation.platforms"
              :key="row.platform"
              class="cite-row"
            >
              <div class="cite-row__head">
                <span
                  class="platform-chip"
                  :style="{ '--platform-color': platformColor(row.platform) }"
                >
                  <span class="platform-chip__dot"></span>{{ row.platform }}
                </span>
                <span class="cite-row__count">{{ row.citations }} 次引用</span>
                <span class="cite-row__meta">
                  提及 {{ row.mentions }} 次 · 最近 {{ row.lastAt }}
                </span>
              </div>
              <span class="cite-bar">
                <i :style="{ width: citeWidth(row.citations) }"></i>
              </span>
            </li>
          </ul>
        </template>

        <p
          v-else-if="citation"
          class="cite-empty"
        >
          文章完成媒体投放后，才会开始统计各 AI 平台对本文的引用次数。
        </p>
      </section>

      <footer class="card-actions">
        <ElButton
          type="primary"
          @click="openStrategy"
        >
          查看来源策略
        </ElButton>
      </footer>
    </article>

    <template v-else>
      <div
        v-if="articles.length"
        class="article-list"
      >
        <article
          v-for="item in articles"
          :key="item.article_id"
          class="panel-card article-item"
        >
          <header class="card-head">
            <span class="card-title">
              <ElIcon class="card-title__icon">
                <Document />
              </ElIcon>
              <strong>{{ item.title }}</strong>
            </span>
            <span class="card-state">
              <ElIcon>
                <CircleCheckFilled />
              </ElIcon>
              {{ item.status || "草稿" }}
            </span>
          </header>

          <div class="meta-row">
            <span class="meta-item">
              <ElIcon>
                <OfficeBuilding />
              </ElIcon>
              {{ item.brand_name }}
            </span>
            <span class="meta-item">
              <ElIcon>
                <Calendar />
              </ElIcon>
              {{ item.create_at || "暂无生成时间" }}
            </span>
            <span
              v-if="item.citation.tracked"
              class="cite-badge"
            >
              <ElIcon>
                <TrendCharts />
              </ElIcon>
              被引用 {{ item.citation.total }} 次
            </span>
          </div>

          <p class="item-excerpt">{{ item.excerpt || "暂无正文。" }}</p>

          <footer class="card-actions">
            <ElButton
              type="primary"
              @click="openArticle(item)"
            >
              查看详情
            </ElButton>
          </footer>
        </article>
      </div>

      <div
        v-else-if="!loading && !error"
        class="empty-state"
      >
        <ElIcon>
          <Files />
        </ElIcon>
        <p>
          {{
            detailRequested
              ? "未找到文章，可能尚未生成完成。"
              : "暂无文章，请先在优化策略中执行计划并生成文章。"
          }}
        </p>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  ElButton,
  ElIcon,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
} from "element-plus";
import {
  Back,
  Calendar,
  CircleCheckFilled,
  Document,
  Files,
  OfficeBuilding,
  TrendCharts,
  WarningFilled,
} from "@element-plus/icons-vue";
import {
  getArticleList,
  getArticleDetail,
  getArticleCitationStats,
  reviewArticle,
  updateArticle,
} from "../../apis/content.js";
import { platformColor } from "../../utils/platformTheme.js";
import {
  GEO_BLOCK_TITLES,
  buildJsonLd,
  parseArticle,
  serializeArticle,
  toMarkdown,
} from "../../utils/geoArticle.js";
import { checkGeoContent } from "../../utils/geoContentCheck.js";

/** 允许编辑正文的文章状态。 */
const EDITABLE_STATUS = ["草稿", "审核未通过"];

/** 自检状态文案。 */
const CHECK_LABELS = { passed: "通过", failed: "待改进" };

const router = useRouter();
const route = useRoute();
const articles = ref([]);
const selected = ref(null);
const citation = ref(null);
const loading = ref(false);
const error = ref("");
const saving = ref(false);
const reviewComment = ref("");
const editing = ref(false);
const savingEdit = ref(false);
const editTitle = ref("");
const editBlocks = ref([]);
const pendingBlockTitle = ref("");
const articleBlocks = computed(() => parseArticle(selected.value?.body));
/** 当前导出与自检使用的标题，编辑态取表单值。 */
const activeTitle = computed(() =>
  editing.value ? editTitle.value.trim() : String(selected.value?.title || ""),
);
/** 当前导出与自检使用的分块，编辑态取表单值。 */
const activeBlocks = computed(() =>
  editing.value ? editBlocks.value : articleBlocks.value,
);
const canEdit = computed(() =>
  EDITABLE_STATUS.includes(selected.value?.status || "草稿"),
);
/** 投放渠道名称，用于投放记录展示。 */
const deliveryChannelNames = computed(() => {
  const channels = selected.value?.delivery?.channels || [];
  return channels.map((item) => item.channel_name).join("、") || "—";
});
const missingBlockTitles = computed(() => {
  const used = editBlocks.value.map((block) => block.title);
  return GEO_BLOCK_TITLES.filter((title) => !used.includes(title));
});
const checks = computed(() =>
  checkGeoContent({
    blocks: activeBlocks.value,
    keywords: selected.value?.keywords || "",
  }),
);
const checkSummary = computed(() => {
  const rows = checks.value;
  if (!rows.length) return "";
  const failed = rows.filter((row) => row.status === "failed").length;
  return failed ? `${failed} 项待改进` : "全部通过";
});
/** 当前内容组装出的 JSON-LD，FAQ 块无法解析时不含 FAQPage。 */
const jsonLd = computed(() =>
  buildJsonLd({
    title: activeTitle.value,
    brandName: selected.value?.brand_name || "",
    createAt: selected.value?.create_at || "",
    blocks: activeBlocks.value,
  }),
);
/** JSON-LD 中包含的问答组数，为 0 表示未输出 FAQPage。 */
const faqCount = computed(() => {
  const node = jsonLd.value["@graph"].find(
    (item) => item["@type"] === "FAQPage",
  );
  return node ? node.mainEntity.length : 0;
});
const jsonLdStatus = computed(() =>
  faqCount.value
    ? `已包含 Article + FAQPage（${faqCount.value} 组问答）`
    : "仅导出 Article：FAQ 块中没有成对的 Q：/A：，不生成 FAQPage",
);
/** 标题与正文齐全时才允许导出，避免产出空 headline 的结构化数据。 */
const canExport = computed(
  () =>
    Boolean(activeTitle.value) &&
    activeBlocks.value.some((block) => String(block.text || "").trim()),
);
const detailRequested = computed(() =>
  Boolean(route.query.article || route.query.strategy),
);
let requestId = 0;

const dataOf = (response) => {
  if (response.code !== 200)
    throw new Error(response.message || "请求失败，请重试。");
  return response.data;
};

const load = () => {
  const id = ++requestId;
  loading.value = true;
  error.value = "";
  selected.value = null;
  citation.value = null;
  articles.value = [];
  editing.value = false;
  const params = {
    article_id: route.query.article,
    project_id: route.query.project,
    strategy_id: route.query.strategy,
  };
  const request = detailRequested.value
    ? getArticleDetail(params)
    : getArticleList();
  return request
    .then(dataOf)
    .then((data) => {
      if (id !== requestId) return;
      if (!detailRequested.value) {
        articles.value = data.lists;
        return;
      }
      selected.value = data;
      if (data)
        return getArticleCitationStats({ article_id: data.article_id })
          .then(dataOf)
          .then((stats) => {
            if (id === requestId) citation.value = stats;
          });
    })
    .catch((cause) => {
      if (id === requestId)
        error.value = cause.message || "文章读取失败，请重试。";
    })
    .finally(() => {
      if (id === requestId) loading.value = false;
    });
};

const review = (decision) => {
  if (saving.value || !selected.value) return;
  const id = requestId;
  saving.value = true;
  return reviewArticle({
    article_id: selected.value.article_id,
    decision,
    comment: reviewComment.value,
  })
    .then(dataOf)
    .then((article) => {
      if (id !== requestId) return;
      selected.value = article;
      reviewComment.value = "";
      ElMessage.success(article.status);
    })
    .catch((cause) => {
      if (id === requestId)
        ElMessage.error(cause.message || "审核失败，请重试。");
    })
    .finally(() => {
      saving.value = false;
    });
};

watch(
  () => route.fullPath,
  () => {
    reviewComment.value = "";
    load();
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  requestId++;
});

/**
 * 计算引用条形图宽度，按当前最高引用次数等比缩放。
 * @param {number} citations 该平台的引用次数。
 * @returns {string} 百分比宽度。
 */
const citeWidth = (citations) => {
  const rows = citation.value?.platforms || [];
  const max = Math.max(1, ...rows.map((row) => row.citations));
  return `${Math.max(8, Math.round((citations / max) * 100))}%`;
};

/**
 * 进入编辑态，用当前标题与分块内容回填表单。
 * @returns {void}
 */
const startEdit = () => {
  if (!selected.value) return;
  editTitle.value = selected.value.title || "";
  editBlocks.value = articleBlocks.value.map((block) => ({ ...block }));
  pendingBlockTitle.value = "";
  editing.value = true;
};

/**
 * 退出编辑态并丢弃未保存的修改。
 * @returns {void}
 */
const cancelEdit = () => {
  if (savingEdit.value) return;
  editing.value = false;
  pendingBlockTitle.value = "";
};

/**
 * 追加一个空的结构块，内容为空时保存会自动丢弃。
 * @param {string} title 结构块标题。
 * @returns {void}
 */
const appendBlock = (title) => {
  if (!title) return;
  editBlocks.value.push({ title, text: "" });
  pendingBlockTitle.value = "";
};

/**
 * 保存标题与正文，保存成功后文章回到草稿状态并重新进入审核。
 * @returns {Promise<void>} 无返回值。
 */
const saveEdit = () => {
  if (savingEdit.value || !selected.value) return Promise.resolve();
  const title = editTitle.value.trim();
  if (!title) {
    ElMessage.warning("请填写文章标题。");
    return Promise.resolve();
  }
  const blocks = editBlocks.value
    .map((block) => ({
      title: String(block.title || "").trim(),
      text: String(block.text || "").trim(),
    }))
    .filter((block) => block.title || block.text);
  if (!blocks.some((block) => block.text)) {
    ElMessage.warning("正文不能为空。");
    return Promise.resolve();
  }
  const id = requestId;
  savingEdit.value = true;
  return updateArticle({
    article_id: selected.value.article_id,
    title,
    body: serializeArticle(blocks),
  })
    .then(dataOf)
    .then((article) => {
      if (id !== requestId) return;
      selected.value = { ...selected.value, ...article };
      reviewComment.value = "";
      editing.value = false;
      pendingBlockTitle.value = "";
      ElMessage.success("已保存，请重新提交审核。");
    })
    .catch((cause) => {
      if (id === requestId)
        ElMessage.error(cause.message || "保存失败，请重试。");
    })
    .finally(() => {
      savingEdit.value = false;
    });
};

/**
 * 导出当前内容为 Markdown 文件，触发浏览器下载。
 * @returns {void}
 */
const exportMarkdown = () => {
  const blocks = activeBlocks.value.filter((block) =>
    String(block.text || "").trim(),
  );
  if (!blocks.length) {
    ElMessage.warning("正文为空，无法导出。");
    return;
  }
  const url = URL.createObjectURL(
    new Blob([toMarkdown({ title: activeTitle.value, blocks })], {
      type: "text/markdown;charset=utf-8",
    }),
  );
  const fileName = (activeTitle.value || "文章").replace(/[\\/:*?"<>|]/g, "_");
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // 点击后同步释放会让部分浏览器取消下载，延后一帧再回收。
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  ElMessage.success("已导出 Markdown。");
};

/**
 * 复制 JSON-LD 到剪贴板，FAQ 无法解析时只复制 Article。
 * @returns {Promise<void>} 无返回值。
 */
const copyJsonLd = () => {
  if (!navigator.clipboard?.writeText) {
    ElMessage.error("当前浏览器不支持剪贴板，请手动复制结构数据。");
    return Promise.resolve();
  }
  return navigator.clipboard
    .writeText(JSON.stringify(jsonLd.value, null, 2))
    .then(() => {
      ElMessage.success(
        faqCount.value
          ? `已复制 JSON-LD，含 ${faqCount.value} 组 FAQ。`
          : "已复制 JSON-LD，仅包含 Article。",
      );
    })
    .catch(() => {
      ElMessage.error("复制失败，请检查浏览器权限。");
    });
};

const openArticle = (item) => {
  router.push({
    path: "/content-production",
    query: { article: item.article_id },
  });
};

/**
 * 跳转回文章对应的优化计划详情。
 * @returns {void}
 */
const openStrategy = () => {
  router.push({
    path: "/optimization",
    query: {
      project: selected.value.project_id,
      strategy: selected.value.strategy_id,
    },
  });
};
</script>

<style scoped>
.article-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.page-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-heading-copy {
  min-width: 0;
}

.page-heading-copy p {
  margin: 6px 0 0;
  color: #8a94a6;
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.ghost-btn {
  flex: 0 0 auto;
  height: 32px;
  margin-top: 2px;
  padding: 0 14px;
  border-color: #e3e9f2;
  border-radius: 8px;
  background: #fff;
  color: #4b5563;
  font-size: var(--geo-font-size-base);
  box-shadow: 0 1px 2px rgb(15 35 95 / 4%);
}

.ghost-btn:hover {
  border-color: #c9d8ff;
  background: #f7f9ff;
  color: #2f6bff;
}

.ghost-btn :deep(.el-icon + span) {
  margin-left: 5px;
}

.error-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 10px 14px;
  border: 1px solid var(--el-color-danger-light-7);
  border-radius: 10px;
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
  font-size: var(--geo-font-size-base);
}

.panel-card {
  width: 100%;
  padding: 18px 20px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 14px;
  background: #fff;
  box-sizing: border-box;
  box-shadow:
    0 8px 28px rgb(23 43 99 / 4%),
    0 1px 3px rgb(23 43 99 / 3%);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.card-title {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-title strong {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.card-title__icon {
  flex: 0 0 auto;
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
}

.card-state {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: var(--geo-font-size-base);
  line-height: 20px;
}

.card-head__actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
}

.edit-append {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 0 0;
}

.edit-append__select {
  width: 168px;
}

.edit-tip {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 0 4px;
}

.check-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.check-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.check-badge {
  flex: 0 0 auto;
  padding: 0 8px;
  border-radius: 8px;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 20px;
}

.check-badge--passed {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.check-badge--failed {
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
}

.check-copy {
  min-width: 0;
}

.check-copy strong {
  display: block;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.check-copy p {
  margin: 2px 0 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.check-summary {
  margin-left: auto;
  color: var(--el-text-color-secondary);
  font-weight: 400;
}

.export-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.export-tip {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 18px;
  padding: 12px 0 2px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.meta-item .el-icon {
  font-size: var(--geo-font-size-base);
}

.platform-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border: 1px solid var(--platform-color);
  border-radius: 10px;
  color: var(--platform-color);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 20px;
}

.platform-chip__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--platform-color);
}

.block {
  padding: 14px 0;
  border-bottom: 1px dashed var(--el-border-color-lighter);
}

.block--last {
  padding-bottom: 4px;
  border-bottom: none;
}

.block-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.article-text {
  margin: 0;
  color: #334155;
  font-size: var(--geo-font-size-base);
  line-height: 1.9;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.cite-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.cite-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  border: 1px solid #e8eefb;
  border-radius: 10px;
  background: #f7f9ff;
}

.cite-stat strong {
  color: #1e3a8a;
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 1.3;
}

.cite-stat span {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.cite-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cite-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: #fbfcfe;
}

.cite-row__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.cite-row__count {
  color: var(--el-text-color-primary);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
}

.cite-row__meta {
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.cite-bar {
  display: block;
  height: 6px;
  border-radius: 3px;
  background: var(--el-fill-color-light);
  overflow: hidden;
}

.cite-bar i {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #6f97ff, #2f6bff);
  transition: width 0.3s ease;
}

.cite-empty {
  margin: 0;
  padding: 12px 14px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
  line-height: 1.7;
}

.cite-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  border-radius: 8px;
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
  font-size: var(--geo-font-size-base);
  font-weight: 600;
  line-height: 20px;
}

.article-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 14px;
}

.article-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.article-item .card-head {
  padding-bottom: 12px;
}

.article-item .meta-row {
  padding: 0;
}

.item-excerpt {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: var(--geo-font-size-base);
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.article-item .card-actions {
  margin-top: auto;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.review-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.card-actions :deep(.el-button) {
  font-size: var(--geo-font-size-base);
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 20px;
  border: 1px dashed var(--el-border-color);
  border-radius: 14px;
  background: #fff;
  color: var(--el-text-color-secondary);
  font-size: var(--geo-font-size-base);
}

.empty-state .el-icon {
  font-size: var(--geo-font-size-base);
}

.empty-state p {
  margin: 0;
}

@media (max-width: 720px) {
  .page-heading {
    flex-direction: column;
  }

  .article-list {
    grid-template-columns: minmax(0, 1fr);
  }

  .cite-summary {
    grid-template-columns: minmax(0, 1fr);
  }

  .panel-card {
    padding: 16px;
  }
}
</style>
