import request from "../utils/request.js";

export const getAccount = () => {
  return request({ url: "/api/auth/me", method: "get" });
};

export const loginAccount = (data) => {
  return request({ url: "/api/auth/login", method: "post", data });
};

export const registerAccount = (data) => {
  return request({ url: "/api/auth/register", method: "post", data });
};

export const logoutAccount = () => {
  return request({ url: "/api/auth/logout", method: "post", data: {} });
};
