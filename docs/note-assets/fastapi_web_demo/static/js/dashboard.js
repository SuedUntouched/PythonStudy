// ============================================================================
// 仪表盘前端逻辑：轮询接口 + 更新 DOM + 表单提交
// 只使用原生 JavaScript，不依赖任何框架
// ============================================================================

// 把常用 DOM 查询封装一下，写起来短一点
const $ = (selector) => document.querySelector(selector);

// 缓存需要频繁更新的元素，避免每次都查询 DOM
const setpointInput = $("#setpoint");
const messageEl = $("#message");
const historyBody = $("#history-body");
const alarmPill = $("#alarm-pill");

/**
 * 统一的 fetch 封装：
 *  - 自动解析 JSON；
 *  - HTTP 状态码非 2xx 时抛出异常，交给调用方 catch。
 */
async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof data.detail === "string"
      ? data.detail
      : JSON.stringify(data.detail ?? data);
    throw new Error(`HTTP ${response.status}: ${detail}`);
  }
  return data;
}

/** 把 /api/status 的数据渲染到三张卡片和顶部状态条 */
function renderStatus(data) {
  data.devices.forEach((device) => {
    const card = document.getElementById(`card-${device.key}`);
    const valueEl = document.getElementById(`value-${device.key}`);
    const badgeEl = document.getElementById(`status-${device.key}`);

    // data-status 控制卡片顶部色条和徽标颜色（见 CSS）
    card.dataset.status = device.status;
    valueEl.textContent = device.value;
    badgeEl.textContent = device.status === "normal" ? "正常" : "告警";
  });

  // 最后更新时间
  $("#updated").textContent = data.time;

  // 顶部总体状态：有任一设备告警就变红
  alarmPill.textContent = data.alarm ? "● 存在告警" : "● 运行正常";
  alarmPill.classList.toggle("pill--alarm", data.alarm);

  // 如果用户没有正在输入，就把设定值同步为服务端当前值
  if (document.activeElement !== setpointInput) {
    setpointInput.value = data.setpoint;
  }
}

/** 渲染历史数据表格 */
function renderHistory(rows) {
  if (!rows.length) {
    historyBody.innerHTML =
      '<tr><td colspan="4" class="empty">暂无数据，等待后台采集…</td></tr>';
    return;
  }

  // map + join 是拼接表格最常用的写法
  historyBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${row.time}</td>
      <td>${row.temperature}</td>
      <td>${row.pressure}</td>
      <td>${row.speed}</td>
    </tr>
  `).join("");
}

/** 拉取当前状态 */
async function loadStatus() {
  try {
    const data = await fetchJSON("/api/status");
    renderStatus(data);
  } catch (error) {
    console.error("加载状态失败:", error);
    $("#updated").textContent = "连接失败";
  }
}

/** 拉取历史数据（最近 10 条） */
async function loadHistory() {
  try {
    const rows = await fetchJSON("/api/history?limit=10");
    renderHistory(rows);
  } catch (error) {
    console.error("加载历史失败:", error);
  }
}

// ---------------------------------------------------------------------------
// 表单提交：POST /api/setpoint
// ---------------------------------------------------------------------------
$("#setpoint-form").addEventListener("submit", async (event) => {
  // 阻止表单默认的整页刷新行为
  event.preventDefault();

  const value = Number(setpointInput.value);
  messageEl.textContent = "下发中…";
  messageEl.classList.remove("form__msg--error");

  try {
    const data = await fetchJSON("/api/setpoint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
    messageEl.textContent = data.message;
    await loadStatus();          // 立刻刷新一次，看到最新设定值
  } catch (error) {
    messageEl.textContent = `下发失败：${error.message}`;
    messageEl.classList.add("form__msg--error");
  }
});

// ---------------------------------------------------------------------------
// 首次加载 + 定时轮询
// ---------------------------------------------------------------------------
loadStatus();
loadHistory();

setInterval(loadStatus, 2000);    // 每 2 秒刷新状态
setInterval(loadHistory, 5000);   // 每 5 秒刷新历史
