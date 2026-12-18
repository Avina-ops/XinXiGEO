<template>
  <div class="layout-header">
    <!-- 导航栏 -->
    <div class="navbar">
      <ElButton
        class="menu-trigger"
        text
        :icon="Menu"
        aria-label="打开菜单"
        @click="toggleMobileMenu"
      />
      <div :class="['sidebar-logo-container', { 'is-collapsed': isCollapsed }]">
        <div class="sidebar-logo-link">
          <img
            class="brand-logo"
            src="/logo.png"
            alt="新熙科技"
          />
          <span class="brand-name">GEO</span>
        </div>
      </div>
      <span class="header-location">
        <ElIcon aria-hidden="true">
          <House />
        </ElIcon>
        工作台
      </span>
      <div class="vertical-header-right">
        <ElDropdown
          trigger="click"
          @command="handleCommand"
        >
          <span class="el-dropdown-link">
            <span
              v-if="currentUser?.username"
              class="username"
            >
              <span class="user-label">用户：</span>{{ currentUser.username }}
            </span>
            <span
              v-else
              class="username"
              >未登录</span
            >
          </span>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem command="logout">退出登录</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import {
  ElButton,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElMessage,
  ElIcon,
} from "element-plus";
import { House, Menu } from "@element-plus/icons-vue";
import { currentUser } from "../../stores/modules/account.js";
import {
  sidebarCollapsed,
  toggleMobileMenu,
} from "../../stores/modules/layout.js";
import { resetTags } from "../../stores/modules/tags.js";
import { logoutAccount } from "../../apis/account.js";

const router = useRouter();
const isCollapsed = computed(() => sidebarCollapsed.value);
const leaving = ref(false); // 退出登录时防止重复点击

// 处理下拉菜单点击事件
const handleCommand = (command) => {
  if (command === "logout") logout();
};

const logout = () => {
  if (leaving.value) return;
  leaving.value = true;
  logoutAccount()
    .then((resData) => {
      if (resData.code === 200) {
        currentUser.value = null;
        resetTags();
        return router.replace({ name: "login" });
      }
    })
    .catch(() => ElMessage.error("退出失败，请重试"))
    .finally(() => {
      leaving.value = false;
    });
};
</script>

<style scoped>
.layout-header {
  position: relative;
  z-index: 88;
}

.navbar {
  display: flex;
  align-items: center;
  width: 100%;
  height: 48px;
  overflow: visible;
  background: #fff;
}

.sidebar-logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--geo-sidebar-width);
  height: 48px;
  background: #fff;
  transition: min-width var(--pure-transition-duration);
}

.sidebar-logo-container.is-collapsed {
  min-width: var(--geo-sidebar-collapsed-width);
}

.sidebar-logo-container.is-collapsed .brand-name {
  display: none;
}

.sidebar-logo-container.is-collapsed .brand-logo {
  height: 16px;
}

.sidebar-logo-link {
  display: flex;
  align-items: center;
  height: 100%;
  gap: 8px;
  color: var(--geo-headline-color);
}

.brand-logo {
  display: block;
  width: auto;
  height: 32px;
}
.header-location {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-left: 20px;
  color: #172033;
  font-weight: 600;
}
.brand-name {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.08em;
  white-space: nowrap;
  background: linear-gradient(90deg, #1750bb, #2a72dd 55%, #3f92f5);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.vertical-header-right {
  display: flex;
  align-items: center;
  margin-left: auto;
  padding-right: 16px;
  gap: 12px;
}

.demo-badge {
  padding: 2px 8px;
  border: 1px solid #ffe0a3;
  border-radius: 999px;
  background: #fff8e8;
  color: #d48806;
  font-size: var(--geo-font-size-base);
  white-space: nowrap;
}

.el-dropdown-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  color: var(--geo-headline-color);
  cursor: pointer;
}

.username {
  white-space: nowrap;
  font-size: var(--geo-font-size-base);
}

.menu-trigger.el-button {
  display: none;
  color: #172033;
  font-size: 20px;
}

/* 手机端：隐藏面包屑，展示抽屉菜单按钮 */
@media (max-width: 768px) {
  .user-label,
  .header-location {
    display: none;
  }

  .menu-trigger.el-button {
    display: inline-flex;
    margin-left: 6px;
  }

  .sidebar-logo-container,
  .sidebar-logo-container.is-collapsed {
    min-width: 0;
    padding: 0 8px;
  }

  /* 手机端始终展示 GEO 文字 */
  .sidebar-logo-container.is-collapsed .brand-name {
    display: inline;
  }

  .sidebar-logo-container.is-collapsed .brand-logo {
    height: 28px;
  }
}
</style>
