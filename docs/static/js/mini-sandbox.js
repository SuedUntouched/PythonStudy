(() => {
  "use strict";

  const select = document.getElementById("mini-files");
  const editor = document.getElementById("mini-editor");
  const lines = document.getElementById("mini-lines");
  const highlight = document.getElementById("mini-highlight");
  const autocomplete = document.getElementById("mini-autocomplete");
  const consoleEl = document.getElementById("mini-console");
  const status = document.getElementById("mini-status");
  const initial = new URLSearchParams(location.search).get("file") || "hello.py";
  let files = [];
  let path = initial;
  let acState = { open: false, items: [], index: 0, context: null };
  let history = [];
  let historyIndex = 0;
  let lastHistoryKind = "";
  let lastHistoryTime = 0;
  const PAIRS = { "(": ")", "[": "]", "{": "}" };
  const CLOSERS = { ")": "(", "]": "[", "}": "{" };

  function setStatus(text) { status.textContent = text; }

  async function api(url, options = {}) {
    const r = await fetch(url, options);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.detail || `HTTP ${r.status}`);
    return data;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const PY_KEYWORDS = ["async", "await", "def", "class", "import", "from", "return", "yield", "try", "except", "finally", "for", "while", "if", "elif", "else", "with", "as", "pass", "break", "continue", "lambda", "raise", "in", "is", "not", "and", "or", "global", "nonlocal", "match", "case"];
  const PY_BUILTINS = ["print", "len", "range", "enumerate", "zip", "open", "dict", "list", "set", "tuple", "int", "str", "float", "bool", "bytes", "isinstance", "type", "super", "self", "asyncio", "asyncua", "ua", "np", "pd"];
  const PY_CONSTS = ["True", "False", "None"];
  const JS_KEYWORDS = ["async", "await", "const", "let", "var", "function", "return", "if", "else", "for", "of", "in", "while", "class", "new", "try", "catch", "finally", "throw", "switch", "case", "break", "continue", "typeof", "instanceof", "this", "import", "export", "from", "default", "true", "false", "null", "undefined"];
  const JS_BUILTINS = ["console", "document", "window", "fetch", "Promise", "setTimeout", "setInterval", "addEventListener", "querySelector", "querySelectorAll", "JSON", "Math", "Array", "Object", "String", "Number", "Boolean", "localStorage"];
  const SQL_KEYWORDS = ["select", "from", "where", "group", "by", "having", "order", "limit", "join", "left", "right", "inner", "outer", "on", "insert", "into", "values", "update", "set", "delete", "create", "table", "database", "alter", "drop", "index", "view", "transaction", "commit", "rollback", "primary", "key", "foreign", "references", "not", "null", "distinct", "as", "union", "all", "case", "when", "then", "else", "end", "and", "or"];
  const SUGGESTIONS = {
    py: [
      ...PY_KEYWORDS.map((label) => ({ label, kind: "keyword" })),
      ...PY_CONSTS.map((label) => ({ label, kind: "constant" })),
      ...PY_BUILTINS.map((label) => ({ label, kind: "builtin" })),
      { label: "asyncio.sleep", kind: "async" }, { label: "asyncio.create_task", kind: "async" },
      { label: "asyncio.gather", kind: "async" }, { label: "asyncio.wait_for", kind: "async" },
      { label: "asyncio.Queue", kind: "async" }, { label: "asyncio.Semaphore", kind: "async" },
    ],
    js: [...JS_KEYWORDS.map((label) => ({ label, kind: "keyword" })), ...JS_BUILTINS.map((label) => ({ label, kind: "builtin" }))],
    html: ["div", "span", "button", "input", "form", "section", "img", "a", "script", "style", "canvas"].map((label) => ({ label, kind: "tag" })),
    css: ["display", "flex", "grid", "position", "background", "color", "padding", "margin", "border", "width", "height", "gap", "overflow", "transition"].map((label) => ({ label, kind: "property" })),
    json: ["true", "false", "null"].map((label) => ({ label, kind: "constant" })),
    sql: SQL_KEYWORDS.map((label) => ({ label, kind: "keyword" })),
  };
  const NAMESPACE = {
    asyncio: ["sleep", "create_task", "gather", "wait_for", "Queue", "Semaphore", "Lock", "Event", "Condition", "to_thread"],
    np: ["array", "zeros", "ones", "arange", "mean", "std", "max", "min", "where", "reshape"],
    pd: ["DataFrame", "Series", "read_csv", "concat", "merge", "fillna", "groupby"],
    ua: ["Variant", "VariantType", "NodeId", "DataValue", "StatusCode", "AttributeIds"],
    client: ["connect", "disconnect", "get_node", "create_subscription", "get_namespace_index"],
    node: ["read_value", "read_data_value", "write_value", "get_children", "call_method"],
    document: ["querySelector", "querySelectorAll", "getElementById", "createElement", "addEventListener"],
    console: ["log", "warn", "error", "info"],
    JSON: ["parse", "stringify"],
    Math: ["max", "min", "round", "random", "floor", "abs"],
  };

  function currentExt() { return (path || "hello.py").split(".").pop().toLowerCase(); }
  function span(cls, text) { return `<span class="${cls}">${escapeHtml(text)}</span>`; }

  function highlightGeneric(code, ext) {
    let keywords = [], builtins = [], consts = [];
    let comment = "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    if (ext === "py") { keywords = PY_KEYWORDS; builtins = PY_BUILTINS; consts = PY_CONSTS; comment = "#[^\\n]*"; }
    else if (ext === "js") { keywords = JS_KEYWORDS; builtins = JS_BUILTINS; }
    else if (ext === "sql") { keywords = SQL_KEYWORDS; comment = "--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"; }
    else if (ext === "css") { comment = "\\/\\*[\\s\\S]*?\\*\\/"; }
    const bi = new Set(builtins);
    const co = new Set(consts);
    const pattern = keywords.length ? keywords.join("|") : "__never__";
    const re = new RegExp(
      `(${comment})|("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(${pattern})\\b|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_$][\\w$]*\\b)(?=\\s*\\()|(\\b[A-Za-z_$][\\w$]*\\b)`,
      "gm"
    );
    let out = "", last = 0, match;
    while ((match = re.exec(code)) !== null) {
      out += escapeHtml(code.slice(last, match.index));
      if (match[1]) out += span("syn-comment", match[1]);
      else if (match[2]) out += span("syn-string", match[2]);
      else if (match[3]) out += span(co.has(match[3]) ? "syn-const" : "syn-keyword", match[3]);
      else if (match[4]) out += span("syn-number", match[4]);
      else if (match[5]) out += span("syn-func", match[5]);
      else if (match[6]) out += bi.has(match[6]) ? span("syn-builtin", match[6]) : escapeHtml(match[6]);
      last = re.lastIndex;
    }
    return out + escapeHtml(code.slice(last));
  }

  function highlightHtml(code) {
    return code.replace(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+/g, (token) => {
      if (token.startsWith("<!--")) return span("syn-comment", token);
      if (token.startsWith("<")) return span("syn-tag", token);
      return escapeHtml(token);
    });
  }

  function highlightCode(code, ext) {
    if (!code) return "";
    if (ext === "html") return highlightHtml(code);
    return highlightGeneric(code, ext);
  }

  function refreshHighlight() { if (highlight) highlight.innerHTML = highlightCode(editor.value, currentExt()); }
  function syncScroll() {
    lines.scrollTop = editor.scrollTop;
    if (highlight) { highlight.scrollTop = editor.scrollTop; highlight.scrollLeft = editor.scrollLeft; }
  }
  function updateLines() {
    const n = editor.value.split("\n").length;
    lines.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  }
  function getLine() { return editor.value.slice(0, editor.selectionStart).split("\n").length; }
  function getCol() {
    const before = editor.value.slice(0, editor.selectionStart);
    return before.length - before.lastIndexOf("\n");
  }

  function extractSymbols(code, ext) {
    const out = [], seen = new Set();
    const add = (label, kind) => { if (label && !seen.has(label)) { seen.add(label); out.push({ label, kind }); } };
    if (ext === "py") {
      for (const m of code.matchAll(/^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)/gm)) add(m[1], "function");
      for (const m of code.matchAll(/^\s*class\s+([A-Za-z_]\w*)/gm)) add(m[1], "class");
      for (const m of code.matchAll(/^\s*([A-Za-z_]\w*)\s*(?::[^=\n]+)?=(?!=)/gm)) add(m[1], "variable");
      for (const m of code.matchAll(/^\s*for\s+([A-Za-z_]\w*)\s+in\b/gm)) add(m[1], "variable");
      for (const m of code.matchAll(/^\s*(?:import|from)\s+[^\n]*\bas\s+([A-Za-z_]\w*)/gm)) add(m[1], "alias");
    } else if (ext === "js") {
      for (const m of code.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)) add(m[1], "function");
      for (const m of code.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)) add(m[1], "variable");
      for (const m of code.matchAll(/class\s+([A-Za-z_$][\w$]*)/g)) add(m[1], "class");
    }
    return out;
  }

  function hideAutocomplete() {
    if (!autocomplete) return;
    acState.open = false;
    autocomplete.hidden = true;
    autocomplete.innerHTML = "";
  }

  function renderAutocomplete() {
    autocomplete.innerHTML = acState.items.map((item, index) => `<button type="button" class="mini-ac-item ${index === acState.index ? "is-active" : ""}" data-index="${index}" role="option"><span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.kind)}</small></button>`).join("");
  }

  function caretPoint() {
    const style = getComputedStyle(editor);
    const line = getLine(), col = getCol();
    const lineText = editor.value.split("\n")[line - 1] || "";
    const text = lineText.slice(0, col - 1).replace(/\t/g, "    ");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.font = `${style.fontSize} ${style.fontFamily}`;
    const width = ctx.measureText(text).width;
    const lineHeight = parseFloat(style.lineHeight) || 18.7;
    const rect = editor.getBoundingClientRect();
    const wrap = editor.parentElement.getBoundingClientRect();
    return { left: rect.left - wrap.left + parseFloat(style.paddingLeft) + width - editor.scrollLeft, top: rect.top - wrap.top + parseFloat(style.paddingTop) + (line - 1) * lineHeight - editor.scrollTop + lineHeight };
  }

  function positionAutocomplete() {
    if (!autocomplete || !acState.open) return;
    const p = caretPoint();
    const wrap = editor.parentElement;
    autocomplete.style.left = `${Math.max(4, Math.min(p.left, wrap.clientWidth - 225))}px`;
    autocomplete.style.top = `${Math.max(4, Math.min(p.top, wrap.clientHeight - 190))}px`;
  }

  function updateAutocomplete(force = false) {
    const before = editor.value.slice(0, editor.selectionStart);
    let context = null;
    const dot = before.match(/([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)?$/);
    if (dot) context = { namespace: dot[1], prefix: dot[2] || "", replaceLength: (dot[2] || "").length };
    else {
      const word = before.match(/([A-Za-z_$][\w$]*)$/);
      if (word) context = { namespace: null, prefix: word[1], replaceLength: word[1].length };
    }
    if (!context) {
      if (!force) { hideAutocomplete(); return; }
      context = { namespace: null, prefix: "", replaceLength: 0 };
    }
    if (!force && !context.namespace && context.prefix.length < 2) { hideAutocomplete(); return; }
    let items = context.namespace
      ? (NAMESPACE[context.namespace] || []).map((label) => ({ label, kind: "attribute" }))
      : [...extractSymbols(editor.value, currentExt()), ...(SUGGESTIONS[currentExt()] || SUGGESTIONS.py)];
    if (context.prefix) items = items.filter((item) => item.label.toLowerCase().startsWith(context.prefix.toLowerCase()));
    items = items.filter((item, index, arr) => arr.findIndex((x) => x.label === item.label) === index).slice(0, 12);
    if (!items.length) { hideAutocomplete(); return; }
    acState = { open: true, items, index: 0, context };
    autocomplete.hidden = false;
    renderAutocomplete();
    positionAutocomplete();
  }

  function acceptAutocomplete() {
    if (!acState.open || !acState.items.length) return;
    const item = acState.items[acState.index];
    const start = editor.selectionStart, end = editor.selectionEnd;
    const insertStart = start - acState.context.replaceLength;
    editor.value = editor.value.slice(0, insertStart) + item.label + editor.value.slice(end);
    const caret = insertStart + item.label.length;
    editor.setSelectionRange(caret, caret);
    hideAutocomplete();
    handleInput("edit");
    editor.focus();
  }

  function resetHistory() {
    history = [{ value: editor.value, start: 0, end: 0 }];
    historyIndex = 0;
    lastHistoryKind = "";
    lastHistoryTime = 0;
  }

  function recordHistory(kind) {
    const state = { value: editor.value, start: editor.selectionStart, end: editor.selectionEnd };
    const top = history[historyIndex];
    if (top && top.value === state.value) { lastHistoryKind = kind; lastHistoryTime = Date.now(); return; }
    if (kind === "typing" && lastHistoryKind === "typing" && Date.now() - lastHistoryTime < 600) history[historyIndex] = state;
    else {
      history = history.slice(0, historyIndex + 1);
      history.push(state);
      historyIndex = history.length - 1;
      if (history.length > 250) { history.shift(); historyIndex = Math.max(0, historyIndex - 1); }
    }
    lastHistoryKind = kind;
    lastHistoryTime = Date.now();
  }

  function restoreHistory(index) {
    if (index < 0 || index >= history.length) return;
    historyIndex = index;
    const state = history[index];
    editor.value = state.value;
    editor.setSelectionRange(Math.min(state.start, state.value.length), Math.min(state.end, state.value.length));
    hideAutocomplete();
    lastHistoryKind = "history";
    lastHistoryTime = 0;
    handleInput("history");
    editor.focus();
  }

  function undo() { if (historyIndex > 0) restoreHistory(historyIndex - 1); }
  function redo() { if (historyIndex < history.length - 1) restoreHistory(historyIndex + 1); }

  function handleInput(kind = "edit") {
    updateLines();
    refreshHighlight();
    if (kind !== "history") recordHistory(kind);
    updateAutocomplete();
  }

  function autoIndentNewline() {
    const start = editor.selectionStart, end = editor.selectionEnd, value = editor.value;
    const before = value.slice(0, start);
    const lineStart = before.lastIndexOf("\n") + 1;
    const currentLine = before.slice(lineStart);
    const indent = (currentLine.match(/^[ \t]*/) || [""])[0];
    const trimmed = currentLine.replace(/[ \t]+$/, "");
    const ext = currentExt();
    let extra = "";
    if (ext === "py" && /:\s*$/.test(trimmed)) extra = "    ";
    if ((ext === "js" || ext === "css" || ext === "json") && /\{\s*$/.test(trimmed)) extra = "    ";
    editor.value = value.slice(0, start) + "\n" + indent + extra + value.slice(end);
    const caret = start + 1 + indent.length + extra.length;
    editor.setSelectionRange(caret, caret);
    handleInput("edit");
  }

  function indentSelection(shift) {
    const start = editor.selectionStart, end = editor.selectionEnd, value = editor.value;
    if (start === end) {
      if (shift) {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = value.indexOf("\n", start);
        const line = value.slice(lineStart, lineEnd < 0 ? value.length : lineEnd);
        const dedented = line.replace(/^ {1,4}/, "");
        editor.value = value.slice(0, lineStart) + dedented + value.slice(lineEnd < 0 ? value.length : lineEnd);
        const p = Math.max(lineStart, start - (line.length - dedented.length));
        editor.setSelectionRange(p, p);
      } else {
        editor.value = value.slice(0, start) + "    " + value.slice(end);
        editor.setSelectionRange(start + 4, start + 4);
      }
    } else {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = value.indexOf("\n", end);
      const block = value.slice(lineStart, lineEnd < 0 ? value.length : lineEnd);
      const changed = block.split("\n").map((line) => shift ? line.replace(/^ {1,4}/, "") : "    " + line).join("\n");
      editor.value = value.slice(0, lineStart) + changed + value.slice(lineEnd < 0 ? value.length : lineEnd);
      editor.setSelectionRange(lineStart, lineStart + changed.length);
    }
    handleInput("edit");
  }

  function handleKeydown(event) {
    const mod = event.ctrlKey || event.metaKey;
    const lower = event.key.toLowerCase();
    if (mod && lower === "z" && !event.shiftKey) {
      event.preventDefault();
      hideAutocomplete();
      if (event.altKey) redo(); else undo();
      return;
    }
    if (mod && (lower === "y" || (lower === "z" && event.shiftKey))) {
      event.preventDefault();
      hideAutocomplete();
      redo();
      return;
    }
    if (mod && (event.code === "Space" || event.key === " ")) {
      event.preventDefault();
      updateAutocomplete(true);
      return;
    }
    if (mod && lower === "s") { event.preventDefault(); save().catch((e) => { consoleEl.textContent = `$ ${path}\n\n${e.message}`; }); return; }
    if (mod && event.key === "Enter") { event.preventDefault(); run(); return; }
    if (acState.open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        acState.index = (acState.index + (event.key === "ArrowDown" ? 1 : -1) + acState.items.length) % acState.items.length;
        renderAutocomplete();
        return;
      }
      if ((event.key === "Enter" || event.key === "Tab") && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        acceptAutocomplete();
        return;
      }
      if (event.key === "Escape") { event.preventDefault(); hideAutocomplete(); return; }
    }
    if (PAIRS[event.key] && !mod && !event.altKey) {
      event.preventDefault();
      const start = editor.selectionStart, end = editor.selectionEnd;
      const before = editor.value.slice(0, start), after = editor.value.slice(end);
      if (start !== end) {
        editor.value = before + event.key + editor.value.slice(start, end) + PAIRS[event.key] + after;
        editor.setSelectionRange(start + 1, start + 1 + (end - start));
      } else {
        editor.value = before + event.key + PAIRS[event.key] + after;
        editor.setSelectionRange(start + 1, start + 1);
      }
      hideAutocomplete();
      handleInput("edit");
      return;
    }
    if (CLOSERS[event.key] && !mod && !event.altKey && editor.selectionStart === editor.selectionEnd && editor.value[editor.selectionStart] === event.key) {
      event.preventDefault();
      const p = editor.selectionStart + 1;
      editor.setSelectionRange(p, p);
      return;
    }
    if (event.key === "Tab") { event.preventDefault(); indentSelection(event.shiftKey); return; }
    if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      autoIndentNewline();
      return;
    }
    if (event.key === "Backspace" && editor.selectionStart === editor.selectionEnd) {
      const start = editor.selectionStart;
      const beforeChar = editor.value[start - 1], afterChar = editor.value[start];
      if (PAIRS[beforeChar] && PAIRS[beforeChar] === afterChar) {
        event.preventDefault();
        editor.value = editor.value.slice(0, start - 1) + editor.value.slice(start + 1);
        editor.setSelectionRange(start - 1, start - 1);
        handleInput("edit");
        return;
      }
      const lineStart = editor.value.lastIndexOf("\n", start - 1) + 1;
      if (/^ {4}$/.test(editor.value.slice(lineStart, start))) {
        event.preventDefault();
        editor.value = editor.value.slice(0, start - 4) + editor.value.slice(start);
        editor.setSelectionRange(start - 4, start - 4);
        handleInput("edit");
      }
    }
  }

  async function loadFiles() {
    const data = await api("/api/files");
    files = (data.files || []).filter((f) => !f.dir);
    select.replaceChildren();
    files.forEach((f) => {
      const option = document.createElement("option");
      option.value = f.path;
      option.textContent = f.path;
      select.appendChild(option);
    });
    if (!files.some((f) => f.path === path)) path = files[0]?.path || "hello.py";
    select.value = path;
  }

  async function openFile(next) {
    path = next;
    const data = await api(`/api/file?path=${encodeURIComponent(path)}`);
    editor.value = data.content || "";
    updateLines();
    refreshHighlight();
    resetHistory();
    hideAutocomplete();
    select.value = path;
    setStatus(path.split(".").pop().toUpperCase());
  }

  async function save() {
    await api("/api/file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, content: editor.value }),
    });
    setStatus("已保存");
    return true;
  }

  async function run() {
    try {
      await save();
      setStatus("运行中…");
      consoleEl.textContent = `$ ${path}\n运行中…`;
      const result = await api("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, content: editor.value }),
      });
      consoleEl.textContent = `$ ${path}\n\n${result.stdout || ""}${result.stderr ? `\n${result.stderr}` : ""}` || "（没有输出）";
      setStatus(result.ok ? "运行完成" : "有错误");
    } catch (err) {
      consoleEl.textContent = `$ ${path}\n\n${err.message}`;
      setStatus("运行失败");
    }
  }

  async function createNew() {
    const next = prompt("新建文件路径", "notes/demo.py");
    if (!next) return;
    try {
      await api("/api/file/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: next }),
      });
      await loadFiles();
      await openFile(next);
      setStatus("已创建");
    } catch (err) {
      consoleEl.textContent = `创建失败：${err.message}`;
    }
  }

  select.addEventListener("change", () => openFile(select.value).catch((e) => { consoleEl.textContent = e.message; }));
  document.getElementById("mini-save").addEventListener("click", () => save().catch((e) => { consoleEl.textContent = e.message; }));
  document.getElementById("mini-run").addEventListener("click", run);
  document.getElementById("mini-new").addEventListener("click", createNew);
  editor.addEventListener("input", () => handleInput("typing"));
  editor.addEventListener("scroll", () => { syncScroll(); hideAutocomplete(); });
  editor.addEventListener("keydown", handleKeydown);
  editor.addEventListener("click", hideAutocomplete);
  editor.addEventListener("blur", () => setTimeout(hideAutocomplete, 120));
  autocomplete?.addEventListener("mousedown", (e) => e.preventDefault());
  autocomplete?.addEventListener("click", (e) => {
    const item = e.target.closest(".mini-ac-item");
    if (!item) return;
    acState.index = Number(item.dataset.index) || 0;
    acceptAutocomplete();
  });

  (async () => {
    try {
      await loadFiles();
      await openFile(path);
      setStatus("Ctrl+S 保存 · Ctrl+Enter 运行 · Ctrl+Space 补全");
    } catch (err) {
      consoleEl.textContent = `加载失败：${err.message}`;
    }
  })();
})();
