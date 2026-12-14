const accountKey = "xinxi-geo-accounts-v1";
const sessionKey = "xinxi-geo-session-v1";

/**
 * 读取本地账号列表，缓存缺失或损坏时按空列表处理。
 * @returns {Array<Object>} 账号记录。
 */
const readAccounts = () => {
  try {
    const rows = JSON.parse(localStorage.getItem(accountKey) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
};

const writeAccounts = (accounts) => {
  localStorage.setItem(accountKey, JSON.stringify(accounts));
};

const randomHex = (size) => {
  return Array.from(crypto.getRandomValues(new Uint8Array(size)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

/**
 * 对密码加盐后取 SHA-256，避免本地明文保存。
 * @param {string} password 原始密码。
 * @param {string} salt 盐值。
 * @returns {Promise<string>} 十六进制摘要。
 */
const hashPassword = async (password, salt) => {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

const normalizeCredential = (data) => {
  const username =
    typeof data?.username === "string" ? data.username.trim() : "";
  const password = typeof data?.password === "string" ? data.password : "";
  if (
    !username ||
    username.length > 40 ||
    password.length < 8 ||
    password.length > 128
  ) {
    throw new Error("用户名限 1 至 40 个字符，密码限 8 至 128 个字符");
  }
  return { username, password };
};

const publicUser = (account) => {
  return account ? { id: account.id, username: account.username } : null;
};

/**
 * 模拟注册并直接登录，账号信息保存在浏览器本地。
 * @param {{username: string, password: string}} data 注册表单。
 * @returns {Promise<Object>} 接口响应。
 */
export const registerMockAccount = async (data) => {
  const { username, password } = normalizeCredential(data);
  const accounts = readAccounts();
  if (accounts.some((item) => item.username === username))
    throw new Error("用户名已存在");
  const salt = randomHex(16);
  const account = {
    id: Date.now(),
    username,
    salt,
    passwordHash: await hashPassword(password, salt),
  };
  writeAccounts([...accounts, account]);
  localStorage.setItem(sessionKey, String(account.id));
  return { user: publicUser(account) };
};

/**
 * 模拟登录，校验成功后写入本地会话。
 * @param {{username: string, password: string}} data 登录表单。
 * @returns {Promise<Object>} 接口响应。
 */
export const loginMockAccount = async (data) => {
  const { username, password } = normalizeCredential(data);
  const account = readAccounts().find((item) => item.username === username);
  if (
    !account ||
    (await hashPassword(password, account.salt)) !== account.passwordHash
  ) {
    throw new Error("用户名或密码错误");
  }
  localStorage.setItem(sessionKey, String(account.id));
  return { user: publicUser(account) };
};

/**
 * 模拟退出登录，清除本地会话。
 * @returns {Promise<Object>} 接口响应。
 */
export const logoutMockAccount = () => {
  localStorage.removeItem(sessionKey);
  return Promise.resolve({ code: 200, user: null });
};

/**
 * 读取当前登录用户，会话失效或账号已被删除时返回 null。
 * @returns {Promise<Object>} 接口响应。
 */
export const getMockAccount = () => {
  const id = Number(localStorage.getItem(sessionKey));
  const account = readAccounts().find((item) => item.id === id);
  if (!account) localStorage.removeItem(sessionKey);
  return Promise.resolve({ user: publicUser(account) });
};
