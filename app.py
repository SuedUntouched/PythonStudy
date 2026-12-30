"""PythonStudy 综合化学习站。

一个本地运行的“学习地图 + 笔记 + 代码沙盒”：
- /                 知识图谱、笔记、案例、老师网站
- /weblab           Web 综合模拟实验室
- /algolab          算法步进可视化实验室
- /note/{slug}      渲染 Markdown 笔记
- /editor           模拟 VSCode 代码沙盒
- /api/files       虚拟目录
- /api/run         运行 Python / 预览 HTML

只监听 127.0.0.1，默认端口 8765。
"""
from __future__ import annotations

import html
import json
import mimetypes
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote

import markdown
import uvicorn
from fastapi import Body, FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from markdown.extensions.toc import slugify
from pydantic import BaseModel, Field

from catalog import BLOCKS, CASES, EDGES, MODULES, NOTES, PROGRESS_DEFAULTS, PROGRESS_GROUPS, PROGRESS_RADAR, RANKS, TEACHER_DESC, TEACHER_TITLE, TEACHER_URL
from mathrender import prepare_math, restore_math

BASE_DIR = Path(__file__).resolve().parent
NOTES_DIR = BASE_DIR / "content" / "notes"
CASES_DIR = BASE_DIR / "content" / "cases"
WORKSPACE_DIR = BASE_DIR / "workspace"
OUTPUT_DIR = WORKSPACE_DIR / "output"

app = FastAPI(title="PythonStudy 综合化学习站", docs_url=None, redoc_url=None)
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
app.mount("/screenshots", StaticFiles(directory=str(BASE_DIR / "screenshots")), name="screenshots")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
templates.env.globals.update(teacher_url=TEACHER_URL, teacher_title=TEACHER_TITLE)

NOTE_BY_SLUG = {note["slug"]: note for note in NOTES}
NOTE_CACHE: dict[str, tuple[str, list[dict]]] = {}
MAX_FILE_BYTES = 2 * 1024 * 1024


def _math_slugify(value: str, separator: str) -> str:
    """标题里的数学占位符不参与锚点，避免出现 math36 这种 id。"""
    value = re.sub(r"@@MATH\d+@@", "", value)
    return slugify(value, separator)


# ---------------------------------------------------------------------------
# Markdown
# ---------------------------------------------------------------------------
def _rewrite_assets(html_text: str) -> str:
    """把 Markdown 里的相对图片地址改到 /note-assets/。"""
    def repl(match: re.Match) -> str:
        prefix, src = match.group(1), match.group(2)
        if re.match(r"^(https?:|data:|/|#)", src):
            return match.group(0)
        clean = src[2:] if src.startswith("./") else src
        return f'{prefix}/note-assets/{quote(clean, safe="/._-")}"'

    return re.sub(r'(<img\b[^>]*?\bsrc=")([^"]+)"', repl, html_text, flags=re.IGNORECASE)


def _flatten_toc(tokens: list[dict], depth: int = 0) -> list[dict]:
    items: list[dict] = []
    for token in tokens:
        level = token.get("level", 1)
        if level <= 2:
            items.append({"id": token.get("id", ""), "name": token.get("name", ""), "level": level})
        if token.get("children"):
            items.extend(_flatten_toc(token["children"], depth + 1))
    return items


def render_note(slug: str) -> tuple[dict, str, list[dict]]:
    note = NOTE_BY_SLUG.get(slug)
    if not note:
        raise HTTPException(status_code=404, detail="笔记不存在")
    if slug in NOTE_CACHE:
        content, toc = NOTE_CACHE[slug]
        return note, content, toc

    path = NOTES_DIR / note["file"]
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"找不到笔记文件：{path.name}")

    raw = path.read_text(encoding="utf-8", errors="replace")
    # 页面头部已经显示标题，去掉 Markdown 自身的第一个一级标题，避免重复
    raw = re.sub(r"^\s*#\s+[^\n]+\n", "", raw, count=1)
    raw, math_map = prepare_math(raw)
    md = markdown.Markdown(
        extensions=["fenced_code", "tables", "toc", "sane_lists", "codehilite"],
        extension_configs={
            "toc": {"slugify": _math_slugify},
            "codehilite": {"guess_lang": False, "noclasses": False},
        },
    )
    content = md.convert(raw)
    content = restore_math(content, math_map)
    content = _rewrite_assets(content)
    toc = _flatten_toc(md.toc_tokens)
    for item in toc:
        item["name"] = restore_math(item["name"], math_map, plain=True)
    NOTE_CACHE[slug] = (content, toc)
    return note, content, toc


def note_chars(note: dict) -> int:
    p = NOTES_DIR / note["file"]
    if not p.exists():
        return 0
    return len(p.read_text(encoding="utf-8", errors="replace"))


# ---------------------------------------------------------------------------
# 页面
# ---------------------------------------------------------------------------
@app.get("/", response_class=HTMLResponse)
def index(request: Request):
    site_data = {
        "modules": MODULES,
        "edges": EDGES,
        "blocks": BLOCKS,
        "notes": [
            {k: n[k] for k in ("slug", "title", "short", "category", "icon", "desc", "tags", "level", "color")}
            for n in NOTES
        ],
    }
    stats = {
        "notes": len(NOTES),
        "modules": max(0, len(MODULES) - 1),
        "cases": len(CASES),
        "chars": sum(note_chars(n) for n in NOTES),
    }
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "notes": NOTES,
            "cases": CASES,
            "stats": stats,
            "site_data": site_data,
            "teacher_url": TEACHER_URL,
            "teacher_title": TEACHER_TITLE,
            "teacher_desc": TEACHER_DESC,
        },
    )


@app.get("/note/{slug}", response_class=HTMLResponse)
def note_page(request: Request, slug: str):
    note, content, toc = render_note(slug)
    return templates.TemplateResponse(
        request=request,
        name="note.html",
        context={
            "note": note,
            "content": content,
            "toc": toc,
            "notes": NOTES,
            "chars": note_chars(note),
        },
    )


@app.get("/editor", response_class=HTMLResponse)
def editor_page(request: Request, file: str = Query("hello.py")):
    initial = file if file else "hello.py"
    return templates.TemplateResponse(
        request=request,
        name="editor.html",
        context={"initial_file": initial, "notes": NOTES},
    )


@app.get("/sandbox", response_class=HTMLResponse)
def sandbox_page(request: Request, file: str = Query("hello.py")):
    return templates.TemplateResponse(
        request=request,
        name="sandbox.html",
        context={"initial_file": file or "hello.py"},
    )


@app.get("/weblab", response_class=HTMLResponse)
def weblab_page(request: Request):
    return templates.TemplateResponse(request=request, name="weblab.html", context={})


@app.get("/algolab", response_class=HTMLResponse)
def algolab_page(request: Request):
    return templates.TemplateResponse(request=request, name="algolab.html", context={})


@app.get("/dslab", response_class=HTMLResponse)
def dslab_page(request: Request):
    return templates.TemplateResponse(request=request, name="dslab.html", context={})


@app.get("/gitlab", response_class=HTMLResponse)
def gitlab_page(request: Request):
    return templates.TemplateResponse(request=request, name="gitlab.html", context={})


@app.get("/asynclab", response_class=HTMLResponse)
def asynclab_page(request: Request):
    return templates.TemplateResponse(request=request, name="asyncopc.html", context={})


@app.get("/progress", response_class=HTMLResponse)
def progress_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="progress.html",
        context={"groups": PROGRESS_GROUPS, "ranks": RANKS, "radar": PROGRESS_RADAR, "defaults": PROGRESS_DEFAULTS},
    )


@app.get("/request-journey", response_class=HTMLResponse)
def request_journey_page(request: Request):
    return templates.TemplateResponse(request=request, name="request_journey.html", context={})


@app.get("/request-task", response_class=HTMLResponse)
def request_task_page(request: Request):
    return templates.TemplateResponse(request=request, name="request_task.html", context={})


# 综合模拟实验室的演示 API -------------------------------------------------
@app.get("/api/weblab/hello")
def weblab_hello(name: str = Query("PythonStudy")):
    return {
        "message": f"Hello, {name}!",
        "source": "FastAPI",
        "time": time.strftime("%H:%M:%S"),
    }


@app.get("/api/weblab/status")
def weblab_status():
    return {
        "ok": True,
        "service": "PythonStudy Web Lab",
        "modules": ["html", "css", "js", "echarts", "json", "fastapi"],
        "time": time.strftime("%Y-%m-%d %H:%M:%S"),
    }


@app.get("/api/weblab/echo")
def weblab_echo_get():
    return {"message": "GET 请求成功", "hint": "把方法切换为 POST 可以发送 JSON 请求体"}


@app.post("/api/weblab/echo")
def weblab_echo(payload: dict = Body(default_factory=dict)):
    return {
        "received": payload,
        "method": "POST",
        "time": time.strftime("%H:%M:%S"),
        "message": "FastAPI 收到 JSON 并原样返回",
    }


# ---------------------------------------------------------------------------
# 笔记/案例静态资源
# ---------------------------------------------------------------------------
def _safe_under(path: Path, base: Path) -> Path:
    base = base.resolve()
    target = path.resolve()
    if target != base and base not in target.parents:
        raise HTTPException(status_code=403, detail="路径越界")
    return target


@app.get("/note-assets/{path:path}")
def note_asset(path: str):
    target = _safe_under(NOTES_DIR / path, NOTES_DIR)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="资源不存在")
    return FileResponse(target, headers={"Cache-Control": "no-store"})


@app.get("/case-assets/{path:path}")
def case_asset(path: str):
    target = _safe_under(CASES_DIR / path, CASES_DIR)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="资源不存在")
    return FileResponse(target, headers={"Cache-Control": "no-store"})


# ---------------------------------------------------------------------------
# 代码沙盒
# ---------------------------------------------------------------------------
class SaveIn(BaseModel):
    path: str = Field(..., min_length=1, max_length=240)
    content: str = Field(default="", max_length=MAX_FILE_BYTES)


class CreateIn(BaseModel):
    path: str = Field(..., min_length=1, max_length=240)


class RunIn(BaseModel):
    path: str = Field(..., min_length=1, max_length=240)
    content: str = Field(default="", max_length=MAX_FILE_BYTES)


def workspace_path(rel: str) -> Path:
    rel = rel.replace("\\", "/").strip("/")
    return _safe_under(WORKSPACE_DIR / rel, WORKSPACE_DIR)


def file_meta(path: Path) -> dict:
    rel = path.relative_to(WORKSPACE_DIR).as_posix()
    return {
        "path": rel,
        "name": path.name,
        "dir": path.is_dir(),
        "size": 0 if path.is_dir() else path.stat().st_size,
    }


@app.get("/api/files")
def list_files():
    entries = []
    for path in sorted(WORKSPACE_DIR.rglob("*")):
        if "__pycache__" in path.parts or path.name.startswith("."):
            continue
        entries.append(file_meta(path))
    return {"files": entries}


@app.get("/api/file")
def read_file(path: str = Query(...)):
    target = workspace_path(path)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="文件不存在")
    if target.stat().st_size > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="文件太大")
    return {
        "path": target.relative_to(WORKSPACE_DIR).as_posix(),
        "content": target.read_text(encoding="utf-8", errors="replace"),
    }


@app.post("/api/file")
def save_file(payload: SaveIn):
    target = workspace_path(payload.path)
    if target.suffix.lower() not in {
        ".py", ".html", ".css", ".js", ".json", ".md", ".txt", ".sql", ".csv", ".yml", ".yaml"
    }:
        raise HTTPException(status_code=400, detail="不支持的文件类型")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(payload.content, encoding="utf-8")
    return {"ok": True, "path": target.relative_to(WORKSPACE_DIR).as_posix()}


@app.post("/api/file/create")
def create_file(payload: CreateIn):
    target = workspace_path(payload.path)
    if target.exists():
        raise HTTPException(status_code=409, detail="文件已经存在")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text("", encoding="utf-8")
    return {"ok": True, "path": target.relative_to(WORKSPACE_DIR).as_posix()}


@app.delete("/api/file")
def delete_file(path: str = Query(...)):
    target = workspace_path(path)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="文件不存在")
    target.unlink()
    return {"ok": True}


@app.get("/preview/{path:path}")
def preview(path: str):
    target = workspace_path(path)
    if not target.is_file():
        raise HTTPException(status_code=404, detail="文件不存在")
    media_type = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
    return FileResponse(target, media_type=media_type, headers={"Cache-Control": "no-store"})


def _recent_images(start_ts: float) -> list[str]:
    images: list[tuple[float, str]] = []
    if not OUTPUT_DIR.exists():
        return []
    for p in OUTPUT_DIR.rglob("*.png"):
        try:
            stamp = p.stat().st_mtime
        except OSError:
            continue
        if stamp >= start_ts - 0.5:
            rel = p.relative_to(WORKSPACE_DIR).as_posix()
            images.append((stamp, f"/preview/{quote(rel, safe='/._-')}?t={int(stamp)}"))
    images.sort(key=lambda x: x[0])
    return [url for _, url in images]


@app.post("/api/run")
def run_code(payload: RunIn):
    target = workspace_path(payload.path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(payload.content, encoding="utf-8")
    suffix = target.suffix.lower()
    start_ts = time.time()

    if suffix == ".html":
        rel = target.relative_to(WORKSPACE_DIR).as_posix()
        return {
            "ok": True,
            "kind": "html",
            "stdout": f"已在右侧预览 {rel}",
            "stderr": "",
            "preview": f"/preview/{quote(rel, safe='/._-')}?t={int(start_ts)}",
            "images": [],
        }

    if suffix in {".css", ".js"}:
        html_file = WORKSPACE_DIR / "web" / "index.html"
        if not html_file.exists():
            return {"ok": False, "kind": "text", "stdout": "", "stderr": "没有可预览的 web/index.html", "images": []}
        rel = html_file.relative_to(WORKSPACE_DIR).as_posix()
        return {
            "ok": True,
            "kind": "html",
            "stdout": f"已刷新 {rel}，会加载最新的 {target.name}",
            "stderr": "",
            "preview": f"/preview/{quote(rel, safe='/._-')}?t={int(start_ts)}",
            "images": [],
        }

    if suffix == ".json":
        try:
            data = json.loads(payload.content or "{}")
        except json.JSONDecodeError as exc:
            return {"ok": False, "kind": "text", "stdout": "", "stderr": f"JSON 解析失败：{exc}", "images": []}
        pretty = json.dumps(data, ensure_ascii=False, indent=2)
        return {
            "ok": True,
            "kind": "text",
            "stdout": "JSON 解析成功，已格式化：\n\n" + pretty,
            "stderr": "",
            "images": [],
        }

    if suffix == ".md":
        md = markdown.Markdown(extensions=["fenced_code", "tables", "toc", "sane_lists", "codehilite"])
        prepared, math_map = prepare_math(payload.content)
        body = md.convert(prepared)
        body = restore_math(body, math_map)
        return {
            "ok": True,
            "kind": "html",
            "stdout": "Markdown 渲染完成",
            "stderr": "",
            "html": body,
            "images": [],
        }

    if suffix == ".sql":
        return {
            "ok": True,
            "kind": "text",
            "stdout": (
                "SQL 文件已保存。\n"
                "本地沙盒没有启动 MySQL/Hive/Presto，因此只做语法展示。\n"
                "要真正执行，请到虚拟实验平台（老师网站）或本机数据库客户端。"
            ),
            "stderr": "",
            "images": [],
        }

    if suffix != ".py":
        return {
            "ok": True,
            "kind": "text",
            "stdout": "文件已保存。该类型在本地沙盒中只做文本编辑。",
            "stderr": "",
            "images": [],
        }

    env = os.environ.copy()
    env["MPLBACKEND"] = "Agg"
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONPATH"] = str(WORKSPACE_DIR) + os.pathsep + env.get("PYTHONPATH", "")
    try:
        proc = subprocess.run(
            [sys.executable, str(target)],
            cwd=str(WORKSPACE_DIR),
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=20,
        )
        return {
            "ok": proc.returncode == 0,
            "kind": "python",
            "stdout": proc.stdout,
            "stderr": proc.stderr,
            "exit_code": proc.returncode,
            "images": _recent_images(start_ts),
        }
    except subprocess.TimeoutExpired:
        return {"ok": False, "kind": "python", "stdout": "", "stderr": "运行超时（20 秒）", "images": []}
    except Exception as exc:
        return {"ok": False, "kind": "python", "stdout": "", "stderr": f"运行失败：{exc}", "images": []}


@app.get("/health")
def health():
    return {"ok": True, "notes": len(NOTES), "workspace": str(WORKSPACE_DIR)}


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8765"))
    # 默认只监听本机；监听地址可由 HOST 环境变量覆盖
    host = os.getenv("HOST", "127.0.0.1")
    display_host = "127.0.0.1" if host in ("0.0.0.0", "::") else host
    print(f"\nPythonStudy 综合化学习站：http://{display_host}:{port}/\n")
    uvicorn.run(app, host=host, port=port, log_level="info")
