import assert from "node:assert/strict";
import request from "../src/utils/request.js";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { pendingRequests } from "../src/stores/modules/layout.js";
import { currentUser } from "../src/stores/modules/account.js";
import { getProjectList } from "../src/apis/project.js";
import * as account from "../src/apis/account.js";

test("并发请求在异常和成功后分别清理计数", async (t) => {
  const queue = [];
  t.mock.method(globalThis, "fetch", () =>
    new Promise((resolve) => queue.push(resolve)),
  );
  const first = request({ url: "/projects" });
  const second = request({ url: "/projects" });
  assert.equal(pendingRequests.value, 2);
  queue[1](new Response("invalid"));
  await assert.rejects(second, /响应格式/);
  assert.equal(pendingRequests.value, 1);
  queue[0](Response.json({
    code: 200,
    data: { lists: [] },
  }));
  assert.deepEqual((await first).data.lists, []);
  assert.equal(pendingRequests.value, 0);
});

test("开发模式账号、问题库和项目列表使用一致响应结构", async () => {
  const cache = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => cache.get(key) ?? null,
      setItem: (key, value) => cache.set(key, value),
      removeItem: (key) => cache.delete(key),
    },
  });
  const credentials = {
    username: "testuser",
    password: randomUUID().slice(0, 16),
  };
  assert.equal((await account.getAccount()).data.user, null);
  const registered = await account.registerAccount(credentials);
  assert.equal(registered.code, 200);
  await assert.rejects(account.registerAccount(credentials));
  await account.logoutAccount();
  currentUser.value = (await account.loginAccount(credentials)).data.user;
  assert.deepEqual(currentUser.value, registered.data.user);
  const { getProjects } = await import("../src/apis/monitor.js");
  const { getArticleList } = await import("../src/apis/content.js");
  const { getOptimizationResults } = await import("../src/apis/results.js");
  const { getOptimizeProjectList } = await import("../src/apis/optimization.js");
  for (const response of [
    await getProjects(currentUser.value.id),
    await getProjectList(),
    await getArticleList(),
    await getOptimizationResults(),
    await getOptimizeProjectList(),
  ]) {
    assert.equal(response.code, 200);
    assert.ok(Array.isArray(response.data.lists));
  }
  assert.equal((await account.logoutAccount()).data.user, null);
});
