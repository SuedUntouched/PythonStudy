(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const stages = [
    { zone: "BROWSER", title: "调用 fetch()", desc: "JavaScript 调用 fetch(url)，把请求交给浏览器网络栈。此时返回的是一个 Promise，还没有响应。", code: 'const promise = fetch("/api/weblab/hello?name=PythonStudy");\nconsole.log(promise); // Promise { <pending> }', promise: "pending", state: "fetch-called" },
    { zone: "BROWSER", title: "创建 Request", desc: "fetch 把 URL、method、headers、body 打包成一个 Request 对象。GET 没有请求体，POST 才会带 body。", code: 'const req = new Request("/api/weblab/hello?name=PythonStudy", {\n  method: "GET",\n  headers: { "Accept": "application/json" }\n});', promise: "pending", state: "request-created" },
    { zone: "NETWORK", title: "进入事件循环", desc: "网络请求是异步任务。JS 主线程不会停在这里等，而是继续执行后面的代码；响应回来后才进入微任务队列。", code: 'console.log("这一行先执行");\n// 网络请求在后台进行\n// Promise 仍然是 pending', promise: "pending", state: "event-loop" },
    { zone: "FASTAPI", title: "FastAPI 匹配路由", desc: "Uvicorn 收到 HTTP 请求，FastAPI 根据 method + path 找到对应路由函数。", code: '@app.get("/api/weblab/hello")\ndef hello(name: str = "PythonStudy"):\n    return {"message": f"Hello, {name}!"}', promise: "pending", state: "route-matched" },
    { zone: "FASTAPI", title: "Pydantic 校验参数", desc: "查询参数、路径参数和 JSON 请求体会被解析、转换、校验。类型不对时返回 422。", code: 'class Echo(BaseModel):\n    name: str = "PythonStudy"\n    n: int = 3\n\n# 请求体不符合模型 → 422', promise: "pending", state: "validated" },
    { zone: "FASTAPI", title: "执行业务处理", desc: "路由函数读取数据、查询数据库、组装 dict。FastAPI 把返回值序列化为 JSON。", code: 'return {\n  "message": f"Hello, {name}!",\n  "source": "FastAPI"\n}', promise: "pending", state: "handler-done" },
    { zone: "NETWORK", title: "浏览器收到 Response", desc: "浏览器收到状态码、响应头和响应体。fetch 的 Promise 变为 fulfilled，但 body 还需要读取。", code: 'const response = await promise;\nconsole.log(response.status); // 200\nconsole.log(response.ok);     // true', promise: "fulfilled", state: "response" },
    { zone: "BROWSER", title: "response.json() 解析", desc: "response.json() 也是异步操作；它把响应体文本解析成 JavaScript 对象。", code: 'const data = await response.json();\nconsole.log(data.message);', promise: "fulfilled", state: "json-parsed" },
    { zone: "BROWSER", title: "更新 DOM，旅程结束", desc: "把数据写进页面。如果 response.ok 为 false 或网络失败，应进入 catch 分支。", code: 'document.querySelector("#result").textContent = data.message;\n// Promise fulfilled → UI 更新', promise: "fulfilled", state: "dom-updated" },
  ];

  let step = 0;
  let timer = null;
  const count = $("#rj-count");
  const kicker = $("#rj-kicker");
  const title = $("#rj-title");
  const desc = $("#rj-desc");
  const code = $("#rj-code");
  const state = $("#rj-state");
  const packet = $("#rj-packet");
  const progress = $("#rj-progress");
  const side = $("#rj-side-steps");

  function stageZone(i) {
    if (i <= 2) return "BROWSER";
    if (i <= 3) return "NETWORK";
    if (i <= 5) return "FASTAPI SERVER";
    if (i === 6) return "NETWORK";
    return "BROWSER";
  }

  function packetText(i) {
    if (i <= 2) return "GET /hello";
    if (i === 3) return "GET /api/weblab/hello";
    if (i === 4) return "validating…";
    if (i === 5) return "JSON body";
    if (i === 6) return "200 OK";
    if (i === 7) return "{ message }";
    return "DOM updated";
  }

  function renderSide() {
    side.innerHTML = stages.map((s, i) =>
      `<div class="rj-side-step ${i === step ? "is-active" : ""} ${i < step ? "is-done" : ""}"><b>${String(i + 1).padStart(2, "0")}</b><span>${s.title}</span></div>`
    ).join("");
  }

  function positionPacket() {
    const node = document.querySelector(`[data-rj-stage="${step}"]`);
    const diagram = $("#request-diagram");
    if (!node || !diagram || !packet) return;
    const nr = node.getBoundingClientRect();
    const dr = diagram.getBoundingClientRect();
    packet.style.left = `${nr.left - dr.left + nr.width / 2 - packet.offsetWidth / 2}px`;
    packet.style.top = `${nr.top - dr.top - 31}px`;
  }

  function render() {
    const s = stages[step];
    count.textContent = `${step + 1} / ${stages.length}`;
    kicker.textContent = `STAGE ${String(step + 1).padStart(2, "0")} · ${stageZone(step)}`;
    title.textContent = s.title;
    desc.textContent = s.desc;
    code.textContent = s.code;
    state.textContent = `状态：${s.state}`;
    $$(".request-node").forEach((node) => {
      const i = Number(node.dataset.rjStage);
      node.classList.toggle("is-active", i === step);
      node.classList.toggle("is-done", i < step);
    });
    $$("[data-rj-promise]").forEach((p) => p.classList.toggle("is-active", p.dataset.rjPromise === s.promise));
    progress.innerHTML = stages.map((_, i) => `<i class="${i < step ? "is-done" : i === step ? "is-current" : ""}"></i>`).join("");
    packet.innerHTML = `<span>${packetText(step)}</span><i>●</i>`;
    packet.classList.toggle("is-response", step >= 6);
    $("#rj-prev").disabled = step === 0;
    $("#rj-next").disabled = step === stages.length - 1;
    $("#rj-play").textContent = timer ? "■ 停止" : "▶ 自动播放";
    renderSide();
    renderPanels();
    requestAnimationFrame(positionPacket);
  }

  function renderPanels() {
    const browser = [
      ["Promise · pending", "fetch(url)\n// Promise { <pending> }"],
      ["Request", 'new Request(url, {\n  method: "GET"\n})'],
      ["Event Loop", "// 不阻塞主线程\n// 等待网络任务"],
      ["等待 FastAPI", "// Promise 仍 pending"],
      ["服务端校验中", "// Pydantic 校验参数"],
      ["服务端处理中", "// 生成 JSON 响应"],
      ["Response 已到达", "const res = await promise;\nres.status; // 200"],
      ["解析响应体", "const data = await res.json();\ndata.message;"],
      ["DOM 已更新", 'output.textContent = data.message;'],
    ];
    const b = browser[step];
    $("#rj-browser-title").textContent = b[0];
    $("#rj-browser-code").textContent = b[1];
    $("#rj-browser-dot").parentElement.parentElement.classList.toggle("is-live", step <= 2 || step >= 6);

    const server = [
      "等待请求…",
      "等待请求…",
      "等待请求…",
      '@app.get("/api/weblab/hello")\ndef hello(name: str): ...',
      "class Echo(BaseModel):\n    name: str\n    n: int",
      'return {"message": f"Hello, {name}!"}',
      "200 OK\nContent-Type: application/json",
      "200 OK\n{ message, source, time }",
      "200 OK\nDOM updated",
    ];
    $("#rj-server-title").textContent = step >= 6 ? "200 OK" : "waiting";
    $("#rj-server-code").textContent = server[step];
    $("#rj-server-dot").parentElement.parentElement.classList.toggle("is-live", step >= 3);

    const wireTitle = step <= 2 ? "GET /api/weblab/hello" : step <= 5 ? "request in server" : "200 OK · JSON";
    $("#rj-wire-title").textContent = wireTitle;
    $("#rj-wire-note").textContent = step <= 2 ? "浏览器 → 网络 → FastAPI" : step <= 5 ? "FastAPI 内部处理" : "FastAPI → 网络 → 浏览器";
    $("#rj-wire-pulse").style.left = `${Math.min(92, 3 + step * 11)}%`;
    $("#rj-wire-dot").parentElement.parentElement.classList.toggle("is-live", step === 2 || step === 6);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    render();
  }

  $("#rj-next").addEventListener("click", () => {
    if (step < stages.length - 1) { step++; render(); }
  });
  $("#rj-prev").addEventListener("click", () => {
    if (step > 0) { step--; render(); }
  });
  $("#rj-reset").addEventListener("click", () => { stop(); step = 0; render(); });
  $("#rj-play").addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (step >= stages.length - 1) step = 0;
    render();
    timer = setInterval(() => {
      if (step >= stages.length - 1) stop();
      else { step++; render(); }
    }, 1200);
    render();
  });

  $("#rj-real").addEventListener("click", async () => {
    const out = $("#rj-real-output");
    out.textContent = "fetching…";
    try {
      const res = await fetch("/api/weblab/hello?name=PythonStudy");
      const data = await res.json();
      out.textContent = JSON.stringify({ status: res.status, ok: res.ok, data }, null, 2);
    } catch (e) {
      out.textContent = `请求失败：${e.message}`;
    }
  });

  window.addEventListener("resize", () => requestAnimationFrame(positionPacket));
  render();
})();
