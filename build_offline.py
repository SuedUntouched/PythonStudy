"""生成可放进 U 盘、手机/iPad 直接打开的单文件离线笔记。"""
from __future__ import annotations

import base64
import html
import mimetypes
import re
import sys
from pathlib import Path
from urllib.parse import unquote

import markdown
from markdown.extensions.toc import slugify

SITE = Path(__file__).resolve().parent
sys.path.insert(0, str(SITE))

from catalog import NOTES  # noqa: E402
from mathrender import prepare_math, restore_math  # noqa: E402

NOTES_DIR = SITE / "content" / "notes"
OUT = SITE / "PythonStudy_离线笔记.html"


def slug_math(value: str, separator: str) -> str:
    value = re.sub(r"@@MATH\d+@@", "", value)
    return slugify(value, separator)


def embed_images(html_text: str, note_path: Path) -> tuple[str, int, int]:
    """把相对图片替换为 data URI。返回 (html, 成功数, 缺失数)。"""
    ok = 0
    missing = 0

    def repl(match: re.Match) -> str:
        nonlocal ok, missing
        prefix, src = match.group(1), match.group(2)
        if re.match(r"^(https?:|data:|file:|//)", src):
            return match.group(0)
        clean = unquote(src).lstrip("./")
        candidates = [NOTES_DIR / clean, note_path.parent / clean]
        target = next((p for p in candidates if p.is_file()), None)
        if target is None:
            missing += 1
            return match.group(0)
        mime = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        data = base64.b64encode(target.read_bytes()).decode("ascii")
        ok += 1
        return f"{prefix}data:{mime};base64,{data}\""

    html_text = re.sub(r'(<img\b[^>]*?\bsrc=")([^"]+)"', repl, html_text, flags=re.I)
    return html_text, ok, missing


def prefix_ids(html_text: str, slug: str) -> str:
    html_text = re.sub(r'id="([^"]+)"', lambda m: f'id="{slug}-{m.group(1)}"', html_text)
    html_text = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{slug}-{m.group(1)}"', html_text)
    return html_text


def render_one(note: dict) -> tuple[str, int, int]:
    path = NOTES_DIR / note["file"]
    raw = path.read_text(encoding="utf-8", errors="replace")
    raw = re.sub(r"^\s*#\s+[^\n]+\n", "", raw, count=1)
    raw, math_map = prepare_math(raw)
    md = markdown.Markdown(
        extensions=["fenced_code", "tables", "toc", "sane_lists", "codehilite"],
        extension_configs={
            "toc": {"slugify": slug_math},
            "codehilite": {"guess_lang": False, "noclasses": False},
        },
    )
    body = md.convert(raw)
    body = restore_math(body, math_map)
    body, ok, missing = embed_images(body, path)
    body = prefix_ids(body, note["slug"])
    return body, ok, missing


def main() -> int:
    sections: list[str] = []
    missing_total = 0
    image_total = 0
    for note in NOTES:
        body, ok, missing = render_one(note)
        image_total += ok
        missing_total += missing
        tags = "".join(f"<span>{html.escape(t)}</span>" for t in note.get("tags", []))
        sections.append(
            f"""<article class="offline-note" id="note-{note['slug']}" data-slug="{note['slug']}">
  <header class="note-head">
    <div class="note-meta"><span>{html.escape(note.get('category',''))}</span><span>{html.escape(note.get('level',''))}</span></div>
    <h1>{html.escape(note['title'])}</h1>
    <p>{html.escape(note.get('desc',''))}</p>
    <div class="tags">{tags}</div>
  </header>
  <div class="markdown-body">{body}</div>
</article>"""
        )

    nav = '\n'.join(
        f'<a class="note-link" href="#note-{n["slug"]}" data-slug="{n["slug"]}">'
        f'<span class="nl-title">{html.escape(n["title"])}</span>'
        f'<span class="nl-cat">{html.escape(n.get("category",""))}</span></a>'
        for n in NOTES
    )
    # 没有执行 JS 时至少能看到第一篇，避免白屏
    if sections:
        sections[0] = sections[0].replace('class="offline-note"', 'class="offline-note active"', 1)
    title = "PythonStudy 离线笔记"
    doc = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<style>
:root{{--bg:#f5f7fa;--paper:#fff;--text:#172033;--muted:#64748b;--line:#dbe3ee;--accent:#2563eb;--accent2:#0f766e;--code:#f1f5f9}}
*{{box-sizing:border-box}}
html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;line-height:1.75}}
a{{color:var(--accent);text-decoration:none}}
a:hover{{text-decoration:underline}}
.topbar{{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;padding:10px 16px;background:rgba(255,255,255,.94);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}}
.brand{{font-weight:800;font-size:16px;color:#0b2a4a;white-space:nowrap}}
.brand small{{display:block;font-size:10px;color:var(--muted);font-weight:400}}
.topbar .hint{{margin-left:auto;font-size:12px;color:var(--muted);text-align:right}}
.layout{{display:grid;grid-template-columns:280px minmax(0,1fr);max-width:1500px;margin:0 auto;gap:18px;padding:18px}}
.sidebar{{position:sticky;top:72px;align-self:start;max-height:calc(100vh - 90px);overflow:auto;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px}}
.search{{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font-size:14px;outline:none;background:#fff;color:var(--text)}}
.search:focus{{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.1)}}
.nav-title{{font-size:12px;color:var(--muted);margin:12px 4px 6px}}
.note-link{{display:block;padding:8px 10px;border-radius:9px;color:var(--text);border:1px solid transparent;margin:2px 0}}
.note-link:hover{{background:#eff6ff;text-decoration:none}}
.note-link.active{{background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8}}
.nl-title{{display:block;font-size:13px;font-weight:600;line-height:1.45}}
.nl-cat{{display:block;font-size:11px;color:var(--muted);margin-top:2px}}
.article-wrap{{min-width:0;background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:clamp(18px,3vw,42px)}}
.offline-note{{display:none}}
.offline-note.active{{display:block}}
.note-head{{border-bottom:1px solid var(--line);margin-bottom:22px;padding-bottom:16px}}
.note-meta{{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--accent2)}}
.note-head h1{{font-size:clamp(24px,3vw,36px);line-height:1.3;margin:10px 0 8px;color:#0b2a4a}}
.note-head p{{margin:0;color:var(--muted);font-size:14px}}
.tags{{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}}
.tags span{{font-size:11px;background:#eef2ff;color:#3730a3;border-radius:999px;padding:3px 8px}}
.markdown-body h1,.markdown-body h2,.markdown-body h3,.markdown-body h4{{line-height:1.35;color:#0b2a4a;scroll-margin-top:80px}}
.markdown-body h2{{font-size:1.55em;margin:1.4em 0 .6em;border-bottom:1px solid var(--line);padding-bottom:.25em}}
.markdown-body h3{{font-size:1.25em;margin:1.2em 0 .45em}}
.markdown-body p{{margin:.65em 0}}
.markdown-body ul,.markdown-body ol{{padding-left:1.5em}}
.markdown-body li{{margin:.25em 0}}
.markdown-body code{{font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;background:var(--code);padding:.12em .35em;border-radius:4px;font-size:.9em}}
.markdown-body pre{{background:#0f172a;color:#e2e8f0;padding:13px 14px;border-radius:10px;overflow:auto;font-size:12.5px;line-height:1.55}}
.markdown-body pre code{{background:transparent;padding:0;color:inherit}}
.markdown-body table{{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse;margin:1em 0;font-size:13px}}
.markdown-body th,.markdown-body td{{border:1px solid var(--line);padding:7px 9px;text-align:left;vertical-align:top}}
.markdown-body th{{background:#f1f5f9;white-space:nowrap}}
.markdown-body img{{max-width:100%;height:auto;border-radius:8px;border:1px solid var(--line);background:#fff}}
.markdown-body blockquote{{margin:1em 0;padding:.4em 1em;border-left:4px solid #93c5fd;background:#eff6ff;color:#334155}}
.markdown-body hr{{border:0;border-top:1px solid var(--line);margin:1.6em 0}}
.math-inline{{white-space:nowrap}}
.math-display{{display:block;overflow-x:auto;overflow-y:hidden;margin:.8em 0;text-align:center}}
.math-display math{{display:block;margin:0 auto}}
math{{font-size:1.06em}}
.footer{{text-align:center;color:var(--muted);font-size:12px;padding:12px 0 28px}}
@media (max-width:820px){{
  .layout{{display:block;padding:10px}}
  .topbar{{padding:8px 10px}}
  .topbar .hint{{display:none}}
  .sidebar{{position:static;max-height:none;margin-bottom:10px;padding:10px}}
  .nav-list{{display:flex;gap:6px;overflow:auto;padding-bottom:4px}}
  .note-link{{min-width:180px}}
  .article-wrap{{padding:16px;border-radius:12px}}
  .markdown-body table{{font-size:12px}}
}}
@media print{{.topbar,.sidebar,.footer{{display:none}} .layout{{display:block;padding:0}} .article-wrap{{border:0;padding:0}} .offline-note{{display:block!important;page-break-after:always}}}}
</style>
<noscript><style>.offline-note{{display:block!important;margin-bottom:56px}} .search{{display:none}}</style></noscript>
</head>
<body>
<header class="topbar">
  <div class="brand">PythonStudy<small>离线笔记 · 手机/iPad 直接打开</small></div>
  <div class="hint">不需要启动 Python 服务<br>全部笔记和公式已打包在此文件</div>
</header>
<div class="layout">
  <aside class="sidebar">
    <input class="search" id="search" type="search" placeholder="搜索笔记标题或内容…" autocomplete="off">
    <div class="nav-title">全部笔记（{len(NOTES)}）</div>
    <nav class="nav-list" id="nav-list">
{nav}
    </nav>
  </aside>
  <main class="article-wrap">
{''.join(sections)}
  </main>
</div>
<footer class="footer">PythonStudy 离线笔记 · 本网站由 AI 制作 · 把本文件放在 U 盘里，手机/iPad 用浏览器打开即可</footer>
<script>
(function(){{
  const notes = Array.from(document.querySelectorAll('.offline-note'));
  const links = Array.from(document.querySelectorAll('.note-link'));
  const search = document.getElementById('search');
  function show(slug, updateHash=true) {{
    notes.forEach(n => n.classList.toggle('active', n.dataset.slug === slug));
    links.forEach(a => a.classList.toggle('active', a.dataset.slug === slug));
    if (updateHash) history.replaceState(null, '', '#note-' + slug);
    window.scrollTo({{top:0, behavior:'auto'}});
  }}
  links.forEach(a => a.addEventListener('click', e => {{
    e.preventDefault(); show(a.dataset.slug);
  }}));
  search.addEventListener('input', () => {{
    const q = search.value.trim().toLowerCase();
    links.forEach(a => {{
      const art = document.getElementById('note-' + a.dataset.slug);
      a.style.display = !q || art.textContent.toLowerCase().includes(q) ? '' : 'none';
    }});
  }});
  const h = location.hash;
  const initial = h.startsWith('#note-') ? h.slice(6) : notes[0]?.dataset.slug;
  if (initial) show(initial, false);
  window.addEventListener('hashchange', () => {{
    if (location.hash.startsWith('#note-')) show(location.hash.slice(6), false);
  }});
}})();
</script>
</body>
</html>
"""
    OUT.write_text(doc, encoding="utf-8")
    print(f"saved {OUT} size={OUT.stat().st_size/1024/1024:.2f} MB images={image_total} missing={missing_total}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
