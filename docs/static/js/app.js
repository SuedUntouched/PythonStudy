(() => {
  "use strict";

  // 移动端导航
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  toggle?.addEventListener("click", () => nav?.classList.toggle("is-open"));

  // 简单学习账号：账号与密码哈希保存在当前浏览器
  const AUTH_KEY = "pystudy.auth.v1";
  const USERS_KEY = "pystudy.users.v1";
  const authModal = document.getElementById("auth-modal");
  const authForm = document.getElementById("auth-form");
  const authUsername = document.getElementById("auth-username");
  const authPassword = document.getElementById("auth-password");
  const authError = document.getElementById("auth-error");
  const loginEntry = document.getElementById("login-entry");
  const logoutEntry = document.getElementById("logout-entry");
  const accountChip = document.getElementById("account-chip");
  const accountName = document.getElementById("account-name");

  function currentUser() {
    try { return localStorage.getItem(AUTH_KEY) || ""; } catch (e) { return ""; }
  }

  function readUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || "{}") || {}; } catch (e) { return {}; }
  }

  function writeUsers(users) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (e) { /* 忽略本地存储错误 */ }
  }

  async function hashPassword(text) {
    if (window.crypto?.subtle && window.TextEncoder) {
      const data = new TextEncoder().encode(text);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(text)));
  }

  function refreshAccount() {
    const user = currentUser();
    if (accountChip && accountName) {
      accountChip.hidden = !user;
      if (user) accountName.textContent = user;
    }
    if (loginEntry) loginEntry.hidden = Boolean(user);
  }

  function openAuth() {
    if (!authModal) return;
    authModal.hidden = false;
    if (authError) authError.textContent = "";
    setTimeout(() => authUsername?.focus(), 0);
  }

  function closeAuth() {
    if (authModal) authModal.hidden = true;
    if (authError) authError.textContent = "";
  }

  function notifyAuthChange() {
    window.dispatchEvent(new CustomEvent("pystudy:auth", { detail: { user: currentUser() } }));
    refreshAccount();
  }

  loginEntry?.addEventListener("click", openAuth);
  document.querySelectorAll("[data-login-open]").forEach((btn) => btn.addEventListener("click", openAuth));
  document.querySelectorAll("[data-auth-close]").forEach((btn) => btn.addEventListener("click", closeAuth));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModal && !authModal.hidden) closeAuth();
  });

  authForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const username = (authUsername?.value || "").trim();
    const password = authPassword?.value || "";
    if (!username) { if (authError) authError.textContent = "请输入用户名"; return; }
    if (!/^[A-Za-z0-9_\u4e00-\u9fa5-]{1,32}$/.test(username)) {
      if (authError) authError.textContent = "用户名只允许字母、数字、下划线、短横线或中文";
      return;
    }
    if (password.length < 4) { if (authError) authError.textContent = "密码至少 4 位"; return; }
    const users = readUsers();
    const digest = await hashPassword(password);
    if (users[username] && users[username] !== digest) {
      if (authError) authError.textContent = "密码错误，请检查用户名或密码";
      return;
    }
    if (!users[username]) {
      users[username] = digest;
      writeUsers(users);
    }
    try { localStorage.setItem(AUTH_KEY, username); } catch (e) { /* 忽略 */ }
    closeAuth();
    notifyAuthChange();
  });

  logoutEntry?.addEventListener("click", () => {
    try { localStorage.removeItem(AUTH_KEY); } catch (e) { /* 忽略 */ }
    notifyAuthChange();
  });

  window.PYSTUDY_AUTH = { getUser: currentUser };
  refreshAccount();

  // 首页笔记筛选
  const chips = [...document.querySelectorAll("[data-note-filter]")];
  const cards = [...document.querySelectorAll(".note-card[data-category]")];
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.dataset.noteFilter;
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      cards.forEach((card) => {
        card.classList.toggle("is-hidden", value !== "all" && card.dataset.category !== value);
      });
    });
  });

  // 给 Markdown 代码块加复制按钮
  document.querySelectorAll(".markdown-body pre").forEach((pre) => {
    pre.style.position = "relative";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code";
    btn.textContent = "复制";
    btn.addEventListener("click", async () => {
      const code = pre.querySelector("code")?.innerText ?? pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = "已复制";
        setTimeout(() => (btn.textContent = "复制"), 1200);
      } catch {
        btn.textContent = "复制失败";
      }
    });
    pre.appendChild(btn);
  });

  // 页面内锚点平滑滚动（保留浏览器默认行为时也不冲突）
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", () => nav?.classList.remove("is-open"));
  });
})();
