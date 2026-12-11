<template>
  <!-- 账号登录注册页面 -->
  <main class="account-page">
    <form
      class="account-form"
      @submit.prevent="submit"
    >
      <h1>{{ registering ? "注册账号" : "账号登录" }}</h1>
      <label for="username">用户名</label>
      <ElInput
        id="username"
        v-model="username"
        autocomplete="username"
        maxlength="40"
        required
      />
      <label for="password">密码</label>
      <ElInput
        id="password"
        v-model="password"
        type="password"
        show-password
        :autocomplete="registering ? 'new-password' : 'current-password'"
        placeholder="8 至 128 个字符"
        minlength="8"
        maxlength="128"
        required
      />
      <p
        v-if="error"
        role="alert"
      >
        {{ error }}
      </p>
      <ElButton
        type="primary"
        native-type="submit"
        :loading="busy"
      >
        {{ registering ? "注册并进入" : "登录" }}
      </ElButton>
      <ElButton
        link
        :disabled="busy"
        @click="switchMode"
      >
        {{ registering ? "已有账号，去登录" : "注册新账号" }}
      </ElButton>
    </form>
  </main>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ElButton, ElInput } from "element-plus";
import { loginAccount, registerAccount } from "../../apis/account.js";

const router = useRouter();
const username = ref("");
const password = ref("");
const registering = ref(false);
const busy = ref(false);
const error = ref("");

const switchMode = () => {
  registering.value = !registering.value;
  password.value = "";
  error.value = "";
};

const submit = () => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  const action = registering.value ? registerAccount : loginAccount;
  return action({ username: username.value, password: password.value })
    .then(() => router.replace({ name: "home" }))
    .catch((cause) => {
      error.value = cause.message || "请求失败，请重试";
    })
    .finally(() => {
      busy.value = false;
    });
};
</script>

<style scoped>
.account-page {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  background: #f4f7fa;
}
.account-form {
  display: grid;
  gap: 12px;
  width: min(320px, 80vw);
  padding: 32px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: white;
}
.account-form h1 {
  font-size: var(--geo-font-size-base);
  margin: 0 0 12px;
}
.account-form p {
  color: var(--el-color-danger);
  margin: 0;
}
.account-form .el-button {
  margin: 0;
}
</style>
