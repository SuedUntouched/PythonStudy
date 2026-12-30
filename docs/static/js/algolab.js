(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const tabs = $$(".algo-tab");
  const visual = $("#algo-visual");
  const stepCount = $("#algo-step-count");
  const stepTotal = $("#algo-step-total");
  const stepTitle = $("#algo-step-title");
  const stepDesc = $("#algo-step-desc");
  const formula = $("#algo-formula");
  const code = $("#algo-code");
  const codeStep = $("#algo-code-step");
  const notes = $("#algo-notes");
  const progress = $("#algo-progress");
  const title = $("#algo-title");
  const kicker = $("#algo-kicker");
  const intro = $("#algo-intro");
  const noteLink = $("#algo-note-link");

  let current = "stats";
  let step = 0;
  let timer = null;

  // ------------------------------------------------------------------ helpers
  const X = (v, min, max, left = 55, right = 710) => left + ((v - min) / (max - min)) * (right - left);
  const Y = (v, min, max, top = 30, bottom = 250) => bottom - ((v - min) / (max - min)) * (bottom - top);

  function axes(w = 760, h = 285, xLabels = [], yLabels = []) {
    let s = "";
    s += `<line x1="55" y1="250" x2="710" y2="250" class="algo-axis"/>`;
    s += `<line x1="55" y1="20" x2="55" y2="250" class="algo-axis"/>`;
    xLabels.forEach((v, i) => {
      const x = X(v, xLabels[0], xLabels[xLabels.length - 1]);
      s += `<line x1="${x}" y1="250" x2="${x}" y2="255" class="algo-axis"/><text x="${x}" y="272" text-anchor="middle" class="algo-tick">${v}</text>`;
    });
    yLabels.forEach((v) => {
      const y = Y(v, yLabels[0], yLabels[yLabels.length - 1]);
      s += `<line x1="50" y1="${y}" x2="55" y2="${y}" class="algo-axis"/><text x="45" y="${y + 3}" text-anchor="end" class="algo-tick">${v}</text>`;
    });
    return s;
  }

  function algoLabel(text, x, y, cls = "algo-label") {
    return `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${esc(text)}</text>`;
  }

  function point(x, y, cls = "algo-point", label = "") {
    return `<circle cx="${x}" cy="${y}" r="4.5" class="${cls}"/>${label ? algoLabel(label, x, y - 9, "algo-note") : ""}`;
  }

  // ------------------------------------------------------------------ 01 stats
  const statsData = [2, 3, 3, 4, 5, 6, 8, 9];
  const statsMean = 5;
  const statsMedian = 4.5;
  const statsVar = 5.5;
  const statsSteps = [
    { title: "收集样本", desc: "先把一组观测值放在数轴上。统计的第一步不是套公式，而是确认数据本身。", formula: "样本 X = [2, 3, 3, 4, 5, 6, 8, 9]" },
    { title: "找中心：均值与中位数", desc: "均值把所有数加起来再平均；中位数把数据排序后取中间位置，极端值对中位数影响更小。", formula: "均值 μ = Σxᵢ / n = 40 / 8 = 5\n中位数 = (4 + 5) / 2 = 4.5" },
    { title: "看离散：每个点到均值的距离", desc: "只看均值会丢失“数据有多散”。把每个样本减去均值，得到偏差 xᵢ − μ。", formula: "偏差 dᵢ = xᵢ − μ\nΣdᵢ = 0（正负抵消，所以不能直接平均偏差）" },
    { title: "方差与标准差", desc: "把偏差平方，避免正负抵消；平方的平均就是方差，开根号得到标准差。", formula: "σ² = Σ(xᵢ − μ)² / n = 44 / 8 = 5.5\nσ = √5.5 ≈ 2.345" },
    { title: "箱线图：看分布形状", desc: "最小值、Q1、中位数、Q3、最大值把数据分成五段，可以快速发现偏态和异常值。", formula: "min=2, Q1=3, median=4.5, Q3=6.5, max=9\nIQR = Q3 − Q1 = 3.5" },
  ];
  function renderStats(s) {
    let body = axes(760, 300, [2, 4, 6, 8], [0, 2, 4, 6, 8, 10]);
    statsData.forEach((v) => {
      body += point(X(v, 0, 10), Y(v, 0, 10), v === 5 ? "algo-point b" : "algo-point");
    });
    if (s >= 1) {
      body += `<line x1="${X(statsMean, 0, 10)}" y1="20" x2="${X(statsMean, 0, 10)}" y2="250" class="algo-line"/>`;
      body += algoLabel("均值 μ = 5", X(statsMean, 0, 10) + 34, 38);
      body += `<line x1="${X(statsMedian, 0, 10)}" y1="20" x2="${X(statsMedian, 0, 10)}" y2="250" class="algo-line soft"/>`;
      body += algoLabel("中位数 4.5", X(statsMedian, 0, 10) - 36, 57, "algo-note");
    }
    if (s >= 2) {
      statsData.forEach((v) => {
        body += `<line x1="${X(v, 0, 10)}" y1="${Y(v, 0, 10)}" x2="${X(statsMean, 0, 10)}" y2="${Y(statsMean, 0, 10)}" class="algo-line soft" opacity=".45"/>`;
      });
      body += algoLabel("偏差 = 点到均值的距离", 520, 285, "algo-note");
    }
    if (s >= 3) {
      body += `<rect x="490" y="48" width="210" height="54" rx="8" fill="rgba(45,212,191,.06)" stroke="rgba(45,212,191,.3)"/>`;
      body += algoLabel(`σ² = ${statsVar}`, 595, 70, "algo-label");
      body += algoLabel(`σ ≈ 2.345`, 595, 88, "algo-note");
    }
    if (s >= 4) {
      const q1 = X(3, 0, 10), q3 = X(6.5, 0, 10), med = X(4.5, 0, 10), min = X(2, 0, 10), max = X(9, 0, 10);
      body += `<line x1="${min}" y1="330" x2="${max}" y2="330" class="algo-axis"/>`;
      body += `<line x1="${min}" y1="322" x2="${min}" y2="338" class="algo-axis"/><line x1="${max}" y1="322" x2="${max}" y2="338" class="algo-axis"/>`;
      body += `<rect x="${q1}" y="315" width="${q3 - q1}" height="30" class="algo-box"/>`;
      body += `<line x1="${med}" y1="315" x2="${med}" y2="345" class="algo-line"/>`;
      body += algoLabel("min 2", min, 355, "algo-note") + algoLabel("Q1 3", q1, 355, "algo-note") + algoLabel("Q3 6.5", q3, 355, "algo-note") + algoLabel("max 9", max, 355, "algo-note");
      body += algoLabel("箱线图", 595, 330, "algo-label");
    }
    return svg(760, 370, body);
  }

  // ------------------------------------------------------------------ 02 regression
  const regX = [1, 2, 3, 4, 5];
  const regY = [2, 3, 5, 6, 8];
  const regSlope = 1;
  const regIntercept = 1.8;
  const regSteps = [
    { title: "把样本画成散点", desc: "线性回归先看 x 与 y 是否有线性趋势；每个点是一条样本。", formula: "数据：(1,2), (2,3), (3,5), (4,6), (5,8)" },
    { title: "先猜一条线", desc: "模型假设 y = wx + b。初始线 y = 0.5x + 1 只是一个起点。", formula: "ŷ = wx + b\n初始 w=0.5, b=1" },
    { title: "计算残差与损失", desc: "每个真实点到预测线的竖直距离是残差；残差平方和越小，线越贴合。", formula: "残差 eᵢ = yᵢ − ŷᵢ\nMSE = (1/n)Σeᵢ²" },
    { title: "最小二乘求最优参数", desc: "对损失求导并令零，得到闭式解；也可以沿着负梯度方向迭代。", formula: "w = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)² = 1\nb = ȳ − w x̄ = 1.8" },
    { title: "用最优线预测", desc: "把新的 x 代入 y = x + 1.8，得到预测值；回归完成的是“连续值预测”。", formula: "ŷ = 1.0x + 1.8\nx=6 → ŷ=7.8" },
  ];
  function renderRegression(s) {
    let body = axes(760, 300, [1, 2, 3, 4, 5], [0, 2, 4, 6, 8, 10]);
    regX.forEach((x, i) => {
      const px = X(x, 0, 6), py = Y(regY[i], 0, 10);
      body += point(px, py, "algo-point b", `(${x},${regY[i]})`);
    });
    const line = (w, b, cls, label) => {
      const x1 = X(0.5, 0, 6), y1 = Y(w * 0.5 + b, 0, 10);
      const x2 = X(5.7, 0, 6), y2 = Y(w * 5.7 + b, 0, 10);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>` + (label ? algoLabel(label, 560, 45 + (label.includes("最优") ? 22 : 0), "algo-note") : "");
    };
    if (s < 3) body += line(0.5, 1, "algo-line", "初始线 y=0.5x+1");
    if (s >= 2 && s < 3) {
      regX.forEach((x, i) => {
        const px = X(x, 0, 6), py = Y(regY[i], 0, 10), pyh = Y(0.5 * x + 1, 0, 10);
        body += `<line x1="${px}" y1="${py}" x2="${px}" y2="${pyh}" class="algo-line soft"/>`;
      });
    }
    if (s >= 3) {
      body += line(regSlope, regIntercept, "algo-line", "最优线 y=x+1.8");
      if (s === 4) body += point(X(6, 0, 6), Y(7.8, 0, 10), "algo-point b", "预测 7.8");
    }
    body += `<text x="590" y="285" text-anchor="middle" class="algo-note">MSE 越小，线越贴合</text>`;
    return svg(760, 310, body);
  }

  // ------------------------------------------------------------------ 03 logistic
  const c0 = [[1, 1], [1.5, 2], [2, 1.2], [2.5, 2.2]];
  const c1 = [[4, 4], [4.5, 5], [5, 4.2], [5.5, 5.2]];
  const logisticSteps = [
    { title: "准备二分类数据", desc: "逻辑回归处理“是/否”分类；这里蓝点是类别 0，青点是类别 1。", formula: "类别 y ∈ {0, 1}" },
    { title: "线性部分 z = w·x + b", desc: "先算一个线性分数 z；它可能从负到正，但本身不是概率。", formula: "z = w₁x₁ + w₂x₂ + b\n本图取 z = −x₁ + x₂" },
    { title: "Sigmoid 变成概率", desc: "Sigmoid 把任意实数压到 0~1，解释为属于类别 1 的概率。", formula: "σ(z) = 1 / (1 + e⁻ᶻ)\np = σ(z)" },
    { title: "用 0.5 作为决策阈值", desc: "p ≥ 0.5 判为 1，否则判为 0；等价于 z ≥ 0 的线性边界。", formula: "ŷ = 1 if p ≥ 0.5 else 0\nz=0 → −x₁+x₂=0" },
    { title: "分类完成", desc: "决策边界把平面分成两个区域；逻辑回归训练就是用交叉熵调整 w、b。", formula: "交叉熵 L = −[y log p + (1−y)log(1−p)]" },
  ];
  function renderLogistic(s) {
    const mapX = (v) => X(v, 0, 7), mapY = (v) => Y(v, 0, 7);
    let body = axes(760, 300, [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]);
    c0.forEach(([x, y]) => body += point(mapX(x), mapY(y), "algo-point"));
    c1.forEach(([x, y]) => body += point(mapX(x), mapY(y), "algo-point b"));
    if (s >= 1) {
      c0.concat(c1).forEach(([x, y]) => {
        const z = -x + y;
        body += `<text x="${mapX(x) + 7}" y="${mapY(y) - 6}" class="algo-note">z=${z.toFixed(1)}</text>`;
      });
    }
    if (s >= 2) {
      body += `<rect x="495" y="38" width="205" height="62" rx="8" fill="rgba(45,212,191,.06)" stroke="rgba(45,212,191,.3)"/>`;
      body += algoLabel("σ(0)=0.5", 597, 60) + algoLabel("σ(2)≈0.88", 597, 80, "algo-note");
    }
    if (s >= 3) body += `<line x1="${mapX(0)}" y1="${mapY(0)}" x2="${mapX(7)}" y2="${mapY(7)}" class="algo-line" stroke="#f5b942"/><text x="${mapX(4.1)}" y="${mapY(4.7)}" class="algo-note">决策边界 z=0</text>`;
    if (s >= 4) {
      body += `<text x="380" y="285" text-anchor="middle" class="algo-note">边界上方判为 1，下方判为 0</text>`;
    }
    return svg(760, 310, body);
  }

  // ------------------------------------------------------------------ 04 KNN
  const knnData = [
    { x: 2, y: 2, c: "A" }, { x: 2.5, y: 3, c: "A" }, { x: 3, y: 2.4, c: "A" },
    { x: 5, y: 5, c: "B" }, { x: 5.5, y: 4.5, c: "B" }, { x: 5.2, y: 5.7, c: "B" },
  ];
  const knnQuery = { x: 4, y: 3.5 };
  const knnSorted = knnData.map((p, i) => ({ ...p, i, d: Math.hypot(p.x - knnQuery.x, p.y - knnQuery.y) })).sort((a, b) => a.d - b.d);
  const knnSteps = [
    { title: "准备训练样本与查询点", desc: "已有带标签的样本；新样本（红点）需要判断属于 A 还是 B。", formula: "训练集 D，查询点 q=(4, 3.5)" },
    { title: "计算到每个样本的距离", desc: "KNN 不训练参数，它把查询点和所有样本逐一比较；通常用欧氏距离。", formula: "d(q,p) = √[(qₓ−pₓ)² + (qᵧ−pᵧ)²]" },
    { title: "选出最近的 K 个邻居", desc: "把距离从小到大排序，取前 K 个。K=3 时选出最近的 3 个点。", formula: "K=3\n最近：B(0.71), B(0.71), A(1.12)" },
    { title: "邻居投票", desc: "分类问题让 K 个邻居投票；票数最多的类别就是预测结果。", formula: "A: 1 票，B: 2 票 → B 胜" },
    { title: "得到预测类别", desc: "KNN 的预测依赖 K、距离度量和样本尺度；使用前通常要标准化。", formula: "ŷ = argmax_c Σ 1[yᵢ=c]" },
  ];
  function renderKnn(s) {
    const mx = (v) => X(v, 0, 7), my = (v) => Y(v, 0, 7);
    let body = axes(760, 300, [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]);
    knnData.forEach((p) => body += point(mx(p.x), my(p.y), p.c === "A" ? "algo-point" : "algo-point b", p.c));
    body += point(mx(knnQuery.x), my(knnQuery.y), "algo-point", "q");
    body = body.replace('class="algo-point"', 'class="algo-point"');
    if (s >= 1) {
      knnData.forEach((p) => body += `<line x1="${mx(knnQuery.x)}" y1="${my(knnQuery.y)}" x2="${mx(p.x)}" y2="${my(p.y)}" class="algo-line soft" opacity=".6"/>`);
    }
    if (s >= 2) {
      knnSorted.slice(0, 3).forEach((p) => {
        body += `<circle cx="${mx(p.x)}" cy="${my(p.y)}" r="12" fill="none" stroke="#f5b942" stroke-width="1.3"/>`;
      });
    }
    if (s >= 3) {
      body += `<rect x="475" y="40" width="225" height="54" rx="8" fill="rgba(45,212,191,.06)" stroke="rgba(45,212,191,.3)"/>`;
      body += algoLabel("最近 3 个：B / B / A", 588, 62, "algo-label") + algoLabel("投票结果：B", 588, 81, "algo-note");
    }
    if (s >= 4) body += algoLabel("回归/KNN 分类完成", 390, 285, "algo-note");
    return svg(760, 310, body);
  }

  // ------------------------------------------------------------------ 05 naive bayes
  const bayesRows = [
    ["晴", "热", "是"], ["晴", "热", "是"], ["阴", "热", "是"], ["雨", "凉", "否"],
    ["雨", "凉", "否"], ["阴", "凉", "否"], ["晴", "凉", "是"], ["阴", "热", "否"],
  ];
  const bayesSteps = [
    { title: "把样本整理成频率表", desc: "朴素贝叶斯从数据里数频数：先看类别，再看每个特征在类别下的条件频率。", formula: "P(类别) 与 P(特征 | 类别)" },
    { title: "计算先验概率", desc: "训练集中“是/否”的比例就是先验；它反映类别本身有多常见。", formula: "P(是)=4/8=0.5\nP(否)=4/8=0.5" },
    { title: "计算条件似然", desc: "在“是”的样本中数“晴”的次数，在“否”的样本中数“晴”的次数。", formula: "P(晴|是)=3/4=0.75\nP(晴|否)=0" },
    { title: "相乘得到后验分数", desc: "朴素贝叶斯假设特征条件独立，所以把各特征的条件概率相乘，再乘先验。", formula: "score(c)=P(c)∏P(xᵢ|c)\nscore(是)=0.5×0.75×...\nscore(否)=0" },
    { title: "取分数最大的类别", desc: "哪个类别的后验分数最大，就预测哪个类别；为避免某个概率为 0，实际会做平滑。", formula: "ŷ=argmax_c score(c)\n本查询 → 是" },
  ];
  function renderBayes(s) {
    let html = `<div class="algo-table-wrap"><table class="algo-table"><thead><tr><th>天气</th><th>温度</th><th>打球</th></tr></thead><tbody>`;
    bayesRows.forEach((r) => html += `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`);
    html += `</tbody></table></div>`;
    if (s >= 1) {
      html += `<div class="prob-bars"><div><b>P(是)=0.5</b><i style="width:50%"></i></div><div><b>P(否)=0.5</b><i style="width:50%"></i></div></div>`;
    }
    if (s >= 2) html += `<div class="algo-callout">查询样本：天气=晴、温度=热<br>P(晴|是)=3/4，P(热|是)=3/4；P(晴|否)=0/4。</div>`;
    if (s >= 3) html += `<div class="formula-inline">score(是) = 0.5 × 0.75 × 0.75 ≈ 0.281<br>score(否) = 0.5 × 0 × 0.5 = 0</div>`;
    if (s >= 4) html += `<div class="algo-callout success">预测类别：是（打球）<br>如果条件概率出现 0，实际使用拉普拉斯平滑避免“一票否决”。</div>`;
    return html;
  }

  // ------------------------------------------------------------------ 06 decision tree
  const treeSteps = [
    { title: "准备带标签的数据", desc: "决策树从根节点开始，用特征把样本不断分组，直到叶子节点给出类别。", formula: "数据：天气、温度、湿度、风 → 是否打球" },
    { title: "计算当前集合的熵", desc: "熵衡量集合的“混杂程度”：全是同一类时熵为 0，越混杂熵越大。", formula: "H(S) = −Σ pᵢ log₂ pᵢ\nH(4是,4否)=1.0" },
    { title: "尝试按某个特征切分", desc: "按“天气”分成晴、阴、雨三组；分别计算三个子集的熵。", formula: "H(晴)=0.918, H(阴)=0.918, H(雨)=0" },
    { title: "计算信息增益", desc: "用切分前的熵减去切分后的加权熵；增益越大，这个特征越能区分类别。", formula: "Gain = H(S) − Σ(|Sᵥ|/|S|)H(Sᵥ)" },
    { title: "选最大增益特征作为根", desc: "重复“切分—算增益—选特征”，递归生成子树；最后做剪枝防止过拟合。", formula: "根节点：天气\n子节点继续选择增益最大的特征" },
  ];
  function renderTree(s) {
    const rows = [
      ["晴", "热", "高", "弱", "否"], ["晴", "热", "高", "强", "否"], ["阴", "热", "高", "弱", "是"],
      ["雨", "凉", "高", "弱", "是"], ["雨", "凉", "低", "强", "否"], ["阴", "凉", "低", "强", "是"],
      ["晴", "凉", "低", "弱", "是"], ["阴", "热", "低", "弱", "是"],
    ];
    let html = `<div class="algo-table-wrap"><table class="algo-table"><thead><tr><th>天气</th><th>温度</th><th>湿度</th><th>风</th><th>打球</th></tr></thead><tbody>`;
    rows.forEach((r) => html += `<tr>${r.map((v) => `<td>${v}</td>`).join("")}</tr>`);
    html += `</tbody></table></div>`;
    if (s >= 1) html += `<div class="algo-callout">根节点熵 H(S)=1.0（4 是、4 否，最混杂）</div>`;
    if (s >= 2) html += `<div class="treesplit"><span>天气</span><b>晴</b><b>阴</b><b>雨</b></div>`;
    if (s >= 3) html += `<div class="prob-bars"><div><b>天气信息增益</b><i style="width:66%"></i></div><div><b>温度信息增益</b><i style="width:14%"></i></div><div><b>湿度信息增益</b><i style="width:8%"></i></div></div>`;
    if (s >= 4) {
      html += `<div class="tree-svg">${svg(700, 250, `
        <line x1="350" y1="35" x2="170" y2="100" class="algo-axis"/><line x1="350" y1="35" x2="350" y2="100" class="algo-axis"/><line x1="350" y1="35" x2="530" y2="100" class="algo-axis"/>
        <rect x="300" y="15" width="100" height="38" rx="8" class="algo-box"/>${algoLabel("天气", 350, 39)}
        <rect x="125" y="100" width="90" height="34" rx="7" class="algo-box"/>${algoLabel("晴", 170, 122)}
        <rect x="305" y="100" width="90" height="34" rx="7" class="algo-box"/>${algoLabel("阴", 350, 122)}
        <rect x="485" y="100" width="90" height="34" rx="7" class="algo-box"/>${algoLabel("雨", 530, 122)}
        <line x1="170" y1="134" x2="170" y2="175" class="algo-axis"/><line x1="350" y1="134" x2="350" y2="175" class="algo-axis"/><line x1="530" y1="134" x2="530" y2="175" class="algo-axis"/>
        <rect x="120" y="175" width="100" height="34" rx="17" class="algo-box"/>${algoLabel("否", 170, 197)}
        <rect x="300" y="175" width="100" height="34" rx="17" class="algo-box"/>${algoLabel("是", 350, 197)}
        <rect x="480" y="175" width="100" height="34" rx="17" class="algo-box"/>${algoLabel("是", 530, 197)}
      `)}</div>`;
    }
    return html;
  }

  // ------------------------------------------------------------------ 07 K-means
  const kmPoints = [[1, 1], [1.5, 1.5], [1, 2.2], [5, 5], [5.5, 4.5], [6, 5.2]];
  const kmA = [[1.2, 1.3], [1.4, 1.6], [1.1, 2.0]];
  const kmB = [[5.2, 4.8], [5.6, 4.7], [5.8, 5.2]];
  const kmC1 = [1.17, 1.63], kmC2 = [5.53, 4.9];
  const kmeansSteps = [
    { title: "准备数据与 K", desc: "K-means 是无监督算法；先指定簇数 K，这里 K=2。", formula: "K=2，样本点无标签" },
    { title: "初始化两个质心", desc: "随机选两个点作为初始质心；不同初始化可能得到不同局部最优。", formula: "c₁=(1.2,1.3), c₂=(5.8,5.2)" },
    { title: "分配每个点到最近质心", desc: "计算点到两个质心的距离，归入较近的簇。", formula: "labelᵢ = argmin_k ||xᵢ−cₖ||²" },
    { title: "重新计算质心", desc: "每个簇的新质心 = 簇内所有点的平均值。", formula: "cₖ = (1/|Cₖ|)Σxᵢ" },
    { title: "重复直到收敛", desc: "分配和更新交替进行，直到质心不再移动或达到迭代次数。", formula: "目标 J=ΣₖΣ_{x∈Cₖ}||x−cₖ||²" },
  ];
  function renderKmeans(s) {
    const mx = (v) => X(v, 0, 7), my = (v) => Y(v, 0, 7);
    let body = axes(760, 300, [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]);
    const groups = s >= 2 ? [kmA, kmB] : [kmPoints.slice(0, 3), kmPoints.slice(3)];
    groups.flat().forEach((p, i) => {
      const isA = i < 3;
      body += point(mx(p[0]), my(p[1]), isA ? "algo-point" : "algo-point b");
    });
    if (s >= 1) {
      const centers = s >= 3 ? [kmC1, kmC2] : [[1.2, 1.3], [5.8, 5.2]];
      centers.forEach((p, i) => {
        body += `<path d="M ${mx(p[0]) - 7} ${my(p[1])} L ${mx(p[0]) + 7} ${my(p[1])} M ${mx(p[0])} ${my(p[1]) - 7} L ${mx(p[0])} ${my(p[1]) + 7}" stroke="${i ? "#60a5fa" : "#2dd4bf"}" stroke-width="2.5"/>`;
        body += algoLabel(i ? "c₂" : "c₁", mx(p[0]), my(p[1]) - 13, "algo-note");
      });
    }
    if (s >= 2) body += `<text x="380" y="285" text-anchor="middle" class="algo-note">${s >= 4 ? "质心稳定，停止迭代" : "按最近质心着色"}</text>`;
    return svg(760, 310, body);
  }

  // ------------------------------------------------------------------ 08 perceptron
  const perSteps = [
    { title: "准备线性可分数据", desc: "感知机是最简单的线性分类器；它寻找一条直线把两类点分开。", formula: "y ∈ {−1, +1}" },
    { title: "初始化权重与偏置", desc: "权重决定直线方向，偏置决定直线平移；初始值通常取 0 或随机小数。", formula: "w=(1,1), b=−4\n边界：x₁+x₂−4=0" },
    { title: "找被分错的样本", desc: "若 yᵢ(w·xᵢ+b) ≤ 0，说明这个点被分错，需要调整参数。", formula: "错误条件：yᵢ(w·xᵢ+b) ≤ 0" },
    { title: "用错误样本更新", desc: "把权重往正确方向推：w←w+ηyᵢxᵢ，b←b+ηyᵢ。", formula: "w ← w + η yᵢ xᵢ\nb ← b + η yᵢ" },
    { title: "重复直到没有错误", desc: "在线性可分数据上，感知机收敛；不可分时不会稳定停止。", formula: "更新后重新检查所有样本" },
  ];
  function renderPerceptron(s) {
    const pts = [
      { x: 1, y: 1, c: -1 }, { x: 2, y: 1, c: -1 }, { x: 1.5, y: 2, c: -1 },
      { x: 4, y: 4, c: 1 }, { x: 5, y: 4.5, c: 1 }, { x: 4.5, y: 5.2, c: 1 },
    ];
    const mx = (v) => X(v, 0, 7), my = (v) => Y(v, 0, 7);
    let body = axes(760, 300, [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]);
    pts.forEach((p) => body += point(mx(p.x), my(p.y), p.c === 1 ? "algo-point b" : "algo-point", p.c === 1 ? "+" : "−"));
    const line = (w1, w2, b, cls = "algo-line") => {
      const x1 = 0.2, x2 = 6.4;
      const y1 = (-b - w1 * x1) / w2, y2 = (-b - w1 * x2) / w2;
      return `<line x1="${mx(x1)}" y1="${my(y1)}" x2="${mx(x2)}" y2="${my(y2)}" class="${cls}"/>`;
    };
    if (s >= 1) body += line(1, 1, -4);
    if (s >= 2) {
      body += `<circle cx="${mx(2)}" cy="${my(1)}" r="12" fill="none" stroke="#fb7185" stroke-width="1.5"/>`;
      body += algoLabel("错误点", mx(2), my(1) - 18, "algo-note");
    }
    if (s >= 3) body += line(1.5, 1.2, -4.6, "algo-line soft");
    if (s >= 4) body += algoLabel("更新后边界移动", 550, 45, "algo-note");
    return svg(760, 310, body);
  }

  // ------------------------------------------------------------------ 09 BP
  const bpNodes = [
    { id: "x1", x: 110, y: 100, label: "x₁", val: "1.0" }, { id: "x2", x: 110, y: 210, label: "x₂", val: "0.5" },
    { id: "h1", x: 350, y: 90, label: "h₁", val: "0.61" }, { id: "h2", x: 350, y: 220, label: "h₂", val: "0.55" },
    { id: "o", x: 590, y: 155, label: "ŷ", val: "0.57" },
  ];
  const bpEdges = [["x1", "h1"], ["x1", "h2"], ["x2", "h1"], ["x2", "h2"], ["h1", "o"], ["h2", "o"]];
  const bpSteps = [
    { title: "搭好网络结构", desc: "输入层 2 个节点、隐藏层 2 个节点、输出层 1 个节点；每条连接都有一个权重。", formula: "输入 x → 隐藏 h=σ(W₁x+b₁) → 输出 ŷ=σ(W₂h+b₂)" },
    { title: "前向传播：输入到隐藏层", desc: "把输入乘权重、加偏置，再经过激活函数，得到隐藏层输出。", formula: "z₁=W₁x+b₁\nh=σ(z₁)" },
    { title: "前向传播：隐藏到输出", desc: "隐藏层输出继续乘权重，得到网络预测值。", formula: "ŷ=σ(W₂h+b₂)" },
    { title: "计算损失", desc: "用预测值和真实标签算误差；二分类常用交叉熵或平方损失。", formula: "L=(y−ŷ)² 或交叉熵" },
    { title: "反向传播：输出层梯度", desc: "从损失往回求导，得到输出层权重的梯度。", formula: "δₒ=(ŷ−y)·σ′(zₒ)" },
    { title: "反向传播：隐藏层梯度", desc: "把输出层误差按权重传回隐藏层，再乘激活函数导数。", formula: "δₕ=(W₂ᵀδₒ)⊙σ′(zₕ)" },
    { title: "更新权重", desc: "沿负梯度方向更新所有权重和偏置，重复前向/反向，损失逐渐下降。", formula: "W ← W − η·∂L/∂W" },
  ];
  function renderBP(s) {
    const byId = Object.fromEntries(bpNodes.map((n) => [n.id, n]));
    let body = "";
    bpEdges.forEach(([a, b]) => {
      const A = byId[a], B = byId[b];
      const active = (s >= 1 && s <= 3) || (s >= 5 && s <= 6);
      body += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" class="algo-line ${active ? "" : "soft"}" opacity="${active ? ".75" : ".2"}"/>`;
    });
    bpNodes.forEach((n) => {
      const active = (s === 0) || (s >= 1 && s <= 3) || (s >= 5 && s <= 6);
      body += `<circle cx="${n.x}" cy="${n.y}" r="29" fill="${active ? "rgba(45,212,191,.12)" : "rgba(148,184,210,.05)"}" stroke="${active ? "#2dd4bf" : "#315169"}" stroke-width="1.5"/>`;
      body += algoLabel(n.label, n.x, n.y - 2, "algo-label");
      body += algoLabel(n.val, n.x, n.y + 14, "algo-note");
    });
    body += algoLabel("输入层", 110, 270, "algo-note") + algoLabel("隐藏层", 350, 270, "algo-note") + algoLabel("输出层", 590, 270, "algo-note");
    if (s >= 3) body += `<rect x="460" y="25" width="200" height="46" rx="8" fill="rgba(251,113,133,.06)" stroke="rgba(251,113,133,.3)"/>${algoLabel("Loss = (1 − 0.57)² ≈ 0.18", 560, 53, "algo-note")}`;
    return svg(760, 300, body);
  }

  // ------------------------------------------------------------------ 10 CNN
  const cnnInput = [
    [1, 0, 1, 0, 1],
    [0, 1, 1, 0, 1],
    [1, 1, 0, 1, 0],
    [0, 1, 1, 1, 0],
    [1, 0, 1, 0, 1],
  ];
  const cnnKernel = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
  function convAt(r, c) {
    let sum = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sum += cnnInput[r + i][c + j] * cnnKernel[i][j];
    return sum;
  }
  const cnnOut = Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => convAt(r, c)));
  const cnnSteps = [
    { title: "输入是一张数字矩阵", desc: "CNN 不把图像当一长串数字，而是保留空间结构；这里是 5×5 的单通道输入。", formula: "输入尺寸 H×W=5×5" },
    { title: "放上卷积核", desc: "3×3 卷积核是一个可学习的小矩阵；它只在局部窗口里看数据。", formula: "kernel 3×3" },
    { title: "逐元素相乘再求和", desc: "窗口和卷积核对应位置相乘，9 个乘积加起来得到输出特征图的一个值。", formula: "out[r,c]=ΣΣ input[r+i,c+j]·kernel[i,j]" },
    { title: "滑窗：每次移动 stride", desc: "卷积核向右、向下移动，重复计算；步长决定输出尺寸。", formula: "Hout=(H−K+2P)/S+1\n(5−3+0)/1+1=3" },
    { title: "得到完整特征图", desc: "所有窗口算完，得到 3×3 的特征图，数值越大代表该局部模式越明显。", formula: "输出 3×3" },
    { title: "池化压缩", desc: "最大池化取每个小区域的最大值，保留显著特征并降低分辨率。", formula: "MaxPool 2×2 → 更小的特征图" },
  ];
  function renderCNN(s) {
    const cell = 48, ox = 45, oy = 35;
    let body = "";
    const drawGrid = (arr, x, y, highlight) => {
      let out = "";
      arr.forEach((row, r) => row.forEach((v, c) => {
        const active = highlight && highlight(r, c);
        out += `<rect x="${x + c * cell}" y="${y + r * cell}" width="${cell - 2}" height="${cell - 2}" rx="4" fill="${active ? "rgba(245,185,66,.35)" : "rgba(45,212,191,.08)"}" stroke="${active ? "#f5b942" : "rgba(45,212,191,.25)"}"/>`;
        out += algoLabel(String(v), x + c * cell + cell / 2 - 1, y + r * cell + cell / 2 + 4, "algo-label");
      }));
      return out;
    };
    body += drawGrid(cnnInput, ox, oy);
    const kx = 350, ky = 35;
    cnnKernel.forEach((row, r) => row.forEach((v, c) => {
      body += `<rect x="${kx + c * 38}" y="${ky + r * 38}" width="36" height="36" rx="4" fill="rgba(96,165,250,.1)" stroke="rgba(96,165,250,.4)"/>`;
      body += algoLabel(String(v), kx + c * 38 + 18, ky + r * 38 + 24, "algo-label");
    }));
    body += algoLabel("输入 5×5", ox + 120, 310);
    body += algoLabel("卷积核 3×3", kx + 57, 175);
    if (s >= 1) {
      const active = s >= 3 ? 1 : 0;
      body += `<rect x="${ox + active * cell - 2}" y="${oy + active * cell - 2}" width="${cell * 3 - 2}" height="${cell * 3 - 2}" rx="5" fill="none" stroke="#f5b942" stroke-width="2.5"/>`;
    }
    if (s >= 4) {
      const ox2 = 570, oy2 = 35;
      body += drawGrid(cnnOut, ox2, oy2);
      body += algoLabel("特征图 3×3", ox2 + 72, 205);
    }
    if (s >= 5) body += `<rect x="570" y="230" width="145" height="30" rx="7" fill="rgba(96,165,250,.1)" stroke="rgba(96,165,250,.35)"/>${algoLabel("MaxPool", 642, 250, "algo-note")}`;
    return svg(760, 330, body);
  }

  // ------------------------------------------------------------------ 11 RNN
  const rnnSeq = [1, 2, 3, 4];
  const rnnH = [];
  let h = 0;
  rnnSeq.forEach((x) => { h = Math.tanh(0.5 * x + 0.3 * h); rnnH.push(h); });
  const rnnSteps = [
    { title: "序列输入", desc: "RNN 按时间顺序处理序列；每个时间步接收一个输入 xₜ。", formula: "x = [1, 2, 3, 4]" },
    { title: "第一个时间步", desc: "当前输入与上一时刻隐藏状态一起进入同一个单元。", formula: "h₁=tanh(Wx₁+Uh₀+b)" },
    { title: "隐藏状态向后传递", desc: "隐藏状态像“记忆”一样传给下一个时间步；参数 W、U 在所有时间步共享。", formula: "hₜ=tanh(Wxₜ+Uhₜ₋₁+b)" },
    { title: "继续到序列末尾", desc: "每个时间步都更新记忆；可以取最后隐藏状态或所有输出做预测。", formula: "h₄ 包含整个序列的信息" },
    { title: "输出与反向传播", desc: "输出层给出预测，BPTT 沿时间反向传播梯度；长序列容易梯度消失。", formula: "L=Σₜ Lₜ\n梯度沿时间链式相乘" },
  ];
  function renderRNN(s) {
    let body = "";
    const y = 130;
    rnnSeq.forEach((x, i) => {
      const cx = 100 + i * 160;
      body += `<rect x="${cx - 35}" y="${y - 35}" width="70" height="70" rx="12" fill="rgba(45,212,191,.08)" stroke="${s > i ? "#2dd4bf" : "#315169"}"/>`;
      body += algoLabel(`h${i + 1}`, cx, y - 5, "algo-label") + algoLabel(s > i ? rnnH[i].toFixed(2) : "—", cx, y + 18, "algo-note");
      body += `<text x="${cx}" y="${y + 70}" text-anchor="middle" class="algo-note">x${i + 1}=${x}</text>`;
      if (i < 3) body += `<line x1="${cx + 35}" y1="${y}" x2="${cx + 125}" y2="${y}" class="algo-line" opacity="${s > i ? ".8" : ".25"}"/>`;
    });
    body += algoLabel("h₀=0", 35, 130, "algo-note");
    if (s >= 4) body += `<rect x="610" y="215" width="120" height="34" rx="8" fill="rgba(245,185,66,.08)" stroke="rgba(245,185,66,.4)"/>${algoLabel("输出 ŷ", 670, 237, "algo-note")}`;
    return svg(760, 285, body);
  }

  // ------------------------------------------------------------------ definitions
  const ALGOS = {
    stats: { group: "CHAPTER 03 · 统计分析", title: "描述统计", intro: "均值、方差、箱线图：先把数据看明白。", note: "stats", steps: statsSteps, render: renderStats, notes: `<b>统计不是只算一个数</b><ul><li>均值对极端值敏感，中位数更稳健。</li><li>方差/标准差描述离散程度。</li><li>箱线图能看偏态和异常值。</li></ul>` },
    regression: { group: "CHAPTER 03/04 · 回归", title: "线性回归", intro: "用一条直线拟合连续值，理解损失和最小二乘。", note: "ml", steps: regSteps, render: renderRegression, notes: `<b>回归在做什么</b><ul><li>模型：ŷ=wx+b。</li><li>损失：残差平方和/MSE。</li><li>解：最小二乘闭式解或梯度下降。</li><li>评估：MSE、MAE、R²。</li></ul>` },
    logistic: { group: "CHAPTER 04 · 分类", title: "逻辑回归", intro: "线性分数 + Sigmoid → 二分类概率。", note: "ml", steps: logisticSteps, render: renderLogistic, notes: `<b>分类边界</b><ul><li>Sigmoid 把 z 映射到 0~1。</li><li>阈值 0.5 对应 z=0。</li><li>训练用交叉熵，而不是 MSE。</li></ul>` },
    knn: { group: "CHAPTER 04 · 分类", title: "KNN", intro: "找最近的 K 个邻居，让邻居投票。", note: "ml", steps: knnSteps, render: renderKnn, notes: `<b>KNN 的关键</b><ul><li>没有显式训练，预测时计算距离。</li><li>K 太小易受噪声影响，K 太大易欠拟合。</li><li>距离前通常要标准化。</li></ul>` },
    bayes: { group: "CHAPTER 04 · 分类", title: "朴素贝叶斯", intro: "先验 × 条件似然 → 后验，取最大类别。", note: "ml", steps: bayesSteps, render: renderBayes, notes: `<b>为什么叫“朴素”</b><ul><li>假设特征在给定类别下条件独立。</li><li>用频率估计概率，计算快。</li><li>零概率要用平滑处理。</li></ul>` },
    tree: { group: "CHAPTER 04 · 分类", title: "决策树 ID3", intro: "用信息增益选择切分特征，递归生成树。", note: "ml", steps: treeSteps, render: renderTree, notes: `<b>ID3 的核心</b><ul><li>熵衡量混杂程度。</li><li>信息增益 = 切分前熵 − 切分后加权熵。</li><li>增益越大，特征越适合做根。</li><li>C4.5 用增益率，CART 用基尼指数。</li></ul>` },
    kmeans: { group: "CHAPTER 04 · 聚类", title: "K-means", intro: "分配 → 更新质心 → 再分配，直到收敛。", note: "ml", steps: kmeansSteps, render: renderKmeans, notes: `<b>K-means 的要点</b><ul><li>必须事先指定 K。</li><li>对初始化敏感，可能局部最优。</li><li>用肘部法则选 K。</li><li>距离前通常要标准化。</li></ul>` },
    perceptron: { group: "CHAPTER 05 · 神经网络", title: "感知机", intro: "被分错就调整权重，直到线性可分。", note: "dl", steps: perSteps, render: renderPerceptron, notes: `<b>感知机</b><ul><li>线性分类器：y=sign(w·x+b)。</li><li>错误驱动更新，学习率控制步长。</li><li>无法解决 XOR，需要多层网络。</li></ul>` },
    bp: { group: "CHAPTER 05 · 神经网络", title: "BP 神经网络", intro: "前向算预测，反向算梯度，再更新参数。", note: "dl", steps: bpSteps, render: renderBP, notes: `<b>前向 + 反向</b><ul><li>前向：输入 → 隐藏 → 输出。</li><li>损失：预测与真实标签的差。</li><li>反向：链式法则求每层梯度。</li><li>更新：W←W−η∂L/∂W。</li></ul>` },
    cnn: { group: "CHAPTER 05 · 卷积网络", title: "CNN 卷积", intro: "卷积核在输入上滑动，提取局部特征。", note: "dl", steps: cnnSteps, render: renderCNN, notes: `<b>卷积的四个关键词</b><ul><li>局部连接、权值共享。</li><li>stride 控制步长，padding 控制边界。</li><li>输出尺寸：Hout=(H−K+2P)/S+1。</li><li>池化降低分辨率、保留显著特征。</li></ul>` },
    rnn: { group: "CHAPTER 05 · 序列模型", title: "RNN", intro: "隐藏状态沿时间传递，让网络记住上文。", note: "dl", steps: rnnSteps, render: renderRNN, notes: `<b>RNN 的时间维度</b><ul><li>每个时间步共享同一组参数。</li><li>隐藏状态 hₜ 传递历史信息。</li><li>BPTT 沿时间反向传播。</li><li>长序列容易梯度消失/爆炸。</li></ul>` },
  };

  // ------------------------------------------------------------------ UI
  let stepValue = 0;
  let timerId = null;

  function currentAlgo() { return ALGOS[current]; }

  function render() {
    const algo = currentAlgo();
    const total = algo.steps.length;
    const s = algo.steps[stepValue];
    title.textContent = algo.title;
    kicker.textContent = algo.group;
    intro.textContent = algo.intro;
    noteLink.href = `note-${algo.note}.html`;
    visual.innerHTML = algo.render(stepValue);
    stepCount.textContent = `STEP ${stepValue + 1} / ${total}`;
    stepTotal.textContent = `${total} steps`;
    stepTitle.textContent = s.title;
    stepDesc.textContent = s.desc;
    formula.textContent = s.formula;
    code.textContent = s.code || codeFor(current, stepValue);
    codeStep.textContent = `step ${stepValue + 1}`;
    notes.innerHTML = s.notes || algo.notes;
    progress.innerHTML = algo.steps.map((_, i) => `<i class="${i < stepValue ? "is-done" : i === stepValue ? "is-current" : ""}"></i>`).join("");
    $("#algo-prev").disabled = stepValue === 0;
    $("#algo-next").disabled = stepValue === total - 1;
    $("#algo-play").textContent = timerId ? "■ 停止" : "▶ 自动";
  }

  function codeFor(algo, i) {
    const lib = {
      stats: "import numpy as np\n\nx = np.array([2,3,3,4,5,6,8,9])\nmean = x.mean()\nmedian = np.median(x)\nvar = x.var()\nstd = x.std()\nprint(mean, median, var, std)",
      regression: "import numpy as np\n\nx = np.array([1,2,3,4,5])\ny = np.array([2,3,5,6,8])\nw, b = np.polyfit(x, y, 1)\nprint('slope=', w, 'intercept=', b)",
      logistic: "import numpy as np\n\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))\n\nz = -x1 + x2\np = sigmoid(z)\ny_hat = (p >= 0.5).astype(int)",
      knn: "from sklearn.neighbors import KNeighborsClassifier\n\nmodel = KNeighborsClassifier(n_neighbors=3)\nmodel.fit(X_train, y_train)\ny_pred = model.predict([query])",
      bayes: "from sklearn.naive_bayes import GaussianNB\n\nmodel = GaussianNB()\nmodel.fit(X_train, y_train)\ny_pred = model.predict([query])",
      tree: "from sklearn.tree import DecisionTreeClassifier\n\nmodel = DecisionTreeClassifier(criterion='entropy')\nmodel.fit(X_train, y_train)\ny_pred = model.predict([query])",
      kmeans: "from sklearn.cluster import KMeans\n\nmodel = KMeans(n_clusters=2, n_init=10)\nlabels = model.fit_predict(X)\nprint(model.cluster_centers_)",
      perceptron: "from sklearn.linear_model import Perceptron\n\nmodel = Perceptron(eta0=0.1)\nmodel.fit(X, y)\nprint(model.coef_, model.intercept_)",
      bp: "import torch\n\nh = torch.sigmoid(x @ W1 + b1)\ny_hat = torch.sigmoid(h @ W2 + b2)\nloss = torch.nn.functional.binary_cross_entropy(y_hat, y)\nloss.backward()\noptimizer.step()",
      cnn: "import torch.nn as nn\n\nconv = nn.Conv2d(1, 1, kernel_size=3, stride=1, padding=0)\ny = conv(x)  # 5x5 -> 3x3\npool = nn.MaxPool2d(2)\ny2 = pool(y)",
      rnn: "import torch.nn as nn\n\nrnn = nn.RNN(input_size=1, hidden_size=4, batch_first=True)\nout, hn = rnn(x)  # 沿时间更新隐藏状态\nprint(out.shape, hn.shape)",
    };
    return lib[algo] || "";
  }

  function selectAlgo(id) {
    if (!ALGOS[id]) return;
    current = id;
    stepValue = 0;
    stopAuto();
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.algo === id));
    render();
  }

  function next() {
    if (stepValue < currentAlgo().steps.length - 1) {
      stepValue++;
      render();
    } else {
      stopAuto();
    }
  }

  function prev() {
    if (stepValue > 0) {
      stepValue--;
      render();
    }
  }

  function startAuto() {
    if (timerId) { stopAuto(); return; }
    if (stepValue >= currentAlgo().steps.length - 1) stepValue = 0;
    render();
    timerId = setInterval(() => {
      if (stepValue >= currentAlgo().steps.length - 1) stopAuto();
      else { stepValue++; render(); }
    }, 1300);
    render();
  }

  function stopAuto() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if ($("#algo-play")) $("#algo-play").textContent = "▶ 自动";
  }

  tabs.forEach((t) => t.addEventListener("click", () => selectAlgo(t.dataset.algo)));
  $("#algo-next").addEventListener("click", next);
  $("#algo-prev").addEventListener("click", prev);
  $("#algo-reset").addEventListener("click", () => { stepValue = 0; stopAuto(); render(); });
  $("#algo-play").addEventListener("click", startAuto);
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("textarea, input, select")) return;
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  render();
})();
