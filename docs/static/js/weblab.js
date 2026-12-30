(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

  // ---------------------------------------------------------------- tabs
  const tabs = $$(".lab-tab");
  const panels = $$(".lab-panel");
  const initialized = new Set();

  function activateLab(name) {
    if (name === "journey") { window.location.href = "/request-journey"; return; }
    if (name === "task") { window.location.href = "/request-task"; return; }
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.lab === name));
    panels.forEach((p) => p.classList.toggle("is-active", p.dataset.labPanel === name));
    if (name === "echarts" && !initialized.has("echarts")) {
      initChart();
      initialized.add("echarts");
    }
    if (name === "workshop") {
      const frame = $("#workshop-frame");
      if (frame && !frame.getAttribute("src")) frame.src = frame.dataset.src;
    }
    initialized.add(name);
  }
  tabs.forEach((tab) => tab.addEventListener("click", () => activateLab(tab.dataset.lab)));

  // ---------------------------------------------------------------- HTML lab
  const htmlSample = `<section class="demo-card">
  <h2>HTML 结构实验室</h2>
  <p>左边改标签和属性，右边马上渲染。</p>
  <ul>
    <li>标签决定内容类型</li>
    <li>属性补充信息</li>
  </ul>
</section>`;

  const htmlFrame = $("#html-frame");
  const htmlCode = $("#html-code");
  const htmlPreviewDoc = (body) => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 22px; background: #f8fafc; color: #0f172a; font-family: "Segoe UI","Microsoft YaHei",sans-serif; line-height: 1.7; }
    .demo-card { padding: 18px; border: 1px solid #dbe5ee; border-radius: 14px; background: #fff; box-shadow: 0 8px 24px rgba(15,23,42,.06); }
    h1,h2,h3 { margin: 0 0 10px; color: #0f766e; }
    p { margin: 8px 0; color: #475569; }
    ul { margin: 8px 0; padding-left: 22px; color: #334155; }
    a { color: #0f766e; }
    button { padding: 8px 13px; border: 0; border-radius: 7px; background: #0f766e; color: #fff; cursor: pointer; }
    img { max-width: 100%; border-radius: 8px; }
    .demo-item { padding: 10px; border: 1px solid #e2e8f0; border-radius: 7px; margin: 8px 0; }
    .highlight { color: #b45309; font-weight: 700; }
  </style></head><body>${body}</body></html>`;

  function renderHtml() {
    if (!htmlFrame || !htmlCode) return;
    htmlFrame.srcdoc = htmlPreviewDoc(htmlCode.value);
  }
  htmlCode?.addEventListener("input", renderHtml);
  $("#html-reset")?.addEventListener("click", () => {
    htmlCode.value = htmlSample;
    renderHtml();
  });

  function buildSnippet(tag, text, attrName, attrValue) {
    const value = escapeHtml(text || "");
    let snippet = "";
    if (tag === "img") {
      const src = attrValue || "https://placehold.co/260x120/0f766e/ffffff?text=HTML";
      snippet = `<img src="${escapeHtml(src)}" alt="${value || "示例图片"}">`;
    } else if (tag === "a") {
      const href = attrValue || "https://developer.mozilla.org/zh-CN/docs/Web/HTML";
      snippet = `<a href="${escapeHtml(href)}">${value || "链接文字"}</a>`;
    } else if (tag === "ul") {
      snippet = `<ul><li>${value || "列表项 1"}</li><li>列表项 2</li></ul>`;
    } else if (tag === "button") {
      snippet = `<button type="button">${value || "按钮"}</button>`;
    } else {
      snippet = `<${tag}>${value || "新元素"}</${tag}>`;
    }
    if (attrName && !["src", "href"].includes(attrName)) {
      snippet = snippet.replace(`<${tag}`, `<${tag} ${attrName}="${escapeHtml(attrValue || "")}"`);
    }
    return snippet;
  }

  $("#html-add")?.addEventListener("click", () => {
    const tag = $("#html-tag")?.value || "p";
    const text = $("#html-text")?.value || "";
    const attrName = ($("#html-attr-name")?.value || "").trim();
    const attrValue = $("#html-attr-value")?.value || "";
    const snippet = buildSnippet(tag, text, attrName, attrValue);
    const close = "</section>";
    htmlCode.value = htmlCode.value.includes(close)
      ? htmlCode.value.replace(close, `${snippet}\n${close}`)
      : htmlCode.value + "\n" + snippet;
    renderHtml();
  });

  // ---------------------------------------------------------------- box model
  const boxState = { width: 180, padding: 16, border: 2, margin: 12, borderBox: true };
  const boxFrame = $("#box-frame");
  const boxCode = $("#box-code");
  const boxReadout = $("#box-readout");

  function renderBox() {
    boxState.width = Number($("#box-width")?.value || 180);
    boxState.padding = Number($("#box-padding")?.value || 16);
    boxState.border = Number($("#box-border")?.value || 2);
    boxState.margin = Number($("#box-margin")?.value || 12);
    boxState.borderBox = Boolean($("#box-border-box")?.checked);
    ["width", "padding", "border", "margin"].forEach((key) => {
      const el = $(`#box-${key}-value`);
      if (el) el.textContent = boxState[key];
    });
    const css = `.box {
  box-sizing: ${boxState.borderBox ? "border-box" : "content-box"};
  width: ${boxState.width}px;
  padding: ${boxState.padding}px;
  border: ${boxState.border}px solid #0f766e;
  margin: ${boxState.margin}px;
  background: #ccfbf1;
  color: #134e4a;
}`;
    if (boxCode) boxCode.value = css;
    if (boxFrame) boxFrame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>
      body { margin: 0; padding: 18px; background: #f8fafc; font-family: "Segoe UI","Microsoft YaHei",sans-serif; color: #334155; }
      .ruler { height: 8px; background: repeating-linear-gradient(90deg,#cbd5e1 0 1px,transparent 1px 10px); margin: 0 0 8px; }
      .box { ${css.replace(".box {", "").replace(/}$/, "")} }
      .box p { margin: 0; font-weight: 700; }
      .note { margin-top: 10px; color: #64748b; font-size: 12px; }
    </style></head><body><div class="ruler"></div><div class="box"><p>content</p><p>width: ${boxState.width}px</p></div><p class="note">背景从 content 延伸过 padding，到 border 为止；margin 在边框外。</p></body></html>`;
    const total = boxState.borderBox
      ? boxState.width
      : boxState.width + boxState.padding * 2 + boxState.border * 2;
    const content = boxState.borderBox
      ? boxState.width - boxState.padding * 2 - boxState.border * 2
      : boxState.width;
    if (boxReadout) {
      boxReadout.innerHTML = `box-sizing: <b>${boxState.borderBox ? "border-box" : "content-box"}</b><br>` +
        `声明 width: ${boxState.width}px<br>实际内容宽: ${content}px<br>盒子总宽: ${total}px<br>` +
        `总宽 = width ${boxState.borderBox ? "" : "+ padding×2 + border×2"}`;
    }
  }
  $("#box-width")?.addEventListener("input", renderBox);
  $("#box-padding")?.addEventListener("input", renderBox);
  $("#box-border")?.addEventListener("input", renderBox);
  $("#box-margin")?.addEventListener("input", renderBox);
  $("#box-border-box")?.addEventListener("change", renderBox);

  // ---------------------------------------------------------------- layout lab
  const layoutFrame = $("#layout-frame");
  const layoutCode = $("#layout-code");
  const children = ["A", "B", "C", "D", "E"];

  function renderLayout() {
    const display = $("#layout-display")?.value || "flex";
    const direction = $("#layout-direction")?.value || "row";
    const justify = $("#layout-justify")?.value || "flex-start";
    const align = $("#layout-align")?.value || "stretch";
    const wrap = $("#layout-wrap")?.value || "wrap";
    const gap = Number($("#layout-gap")?.value || 10);
    const columns = Number($("#layout-columns")?.value || 3);
    $("#layout-gap-value").textContent = gap;
    let containerCss = `display: ${display}; gap: ${gap}px;`;
    if (display === "flex") containerCss += ` flex-direction: ${direction}; flex-wrap: ${wrap}; justify-content: ${justify}; align-items: ${align};`;
    if (display === "grid") containerCss += ` grid-template-columns: repeat(${columns}, minmax(0, 1fr));`;
    const childCss = display === "inline-block"
      ? "display: inline-block; width: 90px; margin: 4px; vertical-align: top;"
      : "padding: 15px 10px;";
    const css = `.parent {
  ${containerCss.replace(/; /g, ";\n  ")}
  padding: 16px;
  border: 1px solid #99f6e4;
  border-radius: 10px;
  background: #f0fdfa;
}
.child {
  ${childCss}
  border: 1px solid #5eead4;
  border-radius: 7px;
  background: #ccfbf1;
  color: #115e59;
  text-align: center;
  font-weight: 700;
}`;
    if (layoutCode) layoutCode.value = css;
    if (layoutFrame) layoutFrame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>
      body { margin: 0; padding: 18px; background: #f8fafc; font-family: "Segoe UI","Microsoft YaHei",sans-serif; }
      ${css}
      .note { margin-top: 10px; color: #64748b; font-size: 12px; }
    </style></head><body><div class="parent">${children.map((x) => `<div class="child">${x}</div>`).join("")}</div><p class="note">display: ${display} · gap: ${gap}px</p></body></html>`;
  }
  ["layout-display", "layout-direction", "layout-wrap", "layout-justify", "layout-align", "layout-gap", "layout-columns"].forEach((id) => {
    $(`#${id}`)?.addEventListener("input", renderLayout);
    $(`#${id}`)?.addEventListener("change", renderLayout);
  });
  $("#layout-run")?.addEventListener("click", renderLayout);
  $("#layout-flex")?.addEventListener("click", () => {
    $("#layout-display").value = "flex";
    $("#layout-direction").value = "row";
    $("#layout-justify").value = "space-between";
    $("#layout-align").value = "center";
    renderLayout();
  });
  $("#layout-grid")?.addEventListener("click", () => {
    $("#layout-display").value = "grid";
    $("#layout-columns").value = "3";
    $("#layout-gap").value = "14";
    renderLayout();
  });

  // ---------------------------------------------------------------- JS lab
  let jsCount = 0;
  function jsLog(text) {
    const el = $("#js-console");
    if (el) el.textContent += `\n${text}`;
  }
  $("#js-hello")?.addEventListener("click", () => {
    const name = $("#js-name")?.value.trim() || "PythonStudy";
    $("#js-title").textContent = `你好，${name}！`;
    $("#js-message").textContent = "textContent 修改了标题，事件监听器捕获了 click。";
    jsLog(`[click] greeting -> ${name}`);
  });
  $("#js-count")?.addEventListener("click", () => {
    jsCount += 1;
    $("#js-count-value").textContent = jsCount;
    jsLog(`[counter] count = ${jsCount}`);
  });
  $("#js-clear")?.addEventListener("click", () => {
    $("#js-title").textContent = "你好，JavaScript";
    $("#js-message").textContent = "在下面输入名字，再点击按钮。";
    $("#js-console").textContent = "// 事件会写在这里";
    jsCount = 0;
    $("#js-count-value").textContent = "0";
  });
  $("#js-color")?.addEventListener("change", () => {
    $("#js-title").style.color = $("#js-color").value;
    jsLog(`[style] color = ${$("#js-color").value}`);
  });

  // ---------------------------------------------------------------- async
  const asyncNodes = $$(".async-node");
  const asyncPills = $$(".promise-pill");
  function setAsyncNode(name) {
    asyncNodes.forEach((n) => n.classList.toggle("is-active", n.dataset.node === name));
  }
  function setPromise(state) {
    asyncPills.forEach((p) => p.classList.toggle("is-active", p.dataset.promise === state));
  }
  $("#async-send")?.addEventListener("click", async () => {
    const method = $("#async-method").value;
    const endpoint = $("#async-endpoint").value;
    const bodyText = $("#async-body").value;
    const output = $("#async-output");
    const stateEl = $("#async-state");
    let payload = null;
    try { payload = JSON.parse(bodyText); } catch { payload = null; }
    let url = endpoint;
    if (method === "GET" && payload?.name) url += `?name=${encodeURIComponent(payload.name)}`;
    output.textContent = "pending…";
    stateEl.textContent = "状态：pending";
    setPromise("pending");
    setAsyncNode("call");
    await new Promise((r) => setTimeout(r, 250));
    setAsyncNode("request");
    stateEl.textContent = "状态：request 已发出";
    await new Promise((r) => setTimeout(r, 250));
    setAsyncNode("server");
    try {
      const res = await fetch(url, {
        method,
        headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body: method === "POST" ? JSON.stringify(payload ?? {}) : undefined,
      });
      setAsyncNode("response");
      setPromise("fulfilled");
      stateEl.textContent = `状态：fulfilled · HTTP ${res.status}`;
      await new Promise((r) => setTimeout(r, 250));
      setAsyncNode("json");
      const data = await res.json();
      output.textContent = JSON.stringify({ status: res.status, url, data }, null, 2);
    } catch (error) {
      setPromise("rejected");
      stateEl.textContent = "状态：rejected";
      output.textContent = `请求失败：${error.message}`;
    }
  });

  // ---------------------------------------------------------------- ECharts
  let chart = null;
  function chartData(n) {
    return Array.from({ length: n }, (_, i) => Number((10 + Math.sin(i / 1.7) * 4 + i * .6).toFixed(2)));
  }
  function updateChart() {
    if (!window.echarts) {
      $("#echarts-stage").innerHTML = "<p style='color:#fda4af'>ECharts 库没有加载。</p>";
      return;
    }
    if (!chart) chart = echarts.init($("#echarts-stage"));
    const type = $("#chart-type").value;
    const title = $("#chart-title").value;
    const color = $("#chart-color").value;
    const smooth = $("#chart-smooth").checked;
    const n = Number($("#chart-points").value);
    $("#chart-points-value").textContent = n;
    const data = chartData(n);
    const x = data.map((_, i) => `T${i + 1}`);
    let option;
    if (type === "pie") {
      option = {
        title: { text: title, left: "center", textStyle: { color: "#dcebf7", fontSize: 15 } },
        tooltip: { trigger: "item" },
        color: [color, "#60a5fa", "#f5b942", "#fb7185", "#a78bfa"],
        series: [{ type: "pie", radius: ["35%", "68%"], data: data.map((v, i) => ({ name: x[i], value: v })) }],
      };
    } else if (type === "scatter") {
      option = {
        title: { text: title, left: "center", textStyle: { color: "#dcebf7", fontSize: 15 } },
        tooltip: { trigger: "item" },
        xAxis: { type: "category", data: x, axisLabel: { color: "#8ea8bd" } },
        yAxis: { type: "value", axisLabel: { color: "#8ea8bd" }, splitLine: { lineStyle: { color: "rgba(148,184,210,.12)" } } },
        series: [{ type: "scatter", symbolSize: 13, data, itemStyle: { color } }],
      };
    } else {
      option = {
        title: { text: title, left: "center", textStyle: { color: "#dcebf7", fontSize: 15 } },
        tooltip: { trigger: "axis" },
        grid: { left: 42, right: 24, top: 55, bottom: 35 },
        xAxis: { type: "category", data: x, axisLabel: { color: "#8ea8bd" }, axisLine: { lineStyle: { color: "#29465b" } } },
        yAxis: { type: "value", axisLabel: { color: "#8ea8bd" }, splitLine: { lineStyle: { color: "rgba(148,184,210,.12)" } } },
        series: [{ type, smooth, data, itemStyle: { color }, areaStyle: type === "line" ? { opacity: .08 } : undefined }],
      };
    }
    chart.setOption(option, true);
    $("#echarts-code").value = `const option = ${JSON.stringify(option, null, 2)};\nchart.setOption(option);`;
  }
  function initChart() {
    updateChart();
    window.addEventListener("resize", () => chart?.resize());
  }
  $("#chart-update")?.addEventListener("click", updateChart);
  ["chart-type", "chart-title", "chart-color", "chart-smooth", "chart-points"].forEach((id) => {
    $(`#${id}`)?.addEventListener("input", updateChart);
    $(`#${id}`)?.addEventListener("change", updateChart);
  });

  // ---------------------------------------------------------------- JSON
  $("#json-validate")?.addEventListener("click", () => {
    const el = $("#json-result");
    try {
      const obj = JSON.parse($("#json-input").value);
      el.classList.remove("is-error");
      el.textContent = JSON.stringify(obj, null, 2);
      el.textContent += `\n\n类型：${Array.isArray(obj) ? "array" : typeof obj}\n键数量：${Object.keys(obj).length}`;
    } catch (err) {
      el.classList.add("is-error");
      el.textContent = `JSON 解析失败：\n${err.message}`;
    }
  });
  $("#json-minify")?.addEventListener("click", () => {
    const el = $("#json-result");
    try {
      el.classList.remove("is-error");
      el.textContent = JSON.stringify(JSON.parse($("#json-input").value));
    } catch (err) {
      el.classList.add("is-error");
      el.textContent = err.message;
    }
  });

  // ---------------------------------------------------------------- FastAPI
  $("#api-send")?.addEventListener("click", async () => {
    const method = $("#api-method").value;
    const path = $("#api-path").value;
    const bodyText = $("#api-body").value;
    const status = $("#api-status");
    const output = $("#api-output");
    const time = $("#api-time");
    status.textContent = "status: fetching…";
    try {
      const options = { method, headers: {} };
      if (method === "POST") {
        options.headers["Content-Type"] = "application/json";
        options.body = bodyText;
      }
      const t0 = performance.now();
      const res = await fetch(path, options);
      const text = await res.text();
      const ms = Math.round(performance.now() - t0);
      let data;
      try { data = JSON.parse(text); } catch { data = text; }
      status.textContent = `status: ${res.status} ${res.statusText}`;
      time.textContent = `${ms} ms`;
      output.textContent = JSON.stringify({
        request: { method, path },
        response: { status: res.status, ok: res.ok, data },
      }, null, 2);
    } catch (err) {
      status.textContent = "status: error";
      output.textContent = `请求失败：${err.message}`;
    }
  });

  // ---------------------------------------------------------------- request journey
  const journeyStages = [
    { title: "调用 fetch()", desc: "JavaScript 调用 fetch(url)，把请求交给浏览器网络栈；此时还没有响应。", code: 'const promise = fetch("/api/weblab/hello?name=PythonStudy");\nconsole.log(promise); // Promise { <pending> }', promise: "pending", state: "pending" },
    { title: "创建 Request", desc: "fetch 把 URL、method、headers、body 等打包成一个 Request 对象。", code: 'new Request("/api/weblab/hello?name=PythonStudy", {\n  method: "GET",\n  headers: { "Accept": "application/json" }\n});', promise: "pending", state: "request" },
    { title: "进入事件循环与网络", desc: "网络请求是异步任务；JS 主线程不阻塞，继续执行后面的代码。响应回来后才进入微任务队列。", code: 'console.log("这一行会先执行");\n// 网络请求在后台进行\n// Promise 仍然是 pending', promise: "pending", state: "event-loop" },
    { title: "FastAPI 接收请求", desc: "Uvicorn 收到 HTTP 请求，FastAPI 根据 method + path 匹配路由函数。", code: '@app.get("/api/weblab/hello")\ndef hello(name: str = "PythonStudy"):\n    return {"message": f"Hello, {name}!"}', promise: "pending", state: "route" },
    { title: "Pydantic 校验参数", desc: "查询参数、路径参数和 JSON 请求体会被解析、转换、校验；类型错误会得到 422。", code: 'class Echo(BaseModel):\n    name: str = "PythonStudy"\n    n: int = 3\n\n# 请求体不符合模型 → 422', promise: "pending", state: "validate" },
    { title: "业务处理并生成响应", desc: "路由函数读取数据、查询数据库、组装 dict；FastAPI 把返回值序列化为 JSON。", code: 'return {\n  "message": f"Hello, {name}!",\n  "source": "FastAPI"\n}', promise: "pending", state: "handler" },
    { title: "浏览器收到 Response", desc: "收到状态码、响应头和响应体；fetch 的 Promise 变为 fulfilled，但 body 还需要读取。", code: 'const response = await promise;\nconsole.log(response.status); // 200\nconsole.log(response.ok);     // true', promise: "fulfilled", state: "response" },
    { title: "response.json() 解析", desc: "response.json() 也是异步操作；它把响应体文本解析成 JavaScript 对象。", code: 'const data = await response.json();\nconsole.log(data.message);', promise: "fulfilled", state: "json" },
    { title: "更新 DOM，旅程完成", desc: "把数据写进页面；如果状态码不是 2xx 或网络失败，应进入 catch 分支。", code: 'document.querySelector("#result").textContent = data.message;\n// Promise fulfilled → UI 更新', promise: "fulfilled", state: "dom" },
  ];
  let journeyStep = 0;
  let journeyTimer = null;
  const journeyTitle = $("#journey-title");
  const journeyDesc = $("#journey-desc");
  const journeyCode = $("#journey-code");
  const journeyStepEl = $("#journey-step");
  const journeyState = $("#journey-state");
  const journeyKicker = $("#journey-kicker");

  function renderJourney() {
    const s = journeyStages[journeyStep];
    journeyStepEl.textContent = `STEP ${journeyStep + 1} / ${journeyStages.length}`;
    journeyKicker.textContent = `STAGE ${String(journeyStep + 1).padStart(2, "0")}`;
    journeyTitle.textContent = s.title;
    journeyDesc.textContent = s.desc;
    journeyCode.textContent = s.code;
    journeyState.textContent = `state: ${s.state}`;
    $$(".journey-node").forEach((node) => {
      const index = Number(node.dataset.stage);
      node.classList.toggle("is-active", index === journeyStep);
      node.classList.toggle("is-done", index < journeyStep);
    });
    $$("[data-journey-promise]").forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.journeyPromise === s.promise);
    });
    $("#journey-prev").disabled = journeyStep === 0;
    $("#journey-next").disabled = journeyStep === journeyStages.length - 1;
    $("#journey-play").textContent = journeyTimer ? "■ 停止" : "▶ 自动";
  }
  function stopJourney() {
    if (journeyTimer) clearInterval(journeyTimer);
    journeyTimer = null;
    $("#journey-play").textContent = "▶ 自动";
  }
  $("#journey-next")?.addEventListener("click", () => {
    if (journeyStep < journeyStages.length - 1) { journeyStep++; renderJourney(); }
  });
  $("#journey-prev")?.addEventListener("click", () => {
    if (journeyStep > 0) { journeyStep--; renderJourney(); }
  });
  $("#journey-reset")?.addEventListener("click", () => { stopJourney(); journeyStep = 0; renderJourney(); });
  $("#journey-play")?.addEventListener("click", () => {
    if (journeyTimer) { stopJourney(); return; }
    if (journeyStep >= journeyStages.length - 1) journeyStep = 0;
    renderJourney();
    journeyTimer = setInterval(() => {
      if (journeyStep >= journeyStages.length - 1) stopJourney();
      else { journeyStep++; renderJourney(); }
    }, 1200);
    renderJourney();
  });

  // ---------------------------------------------------------------- guided task
  const taskSteps = [
    {
      title: "先放好按钮和输出容器",
      desc: "在 HTML 中写一个按钮和一个 div，按钮 id 为 load-btn，输出容器 id 为 output。",
      hint: '<button id="load-btn">加载</button>\n<div id="output"></div>',
      answer: '<button id="load-btn">加载数据</button>\n<div id="output">等待加载…</div>',
      check: (s) => /id\s*=\s*["']?load-btn["']?/.test(s) && /id\s*=\s*["']?output["']?/.test(s),
    },
    {
      title: "绑定点击事件",
      desc: "取到按钮，绑定 click 事件；先让按钮点击后输出一句话，确认事件生效。",
      hint: 'const btn = document.querySelector("#load-btn");\nbtn.addEventListener("click", () => {\n  // TODO\n});',
      answer: 'const btn = document.querySelector("#load-btn");\nconst output = document.querySelector("#output");\nbtn.addEventListener("click", () => {\n  output.textContent = "点击生效";\n});',
      check: (s) => /addEventListener\s*\(\s*["']click["']/.test(s),
    },
    {
      title: "写 async 函数与 try",
      desc: "把网络请求放进 async 函数里，并用 try/catch 包住，准备处理成功和失败。",
      hint: 'async function loadData() {\n  try {\n    // TODO fetch\n  } catch (error) {\n    // TODO\n  }\n}',
      answer: 'async function loadData() {\n  try {\n    // fetch 写在这里\n  } catch (error) {\n    output.textContent = `请求失败：${error.message}`;\n  }\n}',
      check: (s) => /async\s+function\s+loadData|async\s*\(\s*\)/.test(s) && /try\s*\{/.test(s),
    },
    {
      title: "发出 fetch 请求",
      desc: "请求本站的 /api/weblab/hello，并带上 name=PythonStudy 查询参数。",
      hint: 'const response = await fetch("/api/weblab/hello?name=PythonStudy");',
      answer: 'const response = await fetch("/api/weblab/hello?name=PythonStudy");\nconsole.log(response.status);',
      check: (s) => /fetch\s*\(\s*["']\/api\/weblab\/hello/.test(s),
    },
    {
      title: "检查 response.ok",
      desc: "fetch 只有在网络失败时才 reject；HTTP 404/500 不会自动失败，所以要手动检查 response.ok。",
      hint: 'if (!response.ok) {\n  throw new Error(`HTTP ${response.status}`);\n}',
      answer: 'if (!response.ok) {\n  throw new Error(`HTTP ${response.status}`);\n}',
      check: (s) => /response\.ok|res\.ok/.test(s) && /throw/.test(s),
    },
    {
      title: "解析 JSON 响应",
      desc: "response.json() 返回 Promise；用 await 得到 JavaScript 对象。",
      hint: 'const data = await response.json();',
      answer: 'const data = await response.json();\nconsole.log(data);',
      check: (s) => /await\s+[^;\n]*\.json\s*\(\s*\)/.test(s),
    },
    {
      title: "把数据写进 DOM",
      desc: "把 data.message 写进 output，页面上就能看到 FastAPI 返回的内容。",
      hint: 'output.textContent = data.message;',
      answer: 'output.textContent = data.message;',
      check: (s) => /textContent|innerHTML/.test(s) && /data\./.test(s),
    },
    {
      title: "补上 catch 与调用",
      desc: "在 catch 中显示错误，并在最后调用 loadData()；这样点击按钮才会真正执行。",
      hint: 'catch (error) {\n  output.textContent = error.message;\n}\n\nloadData();',
      answer: 'catch (error) {\n  output.textContent = `请求失败：${error.message}`;\n}\n\nloadData();',
      check: (s) => /catch\s*\(/.test(s) && /loadData\s*\(\s*\)/.test(s),
    },
  ];
  let taskIndex = 0;
  const taskDone = new Array(taskSteps.length).fill(false);
  const taskDrafts = {};
  const taskCode = $("#task-code");
  const taskFeedback = $("#task-feedback");
  const taskHintBox = $("#task-hint-box");
  const taskAnswerBox = $("#task-answer-box");

  function renderTaskList() {
    const list = $("#task-step-list");
    list.innerHTML = taskSteps.map((s, i) =>
      `<button type="button" class="task-step-item ${i === taskIndex ? "is-active" : ""} ${taskDone[i] ? "is-done" : ""}" data-task-step="${i}"><b>${String(i + 1).padStart(2, "0")}</b><span>${s.title}</span></button>`
    ).join("");
    list.querySelectorAll("[data-task-step]").forEach((btn) => {
      btn.addEventListener("click", () => { saveTaskDraft(); taskIndex = Number(btn.dataset.taskStep); renderTask(); });
    });
    const done = taskDone.filter(Boolean).length;
    $("#task-progress-bar").style.width = `${done / taskSteps.length * 100}%`;
    $("#task-count").textContent = `${done} / ${taskSteps.length}`;
  }

  function saveTaskDraft() {
    if (taskCode) taskDrafts[taskIndex] = taskCode.value;
  }

  function renderTask() {
    const s = taskSteps[taskIndex];
    $("#task-kicker").textContent = `STEP ${taskIndex + 1}`;
    $("#task-title").textContent = s.title;
    $("#task-desc").textContent = s.desc;
    if (taskCode) taskCode.value = taskDrafts[taskIndex] || "";
    taskHintBox.hidden = true;
    taskAnswerBox.hidden = true;
    taskHintBox.textContent = s.hint;
    taskAnswerBox.textContent = s.answer;
    taskFeedback.textContent = taskDone[taskIndex] ? "已完成，可以进入下一步。" : "写完后点“检查这一步”。";
    taskFeedback.className = "task-feedback" + (taskDone[taskIndex] ? " is-ok" : "");
    $("#task-next").disabled = taskIndex === taskSteps.length - 1;
    renderTaskList();
  }

  $("#task-hint")?.addEventListener("click", () => {
    taskHintBox.hidden = !taskHintBox.hidden;
  });
  $("#task-answer")?.addEventListener("click", () => {
    taskAnswerBox.hidden = !taskAnswerBox.hidden;
  });
  $("#task-check")?.addEventListener("click", () => {
    const value = taskCode.value;
    if (taskSteps[taskIndex].check(value)) {
      taskDone[taskIndex] = true;
      taskFeedback.textContent = "检查通过。";
      taskFeedback.className = "task-feedback is-ok";
      saveTaskDraft();
      renderTaskList();
    } else {
      taskFeedback.textContent = "还没匹配到关键代码。可以点“看伪代码”或“看答案”。";
      taskFeedback.className = "task-feedback is-error";
    }
  });
  $("#task-next")?.addEventListener("click", () => {
    if (!taskDone[taskIndex]) {
      taskFeedback.textContent = "先点击“检查这一步”，通过后再继续。";
      taskFeedback.className = "task-feedback is-error";
      return;
    }
    if (taskIndex < taskSteps.length - 1) {
      saveTaskDraft();
      taskIndex++;
      renderTask();
    }
  });

  renderJourney();
  renderTask();

  // ---------------------------------------------------------------- boot
  if (htmlCode) htmlCode.value = htmlSample;
  renderHtml();
  renderBox();
  renderLayout();
  activateLab("html");
})();
