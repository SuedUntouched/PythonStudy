(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  const steps = [
    {
      title: "先放好按钮和输出容器",
      desc: "在 HTML 中写一个按钮和一个 div：按钮 id 为 load-btn，输出容器 id 为 output。",
      hint: '<button id="load-btn">加载</button>\n<div id="output"></div>',
      answer: '<button id="load-btn">加载数据</button>\n<div id="output">等待加载…</div>',
      check: (s) => /id\s*=\s*["']?load-btn["']?/.test(s) && /id\s*=\s*["']?output["']?/.test(s),
    },
    {
      title: "绑定 click 事件",
      desc: "取到按钮，绑定 click 事件；先让按钮点击后输出一句话，确认事件生效。",
      hint: 'const btn = document.querySelector("#load-btn");\nbtn.addEventListener("click", () => {\n  // TODO\n});',
      answer: 'const btn = document.querySelector("#load-btn");\nconst output = document.querySelector("#output");\nbtn.addEventListener("click", () => {\n  output.textContent = "点击生效";\n});',
      check: (s) => /addEventListener\s*\(\s*["']click["']/.test(s),
    },
    {
      title: "写 async 函数与 try",
      desc: "把网络请求放进 async 函数，并用 try/catch 包住，准备处理成功和失败。",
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

  let index = 0;
  const done = new Array(steps.length).fill(false);
  const drafts = {};
  const code = $("#task-code");
  const feedback = $("#task-feedback");
  const hintBox = $("#task-hint-box");
  const answerBox = $("#task-answer-box");

  function saveDraft() {
    if (code) drafts[index] = code.value;
  }

  function renderList() {
    const list = $("#task-step-list");
    list.innerHTML = steps.map((s, i) =>
      `<button type="button" class="task-step-item ${i === index ? "is-active" : ""} ${done[i] ? "is-done" : ""}" data-step="${i}"><b>${String(i + 1).padStart(2, "0")}</b><span>${s.title}</span></button>`
    ).join("");
    list.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        saveDraft();
        index = Number(btn.dataset.step);
        render();
      });
    });
    const completed = done.filter(Boolean).length;
    $("#task-count").textContent = `${completed} / ${steps.length}`;
    $("#task-progress-bar").style.width = `${(completed / steps.length) * 100}%`;
  }

  function render() {
    const s = steps[index];
    $("#task-kicker").textContent = `STEP ${index + 1}`;
    $("#task-title").textContent = s.title;
    $("#task-desc").textContent = s.desc;
    $("#task-status").textContent = done[index] ? "已完成" : "未完成";
    $("#task-status").style.color = done[index] ? "var(--accent)" : "var(--amber)";
    if (code) code.value = drafts[index] || "";
    hintBox.textContent = s.hint;
    hintBox.hidden = true;
    answerBox.textContent = s.answer;
    answerBox.hidden = true;
    feedback.textContent = done[index] ? "已完成，可以进入下一步。" : "写完后点“检查这一步”。";
    feedback.className = "task-feedback" + (done[index] ? " is-ok" : "");
    $("#task-next").disabled = index === steps.length - 1;
    renderList();
  }

  $("#task-hint").addEventListener("click", () => { hintBox.hidden = !hintBox.hidden; });
  $("#task-answer").addEventListener("click", () => { answerBox.hidden = !answerBox.hidden; });
  $("#task-fill-answer").addEventListener("click", () => {
    code.value = steps[index].answer;
    saveDraft();
    answerBox.hidden = true;
    feedback.textContent = "参考答案已填入，点击“检查这一步”。";
    feedback.className = "task-feedback";
  });
  $("#task-check").addEventListener("click", () => {
    if (steps[index].check(code.value)) {
      done[index] = true;
      feedback.textContent = "检查通过。";
      feedback.className = "task-feedback is-ok";
      saveDraft();
      renderList();
      $("#task-status").textContent = "已完成";
      $("#task-status").style.color = "var(--accent)";
    } else {
      feedback.textContent = "还没匹配到关键代码。可以点“看伪代码”或“看答案”。";
      feedback.className = "task-feedback is-error";
    }
  });
  $("#task-next").addEventListener("click", () => {
    if (!done[index]) {
      feedback.textContent = "先点击“检查这一步”，通过后再继续。";
      feedback.className = "task-feedback is-error";
      return;
    }
    if (index < steps.length - 1) {
      saveDraft();
      index++;
      render();
    }
  });

  render();
})();
