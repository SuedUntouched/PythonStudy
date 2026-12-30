(() => {
  "use strict";

  const shell = document.querySelector(".editor-shell");
  if (!shell) return;

  const initialPath = shell.dataset.initial || "hello.py";
  const treeEl = document.getElementById("file-tree");
  const tabsEl = document.getElementById("tabs");
  const editor = document.getElementById("code-editor");
  const lineNumbers = document.getElementById("line-numbers");
  const activePathEl = document.getElementById("active-path");
  const saveState = document.getElementById("save-state");
  const statusKind = document.getElementById("status-kind");
  const statusSize = document.getElementById("status-size");
  const cursorInfo = document.getElementById("cursor-info");
  const consoleView = document.getElementById("console-view");
  const previewView = document.getElementById("preview-view");
  const previewFrame = document.getElementById("preview-frame");
  const imageOutput = document.getElementById("image-output");
  const openPreview = document.getElementById("open-preview");
  const toast = document.getElementById("toast");
  const fileCount = document.getElementById("file-count");
  const syntaxHighlight = document.getElementById("syntax-highlight");
  const autocomplete = document.getElementById("autocomplete");

  let files = [];
  let tabs = [];
  let activePath = null;
  let toastTimer = null;
  let acState = { open: false, items: [], index: 0, context: null };
  let skipNextAutocomplete = false;
  const PAIRS = { "(": ")", "[": "]", "{": "}" };
  const CLOSERS = { ")": "(", "]": "[", "}": "{" };

  const EXT_LABEL = {
    py: "PY", html: "HT", css: "CS", js: "JS", json: "{}", md: "MD",
    sql: "SQL", txt: "TXT", csv: "CSV", yml: "YML", yaml: "YML",
  };

  function showToast(message, isError = false) {
    toast.textContent = message;
    toast.classList.toggle("is-error", isError);
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  async function api(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || `HTTP ${response.status}`);
    return data;
  }

  // ---------------------------------------------------------------- highlight / autocomplete
  const PY_KEYWORDS = ["async", "await", "def", "class", "import", "from", "return", "yield", "try", "except", "finally", "for", "while", "if", "elif", "else", "with", "as", "pass", "break", "continue", "lambda", "raise", "in", "is", "not", "and", "or", "global", "nonlocal", "match", "case"];
  const PY_BUILTINS = ["print", "len", "range", "enumerate", "zip", "open", "dict", "list", "set", "tuple", "int", "str", "float", "bool", "bytes", "isinstance", "type", "super", "self", "asyncio", "asyncua", "ua", "np", "pd"];
  const PY_CONSTS = ["True", "False", "None"];
  const JS_KEYWORDS = ["async", "await", "const", "let", "var", "function", "return", "if", "else", "for", "of", "in", "while", "class", "new", "try", "catch", "finally", "throw", "switch", "case", "break", "continue", "typeof", "instanceof", "this", "import", "export", "from", "default", "true", "false", "null", "undefined"];
  const JS_BUILTINS = ["console", "document", "window", "fetch", "Promise", "setTimeout", "setInterval", "addEventListener", "querySelector", "querySelectorAll", "JSON", "Math", "Array", "Object", "String", "Number", "Boolean", "localStorage"];
  const SQL_KEYWORDS = ["select", "from", "where", "group", "by", "having", "order", "limit", "offset", "join", "left", "right", "inner", "outer", "on", "insert", "into", "values", "update", "set", "delete", "create", "table", "database", "alter", "drop", "index", "view", "transaction", "commit", "rollback", "primary", "key", "foreign", "references", "not", "null", "distinct", "as", "union", "all", "case", "when", "then", "else", "end", "and", "or"];

  const SUGGESTIONS = {
    py: [
      ...PY_KEYWORDS.map((label) => ({ label, kind: "keyword" })),
      ...PY_CONSTS.map((label) => ({ label, kind: "constant" })),
      ...PY_BUILTINS.map((label) => ({ label, kind: "builtin" })),
      { label: "asyncio.sleep", kind: "async" }, { label: "asyncio.create_task", kind: "async" },
      { label: "asyncio.gather", kind: "async" }, { label: "asyncio.wait_for", kind: "async" },
      { label: "asyncio.Queue", kind: "async" }, { label: "asyncio.Semaphore", kind: "async" },
      { label: "asyncio.Lock", kind: "async" }, { label: "asyncio.Event", kind: "async" },
    ],
    js: [
      ...JS_KEYWORDS.map((label) => ({ label, kind: "keyword" })),
      ...JS_BUILTINS.map((label) => ({ label, kind: "builtin" })),
      { label: "addEventListener", kind: "method" }, { label: "querySelector", kind: "method" },
      { label: "preventDefault", kind: "method" }, { label: "textContent", kind: "property" },
      { label: "classList", kind: "property" }, { label: "dataset", kind: "property" },
    ],
    html: ["div", "span", "button", "input", "form", "section", "main", "header", "footer", "nav", "img", "a", "script", "link", "style", "ul", "li", "table", "tr", "td", "p", "h1", "h2", "canvas"].map((label) => ({ label, kind: "tag" })),
    css: ["display", "flex", "grid", "position", "background", "color", "padding", "margin", "border", "font", "width", "height", "gap", "align-items", "justify-content", "overflow", "transition", "transform", "box-shadow", "border-radius"].map((label) => ({ label, kind: "property" })),
    json: ["true", "false", "null"].map((label) => ({ label, kind: "constant" })),
    sql: SQL_KEYWORDS.map((label) => ({ label, kind: "keyword" })),
  };
  const NAMESPACE = {
    asyncio: ["sleep", "create_task", "gather", "wait_for", "Queue", "Semaphore", "Lock", "Event", "Condition", "Barrier", "TaskGroup", "to_thread", "run", "get_running_loop", "all_tasks"],
    np: ["array", "zeros", "ones", "arange", "linspace", "mean", "std", "max", "min", "sqrt", "exp", "where", "reshape", "concatenate", "random"],
    pd: ["DataFrame", "Series", "read_csv", "read_excel", "concat", "merge", "to_datetime", "isna", "fillna", "groupby"],
    ua: ["Variant", "VariantType", "NodeId", "DataValue", "StatusCode", "AttributeIds", "SecurityPolicyType", "MessageSecurityMode", "NodeClass", "LocalizedText"],
    client: ["connect", "disconnect", "get_node", "get_root_node", "get_objects_node", "get_server_node", "get_endpoints", "create_subscription", "get_namespace_index"],
    node: ["read_value", "read_data_value", "write_value", "read_attributes", "write_attribute", "get_children", "get_child", "call_method", "set_writable"],
    document: ["querySelector", "querySelectorAll", "getElementById", "createElement", "addEventListener", "body"],
    console: ["log", "warn", "error", "info"],
    JSON: ["parse", "stringify"],
    Math: ["max", "min", "round", "random", "floor", "ceil", "abs"],
  };

  function extractSymbols(code, ext) {
    const out = [];
    const seen = new Set();
    const add = (label, kind) => {
      if (!label || seen.has(label)) return;
      seen.add(label);
      out.push({ label, kind });
    };
    if (ext === "py") {
      for (const m of code.matchAll(/^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)/gm)) add(m[1], "function");
      for (const m of code.matchAll(/^\s*class\s+([A-Za-z_]\w*)/gm)) add(m[1], "class");
      for (const m of code.matchAll(/^\s*([A-Za-z_]\w*)\s*(?::[^=\n]+)?=(?!=)/gm)) add(m[1], "variable");
      for (const m of code.matchAll(/^\s*for\s+([A-Za-z_]\w*)\s+in\b/gm)) add(m[1], "variable");
      for (const m of code.matchAll(/^\s*(?:import|from)\s+[^\n]*\bas\s+([A-Za-z_]\w*)/gm)) add(m[1], "alias");
      for (const m of code.matchAll(/\b(?:async\s+)?def\s+\w+\s*\(([^)]*)\)/g)) {
        for (const part of m[1].split(",")) {
          const name = (part.split("=")[0].split(":")[0].trim().match(/^([A-Za-z_]\w*)$/) || [])[1];
          if (name) add(name, "parameter");
        }
      }
    } else if (ext === "js") {
      for (const m of code.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)) add(m[1], "function");
      for (const m of code.matchAll(/class\s+([A-Za-z_$][\w$]*)/g)) add(m[1], "class");
      for (const m of code.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)) add(m[1], "variable");
    }
    return out;
  }

  function currentExt() {
    return (activePath || "hello.py").split(".").pop().toLowerCase();
  }

  function synSpan(cls, text) {
    return `<span class="${cls}">${escapeHtml(text)}</span>`;
  }

  function highlightGeneric(code, ext) {
    let keywords = [], builtins = [], consts = [];
    let comment = "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
    if (ext === "py") { keywords = PY_KEYWORDS; builtins = PY_BUILTINS; consts = PY_CONSTS; comment = "#[^\\n]*"; }
    else if (ext === "js") { keywords = JS_KEYWORDS; builtins = JS_BUILTINS; comment = "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"; }
    else if (ext === "sql") { keywords = SQL_KEYWORDS; comment = "--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"; }
    else if (ext === "css") { comment = "\\/\\*[\\s\\S]*?\\*\\/"; }
    const kw = new Set(keywords);
    const bi = new Set(builtins);
    const co = new Set(consts);
    const pattern = keywords.length ? keywords.join("|") : "__never__";
    const re = new RegExp(
      `(${comment})|("""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(${pattern})\\b|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_$][\\w$]*\\b)(?=\\s*\\()|(\\b[A-Za-z_$][\\w$]*\\b)`,
      "gm"
    );
    let out = "";
    let last = 0;
    let match;
    while ((match = re.exec(code)) !== null) {
      out += escapeHtml(code.slice(last, match.index));
      if (match[1]) out += synSpan("syn-comment", match[1]);
      else if (match[2]) out += synSpan("syn-string", match[2]);
      else if (match[3]) out += synSpan(co.has(match[3]) ? "syn-const" : "syn-keyword", match[3]);
      else if (match[4]) out += synSpan("syn-number", match[4]);
      else if (match[5]) out += synSpan("syn-func", match[5]);
      else if (match[6]) out += bi.has(match[6]) ? synSpan("syn-builtin", match[6]) : escapeHtml(match[6]);
      last = re.lastIndex;
    }
    return out + escapeHtml(code.slice(last));
  }

  function highlightAttrs(raw) {
    let out = "";
    let last = 0;
    const re = /([A-Za-z_:][-A-Za-z0-9_:.]*)(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
      out += escapeHtml(raw.slice(last, m.index));
      out += synSpan("syn-attr", m[1]) + escapeHtml(m[2]) + synSpan("syn-string", m[3]);
      last = re.lastIndex;
    }
    return out + escapeHtml(raw.slice(last));
  }

  function highlightHtml(code) {
    return code.replace(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+/g, (token) => {
      if (token.startsWith("<!--")) return synSpan("syn-comment", token);
      if (token.startsWith("<")) {
        const m = token.match(/^(<\/?)([A-Za-z][\w:-]*)([\s\S]*?)(\/?>)$/);
        if (!m) return synSpan("syn-tag", token);
        return synSpan("syn-tag", m[1]) + synSpan("syn-tag", m[2]) + highlightAttrs(m[3]) + synSpan("syn-tag", m[4]);
      }
      return escapeHtml(token);
    });
  }

  function highlightJson(code) {
    return code.replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g, (token, str, colon, bool) => {
      if (colon) return synSpan("syn-key", str) + escapeHtml(colon);
      if (bool) return synSpan("syn-const", bool);
      if (str) return synSpan("syn-string", str);
      return synSpan("syn-number", token);
    });
  }

  function highlightCode(code, ext) {
    if (!code) return "";
    if (ext === "html") return highlightHtml(code);
    if (ext === "json") return highlightJson(code);
    return highlightGeneric(code, ext);
  }

  function refreshHighlight() {
    if (syntaxHighlight) syntaxHighlight.innerHTML = highlightCode(editor.value, currentExt());
  }

  function syncScroll() {
    if (lineNumbers) lineNumbers.scrollTop = editor.scrollTop;
    if (syntaxHighlight) {
      syntaxHighlight.scrollTop = editor.scrollTop;
      syntaxHighlight.scrollLeft = editor.scrollLeft;
    }
  }

  function updateAutocomplete(force = false) {
    const before = editor.value.slice(0, editor.selectionStart);
    let context = null;
    const dot = before.match(/([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)?$/);
    if (dot) {
      context = { namespace: dot[1], prefix: dot[2] || "", replaceLength: (dot[2] || "").length };
    } else {
      const word = before.match(/([A-Za-z_$][\w$]*)$/);
      if (word) context = { namespace: null, prefix: word[1], replaceLength: word[1].length };
    }
    if (!context) {
      if (!force) { hideAutocomplete(); return; }
      context = { namespace: null, prefix: "", replaceLength: 0 };
    }
    if (!force && !context.namespace && context.prefix.length < 2) {
      hideAutocomplete();
      return;
    }
    let items;
    if (context.namespace) {
      items = (NAMESPACE[context.namespace] || []).map((label) => ({ label, kind: "attribute" }));
    } else {
      const dynamic = extractSymbols(editor.value, currentExt());
      items = [...dynamic, ...(SUGGESTIONS[currentExt()] || SUGGESTIONS.py)];
    }
    if (context.prefix) items = items.filter((item) => item.label.toLowerCase().startsWith(context.prefix.toLowerCase()));
    items = items.filter((item, index, arr) => arr.findIndex((x) => x.label === item.label) === index).slice(0, 12);
    if (!items.length) { hideAutocomplete(); return; }
    acState = { open: true, items, index: 0, context };
    autocomplete.hidden = false;
    renderAutocomplete();
    positionAutocomplete();
  }

  function hideAutocomplete() {
    if (!autocomplete) return;
    acState.open = false;
    autocomplete.hidden = true;
    autocomplete.innerHTML = "";
  }

  function renderAutocomplete() {
    autocomplete.innerHTML = acState.items.map((item, index) => `<button type="button" class="ac-item ${index === acState.index ? "is-active" : ""}" data-index="${index}" role="option"><span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.kind)}</small></button>`).join("");
  }

  function caretPoint() {
    const style = getComputedStyle(editor);
    const line = getLine();
    const col = getCol();
    const lineText = editor.value.split("\n")[line - 1] || "";
    const measureText = lineText.slice(0, col - 1).replace(/\t/g, "    ");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.font = `${style.fontSize} ${style.fontFamily}`;
    const width = ctx.measureText(measureText).width;
    const lineHeight = parseFloat(style.lineHeight) || 19.8;
    const rect = editor.getBoundingClientRect();
    const wrap = editor.parentElement.getBoundingClientRect();
    return {
      left: rect.left - wrap.left + parseFloat(style.paddingLeft) + width - editor.scrollLeft,
      top: rect.top - wrap.top + parseFloat(style.paddingTop) + (line - 1) * lineHeight - editor.scrollTop + lineHeight,
    };
  }

  function positionAutocomplete() {
    if (!autocomplete || !acState.open) return;
    const point = caretPoint();
    const wrap = editor.parentElement;
    autocomplete.style.left = `${Math.max(4, Math.min(point.left, wrap.clientWidth - 262))}px`;
    autocomplete.style.top = `${Math.max(4, Math.min(point.top, wrap.clientHeight - 230))}px`;
  }

  function acceptAutocomplete() {
    if (!acState.open || !acState.items.length) return;
    const item = acState.items[acState.index];
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const insertStart = start - acState.context.replaceLength;
    editor.value = editor.value.slice(0, insertStart) + item.label + editor.value.slice(end);
    const caret = insertStart + item.label.length;
    editor.setSelectionRange(caret, caret);
    hideAutocomplete();
    skipNextAutocomplete = true;
    handleInput();
    skipNextAutocomplete = false;
    editor.focus();
  }

  function autoIndentNewline() {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const value = editor.value;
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
    handleInput();
  }

  function indentSelection(shift) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const value = editor.value;
    if (start === end) {
      if (shift) {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = value.indexOf("\n", start);
        const line = value.slice(lineStart, lineEnd < 0 ? value.length : lineEnd);
        const dedented = line.replace(/^ {1,4}/, "");
        editor.value = value.slice(0, lineStart) + dedented + value.slice(lineEnd < 0 ? value.length : lineEnd);
        const newStart = Math.max(lineStart, start - (line.length - dedented.length));
        editor.setSelectionRange(newStart, newStart);
      } else {
        editor.value = value.slice(0, start) + "    " + value.slice(end);
        editor.setSelectionRange(start + 4, start + 4);
      }
    } else {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = value.indexOf("\n", end);
      const block = value.slice(lineStart, lineEnd < 0 ? value.length : lineEnd);
      const lines = block.split("\n");
      const changed = lines.map((line) => shift ? line.replace(/^ {1,4}/, "") : "    " + line).join("\n");
      editor.value = value.slice(0, lineStart) + changed + value.slice(lineEnd < 0 ? value.length : lineEnd);
      editor.setSelectionRange(lineStart, lineStart + changed.length);
    }
    handleInput();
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
      if (event.key === "Escape") {
        event.preventDefault();
        hideAutocomplete();
        return;
      }
    }
    if ((event.ctrlKey || event.metaKey) && (event.code === "Space" || event.key === " ")) {
      event.preventDefault();
      updateAutocomplete(true);
      return;
    }
    if (PAIRS[event.key] && !mod && !event.altKey) {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      const before = editor.value.slice(0, start);
      const after = editor.value.slice(end);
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
      const position = editor.selectionStart + 1;
      editor.setSelectionRange(position, position);
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      indentSelection(event.shiftKey);
      return;
    }
    if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      autoIndentNewline();
      return;
    }
    if (event.key === "Backspace" && editor.selectionStart === editor.selectionEnd) {
      const start = editor.selectionStart;
      const beforeChar = editor.value[start - 1];
      const afterChar = editor.value[start];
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
        handleInput();
        return;
      }
    }
  }

  // ---------------------------------------------------------------- files
  function buildTree(entries) {
    const root = { dirs: new Map(), files: [] };
    entries.filter((e) => !e.dir).forEach((entry) => {
      const parts = entry.path.split("/");
      let node = root;
      parts.slice(0, -1).forEach((part) => {
        if (!node.dirs.has(part)) node.dirs.set(part, { dirs: new Map(), files: [] });
        node = node.dirs.get(part);
      });
      node.files.push(entry);
    });
    return root;
  }

  function renderTree() {
    const root = buildTree(files);
    const frag = document.createDocumentFragment();

    const walk = (node, container, prefix = "") => {
      [...node.dirs.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([name, child]) => {
        const folder = document.createElement("div");
        folder.className = "tree-folder";
        const label = document.createElement("div");
        label.className = "tree-label";
        label.innerHTML = `<span>▾</span> 📁 ${escapeHtml(name)}`;
        const children = document.createElement("div");
        children.className = "tree-children";
        label.addEventListener("click", () => {
          const hidden = children.hidden;
          children.hidden = !hidden;
          label.querySelector("span").textContent = hidden ? "▾" : "▸";
        });
        folder.append(label, children);
        walk(child, children, prefix + name + "/");
        container.appendChild(folder);
      });

      node.files.sort((a, b) => a.name.localeCompare(b.name)).forEach((entry) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tree-file" + (entry.path === activePath ? " is-active" : "");
        btn.dataset.path = entry.path;
        const ext = entry.name.split(".").pop().toLowerCase();
        btn.innerHTML = `<span class="ext">${EXT_LABEL[ext] || "·"}</span><span>${escapeHtml(entry.name)}</span>`;
        btn.addEventListener("click", () => openFile(entry.path));
        container.appendChild(btn);
      });
    };

    walk(root, frag);
    treeEl.replaceChildren(frag);
    fileCount.textContent = `${files.filter((f) => !f.dir).length} 个文件`;
  }

  async function refreshFiles() {
    try {
      const data = await api("/api/files");
      files = data.files || [];
      renderTree();
      return true;
    } catch (err) {
      showToast(`读取目录失败：${err.message}`, true);
      return false;
    }
  }

  // ---------------------------------------------------------------- tabs
  function currentTab() {
    return tabs.find((t) => t.path === activePath) || null;
  }

  function renderTabs() {
    tabsEl.replaceChildren();
    tabs.forEach((tab) => {
      const el = document.createElement("div");
      el.className = "tab" + (tab.path === activePath ? " is-active" : "");
      const dot = tab.dirty ? '<span class="dirty"></span>' : "";
      el.innerHTML = `${dot}<span>${escapeHtml(tab.path.split("/").pop())}</span><button class="tab-close" type="button" title="关闭">×</button>`;
      el.addEventListener("click", (e) => {
        if (e.target.closest(".tab-close")) return;
        activateTab(tab.path);
      });
      el.querySelector(".tab-close").addEventListener("click", (e) => {
        e.stopPropagation();
        closeTab(tab.path);
      });
      tabsEl.appendChild(el);
    });
  }

  function activateTab(path) {
    const tab = tabs.find((t) => t.path === path);
    if (!tab) return;
    ensureHistory(tab);
    if (activePath && activePath !== path) {
      const old = currentTab();
      if (old) old.content = editor.value;
    }
    activePath = path;
    tab.content = tab.content ?? "";
    editor.value = tab.content;
    activePathEl.textContent = path;
    statusKind.textContent = path.split(".").pop().toUpperCase();
    updateLineNumbers();
    refreshHighlight();
    hideAutocomplete();
    updateStatus();
    updateDirtyState();
    renderTabs();
    renderTree();
    setPreviewForPath(path);
  }

  function closeTab(path) {
    const index = tabs.findIndex((t) => t.path === path);
    if (index < 0) return;
    const tab = tabs[index];
    if (tab.dirty && !confirm(`${path} 有未保存修改，确定关闭？`)) return;
    tabs.splice(index, 1);
    if (activePath === path) {
      const next = tabs[index] || tabs[index - 1];
      activePath = null;
      if (next) activateTab(next.path);
      else {
        editor.value = "";
        activePathEl.textContent = "没有打开文件";
        renderTabs();
        renderTree();
        updateLineNumbers();
        refreshHighlight();
        hideAutocomplete();
      }
    } else {
      renderTabs();
    }
  }

  async function openFile(path) {
    if (!path) return;
    const existing = tabs.find((t) => t.path === path);
    if (existing) {
      activateTab(path);
      return;
    }
    try {
      const data = await api(`/api/file?path=${encodeURIComponent(path)}`);
      const tab = { path, content: data.content ?? "", original: data.content ?? "", dirty: false };
      ensureHistory(tab);
      tabs.push(tab);
      activateTab(path);
    } catch (err) {
      showToast(`打开失败：${err.message}`, true);
    }
  }

  // ---------------------------------------------------------------- editor
  function updateLineNumbers() {
    const count = editor.value.split("\n").length;
    lineNumbers.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
  }

  function updateStatus() {
    statusSize.textContent = `${editor.value.length} 字符`;
    cursorInfo.textContent = `Ln ${getLine()}, Col ${getCol()}`;
  }

  function updateDirtyState() {
    const tab = currentTab();
    if (!tab) {
      saveState.textContent = "";
      saveState.classList.remove("is-dirty");
      return;
    }
    tab.dirty = editor.value !== tab.original;
    saveState.textContent = tab.dirty ? "未保存" : "已保存";
    saveState.classList.toggle("is-dirty", tab.dirty);
    renderTabs();
  }

  function getLine() {
    return editor.value.slice(0, editor.selectionStart).split("\n").length;
  }

  function getCol() {
    const before = editor.value.slice(0, editor.selectionStart);
    return before.length - before.lastIndexOf("\n");
  }

  async function saveFile(silent = false) {
    const tab = currentTab();
    if (!tab) return false;
    try {
      await api("/api/file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: tab.path, content: editor.value }),
      });
      tab.content = editor.value;
      tab.original = editor.value;
      tab.dirty = false;
      updateDirtyState();
      if (!silent) showToast(`已保存 ${tab.path}`);
      return true;
    } catch (err) {
      showToast(`保存失败：${err.message}`, true);
      return false;
    }
  }

  function insertTab(event) {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const value = editor.value;
    editor.value = value.slice(0, start) + "    " + value.slice(end);
    editor.selectionStart = editor.selectionEnd = start + 4;
    handleInput();
  }

  function handleInput(kind = "edit") {
    updateLineNumbers();
    refreshHighlight();
    updateStatus();
    updateDirtyState();
    const tab = currentTab();
    if (tab) tab.content = editor.value;
    if (kind !== "history") recordHistory(kind);
    if (!skipNextAutocomplete) updateAutocomplete();
  }

  function ensureHistory(tab) {
    if (!tab) return;
    if (!tab.history) {
      tab.history = [{ value: tab.content || "", start: 0, end: 0 }];
      tab.historyIndex = 0;
      tab.lastHistoryKind = "";
      tab.lastHistoryTime = 0;
    }
  }

  function recordHistory(kind) {
    const tab = currentTab();
    if (!tab) return;
    ensureHistory(tab);
    const state = { value: editor.value, start: editor.selectionStart, end: editor.selectionEnd };
    const top = tab.history[tab.historyIndex];
    if (top && top.value === state.value) {
      tab.lastHistoryKind = kind;
      tab.lastHistoryTime = Date.now();
      return;
    }
    if (kind === "typing" && tab.lastHistoryKind === "typing" && Date.now() - tab.lastHistoryTime < 600) {
      tab.history[tab.historyIndex] = state;
    } else {
      tab.history = tab.history.slice(0, tab.historyIndex + 1);
      tab.history.push(state);
      tab.historyIndex = tab.history.length - 1;
      if (tab.history.length > 250) {
        tab.history.shift();
        tab.historyIndex = Math.max(0, tab.historyIndex - 1);
      }
    }
    tab.lastHistoryKind = kind;
    tab.lastHistoryTime = Date.now();
  }

  function restoreHistory(index) {
    const tab = currentTab();
    if (!tab) return;
    ensureHistory(tab);
    if (index < 0 || index >= tab.history.length) return;
    tab.historyIndex = index;
    const state = tab.history[index];
    editor.value = state.value;
    const start = Math.min(state.start, state.value.length);
    const end = Math.min(state.end, state.value.length);
    editor.setSelectionRange(start, end);
    hideAutocomplete();
    skipNextAutocomplete = true;
    handleInput("history");
    skipNextAutocomplete = false;
    tab.lastHistoryKind = "history";
    tab.lastHistoryTime = 0;
    editor.focus();
  }

  function undo() {
    const tab = currentTab();
    if (!tab) return;
    ensureHistory(tab);
    if (tab.historyIndex > 0) restoreHistory(tab.historyIndex - 1);
  }

  function redo() {
    const tab = currentTab();
    if (!tab) return;
    ensureHistory(tab);
    if (tab.historyIndex < tab.history.length - 1) restoreHistory(tab.historyIndex + 1);
  }


  // ---------------------------------------------------------------- preview
  function setOutputTab(name) {
    document.querySelectorAll(".output-tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.output === name));
    consoleView.hidden = name !== "console";
    previewView.hidden = name !== "preview";
  }

  function setPreviewForPath(path) {
    const ext = path.split(".").pop().toLowerCase();
    if (ext === "html") {
      previewFrame.src = `/preview/${encodeURI(path)}?t=${Date.now()}`;
      openPreview.href = `/preview/${encodeURI(path)}`;
      openPreview.hidden = false;
      setOutputTab("preview");
    } else {
      openPreview.hidden = true;
    }
  }

  function renderConsole(entries) {
    consoleView.replaceChildren();
    entries.forEach((entry) => {
      const div = document.createElement("div");
      div.className = "console-entry";
      const head = document.createElement("div");
      head.className = "console-command";
      head.textContent = entry.command;
      const pre = document.createElement("pre");
      pre.style.margin = "4px 0 0";
      pre.style.whiteSpace = "pre-wrap";
      pre.style.font = "inherit";
      pre.style.color = entry.error ? "#fda4af" : "#b9d2e3";
      pre.textContent = entry.text || " ";
      div.append(head, pre);
      consoleView.appendChild(div);
    });
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  async function runCode() {
    const tab = currentTab();
    if (!tab) {
      showToast("先打开一个文件", true);
      return;
    }
    if (!(await saveFile(true))) return;
    setOutputTab("console");
    renderConsole([{ command: `▶ ${tab.path}`, text: "运行中…" }]);
    try {
      const result = await api("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: tab.path, content: editor.value }),
      });

      const entries = [{
        command: `▶ ${tab.path}`,
        text: (result.stdout || "") + (result.stderr ? `\n${result.stderr}` : "") || "（没有输出）",
        error: !result.ok,
      }];
      renderConsole(entries);

      if (result.preview) {
        previewFrame.src = result.preview;
        openPreview.href = result.preview;
        openPreview.hidden = false;
        setOutputTab("preview");
      } else if (result.html) {
        previewFrame.srcdoc = result.html;
        openPreview.hidden = true;
        setOutputTab("preview");
      } else if ((result.images || []).length) {
        imageOutput.innerHTML = result.images.map((src) => `<img src="${src}" alt="运行输出">`).join("");
        previewFrame.removeAttribute("srcdoc");
        previewFrame.src = "about:blank";
        openPreview.hidden = true;
        setOutputTab("preview");
      } else {
        imageOutput.innerHTML = "";
      }
      if (result.ok) showToast("运行完成");
      else showToast("运行有错误，请查看控制台", true);
    } catch (err) {
      renderConsole([{ command: `▶ ${tab.path}`, text: err.message, error: true }]);
      showToast(`运行失败：${err.message}`, true);
    }
  }

  // ---------------------------------------------------------------- actions
  async function createNewFile() {
    const suggested = "new_file.py";
    const path = prompt("新建文件路径（可包含目录）", suggested);
    if (!path) return;
    try {
      await api("/api/file/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });
      await refreshFiles();
      await openFile(path);
      showToast(`已创建 ${path}`);
    } catch (err) {
      showToast(`创建失败：${err.message}`, true);
    }
  }

  async function deleteCurrentFile() {
    const tab = currentTab();
    if (!tab) return;
    if (!confirm(`确定删除 ${tab.path}？`)) return;
    try {
      await api(`/api/file?path=${encodeURIComponent(tab.path)}`, { method: "DELETE" });
      tabs = tabs.filter((t) => t.path !== tab.path);
      activePath = null;
      await refreshFiles();
      if (tabs.length) activateTab(tabs[0].path);
      else {
        editor.value = "";
        renderTabs();
      }
      showToast("已删除");
    } catch (err) {
      showToast(`删除失败：${err.message}`, true);
    }
  }

  function formatJson() {
    try {
      const obj = JSON.parse(editor.value);
      editor.value = JSON.stringify(obj, null, 2);
      handleInput();
      showToast("JSON 已格式化");
    } catch (err) {
      showToast(`JSON 格式错误：${err.message}`, true);
    }
  }

  // ---------------------------------------------------------------- events
  editor.addEventListener("input", () => handleInput("typing"));
  editor.addEventListener("scroll", () => {
    syncScroll();
    hideAutocomplete();
  });
  editor.addEventListener("keydown", handleKeydown);
  editor.addEventListener("keyup", updateStatus);
  editor.addEventListener("click", () => {
    updateStatus();
    hideAutocomplete();
  });
  autocomplete?.addEventListener("mousedown", (e) => e.preventDefault());
  autocomplete?.addEventListener("click", (e) => {
    const item = e.target.closest(".ac-item");
    if (!item) return;
    acState.index = Number(item.dataset.index) || 0;
    acceptAutocomplete();
  });
  editor.addEventListener("blur", () => setTimeout(hideAutocomplete, 120));
  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    if (e.key.toLowerCase() === "s") {
      e.preventDefault();
      saveFile();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      runCode();
    }
  });

  document.getElementById("new-file")?.addEventListener("click", createNewFile);
  document.getElementById("save-file")?.addEventListener("click", () => saveFile());
  document.getElementById("refresh-files")?.addEventListener("click", async () => {
    await refreshFiles();
    showToast("目录已刷新");
  });
  document.getElementById("delete-file")?.addEventListener("click", deleteCurrentFile);
  document.getElementById("format-json")?.addEventListener("click", formatJson);
  document.getElementById("run-code")?.addEventListener("click", runCode);

  document.querySelectorAll(".output-tab").forEach((tab) => {
    tab.addEventListener("click", () => setOutputTab(tab.dataset.output));
  });

  // ---------------------------------------------------------------- boot
  (async () => {
    await refreshFiles();
    const hasInitial = files.some((f) => !f.dir && f.path === initialPath);
    await openFile(hasInitial ? initialPath : (files.find((f) => !f.dir)?.path || "hello.py"));
    setOutputTab("console");
    showToast("Ctrl+S 保存 · Ctrl+Enter 运行");
  })();
})();
