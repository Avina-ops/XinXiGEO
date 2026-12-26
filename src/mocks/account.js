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

const publicUser = (account) => {
  if (!account) return null;
  return {
    id: account.id,
    username: account.username,
  };
};

/**
 * 模拟登录和注册共用本地会话。首次进入时创建用户，不保存密码。
 * @param {{username: string, password: string}} data 手机号和密码。
 * @returns {Promise<Object>} 接口响应。
 */
export const loginMockAccount = async (data) => {
  const username = data?.username?.trim();
  if (!username || !data.password) {
    throw new Error("请输入手机号和密码");
  }

  const accounts = readAccounts();
  let account = accounts.find((item) => item?.username === username);
  if (!account) {
    account = {
      id: Date.now(),
      username,
    };
    writeAccounts([...accounts, account]);
  }

  localStorage.setItem(sessionKey, String(account.id));
  return { user: publicUser(account) };
};

export const registerMockAccount = loginMockAccount;

/**
 * 模拟退出登录，清除本地会话。
 * @returns {Promise<Object>} 接口响应。
 */
export const logoutMockAccount = () => {
  localStorage.removeItem(sessionKey);
  return Promise.resolve({ user: null });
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
