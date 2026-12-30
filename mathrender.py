"""把 Markdown 中的 LaTeX 预渲染成浏览器原生 MathML。

这样在线站点和 U 盘离线笔记都不依赖 CDN / 网络，也不需要在手机上执行 MathJax。
"""
from __future__ import annotations

import re
from dataclasses import dataclass

import latex2mathml.converter


@dataclass
class MathItem:
    html: str
    latex: str
    display: bool


def _convert(tex: str, display: bool) -> MathItem | None:
    tex = tex.strip()
    if not tex:
        return None
    try:
        html = latex2mathml.converter.convert(tex)
    except Exception:
        return None
    html = html.replace(
        'display="inline"',
        'display="block"' if display else 'display="inline"',
        1,
    )
    return MathItem(html=html, latex=tex, display=display)


def _protect_inline_code(segment: str) -> tuple[str, list[str]]:
    """把 `code` 换成占位符，避免把代码里的 $ 当成数学公式。"""
    saved: list[str] = []

    def repl(match: re.Match) -> str:
        saved.append(match.group(0))
        return f"@@CODE{len(saved) - 1}@@"

    return re.sub(r"`[^`\n]*`", repl, segment), saved


def _restore_inline_code(segment: str, saved: list[str]) -> str:
    for i, code in enumerate(saved):
        segment = segment.replace(f"@@CODE{i}@@", code)
    return segment


def prepare_math(text: str) -> tuple[str, dict[str, MathItem]]:
    """替换数学公式为占位符。

    返回 (处理后的 Markdown, 占位符 -> MathItem 映射)。
    Fenced code 和行内代码会跳过。
    """
    replacements: dict[str, MathItem] = {}
    counter = 0
    # 把 ``` 代码块作为独立片段保留，避免处理其中的 $ 和反斜杠
    parts = re.split(r"(?ms)(^```.*?^```)", text)
    output: list[str] = []

    def add(tex: str, display: bool) -> str:
        nonlocal counter
        item = _convert(tex, display)
        if item is None:
            return tex
        placeholder = f"@@MATH{counter}@@"
        counter += 1
        replacements[placeholder] = item
        return placeholder

    for part in parts:
        if part.startswith("```"):
            output.append(part)
            continue
        part, saved_code = _protect_inline_code(part)
        part = re.sub(r"\$\$(.+?)\$\$", lambda m: add(m.group(1), True), part, flags=re.S)
        part = re.sub(
            r"(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)",
            lambda m: add(m.group(1), False),
            part,
        )
        part = re.sub(r"\\\((.*?)\\\)", lambda m: add(m.group(1), False), part, flags=re.S)
        part = re.sub(r"\\\[(.*?)\\\]", lambda m: add(m.group(1), True), part, flags=re.S)
        output.append(_restore_inline_code(part, saved_code))

    return "".join(output), replacements


def _plain_math(item: MathItem) -> str:
    """给目录/搜索用的纯文本近似。"""
    s = item.latex
    s = re.sub(r"\\text\{([^{}]*)\}", r"\1", s)
    s = re.sub(r"\\([a-zA-Z]+)", r"\1", s)
    s = s.replace("{", "").replace("}", "").replace("\\", "")
    return s


def restore_math(text: str, replacements: dict[str, MathItem], plain: bool = False) -> str:
    for placeholder, item in replacements.items():
        if plain:
            value = _plain_math(item)
        elif item.display:
            value = f'<span class="math-display">{item.html}</span>'
        else:
            value = f'<span class="math-inline">{item.html}</span>'
        text = text.replace(placeholder, value)
    return text
