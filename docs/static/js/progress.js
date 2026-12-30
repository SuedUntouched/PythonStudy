(function () {
  const LEVELS = [0, 30, 70, 100];
  const LABELS = ["一窍不通", "初窥门径", "炉火纯青", "登堂入室"];
  const groups = Array.from(document.querySelectorAll(".progress-group"));
  const subCards = Array.from(document.querySelectorAll(".progress-submodule"));
  const rankDataEl = document.getElementById("rank-data");
  const ranks = rankDataEl ? JSON.parse(rankDataEl.textContent) : [];
  const radarDataEl = document.getElementById("radar-data");
  const radarData = radarDataEl ? JSON.parse(radarDataEl.textContent) : { labels: [], student: [], master: [] };
  const defaultsEl = document.getElementById("default-progress");
  const defaults = defaultsEl ? JSON.parse(defaultsEl.textContent) : {};
  const loginHint = document.getElementById("progress-login-hint");

  function authUser() {
    return (window.PYSTUDY_AUTH && window.PYSTUDY_AUTH.getUser && window.PYSTUDY_AUTH.getUser()) || "";
  }

  function storageKey() {
    const user = authUser();
    return user ? `pystudy.progress.v1:${user}` : "pystudy.progress.v1";
  }

  function loadState() {
    const key = storageKey();
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { raw = null; }
    // 旧版游客进度在首次登录时迁移到该用户，避免升级后丢失。
    if (raw === null && authUser()) {
      try {
        const legacy = localStorage.getItem("pystudy.progress.v1");
        if (legacy !== null) {
          raw = legacy;
          localStorage.setItem(key, legacy);
        }
      } catch (e) { /* 忽略 */ }
    }
    if (raw === null) return { ...defaults };
    try {
      const saved = JSON.parse(raw) || {};
      return Object.keys(saved).length ? { ...defaults, ...saved } : {};
    } catch (e) {
      return { ...defaults };
    }
  }

  let state = loadState();

  const scoreValue = document.getElementById("score-value");
  const scoreRing = document.getElementById("score-ring");
  const progressBar = document.getElementById("progress-bar");
  const progressSummary = document.getElementById("progress-summary");
  const rankIcon = document.getElementById("rank-icon");
  const rankName = document.getElementById("rank-name");
  const rankNext = document.getElementById("rank-next");
  const radarChart = document.getElementById("radar-chart");

  function levelOf(id) {
    const value = state[id];
    return Number.isInteger(value) && value >= 0 && value <= 3 ? value : 0;
  }

  function save() {
    try { localStorage.setItem(storageKey(), JSON.stringify(state)); } catch (e) { /* localStorage 被禁用 */ }
  }

  function rankFor(score) {
    let current = ranks[0] || { name: "Python 青铜", icon: "🥉", score: 0 };
    for (const rank of ranks) if (score >= rank.score) current = rank;
    return current;
  }

  function nextRankFor(score) {
    return ranks.find((rank) => rank.score > score) || null;
  }

  function escapeXml(value) {
    return String(value).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  }

  function radarPoint(cx, cy, r, index, value) {
    const total = radarData.labels.length || 7;
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
    const radius = r * (Math.max(0, Math.min(100, value)) / 100);
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  }

  function radarPoints(values, cx, cy, r) {
    return values.map((value, index) => radarPoint(cx, cy, r, index, value).join(",")).join(" ");
  }

  function renderRadar(groupScores) {
    if (!radarChart || !radarData.labels || !radarData.labels.length) return;
    const labels = radarData.labels;
    const current = groupScores && groupScores.length ? groupScores : labels.map((_, index) => {
      const group = groups[index];
      const cards = group ? Array.from(group.querySelectorAll(".progress-submodule")) : [];
      if (!cards.length) return 0;
      return cards.reduce((sum, card) => sum + LEVELS[levelOf(card.dataset.module)], 0) / cards.length;
    });
    const cx = 230, cy = 188, radius = 132;
    const rings = [25, 50, 75, 100].map((pct) => {
      const pts = labels.map((_, index) => radarPoint(cx, cy, radius, index, pct).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,184,210,.18)" stroke-width="1"/>`;
    }).join("");
    const axes = labels.map((_, index) => {
      const [x, y] = radarPoint(cx, cy, radius, index, 100);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,184,210,.16)" stroke-width="1"/>`;
    }).join("");
    const baseline = (values, cls) => `<polygon points="${radarPoints(values, cx, cy, radius)}" class="radar-poly ${cls}"/>`;
    const labelsSvg = labels.map((label, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / labels.length;
      const x = cx + Math.cos(angle) * (radius + 24);
      const y = cy + Math.sin(angle) * (radius + 24);
      const anchor = Math.abs(x - cx) < 8 ? "middle" : (x > cx ? "start" : "end");
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" class="radar-label">${escapeXml(label)}</text>`;
    }).join("");
    const currentLabels = current.map((value, index) => {
      const [x, y] = radarPoint(cx, cy, radius + 9, index, value);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="radar-value">${Math.round(value)}</text>`;
    }).join("");
    radarChart.innerHTML = `<svg viewBox="0 0 460 390" role="img" aria-label="能力雷达图">
      <title>我的当前水平、普通学生基线和行业大师基线</title>
      ${rings}${axes}${labelsSvg}
      ${baseline(radarData.student || [], "radar-student")}
      ${baseline(radarData.master || [], "radar-master")}
      ${baseline(current, "radar-current")}
      ${currentLabels}
    </svg>`;
  }

  function render() {
    let score = 0;
    let started = 0;
    const groupScores = [];

    groups.forEach((group) => {
      const credit = Number(group.dataset.credit) || 0;
      const cards = Array.from(group.querySelectorAll(".progress-submodule"));
      let groupSum = 0;
      cards.forEach((card) => {
        const id = card.dataset.module;
        const level = levelOf(id);
        const buttons = card.querySelectorAll("[data-level]");
        const stateEl = card.querySelector(".progress-state");
        buttons.forEach((button) => button.classList.toggle("is-active", Number(button.dataset.level) === level));
        card.classList.toggle("is-started", level > 0);
        card.classList.toggle("is-maxed", level === 3);
        if (stateEl) {
          stateEl.textContent = Object.prototype.hasOwnProperty.call(state, id) ? LABELS[level] : "未开始";
        }
        if (level > 0) started += 1;
        groupSum += LEVELS[level];
      });
      const avg = cards.length ? groupSum / cards.length : 0;
      groupScores.push(avg);
      score += credit * avg / 100;
      const groupScoreEl = group.querySelector("[data-group-score]");
      if (groupScoreEl) groupScoreEl.textContent = (credit * avg / 100).toFixed(1);
    });

    score = Math.round(score * 10) / 10;
    const rank = rankFor(score);
    const next = nextRankFor(score);
    if (scoreValue) scoreValue.textContent = score.toFixed(1);
    if (scoreRing) scoreRing.style.setProperty("--pct", String(score));
    if (progressBar) progressBar.style.width = `${Math.min(score, 100)}%`;
    if (progressSummary) progressSummary.textContent = `${started} / ${subCards.length} 个小模块开始学习`;
    if (rankIcon) rankIcon.textContent = rank.icon || "🥉";
    if (rankName) rankName.textContent = rank.name || "Python 青铜";
    if (rankNext) {
      rankNext.textContent = next
        ? `再得 ${(next.score - score).toFixed(1)} 分升${next.name.replace("Python ", "")}`
        : "已达到最高等级";
    }
    document.querySelectorAll(".rank-item").forEach((item) => {
      item.classList.toggle("is-current", Number(item.dataset.rankScore) === rank.score);
    });
    renderRadar(groupScores);
  }

  subCards.forEach((card) => {
    const id = card.dataset.module;
    card.querySelectorAll("[data-level]").forEach((button) => {
      button.addEventListener("click", () => {
        state[id] = Number(button.dataset.level);
        save();
        render();
      });
    });
  });

  const reset = document.getElementById("progress-reset");
  if (reset) {
    reset.addEventListener("click", () => {
      if (!window.confirm("确定把全部学习进度清零吗？")) return;
      state = {};
      save();
      render();
    });
  }

  function refreshLoginHint() {
    if (loginHint) loginHint.hidden = Boolean(authUser());
  }

  window.addEventListener("pystudy:auth", () => {
    state = loadState();
    render();
    refreshLoginHint();
  });

  refreshLoginHint();
  render();
})();
