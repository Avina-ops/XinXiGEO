import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const lifetime = 7 * 24 * 60 * 60;
const cookieName = "xinxi_geo_session";
const digest = (value) => createHash("sha256").update(value).digest("hex");

async function install(server) {
  const { DatabaseSync } = await import("node:sqlite");
  // 数据库放在用户目录，开发服务器不会将其作为静态资源提供。
  const dir = process.env.XINXI_GEO_DATA_DIR || join(homedir(), ".xinxi-geo");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "accounts.sqlite"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE,
      salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
      expires INTEGER NOT NULL
    );
  `);
  server.httpServer?.once("close", () => db.close());
  server.middlewares.use("/api/auth", async (req, res) => {
    const reply = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify(data));
    };
    try {
      const token = (req.headers.cookie || "").split("; ").find((c) =>
        c.startsWith(cookieName + "="))?.slice(cookieName.length + 1) || "";
      const tokenHash = digest(token);
      const path = req.url.split("?")[0];
      if (req.method === "GET" && path === "/me") {
        const user = db.prepare("SELECT u.id, u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?")
          .get(tokenHash, Date.now());
        return reply(200, { user: user || null });
      }
      if (req.method !== "POST" || !["/register", "/login", "/logout"].includes(path)) {
        return reply(404, { message: "接口不存在" });
      }
      if (!req.headers["content-type"]?.startsWith("application/json") ||
        (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) {
        return reply(403, { message: "请求来源无效" });
      }
      const setCookie = (value, seconds) => res.setHeader("Set-Cookie",
        `${cookieName}=${value}; HttpOnly; SameSite=Strict; Path=/api/auth; Max-Age=${seconds}`);
      if (path === "/logout") {
        db.prepare("DELETE FROM sessions WHERE token_hash=?").run(tokenHash);
        setCookie("", 0);
        return reply(200, { user: null });
      }
      let body = "";
      for await (const chunk of req) {
        if (Buffer.byteLength(body) + chunk.length > 4096) return reply(413, { message: "表单过长" });
        body += chunk;
      }
      let form;
      try { form = JSON.parse(body); } catch { return reply(400, { message: "表单格式错误" }); }
      const username = typeof form?.username === "string" ? form.username.trim() : "";
      const password = form?.password;
      if (!username || username.length > 40 || typeof password !== "string" || password.length < 8 || password.length > 128) {
        return reply(400, { message: "用户名限 1 至 40 个字符，密码限 8 至 128 个字符" });
      }
      let user;
      if (path === "/register") {
        const salt = randomBytes(16).toString("hex");
        const key = await deriveKey(password, salt, 64);
        const result = db.prepare("INSERT INTO users(username,salt,password_hash) VALUES(?,?,?) ON CONFLICT(username) DO NOTHING")
          .run(username, salt, key.toString("hex"));
        if (!result.changes) return reply(409, { message: "用户名已存在" });
        user = { id: Number(result.lastInsertRowid), username };
      } else {
        const row = db.prepare("SELECT * FROM users WHERE username=?").get(username);
        const key = await deriveKey(password, row?.salt || "unknown-user", 64);
        if (!row || !timingSafeEqual(key, Buffer.from(row.password_hash, "hex"))) {
          return reply(401, { message: "用户名或密码错误" });
        }
        user = { id: row.id, username: row.username };
      }
      const next = randomBytes(32).toString("hex");
      db.prepare("DELETE FROM sessions WHERE token_hash=? OR expires<=?").run(tokenHash, Date.now());
      db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(digest(next), user.id, Date.now() + lifetime * 1000);
      setCookie(next, lifetime);
      return reply(200, { user });
    } catch {
      reply(500, { message: "本地账号服务暂时不可用" });
    }
  });
}

export default function localAuth() {
  return { name: "local-sqlite-auth", configureServer: install, configurePreviewServer: install };
}
