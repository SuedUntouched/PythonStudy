(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const tabs = $$(".algo-tab");
  const visual = $("#ds-visual");
  const titleEl = $("#ds-title");
  const introEl = $("#ds-intro");
  const kickerEl = $("#ds-kicker");
  const noteLink = $("#ds-note-link");
  const stepTitle = $("#ds-step-title");
  const stepDesc = $("#ds-step-desc");
  const stepCount = $("#ds-step-count");
  const stepTotal = $("#ds-step-total");
  const progress = $("#ds-progress");
  const codeEl = $("#ds-code");
  const codeStep = $("#ds-code-step");
  const machineEl = $("#ds-machine");
  const notesEl = $("#ds-notes");

  let current = "seqlist";
  let step = 0;
  let timer = null;

  // ------------------------------------------------------------ helpers
  const codeHTML = (lines, active = []) => lines.map((line, i) =>
    `<span class="ds-code-line ${active.includes(i + 1) ? "is-active" : ""}"><i>${i + 1}</i>${esc(line)}</span>`
  ).join("");

  const chip = (k, v) => `<span class="ds-chip">${esc(k)} <b>${esc(v)}</b></span>`;

  const svg = (w, h, body) => `<svg class="ds-graph" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;

  function arrayStage(values, options = {}) {
    const { active = [], empty = [], newCells = [], removed = [], labels = [] } = options;
    let html = `<div class="ds-stage"><div class="ds-array">`;
    values.forEach((v, i) => {
      const cls = ["ds-cell"];
      if (v === null || v === undefined) cls.push("is-empty");
      if (active.includes(i)) cls.push("is-active");
      if (newCells.includes(i)) cls.push("is-new");
      if (removed.includes(i)) cls.push("is-removed");
      html += `<div class="${cls.join(" ")}"><small>${labels[i] ?? i}</small>${v === null || v === undefined ? "" : esc(v)}</div>`;
    });
    html += `</div><div class="ds-index-row">${values.map((_, i) => `<span>${i}</span>`).join("")}</div></div>`;
    return html;
  }

  function graphSVG(nodes, edges, opts = {}) {
    const { active = -1, visited = [], activeEdges = [], selectedEdges = [], distances = null, showWeights = true } = opts;
    let body = "";
    edges.forEach(([u, v, w]) => {
      const a = nodes[u], b = nodes[v];
      const key = `${Math.min(u, v)}-${Math.max(u, v)}`;
      let cls = "ds-edge";
      if (activeEdges.includes(key)) cls += " is-active";
      if (selectedEdges.includes(key)) cls += " is-tree";
      body += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${cls}"/>`;
      if (showWeights && w != null) {
        body += `<text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 - 5}" class="ds-edge-label">${w}</text>`;
      }
    });
    nodes.forEach((n, i) => {
      let cls = "ds-vertex";
      if (i === active) cls += " is-active";
      if (visited.includes(i)) cls += " is-visited";
      body += `<circle cx="${n.x}" cy="${n.y}" r="21" class="${cls}"/>`;
      body += `<text x="${n.x}" y="${n.y}" class="ds-vertex-text">${n.label ?? i}</text>`;
      if (distances) body += `<text x="${n.x}" y="${n.y + 35}" class="ds-distance">${distances[i]}</text>`;
    });
    return svg(680, 300, body);
  }

  const GRAPH_NODES = [
    { x: 75, y: 65, label: "0" }, { x: 235, y: 42, label: "1" },
    { x: 195, y: 195, label: "2" }, { x: 405, y: 70, label: "3" },
    { x: 360, y: 220, label: "4" }, { x: 580, y: 145, label: "5" },
  ];
  const TREE_EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  const TREE_NODES = [
    { x: 340, y: 30 }, { x: 190, y: 105 }, { x: 500, y: 105 },
    { x: 105, y: 195 }, { x: 280, y: 195 }, { x: 410, y: 195 }, { x: 595, y: 195 },
  ];

  function treeSVG(active = -1, done = []) {
    const labels = ["A", "B", "C", "D", "E", "F", "G"];
    let body = "";
    TREE_EDGES.forEach(([u, v]) => {
      const a = TREE_NODES[u], b = TREE_NODES[v];
      body += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="ds-tree-edge"/>`;
    });
    TREE_NODES.forEach((n, i) => {
      let cls = "ds-tree-node";
      if (i === active) cls += " is-active";
      if (done.includes(i)) cls += " is-done";
      body += `<circle cx="${n.x}" cy="${n.y}" r="22" class="${cls}"/>`;
      body += `<text x="${n.x}" y="${n.y + 1}" class="ds-tree-text">${labels[i]}</text>`;
    });
    return svg(700, 245, body);
  }

  function listStage(values, active = -1, extra = "") {
    let html = `<div class="ds-list"><div class="ds-node is-head"><b>head</b><small>dummy</small></div><span class="ds-arrow">→</span>`;
    values.forEach((v, i) => {
      html += `<div class="ds-node ${i === active ? "is-active" : ""}"><b>${esc(v)}</b><small>node ${i + 1}</small></div>`;
      if (i < values.length - 1) html += `<span class="ds-arrow">→</span>`;
    });
    html += `<span class="ds-arrow">→</span><span class="ds-stack-label">NULL</span>`;
    if (extra) html += `<div class="ds-stage-title" style="width:100%;text-align:center;margin-top:14px">${extra}</div>`;
    html += `</div>`;
    return html;
  }

  function dpTable(dp, activeRow = -1, activeCell = null, selectedRows = []) {
    const cols = dp[0].length;
    let html = `<table class="ds-dp-table"><thead><tr><th>i\\j</th>`;
    for (let j = 0; j < cols; j++) html += `<th>${j}</th>`;
    html += `</tr></thead><tbody>`;
    dp.forEach((row, i) => {
      html += `<tr class="${i === activeRow ? "is-active" : ""}"><th>${i}</th>`;
      row.forEach((v, j) => {
        const cls = activeCell && activeCell[0] === i && activeCell[1] === j ? "is-active" : (selectedRows.includes(i) ? "is-done" : "");
        html += `<td class="${cls}">${v === Infinity ? "∞" : v}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table>`;
    return html;
  }

  // ------------------------------------------------------------ modules
  const MODULES = {};

  // 01 seqlist
  MODULES.seqlist = {
    group: "LINEAR STRUCTURE · 线性结构", title: "顺序表",
    intro: "连续数组 + length；插入要从后往前搬，删除要从前往后搬。",
    code: [
      "void Insert(Seqlist* L, int i, int x) {",
      "    if (i < 1 || i > L->length + 1) return;",
      "    for (int j = L->length; j >= i; --j)",
      "        L->data[j] = L->data[j - 1];",
      "    L->data[i - 1] = x;",
      "    L->length++;",
      "}",
      "",
      "void Delete(Seqlist* L, int i) {",
      "    for (int j = i; j < L->length; ++j)",
      "        L->data[j - 1] = L->data[j];",
      "    L->length--;",
      "}",
    ],
    steps: [
      { title: "初始化顺序表", desc: "length=5，逻辑位置 1~5 对应下标 0~4。", line: [1], data: [12, 25, 37, 48, 59], active: [], machine: { length: 5, i: "—", x: "—", j: "—" } },
      { title: "定位插入位置 i=3", desc: "要在第 3 个位置插入 30，先确认 1 ≤ i ≤ length+1。", line: [2], data: [12, 25, 37, 48, 59], active: [2], machine: { length: 5, i: 3, x: 30, j: "—" } },
      { title: "j=5：把 59 后移", desc: "从最后一个元素开始搬，给新元素腾出下标 2。", line: [3, 4], data: [12, 25, 37, 48, 59, 59], active: [5], machine: { length: 6, i: 3, x: 30, j: 5 } },
      { title: "j=4、j=3：继续后移", desc: "先搬 48 到下标 4，再搬 37 到下标 3。", line: [4], data: [12, 25, 37, 37, 48, 59], active: [3], machine: { length: 6, i: 3, x: 30, j: 3 } },
      { title: "写入 x=30", desc: "下标 i-1=2 处写入 30，length 加 1。", line: [5, 6], data: [12, 25, 30, 37, 48, 59], active: [2], newCells: [2], machine: { length: 6, i: 3, x: 30, j: 3 } },
      { title: "删除第 2 个元素", desc: "删除 25 后，后面的 30、37、48、59 依次前移。", line: [9, 10, 11, 12], data: [12, 30, 37, 48, 59, null], active: [1], removed: [1], machine: { length: 5, i: 2, x: "—", j: 1 } },
      { title: "完成", desc: "最终 [12,30,37,48,59]，length=5。插入 O(n)，删除 O(n)，随机访问 O(1)。", line: [12], data: [12, 30, 37, 48, 59], active: [], machine: { length: 5, i: "—", x: "—", j: "—" } },
    ],
    render(s) { return arrayStage(s.data, { active: s.active, newCells: s.newCells, removed: s.removed }); },
    notes: "<b>顺序表的核心</b><ul><li>逻辑位置 i 从 1 开始，数组下标 i-1。</li><li>插入：从后往前搬，避免覆盖。</li><li>删除：从前往后搬，填补空位。</li></ul>",
  };

  // 02 linkedlist
  MODULES.linkedlist = {
    group: "LINEAR STRUCTURE · 线性结构", title: "单链表",
    intro: "每个结点 data + next；插入/删除只改指针，但找位置要遍历。",
    code: [
      "void Insert(LNode* head, int i, int x) {",
      "    LNode* p = head;",
      "    int j = 0;",
      "    while (p != NULL && j < i - 1) {",
      "        p = p->next;",
      "        ++j;",
      "    }",
      "    if (p == NULL) return;",
      "    LNode* s = new LNode;",
      "    s->data = x;",
      "    s->next = p->next;",
      "    p->next = s;",
      "}",
      "",
      "void Delete(LNode* head, int i) {",
      "    LNode* p = head;",
      "    int j = 0;",
      "    while (p->next != NULL && j < i - 1) {",
      "        p = p->next; ++j;",
      "    }",
      "    if (p->next == NULL) return;",
      "    LNode* q = p->next;",
      "    p->next = q->next;",
      "    delete q;",
      "}",
    ],
    steps: [
      { title: "带头结点的链表", desc: "head 指向 dummy，head->next 才是第一个数据结点。", line: [1, 2], values: [12, 25, 37, 48], active: -1, machine: { p: "head", j: 0, i: "—", x: "—" } },
      { title: "找第 i-1 个结点", desc: "i=3，p 从 head 开始，j=0。", line: [2, 3, 4], values: [12, 25, 37, 48], active: -1, machine: { p: "head", j: 0, i: 3, x: 30 } },
      { title: "p 移到 12", desc: "p=p->next，j=1；p 指向第一个数据结点。", line: [5, 6], values: [12, 25, 37, 48], active: 0, machine: { p: "12", j: 1, i: 3, x: 30 } },
      { title: "p 移到 25", desc: "再移动一次，j=2；此时 p 停在 i-1 个结点。", line: [5, 6], values: [12, 25, 37, 48], active: 1, machine: { p: "25", j: 2, i: 3, x: 30 } },
      { title: "创建 s 并接后面", desc: "s->next = p->next，先让新结点指向 37。", line: [9, 10, 11], values: [12, 25, 30, 37, 48], active: 2, machine: { p: "25", s: "30", j: 2, i: 3 } },
      { title: "p->next = s", desc: "再让 25 指向 30；顺序不能反。", line: [12], values: [12, 25, 30, 37, 48], active: 2, machine: { p: "25", s: "30", j: 2, i: 3 } },
      { title: "删除 25", desc: "p 停在 12，q=25；p->next=q->next，跳过 25。", line: [16, 18, 19, 20, 21, 22, 23], values: [12, 30, 37, 48], active: 0, machine: { p: "12", q: "25", i: 2 } },
      { title: "完成", desc: "最终 [12,30,37,48]。插入/删除改指针 O(1)，找位置仍是 O(n)。", line: [23], values: [12, 30, 37, 48], active: -1, machine: { p: "—", q: "—", i: "—" } },
    ],
    render(s) { return listStage(s.values, s.active); },
    notes: "<b>指针顺序</b><ul><li><code>s->next = p->next;</code> 先接后面。</li><li><code>p->next = s;</code> 再改前面。</li><li>删除要找到前驱 p，再 <code>p->next = q->next</code>。</li></ul>",
  };

  // 03 stack
  MODULES.stack = {
    group: "LINEAR STRUCTURE · 线性结构", title: "栈",
    intro: "后进先出（LIFO）；top 指向栈顶，入栈先加下标再写。",
    code: [
      "bool Push(SqStack* S, int x) {",
      "    if (S->top == maxsize - 1) return false;",
      "    S->data[++S->top] = x;",
      "    return true;",
      "}",
      "",
      "bool Pop(SqStack* S, int& x) {",
      "    if (S->top == -1) return false;",
      "    x = S->data[S->top--];",
      "    return true;",
      "}",
    ],
    steps: [
      { title: "空栈", desc: "top=-1，不能直接取栈顶。", line: [1], stack: [], active: -1, machine: { top: -1, size: 0 } },
      { title: "push 10", desc: "++top 后 top=0，data[0]=10。", line: [2, 3], stack: [10], active: 0, machine: { top: 0, size: 1 } },
      { title: "push 20", desc: "top=1，data[1]=20。", line: [2, 3], stack: [10, 20], active: 1, machine: { top: 1, size: 2 } },
      { title: "push 30", desc: "top=2，data[2]=30。", line: [2, 3], stack: [10, 20, 30], active: 2, machine: { top: 2, size: 3 } },
      { title: "push 40", desc: "top=3，栈顶是最后进来的 40。", line: [2, 3], stack: [10, 20, 30, 40], active: 3, machine: { top: 3, size: 4 } },
      { title: "pop 40", desc: "先取 data[top]=40，再 top--；LIFO。", line: [8, 9], stack: [10, 20, 30], active: 2, machine: { top: 2, size: 3 } },
      { title: "pop 30", desc: "再取 30，top=1。", line: [8, 9], stack: [10, 20], active: 1, machine: { top: 1, size: 2 } },
    ],
    render(s) {
      const cells = s.stack.map((v, i) => `<div class="ds-stack-cell ${i === s.active ? "is-top" : ""}">${v}</div>`).join("");
      return `<div class="ds-stack-wrap"><div><div class="ds-stack-label">栈顶 ↑</div><div class="ds-stack">${cells}</div></div><div class="ds-stack-label">top = ${s.machine.top}</div></div>`;
    },
    notes: "<b>LIFO</b><ul><li>入栈：<code>data[++top] = x</code>。</li><li>出栈：<code>x = data[top--]</code>。</li><li>空栈 top=-1，满栈 top=maxsize-1。</li></ul>",
  };

  // 04 queue
  MODULES.queue = {
    group: "LINEAR STRUCTURE · 线性结构", title: "循环队列",
    intro: "FIFO；用 front/rear 和取模，把数组首尾接成一个环。",
    code: [
      "bool EnQueue(SqQueue* Q, int x) {",
      "    if ((Q->rear + 1) % Max == Q->front) return false;",
      "    Q->data[Q->rear] = x;",
      "    Q->rear = (Q->rear + 1) % Max;",
      "    return true;",
      "}",
      "",
      "bool DeQueue(SqQueue* Q, int& x) {",
      "    if (Q->front == Q->rear) return false;",
      "    x = Q->data[Q->front];",
      "    Q->front = (Q->front + 1) % Max;",
      "    return true;",
      "}",
    ],
    steps: [
      { title: "空队列", desc: "front=rear=0；空条件 front==rear。", line: [1], cells: [null, null, null, null, null, null], front: 0, rear: 0, active: -1, machine: { front: 0, rear: 0, size: 0 } },
      { title: "入队 10", desc: "data[rear]=10，rear=(rear+1)%6=1。", line: [3, 4], cells: [10, null, null, null, null, null], front: 0, rear: 1, active: 0, machine: { front: 0, rear: 1, size: 1 } },
      { title: "入队 20、30", desc: "rear 移到 3，队列 [10,20,30]。", line: [3, 4], cells: [10, 20, 30, null, null, null], front: 0, rear: 3, active: 2, machine: { front: 0, rear: 3, size: 3 } },
      { title: "入队 40", desc: "data[3]=40，rear=4。", line: [3, 4], cells: [10, 20, 30, 40, null, null], front: 0, rear: 4, active: 3, machine: { front: 0, rear: 4, size: 4 } },
      { title: "入队 50", desc: "data[4]=50，rear=5。", line: [3, 4], cells: [10, 20, 30, 40, 50, null], front: 0, rear: 5, active: 4, machine: { front: 0, rear: 5, size: 5 } },
      { title: "出队 10", desc: "取 data[front]=10，front=(front+1)%6=1。", line: [9, 10, 11], cells: [null, 20, 30, 40, 50, null], front: 1, rear: 5, active: 0, machine: { front: 1, rear: 5, size: 4 } },
      { title: "再入队 60，回绕", desc: "rear=5 时下一个位置是 0；data[5]=60 后 rear=0。", line: [3, 4], cells: [60, 20, 30, 40, 50, null], front: 1, rear: 0, active: 5, machine: { front: 1, rear: 0, size: 5 } },
    ],
    render(s) {
      let cells = s.cells.map((v, i) => {
        const cls = ["ds-queue-cell"];
        if (i === s.front) cls.push("is-front");
        if (i === s.rear) cls.push("is-rear");
        if (i === s.active) cls.push("is-active");
        return `<div class="${cls.join(" ")}"><small>${i}</small>${v ?? ""}</div>`;
      }).join("");
      return `<div class="ds-queue-wrap"><div class="ds-queue-cells">${cells}</div><div class="ds-queue-meta"><span>front = ${s.front}</span><span>rear = ${s.rear}</span><span>空位保留：满条件 (rear+1)%Max==front</span></div></div>`;
    },
    notes: "<b>循环队列</b><ul><li>空：front==rear。</li><li>满：(rear+1)%Max==front。</li><li>长度：(rear-front+Max)%Max。</li><li>空一个位置是为了区分空和满。</li></ul>",
  };

  // 05 tree
  MODULES.tree = {
    group: "TREE · 树", title: "二叉树先序遍历",
    intro: "先访问根，再递归左子树，再递归右子树。",
    code: [
      "void PreOrder(BinTree T) {",
      "    if (T != NULL) {",
      "        visit(T);",
      "        PreOrder(T->lchild);",
      "        PreOrder(T->rchild);",
      "    }",
      "}",
    ],
    steps: [
      { title: "从根 A 开始", desc: "先序：根 → 左 → 右。进入 A。", line: [1, 2], active: 0, done: [], machine: { current: "A", output: "A" } },
      { title: "访问 A，进入左子树 B", desc: "A 输出后，递归左孩子 B。", line: [3, 4], active: 1, done: [0], machine: { current: "B", output: "A B" } },
      { title: "访问 B，进入左孩子 D", desc: "B 输出后，递归 D。", line: [3, 4], active: 3, done: [0, 1], machine: { current: "D", output: "A B D" } },
      { title: "D 无左孩子，回退访问 E", desc: "D 的左右都空，回到 B，进入右孩子 E。", line: [4, 5], active: 4, done: [0, 1, 3], machine: { current: "E", output: "A B D E" } },
      { title: "回到 A，进入右子树 C", desc: "左子树完成，回到 A，进入 C。", line: [5, 4], active: 2, done: [0, 1, 3, 4], machine: { current: "C", output: "A B D E C" } },
      { title: "访问 F", desc: "C 的左孩子 F。", line: [4], active: 5, done: [0, 1, 2, 3, 4], machine: { current: "F", output: "A B D E C F" } },
      { title: "访问 G，结束", desc: "C 的右孩子 G；最终先序 A B D E C F G。", line: [5], active: 6, done: [0, 1, 2, 3, 4, 5], machine: { current: "G", output: "A B D E C F G" } },
    ],
    render(s) { return treeSVG(s.active, s.done); },
    notes: "<b>三种遍历</b><ul><li>先序：根左右 → A B D E C F G</li><li>中序：左根右 → D B E A F C G</li><li>后序：左右根 → D E B F G C A</li></ul>",
  };

  // 06/07 graph
  const GRAPH_EDGES = [[0, 1, null], [0, 2, null], [1, 3, null], [2, 4, null], [3, 5, null], [4, 5, null]];
  function graphModule(mode) {
    const isDfs = mode === "dfs";
    const order = isDfs ? [0, 1, 3, 5, 4, 2] : [0, 1, 2, 3, 4, 5];
    const steps = order.map((node, i) => ({
      title: `${isDfs ? "DFS" : "BFS"} 访问 ${node}`,
      desc: isDfs
        ? `沿邻接点一路深入；当前访问顶点 ${node}。`
        : `把 ${node} 入队/出队，再访问它的未访问邻接点。`,
      line: isDfs ? [2, 3, 5] : [2, 4, 5, 6],
      active: node,
      visited: order.slice(0, i + 1),
      activeEdges: i === 0 ? [] : [`${Math.min(order[i - 1], node)}-${Math.max(order[i - 1], node)}`],
      machine: isDfs
        ? { current: node, stack: order.slice(0, i + 1).join("→"), visited: order.slice(0, i + 1).join(",") }
        : { current: node, queue: order.slice(Math.max(0, i - 1), i + 1).join("→"), visited: order.slice(0, i + 1).join(",") },
    }));
    return {
      group: "GRAPH · 图", title: isDfs ? "DFS 深度优先" : "BFS 广度优先",
      intro: isDfs ? "一条路走到黑，走不通再回退。" : "一层一层访问，用队列保存待访问顶点。",
      code: isDfs ? [
        "void DeepSearch(int k) {",
        "    Visit(k);",
        "    V[k] = 1;",
        "    for (EdgeNode* p = AdjList[k].first; p; p = p->next) {",
        "        if (!V[p->adjvex])",
        "            DeepSearch(p->adjvex);",
        "    }",
        "}",
      ] : [
        "void WideSearch(int start) {",
        "    Visit(start); V[start] = 1;",
        "    EnQueue(&Q, start);",
        "    while (!QueueEmpty(&Q)) {",
        "        DeQueue(&Q, k);",
        "        for (EdgeNode* p = AdjList[k].first; p; p = p->next) {",
        "            if (!V[p->adjvex]) {",
        "                Visit(p->adjvex); V[p->adjvex] = 1;",
        "                EnQueue(&Q, p->adjvex);",
        "            }",
        "        }",
        "    }",
        "}",
      ],
      steps,
      render(s) { return graphSVG(GRAPH_NODES, GRAPH_EDGES, { active: s.active, visited: s.visited, activeEdges: s.activeEdges, showWeights: false }); },
      notes: isDfs
        ? "<b>DFS</b><ul><li>递归/栈。</li><li>访问顺序：0,1,3,5,4,2。</li><li>注意访问标记和回溯。</li></ul>"
        : "<b>BFS</b><ul><li>队列。</li><li>访问顺序：0,1,2,3,4,5。</li><li>入队时就标记 visited，避免重复入队。</li></ul>",
    };
  }
  MODULES.dfs = graphModule("dfs");
  MODULES.bfs = graphModule("bfs");

  // 08 dijkstra
  const DIJ_NODES = GRAPH_NODES;
  const DIJ_EDGES = [
    [0, 1, 7], [0, 2, 9], [0, 5, 14], [1, 2, 10], [1, 3, 15],
    [2, 3, 11], [2, 5, 2], [3, 4, 6], [4, 5, 9],
  ];
  const dijkstraDistances = [
    [0, "∞", "∞", "∞", "∞", "∞"],
    [0, 7, 9, "∞", "∞", 14],
    [0, 7, 9, 22, "∞", 14],
    [0, 7, 9, 20, "∞", 11],
    [0, 7, 9, 20, "∞", 11],
    [0, 7, 9, 20, 20, 11],
    [0, 7, 9, 20, 20, 11],
  ];
  MODULES.dijkstra = {
    group: "GRAPH · 图", title: "Dijkstra 最短路径",
    intro: "每次从 T 中选 d 最小的点加入 S，再用它松弛邻接点。",
    code: [
      "d[source].w = 0;",
      "for (int k = 0; k < n; ++k) {",
      "    int u = -1;",
      "    for (int i = 0; i < n; ++i)",
      "        if (!visited[i] && (u == -1 || d[i].w < d[u].w)) u = i;",
      "    if (u == -1 || d[u].w == INF) break;",
      "    visited[u] = true;",
      "    for (EdgeNode* p = AdjList[u].first; p; p = p->next) {",
      "        int v = p->adjvex;",
      "        if (!visited[v] && d[u].w + p->weight < d[v].w) {",
      "            d[v].w = d[u].w + p->weight;",
      "            parent[v] = u;",
      "        }",
      "    }",
      "}",
    ],
    steps: [
      { title: "初始化", desc: "源点 0 距离为 0，其余为 ∞；S 为空。", line: [1], selected: [], active: -1, d: dijkstraDistances[0], activeEdges: [], machine: { selected: "—", d: "0,∞,∞,∞,∞,∞" } },
      { title: "选 0 加入 S", desc: "0 的 d 最小；接下来松弛 0 的邻边。", line: [2, 3, 7], selected: [0], active: 0, d: dijkstraDistances[0], activeEdges: [], machine: { selected: "0", d: "0,∞,∞,∞,∞,∞" } },
      { title: "松弛 0 的邻边", desc: "1=7，2=9，5=14；parent 记录 0。", line: [8, 9, 10, 11], selected: [0], active: 0, d: dijkstraDistances[1], activeEdges: ["0-1", "0-2", "0-5"], machine: { selected: "0", d: "0,7,9,∞,∞,14" } },
      { title: "选 1 加入 S", desc: "T 中 1 的 d=7 最小。", line: [2, 3, 7], selected: [0, 1], active: 1, d: dijkstraDistances[1], activeEdges: [], machine: { selected: "0,1", d: "0,7,9,∞,∞,14" } },
      { title: "松弛 1 的邻边", desc: "1→3 得 22；1→2 得 17，比 9 大，不更新。", line: [8, 9, 10, 11], selected: [0, 1], active: 1, d: dijkstraDistances[2], activeEdges: ["1-2", "1-3"], machine: { selected: "0,1", d: "0,7,9,22,∞,14" } },
      { title: "选 2 加入 S", desc: "d[2]=9 最小；松弛 2→3=20，2→5=11。", line: [2, 3, 7, 8, 9, 10], selected: [0, 1, 2], active: 2, d: dijkstraDistances[3], activeEdges: ["2-3", "2-5"], machine: { selected: "0,1,2", d: "0,7,9,20,∞,11" } },
      { title: "选 5 加入 S", desc: "d[5]=11；5→4 得 20。", line: [2, 3, 7, 8, 9, 10], selected: [0, 1, 2, 5], active: 5, d: dijkstraDistances[5], activeEdges: ["5-4"], machine: { selected: "0,1,2,5", d: "0,7,9,20,∞,11" } },
      { title: "选 3 加入 S", desc: "d[3]=20；3→4 得 26，比 20 大，不更新。", line: [2, 3, 7, 8, 9, 10], selected: [0, 1, 2, 5, 3], active: 3, d: dijkstraDistances[4], activeEdges: ["3-4"], machine: { selected: "0,1,2,5,3", d: "0,7,9,20,20,11" } },
      { title: "选 4，完成", desc: "最终 d=[0,7,9,20,20,11]；路径通过 parent 回溯。", line: [2, 3], selected: [0, 1, 2, 5, 3, 4], active: 4, d: dijkstraDistances[5], activeEdges: [], machine: { selected: "全部", d: "0,7,9,20,20,11" } },
    ],
    render(s) {
      const table = `<table class="ds-table"><thead><tr><th>v</th>${s.d.map((_, i) => `<th>${i}</th>`).join("")}</tr></thead><tbody><tr><td>d</td>${s.d.map((v) => `<td class="${v === "∞" ? "is-inf" : ""}">${v}</td>`).join("")}</tr></tbody></table>`;
      return graphSVG(DIJ_NODES, DIJ_EDGES, { active: s.active, visited: s.selected, selectedEdges: s.activeEdges, distances: s.d }) + table;
    },
    notes: "<b>Dijkstra 步骤</b><ul><li>选 d 最小的未确定点。</li><li>加入 S，松弛所有出边。</li><li>边权必须非负。</li><li>最终 d=[0,7,9,20,20,11]。</li></ul>",
  };

  // 09 prim
  const PRIM_EDGES = [
    [0, 1, 6], [0, 2, 1], [0, 3, 5], [1, 2, 5], [2, 3, 5],
    [2, 4, 6], [2, 5, 4], [3, 5, 2], [4, 5, 6],
  ];
  const primSteps = [
    { title: "初始化", desc: "key 全为 ∞，parent 全为 -1；从 0 开始。", line: [1, 2], selected: [], active: -1, keys: ["0", "∞", "∞", "∞", "∞", "∞"], edges: [], machine: { selected: "—", total: 0 } },
    { title: "选 0，更新邻边", desc: "0-1=6，0-2=1，0-3=5；key[2] 最小。", line: [3, 4, 6, 7], selected: [0], active: 0, keys: ["0", "6", "1", "5", "∞", "∞"], edges: [], machine: { selected: "0", total: 0 } },
    { title: "选 2，加入边 0-2", desc: "权值 1；更新 2 的邻边：1=5，3=5，4=6，5=4。", line: [3, 4, 6, 7], selected: [0, 2], active: 2, keys: ["0", "5", "1", "5", "6", "4"], edges: ["0-2"], machine: { selected: "0,2", total: 1 } },
    { title: "选 5，加入边 2-5", desc: "权值 4；更新 3=2，4=6。", line: [3, 4, 6, 7], selected: [0, 2, 5], active: 5, keys: ["0", "5", "1", "2", "6", "4"], edges: ["0-2", "2-5"], machine: { selected: "0,2,5", total: 5 } },
    { title: "选 3，加入边 5-3", desc: "权值 2；3 的邻边没有更小更新。", line: [3, 4, 6, 7], selected: [0, 2, 5, 3], active: 3, keys: ["0", "5", "1", "2", "6", "4"], edges: ["0-2", "2-5", "5-3"], machine: { selected: "0,2,5,3", total: 7 } },
    { title: "选 1，加入边 2-1", desc: "权值 5；更新 4=3（1-4）。", line: [3, 4, 6, 7], selected: [0, 2, 5, 3, 1], active: 1, keys: ["0", "5", "1", "2", "3", "4"], edges: ["0-2", "2-5", "5-3", "2-1"], machine: { selected: "0,2,5,3,1", total: 12 } },
    { title: "选 4，加入边 1-4", desc: "权值 3；最小生成树完成，总权值 15。", line: [3, 4, 7], selected: [0, 2, 5, 3, 1, 4], active: 4, keys: ["0", "5", "1", "2", "3", "4"], edges: ["0-2", "2-5", "5-3", "2-1", "1-4"], machine: { selected: "全部", total: 15 } },
  ];
  const primKeys = [
    "初始化：key 全为 ∞，parent 全为 -1；0 的 key=0，表示从 0 开始扩展。",
    "选中 0：把 0 加入已选集合 S；用 0 的邻边更新 key[1]=6、key[2]=1、key[3]=5。",
    "选中 2：key[2]=1 最小；加入 2 后更新 key[1]=5、key[3]=5、key[4]=6、key[5]=4。",
    "选中 5：key[5]=4 最小；加入 5 后更新 key[3]=2，key[4]=6 不变。",
    "选中 3：key[3]=2 最小；加入 3 后没有更小的邻边可更新。",
    "选中 1：key[1]=5 最小；加入 1 后更新 key[4]=3。",
    "选中 4：key[4]=3 最小；6 个顶点全部进入 S，总权值 1+4+2+5+3=15。",
  ];
  primSteps.forEach((s, i) => s.key = primKeys[i]);
  MODULES.prim = {
    group: "GRAPH · 图", title: "Prim 最小生成树",
    intro: "从一个顶点开始，每次选连接已选集合与未选集合的最小边。",
    code: [
      "for (int i = 0; i < n; ++i) { key[i] = INF; parent[i] = -1; }",
      "key[start] = 0;",
      "for (int k = 0; k < n; ++k) {",
      "    int u = -1;",
      "    for (int i = 0; i < n; ++i)",
      "        if (!used[i] && (u == -1 || key[i] < key[u])) u = i;",
      "    used[u] = true; total += key[u];",
      "    for (int v = 0; v < n; ++v)",
      "        if (!used[v] && w[u][v] < key[v]) {",
      "            key[v] = w[u][v]; parent[v] = u;",
      "        }",
      "}",
    ],
    steps: primSteps,
    render(s) {
      const table = `<table class="ds-table"><thead><tr><th>v</th>${s.keys.map((_, i) => `<th>${i}</th>`).join("")}</tr></thead><tbody><tr><td>key</td>${s.keys.map((v) => `<td class="${v === "∞" ? "is-inf" : ""}">${v}</td>`).join("")}</tr></tbody></table>`;
      return graphSVG(DIJ_NODES, PRIM_EDGES, { active: s.active, visited: s.selected, selectedEdges: s.edges, distances: s.keys }) + table;
    },
    notes: "<b>Prim</b><ul><li>每次选最小 key。</li><li>加入 S 后更新邻边。</li><li>MST 权值 15。</li><li>选边：0-2,2-5,5-3,2-1,1-4。</li></ul>",
  };

  // 10 kruskal
  const KRUSKAL_EDGES = [
    [0, 2, 1], [3, 5, 2], [1, 4, 3], [2, 5, 4], [0, 3, 5],
    [1, 2, 5], [2, 3, 5], [0, 1, 6], [4, 5, 6],
  ];
  const kruskalSteps = [
    { title: "按边权升序排序", desc: "Kruskal 先看最小的边：0-2(1)、3-5(2)、1-4(3)、2-5(4)……", line: [1, 2], selected: [], activeEdge: "", total: 0, machine: { result: "—", total: 0 } },
    { title: "选 0-2（权 1）", desc: "0 和 2 属于不同集合，加入；并查集合并。", line: [3, 4, 5, 6, 7], selected: ["0-2"], activeEdge: "0-2", total: 1, machine: { result: "0-2", total: 1 } },
    { title: "选 3-5（权 2）", desc: "3 和 5 不同集合，加入。", line: [3, 4, 5, 6, 7], selected: ["0-2", "3-5"], activeEdge: "3-5", total: 3, machine: { result: "0-2,3-5", total: 3 } },
    { title: "选 1-4（权 3）", desc: "1 和 4 不同集合，加入。", line: [3, 4, 5, 6, 7], selected: ["0-2", "3-5", "1-4"], activeEdge: "1-4", total: 6, machine: { result: "0-2,3-5,1-4", total: 6 } },
    { title: "选 2-5（权 4）", desc: "2 和 5 不同集合，加入，两个分量合并。", line: [3, 4, 5, 6, 7], selected: ["0-2", "3-5", "1-4", "2-5"], activeEdge: "2-5", total: 10, machine: { result: "0-2,3-5,1-4,2-5", total: 10 } },
    { title: "跳过 0-3（权 5）", desc: "0 和 3 已经在同一集合，加入会成环。", line: [3, 4, 5], selected: ["0-2", "3-5", "1-4", "2-5"], activeEdge: "0-3", total: 10, machine: { result: "0-2,3-5,1-4,2-5", total: 10 } },
    { title: "选 1-2（权 5）", desc: "1 和 2 不同集合；加入后所有顶点连通，共 5 条边。", line: [3, 4, 5, 6, 7], selected: ["0-2", "3-5", "1-4", "2-5", "1-2"], activeEdge: "1-2", total: 15, machine: { result: "0-2,3-5,1-4,2-5,1-2", total: 15 } },
    { title: "完成", desc: "MST 总权值 15：0-2(1)、3-5(2)、1-4(3)、2-5(4)、1-2(5)。", line: [8], selected: ["0-2", "3-5", "1-4", "2-5", "1-2"], activeEdge: "", total: 15, machine: { result: "5 条边", total: 15 } },
  ];
  const kruskalKeys = [
    "排序：按边权升序得到 0-2(1)、3-5(2)、1-4(3)、2-5(4)、0-3(5)、1-2(5)……",
    "检查 0-2(1)：find(0) 与 find(2) 不同，说明不成环，加入结果集。",
    "检查 3-5(2)：find(3) 与 find(5) 不同，加入；当前有 2 条边。",
    "检查 1-4(3)：find(1) 与 find(4) 不同，加入；当前有 3 条边。",
    "检查 2-5(4)：find(2) 与 find(5) 不同，两个分量合并；当前有 4 条边。",
    "检查 0-3(5)：find(0) 与 find(3) 已经相同，加入会成环，跳过。",
    "检查 1-2(5)：find(1) 与 find(2) 不同，加入后 5 条边，所有顶点连通。",
    "完成：MST 总权值 15；Kruskal 通过并查集保证每一步都不成环。",
  ];
  kruskalSteps.forEach((s, i) => s.key = kruskalKeys[i]);
  MODULES.kruskal = {
    group: "GRAPH · 图", title: "Kruskal 最小生成树",
    intro: "按边权从小到大排序，用并查集判断是否成环。",
    code: [
      "sort(edges, edges + edgeCount, byWeight);",
      "for (int i = 0; i < edgeCount; ++i) {",
      "    int u = edges[i].u, v = edges[i].v;",
      "    if (find(u) != find(v)) {",
      "        unionSet(u, v);",
      "        result[resultCount++] = edges[i];",
      "        total += edges[i].w;",
      "    }",
      "}",
    ],
    steps: kruskalSteps,
    render(s) {
      const rows = KRUSKAL_EDGES.map(([u, v, w], i) => {
        const key = `${u}-${v}`;
        const picked = s.selected.includes(key);
        const active = s.activeEdge === key;
        return `<tr class="${active ? "is-active" : ""}"><td>${i + 1}</td><td>${u} - ${v}</td><td>${w}</td><td>${picked ? "加入" : active ? "检查" : "—"}</td></tr>`;
      }).join("");
      const table = `<table class="ds-table"><thead><tr><th>#</th><th>边</th><th>权</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table>`;
      return graphSVG(DIJ_NODES, KRUSKAL_EDGES, { active: -1, visited: [], selectedEdges: s.selected, activeEdges: s.activeEdge ? [s.activeEdge] : [] }) + table;
    },
    notes: "<b>Kruskal</b><ul><li>边排序 + 并查集。</li><li>不成环就加入。</li><li>选够 n-1=5 条边停止。</li><li>MST 总权值 15。</li></ul>",
  };

  // 11 knapsack
  const ITEMS = [[2, 3], [3, 4], [4, 5], [5, 6]];
  const CAP = 5;
  const dpTableData = (() => {
    const dp = Array.from({ length: 5 }, () => Array(CAP + 1).fill(0));
    for (let i = 1; i <= 4; i++) {
      for (let j = 0; j <= CAP; j++) {
        dp[i][j] = dp[i - 1][j];
        if (j >= ITEMS[i - 1][0]) dp[i][j] = Math.max(dp[i][j], dp[i - 1][j - ITEMS[i - 1][0]] + ITEMS[i - 1][1]);
      }
    }
    return dp;
  })();
  const knapSteps = [
    { title: "初始化 dp 表", desc: "dp[0][j]=0；i 表示前 i 件物品，j 表示容量。", line: [1, 2], row: 0, activeCell: null, selected: [], machine: { i: 0, j: 0, best: 0 } },
    { title: "第 1 件：w=2, v=3", desc: "容量 ≥2 时选它，dp[1][2..5]=3。", line: [3, 4, 5, 6, 7], row: 1, activeCell: [1, 2], selected: [], machine: { i: 1, w: 2, v: 3, best: 3 } },
    { title: "第 2 件：w=3, v=4", desc: "容量 ≥3 时可以选；dp[2][5]=7。", line: [3, 4, 5, 6, 7], row: 2, activeCell: [2, 5], selected: [], machine: { i: 2, w: 3, v: 4, best: 7 } },
    { title: "第 3 件：w=4, v=5", desc: "容量 4 选它得 5，容量 5 选它得 5，不如 7。", line: [3, 4, 5, 6, 7], row: 3, activeCell: [3, 4], selected: [], machine: { i: 3, w: 4, v: 5, best: 7 } },
    { title: "第 4 件：w=5, v=6", desc: "容量 5 选它得 6，仍不如 7。", line: [3, 4, 5, 6, 7], row: 4, activeCell: [4, 5], selected: [], machine: { i: 4, w: 5, v: 6, best: 7 } },
    { title: "回溯选择", desc: "dp[4][5]=7 来自 dp[3][5]；dp[2][5]=7 来自 dp[1][2]+4，因此选第 1、2 件。", line: [8, 9, 10], row: 2, activeCell: [2, 5], selected: [1, 2], machine: { selected: "1,2", best: 7 } },
    { title: "完成", desc: "最大价值 7；0/1 背包每件只能选一次。", line: [10], row: 4, activeCell: null, selected: [1, 2], machine: { selected: "1,2", best: 7 } },
  ];
  MODULES.knapsack = {
    group: "ALGORITHM DESIGN · 算法设计", title: "0/1 背包",
    intro: "dp[i][j]：前 i 件物品、容量 j 的最大价值；选或不选。",
    code: [
      "for (int i = 1; i <= n; ++i) {",
      "    for (int j = 0; j <= capacity; ++j) {",
      "        dp[i][j] = dp[i - 1][j];",
      "        if (j >= weight[i - 1]) {",
      "            dp[i][j] = max(dp[i][j],",
      "                dp[i - 1][j - weight[i - 1]] + value[i - 1]);",
      "        }",
      "    }",
      "}",
      "// 回溯：比较 dp[i][j] 与 dp[i-1][j]",
      "if (dp[i][j] != dp[i - 1][j]) selected[i] = true;",
    ],
    steps: knapSteps,
    render(s) { return `<div class="ds-stage-title">weight = [2,3,4,5] · value = [3,4,5,6] · capacity = 5</div>` + dpTable(dpTableData, s.row, s.activeCell, s.selected); },
    notes: "<b>0/1 背包</b><ul><li>每件物品选或不选。</li><li>二维表最直观；一维滚动数组要倒序。</li><li>结果 7，选择第 1、2 件。</li></ul>",
  };

  // 11 activity
  const ACTS = [
    [1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16],
  ];
  const ACT_SELECTED = [0, 3, 7, 10];
  const activitySteps = [
    { title: "按结束时间排序", desc: "结束时间升序后，活动 1 最早结束。", line: [1, 2], chosen: [], active: -1, lastEnd: 0, machine: { lastEnd: 0, selected: "—" } },
    { title: "选择活动 1", desc: "活动 1：[1,4]，结束最早，选它。", line: [2, 3], chosen: [0], active: 0, lastEnd: 4, machine: { lastEnd: 4, selected: "1" } },
    { title: "跳过活动 2、3", desc: "开始时间 3、0 都早于上一活动结束 4，不相容。", line: [4], chosen: [0], active: -1, lastEnd: 4, machine: { lastEnd: 4, selected: "1" } },
    { title: "选择活动 4", desc: "活动 4：[5,7]，5 ≥ 4，相容。", line: [2, 3], chosen: [0, 3], active: 3, lastEnd: 7, machine: { lastEnd: 7, selected: "1,4" } },
    { title: "选择活动 8", desc: "活动 8：[8,11]，8 ≥ 7，相容。", line: [2, 3], chosen: [0, 3, 7], active: 7, lastEnd: 11, machine: { lastEnd: 11, selected: "1,4,8" } },
    { title: "选择活动 11", desc: "活动 11：[12,16]，12 ≥ 11，相容。", line: [2, 3], chosen: [0, 3, 7, 10], active: 10, lastEnd: 16, machine: { lastEnd: 16, selected: "1,4,8,11" } },
    { title: "完成", desc: "最多 4 个相容活动：1、4、8、11。贪心策略是每次选结束最早的活动。", line: [4], chosen: [0, 3, 7, 10], active: -1, lastEnd: 16, machine: { lastEnd: 16, selected: "1,4,8,11" } },
  ];
  MODULES.activity = {
    group: "ALGORITHM DESIGN · 算法设计", title: "活动安排",
    intro: "同一资源、活动不相容；每次选结束时间最早且相容的活动。",
    code: [
      "void GreedyActivitySelector(int n, const int b[], const int e[], int A[]) {",
      "    int j = 1;",
      "    A[1] = 1;",
      "    for (int i = 2; i <= n; ++i) {",
      "        if (b[i] >= e[j]) { A[i] = 1; j = i; }",
      "        else A[i] = 0;",
      "    }",
      "}",
    ],
    steps: activitySteps,
    render(s) {
      return `<div class="ds-activity">${ACTS.map(([b, e], i) => {
        const cls = ["ds-activity-bar"];
        if (s.chosen.includes(i)) cls.push("is-active");
        if (s.active === i) cls.push("is-active");
        return `<div class="${cls.join(" ")}">活动 ${i + 1}<small>${b} → ${e}</small></div>`;
      }).join("")}</div>`;
    },
    notes: "<b>活动安排</b><ul><li>先按结束时间升序。</li><li>每次选结束最早且 start ≥ last_end 的活动。</li><li>结果 1、4、8、11。</li><li>0/1 背包不能简单按单位价值贪心。</li></ul>",
  };

  // ------------------------------------------------------------ UI
  function notesFor(module, s) {
    const key = s.key || s.desc;
    return `<div class="ds-key-step"><span>本步操作 · STEP ${step + 1}</span><b>${s.title}</b><p>${key}</p></div>` +
      `<div class="ds-key-module"><span>模块要点</span>${module.notes}</div>`;
  }

  function render() {
    const module = MODULES[current];
    const s = module.steps[step];
    titleEl.textContent = module.title;
    kickerEl.textContent = module.group;
    introEl.textContent = module.intro;
    noteLink.href = "note-ds.html";
    visual.innerHTML = module.render(s);
    stepCount.textContent = `STEP ${step + 1} / ${module.steps.length}`;
    stepTotal.textContent = `${module.steps.length} steps`;
    stepTitle.textContent = s.title;
    stepDesc.textContent = s.desc;
    codeEl.innerHTML = codeHTML(module.code, s.line || []);
    codeStep.textContent = `step ${step + 1}`;
    notesEl.innerHTML = notesFor(module, s);
    const machine = s.machine || {};
    machineEl.innerHTML = Object.entries(machine).map(([k, v]) => chip(k, v)).join("") || chip("state", "ready");
    progress.innerHTML = module.steps.map((_, i) => `<i class="${i < step ? "is-done" : i === step ? "is-current" : ""}"></i>`).join("");
    $("#ds-prev").disabled = step === 0;
    $("#ds-next").disabled = step === module.steps.length - 1;
    $("#ds-play").textContent = timer ? "■ 停止" : "▶ 自动";
  }

  function selectModule(id) {
    if (!MODULES[id]) return;
    stop();
    current = id;
    step = 0;
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.ds === id));
    render();
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    if ($("#ds-play")) $("#ds-play").textContent = "▶ 自动";
  }

  tabs.forEach((t) => t.addEventListener("click", () => selectModule(t.dataset.ds)));
  $("#ds-next").addEventListener("click", () => { if (step < MODULES[current].steps.length - 1) { step++; render(); } });
  $("#ds-prev").addEventListener("click", () => { if (step > 0) { step--; render(); } });
  $("#ds-reset").addEventListener("click", () => { stop(); step = 0; render(); });
  $("#ds-play").addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (step >= MODULES[current].steps.length - 1) step = 0;
    render();
    timer = setInterval(() => {
      if (step >= MODULES[current].steps.length - 1) stop();
      else { step++; render(); }
    }, 1200);
    render();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea,select")) return;
    if (e.key === "ArrowRight") $("#ds-next").click();
    if (e.key === "ArrowLeft") $("#ds-prev").click();
  });

  render();
})();
