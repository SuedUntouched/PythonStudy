(() => {
  "use strict";

  const data = window.SITE_DATA || { modules: [], edges: [], blocks: [] };
  const svg = document.getElementById("module-graph");
  const panel = document.getElementById("module-panel");
  const search = document.getElementById("module-search");
  const reset = document.getElementById("graph-reset");
  const zoomLabel = document.getElementById("zoom-label");
  if (!svg || !panel) return;

  const modules = data.modules || [];
  const byId = Object.fromEntries(modules.map((m) => [m.id, m]));
  const edges = (data.edges || []).filter((e) => byId[e.source] && byId[e.target]);
  const blocks = data.blocks || [];
  const W = 1240;
  const H = 820;
  const NS = "http://www.w3.org/2000/svg";
  const groups = { hub: "中心", 基础: "基础", 分析: "分析", 算法: "算法", Web: "Web", 大数据: "大数据", 工业: "工业" };

  let mode = "original";
  let selectedId = null;
  let selectedEdge = null;
  let selectedBlock = null;

  const state = { x: 0, y: 0, scale: 1 };
  const initialPos = Object.fromEntries(modules.map((m) => [m.id, { x: m.x, y: m.y }]));

  function el(name, attrs = {}) {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    return node;
  }

  function sizeOf(m) {
    return m.special ? { w: 166, h: 70 } : { w: 126, h: 50 };
  }

  // defs: arrow marker
  const defs = el("defs");
  const marker = el("marker", {
    id: "arrow", viewBox: "0 0 10 10", refX: "9", refY: "5",
    markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse",
  });
  marker.appendChild(el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#5f8da4" }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  const viewport = el("g", { id: "graph-viewport" });
  const blockLayer = el("g", { class: "block-layer" });
  const edgeLayer = el("g", { class: "edge-layer" });
  const nodeLayer = el("g", { class: "node-layer" });
  viewport.append(blockLayer, edgeLayer, nodeLayer);
  svg.appendChild(viewport);

  // blocks
  const blockEls = {};
  blocks.forEach((b) => {
    const g = el("g", { class: "graph-block", "data-block": b.id });
    g.style.setProperty("--block-color", b.color);
    g.appendChild(el("rect", {
      x: b.x, y: b.y, width: b.w, height: b.h, rx: 18,
      fill: b.color, "fill-opacity": "0.045", stroke: b.color, "stroke-opacity": "0.35",
    }));
    const label = el("text", {
      x: b.x + 12, y: b.y + 19, class: "block-label", fill: b.color,
      "fill-opacity": "0.9",
    });
    label.textContent = b.label;
    g.appendChild(label);
    g.addEventListener("click", (e) => {
      if (mode !== "blocks") return;
      e.stopPropagation();
      selectBlock(b.id);
    });
    blockLayer.appendChild(g);
    blockEls[b.id] = g;
  });

  // edges
  const edgeEls = [];
  edges.forEach((e, index) => {
    const A = byId[e.source], B = byId[e.target];
    const g = el("g", { class: "graph-edge-hit", "data-edge": String(index) });
    const line = el("line", {
      x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: "graph-edge",
    });
    const hit = el("line", {
      x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: "graph-edge-hit-line",
      stroke: "transparent", "stroke-width": "14",
    });
    const label = el("text", {
      x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 - 7, class: "graph-edge-label",
    });
    label.textContent = e.label || "";
    g.append(line, hit, label);
    g.addEventListener("click", (event) => {
      event.stopPropagation();
      selectEdge(index);
    });
    edgeLayer.appendChild(g);
    edgeEls.push({ A, B, line, label, g, edge: e });
  });

  // nodes
  const nodeEls = {};
  modules.forEach((m) => {
    const { w, h } = sizeOf(m);
    const g = el("g", {
      class: "graph-node" + (m.special ? " core-node" : ""),
      transform: `translate(${m.x}, ${m.y})`,
      tabindex: "0", role: "button", "aria-label": `${m.name}：${m.sub}`,
    });
    g.style.setProperty("--node-color", m.color || "#2dd4bf");
    g.dataset.id = m.id;
    g.dataset.search = [m.name, m.sub, m.group, ...(m.tags || [])].join(" ").toLowerCase();
    g.appendChild(el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: m.special ? 18 : 11 }));
    if (!m.special) g.appendChild(el("circle", { cx: -w / 2 + 13, cy: 0, r: 3.2, class: "node-dot" }));
    const title = el("text", { x: 0, y: m.special ? -3 : 2 });
    title.textContent = m.name;
    g.appendChild(title);
    const sub = el("text", { x: 0, y: m.special ? 18 : 17, class: "node-sub" });
    sub.textContent = m.sub;
    g.appendChild(sub);

    let dragging = false, moved = false, startClient = null, startPos = null;
    g.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.stopPropagation();
      dragging = true;
      moved = false;
      startClient = { x: event.clientX, y: event.clientY };
      startPos = { x: m.x, y: m.y };
      g.classList.add("is-dragging");
      g.setPointerCapture?.(event.pointerId);
    });
    g.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const dx = (event.clientX - startClient.x) * (W / svg.clientWidth) / state.scale;
      const dy = (event.clientY - startClient.y) * (H / svg.clientHeight) / state.scale;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      m.x = startPos.x + dx;
      m.y = startPos.y + dy;
      g.setAttribute("transform", `translate(${m.x}, ${m.y})`);
      updateEdges();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      g.classList.remove("is-dragging");
      setTimeout(() => { moved = false; }, 0);
    };
    g.addEventListener("pointerup", endDrag);
    g.addEventListener("pointercancel", endDrag);
    g.addEventListener("click", (event) => {
      if (moved) {
        event.stopPropagation();
        return;
      }
      select(m.id);
    });
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(m.id);
      }
    });
    nodeLayer.appendChild(g);
    nodeEls[m.id] = g;
  });

  function updateEdges() {
    edgeEls.forEach(({ A, B, line, label, g }) => {
      line.setAttribute("x1", A.x); line.setAttribute("y1", A.y);
      line.setAttribute("x2", B.x); line.setAttribute("y2", B.y);
      const hit = g.querySelector(".graph-edge-hit-line");
      hit.setAttribute("x1", A.x); hit.setAttribute("y1", A.y);
      hit.setAttribute("x2", B.x); hit.setAttribute("y2", B.y);
      label.setAttribute("x", (A.x + B.x) / 2);
      label.setAttribute("y", (A.y + B.y) / 2 - 7);
    });
  }

  function applyViewport() {
    viewport.setAttribute("transform", `translate(${state.x}, ${state.y}) scale(${state.scale})`);
    zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
  }

  function resetView() {
    state.x = 0; state.y = 0; state.scale = 1;
    applyViewport();
  }

  function nodeName(id) { return byId[id]?.name || id; }

  function actionLink(label, href, primary = false) {
    return `<a class="btn ${primary ? "btn-primary" : "btn-ghost"}" href="${href}">${label}<span>↗</span></a>`;
  }

  function moduleBlockChips(id) {
    const own = blocks.filter((b) => b.members.includes(id));
    if (!own.length) return "";
    return `<div class="module-related"><b>所属分块</b><br>${own
      .map((b) => `<a href="#" data-block-goto="${b.id}">${b.label}</a>`)
      .join("")}</div>`;
  }

  function renderPanel(html, bind) {
    panel.innerHTML = html;
    if (bind) bind();
  }

  function select(id) {
    const m = byId[id];
    if (!m) return;
    selectedId = id;
    selectedEdge = null;
    selectedBlock = null;
    Object.entries(nodeEls).forEach(([key, node]) => {
      node.classList.toggle("is-active", key === id);
      node.classList.toggle("is-dim", false);
    });
    edgeEls.forEach(({ A, B, g, label }) => {
      const active = A.id === id || B.id === id;
      g.classList.toggle("is-active", active);
      g.classList.toggle("is-dim", !active);
      label.classList.toggle("is-active", active);
    });

    const connected = [...new Set(edges.flatMap((e) =>
      e.source === id ? [nodeName(e.target)] : e.target === id ? [nodeName(e.source)] : []
    ))];
    let actions = "";
    if (m.note) actions += actionLink("阅读详细笔记", `note-${m.note}.html`, true);
    if (m.sample) actions += actionLink("在代码沙盒打开示例", `editor.html?file=${encodeURIComponent(m.sample)}`);
    if (!m.special && !m.note && !m.sample) actions += actionLink("回到全部笔记", "index.html#notes");

    const tags = (m.tags || []).map((t) => `<span>${t}</span>`).join("");
    const related = connected.length
      ? `<div class="module-related"><b>相邻模块</b><br>${connected
          .slice(0, 12)
          .map((name) => `<a href="#" data-goto="${name}">${name}</a>`)
          .join("")}</div>`
      : "";

    renderPanel(`
      <div class="module-detail">
        <div class="module-detail-kicker"><span>${groups[m.group] || m.group}</span><span>${m.special ? "START HERE" : "MODULE"}</span></div>
        <h3>${m.name}</h3>
        <p class="module-sub">${m.sub}</p>
        <p>${m.desc}</p>
        <div class="module-tags">${tags}</div>
        <div class="module-actions">${actions || actionLink("浏览全部笔记", "index.html#notes")}</div>
        ${moduleBlockChips(id)}
        ${related}
      </div>`, () => {
      panel.querySelectorAll("[data-goto]").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const target = modules.find((x) => x.name === a.dataset.goto);
          if (target) select(target.id);
        });
      });
      panel.querySelectorAll("[data-block-goto]").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          selectBlock(a.dataset.blockGoto);
        });
      });
    });
  }

  function selectEdge(index) {
    const item = edgeEls[index];
    if (!item) return;
    selectedEdge = index;
    selectedId = null;
    selectedBlock = null;
    const { A, B, edge } = item;
    Object.entries(nodeEls).forEach(([key, node]) => {
      node.classList.toggle("is-active", key === A.id || key === B.id);
      node.classList.toggle("is-dim", key !== A.id && key !== B.id);
    });
    edgeEls.forEach(({ g, label }, i) => {
      g.classList.toggle("is-active", i === index);
      g.classList.toggle("is-dim", i !== index);
      label.classList.toggle("is-active", i === index);
    });

    const notes = [...new Set([A.note, B.note].filter(Boolean))];
    const noteActions = notes.map((slug) => {
      const note = (window.SITE_DATA.notes || []).find((n) => n.slug === slug);
      return actionLink(`笔记：${note ? note.short : slug}`, `note-${slug}.html`, true);
    }).join("");
    const samples = [...new Set([A.sample, B.sample].filter(Boolean))];
    const sampleAction = samples.length
      ? actionLink("打开相关代码示例", `editor.html?file=${encodeURIComponent(samples[0])}`)
      : "";

    renderPanel(`
      <div class="module-detail">
        <div class="module-detail-kicker"><span>RELATION</span><span>箭头关系</span></div>
        <h3>${A.name} <span class="relation-arrow">→</span> ${B.name}</h3>
        <p class="module-sub">${edge.label || "关联"}</p>
        <p>${edge.desc || "两个模块之间的知识关联。"}</p>
        <div class="module-actions">${noteActions}${sampleAction}</div>
        <div class="module-related"><b>点击两端继续</b><br>
          <a href="#" data-goto="${A.name}">${A.name}</a>
          <a href="#" data-goto="${B.name}">${B.name}</a>
        </div>
      </div>`, () => {
      panel.querySelectorAll("[data-goto]").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const target = modules.find((x) => x.name === a.dataset.goto);
          if (target) select(target.id);
        });
      });
    });
  }

  function selectBlock(id) {
    const b = blocks.find((x) => x.id === id);
    if (!b) return;
    selectedBlock = id;
    selectedId = null;
    selectedEdge = null;
    Object.entries(nodeEls).forEach(([key, node]) => {
      const inBlock = b.members.includes(key);
      node.classList.toggle("is-active", inBlock);
      node.classList.toggle("is-dim", !inBlock);
    });
    edgeEls.forEach(({ g, label }) => { g.classList.remove("is-active", "is-dim"); label.classList.remove("is-active"); });
    renderPanel(`
      <div class="module-detail">
        <div class="module-detail-kicker"><span>BLOCK</span><span>分块视图</span></div>
        <h3>${b.label}</h3>
        <p class="module-sub">${b.members.length} 个模块</p>
        <p>${b.desc}</p>
        <div class="module-related"><b>块内模块</b><br>${b.members.map((id) => {
          const m = byId[id];
          return m ? `<a href="#" data-goto="${m.name}">${m.name}</a>` : "";
        }).join("")}</div>
      </div>`, () => {
      panel.querySelectorAll("[data-goto]").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const target = modules.find((x) => x.name === a.dataset.goto);
          if (target) select(target.id);
        });
      });
    });
  }

  function setMode(next) {
    mode = next;
    svg.setAttribute("class", `graph-mode-${mode}`);
    document.querySelectorAll(".mode-btn").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.graphMode === mode));
    blockEls && Object.values(blockEls).forEach((g) => g.classList.toggle("is-clickable", mode === "blocks"));
    const hint = document.getElementById("mode-hint");
    if (hint) {
      hint.textContent = mode === "original"
        ? "点击节点查看模块；可拖拽节点、滚轮缩放。"
        : mode === "arrows"
          ? "所有关系直接显示，点击箭头查看关系说明与笔记。"
          : "同一模块可以属于多个分块；点击分块或成员查看详情。";
    }
    if (mode === "blocks") selectedBlock = null;
    if (mode === "arrows") selectedEdge = null;
    select(selectedId || "core");
  }

  // 搜索
  function refreshSearch() {
    const q = (search.value || "").trim().toLowerCase();
    let visible = 0;
    Object.entries(nodeEls).forEach(([id, node]) => {
      const ok = !q || node.dataset.search.includes(q);
      node.classList.toggle("is-dim", !ok);
      if (ok) visible += 1;
    });
    edgeEls.forEach(({ A, B, g }) => {
      const ok = !q || [A, B].some((m) => `${m.name} ${m.sub} ${m.group} ${(m.tags || []).join(" ")}`.toLowerCase().includes(q));
      g.classList.toggle("is-dim", !ok);
    });
    if (q && visible === 0) {
      panel.innerHTML = `<div class="module-placeholder"><span class="module-icon">⌕</span><h3>没有匹配模块</h3><p>试试 NumPy、Hive、FastAPI 或 OPC。</p></div>`;
    }
  }

  // 缩放/平移
  function zoomAt(factor, clientX, clientY) {
    const next = Math.min(2.4, Math.max(0.45, state.scale * factor));
    if (next === state.scale) return;
    const pt = svg.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    const local = pt.matrixTransform(svg.getScreenCTM().inverse());
    state.x = local.x - (local.x - state.x) * (next / state.scale);
    state.y = local.y - (local.y - state.y) * (next / state.scale);
    state.scale = next;
    applyViewport();
  }

  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.1 : 0.9;
    zoomAt(factor, event.clientX, event.clientY);
  }, { passive: false });

  let panning = false, panStart = null;
  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (event.target.closest(".graph-node") || event.target.closest(".graph-edge-hit") || (mode === "blocks" && event.target.closest(".graph-block"))) return;
    panning = true;
    panStart = { x: event.clientX, y: event.clientY, vx: state.x, vy: state.y };
    svg.setPointerCapture?.(event.pointerId);
    svg.style.cursor = "grabbing";
  });
  svg.addEventListener("pointermove", (event) => {
    if (!panning) return;
    const dx = (event.clientX - panStart.x) * (W / svg.clientWidth);
    const dy = (event.clientY - panStart.y) * (H / svg.clientHeight);
    state.x = panStart.vx + dx;
    state.y = panStart.vy + dy;
    applyViewport();
  });
  const endPan = () => { panning = false; svg.style.cursor = ""; };
  svg.addEventListener("pointerup", endPan);
  svg.addEventListener("pointercancel", endPan);

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.graphMode));
  });
  document.getElementById("zoom-in")?.addEventListener("click", () => zoomAt(1.18, svg.getBoundingClientRect().left + svg.clientWidth / 2, svg.getBoundingClientRect().top + svg.clientHeight / 2));
  document.getElementById("zoom-out")?.addEventListener("click", () => zoomAt(0.85, svg.getBoundingClientRect().left + svg.clientWidth / 2, svg.getBoundingClientRect().top + svg.clientHeight / 2));
  document.getElementById("zoom-reset")?.addEventListener("click", resetView);

  search?.addEventListener("input", refreshSearch);
  reset?.addEventListener("click", () => {
    search.value = "";
    refreshSearch();
    modules.forEach((m) => {
      m.x = initialPos[m.id].x;
      m.y = initialPos[m.id].y;
      nodeEls[m.id].setAttribute("transform", `translate(${m.x}, ${m.y})`);
    });
    updateEdges();
    resetView();
    select("core");
  });

  setMode("original");
  applyViewport();
})();
