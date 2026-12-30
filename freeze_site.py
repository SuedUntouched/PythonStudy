"""Build a static GitHub Pages snapshot of the FastAPI site.

The online snapshot keeps notes, graph, progress, lab pages, git/asyncio/OPC UA
walkthroughs and request demos. Python execution / file APIs remain local-only,
so /editor and /sandbox become explanatory placeholders.
"""
from __future__ import annotations

import re
import shutil
import sys
from pathlib import Path
import os

import requests

SITE = Path(__file__).resolve().parent
ROOT = SITE
DOCS = SITE / "docs"
BASE = "http://127.0.0.1:8765"

sys.path.insert(0, str(SITE))
from catalog import NOTES  # noqa: E402

PAGES = {
    "index.html": "/",
    "weblab.html": "/weblab",
    "algolab.html": "/algolab",
    "dslab.html": "/dslab",
    "gitlab.html": "/gitlab",
    "asynclab.html": "/asynclab",
    "progress.html": "/progress",
    "request-journey.html": "/request-journey",
    "request-task.html": "/request-task",
}
for note in NOTES:
    PAGES[f"note-{note['slug']}.html"] = f"/note/{note['slug']}"

ROUTE_MAP = {
    "/": "index.html",
    "/weblab": "weblab.html",
    "/algolab": "algolab.html",
    "/dslab": "dslab.html",
    "/gitlab": "gitlab.html",
    "/asynclab": "asynclab.html",
    "/progress": "progress.html",
    "/request-journey": "request-journey.html",
    "/request-task": "request-task.html",
    "/editor": "editor.html",
    "/sandbox": "sandbox.html",
}
for note in NOTES:
    ROUTE_MAP[f"/note/{note['slug']}"] = f"note-{note['slug']}.html"
ROUTE_MAP["/note/bigdata"] = "note-bigdata-intro.html"

ASSETS = [
    ("static", "static"),
    ("screenshots", "screenshots"),
    ("content/notes", "note-assets"),
    ("content/cases", "case-assets"),
]


def rewrite_html(html: str) -> str:
    # relative asset paths
    for prefix in ("static", "screenshots", "note-assets", "case-assets"):
        html = html.replace(f'href="/{prefix}/', f'href="{prefix}/')
        html = html.replace(f'src="/{prefix}/', f'src="{prefix}/')
        html = html.replace(f'data-src="/{prefix}/', f'data-src="{prefix}/')
    # routes
    for route, target in sorted(ROUTE_MAP.items(), key=lambda kv: len(kv[0]), reverse=True):
        html = html.replace(f'href="{route}"', f'href="{target}"')
        html = html.replace(f'href="{route}#', f'href="{target}#')
        html = html.replace(f'href="{route}?', f'href="{target}?')
    html = html.replace('data-src="/sandbox?file=', 'data-src="sandbox.html?file=')
    # static notes don't have a working file API: remove the sandbox drawer
    html = re.sub(r'\s*<button class="sandbox-toggle"[\s\S]*?</button>\s*', "\n", html)
    html = re.sub(r'\s*<aside class="note-sandbox"[\s\S]*?</aside>\s*', "\n", html)
    return html


def rewrite_js(text: str) -> str:
    text = re.sub(r"/note/\$\{([^}]+)\}", r"note-${\1}.html", text)
    text = re.sub(r'(["\'])/note/([A-Za-z0-9_-]+)\1', r'\1note-\2.html\1', text)
    text = re.sub(r'(["\'])/editor\?file=', r'\1editor.html?file=', text)
    text = text.replace("/editor?file=", "editor.html?file=")
    text = text.replace('"/#notes"', '"index.html#notes"').replace("'/#notes'", "'index.html#notes'")
    text = text.replace('"/#graph"', '"index.html#graph"').replace("'/#graph'", "'index.html#graph'")
    text = text.replace('"/#cases"', '"index.html#cases"').replace("'/#cases'", "'index.html#cases'")
    return text


PLACEHOLDER = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title} · PythonStudy</title>
  <link rel="stylesheet" href="static/css/app.css">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="index.html"><span class="brand-mark">PS</span><span class="brand-text"><strong>PythonStudy</strong><small>综合化学习站</small></span></a>
  </header>
  <main class="section" style="max-width:760px;margin:80px auto;padding:0 24px;">
    <p class="eyebrow">ONLINE SNAPSHOT</p>
    <h1 style="margin:12px 0 18px;font-size:42px;">{title}</h1>
    <p style="color:#8ea8bd;line-height:1.9;">在线静态版只托管页面、笔记和前端交互。代码运行、文件读写、FastAPI 接口需要在本机启动 Python 服务。</p>
    <p style="color:#8ea8bd;line-height:1.9;">请把仓库下载到本地，在 <code>05_综合化学习网址</code> 目录运行 <code>python app.py</code>，然后打开 <code>http://127.0.0.1:8765/</code>。</p>
    <p style="margin-top:28px;"><a class="btn btn-primary" href="index.html">回到首页</a> <a class="btn btn-ghost" href="offline.html">打开离线笔记</a></p>
    <p style="margin-top:48px;color:#6d879d;font-size:12px;">本网站由 AI 制作，内容与代码由 Sued 整理。</p>
  </main>
</body>
</html>
"""


def main() -> None:
    if DOCS.exists():
        shutil.rmtree(DOCS)
    DOCS.mkdir(parents=True)
    for src, dst in ASSETS:
        source = SITE / src
        target = DOCS / dst
        if source.exists():
            shutil.copytree(source, target, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
            for item in target.rglob("*"):
                try:
                    os.chmod(item, item.stat().st_mode | 0o200)
                except OSError:
                    pass
    for filename, route in PAGES.items():
        response = requests.get(BASE + route, timeout=120)
        response.raise_for_status()
        (DOCS / filename).write_text(rewrite_html(response.text), encoding="utf-8")
    # Patch JS links for root-level static pages.
    for js in (DOCS / "static" / "js").glob("*.js"):
        js.write_text(rewrite_js(js.read_text(encoding="utf-8")), encoding="utf-8")
    # Static-only placeholders for backend features.
    (DOCS / "editor.html").write_text(PLACEHOLDER.format(title="代码沙盒"), encoding="utf-8")
    (DOCS / "sandbox.html").write_text(PLACEHOLDER.format(title="边看边写代码沙盒"), encoding="utf-8")
    # The single-file offline notes can also be downloaded from the Pages site.
    offline = SITE / "PythonStudy_离线笔记.html"
    if offline.exists():
        shutil.copy2(offline, DOCS / "offline.html")
    (DOCS / ".nojekyll").write_text("", encoding="utf-8")
    print(f"built {DOCS} ({len(list(DOCS.rglob('*')))} entries)")


if __name__ == "__main__":
    main()
