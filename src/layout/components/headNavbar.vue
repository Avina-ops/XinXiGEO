<template>
  <div class="layout-header">
    <div class="navbar">
      <div class="sidebar-logo-container">
        <div class="sidebar-logo-link">
          <span class="brand-name">新熙GEO</span>
        </div>
      </div>
      <div class="vertical-header-right">
        <ElDropdown trigger="click" @command="handleCommand">
          <span class="el-dropdown-link">
            <span class="user-avatar">{{ avatarText }}</span>
            <span class="username">{{ currentUser?.username || "未登录" }}</span>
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
import { ElDropdown, ElDropdownMenu, ElDropdownItem, ElMessage } from "element-plus";
import { currentUser } from "../../stores/modules/account.js";
import { resetTags } from "../../stores/modules/tags.js";
import { logoutAccount } from "../../apis/account.js";

const router = useRouter();
const leaving = ref(false);
const avatarText = computed(() => {
  const name = currentUser.value?.username || "GEO";
  return name.slice(0, 1).toUpperCase();
});

function handleCommand(command) {
  if (command === "logout") logout();
}

function logout() {
  if (leaving.value) return;
  leaving.value = true;
  return logoutAccount().then(() => {
    currentUser.value = null;
    resetTags();
    return router.replace({ name: "login" });
  }).catch(() => ElMessage.error("退出失败，请重试"))
    .finally(() => { leaving.value = false; });
}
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
  background: var(--geo-theme-color);
}
.sidebar-logo-container {
  float: left;
  min-width: var(--geo-sidebar-width);
  height: 48px;
  background: var(--geo-theme-color);
  transition: min-width var(--pure-transition-duration);
}
:global(.hideSidebar) .sidebar-logo-container {
  min-width: var(--geo-sidebar-collapsed-width);
}
.sidebar-logo-link {
  display: flex;
  align-items: center;
  height: 100%;
  padding-left: 10px;
  gap: 8px;
  color: var(--geo-headline-color);
}
.brand-icon {
  padding: 3px 6px;
  border-radius: 4px;
  background: var(--geo-color-primary);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}
.brand-name {
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}
.vertical-header-right {
  display: flex;
  align-items: center;
  margin-left: auto;
  padding-right: 16px;
}
.el-dropdown-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  color: var(--geo-headline-color);
  cursor: pointer;
}
.user-avatar {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--geo-color-primary);
  font-size: 13px;
}
.username {
  font-size: 13px;
}
</style>
