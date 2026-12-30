# Python 网页制作笔记（零基础 · 分章详解）

> 这份笔记按「先学单点，再做项目」的顺序组织：
>
> - 第 1 章：HTML —— 页面有哪些标签、每个标签怎么用、有哪些属性
> - 第 2 章：CSS —— 怎么选中元素、每个样式属性是干什么的
> - 第 3 章：JavaScript —— 变量、函数、DOM、事件、fetch
> - 第 4 章：ECharts —— 用 JavaScript 把数据画成可交互图表
> - 第 5 章：JSON —— 前后端传数据的格式
> - 第 6 章：FastAPI —— 每个装饰器、参数、响应对象
> - 第 7 章：Streamlit —— 用 Python 快速做数据看板
> - 第 8 章：完整项目 —— 把 `Final.py` 做成网页（先架构，再一步步实现）
> - 第 9 章：运行、测试与排错
> - 第 10 章：部署与扩展
>
> 第 1~7 章用**独立的小例子**，不依赖第 8 章的项目；第 8 章再把它们组装起来。

---

## 目录

- [第 1 章 HTML 教程](#第-1-章-html-教程)
- [第 2 章 CSS 教程](#第-2-章-css-教程)
- [第 3 章 JavaScript 教程](#第-3-章-javascript-教程)
- [第 4 章 ECharts 数据可视化](#第-4-章-echarts-数据可视化)
- [第 5 章 JSON 教程](#第-5-章-json-教程)
- [第 6 章 FastAPI 教程](#第-6-章-fastapi-教程)
- [第 7 章 Streamlit 教程](#第-7-章-streamlit-教程)
- [第 8 章 完整项目：Final.py 网页化](#第-8-章-完整项目finalpy-网页化)
- [第 9 章 运行、测试与排错](#第-9-章-运行测试与排错)
- [第 10 章 部署与扩展](#第-10-章-部署与扩展)
- [附录 A. 常用对照表](#附录-a-常用对照表)
- [附录 B. 项目文件清单](#附录-b-项目文件清单)

---

## 0. 怎么用这份笔记

### 0.1 学习顺序

```text
第 1 章 HTML   → 先能把内容摆到页面上
第 2 章 CSS    → 再让页面好看、布局正确
第 3 章 JS     → 让页面能点、能请求数据
第 4 章 ECharts→ 把 JSON 数据画成网页图表
第 5 章 JSON   → 看懂前后端传的数据
第 6 章 FastAPI→ 用 Python 提供页面和接口
第 7 章 Streamlit → 另一种更快的看板做法
第 8 章 项目   → 把上面全部串起来
```

每一章都可以单独运行，不需要先看项目。

### 0.2 环境

| 软件 | 版本 | 用途 |
|---|---|---|
| Python | 3.10+（本文 3.13.5） | 后端 |
| FastAPI | 0.110+（本文 0.156.8） | Web 框架 |
| Uvicorn | 0.29+（本文 0.54.0） | 启动服务 |
| asyncua | 2.0+（本文 2.1.0） | OPC UA |
| pymysql | 1.1+（本文 1.2.3） | MySQL |
| pandas | 2.1+（本文 2.2.3） | 数据处理 |
| numpy | 1.26+（本文 2.1.3） | 数值计算 |
| matplotlib | 3.8+（本文 3.10.0） | 画图 |
| streamlit | 1.30+（本文 1.45.1） | 数据看板 |

```powershell
pip install fastapi "uvicorn[standard]" jinja2 asyncua pymysql pandas numpy matplotlib streamlit
```

### 0.3 浏览器

推荐 Chrome / Edge，按 `F12` 打开开发者工具：

- Elements：看 HTML 结构和样式；
- Console：看 JS 报错、执行代码；
- Network：看每个请求和响应；
- Application：看 LocalStorage、Cookie。

### 0.4 示例画廊（截图来源）

笔记里 HTML/CSS/JS/ECharts/JSON 的“运行效果”截图，都来自 `demo_gallery/`：

```text
demo_gallery/
├── html_demo.html       HTML 标签示例
├── css_demo.html        CSS 基础布局
├── css_values.html      CSS 属性值对比（18 组）
├── css_components.html  CSS 实战组件（15 个）
├── css_more.html        更多属性（object-fit / filter / z-index 等）
├── js_demo.html         JS 基础交互
├── js_advanced.html     JS 进阶方法与组件
├── echarts_demo.html    ECharts 折线/柱状/饼图/散点
├── echarts_options.html ECharts title/tooltip/legend 等配置对比
├── echarts_props.html   ECharts 属性值对比图集
├── echarts.min.js       ECharts 本地库
├── json_demo.html       JSON 解析示例
├── data.json            fetch 用的数据
├── demo.css             画廊公共样式
├── images/              示例图片
├── screenshots/         95 张分区截图
└── README.md
```

运行：

```powershell
cd demo_gallery
python -m http.server 8099
```

打开：

- <http://127.0.0.1:8099/html_demo.html>
- <http://127.0.0.1:8099/css_demo.html>
- <http://127.0.0.1:8099/css_values.html>
- <http://127.0.0.1:8099/css_components.html>
- <http://127.0.0.1:8099/css_more.html>
- <http://127.0.0.1:8099/js_demo.html>
- <http://127.0.0.1:8099/js_advanced.html>
- <http://127.0.0.1:8099/echarts_demo.html>
- <http://127.0.0.1:8099/echarts_options.html>
- <http://127.0.0.1:8099/echarts_props.html>
- <http://127.0.0.1:8099/json_demo.html>

每个页面由多个 `<section class="demo-block">` 组成，笔记里对应的小节就是从这些区块截的图。每张截图上方都附了「对应代码（结构）」以及「对应样式/脚本」，可以逐行对照。截图外层统一有 `.demo-block` 卡片样式，代码块只列该区块内部结构，公共样式见 `demo.css`。想改效果，直接改 `demo_gallery/` 里的文件，刷新浏览器即可。

---

## 第 1 章 HTML 教程

HTML（HyperText Markup Language，超文本标记语言）负责**页面的内容和结构**。

它不负责颜色、字体、动画，那些是 CSS 的事；也不负责点击逻辑，那是 JavaScript 的事。


### 1.1 结构与基础语法


**一个 HTML 文件长什么样**

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>我的第一个页面</title>
</head>
<body>
  <h1>你好，世界</h1>
  <p>这是我的第一个网页。</p>
</body>
</html>
```

保存为 `index.html`，双击用浏览器打开，就能看到标题和段落。

#### 逐行解释

| 行 | 代码 | 作用 |
|---|---|---|
| 1 | `<!doctype html>` | 声明这是 HTML5 文档，必须放第一行 |
| 2 | `<html lang="zh-CN">` | 根元素；`lang` 告诉浏览器/读屏软件页面语言是中文 |
| 3 | `<head>` | 页面配置区，内容不直接显示 |
| 4 | `<meta charset="utf-8">` | 字符编码，防止中文乱码 |
| 5 | `<meta name="viewport" ...>` | 让手机按屏幕宽度布局，不缩放 |
| 6 | `<title>` | 浏览器标签页上的标题 |
| 7 | `</head>` | 配置区结束 |
| 8 | `<body>` | 页面真正显示的内容都放这里 |
| 9 | `<h1>` | 一级标题 |
| 10 | `<p>` | 段落 |
| 11 | `</body>` | 内容区结束 |
| 12 | `</html>` | 根元素结束 |


**标签、元素、属性的区别**

```html
<p class="intro" id="first">这是一段文字</p>
```

| 名词 | 指什么 |
|---|---|
| 开始标签 | `<p ...>` |
| 结束标签 | `</p>` |
| 元素 | 开始标签 + 内容 + 结束标签，整体叫一个 `p` 元素 |
| 标签名 | `p` |
| 属性 | `class="intro"`、`id="first"` |
| 属性名 | `class`、`id` |
| 属性值 | `intro`、`first` |
| 内容 | `这是一段文字` |

语法规则：

- 属性写在开始标签里，格式 `属性名="属性值"`；
- 多个属性用空格隔开；
- 属性值用双引号（单引号也可以，但统一双引号）；
- 标签可以嵌套，但不能交叉：

```html
<!-- 正确 -->
<p><strong>加粗</strong>文字</p>

<!-- 错误：交叉了 -->
<p><strong>加粗</p></strong>
```

#### 空元素（单标签）

有些标签没有内容，不需要结束标签：

```html
<br>        <!-- 换行 -->
<hr>        <!-- 分隔线 -->
<img src="images/a.png" alt="图">
<input type="text">
<meta charset="utf-8">
<link rel="stylesheet" href="style.css">
```

在 HTML5 里，`<br>` 和 `<br />` 都可以，推荐前者。

#### 注释

```html
<!-- 这是注释，浏览器不显示，也不会执行 -->
```

注释可以跨行：

```html
<!--
  这是多行注释
  可以用来标注区块
-->
```

#### 大小写

HTML 标签名不区分大小写，`<P>` 和 `<p>` 一样；但推荐全小写。


**全局属性：几乎所有标签都能用**

| 属性 | 作用 | 示例 |
|---|---|---|
| `id` | 页面内唯一标识，JS/CSS 用 | `id="main-title"` |
| `class` | 一个或多个样式类，可重复 | `class="card big"` |
| `style` | 行内样式，优先级最高 | `style="color: red;"` |
| `title` | 鼠标悬停时的提示 | `title="点击查看"` |
| `hidden` | 隐藏元素（不占位） | `hidden` |
| `lang` | 元素内文字的语言 | `lang="en"` |
| `dir` | 文字方向 | `dir="rtl"` |
| `data-*` | 自定义数据，JS 用 `dataset` 读 | `data-id="3"` |
| `tabindex` | Tab 键聚焦顺序 | `tabindex="0"` |
| `contenteditable` | 是否可编辑 | `contenteditable="true"` |
| `draggable` | 是否可拖动 | `draggable="true"` |
| `accesskey` | 快捷键 | `accesskey="s"` |
| `aria-*` | 无障碍描述 | `aria-label="关闭"` |

`class` 和 `id` 的区别：

```html
<p id="only-one">这个 id 全页面只能有一个</p>
<p class="note">class 可以有很多个</p>
<p class="note">这个也是 note</p>
```

```css
#only-one { color: red; }   /* id 选择器 */
.note { color: gray; }      /* class 选择器 */
```

`data-*` 的用法：

```html
<button data-id="42" data-role="delete">删除</button>
```

```javascript
const btn = document.querySelector("button");
console.log(btn.dataset.id);    // "42"
console.log(btn.dataset.role);  // "delete"
```


### 1.2 文本、标题与列表


**文本类标签**

#### 标题 `h1` ~ `h6`

```html
<h1>一级标题</h1>
<h2>二级标题</h2>
<h3>三级标题</h3>
<h4>四级标题</h4>
<h5>五级标题</h5>
<h6>六级标题</h6>
```

- 数字越小，字号越大、层级越高；
- 一个页面通常只有一个 `h1`；
- 不要为了字号跳过层级（比如 `h1` 直接到 `h4`），样式可以用 CSS 调。

**对应代码（结构）：**

```html
<h2 class="demo-title">标题 h1 / h2 / h3</h2>
  <p class="demo-desc">数字越小，字号越大，层级越高。一个页面通常只用一个 h1。</p>
  <h1>h1 一级标题</h1>
  <h2>h2 二级标题</h2>
  <h3>h3 三级标题</h3>
```

**运行效果：** 标题 h1 / h2 / h3 的默认大小

<img src="demo_gallery/screenshots/demo-headings.png" width="760" alt="标题 h1 / h2 / h3 的默认大小">

#### 段落 `p`

```html
<p>这是第一段。</p>
<p>这是第二段。</p>
```

`p` 是块级元素，独占一行，段落之间默认有间距。

**对应代码（结构）：**

```html
<h2 class="demo-title">段落与行内标签</h2>
  <p class="demo-desc">p 是段落；strong 加粗强调，em 斜体强调，mark 高亮，code 行内代码。</p>
  <p>这是一段普通文字，浏览器会自动换行。HTML 只负责结构，颜色和字号由 CSS 决定。</p>
  <p><strong>重要：</strong>请先断电。 <em>注意：</em>这是可选项。 <mark>高亮</mark> <code>pip install fastapi</code></p>
```

**运行效果：** 段落与 strong / em / mark / code

<img src="demo_gallery/screenshots/demo-text.png" width="760" alt="段落与 strong / em / mark / code">

#### 换行 `br` 与分隔线 `hr`

```html
<p>第一行<br>第二行</p>
<hr>
<p>分隔线下面的内容</p>
```

- `br`：强制换行，不产生新段落；
- `hr`：一条水平线，表示内容分隔。

#### 强调

```html
<p><strong>重要：</strong>请先断电。</p>
<p><em>注意</em>：这是可选项。</p>
<p><mark>高亮</mark>的文字。</p>
```

| 标签 | 默认样式 | 语义 |
|---|---|---|
| `strong` | 加粗 | 重要 |
| `b` | 加粗 | 仅样式，无语义 |
| `em` | 斜体 | 强调 |
| `i` | 斜体 | 术语/外语，无语义 |
| `mark` | 黄底 | 高亮 |
| `small` | 小字 | 附属说明 |
| `del` | 删除线 | 已删除 |
| `ins` | 下划线 | 新插入 |
| `sub` / `sup` | 下标/上标 | H₂O、x² |

#### 代码与预格式

```html
<p>执行 <code>pip install fastapi</code> 安装。</p>

<pre>
def hello():
    print("hello")
</pre>
```

- `code`：行内代码；
- `pre`：保留空格和换行，常配合 `code` 显示代码块。

#### 引用

```html
<blockquote cite="https://example.com">
  这是一段较长的引用。
</blockquote>

<p>他说：<q>短引用</q>。</p>

<cite>《书名》</cite>
```

#### 其他文本标签

| 标签 | 作用 |
|---|---|
| `abbr` | 缩写，`title` 放全称 |
| `time` | 时间，`datetime` 放机器可读格式 |
| `address` | 联系地址 |
| `span` | 行内容器，用来包一小段文字 |
| `div` | 块级容器，用来布局 |
| `wbr` | 可选换行点 |

```html
<p><abbr title="Application Programming Interface">API</abbr> 是接口。</p>
<p>发布于 <time datetime="2026-11-01">2026 年 11 月 1 日</time></p>
```


**列表**

#### 无序列表 `ul`

```html
<ul>
  <li>温度</li>
  <li>压力</li>
  <li>转速</li>
</ul>
```

#### 有序列表 `ol`

```html
<ol>
  <li>连接设备</li>
  <li>读取数据</li>
  <li>写入数据库</li>
</ol>

<ol start="5" reversed>
  <li>第五项</li>
  <li>第四项</li>
</ol>
```

| 属性 | 作用 |
|---|---|
| `start` | 起始数字 |
| `reversed` | 倒序 |
| `type` | 编号类型（1/A/a/I/i） |

#### 嵌套列表

```html
<ul>
  <li>传感器
    <ul>
      <li>温度</li>
      <li>压力</li>
    </ul>
  </li>
  <li>执行器</li>
</ul>
```

#### 描述列表 `dl`

```html
<dl>
  <dt>温度</dt>
  <dd>26.5 ℃</dd>
  <dt>压力</dt>
  <dd>1.20 MPa</dd>
</dl>
```

`dt` 是术语，`dd` 是描述。

**对应代码（结构）：**

```html
<h2 class="demo-title">列表 ul / ol / dl</h2>
  <p class="demo-desc">ul 无序（圆点），ol 有序（数字），dl 是“术语 + 描述”。</p>
  <ul class="demo-list">
    <li>温度传感器</li>
    <li>压力传感器</li>
    <li>电机转速</li>
  </ul>
  <ol class="demo-list">
    <li>连接设备</li>
    <li>读取数据</li>
    <li>写入数据库</li>
  </ol>
  <dl class="demo-list">
    <dt>温度</dt><dd>26.5 ℃</dd>
    <dt>压力</dt><dd>1.20 MPa</dd>
  </dl>
```

**运行效果：** ul 圆点、ol 数字、dl 术语描述

<img src="demo_gallery/screenshots/demo-list.png" width="760" alt="ul 圆点、ol 数字、dl 术语描述">


### 1.3 链接、图片与媒体


**链接与图片**

#### 链接 `a`

```html
<a href="https://example.com">外部链接</a>
<a href="/about.html">站内链接</a>
<a href="#section2">跳到页面锚点</a>
<a href="mailto:test@example.com">发邮件</a>
<a href="tel:+8613800000000">打电话</a>
<a href="/file.pdf" download>下载 PDF</a>
<a href="https://example.com" target="_blank" rel="noopener noreferrer">新窗口打开</a>
```

| 属性 | 作用 |
|---|---|
| `href` | 目标地址 |
| `target` | `_self` 当前页（默认）、`_blank` 新窗口 |
| `rel` | 与目标页的关系，`noopener noreferrer` 提高安全 |
| `download` | 点击下载而不是打开 |
| `title` | 悬停提示 |

#### 图片 `img`

```html
<img src="images/logo.png"
     alt="公司 Logo"
     width="200"
     height="80"
     loading="lazy">
```

| 属性 | 作用 |
|---|---|
| `src` | 图片地址（必填） |
| `alt` | 替代文字（必填，加载失败/读屏用） |
| `width` / `height` | 宽高，避免加载时页面跳动 |
| `loading` | `lazy` 懒加载 |
| `title` | 悬停提示 |

#### 图片路径：为什么图片不显示

`src` 里写的是**浏览器要请求的 URL**，不是你电脑上的文件路径。路径不对，浏览器就会返回 404，页面只显示一个破图标或 `alt` 文字。

本章示例统一使用**相对路径**：

```html
<img src="images/chart.png" alt="温度趋势图">
```

它表示：和当前 HTML 文件同级的 `images` 文件夹里的 `chart.png`。

```text
你的文件夹/
├── 图片示例.html
└── images/
    ├── chart.png
    ├── logo.png
    ├── big.jpg
    ├── mid.jpg
    ├── small.jpg
    ├── cover.jpg
    ├── bg.png
    └── a.png
```

配套的占位图片已经放在：

```text
python网页制作笔记_assets/
├── images/          ← 本章用到的全部图片
├── media/           ← 示例音频/字幕
├── favicon.ico
└── 图片示例.html     ← 双击可直接查看效果
```

直接打开 `python网页制作笔记_assets/图片示例.html`，就能看到本章所有图片/音频示例的真实效果。

三种路径写法：

| 写法 | 含义 | 适用场景 |
|---|---|---|
| `images/chart.png` | 相对当前 HTML 文件 | 本地双击打开、图片和 HTML 放一起 |
| `/images/chart.png` | 相对网站根目录 | 部署到 Web 服务器，根目录有 `images/` |
| `/static/img/chart.png` | FastAPI 的静态目录 | 图片放在 `static/img/`，`app.mount("/static", ...)` |

> 注意：本地双击打开 HTML 时，`/images/...` 会指向磁盘根目录（例如 `C:\images\...`），通常找不到文件。**本地测试用相对路径**。

如果用的是本笔记的 FastAPI 项目，图片应放：

```text
opc_web_platform/
└── static/
    └── img/
        └── chart.png
```

代码写：

```html
<img src="/static/img/chart.png" alt="温度趋势图">
```

图片不显示时的排查顺序：

```text
1. F12 → Network，看图片请求的状态码
2. 404：路径错 / 文件名大小写错 / 文件不在那个目录
3. 200 但空白：文件本身损坏，或 CSS 把宽高设成 0
4. 路径以 / 开头：确认网站根目录到底在哪
5. 文件名有空格/中文：先改成英文短名测试
```

示例效果：

<img src="python网页制作笔记_assets/images/chart.png" width="520" alt="示例趋势图">

完整示例页面的预览（双击 `python网页制作笔记_assets/图片示例.html` 可看到同样效果）：

<img src="python网页制作笔记_assets/图片示例预览.png" width="700" alt="图片示例页面预览">

#### 图文组合 `figure`

```html
<figure>
  <img src="images/chart.png" alt="温度趋势图">
  <figcaption>图 1：最近 24 小时温度</figcaption>
</figure>
```

#### 响应式图片 `picture`

```html
<picture>
  <source media="(min-width: 800px)" srcset="images/big.jpg">
  <source media="(min-width: 400px)" srcset="images/mid.jpg">
  <img src="images/small.jpg" alt="示例">
</picture>
```

浏览器根据屏幕宽度选择不同图片。

**对应代码（结构）：**

```html
<h2 class="demo-title">图片 img / figure</h2>
  <p class="demo-desc">src 是图片地址，alt 是加载失败时的替代文字，figure + figcaption 是图文组合。</p>
  <div class="demo-img-row">
    <img src="images/logo.png" alt="公司 Logo" width="180">
    <figure>
      <img src="images/chart.png" alt="温度趋势图" width="360">
      <figcaption>图 1：最近 24 小时温度</figcaption>
    </figure>
  </div>
```

**运行效果：** img 与 figure/figcaption 的实际显示

<img src="demo_gallery/screenshots/demo-image.png" width="760" alt="img 与 figure/figcaption 的实际显示">


**媒体标签**

```html
<audio controls loop>
  <source src="media/bell.wav" type="audio/wav">
  你的浏览器不支持 audio。
</audio>

<video controls width="480" poster="images/cover.jpg" muted>
  <source src="media/demo.mp4" type="video/mp4">
  <track src="media/sub.vtt" kind="subtitles" srclang="zh" label="中文">
</video>
```

> `poster` 用的是本章 `images/cover.jpg`；`media/demo.mp4` 需要自己放一个 mp4，没有视频时封面仍会显示。示例音频是 `media/bell.wav`（1 秒提示音）。

| 属性 | 作用 |
|---|---|
| `controls` | 显示播放控件 |
| `autoplay` | 自动播放（常需 muted） |
| `loop` | 循环 |
| `muted` | 静音 |
| `poster` | 视频封面 |
| `preload` | 预加载策略 |


### 1.4 表格与表单


**表格**

```html
<table>
  <caption>设备数据</caption>
  <thead>
    <tr>
      <th scope="col">设备</th>
      <th scope="col">数值</th>
      <th scope="col">单位</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>温度</td>
      <td>26.5</td>
      <td>℃</td>
    </tr>
    <tr>
      <td>压力</td>
      <td>1.20</td>
      <td>MPa</td>
    </tr>
  </tbody>
  <tfoot>
    <tr><td colspan="3">共 2 条</td></tr>
  </tfoot>
</table>
```

| 标签/属性 | 作用 |
|---|---|
| `table` | 表格 |
| `caption` | 表格标题 |
| `thead` / `tbody` / `tfoot` | 表头/表体/表尾 |
| `tr` | 一行 |
| `th` | 表头单元格，默认加粗居中 |
| `td` | 普通单元格 |
| `colspan` | 横向合并几列 |
| `rowspan` | 纵向合并几行 |
| `scope` | 表头作用范围（col/row） |

**对应代码（结构）：**

```html
<h2 class="demo-title">表格 table</h2>
  <p class="demo-desc">thead 表头、tbody 表体、th 表头单元格、td 普通单元格。</p>
  <table class="demo-table">
    <thead>
      <tr><th>设备</th><th>数值</th><th>单位</th><th>状态</th></tr>
    </thead>
    <tbody>
      <tr><td>温度</td><td>26.5</td><td>℃</td><td>正常</td></tr>
      <tr><td>压力</td><td>1.20</td><td>MPa</td><td>正常</td></tr>
      <tr><td>转速</td><td>1500</td><td>rpm</td><td>正常</td></tr>
    </tbody>
  </table>
```

**运行效果：** 带边框的表格

<img src="demo_gallery/screenshots/demo-table.png" width="760" alt="带边框的表格">


**表单**

表单用来收集用户输入，提交给后端。

```html
<form action="/submit" method="post">
  <fieldset>
    <legend>设备信息</legend>

    <p>
      <label for="device">设备名称</label>
      <input id="device" name="device" type="text" placeholder="例如：温度" required>
    </p>

    <p>
      <label for="value">设定值</label>
      <input id="value" name="value" type="number" min="0" max="100" step="0.1" value="30">
    </p>

    <p>
      <label for="line">产线</label>
      <select id="line" name="line">
        <option value="A">A 线</option>
        <option value="B" selected>B 线</option>
      </select>
    </p>

    <p>
      <label for="note">备注</label><br>
      <textarea id="note" name="note" rows="3" cols="40"></textarea>
    </p>

    <p>
      <button type="submit">提交</button>
      <button type="reset">重置</button>
    </p>
  </fieldset>
</form>
```

#### `form` 的属性

| 属性 | 作用 |
|---|---|
| `action` | 提交到哪个 URL |
| `method` | `get` 参数拼 URL；`post` 放请求体 |
| `enctype` | 编码方式，文件上传用 `multipart/form-data` |
| `target` | 提交结果在哪个窗口打开 |
| `novalidate` | 关闭浏览器自带校验 |
| `autocomplete` | 是否自动填充 |

#### `input` 的类型

| type | 作用 | 额外属性 |
|---|---|---|
| `text` | 单行文本 | `maxlength`、`pattern` |
| `password` | 密码 | — |
| `number` | 数字 | `min`、`max`、`step` |
| `email` | 邮箱 | 自带格式校验 |
| `tel` | 电话 | `pattern` |
| `url` | 网址 | — |
| `search` | 搜索框 | — |
| `date` | 日期 | `min`、`max` |
| `time` | 时间 | — |
| `datetime-local` | 日期+时间 | — |
| `month` / `week` | 月/周 | — |
| `color` | 颜色选择 | — |
| `range` | 滑块 | `min`、`max`、`step` |
| `checkbox` | 多选 | `checked` |
| `radio` | 单选 | 同 `name` 互斥 |
| `file` | 文件 | `accept`、`multiple` |
| `hidden` | 隐藏字段 | — |
| `submit` / `reset` | 提交/重置按钮 | — |

#### `input` 的通用属性

| 属性 | 作用 |
|---|---|
| `name` | 提交时的字段名（后端靠它取值） |
| `value` | 默认值 |
| `placeholder` | 灰色提示 |
| `required` | 必填 |
| `disabled` | 禁用，不提交 |
| `readonly` | 只读，仍提交 |
| `checked` | 默认选中（checkbox/radio） |
| `multiple` | 多选/多文件 |
| `pattern` | 正则校验 |
| `min` / `max` / `step` | 数值范围/步长 |
| `maxlength` / `minlength` | 字符长度 |
| `autofocus` | 自动聚焦 |
| `autocomplete` | 自动填充 |

#### `label`

```html
<label for="value">设定值</label>
<input id="value" ...>
```

`for` 必须等于 input 的 `id`，点文字才能聚焦输入框。

也可以把 input 放进 label：

```html
<label>
  设定值
  <input type="number" name="value">
</label>
```

#### `select` / `option` / `optgroup`

```html
<select name="line">
  <optgroup label="A 区">
    <option value="A1">A1 线</option>
    <option value="A2">A2 线</option>
  </optgroup>
  <optgroup label="B 区">
    <option value="B1">B1 线</option>
  </optgroup>
</select>
```

`multiple` 允许多选，`size` 控制显示几行。

#### `textarea`

```html
<textarea name="note" rows="4" cols="40" maxlength="200">默认内容</textarea>
```

#### `button`

```html
<button type="submit">提交</button>
<button type="reset">重置</button>
<button type="button">普通按钮（由 JS 处理）</button>
```

`type` 默认是 `submit`，放在表单里要小心。

#### `datalist`

```html
<input list="devices" name="device">
<datalist id="devices">
  <option value="温度">
  <option value="压力">
  <option value="转速">
</datalist>
```

输入时给出候选，但允许自由输入。

**对应代码（结构）：**

```html
<h2 class="demo-title">表单 form</h2>
  <p class="demo-desc">label 的 for 对应 input 的 id；name 是提交给后端的字段名。</p>
  <form class="demo-form" onsubmit="return false;">
    <label for="device">设备</label>
    <input id="device" name="device" type="text" placeholder="例如：温度">
    <label for="value">设定值</label>
    <input id="value" name="value" type="number" min="0" max="100" value="30">
    <select name="line">
      <option>A 线</option>
      <option>B 线</option>
    </select>
    <textarea name="note" rows="2" cols="20" placeholder="备注"></textarea>
    <button type="submit">提交</button>
  </form>
```

**运行效果：** 文本框、数字框、下拉框、文本域、按钮

<img src="demo_gallery/screenshots/demo-form.png" width="760" alt="文本框、数字框、下拉框、文本域、按钮">


### 1.5 语义化、无障碍与完整示例


**语义化标签**

| 标签 | 含义 | 典型内容 |
|---|---|---|
| `header` | 页头 | Logo、标题 |
| `nav` | 导航 | 菜单链接 |
| `main` | 主体 | 页面唯一主要内容 |
| `section` | 区块 | 一个主题的内容 |
| `article` | 独立内容 | 新闻、卡片、帖子 |
| `aside` | 侧边栏 | 相关推荐、广告 |
| `footer` | 页脚 | 版权、联系方式 |
| `hgroup` | 标题组 | 主标题 + 副标题 |

```html
<body>
  <header>
    <h1>设备监控</h1>
    <nav>
      <a href="/">首页</a>
      <a href="/data">数据</a>
    </nav>
  </header>

  <main>
    <section>
      <h2>实时数据</h2>
      <article>...</article>
    </section>
    <aside>相关说明</aside>
  </main>

  <footer>© 2026</footer>
</body>
```

语义化的好处：代码可读、SEO 友好、读屏软件能理解结构。

**对应代码（结构）：**

```html
<h2 class="demo-title">语义化标签</h2>
  <p class="demo-desc">header / nav / main / footer 让结构更清晰，读屏软件也能理解。</p>
  <div class="demo-semantic">
    <header><strong>设备监控平台</strong></header>
    <nav>首页　|　数据　|　设置</nav>
    <main>这里是 main，页面唯一的主要内容。</main>
    <footer>© 2026 示例页脚</footer>
  </div>
```

**运行效果：** header / nav / main / footer 的结构

<img src="demo_gallery/screenshots/demo-semantic.png" width="760" alt="header / nav / main / footer 的结构">


**无障碍（Accessibility）**

| 做法 | 原因 |
|---|---|
| 图片写 `alt` | 读屏软件朗读 |
| 表单控件配 `label` | 点文字能聚焦，读屏能读 |
| 用语义标签 | 读屏能跳转区块 |
| `aria-label` 补充说明 | 图标按钮没有文字时 |
| 不要只用颜色表达状态 | 色盲用户看不出 |
| 键盘可操作 | `tabindex`、`:focus` 样式 |

```html
<button aria-label="关闭对话框">✕</button>
```


**完整例子：个人主页**

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>张三的个人主页</title>
</head>
<body>
  <header>
    <h1>张三</h1>
    <p>自动化工程师 · 喜欢 Python 和工业数据</p>
    <nav>
      <a href="#about">关于我</a> |
      <a href="#skills">技能</a> |
      <a href="#contact">联系</a>
    </nav>
  </header>

  <main>
    <section id="about">
      <h2>关于我</h2>
      <p>我负责设备数据采集和监控系统开发。</p>
    </section>

    <section id="skills">
      <h2>技能</h2>
      <ul>
        <li>Python / FastAPI</li>
        <li>OPC UA / MySQL</li>
        <li>pandas / matplotlib</li>
      </ul>
    </section>

    <section>
      <h2>项目经历</h2>
      <table>
        <thead>
          <tr><th>项目</th><th>技术</th><th>年份</th></tr>
        </thead>
        <tbody>
          <tr><td>设备监控平台</td><td>FastAPI + OPC UA</td><td>2026</td></tr>
        </tbody>
      </table>
    </section>

    <section id="contact">
      <h2>联系我</h2>
      <form action="#" method="post">
        <p>
          <label for="name">姓名</label>
          <input id="name" name="name" type="text" required>
        </p>
        <p>
          <label for="email">邮箱</label>
          <input id="email" name="email" type="email" required>
        </p>
        <p>
          <label for="msg">留言</label><br>
          <textarea id="msg" name="msg" rows="3" cols="40"></textarea>
        </p>
        <button type="submit">发送</button>
      </form>
    </section>
  </main>

  <footer>
    <p>© 2026 张三</p>
  </footer>
</body>
</html>
```

浏览器打开后是纯默认样式：标题大、列表有圆点、表格无边框、表单是系统控件。这就是“HTML 只负责结构”。


**常见错误**

| 错误 | 现象 | 正确做法 |
|---|---|---|
| 标签没闭合 | 后面内容被包进去 | 成对检查 |
| 标签交叉 | 布局错乱 | 先开后关 |
| `id` 重复 | JS 只找到第一个 | id 唯一，重复用 class |
| `label for` 与 `id` 不一致 | 点文字不聚焦 | 写成一样 |
| 图片不写 `alt` | 加载失败空白 | 写描述 |
| 在 `p` 里放 `div` | 浏览器自动拆开 | 块级不要放行内 |
| 中文乱码 | 问号/方块 | `<meta charset="utf-8">` |
| 路径写错 | 图片/CSS 404 | 用 `/static/...` 或相对路径 |

---


### 1.6 head 与字符实体


**`head` 里的常见标签**

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="页面描述，搜索引擎用">
  <meta name="keywords" content="OPC, 监控, 采集">
  <meta name="author" content="作者">
  <meta http-equiv="refresh" content="30">

  <title>页面标题</title>

  <link rel="stylesheet" href="/static/css/style.css">
  <link rel="icon" href="/static/favicon.ico">

  <script src="/static/js/app.js" defer></script>
  <base href="/">
</head>
```

| 标签 | 作用 |
|---|---|
| `meta charset` | 编码 |
| `meta viewport` | 移动端适配 |
| `meta description` | 搜索摘要 |
| `meta refresh` | 定时刷新/跳转 |
| `link rel="stylesheet"` | 引入 CSS |
| `link rel="icon"` | 网站图标 |
| `script` | 引入/写 JS |
| `base` | 统一相对路径的基准 |

`script` 的 `defer` 和 `async`：

- `defer`：等 HTML 解析完再按顺序执行；
- `async`：下载完立即执行，顺序不保证；
- 不写：立即下载并执行，可能拿不到后面的 DOM。


**字符实体**

有些字符在 HTML 里有特殊含义，要写成实体：

| 字符 | 实体 |
|---|---|
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |
| `"` | `&quot;` |
| `'` | `&#39;` |
| 空格（不折叠） | `&nbsp;` |
| © | `&copy;` |
| ℃ | `&#8451;` |

```html
<p>5 &lt; 10，且 A &amp; B</p>
```

---

## 第 2 章 CSS 教程

CSS（Cascading Style Sheets，层叠样式表）负责**页面长什么样**：颜色、字体、间距、布局、动画。

HTML 是骨架，CSS 是皮肤和衣服。


常用属性值速查（具体演示见 2.2 ~ 2.5）：

| 属性 | 取值 | 一句话效果 |
|---|---|---|
| `display` | `block` / `inline` / `inline-block` / `none` | 独占一行 / 不换行 / 可设宽高 / 隐藏 |
| `text-align` | `left` / `center` / `right` / `justify` | 左 / 中 / 右 / 两端对齐 |
| `font-weight` | `300` / `400` / `700` / `900` | 细 / 正常 / 加粗 / 特粗 |
| `text-decoration` | `underline` / `overline` / `line-through` / `none` | 下划线 / 上划线 / 删除线 / 无线 |
| `text-transform` | `uppercase` / `lowercase` / `capitalize` / `none` | 全大写 / 全小写 / 首字母大写 / 不变 |
| `white-space` | `normal` / `nowrap` / `pre` / `pre-wrap` | 自动换行 / 不换行 / 保留空格换行 / 保留且换行 |
| `overflow` | `visible` / `hidden` / `scroll` / `auto` | 溢出显示 / 裁剪 / 总滚动 / 需要才滚动 |
| `border-style` | `solid` / `dashed` / `dotted` / `double` 等 | 实线 / 虚线 / 点线 / 双线等 8 种 |
| `border-radius` | `0` / `8px` / `50%` / 四角 | 直角 / 小圆角 / 圆形 / 分别设置 |
| `background-size` | `auto` / `cover` / `contain` | 原尺寸 / 铺满裁切 / 完整留白 |
| `background-repeat` | `repeat` / `repeat-x` / `repeat-y` / `no-repeat` | 双向 / 横向 / 纵向 / 不平铺 |
| `justify-content` | `flex-start` / `center` / `space-between` / `space-around` / `space-evenly` | 主轴 5 种对齐 |
| `align-items` | `flex-start` / `center` / `flex-end` / `stretch` | 交叉轴 4 种对齐 |
| `flex-direction` | `row` / `row-reverse` / `column` / `column-reverse` | 横 / 反向横 / 纵 / 反向纵 |
| `grid-template-columns` | `1fr 1fr` / `1fr 2fr` / `repeat(3,1fr)` | 等宽 / 比例 / 重复 |
| `box-shadow` | `none` / 小 / 大 / `inset` | 无 / 轻微 / 明显 / 内阴影 |
| `opacity` | `1` / `0.7` / `0.4` / `0.1` | 不透明到几乎不可见 |
| `transform` | `translate` / `scale` / `rotate` / `skew` | 位移 / 缩放 / 旋转 / 倾斜 |
| `object-fit` | `fill` / `cover` / `contain` / `none` | 拉伸 / 铺满裁切 / 完整留白 / 原尺寸 |
| `filter` | `blur` / `grayscale` / `sepia` / `brightness` | 模糊 / 灰度 / 复古 / 调亮 |
| `z-index` | `1` / `2` / `3` | 数值越大越靠上 |
| `list-style` | `disc` / `square` / `none` / `lower-alpha` | 圆点 / 方块 / 无符号 / 字母 |
| `aspect-ratio` | `16/9` / `1/1` / `4/3` | 固定宽高比 |
| `clip-path` | `circle()` / `polygon()` | 圆形 / 多边形裁剪 |

### 2.1 语法、选择器与优先级


**CSS 写在哪里**

#### 方式一：外部样式表（推荐）

```html
<link rel="stylesheet" href="/static/css/style.css">
```

```css
/* style.css */
body {
  background: #f5f5f5;
}
```

优点：多个页面共用、缓存、好维护。

#### 方式二：页面内 `<style>`

```html
<style>
  body {
    background: #f5f5f5;
  }
</style>
```

适合单页小例子。

#### 方式三：行内 `style`

```html
<p style="color: red; font-size: 18px;">红色文字</p>
```

优先级最高，但最难维护，尽量少用。


**CSS 语法**

```css
选择器 {
  属性: 值;
  属性: 值;
}
```

```css
.card {
  width: 300px;
  padding: 20px;
  background: #ffffff;
  border-radius: 12px;
}
```

- 每条声明以 `;` 结尾；
- 属性名和值之间用 `:`；
- 多个选择器用 `,` 分隔；
- 注释只有一种：`/* ... */`。

```css
/* 这是注释 */
h1, h2 {
  margin: 0;
}
```


**选择器**

#### 基础选择器

| 写法 | 名称 | 例子 | 选中 |
|---|---|---|---|
| `*` | 通配 | `* { box-sizing: border-box; }` | 所有元素 |
| `p` | 标签 | `p { line-height: 1.6; }` | 所有 `<p>` |
| `.card` | 类 | `.card { ... }` | `class` 含 `card` |
| `#title` | id | `#title { ... }` | `id="title"` |
| `[disabled]` | 属性存在 | `[disabled] { ... }` | 有 disabled 属性 |
| `[type="text"]` | 属性等于 | `[type="text"] { ... }` | type 正好是 text |

#### 属性选择器

| 写法 | 含义 |
|---|---|
| `[href]` | 有 href 属性 |
| `[href="#"]` | href 等于 `#` |
| `[href^="https"]` | 以 https 开头 |
| `[href$=".pdf"]` | 以 .pdf 结尾 |
| `[href*="example"]` | 包含 example |
| `[class~="btn"]` | class 列表里有 btn |
| `[lang\|="zh"]` | 等于 zh 或以 zh- 开头 |

#### 组合选择器

```html
<div class="card">
  <h2>标题</h2>
  <p>内容</p>
</div>
<p>外面的段落</p>
```

| 写法 | 名称 | 选中 |
|---|---|---|
| `.card h2` | 后代 | card 里所有 h2（包括更深层） |
| `.card > p` | 子代 | card 的直接子元素 p |
| `h2 + p` | 相邻兄弟 | h2 后面紧挨着的 p |
| `h2 ~ p` | 通用兄弟 | h2 后面所有同级 p |
| `.card, .panel` | 并集 | 两者都选 |

#### 伪类

| 伪类 | 作用 |
|---|---|
| `:hover` | 鼠标悬停 |
| `:focus` | 获得焦点（输入框/按钮） |
| `:active` | 按下瞬间 |
| `:visited` | 访问过的链接 |
| `:first-child` | 父元素第一个子元素 |
| `:last-child` | 最后一个 |
| `:nth-child(2)` | 第 2 个 |
| `:nth-child(odd)` | 奇数位 |
| `:nth-child(2n)` | 偶数位 |
| `:not(.active)` | 不匹配 |
| `:is(h1, h2)` | 匹配其中任意一个 |
| `:where(...)` | 同 `:is`，但优先级为 0 |
| `:has(img)` | 包含 img 的元素（较新） |
| `:disabled` | 禁用状态 |
| `:checked` | 选中状态 |

```css
button:hover { background: #0d5f59; }
input:focus { border-color: #0f766e; }
li:nth-child(odd) { background: #f8fafc; }
```

#### 伪元素

| 伪元素 | 作用 |
|---|---|
| `::before` | 元素内容前插入 |
| `::after` | 元素内容后插入 |
| `::first-line` | 第一行 |
| `::first-letter` | 第一个字母 |
| `::selection` | 选中文字 |
| `::placeholder` | 输入框占位文字 |

```css
.card::before {
  content: "";
  display: block;
  height: 4px;
  background: #0f766e;
}

p::first-letter {
  font-size: 2em;
}
```

`::before` / `::after` 必须写 `content`，哪怕是空字符串。

**对应代码（结构）：**

```html
<h2 class="demo-title">选择器与优先级</h2>
  <p class="demo-desc">标签选择器 <code>div</code>、类选择器 <code>.blue</code>、id 选择器 <code>#special</code>。</p>
  <div class="demo-flex">
    <div style="background:#94a3b8;">标签 div（灰）</div>
    <div class="blue" style="background:#0ea5e9;">.blue（蓝）</div>
    <div id="special" style="background:#dc2626;">#special（红，优先级最高）</div>
  </div>
```

**对应样式：**

```css
.demo-flex {
  display: flex;
  gap: 10px;
  padding: 12px;
  background: #f1f5f9;
  border-radius: 8px;
}
.demo-flex div {
  flex: 1;
  padding: 12px;
  background: #0f766e;
  color: #fff;
  text-align: center;
  border-radius: 6px;
}
```

**运行效果：** 标签、class、id 三种选择器的颜色对比

<img src="demo_gallery/screenshots/css-selectors.png" width="760" alt="标签、class、id 三种选择器的颜色对比">


**优先级与层叠**

当多条规则选中同一个元素，按优先级决定：

```text
行内 style  >  id  >  class / 伪类 / 属性  >  标签  >  通配
```

示例：

```css
p { color: black; }          /* 0,0,1 */
.note { color: blue; }       /* 0,1,0 */
#intro { color: red; }       /* 1,0,0 */
```

`#intro` 那段会生效。

规则：

- 优先级相同，后写的覆盖先写的；
- `!important` 强制最高，但会破坏可维护性，尽量不用；
- 继承：`color`、`font-size` 等会从父元素继承，`margin`、`border` 不会。

```css
body {
  font-family: "Microsoft YaHei", sans-serif;
  color: #0f172a;
}
```

子元素默认继承字体和颜色。


### 2.2 单位、颜色与盒模型


**单位**

| 单位 | 含义 | 示例 |
|---|---|---|
| `px` | 像素 | `font-size: 16px` |
| `%` | 相对父元素 | `width: 50%` |
| `em` | 相对当前元素字号 | `padding: 2em` |
| `rem` | 相对根元素字号（默认 16px） | `font-size: 1.5rem` |
| `vw` | 视口宽度的 1% | `width: 100vw` |
| `vh` | 视口高度的 1% | `height: 100vh` |
| `vmin` / `vmax` | 视口较小/较大边 | 全屏布局 |
| `ch` | 字符 0 的宽度 | `width: 60ch` |
| `fr` | Grid 剩余空间份额 | `1fr` |
| `s` / `ms` | 秒/毫秒 | `transition: 0.2s` |
| `deg` / `turn` | 角度 | `rotate(45deg)` |

`rem` 适合做整体缩放：

```css
html { font-size: 16px; }
.title { font-size: 2rem; }   /* 32px */
```


**颜色**

```css
.box {
  color: red;                    /* 颜色名 */
  background: #0f766e;           /* 十六进制 */
  border-color: rgb(15, 118, 110);
  outline-color: rgba(15, 118, 110, 0.5);  /* 半透明 */
  box-shadow: 0 0 0 3px hsl(174 60% 30% / 0.2);
}
```

| 写法 | 示例 |
|---|---|
| 颜色名 | `red`、`teal`、`transparent` |
| 十六进制 | `#fff`、`#0f766e`、`#0f766e80`（带透明度） |
| rgb/rgba | `rgb(15 118 110)`、`rgba(15,118,110,.5)` |
| hsl/hsla | `hsl(174 60% 30%)` |
| 变量 | `var(--brand)` |

渐变：

```css
.hero {
  background: linear-gradient(135deg, #0f766e, #0f172a);
}

.radial {
  background: radial-gradient(circle, #fff, #e2e8f0);
}
```


**盒模型**

每个元素都是一个盒子：

```text
margin（外边距，透明）
  border（边框）
    padding（内边距，背景色会延伸）
      content（内容）
```

```css
.box {
  width: 200px;
  height: 100px;
  padding: 10px;
  border: 2px solid #333;
  margin: 20px;
}
```

默认 `box-sizing: content-box`：

```text
实际宽度 = width + padding-left + padding-right + border-left + border-right
```

改成 `border-box`：

```css
* {
  box-sizing: border-box;
}
```

此时 `width` 包含 padding 和 border，布局更好算。

#### 边框

```css
.box {
  border: 2px solid #333;          /* 宽度 样式 颜色 */
  border-top: 1px dashed red;      /* 单独一边 */
  border-radius: 12px;             /* 圆角 */
  border-radius: 50%;              /* 圆 */
}
```

#### 外边距合并

垂直方向相邻的 margin 会合并，取较大值：

```css
p { margin: 20px 0; }
```

两个段落之间是 20px，不是 40px。

#### 溢出

```css
.box {
  width: 200px;
  height: 100px;
  overflow: hidden;    /* 超出裁剪 */
  /* overflow: auto;     出现滚动条 */
  /* overflow: scroll;   总是滚动条 */
}
```

**对应代码（结构）：**

```html
<h2 class="demo-title">盒模型：margin / border / padding</h2>
  <p class="demo-desc">外层虚线是 margin 区域，蓝色粗边是 border，白色区域是 padding + content。</p>
  <div class="demo-box-outer">
    <div class="demo-box-inner">content 内容区</div>
  </div>
```

**对应样式：**

```css
.demo-box-outer {
  padding: 18px;
  background: #e0f2fe;
  border: 2px dashed #0284c7;
  border-radius: 10px;
}
.demo-box-inner {
  padding: 16px;
  background: #fff;
  border: 6px solid #38bdf8;
  text-align: center;
  color: #475569;
}
```

**运行效果：** 盒模型的 margin / border / padding

<img src="demo_gallery/screenshots/css-box.png" width="760" alt="盒模型的 margin / border / padding">


**overflow：visible / hidden / scroll / auto**

```html
<section class="demo-block" id="val-overflow">
  <h2 class="demo-title">overflow 的取值</h2>
  <p class="demo-desc">visible 溢出显示、hidden 裁剪、scroll 总是滚动条、auto 需要时才滚动。</p>
  <div class="val-row">
    <div class="val-box" style="width:150px;height:80px;overflow:visible;">visible：超出的内容会显示出来</div>
    <div class="val-box" style="width:150px;height:80px;overflow:hidden;">hidden：超出的内容被裁掉</div>
    <div class="val-box" style="width:150px;height:80px;overflow:scroll;">scroll：总是有滚动条</div>
    <div class="val-box" style="width:150px;height:80px;overflow:auto;">auto：内容多才出现滚动条，这段很长很长很长</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-overflow.png" width="820" alt="2.20.7 overflow：visible / hidden / scroll / auto">

**border-style：8 种线型对比**

```html
<section class="demo-block" id="val-border-style">
  <h2 class="demo-title">border-style 的取值</h2>
  <p class="demo-desc">solid 实线、dashed 虚线、dotted 点线、double 双线、groove 凹槽、ridge 凸起、inset 内嵌、outset 外凸。</p>
  <div class="val-row">
    <div class="val-box" style="border:5px solid #0f766e;">solid</div>
    <div class="val-box" style="border:5px dashed #0f766e;">dashed</div>
    <div class="val-box" style="border:5px dotted #0f766e;">dotted</div>
    <div class="val-box" style="border:5px double #0f766e;">double</div>
    <div class="val-box" style="border:8px groove #0f766e;">groove</div>
    <div class="val-box" style="border:8px ridge #0f766e;">ridge</div>
    <div class="val-box" style="border:8px inset #0f766e;">inset</div>
    <div class="val-box" style="border:8px outset #0f766e;">outset</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-border-style.png" width="820" alt="2.20.8 border-style：8 种线型对比">

**border-radius：0 / 8px / 50% / 四角不同**

```html
<section class="demo-block" id="val-radius">
  <h2 class="demo-title">border-radius 的取值</h2>
  <p class="demo-desc">0 直角、8px 小圆角、50% 圆形、四个角可以分别设置。</p>
  <div class="val-row">
    <div class="val-box" style="width:110px;height:70px;border-radius:0;">0</div>
    <div class="val-box" style="width:110px;height:70px;border-radius:8px;">8px</div>
    <div class="val-box" style="width:110px;height:70px;border-radius:50%;">50%</div>
    <div class="val-box" style="width:110px;height:70px;border-radius:24px 0 24px 0;">24px 0</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-radius.png" width="820" alt="2.20.9 border-radius：0 / 8px / 50% / 四角不同">

### 2.3 display 与定位


**display**

| 值 | 行为 |
|---|---|
| `block` | 块级，独占一行，可设宽高 |
| `inline` | 行内，不换行，宽高无效 |
| `inline-block` | 行内，但可设宽高 |
| `flex` | 子元素一维排列 |
| `grid` | 子元素二维网格 |
| `none` | 隐藏，不占位 |
| `contents` | 自身盒子消失，子元素参与父布局 |

```css
span { display: block; }        /* 行内变块级 */
div { display: inline-block; }  /* 块级变行内块 */
.hidden { display: none; }      /* 隐藏 */
```

`visibility: hidden` 也会隐藏，但仍然占位。

**对应代码（结构）：**

```html
<h2 class="demo-title">display：block / inline / inline-block</h2>
  <p class="demo-desc">block 独占一行，inline 不换行且宽高无效，inline-block 不换行但可设宽高。</p>
  <div class="demo-display">
    <div>div 默认 block：独占一行</div>
    <span>span 默认 inline：</span><span>不换行</span>
    <div class="inline">display:inline 的 div（宽高无效）</div>
    <div class="inline-block">display:inline-block（可设宽高，不换行）</div>
  </div>
```

**对应样式：**

```css
.demo-display div,
.demo-display span {
  padding: 6px 10px;
  margin: 4px 0;
  background: #ccfbf1;
  border: 1px solid #5eead4;
  border-radius: 5px;
}
.demo-display .inline { display: inline; }
.demo-display .inline-block { display: inline-block; }
```

**运行效果：** block / inline / inline-block 的排列差异

<img src="demo_gallery/screenshots/css-display.png" width="760" alt="block / inline / inline-block 的排列差异">


**position 定位**

| 值 | 含义 |
|---|---|
| `static` | 默认，按文档流 |
| `relative` | 相对自身原位置偏移，仍占位 |
| `absolute` | 相对最近的非 static 祖先定位，脱离文档流 |
| `fixed` | 相对浏览器窗口固定 |
| `sticky` | 滚动到阈值后吸顶 |

```css
.parent {
  position: relative;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}

.nav {
  position: sticky;
  top: 0;
}
```

`z-index` 控制层叠顺序，越大越靠上（只对定位元素生效）：

```css
.modal {
  position: fixed;
  z-index: 1000;
}
```

**对应代码（结构）：**

```html
<h2 class="demo-title">position 定位</h2>
  <p class="demo-desc">父元素 relative，子元素 absolute + top/right，把红色徽标固定在右上角。</p>
  <div class="demo-pos-wrap">
    <span class="demo-pos-badge">告警</span>
  </div>
```

**对应样式：**

```css
.demo-pos-wrap {
  position: relative;
  height: 120px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}
.demo-pos-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 3px 10px;
  background: #dc2626;
  color: #fff;
  border-radius: 999px;
  font-size: 12px;
}
```

**运行效果：** absolute 徽标固定在父元素右上角

<img src="demo_gallery/screenshots/css-position.png" width="760" alt="absolute 徽标固定在父元素右上角">


**display：block / inline / inline-block / none**

```html
<section class="demo-block" id="val-display">
  <h2 class="demo-title">display 的取值</h2>
  <p class="demo-desc">block 独占一行；inline 不换行且宽高无效；inline-block 不换行但可设宽高；none 不显示也不占位。</p>
  <div class="val-panel">
    <div style="display:block;background:#dbeafe;padding:8px 12px;margin:4px 0;">block：独占一行（第一个）</div>
    <div style="display:block;background:#dbeafe;padding:8px 12px;margin:4px 0;">block：独占一行（第二个）</div>
    <span style="display:inline;background:#dcfce7;padding:6px 10px;">inline 不换行</span>
    <span style="display:inline;background:#dcfce7;padding:6px 10px;">inline 第二个</span>
    <div style="display:inline-block;width:160px;background:#fef3c7;padding:8px 12px;">inline-block 宽 160px</div>
    <div style="display:none;background:red;">display:none 不会出现</div>
    <p class="val-label">上面没有红色块 → display:none 被隐藏，也不占位置。</p>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-display.png" width="820" alt="2.8.1 display：block / inline / inline-block / none">

**z-index：层叠顺序**

```html
<section class="demo-block" id="more-z-index">
  <h2 class="demo-title">z-index：谁盖住谁</h2>
  <p class="demo-desc">定位元素重叠时，z-index 越大越靠上。</p>
  <div style="position:relative;height:140px;">
    <div style="position:absolute;left:0;top:0;width:120px;height:90px;background:#0f766e;color:#fff;padding:10px;z-index:1;">z-index: 1</div>
    <div style="position:absolute;left:40px;top:25px;width:120px;height:90px;background:#2563eb;color:#fff;padding:10px;z-index:2;">z-index: 2</div>
    <div style="position:absolute;left:80px;top:50px;width:120px;height:90px;background:#b45309;color:#fff;padding:10px;z-index:3;">z-index: 3</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/more-z-index.png" width="820" alt="2.8.21 z-index：层叠顺序">

### 2.4 Flex 与 Grid


**Flex 布局**

给父元素加 `display: flex`，子元素默认横向排列。

```html
<div class="flex">
  <div class="item">A</div>
  <div class="item">B</div>
  <div class="item">C</div>
</div>
```

```css
.flex {
  display: flex;
  gap: 12px;
}
```

#### 容器属性

| 属性 | 作用 | 常用值 |
|---|---|---|
| `flex-direction` | 主轴方向 | `row`（默认）/ `column` |
| `justify-content` | 主轴对齐 | `flex-start` / `center` / `space-between` / `space-around` / `space-evenly` |
| `align-items` | 交叉轴对齐 | `stretch` / `center` / `flex-start` / `flex-end` |
| `flex-wrap` | 是否换行 | `nowrap`（默认）/ `wrap` |
| `align-content` | 多行时交叉轴对齐 | `stretch` / `center` / `space-between` |
| `gap` | 子项间距 | `12px` |

#### 子项属性

| 属性 | 作用 |
|---|---|
| `flex: 1` | 平分剩余空间 |
| `flex: 0 0 200px` | 不放大、不缩小、固定 200px |
| `flex-grow` | 放大比例 |
| `flex-shrink` | 缩小比例 |
| `flex-basis` | 初始大小 |
| `align-self` | 单独设置交叉轴对齐 |
| `order` | 排列顺序，越小越靠前 |

```css
.item {
  flex: 1;
}

.sidebar {
  flex: 0 0 220px;
}
```

**对应代码（结构）：**

```html
<h2 class="demo-title">Flex 布局</h2>
  <p class="demo-desc">父元素 display:flex；子元素 flex:1 平分宽度；gap 控制间距。</p>
  <div class="demo-flex">
    <div>flex: 1</div>
    <div>flex: 1</div>
    <div>flex: 1</div>
  </div>
```

**对应样式：**

```css
.demo-flex {
  display: flex;
  gap: 10px;
  padding: 12px;
  background: #f1f5f9;
  border-radius: 8px;
}
.demo-flex div {
  flex: 1;
  padding: 12px;
  background: #0f766e;
  color: #fff;
  text-align: center;
  border-radius: 6px;
}
```

**运行效果：** flex:1 让三块平分一行

<img src="demo_gallery/screenshots/css-flex.png" width="760" alt="flex:1 让三块平分一行">


**Grid 布局**

```css
.grid {
  display: grid;
  grid-template-columns: 200px 1fr 1fr;
  grid-template-rows: 60px auto;
  gap: 16px;
}
```

| 属性 | 作用 |
|---|---|
| `grid-template-columns` | 列宽 |
| `grid-template-rows` | 行高 |
| `gap` / `row-gap` / `column-gap` | 间距 |
| `grid-column: span 2` | 跨两列 |
| `grid-row: span 2` | 跨两行 |
| `justify-items` | 单元格内水平对齐 |
| `align-items` | 单元格内垂直对齐 |
| `place-items` | 两者简写 |
| `grid-auto-rows` | 自动行高 |

常用写法：

```css
/* 三列等宽 */
grid-template-columns: repeat(3, 1fr);

/* 自适应：每列至少 220px，能放几列放几列 */
grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
```

**对应代码（结构）：**

```html
<h2 class="demo-title">Grid 布局</h2>
  <p class="demo-desc">grid-template-columns: repeat(3, 1fr) 生成三列等宽网格。</p>
  <div class="demo-grid">
    <div>1</div><div>2</div><div>3</div>
    <div>4</div><div>5</div><div>6</div>
  </div>
```

**对应样式：**

```css
.demo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.demo-grid div {
  padding: 18px 10px;
  background: #dbeafe;
  border: 1px solid #93c5fd;
  border-radius: 6px;
  text-align: center;
}
```

**运行效果：** 3 列 Grid，共 6 个格子

<img src="demo_gallery/screenshots/css-grid.png" width="760" alt="3 列 Grid，共 6 个格子">


**justify-content：5 种主轴对齐**

```html
<section class="demo-block" id="val-flex-justify">
  <h2 class="demo-title">justify-content 的取值</h2>
  <p class="demo-desc">flex-start 靠左、center 居中、space-between 两端、space-around 两侧间隔、space-evenly 均分。</p>
  <div style="display:flex;justify-content:flex-start;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:6px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">flex-start</p>
  <div style="display:flex;justify-content:center;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:6px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">center</p>
  <div style="display:flex;justify-content:space-between;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:6px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">space-between</p>
  <div style="display:flex;justify-content:space-around;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:6px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">space-around</p>
  <div style="display:flex;justify-content:space-evenly;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">space-evenly</p>
</section>
```

<img src="demo_gallery/screenshots/val-flex-justify.png" width="820" alt="2.8.12 justify-content：5 种主轴对齐">

**align-items：4 种交叉轴对齐**

```html
<section class="demo-block" id="val-flex-align">
  <h2 class="demo-title">align-items 的取值</h2>
  <p class="demo-desc">flex-start 顶部、center 居中、flex-end 底部、stretch 拉伸填满高度。</p>
  <div style="display:flex;align-items:flex-start;height:100px;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:8px;">
    <div class="val-box" style="height:30px;">1</div><div class="val-box" style="height:50px;">2</div>
  </div>
  <p class="val-label">flex-start</p>
  <div style="display:flex;align-items:center;height:100px;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:8px;">
    <div class="val-box" style="height:30px;">1</div><div class="val-box" style="height:50px;">2</div>
  </div>
  <p class="val-label">center</p>
  <div style="display:flex;align-items:flex-end;height:100px;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;margin-bottom:8px;">
    <div class="val-box" style="height:30px;">1</div><div class="val-box" style="height:50px;">2</div>
  </div>
  <p class="val-label">flex-end</p>
  <div style="display:flex;align-items:stretch;height:100px;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">
    <div class="val-box">1</div><div class="val-box">2</div>
  </div>
  <p class="val-label">stretch</p>
</section>
```

<img src="demo_gallery/screenshots/val-flex-align.png" width="820" alt="2.8.13 align-items：4 种交叉轴对齐">

**flex-direction：4 个方向**

```html
<section class="demo-block" id="val-flex-direction">
  <h2 class="demo-title">flex-direction 的取值</h2>
  <p class="demo-desc">row 横向（默认）、row-reverse 反向、column 纵向、column-reverse 反向纵向。</p>
  <div class="val-row">
    <div style="display:flex;flex-direction:row;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">1 2 3</div>
    <div style="display:flex;flex-direction:row-reverse;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">1 2 3</div>
    <div style="display:flex;flex-direction:column;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">1 2 3</div>
    <div style="display:flex;flex-direction:column-reverse;gap:8px;background:#f1f5f9;padding:8px;border-radius:8px;">1 2 3</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-flex-direction.png" width="820" alt="2.8.14 flex-direction：4 个方向">

**grid-template-columns：4 种列宽写法**

```html
<section class="demo-block" id="val-grid-columns">
  <h2 class="demo-title">grid-template-columns 的写法</h2>
  <p class="demo-desc">1fr 1fr、1fr 2fr、repeat(3, 1fr)、200px 1fr 的区别。</p>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
    <div class="val-box">1fr</div><div class="val-box">1fr</div>
  </div>
  <p class="val-label">1fr 1fr（等宽两列）</p>
  <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-bottom:8px;">
    <div class="val-box">1fr</div><div class="val-box">2fr</div>
  </div>
  <p class="val-label">1fr 2fr（第二列两倍）</p>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px;">
    <div class="val-box">1</div><div class="val-box">2</div><div class="val-box">3</div>
  </div>
  <p class="val-label">repeat(3, 1fr)（三列）</p>
</section>
```

<img src="demo_gallery/screenshots/val-grid-columns.png" width="820" alt="2.8.15 grid-template-columns：4 种列宽写法">

### 2.5 字体、背景、阴影与视觉效果


**字体与文本**

```css
.text {
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 16px;
  font-weight: 600;
  font-style: italic;
  line-height: 1.6;
  letter-spacing: 0.5px;
  text-align: center;
  text-decoration: none;
  text-transform: uppercase;
  white-space: nowrap;
  word-break: break-all;
}
```

| 属性 | 作用 |
|---|---|
| `font-family` | 字体，逗号分隔后备字体 |
| `font-size` | 字号 |
| `font-weight` | 粗细：400 正常，700 加粗 |
| `line-height` | 行高，常用 1.5~1.8 |
| `letter-spacing` | 字间距 |
| `text-align` | 水平对齐 |
| `text-decoration` | 下划线/删除线 |
| `text-transform` | 大小写 |
| `white-space` | 空白处理，`nowrap` 不换行 |
| `word-break` | 长单词换行 |

**对应代码（结构）：**

```html
<h2 class="demo-title">字体与文本</h2>
  <p class="demo-desc">font-size / font-weight / line-height / text-align / letter-spacing。</p>
  <p style="font-size:28px;font-weight:700;">28px 加粗标题</p>
  <p style="font-size:16px;line-height:1.8;">16px 正文，line-height 1.8，行距更舒服。</p>
  <p style="text-align:center;letter-spacing:2px;">居中 + 字间距 2px</p>
```

**对应样式：**

```css
/* 本块使用行内 style，无需额外 CSS：
   font-size / font-weight / line-height / text-align / letter-spacing */
```

**运行效果：** 字号、行高、字间距、居中

<img src="demo_gallery/screenshots/css-type.png" width="760" alt="字号、行高、字间距、居中">


**背景**

```css
.bg {
  background-color: #f8fafc;
  background-image: url("images/bg.png");
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  background-attachment: fixed;
}
```

简写：

```css
background: #f8fafc url("images/bg.png") no-repeat center / cover;
```

| 属性 | 作用 |
|---|---|
| `background-color` | 背景色 |
| `background-image` | 背景图 |
| `background-repeat` | 平铺方式 |
| `background-position` | 位置 |
| `background-size` | `cover` 铺满、`contain` 完整显示 |
| `background-attachment` | 固定/滚动 |


**阴影与轮廓**

```css
.card {
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

button:focus {
  outline: 2px solid #0f766e;
  outline-offset: 2px;
}
```

`box-shadow: 水平偏移 垂直偏移 模糊 扩散 颜色`。


**过渡、变换、动画**

#### transition

```css
.button {
  transition: background 0.2s, transform 0.1s;
}

.button:hover {
  background: #0d5f59;
  transform: translateY(-2px);
}
```

#### transform

```css
.box {
  transform: translate(10px, 20px);   /* 位移 */
  transform: scale(1.1);              /* 缩放 */
  transform: rotate(45deg);           /* 旋转 */
  transform: skew(10deg);             /* 倾斜 */
}
```

#### animation

```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loader {
  animation: spin 1s linear infinite;
}
```

| 属性 | 作用 |
|---|---|
| `animation-name` | 关键帧名 |
| `animation-duration` | 时长 |
| `animation-timing-function` | `linear` / `ease` |
| `animation-iteration-count` | 次数，`infinite` 无限 |
| `animation-delay` | 延迟 |

**对应代码（结构）：**

```html
<h2 class="demo-title">:hover 与 transition</h2>
  <p class="demo-desc">鼠标移上去，卡片上浮并加深阴影；右边是强制加 .is-hover 的“悬停状态”。</p>
  <div class="demo-hover">
    <div class="demo-hover-card">正常状态</div>
    <div class="demo-hover-card is-hover">悬停状态（模拟）</div>
  </div>
```

**对应样式：**

```css
.demo-hover-card {
  padding: 16px 20px;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.demo-hover-card:hover,
.demo-hover-card.is-hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.16);
}
```

**运行效果：** 正常卡片与模拟 hover 状态的对比

<img src="demo_gallery/screenshots/css-hover.png" width="760" alt="正常卡片与模拟 hover 状态的对比">


**text-align：left / center / right / justify**

```html
<section class="demo-block" id="val-text-align">
  <h2 class="demo-title">text-align 的取值</h2>
  <p class="demo-desc">left 左对齐、center 居中、right 右对齐、justify 两端对齐（最后一行除外）。</p>
  <p style="text-align:left;background:#f1f5f9;padding:6px;">left：这段文字左对齐。</p>
  <p style="text-align:center;background:#f1f5f9;padding:6px;">center：这段文字居中。</p>
  <p style="text-align:right;background:#f1f5f9;padding:6px;">right：这段文字右对齐。</p>
  <p style="text-align:justify;background:#f1f5f9;padding:6px;">justify：这段文字会撑满整行，左右两边都对齐。为了看出效果，这里故意写长一点，让它换行。</p>
</section>
```

<img src="demo_gallery/screenshots/val-text-align.png" width="820" alt="2.8.2 text-align：left / center / right / justify">

**font-weight：300 / 400 / 700 / 900**

```html
<section class="demo-block" id="val-font-weight">
  <h2 class="demo-title">font-weight 的取值</h2>
  <p class="demo-desc">100~900，400 正常，700 加粗；也可以写 normal / bold。</p>
  <p style="font-weight:300;font-size:20px;">300：细体</p>
  <p style="font-weight:400;font-size:20px;">400：正常</p>
  <p style="font-weight:700;font-size:20px;">700：加粗</p>
  <p style="font-weight:900;font-size:20px;">900：特粗</p>
</section>
```

<img src="demo_gallery/screenshots/val-font-weight.png" width="820" alt="2.20.3 font-weight：300 / 400 / 700 / 900">

**text-decoration：underline / overline / line-through / none**

```html
<section class="demo-block" id="val-decoration">
  <h2 class="demo-title">text-decoration 的取值</h2>
  <p class="demo-desc">underline 下划线、overline 上划线、line-through 删除线、none 去掉线。</p>
  <p style="text-decoration:underline;">underline：下划线</p>
  <p style="text-decoration:overline;">overline：上划线</p>
  <p style="text-decoration:line-through;">line-through：删除线</p>
  <p style="text-decoration:none;">none：没有线（常用于去掉链接下划线）</p>
</section>
```

<img src="demo_gallery/screenshots/val-decoration.png" width="820" alt="2.20.4 text-decoration：underline / overline / line-through / none">

**text-transform：uppercase / lowercase / capitalize / none**

```html
<section class="demo-block" id="val-text-transform">
  <h2 class="demo-title">text-transform 的取值</h2>
  <p class="demo-desc">uppercase 全大写、lowercase 全小写、capitalize 首字母大写、none 不变。</p>
  <p style="text-transform:uppercase;">Hello World 2026</p>
  <p style="text-transform:lowercase;">Hello World 2026</p>
  <p style="text-transform:capitalize;">hello world 2026</p>
  <p style="text-transform:none;">Hello World 2026</p>
</section>
```

<img src="demo_gallery/screenshots/val-text-transform.png" width="820" alt="2.20.5 text-transform：uppercase / lowercase / capitalize / none">

**white-space：normal / nowrap / pre / pre-wrap**

```html
<section class="demo-block" id="val-white-space">
  <h2 class="demo-title">white-space 的取值</h2>
  <p class="demo-desc">normal 自动换行、nowrap 不换行、pre 保留空格和换行、pre-wrap 保留并自动换行。</p>
  <div class="val-row">
    <div class="val-box" style="width:180px;white-space:normal;">normal：这段文字很长，会自动换行。</div>
    <div class="val-box" style="width:180px;white-space:nowrap;overflow:hidden;">nowrap：这段文字不会换行，会溢出</div>
    <div class="val-box" style="width:180px;white-space:pre;">pre：
  保留空格   和换行</div>
    <div class="val-box" style="width:180px;white-space:pre-wrap;">pre-wrap：
  保留空格   并且自动换行，很长很长很长</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-white-space.png" width="820" alt="2.20.6 white-space：normal / nowrap / pre / pre-wrap">

**list-style：disc / square / none / lower-alpha**

```html
<section class="demo-block" id="more-list-style">
  <h2 class="demo-title">list-style：列表符号</h2>
  <p class="demo-desc">disc 实心圆、square 方块、none 无符号；ol 还可以用字母/罗马数字。</p>
  <div style="display:flex;gap:40px;flex-wrap:wrap;">
    <ul style="list-style:disc;"><li>disc</li><li>第二项</li></ul>
    <ul style="list-style:square;"><li>square</li><li>第二项</li></ul>
    <ul style="list-style:none;padding-left:0;"><li>none</li><li>第二项</li></ul>
    <ol style="list-style:lower-alpha;"><li>lower-alpha</li><li>第二项</li></ol>
  </div>
</section>
```

<img src="demo_gallery/screenshots/more-list-style.png" width="820" alt="2.8.22 list-style：disc / square / none / lower-alpha">

**background-size：auto / cover / contain**

```html
<section class="demo-block" id="val-bg-size">
  <h2 class="demo-title">background-size 的取值</h2>
  <p class="demo-desc">auto 原尺寸、cover 铺满（可能裁切）、contain 完整显示（可能留白）。</p>
  <div class="val-row">
    <div style="width:180px;height:110px;background:url('images/chart.png') no-repeat center/auto;border:1px solid #cbd5e1;">auto</div>
    <div style="width:180px;height:110px;background:url('images/chart.png') no-repeat center/cover;border:1px solid #cbd5e1;">cover</div>
    <div style="width:180px;height:110px;background:url('images/chart.png') no-repeat center/contain;border:1px solid #cbd5e1;">contain</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-bg-size.png" width="820" alt="2.8.10 background-size：auto / cover / contain">

**background-repeat：repeat / repeat-x / repeat-y / no-repeat**

```html
<section class="demo-block" id="val-bg-repeat">
  <h2 class="demo-title">background-repeat 的取值</h2>
  <p class="demo-desc">repeat 双向平铺、repeat-x 横向、repeat-y 纵向、no-repeat 不平铺。</p>
  <div class="val-row">
    <div style="width:180px;height:110px;background:url('images/logo.png') repeat;border:1px solid #cbd5e1;"></div>
    <div style="width:180px;height:110px;background:url('images/logo.png') repeat-x;border:1px solid #cbd5e1;"></div>
    <div style="width:180px;height:110px;background:url('images/logo.png') repeat-y;border:1px solid #cbd5e1;"></div>
    <div style="width:180px;height:110px;background:url('images/logo.png') no-repeat center;border:1px solid #cbd5e1;"></div>
  </div>
  <p class="val-label">从左到右：repeat / repeat-x / repeat-y / no-repeat</p>
</section>
```

<img src="demo_gallery/screenshots/val-bg-repeat.png" width="820" alt="2.8.11 background-repeat：repeat / repeat-x / repeat-y / no-repeat">

**object-fit：fill / cover / contain / none**

```html
<section class="demo-block" id="more-object-fit">
  <h2 class="demo-title">object-fit：图片怎么填满盒子</h2>
  <p class="demo-desc">fill 拉伸变形、cover 铺满裁切、contain 完整显示留白、none 原尺寸。</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap;">
    <figure style="margin:0;"><img src="images/chart.png" alt="fill" style="width:180px;height:110px;object-fit:fill;border:1px solid #cbd5e1;"><figcaption style="font-size:12px;color:#64748b;">fill</figcaption></figure>
    <figure style="margin:0;"><img src="images/chart.png" alt="cover" style="width:180px;height:110px;object-fit:cover;border:1px solid #cbd5e1;"><figcaption style="font-size:12px;color:#64748b;">cover</figcaption></figure>
    <figure style="margin:0;"><img src="images/chart.png" alt="contain" style="width:180px;height:110px;object-fit:contain;border:1px solid #cbd5e1;background:#f1f5f9;"><figcaption style="font-size:12px;color:#64748b;">contain</figcaption></figure>
  </div>
</section>
```

<img src="demo_gallery/screenshots/more-object-fit.png" width="820" alt="2.8.19 object-fit：fill / cover / contain / none">

**box-shadow：none / 小 / 大 / inset**

```html
<section class="demo-block" id="val-shadow">
  <h2 class="demo-title">box-shadow 的取值</h2>
  <p class="demo-desc">none 无阴影；x y blur color 控制偏移、模糊和颜色；inset 是内阴影。</p>
  <div class="val-row">
    <div class="val-box" style="width:130px;height:70px;box-shadow:none;">none</div>
    <div class="val-box" style="width:130px;height:70px;box-shadow:0 2px 6px rgba(0,0,0,.15);">0 2px 6px</div>
    <div class="val-box" style="width:130px;height:70px;box-shadow:0 10px 24px rgba(0,0,0,.22);">0 10px 24px</div>
    <div class="val-box" style="width:130px;height:70px;box-shadow:inset 0 0 0 4px #38bdf8;">inset</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-shadow.png" width="820" alt="2.8.16 box-shadow：none / 小 / 大 / inset">

**opacity：1 / 0.7 / 0.4 / 0.1**

```html
<section class="demo-block" id="val-opacity">
  <h2 class="demo-title">opacity 的取值</h2>
  <p class="demo-desc">1 不透明、0.7 轻微透明、0.4 半透明、0.1 几乎看不见。</p>
  <div class="val-row">
    <div class="val-box" style="width:130px;height:70px;opacity:1;">opacity: 1</div>
    <div class="val-box" style="width:130px;height:70px;opacity:.7;">opacity: .7</div>
    <div class="val-box" style="width:130px;height:70px;opacity:.4;">opacity: .4</div>
    <div class="val-box" style="width:130px;height:70px;opacity:.1;">opacity: .1</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-opacity.png" width="820" alt="2.8.17 opacity：1 / 0.7 / 0.4 / 0.1">

**transform：translate / scale / rotate / skew**

```html
<section class="demo-block" id="val-transform">
  <h2 class="demo-title">transform 的取值</h2>
  <p class="demo-desc">translate 位移、scale 缩放、rotate 旋转、skew 倾斜。</p>
  <div class="val-row">
    <div class="val-box" style="width:110px;height:70px;transform:translate(12px,6px);">translate</div>
    <div class="val-box" style="width:110px;height:70px;transform:scale(1.15);">scale</div>
    <div class="val-box" style="width:110px;height:70px;transform:rotate(12deg);">rotate</div>
    <div class="val-box" style="width:110px;height:70px;transform:skew(10deg);">skew</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/val-transform.png" width="820" alt="2.8.18 transform：translate / scale / rotate / skew">

**filter：blur / grayscale / sepia / brightness**

```html
<section class="demo-block" id="more-filter">
  <h2 class="demo-title">filter：滤镜</h2>
  <p class="demo-desc">blur 模糊、grayscale 灰度、sepia 复古、brightness 调亮。</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap;">
    <div style="width:150px;height:90px;background:#0f766e;filter:blur(2px);"></div>
    <div style="width:150px;height:90px;background:#0f766e;filter:grayscale(1);"></div>
    <div style="width:150px;height:90px;background:#0f766e;filter:sepia(1);"></div>
    <div style="width:150px;height:90px;background:#0f766e;filter:brightness(1.6);"></div>
  </div>
  <p class="demo-desc" style="margin:8px 0 0;">从左到右：blur / grayscale / sepia / brightness</p>
</section>
```

<img src="demo_gallery/screenshots/more-filter.png" width="820" alt="2.8.20 filter：blur / grayscale / sepia / brightness">

**aspect-ratio：16/9、1/1、4/3**

```html
<section class="demo-block" id="more-aspect-ratio">
  <h2 class="demo-title">aspect-ratio：固定宽高比</h2>
  <p class="demo-desc">宽度固定，高度按比例自动算；做卡片封面、视频框很方便。</p>
  <div style="display:flex;gap:12px;flex-wrap:wrap;">
    <div style="width:170px;aspect-ratio:16/9;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;">16 / 9</div>
    <div style="width:120px;aspect-ratio:1/1;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;">1 / 1</div>
    <div style="width:170px;aspect-ratio:4/3;background:#b45309;color:#fff;display:flex;align-items:center;justify-content:center;">4 / 3</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/more-aspect-ratio.png" width="820" alt="2.8.23 aspect-ratio：16/9、1/1、4/3">

**clip-path 与 backdrop-filter：裁剪与毛玻璃**

```html
<section class="demo-block" id="more-clip">
  <h2 class="demo-title">clip-path 与 backdrop-filter</h2>
  <p class="demo-desc">clip-path 把元素裁成圆形/多边形；backdrop-filter 做毛玻璃。</p>
  <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap;">
    <div style="width:110px;height:110px;background:#0f766e;clip-path:circle(50%);"></div>
    <div style="width:110px;height:110px;background:#2563eb;clip-path:polygon(50% 0,100% 100%,0 100%);"></div>
    <div style="position:relative;width:220px;height:110px;background:linear-gradient(135deg,#0f766e,#2563eb);border-radius:10px;display:flex;align-items:center;justify-content:center;">
      <div style="padding:16px 22px;background:rgba(255,255,255,.18);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.35);border-radius:10px;color:#fff;font-size:14px;">毛玻璃</div>
    </div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/more-clip.png" width="820" alt="2.8.24 clip-path 与 backdrop-filter：裁剪与毛玻璃">

### 2.6 变量、函数与响应式


**CSS 变量与函数**

```css
:root {
  --brand: #0f766e;
  --radius: 12px;
}

.card {
  color: var(--brand);
  border-radius: var(--radius);
}
```

- `:root` 是根元素 html；
- `--xxx` 定义变量；
- `var(--xxx)` 使用；
- 可以给后备值：`var(--brand, teal)`。

```css
.box {
  width: calc(100% - 40px);
  font-size: clamp(14px, 2vw, 20px);
  padding: min(20px, 4vw);
}
```

| 函数 | 作用 |
|---|---|
| `calc()` | 计算，运算符两边要有空格 |
| `min()` | 取最小值 |
| `max()` | 取最大值 |
| `clamp(min, 理想值, max)` | 限制范围 |


**响应式与媒体查询**

```css
/* 屏幕宽度 ≤ 768px 时生效 */
@media (max-width: 768px) {
  .cards {
    grid-template-columns: 1fr;
  }

  .nav {
    flex-direction: column;
  }
}
```

移动优先：

```css
/* 默认手机样式 */
.cards { grid-template-columns: 1fr; }

/* 宽屏时改为三列 */
@media (min-width: 900px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

常用断点：`576px`、`768px`、`992px`、`1200px`，不必死记，按内容需要调整。


### 2.7 完整示例与常见错误


**完整例子：产品卡片**

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>产品卡片</title>
  <style>
    :root {
      --brand: #0f766e;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
      --bg: #f1f5f9;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      padding: 40px 20px;
      background: var(--bg);
      color: var(--text);
      font-family: "Microsoft YaHei", system-ui, sans-serif;
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }

    .card {
      padding: 22px;
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 32px rgba(15, 23, 42, 0.12);
    }

    .card h2 {
      margin: 0 0 8px;
      font-size: 18px;
    }

    .card p {
      margin: 0 0 16px;
      color: var(--muted);
      font-size: 14px;
      line-height: 1.6;
    }

    .price {
      color: var(--brand);
      font-size: 24px;
      font-weight: 700;
    }

    .btn {
      display: inline-block;
      padding: 8px 16px;
      color: #ffffff;
      background: var(--brand);
      border-radius: 8px;
      text-decoration: none;
      font-size: 14px;
    }

    .btn:hover { background: #0d5f59; }

    @media (max-width: 600px) {
      body { padding: 20px 12px; }
    }
  </style>
</head>
<body>
  <div class="cards">
    <article class="card">
      <h2>基础版</h2>
      <p>适合个人学习，包含 10 个采集点。</p>
      <p class="price">¥ 0</p>
      <a class="btn" href="#">开始使用</a>
    </article>

    <article class="card">
      <h2>专业版</h2>
      <p>适合小型产线，包含 100 个采集点。</p>
      <p class="price">¥ 99</p>
      <a class="btn" href="#">购买</a>
    </article>

    <article class="card">
      <h2>企业版</h2>
      <p>不限采集点，支持私有化部署。</p>
      <p class="price">联系销售</p>
      <a class="btn" href="#">咨询</a>
    </article>
  </div>
</body>
</html>
```

这个例子覆盖了：变量、Grid 自适应、卡片、hover、圆角、阴影、按钮、媒体查询。


**常见错误**

| 错误 | 现象 | 解决 |
|---|---|---|
| 选择器写错 | 样式不生效 | F12 看元素匹配 |
| 权重不够 | 被其他规则覆盖 | 提高选择器或调整顺序 |
| 忘记单位 | `width: 100` 无效 | `100px` / `100%` |
| 盒模型算错 | 宽度超出 | `box-sizing: border-box` |
| 浮动没清除 | 父元素高度塌陷 | 用 Flex/Grid |
| `z-index` 不生效 | 层级不对 | 元素必须是定位元素 |
| 移动端没 viewport | 页面缩小 | 加 meta viewport |
| 中文乱码 | 字体/编码 | `utf-8` + 中文字体 |

---


### 2.8 CSS 实战组件与组合案例

属性值的对比已经拆到 2.2 ~ 2.5 对应的小节里，这一节专门看“多个属性组合成一个组件”的写法。

---

#### 2.8.1 组件公共 CSS

下面这段 CSS 是 `demo_gallery/css_components.html` 里所有组件共用的样式。

```css
/* 1. 有线表格 */
    .table-bordered {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .table-bordered th,
    .table-bordered td {
      padding: 9px 12px;
      border: 1px solid #94a3b8;
      text-align: left;
    }
    .table-bordered thead th {
      background: #0f172a;
      color: #fff;
    }
    .table-bordered tbody tr:nth-child(even) {
      background: #f1f5f9;
    }
    .table-bordered tbody tr:hover {
      background: #e0f2fe;
    }

    /* 2. 卡片 hover */
    .hover-card {
      width: 240px;
      padding: 18px;
      background: #fff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      transition: transform .2s, box-shadow .2s;
    }
    .hover-card:hover,
    .hover-card.is-hover {
      transform: translateY(-6px);
      box-shadow: 0 16px 32px rgba(15, 23, 42, .18);
    }

    /* 3. 按钮 */
    .btn-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .btn {
      padding: 9px 18px;
      border: 1px solid #0f766e;
      border-radius: 8px;
      background: #0f766e;
      color: #fff;
      font-size: 14px;
      cursor: pointer;
    }
    .btn--ghost { background: #fff; color: #0f766e; }
    .btn--disabled { background: #cbd5e1; border-color: #cbd5e1; color: #64748b; cursor: not-allowed; }
    .btn--loading::after {
      content: "";
      display: inline-block;
      width: 10px;
      height: 10px;
      margin-left: 8px;
      border: 2px solid rgba(255,255,255,.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin .8s linear infinite;
      vertical-align: -2px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* 4. 吸顶导航 */
    .sticky-demo {
      height: 230px;
      overflow-y: auto;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      background: #fff;
    }
    .sticky-demo__head {
      position: sticky;
      top: 0;
      padding: 10px 14px;
      background: #0f172a;
      color: #fff;
      font-size: 14px;
      z-index: 2;
    }
    .sticky-demo__body { padding: 12px 14px; height: 500px; background: repeating-linear-gradient(0deg, #f8fafc, #f8fafc 36px, #eef2f7 36px, #eef2f7 72px); }

    /* 5. 滚动吸附翻页 */
    .snap-demo {
      height: 260px;
      overflow-y: scroll;
      scroll-snap-type: y mandatory;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
    }
    .snap-page {
      height: 260px;
      scroll-snap-align: start;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      font-size: 20px;
      font-weight: 700;
      color: #fff;
    }
    .snap-page:nth-child(1) { background: #0f766e; }
    .snap-page:nth-child(2) { background: #1d4ed8; }
    .snap-page:nth-child(3) { background: #b45309; }
    .snap-page small { font-weight: 400; font-size: 13px; opacity: .8; margin-top: 6px; }

    /* 6. 开关 */
    .switch-input { position: absolute; opacity: 0; pointer-events: none; }
    .switch-label {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      font-size: 14px;
    }
    .switch-track {
      width: 52px;
      height: 28px;
      border-radius: 999px;
      background: #cbd5e1;
      position: relative;
      transition: background .2s;
    }
    .switch-track::after {
      content: "";
      position: absolute;
      top: 3px;
      left: 3px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #fff;
      transition: transform .2s;
    }
    .switch-input:checked + .switch-label .switch-track {
      background: #0f766e;
    }
    .switch-input:checked + .switch-label .switch-track::after {
      transform: translateX(24px);
    }

    /* 7. 手风琴 */
    .accordion {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      overflow: hidden;
    }
    .accordion details + details { border-top: 1px solid #cbd5e1; }
    .accordion summary {
      padding: 12px 14px;
      background: #f8fafc;
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
    }
    .accordion details[open] summary { background: #e0f2fe; }
    .accordion p { margin: 0; padding: 12px 14px; font-size: 14px; color: #475569; }

    /* 8. 标签页 */
    .tabs input { position: absolute; opacity: 0; pointer-events: none; }
    .tabs__nav { display: flex; gap: 4px; border-bottom: 1px solid #cbd5e1; }
    .tabs__nav label {
      padding: 9px 16px;
      cursor: pointer;
      font-size: 14px;
      color: #64748b;
      border-bottom: 2px solid transparent;
    }
    .tabs input:checked + label {
      color: #0f766e;
      border-bottom-color: #0f766e;
      font-weight: 700;
    }
    .tabs__panel { display: none; padding: 14px 4px; font-size: 14px; }
    #tab1:checked ~ .tabs__panels #panel1,
    #tab2:checked ~ .tabs__panels #panel2,
    #tab3:checked ~ .tabs__panels #panel3 { display: block; }

    /* 9. 模态框 */
    .dialog-demo {
      border: 0;
      border-radius: 14px;
      padding: 0;
      width: 360px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, .3);
    }
    .dialog-demo::backdrop { background: rgba(15, 23, 42, .45); }
    .dialog-demo__head { padding: 14px 18px; background: #0f172a; color: #fff; font-weight: 700; }
    .dialog-demo__body { padding: 18px; font-size: 14px; color: #334155; }
    .dialog-demo__foot { padding: 0 18px 18px; text-align: right; }

    /* 10. 工具提示 */
    .tooltip { position: relative; display: inline-block; }
    .tooltip__text {
      position: absolute;
      left: 50%;
      bottom: 130%;
      transform: translateX(-50%);
      padding: 6px 10px;
      background: #0f172a;
      color: #fff;
      font-size: 12px;
      border-radius: 6px;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition: opacity .15s;
    }
    .tooltip:hover .tooltip__text,
    .tooltip.is-open .tooltip__text { opacity: 1; visibility: visible; }

    /* 11. 响应式卡片 */
    .auto-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
    }
    .auto-grid div {
      padding: 18px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      text-align: center;
      font-size: 14px;
    }

    /* 12. 渐变文字 */
    .gradient-text {
      font-size: 34px;
      font-weight: 800;
      background: linear-gradient(90deg, #0f766e, #2563eb, #db2777);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    /* 13. 骨架屏 */
    .skeleton { display: flex; gap: 12px; align-items: center; }
    .skeleton__avatar {
      width: 52px; height: 52px; border-radius: 50%;
      background: linear-gradient(90deg, #e2e8f0 25%, #f8fafc 50%, #e2e8f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
    .skeleton__lines { flex: 1; }
    .skeleton__line {
      height: 12px; margin: 8px 0; border-radius: 6px;
      background: linear-gradient(90deg, #e2e8f0 25%, #f8fafc 50%, #e2e8f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
    .skeleton__line--short { width: 60%; }
    @keyframes shimmer { to { background-position: -200% 0; } }

    /* 14. 时间线 */
    .timeline { border-left: 3px solid #0f766e; padding-left: 18px; }
    .timeline__item { position: relative; margin-bottom: 16px; }
    .timeline__item::before {
      content: "";
      position: absolute;
      left: -26px;
      top: 5px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #0f766e;
      border: 2px solid #fff;
      box-shadow: 0 0 0 2px #0f766e;
    }
    .timeline__item strong { display: block; font-size: 14px; }
    .timeline__item span { color: #64748b; font-size: 12px; }

    /* 15. 通知 */
    .toast {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      width: 320px;
      padding: 12px 14px;
      background: #fff;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #16a34a;
      border-radius: 10px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, .15);
      font-size: 14px;
    }
    .toast strong { display: block; font-size: 14px; }
    .toast span { color: #64748b; font-size: 13px; }
```

#### 2.8.2 布局类组件

**sticky 吸顶导航**

```html
<section class="demo-block" id="comp-sticky">
  <h2 class="demo-title">sticky 吸顶导航</h2>
  <p class="demo-desc">在下面的小滚动区域里滚动，顶部黑色导航会吸顶。</p>
  <div class="sticky-demo">
    <div class="sticky-demo__head">吸顶导航（滚动时始终在顶部）</div>
    <div class="sticky-demo__body"></div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-sticky.png" width="820" alt="2.21.4 sticky 吸顶导航">

**滚动吸附翻页 scroll-snap**

```html
<section class="demo-block" id="comp-snap">
  <h2 class="demo-title">滚动吸附翻页 scroll-snap</h2>
  <p class="demo-desc">容器 scroll-snap-type: y mandatory；每一页 scroll-snap-align: start。滚动会一页一页吸附。</p>
  <div class="snap-demo">
    <div class="snap-page">第 1 页<small>滚动到下一页会吸附</small></div>
    <div class="snap-page">第 2 页<small>scroll-snap-align: start</small></div>
    <div class="snap-page">第 3 页<small>适合做全屏翻页</small></div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-snap.png" width="820" alt="2.21.5 滚动吸附翻页 scroll-snap">

**响应式卡片 auto-fit**

```html
<section class="demo-block" id="comp-responsive">
  <h2 class="demo-title">响应式卡片 auto-fit</h2>
  <p class="demo-desc">repeat(auto-fit, minmax(160px, 1fr))：宽度够就多列，不够就自动换行。</p>
  <div class="auto-grid">
    <div>温度</div><div>压力</div><div>转速</div><div>振动</div><div>电流</div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-responsive.png" width="820" alt="2.21.11 响应式卡片 auto-fit">

#### 2.8.3 视觉类组件

**有线表格：border-collapse + 斑马纹 + hover**

```html
<section class="demo-block" id="comp-table">
  <h2 class="demo-title">有线表格 + 斑马纹 + 悬停</h2>
  <p class="demo-desc">border-collapse 合并边框，th/td 加 border，nth-child(even) 做斑马纹，tr:hover 高亮。</p>
  <table class="table-bordered">
    <thead><tr><th>设备</th><th>数值</th><th>单位</th><th>状态</th></tr></thead>
    <tbody>
      <tr><td>温度</td><td>26.5</td><td>℃</td><td>正常</td></tr>
      <tr><td>压力</td><td>1.20</td><td>MPa</td><td>正常</td></tr>
      <tr><td>转速</td><td>1500</td><td>rpm</td><td>正常</td></tr>
      <tr><td>振动</td><td>2.1</td><td>mm/s</td><td>告警</td></tr>
    </tbody>
  </table>
</section>
```

<img src="demo_gallery/screenshots/comp-table.png" width="820" alt="2.21.1 有线表格：border-collapse + 斑马纹 + hover">

**卡片悬停抬升：transform + box-shadow**

```html
<section class="demo-block" id="comp-card-hover">
  <h2 class="demo-title">卡片悬停抬升</h2>
  <p class="demo-desc">transition 让 transform 和 box-shadow 平滑变化；右边是模拟 hover 状态。</p>
  <div style="display:flex;gap:20px;flex-wrap:wrap;">
    <div class="hover-card"><strong>正常状态</strong><p>鼠标移上来会抬升。</p></div>
    <div class="hover-card is-hover"><strong>悬停状态</strong><p>translateY(-6px) + 大阴影。</p></div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-card-hover.png" width="820" alt="2.21.2 卡片悬停抬升：transform + box-shadow">

**按钮：主按钮 / 幽灵 / 禁用 / loading**

```html
<section class="demo-block" id="comp-buttons">
  <h2 class="demo-title">按钮的四种状态</h2>
  <p class="demo-desc">主按钮、幽灵按钮、禁用按钮、加载按钮（::after 画旋转圈）。</p>
  <div class="btn-row">
    <button class="btn">主按钮</button>
    <button class="btn btn--ghost">幽灵按钮</button>
    <button class="btn btn--disabled" disabled>禁用</button>
    <button class="btn btn--loading">提交中</button>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-buttons.png" width="820" alt="2.21.3 按钮：主按钮 / 幽灵 / 禁用 / loading">

**渐变文字 background-clip**

```html
<section class="demo-block" id="comp-text">
  <h2 class="demo-title">渐变文字</h2>
  <p class="demo-desc">background-clip: text + color: transparent，把背景裁进文字。</p>
  <p class="gradient-text">OPC 监控平台</p>
</section>
```

<img src="demo_gallery/screenshots/comp-text.png" width="820" alt="2.21.12 渐变文字 background-clip">

**骨架屏 shimmer**

```html
<section class="demo-block" id="comp-skeleton">
  <h2 class="demo-title">骨架屏 loading</h2>
  <p class="demo-desc">渐变背景 + background-position 动画，做出“加载中”的微光效果。</p>
  <div class="skeleton">
    <div class="skeleton__avatar"></div>
    <div class="skeleton__lines">
      <div class="skeleton__line"></div>
      <div class="skeleton__line skeleton__line--short"></div>
    </div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-skeleton.png" width="820" alt="2.21.13 骨架屏 shimmer">

**时间线**

```html
<section class="demo-block" id="comp-timeline">
  <h2 class="demo-title">时间线</h2>
  <p class="demo-desc">左侧边框 + 绝对定位圆点，适合展示告警/操作记录。</p>
  <div class="timeline">
    <div class="timeline__item"><strong>21:00 采集启动</strong><span>9 个节点全部 Good</span></div>
    <div class="timeline__item"><strong>21:05 温度告警</strong><span>温度 30.2 ℃，超过阈值</span></div>
    <div class="timeline__item"><strong>21:08 恢复</strong><span>温度回落到 28.6 ℃</span></div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-timeline.png" width="820" alt="2.21.14 时间线">

**通知 toast**

```html
<section class="demo-block" id="comp-toast">
  <h2 class="demo-title">通知 toast</h2>
  <p class="demo-desc">左侧色条 + 阴影 + 圆角，固定在页面角落（这里用普通布局展示）。</p>
  <div class="toast">
    <div>
      <strong>下发成功</strong>
      <span>X 速度已设置为 3.6 m/s</span>
    </div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-toast.png" width="820" alt="2.21.15 通知 toast">


---

#### 2.8.4 交互类组件

**纯 CSS 开关**

```html
<section class="demo-block" id="comp-switch">
  <h2 class="demo-title">纯 CSS 开关</h2>
  <p class="demo-desc">checkbox 隐藏，:checked 时改轨道颜色和小球位置。</p>
  <input type="checkbox" id="sw1" class="switch-input" checked>
  <label for="sw1" class="switch-label">
    <span class="switch-track"></span>
    <span>启用告警</span>
  </label>
</section>
```

<img src="demo_gallery/screenshots/comp-switch.png" width="820" alt="2.21.6 纯 CSS 开关">

**details / summary 手风琴**

```html
<section class="demo-block" id="comp-accordion">
  <h2 class="demo-title">手风琴 details / summary</h2>
  <p class="demo-desc">不用 JS，details[open] 控制展开状态，summary 是标题。</p>
  <div class="accordion">
    <details open>
      <summary>什么是 OPC UA？</summary>
      <p>一种工业通信协议，客户端按 NodeId 读写服务器上的节点。</p>
    </details>
    <details>
      <summary>为什么要写网页？</summary>
      <p>浏览器不用安装客户端，手机、平板、大屏都能看。</p>
    </details>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-accordion.png" width="820" alt="2.21.7 details / summary 手风琴">

**纯 CSS 标签页（radio + :checked）**

```html
<section class="demo-block" id="comp-tabs">
  <h2 class="demo-title">纯 CSS 标签页</h2>
  <p class="demo-desc">radio + :checked 控制显示哪个面板，不需要 JS。</p>
  <div class="tabs">
    <input type="radio" name="tab" id="tab1" checked>
    <input type="radio" name="tab" id="tab2">
    <input type="radio" name="tab" id="tab3">
    <div class="tabs__nav">
      <label for="tab1">实时数据</label>
      <label for="tab2">历史趋势</label>
      <label for="tab3">告警记录</label>
    </div>
    <div class="tabs__panels">
      <div class="tabs__panel" id="panel1">当前温度 26.5 ℃，压力 1.20 MPa。</div>
      <div class="tabs__panel" id="panel2">最近 24 小时温度整体平稳。</div>
      <div class="tabs__panel" id="panel3">暂无未处理告警。</div>
    </div>
  </div>
</section>
```

<img src="demo_gallery/screenshots/comp-tabs.png" width="820" alt="2.21.8 纯 CSS 标签页（radio + :checked）">

**原生 dialog 模态框**

```html
<section class="demo-block" id="comp-dialog">
  <h2 class="demo-title">模态框 dialog</h2>
  <p class="demo-desc">原生 dialog + ::backdrop，打开时背景变暗。</p>
  <dialog class="dialog-demo" open>
    <div class="dialog-demo__head">确认下发？</div>
    <div class="dialog-demo__body">即将把 X 速度设置为 3.6 m/s，请确认设备处于安全状态。</div>
    <div class="dialog-demo__foot"><button class="btn">确认</button></div>
  </dialog>
</section>
```

<img src="demo_gallery/screenshots/comp-dialog.png" width="820" alt="2.21.9 原生 dialog 模态框">

**tooltip 悬浮提示**

```html
<section class="demo-block" id="comp-tooltip">
  <h2 class="demo-title">工具提示 tooltip</h2>
  <p class="demo-desc">默认隐藏，hover 或加 .is-open 时显示；用 absolute 定位在文字上方。</p>
  <p>把鼠标移到 <span class="tooltip is-open">“告警阈值”<span class="tooltip__text">超过 29.5 ℃ 触发告警</span></span> 上看看。</p>
</section>
```

<img src="demo_gallery/screenshots/comp-tooltip.png" width="820" alt="2.21.10 tooltip 悬浮提示">

#### 2.8.5 组合案例：全屏滚动产品页

把前面的东西拼起来：`scroll-snap` 做整屏翻页、`position: fixed` + `backdrop-filter` 做毛玻璃导航、`grid` 做功能卡片、`hover` 做抬升、`@keyframes` 做滚动提示。

效果（截图是第一屏，滚动会吸附到第 2、3 屏）：

<img src="demo_gallery/screenshots/combo-fullpage.png" width="820" alt="全屏滚动产品页">

完整代码：

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>全屏滚动产品页</title>
  <link rel="stylesheet" href="demo.css">
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; }
    body { font-family: "Microsoft YaHei", system-ui, sans-serif; }

    .deck {
      height: 100vh;
      overflow-y: auto;
      scroll-snap-type: y mandatory;
      scroll-behavior: smooth;
    }

    .slide {
      height: 100vh;
      scroll-snap-align: start;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 80px 24px 40px;
    }

    .slide--1 { background: linear-gradient(135deg, #0f766e, #0f172a); color: #fff; }
    .slide--2 { background: #f1f5f9; }
    .slide--3 { background: #0f172a; color: #fff; }

    .topnav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 10;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 28px;
      background: rgba(15, 23, 42, .55);
      backdrop-filter: blur(10px);
      color: #fff;
      font-size: 14px;
    }

    .hero { text-align: center; max-width: 640px; }
    .hero h1 { margin: 0 0 12px; font-size: 46px; letter-spacing: 1px; }
    .hero p { margin: 0 0 24px; color: #ccfbf1; font-size: 16px; }
    .hero .btn {
      display: inline-block;
      padding: 12px 28px;
      background: #fff;
      color: #0f766e;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 700;
    }
    .scroll-hint {
      position: absolute;
      bottom: 26px;
      left: 50%;
      transform: translateX(-50%);
      color: #ccfbf1;
      font-size: 13px;
      animation: float 1.6s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translate(-50%, 0); }
      50% { transform: translate(-50%, 8px); }
    }

    .features {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      width: min(900px, 100%);
    }
    .feature {
      padding: 22px;
      background: #fff;
      border-radius: 14px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, .08);
      transition: transform .2s, box-shadow .2s;
    }
    .feature:hover {
      transform: translateY(-6px);
      box-shadow: 0 18px 36px rgba(15, 23, 42, .16);
    }
    .feature h3 { margin: 0 0 8px; color: #0f766e; }
    .feature p { margin: 0; color: #64748b; font-size: 14px; }
  </style>
</head>
<body>
  <div class="deck">
    <section class="slide slide--1">
      <nav class="topnav"><strong>OPC 监控</strong><span>产品 / 文档 / 联系</span></nav>
      <div class="hero">
        <h1>让设备数据<br>一眼看懂</h1>
        <p>OPC UA 采集 · 实时看板 · 远程控制 · 历史趋势</p>
        <a class="btn" href="#features">开始了解</a>
      </div>
      <div class="scroll-hint">向下滚动 ↓</div>
    </section>

    <section class="slide slide--2" id="features">
      <div class="features">
        <article class="feature"><h3>实时采集</h3><p>每秒读取 9 个节点，断线自动重连。</p></article>
        <article class="feature"><h3>可视化</h3><p>matplotlib 趋势图，pandas 统计。</p></article>
        <article class="feature"><h3>远程控制</h3><p>网页直接写入布尔/数值节点。</p></article>
      </div>
    </section>

    <section class="slide slide--3">
      <div class="hero">
        <h1>准备好开始了吗？</h1>
        <p>把 Final.py 的采集能力搬进浏览器。</p>
        <a class="btn" href="#">查看文档</a>
      </div>
    </section>
  </div>
</body>
</html>

```

这个页面用到的组合：

| 技术 | 位置 | 作用 |
|---|---|---|
| `scroll-snap-type: y mandatory` | `.deck` | 滚动按屏吸附 |
| `scroll-snap-align: start` | `.slide` | 每一屏的吸附点 |
| `height: 100vh` | `.slide` | 每屏正好一屏高 |
| `position: fixed` | `.topnav` | 导航始终在顶部 |
| `backdrop-filter: blur()` | `.topnav` | 毛玻璃背景 |
| `grid-template-columns: repeat(3, 1fr)` | `.features` | 三张功能卡 |
| `transform` + `box-shadow` | `.feature:hover` | 卡片抬升 |
| `@keyframes float` | `.scroll-hint` | 向下箭头上下浮动 |

---

---

---

## 第 3 章 JavaScript 教程

JavaScript 负责**页面的行为**：点击、输入、请求后端、修改页面内容。

> 注意：JavaScript 和 Java 是两种不同的语言，只是名字有点像。网页里用的是 JavaScript。


### 3.1 基础语法


**写在哪里**

#### 外部文件（推荐）

```html
<script src="/static/js/app.js" defer></script>
```

#### 页面内

```html
<script>
  console.log("hello");
</script>
```

#### `defer` 与 `async`

| 写法 | 行为 |
|---|---|
| `<script src="...">` | 立即下载并执行，可能 DOM 还没解析完 |
| `<script src="..." defer>` | 等 HTML 解析完，按顺序执行 |
| `<script src="..." async>` | 下载完立即执行，顺序不保证 |

最稳的写法：放在 `</body>` 前，或用 `defer`。


**注释**

```javascript
// 单行注释

/*
  多行注释
  可以写很多行
*/
```


**变量**

```javascript
let count = 0;        // 可重新赋值
count = 1;

const name = "vx";    // 不能重新绑定
// name = "vy";       // 报错

var old = 1;          // 老写法，避免使用
```

| 关键字 | 作用域 | 可以重新赋值 | 说明 |
|---|---|---|---|
| `let` | 块级 `{}` | 是 | 常用 |
| `const` | 块级 | 否 | 优先用，防止误改 |
| `var` | 函数级 | 是 | 有变量提升，容易出 bug |

`const` 定义的对象，属性可以改：

```javascript
const user = { name: "张三" };
user.name = "李四";     // 可以
// user = {};           // 报错
```


**数据类型**

```javascript
typeof "abc"        // "string"
typeof 123          // "number"
typeof 1.5          // "number"
typeof true         // "boolean"
typeof undefined    // "undefined"
typeof null         // "object"（历史遗留，不是真的对象）
typeof {}           // "object"
typeof []           // "object"
typeof function(){} // "function"
```

| 类型 | 例子 | 说明 |
|---|---|---|
| string | `"hello"`、`'hello'`、`` `hi` `` | 文本 |
| number | `1`、`1.5`、`NaN`、`Infinity` | 数字，没有 int/float 之分 |
| boolean | `true` / `false` | 布尔 |
| null | `null` | 主动表示“空” |
| undefined | `undefined` | 声明了但没赋值 |
| object | `{}`、`[]`、函数 | 对象/数组 |
| symbol | `Symbol("id")` | 唯一标识 |
| bigint | `10n` | 超大整数 |

`null` 和 `undefined` 的区别：

```javascript
let a;              // undefined
let b = null;       // null
```

- `undefined`：还没赋值；
- `null`：主动置空。


**运算符**

#### 算术

```javascript
1 + 2       // 3
5 - 2       // 3
3 * 4       // 12
10 / 3      // 3.333...
10 % 3      // 1（余数）
2 ** 3      // 8（幂）
```

#### 比较

```javascript
1 == "1"    // true（只比值，会转换类型）
1 === "1"   // false（值和类型都比）
null == undefined   // true
null === undefined  // false

NaN === NaN         // false
Number.isNaN(NaN)   // true
```

**推荐永远用 `===` 和 `!==`。**

#### 逻辑

```javascript
true && false   // false
true || false   // true
!true           // false

// 短路
const name = input || "默认值";
const user = obj && obj.name;

// 空值合并：只有 null/undefined 才用默认值
const value = input ?? 0;
```

#### 可选链

```javascript
const city = user?.address?.city;   // 中间是 null/undefined 不会报错
```

#### 展开

```javascript
const a = [1, 2];
const b = [...a, 3];        // [1, 2, 3]

const obj1 = { x: 1 };
const obj2 = { ...obj1, y: 2 };
```


**字符串**

```javascript
const s = "Hello World";

s.length                 // 11
s.toUpperCase()          // "HELLO WORLD"
s.toLowerCase()          // "hello world"
s.includes("World")      // true
s.indexOf("o")           // 4
s.slice(0, 5)            // "Hello"
s.replace("World", "JS") // "Hello JS"
s.split(" ")             // ["Hello", "World"]
s.trim()                 // 去首尾空格
s.startsWith("Hello")    // true
s.endsWith("World")      // true
s.repeat(2)              // "Hello WorldHello World"
```

模板字符串：

```javascript
const name = "张三";
const age = 18;
const text = `我叫 ${name}，今年 ${age} 岁`;
```

反引号 `` ` ``，`${}` 里可以写表达式：

```javascript
const total = `合计：${price * count} 元`;
```


**数字与 Math**

```javascript
Number("3.14")       // 3.14
parseInt("3.9")      // 3
parseFloat("3.9")    // 3.9
(3.14159).toFixed(2) // "3.14"

Math.round(3.6)      // 4
Math.floor(3.9)      // 3
Math.ceil(3.1)       // 4
Math.abs(-5)         // 5
Math.max(1, 5, 3)    // 5
Math.min(1, 5, 3)    // 1
Math.random()        // 0~1 随机数
Math.random() * 10   // 0~10
```


**条件**

```javascript
const value = 31;

if (value > 30) {
  console.log("告警");
} else if (value > 20) {
  console.log("正常");
} else {
  console.log("偏低");
}

// 三元表达式
const status = value > 30 ? "告警" : "正常";

// switch
switch (value) {
  case 1:
    console.log("一");
    break;
  case 2:
    console.log("二");
    break;
  default:
    console.log("其它");
}
```


**循环**

```javascript
for (let i = 0; i < 3; i++) {
  console.log(i);        // 0 1 2
}

const arr = ["a", "b", "c"];

for (const item of arr) {
  console.log(item);     // 值
}

for (const index in arr) {
  console.log(index);    // 下标 "0" "1" "2"
}

let i = 0;
while (i < 3) {
  console.log(i);
  i++;
}

do {
  console.log(i);
  i++;
} while (i < 3);
```

`break` 跳出循环，`continue` 跳过本次。


**字符串方法**

```html
<section class="demo-block" id="js-string">
  <h2 class="demo-title">字符串常用方法</h2>
  <p class="demo-desc">slice / replace / split / includes / trim / padStart 的实际返回。</p>
  <pre class="demo-output" id="string-out"></pre>
</section>
```

<img src="demo_gallery/screenshots/js-string.png" width="820" alt="3.6.1 字符串方法">

### 3.2 函数与数据结构


**函数**

```javascript
// 函数声明
function add(a, b) {
  return a + b;
}

// 函数表达式
const sub = function (a, b) {
  return a - b;
};

// 箭头函数
const mul = (a, b) => a * b;

const div = (a, b) => {
  const result = a / b;
  return result;
};

console.log(add(1, 2));   // 3
```

#### 参数

```javascript
function greet(name = "访客", ...others) {
  console.log(name, others);
}

greet();                 // 访客 []
greet("张三", 1, 2);      // 张三 [1, 2]
```

- 默认参数：`name = "访客"`；
- 剩余参数：`...others` 收集剩余实参成数组。

#### 回调函数

```javascript
function run(fn) {
  fn("hello");
}

run((text) => console.log(text));
```

#### 闭包

```javascript
function counter() {
  let count = 0;
  return function () {
    count += 1;
    return count;
  };
}

const next = counter();
next();   // 1
next();   // 2
```

内层函数记住了外层变量。


**数组**

```javascript
const arr = [1, 2, 3];
```

| 方法 | 作用 | 例子 | 是否改原数组 |
|---|---|---|---|
| `push(x)` | 末尾添加 | `arr.push(4)` | 是 |
| `pop()` | 末尾删除 | `arr.pop()` | 是 |
| `unshift(x)` | 头部添加 | `arr.unshift(0)` | 是 |
| `shift()` | 头部删除 | `arr.shift()` | 是 |
| `slice(a,b)` | 截取 | `arr.slice(0,2)` | 否 |
| `splice(a,n,...)` | 增删改 | `arr.splice(1,1)` | 是 |
| `concat` | 合并 | `arr.concat([4])` | 否 |
| `join(sep)` | 拼字符串 | `arr.join("-")` | 否 |
| `indexOf` | 找下标 | `arr.indexOf(2)` | 否 |
| `includes` | 是否包含 | `arr.includes(2)` | 否 |
| `find` | 找第一个满足的 | `arr.find(x => x > 1)` | 否 |
| `findIndex` | 找下标 | `arr.findIndex(x => x > 1)` | 否 |
| `filter` | 过滤 | `arr.filter(x => x > 1)` | 否 |
| `map` | 转换 | `arr.map(x => x * 2)` | 否 |
| `reduce` | 累计 | `arr.reduce((a,b)=>a+b,0)` | 否 |
| `some` | 是否有一个满足 | `arr.some(x => x > 2)` | 否 |
| `every` | 是否全部满足 | `arr.every(x => x > 0)` | 否 |
| `sort` | 排序 | `arr.sort((a,b)=>a-b)` | 是 |
| `reverse` | 反转 | `arr.reverse()` | 是 |
| `flat` | 拍平 | `[[1],[2]].flat()` | 否 |

`map` / `filter` / `reduce` 是重点：

```javascript
const nums = [1, 2, 3, 4];

const doubled = nums.map((n) => n * 2);        // [2,4,6,8]
const even = nums.filter((n) => n % 2 === 0);  // [2,4]
const sum = nums.reduce((acc, n) => acc + n, 0); // 10
```

**对应代码（结构）：**

```html
<h2 class="demo-title">数组 map / filter / reduce</h2>
  <p class="demo-desc">对 [1,2,3,4] 做三种常见操作，结果直接输出在页面上。</p>
  <pre class="demo-output" id="array-output"></pre>
```

**对应脚本：**

```javascript
const nums = [1, 2, 3, 4];
const doubled = nums.map((n) => n * 2);
const even = nums.filter((n) => n % 2 === 0);
const sum = nums.reduce((acc, n) => acc + n, 0);

document.getElementById("array-output").textContent =
  `原数组: [${nums}]\n` +
  `map(n => n * 2): [${doubled}]\n` +
  `filter(n => n % 2 === 0): [${even}]\n` +
  `reduce((a, n) => a + n, 0): ${sum}`;
```

**运行效果：** map / filter / reduce 的实际输出

<img src="demo_gallery/screenshots/js-array.png" width="760" alt="map / filter / reduce 的实际输出">


**对象**

```javascript
const user = {
  name: "张三",
  age: 18,
  sayHi() {
    console.log(`我是 ${this.name}`);
  },
};

console.log(user.name);
console.log(user["age"]);
user.age = 19;
user.city = "北京";
delete user.city;

user.sayHi();
```

`this` 指向调用方法的对象。箭头函数没有自己的 `this`。

#### 解构

```javascript
const { name, age } = user;
const [first, second] = [1, 2, 3];
```

#### 遍历

```javascript
Object.keys(user);      // 键数组
Object.values(user);    // 值数组
Object.entries(user);   // [键, 值] 数组
```


**Map 与 Set**

```javascript
const map = new Map();
map.set("a", 1);
map.get("a");       // 1
map.has("a");       // true
map.delete("a");

const set = new Set([1, 2, 2, 3]);
console.log(set);   // Set {1, 2, 3}
```

Set 自动去重，Map 的键可以是任意类型。


**数组进阶方法**

```html
<section class="demo-block" id="js-array-adv">
  <h2 class="demo-title">数组进阶方法</h2>
  <p class="demo-desc">sort / find / some / every / flat / join 的实际返回。</p>
  <pre class="demo-output" id="array-adv-out"></pre>
</section>
```

<img src="demo_gallery/screenshots/js-array-adv.png" width="820" alt="3.24.2 数组进阶方法">

**对象遍历与解构**

```html
<section class="demo-block" id="js-object">
  <h2 class="demo-title">对象遍历与解构</h2>
  <p class="demo-desc">Object.keys / values / entries、解构、展开运算。</p>
  <pre class="demo-output" id="object-out"></pre>
</section>
```

<img src="demo_gallery/screenshots/js-object.png" width="820" alt="3.24.3 对象遍历与解构">

### 3.3 DOM 与事件


**DOM：找到页面元素**

```javascript
const el1 = document.getElementById("title");
const el2 = document.querySelector(".card");
const els = document.querySelectorAll(".card");
```

| 方法 | 返回 | 说明 |
|---|---|---|
| `getElementById("id")` | 元素或 null | 按 id |
| `querySelector("css")` | 第一个或 null | CSS 选择器 |
| `querySelectorAll("css")` | NodeList | 所有匹配 |
| `getElementsByClassName` | HTMLCollection | 实时集合 |
| `getElementsByTagName` | HTMLCollection | 按标签 |

遍历 NodeList：

```javascript
document.querySelectorAll(".card").forEach((card) => {
  console.log(card);
});
```


**读写元素**

```html
<h1 id="title">原标题</h1>
<p class="intro">文字</p>
<input id="name" value="默认">
```

```javascript
const title = document.getElementById("title");

title.textContent = "新标题";       // 纯文本
title.innerHTML = "<em>新</em>标题"; // 解析 HTML（小心 XSS）
title.style.color = "red";          // 行内样式
title.classList.add("active");      // 加 class
title.classList.remove("active");   // 删 class
title.classList.toggle("active");   // 有就删，没有就加

const input = document.getElementById("name");
console.log(input.value);           // 读取输入值
input.value = "张三";                // 设置值
```

#### 属性 vs 属性节点

```javascript
el.getAttribute("data-id");     // 读 HTML 属性
el.setAttribute("data-id", 1);  // 写
el.dataset.id;                  // data-id 的快捷方式
el.checked;                     // checkbox 的当前状态
el.disabled = true;             // 禁用
```


**创建、插入、删除元素**

```javascript
const li = document.createElement("li");
li.textContent = "新项目";

const list = document.querySelector("ul");
list.appendChild(li);            // 放到最后
list.insertBefore(li, list.firstChild); // 放到最前
li.remove();                     // 删除
```

批量渲染：

```javascript
const items = ["A", "B", "C"];
const ul = document.querySelector("ul");

ul.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
```

> 如果 `item` 来自用户输入，直接塞进 `innerHTML` 会有 XSS 风险，应该用 `textContent` 或转义。

**对应代码（结构）：**

```html
<h2 class="demo-title">DOM：动态生成列表</h2>
  <p class="demo-desc">用 map + join 生成 li，再赋给 ul.innerHTML。</p>
  <ul id="device-list" class="demo-list"></ul>
```

**对应脚本：**

```javascript
const devices = ["温度", "压力", "转速"];
document.getElementById("device-list").innerHTML =
  devices.map((name) => `<li>${name}</li>`).join("");
```

**运行效果：** 用数组动态生成 li 列表

<img src="demo_gallery/screenshots/js-dom.png" width="760" alt="用数组动态生成 li 列表">


**事件**

```javascript
const btn = document.querySelector("button");

btn.addEventListener("click", (event) => {
  console.log("点击了", event.target);
});
```

常见事件：

| 事件 | 触发时机 |
|---|---|
| `click` | 点击 |
| `dblclick` | 双击 |
| `submit` | 表单提交 |
| `input` | 输入框内容变化（每次） |
| `change` | 值改变并失焦 |
| `focus` / `blur` | 获得/失去焦点 |
| `keydown` / `keyup` | 按键 |
| `mouseover` / `mouseout` | 鼠标移入/移出 |
| `load` | 资源加载完 |
| `DOMContentLoaded` | HTML 解析完 |

#### 阻止默认行为

```javascript
form.addEventListener("submit", (event) => {
  event.preventDefault();   // 阻止表单整页刷新
});
```

#### 阻止冒泡

```javascript
child.addEventListener("click", (event) => {
  event.stopPropagation();  // 不再触发父元素的事件
});
```

#### 事件委托

```javascript
document.querySelector("ul").addEventListener("click", (event) => {
  if (event.target.tagName === "LI") {
    console.log("点了", event.target.textContent);
  }
});
```

给父元素绑一个事件，处理所有子元素，适合动态列表。

**对应代码（结构）：**

```html
<h2 class="demo-title">事件监听：点击计数</h2>
  <p class="demo-desc">点击按钮，count + 1，并写回页面。截图里是点击 3 次后的结果。</p>
  <p>当前计数：<strong id="counter" style="font-size:28px;color:#0f766e;">0</strong></p>
  <button id="counter-btn" style="padding:8px 16px;border:0;border-radius:7px;background:#0f766e;color:#fff;cursor:pointer;">点我 +1</button>
```

**对应脚本：**

```javascript
let count = 0;
const counterEl = document.getElementById("counter");
const counterBtn = document.getElementById("counter-btn");

counterBtn.addEventListener("click", () => {
  count += 1;
  counterEl.textContent = count;
});

// 截图前模拟点击 3 次
counterBtn.click();
counterBtn.click();
counterBtn.click();
```

**运行效果：** 点击 3 次后的计数

<img src="demo_gallery/screenshots/js-counter.png" width="760" alt="点击 3 次后的计数">

**对应代码（结构）：**

```html
<h2 class="demo-title">事件对象与输出</h2>
  <p class="demo-desc">点击按钮，记录事件类型和目标文字。截图里已经自动触发一次。</p>
  <button id="log-btn" style="padding:8px 16px;border:0;border-radius:7px;background:#2563eb;color:#fff;cursor:pointer;">点我记录</button>
  <pre class="demo-output" id="event-log" style="margin-top:10px;">（等待点击）</pre>
```

**对应脚本：**

```javascript
const logEl = document.getElementById("event-log");
const logBtn = document.getElementById("log-btn");

logBtn.addEventListener("click", (event) => {
  logEl.textContent =
    `event.type = ${event.type}\n` +
    `event.target = ${event.target.tagName}\n` +
    `按钮文字 = ${event.target.textContent}`;
});

// 截图前自动触发一次
logBtn.click();
```

**运行效果：** 事件对象的 type / target / 文字

<img src="demo_gallery/screenshots/js-event.png" width="760" alt="事件对象的 type / target / 文字">


**定时器**

```javascript
setTimeout(() => {
  console.log("1 秒后执行一次");
}, 1000);

const timer = setInterval(() => {
  console.log("每秒执行");
}, 1000);

clearInterval(timer);   // 停止
clearTimeout(timer);    // 停止 setTimeout
```


**createElement vs innerHTML**

```html
<section class="demo-block" id="js-dom-create">
  <h2 class="demo-title">createElement vs innerHTML</h2>
  <p class="demo-desc">两种方式都能生成列表；大数据量时 createElement 更可控。</p>
  <div class="js-row">
    <ul id="create-list" class="demo-list"></ul>
    <ul id="html-list" class="demo-list"></ul>
  </div>
</section>
```

<img src="demo_gallery/screenshots/js-dom-create.png" width="820" alt="3.24.4 createElement vs innerHTML">

**事件冒泡与 stopPropagation**

```html
<section class="demo-block" id="js-event-bubble">
  <h2 class="demo-title">事件冒泡与 stopPropagation</h2>
  <p class="demo-desc">点内层按钮，事件先到按钮，再冒泡到父元素；stopPropagation 可以阻止。</p>
  <div id="outer" style="padding:16px;background:#e0f2fe;border-radius:8px;">
    外层 div
    <button id="inner" class="js-btn" style="margin-left:10px;">内层按钮</button>
  </div>
  <pre class="demo-output" id="bubble-out" style="margin-top:10px;"></pre>
</section>
```

<img src="demo_gallery/screenshots/js-event-bubble.png" width="820" alt="3.24.5 事件冒泡与 stopPropagation">

**表单校验**

```html
<section class="demo-block" id="js-form">
  <h2 class="demo-title">表单校验</h2>
  <p class="demo-desc">失焦时检查输入，错误显示红框和提示，正确显示绿框。</p>
  <div class="js-row">
    <input id="email" class="js-input" type="email" value="not-an-email">
    <button id="check-btn" class="js-btn">校验</button>
  </div>
  <p id="email-msg" style="font-size:13px;margin:8px 0 0;"></p>
</section>
```

<img src="demo_gallery/screenshots/js-form.png" width="820" alt="3.24.6 表单校验">

**JS 标签页**

```html
<section class="demo-block" id="js-tabs">
  <h2 class="demo-title">JS 标签页</h2>
  <p class="demo-desc">点击按钮切换 active class，显示对应面板。</p>
  <div class="tabs-nav">
    <button class="active" data-tab="a">实时</button>
    <button data-tab="b">历史</button>
    <button data-tab="c">告警</button>
  </div>
  <div class="tab-panel active" id="panel-a">实时数据：温度 26.5 ℃</div>
  <div class="tab-panel" id="panel-b">历史数据：最近 24 小时</div>
  <div class="tab-panel" id="panel-c">告警记录：暂无</div>
</section>
```

<img src="demo_gallery/screenshots/js-tabs.png" width="820" alt="3.24.7 JS 标签页">

**JS 打开/关闭模态框**

```html
<section class="demo-block" id="js-modal">
  <h2 class="demo-title">JS 打开/关闭模态框</h2>
  <p class="demo-desc">dialog.showModal() 打开，dialog.close() 关闭。</p>
  <button id="open-modal" class="js-btn">打开模态框</button>
  <dialog class="modal" id="demo-modal">
    <h3>提示</h3>
    <p>这是一个用 JS 打开的模态框。</p>
    <div class="actions"><button id="close-modal" class="js-btn">关闭</button></div>
  </dialog>
</section>
```

<img src="demo_gallery/screenshots/js-modal.png" width="820" alt="3.24.8 JS 打开/关闭模态框">

### 3.4 网络、存储与模块


#### 3.4.1 fetch 到底是什么

把浏览器想成“顾客”，服务器想成“后厨”：

```text
顾客（浏览器） ── 点菜（请求） ──> 后厨（服务器）
顾客（浏览器） <── 上菜（响应） ── 后厨（服务器）
```

`fetch()` 就是“点菜”这个动作。它不会把菜直接端到你手上，而是先给你一张**取餐凭证**（Promise）。你可以：

- 用 `.then()` 等凭证兑现；
- 用 `await` 等凭证兑现；
- 凭证兑现后，拿到的是 `Response` 对象，再从里面取“菜”（JSON/文本/图片）。

```javascript
const response = await fetch("/api/items");
const data = await response.json();
```

这两行不是“请求两次”，而是：

1. `fetch` 发出请求，等到**响应头**回来；
2. `response.json()` 再读取**响应体**，并解析成对象。

#### 3.4.2 最小 fetch 逐行拆

```javascript
async function loadData() {              // 1
  try {                                  // 2
    const response = await fetch("/api/items"); // 3
    if (!response.ok) {                  // 4
      throw new Error(`HTTP ${response.status}`); // 5
    }
    const data = await response.json();  // 6
    console.log(data);                   // 7
  } catch (error) {                      // 8
    console.error("请求失败", error);     // 9
  }
}
```

| 行 | 代码 | 含义 | 为什么这么写 |
|---|---|---|---|
| 1 | `async function` | 声明异步函数 | 只有 `async` 函数里才能用 `await` |
| 2 | `try {` | 开始捕获异常 | 网络错误、解析错误都可能抛异常 |
| 3 | `await fetch(...)` | 发请求并等响应头 | `fetch` 返回 Promise，`await` 等它兑现 |
| 4 | `response.ok` | 判断 HTTP 状态是否 200~299 | **fetch 对 404/500 不会自动报错**，必须自己判断 |
| 5 | `throw new Error(...)` | 主动抛错 | 把 HTTP 错误转成 `catch` 能接住的异常 |
| 6 | `await response.json()` | 读取响应体并解析 JSON | 这一步也可能失败（返回的不是 JSON） |
| 7 | `console.log(data)` | 使用数据 | 这里 `data` 已经是 JS 对象，不是字符串 |
| 8 | `catch (error)` | 捕获前面任何一步的错误 | 网络失败、HTTP 错误、JSON 解析错误都会到这里 |
| 9 | `console.error(...)` | 打印错误 | 实际项目应显示在页面上或上报日志 |

三个最容易错的点：

1. **`fetch` 只在网络层失败时 reject**。服务器返回 404、500，`fetch` 本身仍然“成功”，要靠 `response.ok` 判断。
2. **`await fetch()` 只等到响应头**。大文件/慢接口的响应体还没读完，`response.json()` 才是读 body。
3. **body 只能读一次**。`response.json()` 读完，再 `response.text()` 会报 `Body has already been consumed`。

#### 3.4.3 Response 对象每个属性

```javascript
const response = await fetch("/api/items");

console.log(response.ok);          // true / false
console.log(response.status);      // 200 / 404 / 500
console.log(response.statusText);  // "OK" / "Not Found"
console.log(response.url);         // 最终请求地址（可能被重定向）
console.log(response.redirected);  // 是否发生过重定向
console.log(response.type);        // "basic" / "cors" / "opaque"
console.log(response.headers.get("content-type"));
```

| 属性 | 类型 | 含义 | 怎么用 |
|---|---|---|---|
| `ok` | boolean | 状态码是否 200~299 | 最常用的成功判断 |
| `status` | number | HTTP 状态码 | 401 跳登录、404 显示不存在、500 报错 |
| `statusText` | string | 状态码文本 | 日志/调试用 |
| `headers` | Headers | 响应头 | `get("content-type")` 判断返回类型 |
| `url` | string | 最终 URL | 重定向后想知道真实地址 |
| `redirected` | boolean | 是否重定向过 | 排查登录跳转 |
| `type` | string | 响应类型 | `cors` 表示跨域请求 |
| `body` | ReadableStream | 原始字节流 | 大文件流式处理 |
| `bodyUsed` | boolean | body 是否已被读取 | 防止重复读取 |

`headers` 也是“大小写不敏感”的：

```javascript
response.headers.get("Content-Type");
response.headers.get("content-type"); // 一样
```

#### 3.4.4 读取 body 的五种方法

```javascript
const response = await fetch("/api/items");

const data = await response.json();        // JSON -> 对象
const text = await response.text();        // 纯文本
const blob = await response.blob();        // 二进制 -> Blob（图片/文件）
const buffer = await response.arrayBuffer(); // 二进制 -> ArrayBuffer
const form = await response.formData();    // 表单数据
```

| 方法 | 返回 | 适用场景 |
|---|---|---|
| `.json()` | 对象/数组 | 接口返回 JSON |
| `.text()` | 字符串 | HTML、CSV、日志 |
| `.blob()` | Blob | 图片、音频、下载文件 |
| `.arrayBuffer()` | ArrayBuffer | 需要自己处理二进制 |
| `.formData()` | FormData | 返回表单/文件上传响应 |

只能选一个：

```javascript
const data = await response.json();
const text = await response.text(); // ❌ 报错：body 已经被读过
```

如果既想留原始文本又想解析，先 `clone()`：

```javascript
const copy = response.clone();
const data = await response.json();
const raw = await copy.text(); // 可以，因为读的是副本
```

#### 3.4.5 GET 带查询参数

错误写法（中文/空格没编码）：

```javascript
fetch("/api/search?keyword=" + keyword); // ❌ keyword 里有 & / 空格就坏
```

正确写法：

```javascript
const params = new URLSearchParams({
  keyword: "温度 传感器",
  page: "1",
  size: "10",
});

const response = await fetch(`/api/search?${params}`);
```

`URLSearchParams` 会自动把空格变 `%20`、中文变 UTF-8 编码，并处理 `&`、`=`。

等价写法：

```javascript
const url = new URL("/api/search", location.origin);
url.searchParams.set("keyword", keyword);
url.searchParams.set("page", "1");

const response = await fetch(url);
```

| 写法 | 特点 |
|---|---|
| 字符串拼接 | 简单，但必须自己 `encodeURIComponent` |
| `URLSearchParams` | 自动编码，推荐 |
| `URL` 对象 | 还能改 host/path/hash，最灵活 |

#### 3.4.6 POST JSON 逐行拆

```javascript
const response = await fetch("/api/items", {   // 1
  method: "POST",                               // 2
  headers: {                                    // 3
    "Content-Type": "application/json",          // 4
  },
  body: JSON.stringify({                        // 5
    name: "新项目",
    value: 12.5,
  }),
});

if (!response.ok) {                             // 6
  const error = await response.json();           // 7
  throw new Error(error.detail || "保存失败");   // 8
}

const saved = await response.json();            // 9
```

| 行 | 作用 | 说明 |
|---|---|---|
| 1 | 第二个参数是配置对象 | 不写默认 GET |
| 2 | `method: "POST"` | 提交数据 |
| 3 | `headers` | 告诉服务器 body 的格式 |
| 4 | `Content-Type: application/json` | 没有它，FastAPI 可能收不到 JSON |
| 5 | `JSON.stringify(...)` | **对象必须转成字符串**，否则会变成 `[object Object]` |
| 6 | 判断 HTTP 错误 | 4xx/5xx 不会自动 reject |
| 7 | 读错误响应 | FastAPI 通常返回 `{"detail": "..."}` |
| 8 | 抛出带业务信息的错误 | 给 `catch` 或页面提示 |
| 9 | 读成功响应 | 常见返回 201 + 新对象 |

对应的 FastAPI 接口：

```python
from pydantic import BaseModel

class ItemIn(BaseModel):
    name: str
    value: float

@app.post("/api/items", status_code=201)
def create_item(item: ItemIn):
    return {"id": 1, **item.model_dump()}
```

前端发送的 JSON 会按 `ItemIn` 的字段自动校验：

```json
{"name": "新项目", "value": 12.5}
```

字段缺失/类型错，FastAPI 自动返回 422，前端在 `response.json()` 里能看到 `detail`。

#### 3.4.7 fetch 第二个参数每一个属性

```javascript
await fetch("/api/items", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "x" }),
  mode: "cors",
  credentials: "include",
  cache: "no-store",
  redirect: "follow",
  referrerPolicy: "no-referrer",
  integrity: "sha384-...",
  keepalive: true,
  signal: controller.signal,
});
```

| 属性 | 可选值 | 作用 | 什么时候用 |
|---|---|---|---|
| `method` | `GET` / `POST` / `PUT` / `PATCH` / `DELETE` / `HEAD` | HTTP 方法 | 查询用 GET，新建 POST，更新 PUT/PATCH，删除 DELETE |
| `headers` | 对象 / `Headers` | 请求头 | 传 JSON、Token、语言 |
| `body` | 字符串 / FormData / Blob / URLSearchParams | 请求体 | GET/HEAD 不能带 body |
| `mode` | `cors` / `no-cors` / `same-origin` | 跨域模式 | 默认 `cors`；`no-cors` 拿不到响应内容 |
| `credentials` | `omit` / `same-origin` / `include` | 是否带 Cookie | 跨域带登录态要 `include`，后端也要配 CORS |
| `cache` | `default` / `no-store` / `reload` / `no-cache` / `force-cache` | 缓存策略 | 实时数据用 `no-store` |
| `redirect` | `follow` / `error` / `manual` | 重定向处理 | 默认 `follow`；`manual` 在浏览器里拿不到 Location |
| `referrerPolicy` | `no-referrer` / `origin` 等 | Referer 策略 | 隐私/安全 |
| `integrity` | SRI 哈希 | 校验资源没被篡改 | 引 CDN 脚本 |
| `keepalive` | boolean | 页面关闭后仍允许请求完成 | 埋点/日志上报 |
| `signal` | AbortSignal | 取消请求 | 搜索防抖、超时、组件卸载 |

`mode` 的重点：

- `cors`：正常跨域，服务器必须返回 `Access-Control-Allow-Origin`；
- `no-cors`：只能发“简单请求”，响应是 opaque，**读不到内容**；
- `same-origin`：只允许同源，跨域直接失败。

`credentials` 的重点：

```javascript
// 跨域带 Cookie
fetch("https://api.example.com/me", {
  credentials: "include",
});
```

后端必须同时允许：

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://frontend.example.com"],  # 不能写 *
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

`allow_origins=["*"]` 和 `allow_credentials=True` 不能同时用，浏览器会拒绝。

#### 3.4.8 超时与取消：AbortController

`fetch` 本身没有 `timeout` 参数，用 `AbortController`：

```javascript
const controller = new AbortController();

const timer = setTimeout(() => {
  controller.abort();                 // 到时间主动取消
}, 5000);

try {
  const response = await fetch("/api/slow", {
    signal: controller.signal,        // 把取消信号交给 fetch
  });
  const data = await response.json();
} catch (error) {
  if (error.name === "AbortError") {
    console.log("请求超时/被取消");
  } else {
    console.error(error);
  }
} finally {
  clearTimeout(timer);                // 成功/失败都清掉定时器
}
```

逐行解释：

| 代码 | 含义 |
|---|---|
| `new AbortController()` | 创建一个“取消开关” |
| `controller.signal` | 开关的信号，传给 fetch |
| `controller.abort()` | 拨动开关，fetch 立即 reject `AbortError` |
| `clearTimeout(timer)` | 请求提前结束，别让定时器继续跑 |

搜索框防抖 + 取消旧请求：

```javascript
let controller = null;

async function search(keyword) {
  if (controller) controller.abort();  // 取消上一次
  controller = new AbortController();

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(keyword)}`, {
      signal: controller.signal,
    });
    render(await response.json());
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }
}
```

#### 3.4.9 错误处理的三层

```javascript
try {
  const response = await fetch(url);          // 第 1 层：网络
  if (!response.ok) {                         // 第 2 层：HTTP
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();         // 第 3 层：解析
  return data;
} catch (error) {
  // 三层错误都会到这里
}
```

| 层 | 典型错误 | 怎么判断 |
|---|---|---|
| 网络层 | 断网、DNS 失败、CORS 拒绝 | `fetch` 直接 reject，`TypeError: Failed to fetch` |
| HTTP 层 | 404、401、500 | `response.ok === false` |
| 解析层 | 返回 HTML 但按 JSON 解析 | `response.json()` reject `SyntaxError` |

一个健壮的封装：

```javascript
async function requestJSON(url, options = {}) {
  const response = await fetch(url, options);

  const contentType = response.headers.get("content-type") || "";
  const isJSON = contentType.includes("application/json");
  const payload = isJSON ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJSON && payload.detail) ||
      (typeof payload === "string" && payload) ||
      `HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload;
}
```

#### 3.4.10 并发请求：Promise.all

串行（一个等一个，慢）：

```javascript
const status = await fetch("/api/status").then((r) => r.json());
const history = await fetch("/api/history").then((r) => r.json());
const stats = await fetch("/api/stats").then((r) => r.json());
// 总耗时 = 三个请求相加
```

并行（同时发，快）：

```javascript
const [status, history, stats] = await Promise.all([
  fetch("/api/status").then((r) => r.json()),
  fetch("/api/history").then((r) => r.json()),
  fetch("/api/stats").then((r) => r.json()),
]);
// 总耗时 ≈ 最慢的那个
```

`Promise.all` 的特点：

- 全部成功才成功；
- 任意一个失败，整体立刻 reject；
- 返回数组顺序和传入顺序一致，不是完成顺序。

如果“允许部分失败”：

```javascript
const results = await Promise.allSettled([
  fetch("/api/a"),
  fetch("/api/b"),
]);

results.forEach((item) => {
  if (item.status === "fulfilled") {
    console.log("成功", item.value);
  } else {
    console.log("失败", item.reason);
  }
});
```

#### 3.4.11 Promise 是什么：一张“外卖取餐码”

先别把 Promise 当成代码，先把它想成**外卖取餐码**。

你在手机上点了一份外卖：

```text
下单成功 -> 骑手取餐中 -> 骑手已送达
```

你拿到的是一个**取餐码**，不是外卖本身。取餐码代表“未来会有一份外卖”，这就是 Promise。

Promise 只有三种状态：

```text
pending（进行中）    骑手正在路上
  ├─ fulfilled（成功） 外卖送到了，拿到饭
  └─ rejected（失败）  商家取消/骑手摔了，拿到原因
```

两个关键规则：

1. 状态只能从 `pending` 变成 `fulfilled` 或 `rejected`，**不能反悔**；
2. `resolve` 只能调用一次，`reject` 也只能调用一次，后面的调用会被忽略。

```javascript
const order = new Promise((resolve, reject) => {  // 1
  const success = Math.random() > 0.3;            // 2

  setTimeout(() => {                              // 3
    if (success) {
      resolve({ food: "牛肉面", price: 28 });      // 4
    } else {
      reject(new Error("商家打烊了"));             // 5
    }
  }, 1000);
});
```

| 行 | 像什么 | 代码含义 |
|---|---|---|
| 1 | 你下单，拿到取餐码 | 创建 Promise，执行器函数**立刻执行** |
| 2 | 商家接不接单 | 模拟成功/失败条件 |
| 3 | 骑手路上要 1 秒 | `setTimeout` 模拟异步等待 |
| 4 | 外卖送到 | `resolve(value)` 把状态改成 fulfilled，值交给 `then` |
| 5 | 商家取消 | `reject(error)` 把状态改成 rejected，错误交给 `catch` |

拿到取餐码后，你可以安排“送到之后做什么”：

```javascript
order
  .then((value) => {                 // 外卖到了
    console.log("开吃：", value.food);
  })
  .catch((error) => {                // 没送到
    console.error("没吃上：", error.message);
  })
  .finally(() => {                   // 不管送没送到
    console.log("收拾桌子");
  });
```

用外卖比喻对应：

| Promise 写法 | 外卖比喻 |
|---|---|
| `new Promise(...)` | 下单，拿到取餐码 |
| `resolve(value)` | 骑手把外卖送到 |
| `reject(error)` | 商家取消/送错 |
| `.then(fn)` | 送到之后做什么 |
| `.catch(fn)` | 没送到怎么办 |
| `.finally(fn)` | 不管结果如何都要做的事 |

`then` 还可以“接力”：

```javascript
Promise.resolve(1)
  .then((n) => n + 1)        // 拿到 1，返回 2
  .then((n) => n * 10)       // 拿到 2，返回 20
  .then((n) => console.log(n)); // 20
```

这像：

```text
取餐码 -> 拿到外卖 -> 加个煎蛋 -> 再加杯饮料 -> 开吃
```

每一次 `then` 都返回一个**新的 Promise**，所以可以一直点下去。

如果中间任何一步抛错，后面的 `then` 会跳过，直接找最近的 `catch`：

```javascript
Promise.resolve()
  .then(() => { throw new Error("汤洒了"); })
  .then(() => console.log("不会执行"))
  .catch((e) => console.log("处理：", e.message))
  .then(() => console.log("处理完还能继续"));
```

这像：外卖洒了，后面的“加煎蛋/加饮料”都不做了，直接进入“售后处理”，处理完还可以继续做别的事。

#### 3.4.12 async / await：拿着取餐码等外卖

`async/await` 不是新东西，它只是 `then` 的“更好读版本”。

```javascript
async function eat() {
  const value = await order;   // 等外卖送到
  console.log(value.food);     // 开吃
}
```

`await order` 的意思是：

```text
我先暂停 eat 这个函数，等 order 有结果再往下走。
但我不占用浏览器，别人还能继续干活。
```

对比 `then`：

```javascript
function eat() {
  return order.then((value) => {
    console.log(value.food);
  });
}
```

两段代码做的事一样，`async/await` 更像“从上到下写代码”。

`async` 函数的返回值一定是 Promise：

```javascript
async function f() {
  return 1;
}

f().then((v) => console.log(v)); // 1
```

因为 `async` 会把返回值自动包成 `Promise.resolve(1)`。

`await` 的“暂停”到底暂停谁：

```javascript
async function demo() {
  console.log("1");
  await new Promise((r) => setTimeout(r, 1000));
  console.log("3");
}

console.log("2");
demo();
console.log("4");
```

输出：

```text
1
2
4
3
```

不是 `1 3 2 4`。因为：

1. `demo()` 执行到 `await` 就暂停 `demo` 这个函数；
2. 控制权交回主线程，继续执行外面的 `console.log("2")` 和 `"4"`；
3. 1 秒后，`demo` 从 `await` 后面继续，打印 `3`。

这就像：

```text
你：点外卖（demo 开始）
你：等外卖（await，暂停你这条线）
别人：继续聊天（主线程继续）
外卖到：你继续吃（demo 恢复）
```

`await` 的错误处理，用 `try/catch`：

```javascript
async function load() {
  try {
    const response = await fetch("/api/items");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("请求失败：", error);
    return null;
  } finally {
    hideLoading();
  }
}
```

| 代码 | 含义 |
|---|---|
| `try {` | 包住可能失败的异步操作 |
| `await fetch(...)` | 网络失败会 reject，进入 catch |
| `if (!response.ok)` | HTTP 404/500 不会自动 reject，要自己抛 |
| `await response.json()` | 解析失败也会进入 catch |
| `finally` | 不管成功失败都关 loading |

串行 vs 并行：

```javascript
// 串行：一个等一个，总耗时相加
for (const id of ids) {
  const data = await loadOne(id);
  results.push(data);
}
```

```javascript
// 并行：同时发，总耗时接近最慢的那个
const results = await Promise.all(ids.map((id) => loadOne(id)));
```

不要写：

```javascript
items.forEach(async (item) => {
  await save(item); // ❌ forEach 不会等 async 回调
});

console.log("完成"); // 会在保存完成前就打印
```

因为 `forEach` 只负责“调用”，不负责“等 Promise”。

正确写法：

```javascript
for (const item of items) {
  await save(item); // ✅ 真串行
}
```

或者：

```javascript
await Promise.all(items.map((item) => save(item))); // ✅ 真并行
```

#### 3.4.13 Promise 组合器

有时候你一次点了好几家外卖：

- `Promise.all`：三家都送到才开饭，一家取消就都不吃；
- `Promise.allSettled`：不管送到没送到，最后都汇报结果；
- `Promise.race`：谁先到先吃谁；
- `Promise.any`：只要有一家送到就行。

| 方法 | 成功条件 | 失败条件 | 返回值 | 常用场景 |
|---|---|---|---|---|
| `Promise.all` | 全部成功 | 任意一个失败 | 结果数组 | 一起加载多个接口 |
| `Promise.allSettled` | 全部结束 | 不会失败 | `{status, value/reason}` 数组 | 允许部分失败 |
| `Promise.race` | 第一个结束 | 第一个失败 | 第一个结果 | 超时竞速 |
| `Promise.any` | 任意一个成功 | 全部失败 | 第一个成功值 | 多个镜像源 |

`Promise.race` 做超时：

```javascript
function timeout(ms) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error("超时")), ms);
  });
}

const data = await Promise.race([
  fetch("/api/slow").then((r) => r.json()),
  timeout(3000),
]);
```

`Promise.any` 做多源：

```javascript
const data = await Promise.any([
  fetch("https://cdn1.example.com/data.json").then((r) => r.json()),
  fetch("https://cdn2.example.com/data.json").then((r) => r.json()),
]);
```

#### 3.4.14 常见坑

| 坑 | 错误写法 | 正确写法 |
|---|---|---|
| 忘记 `await` | `const data = fetch(url);` | `const data = await fetch(url);` |
| 不判断 HTTP | `const data = await response.json();` | 先 `if (!response.ok)` |
| body 读两次 | `json()` 后再 `text()` | 先 `clone()` |
| POST 没带 Content-Type | `body: {...}` | `JSON.stringify` + `Content-Type` |
| 对象没转字符串 | `body: {a:1}` | `body: JSON.stringify({a:1})` |
| 跨域没配 CORS | 前端一直 Failed to fetch | 后端 `CORSMiddleware` |
| Cookie 没带 | `credentials` 默认 same-origin | 跨域写 `include` |
| `forEach` 里 `await` | `items.forEach(async ...)` | `for...of` 或 `Promise.all` |

**对应代码（结构）：**

```html
<h2 class="demo-title">fetch 请求本地 JSON</h2>
<p class="demo-desc">从同目录 data.json 读取数据，解析后渲染表格。</p>
<table class="demo-table">
  <thead><tr><th>设备</th><th>数值</th><th>单位</th></tr></thead>
  <tbody id="fetch-body"><tr><td colspan="3">加载中…</td></tr></tbody>
</table>
```

**对应脚本：**

```javascript
async function loadDevices() {
  const body = document.getElementById("fetch-body");
  try {
    const response = await fetch("data.json");
    const data = await response.json();
    body.innerHTML = data.devices.map((item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.value}</td>
        <td>${item.unit}</td>
      </tr>
    `).join("");
  } catch (error) {
    body.innerHTML = `<tr><td colspan="3">加载失败：${error.message}</td></tr>`;
  }
}

loadDevices();
```

**运行效果：** fetch 读取 data.json 后渲染表格

<img src="demo_gallery/screenshots/js-fetch.png" width="760" alt="fetch 读取 data.json 后渲染表格">

**localStorage / sessionStorage**

```javascript
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme"));  // "dark"
localStorage.removeItem("theme");
localStorage.clear();
```

- `localStorage`：关闭浏览器后仍在；
- `sessionStorage`：关闭标签页就清空；
- 只能存字符串，对象要 `JSON.stringify` / `JSON.parse`。

```javascript
localStorage.setItem("user", JSON.stringify({ name: "张三" }));
const user = JSON.parse(localStorage.getItem("user"));
```

**对应代码（结构）：**

```html
<h2 class="demo-title">localStorage 本地存储</h2>
  <p class="demo-desc">写入一个对象，再读出来；关闭浏览器后仍然存在。</p>
  <pre class="demo-output" id="storage-output"></pre>
```

**对应脚本：**

```javascript
const user = { name: "张三", role: "工程师" };
localStorage.setItem("demo-user", JSON.stringify(user));

const saved = JSON.parse(localStorage.getItem("demo-user"));
document.getElementById("storage-output").textContent =
  `localStorage 中保存的内容：\n${JSON.stringify(saved, null, 2)}`;
```

**运行效果：** localStorage 保存并读回对象

<img src="demo_gallery/screenshots/js-storage.png" width="760" alt="localStorage 保存并读回对象">


**模块**

```javascript
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14;

// main.js
import { add, PI } from "./math.js";
console.log(add(1, 2));
```

在 HTML 里：

```html
<script type="module" src="/static/js/main.js"></script>
```

模块有独立作用域，不会污染全局。


**输入防抖 debounce**

```html
<section class="demo-block" id="js-debounce">
  <h2 class="demo-title">输入防抖 debounce</h2>
  <p class="demo-desc">停止输入 300ms 后才执行搜索，避免每敲一个字都请求。</p>
  <input id="search" class="js-input" placeholder="输入关键字">
  <pre class="demo-output" id="debounce-out" style="margin-top:10px;"></pre>
</section>
```

<img src="demo_gallery/screenshots/js-debounce.png" width="820" alt="3.24.9 输入防抖 debounce">

**Promise 实战：模拟请求**

```html
<section class="demo-block" id="js-promise">
  <h2 class="demo-title">Promise / async / await</h2>
  <p class="demo-desc">模拟一个 500ms 的异步请求，await 拿到结果后再更新页面。</p>
  <pre class="demo-output" id="promise-out"></pre>
</section>
```

```javascript
function fakeRequest() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ temperature: 26.5, pressure: 1.2 });
    }, 500);
  });
}

async function load() {
  const out = document.getElementById("promise-out");
  out.textContent = "请求中…";

  const data = await fakeRequest();

  out.textContent =
    `请求完成：\n` +
    `温度 = ${data.temperature} ℃\n` +
    `压力 = ${data.pressure} MPa`;
}

load();
```

<img src="demo_gallery/screenshots/js-promise.png" width="820" alt="3.6.10 Promise / async / await">

### 3.5 完整示例与常见错误


**完整例子：待办清单**

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>待办清单</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 40px 16px;
      background: #f1f5f9;
      color: #0f172a;
      font-family: "Microsoft YaHei", system-ui, sans-serif;
    }
    .app {
      max-width: 520px;
      margin: 0 auto;
      padding: 24px;
      background: #fff;
      border-radius: 14px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, .08);
    }
    form { display: flex; gap: 8px; margin: 16px 0; }
    input {
      flex: 1;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 15px;
    }
    button {
      padding: 10px 18px;
      color: #fff;
      background: #0f766e;
      border: 0;
      border-radius: 8px;
      cursor: pointer;
    }
    li {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #e2e8f0;
      list-style: none;
    }
    li.done span { color: #94a3b8; text-decoration: line-through; }
  </style>
</head>
<body>
  <div class="app">
    <h1>待办清单</h1>
    <p id="count">共 0 条，未完成 0 条</p>

    <form id="todo-form">
      <input id="todo-input" placeholder="输入待办，回车添加" required>
      <button type="submit">添加</button>
    </form>

    <ul id="todo-list"></ul>
  </div>

  <script>
    // 1. 取元素
    const form = document.getElementById("todo-form");
    const input = document.getElementById("todo-input");
    const list = document.getElementById("todo-list");
    const count = document.getElementById("count");

    // 2. 数据（从 localStorage 读，没有就是空数组）
    let todos = JSON.parse(localStorage.getItem("todos") || "[]");

    // 3. 渲染
    function render() {
      list.innerHTML = todos.map((todo, index) => `
        <li class="${todo.done ? "done" : ""}" data-index="${index}">
          <span>${todo.text}</span>
          <button class="toggle" data-index="${index}">
            ${todo.done ? "撤销" : "完成"}
          </button>
        </li>
      `).join("");

      const undone = todos.filter((todo) => !todo.done).length;
      count.textContent = `共 ${todos.length} 条，未完成 ${undone} 条`;
      localStorage.setItem("todos", JSON.stringify(todos));
    }

    // 4. 添加
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      todos.push({ text, done: false });
      input.value = "";
      render();
    });

    // 5. 事件委托：处理“完成/撤销”
    list.addEventListener("click", (event) => {
      if (!event.target.classList.contains("toggle")) return;
      const index = Number(event.target.dataset.index);
      todos[index].done = !todos[index].done;
      render();
    });

    // 6. 首次渲染
    render();
  </script>
</body>
</html>
```

这个例子覆盖了：变量、数组、对象、函数、`map`/`filter`、DOM、事件委托、`dataset`、`localStorage`、模板字符串。


**常见错误**

| 报错 | 原因 | 解决 |
|---|---|---|
| `Cannot read properties of null` | 元素没找到 | 检查 id、脚本位置 |
| `is not a function` | 方法名拼错 | 看报错行号 |
| `Unexpected token '<'` | 把 HTML 当 JSON | 检查接口路径/404 |
| `Failed to fetch` | 后端没启动/跨域 | 看 Network |
| `x is not defined` | 变量未声明 | 先 `let/const` |
| 点击没反应 | 事件没绑/JS 报错 | Console 看错误 |
| `this` 是 undefined | 箭头函数没有 this | 用普通函数或保存 `this` |

---


### 3.6 综合脚本：把前面的例子串起来

上面的字符串、数组、DOM、事件、标签页、模态框、防抖、Promise 已经分散到 3.1 ~ 3.4；这一节保留一份完整脚本，方便整体运行和对照。

#### 3.6.0 完整脚本

**完整脚本**

下面这段脚本驱动了本节所有示例（`demo_gallery/js_advanced.html`）。

```javascript
// 1. 字符串
  const s = "  Hello-World  ";
  document.getElementById("string-out").textContent =
    `原始: "${s}"\n` +
    `trim(): "${s.trim()}"\n` +
    `slice(2,7): "${s.trim().slice(2,7)}"\n` +
    `replace("-", " "): "${s.trim().replace("-", " ")}"\n` +
    `split("-"): ${JSON.stringify(s.trim().split("-"))}\n` +
    `includes("World"): ${s.includes("World")}\n` +
    `padStart(15, "*"): "${s.trim().padStart(15, "*")}"`;

  // 2. 数组
  const nums = [5, 2, 9, 1, 7];
  document.getElementById("array-adv-out").textContent =
    `原始: [${nums}]\n` +
    `sort((a,b)=>a-b): [${[...nums].sort((a,b)=>a-b)}]\n` +
    `find(n => n > 6): ${nums.find(n => n > 6)}\n` +
    `some(n => n > 8): ${nums.some(n => n > 8)}\n` +
    `every(n => n > 0): ${nums.every(n => n > 0)}\n` +
    `flat: ${JSON.stringify([[1,2],[3,4]].flat())}\n` +
    `join("+"): "${nums.join("+")}"`;

  // 3. 对象
  const user = { name: "张三", age: 18, role: "工程师" };
  const { name, ...rest } = user;
  document.getElementById("object-out").textContent =
    `keys: ${JSON.stringify(Object.keys(user))}\n` +
    `values: ${JSON.stringify(Object.values(user))}\n` +
    `entries: ${JSON.stringify(Object.entries(user))}\n` +
    `解构 name: ${name}\n` +
    `剩余 rest: ${JSON.stringify(rest)}\n` +
    `展开: ${JSON.stringify({ ...user, city: "北京" })}`;

  // 4. DOM
  const createList = document.getElementById("create-list");
  ["温度", "压力", "转速"].forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    createList.appendChild(li);
  });
  document.getElementById("html-list").innerHTML =
    ["温度", "压力", "转速"].map((text) => `<li>${text}</li>`).join("");

  // 5. 事件冒泡
  const bubbleOut = document.getElementById("bubble-out");
  const logs = [];
  document.getElementById("outer").addEventListener("click", () => {
    logs.push("outer 收到 click");
    bubbleOut.textContent = logs.join("\n");
  });
  document.getElementById("inner").addEventListener("click", (event) => {
    logs.push("inner 收到 click");
    event.stopPropagation();   // 阻止冒泡
    bubbleOut.textContent = logs.join("\n") + "\n（已 stopPropagation，outer 不会收到）";
  });
  document.getElementById("inner").click();

  // 6. 表单校验
  const email = document.getElementById("email");
  const msg = document.getElementById("email-msg");
  function validateEmail() {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
    email.style.borderColor = ok ? "#16a34a" : "#dc2626";
    msg.style.color = ok ? "#16a34a" : "#dc2626";
    msg.textContent = ok ? "格式正确" : "邮箱格式不正确";
  }
  document.getElementById("check-btn").addEventListener("click", validateEmail);
  validateEmail();

  // 7. 标签页
  document.querySelectorAll(".tabs-nav button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tabs-nav button").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      button.classList.add("active");
      document.getElementById("panel-" + button.dataset.tab).classList.add("active");
    });
  });

  // 8. 模态框
  const modal = document.getElementById("demo-modal");
  document.getElementById("open-modal").addEventListener("click", () => modal.showModal());
  document.getElementById("close-modal").addEventListener("click", () => modal.close());

  // 9. 防抖
  const search = document.getElementById("search");
  const debounceOut = document.getElementById("debounce-out");
  let timer = null;
  search.addEventListener("input", () => {
    clearTimeout(timer);
    debounceOut.textContent = `输入中…（${search.value}）`;
    timer = setTimeout(() => {
      debounceOut.textContent = `搜索：${search.value}`;
    }, 300);
  });
  search.value = "温度";
  search.dispatchEvent(new Event("input"));
  setTimeout(() => {
    debounceOut.textContent = `搜索：${search.value}`;
  }, 400);

  // 10. Promise
  function fakeRequest() {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ temperature: 26.5, pressure: 1.2 }), 500);
    });
  }
  async function load() {
    const out = document.getElementById("promise-out");
    out.textContent = "请求中…";
    const data = await fakeRequest();
    out.textContent = `请求完成：\n温度 = ${data.temperature} ℃\n压力 = ${data.pressure} MPa`;
  }
  load();
```


---

---

---

## 第 4 章 ECharts 数据可视化

> 这一章放在 JavaScript 和 JSON 之间：
>
> - 前面 JavaScript 已经会让页面“动起来”；
> - 这一章让页面把数据“画出来”；
> - 后面 JSON / FastAPI 再把真实数据送进图表。
>
> ECharts 不是 Python 库，它是**浏览器里的 JavaScript 图表库**。后端只负责把数据变成 JSON，前端用 ECharts 把 JSON 画成图。

### 4.1 ECharts 是什么

ECharts 是 Apache 开源的 JavaScript 可视化库，核心用法只有三步：

```text
1. 页面里放一个有宽高的 div
2. echarts.init(div) 得到图表对象
3. chart.setOption({ ... }) 传入配置
```

它和 matplotlib 的区别：

| 对比项 | matplotlib | ECharts |
|---|---|---|
| 运行位置 | Python 后端 | 浏览器前端 |
| 输出 | PNG / SVG 图片 | Canvas / SVG 可交互图表 |
| 数据 | Python list / DataFrame | JSON / JavaScript 数组 |
| 交互 | 基本没有 | 悬停、缩放、图例开关、导出图片 |
| 适合 | 报告、邮件、静态导出 | 网页大屏、监控面板、实时刷新 |
| 本项目 | `/chart.png` 接口 | `/studio` 动态图表 |

本章的示例文件：

```text
demo_gallery/
├── echarts_demo.html   ECharts 示例页面
├── echarts.min.js      ECharts 本地库
└── screenshots/
    ├── echarts-line.png
    ├── echarts-bar.png
    ├── echarts-pie.png
    └── echarts-scatter.png
```

### 4.2 引入 ECharts

#### 方式一：本地文件（推荐，离线也能用）

把 `echarts.min.js` 放在项目的 `static/js/` 下：

```text
opc_web_platform/
└── static/
    └── js/
        └── echarts.min.js
```

HTML 里按顺序引入：

```html
<!-- 先引入 ECharts 库 -->
<script src="/static/js/echarts.min.js"></script>

<!-- 再引入自己的图表代码，defer 保证 DOM 已经解析 -->
<script src="/static/js/studio.js" defer></script>
```

`echarts.min.js` 必须放在自己的脚本**前面**，否则会报：

```text
Uncaught ReferenceError: echarts is not defined
```

#### 方式二：CDN

```html
<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>
```

优点是不用下载文件；缺点是断网、CDN 被墙时图表全部空白。正式项目更推荐本地文件。

### 4.3 最小例子：一个折线图

先看最小可运行结构。

#### HTML

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>ECharts 最小例子</title>
  <!-- 1. 引入库 -->
  <script src="echarts.min.js"></script>
  <style>
    /* 2. 容器必须有宽高，否则图表高度为 0，看不见 */
    #chart {
      width: 720px;
      height: 320px;
    }
  </style>
</head>
<body>
  <!-- 3. 给 ECharts 一个容器 -->
  <div id="chart"></div>

  <script>
    // 4. 初始化：把 div 变成 ECharts 实例
    const chart = echarts.init(document.getElementById("chart"));

    // 5. 配置：x 轴、y 轴、数据系列
    chart.setOption({
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        data: ["08:00", "09:00", "10:00", "11:00", "12:00"]
      },
      yAxis: { type: "value" },
      series: [{
        name: "温度",
        type: "line",
        data: [24.2, 25.1, 26.8, 28.4, 29.1]
      }]
    });
  </script>
</body>
</html>
```

#### 逐行解释

| 代码 | 作用 |
|---|---|
| `echarts.init(div)` | 在容器里创建画布，返回图表实例 |
| `setOption({...})` | 一次性传入整套配置 |
| `xAxis.type = "category"` | x 轴是离散分类（时间点、设备名） |
| `xAxis.data` | x 轴刻度文字 |
| `yAxis.type = "value"` | y 轴是连续数值 |
| `series[].type = "line"` | 画折线图 |
| `series[].data` | 与 x 轴一一对应的数值 |

#### 最容易错的两点

```css
/* 错：没有高度，图表高度 0，看起来像没渲染 */
#chart { width: 100%; }

/* 对：宽高都要有 */
#chart { width: 100%; height: 320px; }
```

```html
<!-- 错：脚本在 div 前面，document.getElementById 拿到 null -->
<script>echarts.init(document.getElementById("chart"));</script>
<div id="chart"></div>

<!-- 对：脚本放到 div 后面，或用 DOMContentLoaded -->
<div id="chart"></div>
<script>echarts.init(document.getElementById("chart"));</script>
```

### 4.4 option 的五个核心部分

ECharts 的所有图表都围绕 `option`。先记住五个最常用的键：

```js
const option = {
  title:   { text: "标题" },          // 图表标题
  tooltip: { trigger: "axis" },       // 鼠标悬停提示
  legend:  { data: ["温度"] },         // 图例，可点击隐藏系列
  grid:    { left: 50, right: 20 },   // 绘图区边距
  xAxis:   { type: "category", data: [] },
  yAxis:   { type: "value" },
  series:  [{ name: "温度", type: "line", data: [] }]
};
```

| 键 | 作用 | 常见值 |
|---|---|---|
| `title` | 标题 | `text`、`subtext`、`left` |
| `tooltip` | 悬停提示 | `trigger: "axis"` / `"item"` |
| `legend` | 图例 | `data: ["A", "B"]` |
| `grid` | 绘图区边距 | `left/right/top/bottom` |
| `xAxis` | x 轴 | `type: "category"` / `"value"` / `"time"` |
| `yAxis` | y 轴 | `type: "value"` |
| `series` | 数据系列 | `type: "line"` / `"bar"` / `"pie"` / `"scatter"` |

记住一句话：

```text
xAxis / yAxis 管坐标轴，series 管数据，type 管图形。
```

#### title：标题的常用属性

`title` 不只是“一行字”，它可以控制主标题、副标题、位置、字体、边框、背景、阴影。

```js
title: {
  show: true,
  text: "设备温度趋势",
  subtext: "2026-11-16 · A 线",
  left: "center",
  top: 8,
  textAlign: "center",
  itemGap: 6,
  textStyle: {
    color: "#0f766e",
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Microsoft YaHei",
    fontStyle: "normal",
    lineHeight: 24
  },
  subtextStyle: {
    color: "#94a3b8",
    fontSize: 11
  },
  backgroundColor: "#f8fafc",
  borderColor: "#dbe3ef",
  borderWidth: 1,
  borderRadius: 6,
  padding: [6, 12],
  shadowBlur: 4,
  shadowColor: "rgba(15,23,42,.12)"
}
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `show` | 是否显示 | `true` / `false` |
| `text` | 主标题 | 任意字符串 |
| `subtext` | 副标题 | 任意字符串 |
| `left` | 水平位置 | `0`、`"center"`、`"20%"`、`"right"` |
| `top` | 垂直位置 | `0`、`12`、`"10%"` |
| `right` / `bottom` | 从右/下定位 | 数字或百分比 |
| `textAlign` | 文字对齐 | `"auto"` / `"left"` / `"center"` / `"right"` |
| `itemGap` | 主标题和副标题间距 | 数字，单位 px |
| `padding` | 内边距 | `5` 或 `[上,右,下,左]` |
| `textStyle` | 主标题样式 | `color`、`fontSize`、`fontWeight`、`fontFamily` |
| `subtextStyle` | 副标题样式 | 同上 |
| `backgroundColor` | 标题背景色 | `"#fff"`、`"rgba(...)"` |
| `borderColor` / `borderWidth` | 边框 | 颜色 / 数字 |
| `borderRadius` | 圆角 | 数字 |
| `shadowBlur` / `shadowColor` | 阴影 | 数字 / 颜色 |
| `triggerEvent` | 是否响应鼠标事件 | `true` / `false` |
| `link` / `sublink` | 点击跳转 | URL |

#### 不同 title 的差别

默认：

```js
title: { text: "设备温度趋势" }
```

- 标题在左上角；
- 没有副标题；
- 没有背景和边框。

自定义：

```js
title: {
  text: "设备温度趋势",
  subtext: "2026-11-16 · A 线",
  left: "center",
  top: 4,
  textStyle: { color: "#0f766e", fontSize: 14 },
  subtextStyle: { color: "#94a3b8", fontSize: 10 },
  backgroundColor: "#f8fafc",
  borderColor: "#dbe3ef",
  borderWidth: 1,
  padding: [4, 10]
}
```

- 标题居中；
- 多了一行灰色副标题；
- 有浅色背景和边框。

<img src="demo_gallery/screenshots/echarts-options-title.png" width="840" alt="title 默认与自定义对比">

<img src="demo_gallery/screenshots/echarts-props-title.png" width="840" alt="title 每个属性单独对比">

#### title 选择建议

| 场景 | 建议 |
|---|---|
| 单张图 | `text` + `left: "center"` |
| 需要说明时间/数据源 | 加 `subtext` |
| 图表嵌在卡片里 | 用 `textStyle`，不要加太多边框 |
| 大屏展示 | 字号 18~24，`fontWeight: "bold"` |
| 标题很长 | 用 `textStyle.width` 或换成副标题 |

#### grid 和坐标轴：边距、标签旋转、刻度

`grid` 控制绘图区在容器里的位置；`xAxis` / `yAxis` 控制坐标轴。

```js
grid: {
  left: 48,
  right: 20,
  top: 40,
  bottom: 48,
  containLabel: true
}
```

| 属性 | 作用 |
|---|---|
| `left` / `right` | 左右边距 |
| `top` / `bottom` | 上下边距 |
| `containLabel` | 让边距把坐标轴标签也算进去，防止标签被裁掉 |
| `backgroundColor` | 绘图区背景 |
| `borderWidth` / `borderColor` | 绘图区边框 |

坐标轴常用属性：

```js
xAxis: {
  type: "category",          // "category" / "value" / "time" / "log"
  data: ["设备一", "设备二", "设备三"],
  boundaryGap: true,         // 分类轴两端是否留白
  name: "设备",
  nameLocation: "middle",
  axisLabel: {
    rotate: 45,
    interval: 0,
    fontSize: 11,
    color: "#64748b"
  },
  axisTick: { show: true },
  splitLine: { show: false }
}
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `type` | 轴类型 | `"category"` / `"value"` / `"time"` / `"log"` |
| `data` | 分类数据 | 字符串数组 |
| `boundaryGap` | 两端留白 | `true` / `false` |
| `name` | 轴名称 | 字符串 |
| `min` / `max` | 固定范围 | 数字 |
| `inverse` | 反向 | `true` / `false` |
| `axisLabel.rotate` | 标签旋转 | `0` / `30` / `45` / `90` |
| `axisLabel.interval` | 标签间隔 | `0` 表示全部显示 |
| `axisTick.show` | 是否显示刻度 | `true` / `false` |
| `splitLine.show` | 是否显示网格线 | `true` / `false` |

<img src="demo_gallery/screenshots/echarts-options-axis.png" width="840" alt="坐标轴标签默认与旋转对比">

<img src="demo_gallery/screenshots/echarts-props-grid.png" width="840" alt="grid 与坐标轴属性对比">

差别：

- 默认 `rotate: 0`：标签横向排，名字长了会挤在一起；
- `rotate: 45`：标签斜着排，适合长分类名；
- `containLabel: true`：底部会自动留出标签空间，避免被裁掉。

---

### 4.5 折线图：趋势

折线图适合时间序列，比如温度、压力、速度。

```js
const chart = echarts.init(document.getElementById("chart-line"));

chart.setOption({
  // 悬浮到某个时间点，显示这一列所有系列
  tooltip: { trigger: "axis" },

  // 绘图区留白：左 44，右 20，上 24，下 36
  grid: { left: 44, right: 20, top: 24, bottom: 36 },

  xAxis: {
    type: "category",
    boundaryGap: false,          // 折线从 y 轴开始，不留空隙
    data: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"]
  },

  yAxis: {
    type: "value",
    name: "℃",
    splitLine: { lineStyle: { color: "#eef2f7" } }
  },

  series: [{
    name: "温度",
    type: "line",
    smooth: true,                // 平滑曲线
    showSymbol: false,           // 不显示每个数据点的小圆点
    data: [24.2, 25.1, 26.8, 28.4, 29.1, 28.2, 27.5],
    lineStyle: { width: 2 },
    areaStyle: { color: "rgba(15,118,110,.10)" }  // 线下淡色面积
  }]
});
```

<img src="demo_gallery/screenshots/echarts-line.png" width="820" alt="ECharts 折线图">

常用属性：

| 属性 | 作用 |
|---|---|
| `smooth: true` | 曲线平滑 |
| `showSymbol: false` | 隐藏数据点 |
| `areaStyle` | 折线下方填充 |
| `stack: "总量"` | 多条线堆叠 |
| `connectNulls: true` | 跳过 null 继续连线 |
| `step: "middle"` | 阶梯线 |

#### 折线的几种写法：普通 / 平滑 / 阶梯 / 面积

同一组数据，改 `series` 的属性就能得到不同的折线效果。

```js
series: [{
  name: "温度",
  type: "line",
  smooth: true,
  step: false,
  showSymbol: false,
  connectNulls: true,
  data: [22, 24, 23, 26, 28, 27],
  lineStyle: {
    width: 2,
    type: "solid"
  },
  areaStyle: {
    opacity: 0.18
  }
}]
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `smooth` | 平滑曲线 | `true` / `false` / `0~1` |
| `step` | 阶梯线 | `false` / `"start"` / `"middle"` / `"end"` |
| `areaStyle` | 线下面积 | `{}` 或 `{ opacity: 0.2 }` |
| `stack` | 多条线堆叠 | 相同字符串，如 `"总量"` |
| `connectNulls` | 跳过 null 连线 | `true` / `false` |
| `showSymbol` | 是否显示数据点 | `true` / `false` |
| `symbol` | 数据点形状 | `"circle"` / `"rect"` / `"triangle"` |
| `symbolSize` | 数据点大小 | 数字 |
| `lineStyle.width` | 线宽 | 数字 |
| `lineStyle.type` | 线型 | `"solid"` / `"dashed"` / `"dotted"` |

<img src="demo_gallery/screenshots/echarts-options-line.png" width="840" alt="line 普通平滑阶梯面积对比">

<img src="demo_gallery/screenshots/echarts-props-line.png" width="840" alt="line 每个属性单独对比">

| 写法 | 效果 | 适合 |
|---|---|---|
| 默认 | 直线连接数据点 | 精确展示每个点 |
| `smooth: true` | 曲线 | 趋势展示 |
| `step: "middle"` | 阶梯 | 状态变化、离散时间 |
| `areaStyle` | 线下面积 | 强调累计量/体量 |
| `stack` | 多条线叠在一起 | 总量构成 |

---

### 4.6 柱状图：对比

柱状图适合比较不同类别，比如不同设备的温度、不同班次的产量。

```js
const chart = echarts.init(document.getElementById("chart-bar"));

chart.setOption({
  color: ["#0f766e", "#2563eb"],
  tooltip: { trigger: "axis" },

  // 图例放在右上角
  legend: { top: 2, right: 8, itemWidth: 10, itemHeight: 10 },

  grid: { left: 44, right: 20, top: 34, bottom: 36 },

  xAxis: {
    type: "category",
    data: ["温度", "压力", "转速", "振动"]
  },

  yAxis: {
    type: "value",
    splitLine: { lineStyle: { color: "#eef2f7" } }
  },

  series: [
    {
      name: "A 线",
      type: "bar",
      barWidth: 22,
      data: [26.5, 1.2, 1500, 2.1]
    },
    {
      name: "B 线",
      type: "bar",
      barWidth: 22,
      data: [25.8, 1.1, 1420, 1.8]
    }
  ]
});
```

<img src="demo_gallery/screenshots/echarts-bar.png" width="820" alt="ECharts 柱状图">

柱状图常用变体：

```js
// 横向柱状图：交换 xAxis / yAxis 的类型
xAxis: { type: "value" },
yAxis: { type: "category", data: ["温度", "压力"] }

// 堆叠柱状图：每条 series 加同一个 stack
series: [
  { name: "A", type: "bar", stack: "总量", data: [10, 20] },
  { name: "B", type: "bar", stack: "总量", data: [5, 8] }
]

// 显示数值标签
series: [{ type: "bar", label: { show: true, position: "top" } }]
```

#### 柱状图的方向、分组与堆叠

柱状图的方向由坐标轴决定：

```js
// 竖向
xAxis: { type: "category", data: ["A", "B", "C"] }
yAxis: { type: "value" }

// 横向
xAxis: { type: "value" }
yAxis: { type: "category", data: ["A", "B", "C"] }
```

常用属性：

```js
series: [{
  name: "温度",
  type: "bar",
  barWidth: 18,
  barMaxWidth: 30,
  barGap: "30%",
  barCategoryGap: "20%",
  stack: "总量",
  label: {
    show: true,
    position: "top"
  },
  itemStyle: {
    borderRadius: [4, 4, 0, 0]
  },
  data: [24, 26, 23]
}]
```

| 属性 | 作用 |
|---|---|
| `barWidth` | 单根柱子宽度 |
| `barMaxWidth` | 最大宽度 |
| `barGap` | 多系列之间的间距 |
| `barCategoryGap` | 类目之间的间距 |
| `stack` | 相同值的系列堆叠 |
| `label.show` | 是否显示数值 |
| `label.position` | `"top"` / `"inside"` / `"right"` |
| `itemStyle.borderRadius` | 柱子圆角 |

<img src="demo_gallery/screenshots/echarts-options-bar.png" width="840" alt="bar 竖向横向分组堆叠对比">

<img src="demo_gallery/screenshots/echarts-props-bar.png" width="840" alt="bar 每个属性单独对比">

| 写法 | 效果 |
|---|---|
| 竖向 | 类别在 x 轴，数值在 y 轴 |
| 横向 | 类别在 y 轴，数值在 x 轴 |
| 分组 | 多条 series，不写 `stack` |
| 堆叠 | 多条 series 写同一个 `stack` |

---

### 4.7 饼图：占比

饼图适合“一个整体拆成几块”的占比，不适合比较精确数值。

```js
const chart = echarts.init(document.getElementById("chart-pie"));

chart.setOption({
  color: ["#0f766e", "#2563eb", "#f59e0b", "#64748b"],

  // 饼图用 item，鼠标悬停到哪一块就显示哪一块
  tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },

  legend: { bottom: 0, itemWidth: 10, itemHeight: 10 },

  series: [{
    name: "告警来源",
    type: "pie",

    // 内外半径：做成环形图；只写一个数就是实心饼
    radius: ["42%", "68%"],
    center: ["50%", "45%"],

    itemStyle: { borderColor: "#fff", borderWidth: 2 },
    label: { formatter: "{b}\n{d}%" },

    data: [
      { value: 42, name: "温度" },
      { value: 28, name: "压力" },
      { value: 18, name: "振动" },
      { value: 12, name: "其他" }
    ]
  }]
});
```

<img src="demo_gallery/screenshots/echarts-pie.png" width="820" alt="ECharts 饼图">

饼图常用属性：

| 属性 | 作用 |
|---|---|
| `radius` | 半径；数组 `["内", "外"]` 做环形 |
| `center` | 圆心位置 |
| `roseType: "radius"` | 南丁格尔玫瑰图 |
| `label.formatter` | 标签格式，`{b}` 名称，`{c}` 值，`{d}` 百分比 |
| `emphasis.scale` | 悬停时放大 |

#### 饼图的三种形态：饼图 / 环形 / 玫瑰

```js
series: [{
  name: "告警来源",
  type: "pie",
  radius: ["42%", "68%"],
  center: ["50%", "45%"],
  roseType: false,
  avoidLabelOverlap: true,
  label: {
    show: true,
    formatter: "{b}\n{d}%"
  },
  labelLine: {
    show: true,
    length: 12,
    length2: 8
  },
  itemStyle: {
    borderColor: "#fff",
    borderWidth: 2
  },
  data: [
    { name: "温度", value: 42 },
    { name: "压力", value: 28 },
    { name: "振动", value: 18 },
    { name: "其他", value: 12 }
  ]
}]
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `radius` | 半径 | `"60%"` 或 `["40%", "70%"]` |
| `center` | 圆心位置 | `["50%", "50%"]` |
| `roseType` | 玫瑰图 | `false` / `"radius"` / `"area"` |
| `avoidLabelOverlap` | 避免标签重叠 | `true` / `false` |
| `stillShowZeroSum` | 全为 0 时是否显示 | `true` / `false` |
| `label.formatter` | 标签格式 | `{b}` 名称、`{c}` 值、`{d}` 百分比 |
| `labelLine.length` | 引导线第一段 | 数字 |
| `labelLine.length2` | 引导线第二段 | 数字 |
| `itemStyle.borderWidth` | 扇形间隔 | 数字 |
| `emphasis.scale` | 悬停放大 | `true` / `false` |

<img src="demo_gallery/screenshots/echarts-options-pie.png" width="840" alt="pie 饼图环形玫瑰图对比">

<img src="demo_gallery/screenshots/echarts-props-pie.png" width="840" alt="pie 每个属性单独对比">

| 写法 | 效果 |
|---|---|
| `radius: "60%"` | 实心饼图 |
| `radius: ["42%", "68%"]` | 环形图 |
| `roseType: "radius"` | 半径随数值变化的玫瑰图 |
| `label.formatter: "{b}\n{d}%"` | 显示名称和百分比 |

---

### 4.8 散点图：两个变量的关系

散点图适合看相关性，比如温度与压力、电压与电流。

```js
const chart = echarts.init(document.getElementById("chart-scatter"));

chart.setOption({
  tooltip: { formatter: "温度 {c}" },

  grid: { left: 48, right: 20, top: 24, bottom: 40 },

  xAxis: {
    type: "value",
    name: "温度 / ℃",
    splitLine: { lineStyle: { color: "#eef2f7" } }
  },

  yAxis: {
    type: "value",
    name: "压力 / MPa",
    splitLine: { lineStyle: { color: "#eef2f7" } }
  },

  series: [{
    type: "scatter",
    symbolSize: 10,
    data: [
      [24.2, 1.10], [25.1, 1.14], [26.8, 1.18], [28.4, 1.22],
      [29.1, 1.25], [28.2, 1.21], [27.5, 1.19], [26.2, 1.16]
    ]
  }]
});
```

<img src="demo_gallery/screenshots/echarts-scatter.png" width="820" alt="ECharts 散点图">

散点大小/颜色映射：

```js
series: [{
  type: "scatter",
  data: [
    [24.2, 1.10, 12],   // [x, y, 第三个值]
    [25.1, 1.14, 20]
  ],
  symbolSize: (data) => data[2],  // 第三个值决定大小
  itemStyle: {
    color: (params) => params.data[2] > 15 ? "#dc2626" : "#0f766e"
  }
}]
```

### 4.9 动态数据：从 FastAPI 拿 JSON 再画图

ECharts 的数据就是普通数组。真实项目里通常这样：

```text
FastAPI /api/history  →  JSON 数组  →  fetch  →  setOption
```

#### 后端返回

```json
{
  "rows": [
    {"create_time": "20:00:01", "temperature": 24.2},
    {"create_time": "20:00:02", "temperature": 24.5}
  ]
}
```

#### 前端请求并更新

```js
const chart = echarts.init(document.getElementById("chart"));

async function refresh() {
  const response = await fetch("/api/history?limit=60");
  const data = await response.json();

  // 后端按时间倒序返回时，画图前要反转成从旧到新
  const rows = data.rows.reverse();

  chart.setOption({
    xAxis: { data: rows.map((row) => row.create_time) },
    series: [{
      name: "温度",
      type: "line",
      smooth: true,
      showSymbol: false,
      data: rows.map((row) => row.temperature)
    }]
  });
}

refresh();
setInterval(refresh, 2000);   // 每 2 秒刷新一次
```

只更新数据时，不必重新 `echarts.init`，继续用同一个实例 `setOption` 即可。

#### 页面关闭或重建时释放

```js
// 如果图表所在的 DOM 被删除，先释放，避免内存泄漏
chart.dispose();
```

### 4.10 常用交互

#### tooltip：悬停提示

`tooltip` 控制鼠标悬停时弹出的提示框。

```js
tooltip: {
  show: true,
  trigger: "axis",
  axisPointer: {
    type: "line"
  },
  formatter: "{b}<br/>{a0}：{c0}<br/>{a1}：{c1}",
  backgroundColor: "#fff",
  borderColor: "#dbe3ef",
  borderWidth: 1,
  padding: 10,
  textStyle: {
    color: "#334155",
    fontSize: 12
  },
  confine: true,
  appendToBody: false,
  enterable: false,
  triggerOn: "mousemove|click",
  showDelay: 0,
  hideDelay: 100,
  transitionDuration: 0.2,
  order: "seriesAsc"
}
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `show` | 是否显示 | `true` / `false` |
| `trigger` | 触发方式 | `"item"` / `"axis"` / `"none"` |
| `axisPointer.type` | 坐标指示器 | `"line"` / `"shadow"` / `"cross"` / `"none"` |
| `formatter` | 自定义内容 | 字符串模板或函数 |
| `valueFormatter` | 只格式化数值 | 函数 |
| `backgroundColor` | 背景色 | 颜色 |
| `borderColor` / `borderWidth` | 边框 | 颜色 / 数字 |
| `padding` | 内边距 | 数字或数组 |
| `textStyle` | 文字样式 | `color`、`fontSize`、`fontFamily` |
| `confine` | 限制在图表内 | `true` / `false` |
| `appendToBody` | 挂到 body | `true` / `false` |
| `enterable` | 鼠标能否进入提示框 | `true` / `false` |
| `triggerOn` | 触发事件 | `"mousemove"`、`"click"`、`"mousemove|click"` |
| `showDelay` / `hideDelay` | 显示/隐藏延迟 | 毫秒 |
| `transitionDuration` | 移动动画时长 | 秒 |
| `order` | 多系列排序 | `"seriesAsc"` / `"seriesDesc"` / `"valueAsc"` / `"valueDesc"` |

#### trigger = item 和 axis 的区别

| 对比 | `item` | `axis` |
|---|---|---|
| 触发对象 | 单个数据点 | 整个坐标轴位置 |
| 显示内容 | 当前系列 | 该轴上所有系列 |
| 适合 | 饼图、散点图 | 折线图、柱状图 |
| 指示器 | 通常不需要 | `line` / `shadow` / `cross` |

<img src="demo_gallery/screenshots/echarts-options-tooltip.png" width="840" alt="tooltip trigger item 与 axis 对比">

> 图里展示的是 `axis` 模式：鼠标停在 11:00，会同时显示“温度”和“压力”。  
> 如果是 `item` 模式，只会显示鼠标指到的那个系列。

#### axisPointer 的三种样式

```js
// 竖线
tooltip: {
  trigger: "axis",
  axisPointer: { type: "line" }
}

// 阴影块
tooltip: {
  trigger: "axis",
  axisPointer: { type: "shadow" }
}

// 十字准星
tooltip: {
  trigger: "axis",
  axisPointer: { type: "cross" }
}
```

<img src="demo_gallery/screenshots/echarts-options-pointer.png" width="840" alt="axisPointer line shadow cross 对比">

<img src="demo_gallery/screenshots/echarts-props-tooltip.png" width="840" alt="tooltip trigger 与 axisPointer 属性对比">

| 类型 | 外观 | 适合 |
|---|---|---|
| `line` | 一条竖线 | 折线图 |
| `shadow` | 一条半透明阴影 | 柱状图 |
| `cross` | 横竖两条线 + 数值标签 | 需要同时看 x/y 值 |
| `none` | 不显示 | 只想要 tooltip 框 |

#### formatter 的两种写法

字符串模板：

```js
formatter: "{b}<br/>{a0}：{c0}<br/>{a1}：{c1}"
```

- `{b}` 当前类目名；
- `{a0}` 第 1 个系列名；
- `{c0}` 第 1 个系列值；
- `{a1}`、`{c1}` 第 2 个系列。

函数：

```js
formatter: (params) => {
  const list = Array.isArray(params) ? params : [params];
  return list.map((item) => `${item.marker}${item.seriesName}：${item.value}`).join("<br/>");
}
```

适合需要计算、加单位、改变顺序的情况。

#### legend：图例位置与交互

`legend` 控制图例，点击图例可以显示/隐藏对应系列。

```js
legend: {
  show: true,
  type: "plain",          // "plain" 或 "scroll"
  orient: "horizontal",   // "horizontal" / "vertical"
  left: "center",
  top: 0,
  itemGap: 16,
  itemWidth: 12,
  itemHeight: 8,
  icon: "roundRect",
  selectedMode: true,
  selected: {
    "B 线": false
  },
  textStyle: {
    color: "#475569",
    fontSize: 12
  }
}
```

| 属性 | 作用 | 常见值 |
|---|---|---|
| `show` | 是否显示 | `true` / `false` |
| `type` | 图例类型 | `"plain"` / `"scroll"` |
| `orient` | 排列方向 | `"horizontal"` / `"vertical"` |
| `left` / `right` | 水平位置 | 数字、百分比、`"center"` |
| `top` / `bottom` | 垂直位置 | 数字、百分比 |
| `itemGap` | 图例间距 | 数字 |
| `itemWidth` / `itemHeight` | 图例符号大小 | 数字 |
| `icon` | 图标形状 | `"circle"`、`"rect"`、`"roundRect"`、`"triangle"` |
| `selectedMode` | 是否可点击 | `true` / `false` / `"single"` / `"multiple"` |
| `selected` | 初始选中状态 | `{ "A 线": true, "B 线": false }` |
| `textStyle` | 图例文字 | `color`、`fontSize` |
| `formatter` | 图例文字格式 | 字符串或函数 |
| `scrollDataIndex` | 滚动图例当前页 | 数字（配合 `type: "scroll"`） |

<img src="demo_gallery/screenshots/echarts-options-legend.png" width="840" alt="legend 横向与纵向对比">

<img src="demo_gallery/screenshots/echarts-props-legend.png" width="840" alt="legend 每个属性单独对比">

横向：

```js
legend: {
  top: 4,
  left: "center",
  itemWidth: 10,
  itemHeight: 8
}
```

纵向：

```js
legend: {
  right: 4,
  top: "middle",
  orient: "vertical",
  selected: { "B 线": false }
}
```

#### 图例放哪里

| 布局 | 建议 |
|---|---|
| 图表上方 | `top: 0` + `left: "center"` |
| 图表右侧 | `right: 0` + `orient: "vertical"` |
| 图例很多 | `type: "scroll"`，避免溢出 |
| 小卡片 | 缩小 `itemWidth`、`itemHeight`、`itemGap` |

---

#### 区域缩放

```js
dataZoom: [
  { type: "inside", start: 0, end: 100 },  // 鼠标滚轮缩放
  { type: "slider", start: 0, end: 100 }   // 底部滑块
]
```

#### 导出图片

```js
toolbox: {
  feature: {
    saveAsImage: { title: "保存为图片", pixelRatio: 2 }
  }
}
```

#### 标记线

```js
series: [{
  type: "line",
  markLine: {
    data: [{ type: "average", name: "平均值" }]
  }
}]
```

### 4.11 ECharts 和 matplotlib 怎么选

| 场景 | 推荐 |
|---|---|
| 网页里实时刷新、鼠标悬停看数值 | ECharts |
| 导出报告、邮件附件、论文插图 | matplotlib |
| 数据量大、需要缩放 | ECharts + `dataZoom` |
| 服务器不能联网、只能返回图片 | matplotlib |
| 需要图例开关、导出 PNG | ECharts |
| 需要复杂统计图 / 热力图 / 3D | 两者都可以，看团队习惯 |

本项目的做法是**同一份数据，两种渲染**：

```text
                 ┌─ matplotlib：/api/studio/chart.png?key=accel
历史数据 rows ───┤
                 └─ ECharts：前端 fetch /api/studio/history 后 setOption
```

每张图右上角有一个模式选择：

```text
ECharts     → 浏览器交互渲染
matplotlib  → 后端 PNG
```

ECharts 模式：

<img src="demo_gallery/screenshots/echarts-studio-echarts.png" width="920" alt="动态工作台 ECharts 模式">

matplotlib 模式（同一张图切换）：

<img src="demo_gallery/screenshots/echarts-studio-plt.png" width="920" alt="动态工作台 matplotlib 模式">

对应前端核心代码：

```js
// 模式切换：同一个容器，只换“谁来画”
function updateChart(card) {
  const key = card.dataset.key;
  const mode = chartModes[key];

  if (mode === "plt") {
    // matplotlib：后端返回 PNG
    image.hidden = false;
    box.hidden = true;
    image.src = `/api/studio/chart.png?key=${key}&window=10`;
    return;
  }

  // ECharts：浏览器渲染
  image.hidden = true;
  box.hidden = false;
  const instance = echarts.init(box);
  instance.setOption({ /* xAxis / yAxis / series */ });
}
```

对应后端：

```python
@router.get("/chart.png")
def chart_png(key: str, window: int = 10):
    # 从内存历史里取 DataFrame
    png = studio_service.chart_png(key, window)
    return Response(content=png, media_type="image/png")
```

### 4.12 常见错误

| 现象 | 原因 | 解决 |
|---|---|---|
| 页面空白，控制台 `echarts is not defined` | 库没引入或顺序反了 | 先引 `echarts.min.js` |
| 有 div 但看不到图 | 容器没有高度 | 给 `height: 300px` |
| `echarts.init` 报 null | 脚本执行时 div 还不存在 | 脚本放 body 末尾或 `defer` |
| 图表宽度溢出 | 容器宽度是固定 px | 用 `width: 100%`，窗口变化时 `resize()` |
| 切换页面后图表错乱 | 重复 init 同一个容器 | 复用实例，或先 `dispose()` |
| 数据是倒序的 | 后端 `appendleft` / 倒序查询 | 画图前 `rows.reverse()` |
| 中文乱码 | HTML 缺 charset | `<meta charset="utf-8">` |
| 本地打开正常，服务器 404 | 路径写成相对路径 | 用 `/static/js/echarts.min.js` |

窗口缩放时记得：

```js
window.addEventListener("resize", () => {
  chart.resize();
});
```

### 4.13 完整示例与配置项速查

`demo_gallery/echarts_demo.html` 把本章四种图放在同一页：

```text
折线图   #chart-line
柱状图   #chart-bar
饼图     #chart-pie
散点图   #chart-scatter
```

运行：

```powershell
cd demo_gallery
python -m http.server 8099
```

打开：

```text
http://127.0.0.1:8099/echarts_demo.html
```

#### 想表达什么，选什么图

| 目标 | 图表 | 关键属性 |
|---|---|---|
| 看时间趋势 | 折线图 | `type: "line"`、`smooth`、`areaStyle` |
| 比较类别大小 | 柱状图 | `type: "bar"`、`barWidth` |
| 看占比 | 饼图/环形图 | `type: "pie"`、`radius` |
| 看两个变量关系 | 散点图 | `type: "scatter"`、`symbolSize` |
| 看总量构成 | 堆叠柱/堆叠线 | `stack` |
| 看状态变化 | 阶梯线 | `step: "middle"` |

#### title 怎么选

| 需求 | 写法 |
|---|---|
| 简单标题 | `title: { text: "标题" }` |
| 居中标题 | `left: "center"` |
| 加说明 | `subtext: "数据来源：..."` |
| 卡片风格 | `backgroundColor` + `border` + `padding` |
| 大屏 | `fontSize: 20+`、`fontWeight: "bold"` |

#### tooltip 怎么选

| 需求 | 写法 |
|---|---|
| 折线/柱状 | `trigger: "axis"` |
| 饼图/散点 | `trigger: "item"` |
| 柱状图阴影 | `axisPointer: { type: "shadow" }` |
| 同时看 x/y | `axisPointer: { type: "cross" }` |
| 不超出图表 | `confine: true` |
| 自定义内容 | `formatter: function(params) {}` |

#### legend 怎么选

| 需求 | 写法 |
|---|---|
| 顶部横排 | `top: 0` + `left: "center"` |
| 右侧竖排 | `right: 0` + `orient: "vertical"` |
| 默认隐藏某条 | `selected: { "B 线": false }` |
| 图例太多 | `type: "scroll"` |

#### 坐标轴怎么选

| 需求 | 写法 |
|---|---|
| 分类 | `type: "category"` |
| 连续数值 | `type: "value"` |
| 时间 | `type: "time"` |
| 长标签 | `axisLabel: { rotate: 45 }` |
| 标签被裁 | `grid: { containLabel: true }` |
| 从 0 开始 | `min: 0` |

#### 属性值差异总表

> ECharts 的可配置属性非常多，下面把日常最常用的属性和值集中列出来；  
> 冷门属性可以再查官方文档，但掌握这些已经能覆盖大部分网页图表。

##### title

| 属性 | 值 | 差别 |
|---|---|---|
| `show` | `true` / `false` | 显示 / 隐藏标题 |
| `text` | 字符串 | 主标题内容 |
| `subtext` | 字符串 | 副标题，显示在主标题下方 |
| `left` | `0` / `"center"` / `"20%"` / `"right"` | 左 / 中 / 按比例 / 右 |
| `top` | `0` / `12` / `"10%"` | 距顶部距离 |
| `textAlign` | `"left"` / `"center"` / `"right"` | 多行文字的对齐方式 |
| `itemGap` | 数字 | 主标题与副标题的间距 |
| `padding` | `5` / `[上,右,下,左]` | 标题内边距 |
| `textStyle.color` | 颜色 | 主标题颜色 |
| `textStyle.fontSize` | 数字 | 主标题字号 |
| `textStyle.fontWeight` | `"normal"` / `"bold"` | 是否加粗 |
| `subtextStyle` | 对象 | 副标题颜色、字号 |
| `backgroundColor` | 颜色 | 标题背景 |
| `borderWidth` | 数字 | 标题边框粗细，`0` 为无边框 |
| `borderRadius` | 数字 | 标题圆角 |
| `shadowBlur` | 数字 | 标题阴影模糊程度 |

##### tooltip

| 属性 | 值 | 差别 |
|---|---|---|
| `trigger` | `"item"` / `"axis"` / `"none"` | 单点 / 整轴 / 不触发 |
| `axisPointer.type` | `"line"` / `"shadow"` / `"cross"` / `"none"` | 竖线 / 阴影 / 十字 / 不显示 |
| `formatter` | 字符串 / 函数 | 模板 / 完全自定义 |
| `backgroundColor` | 颜色 | 提示框背景 |
| `borderColor` | 颜色 | 提示框边框 |
| `borderWidth` | 数字 | 边框粗细 |
| `padding` | 数字 / 数组 | 内容内边距 |
| `textStyle.color` | 颜色 | 提示文字颜色 |
| `textStyle.fontSize` | 数字 | 提示文字字号 |
| `confine` | `true` / `false` | 是否限制在图表内 |
| `appendToBody` | `true` / `false` | 提示框是否挂到 `body` |
| `enterable` | `true` / `false` | 鼠标能否进入提示框 |
| `triggerOn` | `"mousemove"` / `"click"` / `"mousemove|click"` | 触发事件 |
| `showDelay` | 毫秒 | 显示延迟 |
| `hideDelay` | 毫秒 | 隐藏延迟 |
| `order` | `"seriesAsc"` / `"seriesDesc"` / `"valueAsc"` / `"valueDesc"` | 多系列排序 |

##### legend

| 属性 | 值 | 差别 |
|---|---|---|
| `show` | `true` / `false` | 显示 / 隐藏图例 |
| `type` | `"plain"` / `"scroll"` | 普通 / 可滚动 |
| `orient` | `"horizontal"` / `"vertical"` | 横排 / 竖排 |
| `left` / `right` | 数字 / 百分比 / `"center"` | 水平位置 |
| `top` / `bottom` | 数字 / 百分比 | 垂直位置 |
| `itemWidth` | 数字 | 图例图标宽度 |
| `itemHeight` | 数字 | 图例图标高度 |
| `itemGap` | 数字 | 图例项间距 |
| `icon` | `"circle"` / `"rect"` / `"roundRect"` / `"triangle"` | 图标形状 |
| `selectedMode` | `true` / `false` / `"single"` / `"multiple"` | 单选 / 多选 / 不可点 |
| `selected` | 对象 | 初始显示哪些系列 |
| `formatter` | 字符串 / 函数 | 图例文字格式 |

##### grid 与坐标轴

| 属性 | 值 | 差别 |
|---|---|---|
| `grid.left/right/top/bottom` | 数字 / 百分比 | 绘图区边距 |
| `grid.containLabel` | `true` / `false` | 边距是否包含坐标轴标签 |
| `xAxis.type` | `"category"` / `"value"` / `"time"` / `"log"` | 分类 / 数值 / 时间 / 对数 |
| `boundaryGap` | `true` / `false` | 分类轴两端是否留白 |
| `inverse` | `true` / `false` | 坐标轴是否反向 |
| `min` / `max` | 数字 | 固定坐标范围 |
| `axisLabel.rotate` | `0` / `45` / `90` | 标签不旋转 / 斜排 / 竖排 |
| `axisLabel.interval` | `0` / `1` / `"auto"` | 全部显示 / 隔一个显示 / 自动 |
| `axisLabel.formatter` | 字符串 / 函数 | 标签文字格式 |
| `axisTick.show` | `true` / `false` | 是否显示刻度 |
| `splitLine.show` | `true` / `false` | 是否显示网格线 |

##### line

| 属性 | 值 | 差别 |
|---|---|---|
| `smooth` | `false` / `true` / `0~1` | 直线 / 平滑 / 平滑程度 |
| `step` | `false` / `"start"` / `"middle"` / `"end"` | 普通 / 三种阶梯位置 |
| `areaStyle` | 不写 / `{}` / `{ opacity: 0.2 }` | 无面积 / 面积 / 半透明面积 |
| `stack` | 相同字符串 | 多条线堆叠 |
| `connectNulls` | `true` / `false` | 是否跨过 null 连线 |
| `showSymbol` | `true` / `false` | 是否显示数据点 |
| `symbol` | `"circle"` / `"rect"` / `"triangle"` | 数据点形状 |
| `symbolSize` | 数字 | 数据点大小 |
| `lineStyle.width` | 数字 | 线宽 |
| `lineStyle.type` | `"solid"` / `"dashed"` / `"dotted"` | 实线 / 虚线 / 点线 |

##### bar

| 属性 | 值 | 差别 |
|---|---|---|
| 方向 | `xAxis: "category"` / `yAxis: "category"` | 竖向 / 横向 |
| `barWidth` | 数字 | 柱子宽度 |
| `barMaxWidth` | 数字 | 最大宽度 |
| `barGap` | 百分比 / 数字 | 多系列之间的间距 |
| `barCategoryGap` | 百分比 / 数字 | 类目之间的间距 |
| `stack` | 相同字符串 | 不写为分组，写了为堆叠 |
| `label.show` | `true` / `false` | 是否显示数值 |
| `label.position` | `"top"` / `"inside"` / `"right"` | 数值位置 |
| `itemStyle.borderRadius` | 数字 / 数组 | 柱子圆角 |

##### pie

| 属性 | 值 | 差别 |
|---|---|---|
| `radius` | `"60%"` / `["42%", "68%"]` | 实心饼 / 环形图 |
| `center` | `["50%", "50%"]` | 圆心位置 |
| `roseType` | `false` / `"radius"` / `"area"` | 普通饼 / 半径玫瑰 / 面积玫瑰 |
| `label.show` | `true` / `false` | 是否显示标签 |
| `label.position` | `"outside"` / `"inside"` | 标签在外 / 在内 |
| `label.formatter` | 字符串 | `{b}` 名称、`{c}` 值、`{d}` 百分比 |
| `labelLine.show` | `true` / `false` | 是否显示引导线 |
| `labelLine.length` | 数字 | 引导线长度 |
| `avoidLabelOverlap` | `true` / `false` | 是否避免标签重叠 |
| `itemStyle.borderWidth` | 数字 | 扇形之间的间隔 |
| `stillShowZeroSum` | `true` / `false` | 全为 0 时是否仍显示 |

最后记住：

```text
title 管标题
tooltip 管悬停
legend 管图例
grid 管绘图区边距
xAxis / yAxis 管坐标轴
series 管图形和数据
```

同一份数据，改这些属性，就能从“能看”变成“好看、清楚、适合汇报”。


---

## 第 5 章 JSON 教程

JSON（JavaScript Object Notation）是一种**文本格式**，用来在浏览器和服务器之间传数据。

它不是编程语言，也不是数据库，只是一串有格式的字符。


### 5.1 语法与类型


**JSON 长什么样**

```json
{
  "name": "张三",
  "age": 18,
  "active": true,
  "score": 95.5,
  "tags": ["python", "web"],
  "address": {
    "city": "北京",
    "zip": "100000"
  },
  "note": null
}
```


**六种值类型**

| 类型 | 写法 | 说明 |
|---|---|---|
| 字符串 | `"hello"` | 必须双引号 |
| 数字 | `123`、`1.5`、`-3` | 不支持 NaN/Infinity |
| 布尔 | `true` / `false` | 小写 |
| null | `null` | 小写 |
| 数组 | `[1, 2, 3]` | 有序 |
| 对象 | `{"key": "value"}` | 键值对 |


**语法规则**

1. 键必须用**双引号**；
2. 字符串必须用双引号；
3. 最后一项后面**不能有逗号**；
4. 不能写注释；
5. 不支持 `undefined`、函数、日期对象。

```json
// 错误：单引号
{'name': '张三'}

// 错误：尾逗号
{"name": "张三",}

// 错误：键没引号
{name: "张三"}

// 错误：注释
{"name": "张三" // 名字
}

// 正确
{"name": "张三"}
```


### 5.2 嵌套、数组与解析


**嵌套**

```json
{
  "order": "A001",
  "customer": {
    "name": "张三",
    "phone": "13800000000"
  },
  "items": [
    {"name": "传感器", "price": 100, "count": 2},
    {"name": "控制器", "price": 500, "count": 1}
  ],
  "total": 700
}
```

访问：

```javascript
data.customer.name       // "张三"
data.items[0].price      // 100
data.items.length        // 2
```

```python
data["customer"]["name"]
data["items"][0]["price"]
```


**数组**

```json
[1, 2, 3]
["a", "b"]
[{"id": 1}, {"id": 2}]
[[1, 2], [3, 4]]
```

数组里可以是任意类型，也可以混合。


**JavaScript 里的 JSON**

```javascript
// 对象 -> JSON 字符串
const text = JSON.stringify({ name: "张三", age: 18 });
// '{"name":"张三","age":18}'

// JSON 字符串 -> 对象
const obj = JSON.parse('{"name":"张三","age":18}');
// {name: "张三", age: 18}
```

带缩进：

```javascript
JSON.stringify(obj, null, 2);
```

`JSON.parse` 失败会抛异常：

```javascript
try {
  const data = JSON.parse(text);
} catch (error) {
  console.error("JSON 格式错误", error);
}
```

**对应代码（结构）：**

```html
<h2 class="demo-title">JSON.parse：字符串 → 对象</h2>
  <p class="demo-desc">把一段 JSON 文本解析成 JavaScript 对象，然后读取字段。</p>
  <pre class="demo-output" id="parse-output"></pre>
```

**对应脚本：**

```javascript
const text = '{"name":"张三","age":18,"tags":["python","web"]}';
const obj = JSON.parse(text);

document.getElementById("parse-output").textContent =
  `原始文本:\n${text}\n\n` +
  `obj.name = ${obj.name}\n` +
  `obj.age = ${obj.age}\n` +
  `obj.tags[0] = ${obj.tags[0]}`;
```

**运行效果：** JSON.parse 把字符串解析成对象

<img src="demo_gallery/screenshots/json-parse.png" width="760" alt="JSON.parse 把字符串解析成对象">

**对应代码（结构）：**

```html
<h2 class="demo-title">JSON.stringify：对象 → 字符串</h2>
  <p class="demo-desc">第三个参数 2 表示缩进 2 个空格，便于阅读。</p>
  <pre class="demo-output" id="stringify-output"></pre>
```

**对应脚本：**

```javascript
const device = { name: "温度", value: 26.5, unit: "℃" };
document.getElementById("stringify-output").textContent =
  JSON.stringify(device, null, 2);
```

**运行效果：** JSON.stringify 带缩进的输出

<img src="demo_gallery/screenshots/json-stringify.png" width="760" alt="JSON.stringify 带缩进的输出">

**对应代码（结构）：**

```html
<h2 class="demo-title">解析失败：try / catch</h2>
  <p class="demo-desc">JSON 写错时 JSON.parse 会抛异常，必须用 try/catch 接住。</p>
  <pre class="demo-output" id="error-output"></pre>
```

**对应脚本：**

```javascript
const bad = '{"name": "张三",}';
try {
  JSON.parse(bad);
  document.getElementById("error-output").textContent = "竟然解析成功了";
} catch (error) {
  document.getElementById("error-output").textContent =
    `解析失败：${error.name}\n${error.message}`;
}
```

**运行效果：** 解析错误被 try/catch 捕获

<img src="demo_gallery/screenshots/json-error.png" width="760" alt="解析错误被 try/catch 捕获">


### 5.3 Python / FastAPI 与常见错误


**Python 里的 JSON**

```python
import json

data = {"name": "张三", "age": 18}

# 字典 -> JSON 字符串
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)

# JSON 字符串 -> 字典
obj = json.loads(text)
print(obj["name"])
```

| 参数 | 作用 |
|---|---|
| `ensure_ascii=False` | 中文不转成 `\uXXXX` |
| `indent=2` | 缩进，方便阅读 |
| `sort_keys=True` | 按键排序 |

读写文件：

```python
with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

with open("data.json", encoding="utf-8") as f:
    data = json.load(f)
```


**JSON 与 Python 类型对照**

| JSON | Python | JavaScript |
|---|---|---|
| `"abc"` | `str` | `string` |
| `123` | `int` | `number` |
| `1.5` | `float` | `number` |
| `true` | `True` | `true` |
| `false` | `False` | `false` |
| `null` | `None` | `null` |
| `[...]` | `list` | `Array` |
| `{...}` | `dict` | `Object` |


**FastAPI 与 JSON**

FastAPI 会自动把返回值转成 JSON：

```python
@app.get("/api/info")
def info():
    return {"name": "张三", "age": 18}
```

浏览器收到：

```json
{"name":"张三","age":18}
```

请求体也是 JSON：

```python
class Item(BaseModel):
    name: str
    price: float
```

```json
{"name": "传感器", "price": 100}
```

返回 422 时也是 JSON：

```json
{
  "detail": [
    {
      "type": "missing",
      "loc": ["body", "name"],
      "msg": "Field required",
      "input": {}
    }
  ]
}
```


**常见错误**

| 错误 | 例子 | 正确 |
|---|---|---|
| 单引号 | `{'a': 1}` | `{"a": 1}` |
| 尾逗号 | `{"a": 1,}` | `{"a": 1}` |
| 键没引号 | `{a: 1}` | `{"a": 1}` |
| 注释 | `{"a": 1 // x}` | JSON 不支持注释 |
| `True`/`None` | `{"a": True}` | `{"a": true}` / `null` |
| 数字加引号 | `{"value": "3.6"}` | 需要数字就写 `3.6` |
| 中文乱码 | 文件编码错 | `encoding="utf-8"` |


**什么时候用 JSON**

- 前后端接口传数据；
- 配置文件（如 `package.json`）；
- 日志、导出；
- 不适合存大量二进制（用文件/数据库）。

---

---

## 第 6 章 FastAPI 教程

FastAPI 是一个 Python Web 框架，用来写：

- 网页（返回 HTML）；
- 接口（返回 JSON）；
- 文件/图片/CSV；
- 自动生成接口文档。

它的两个特点：

1. 基于类型注解自动校验参数；
2. 自动生成 Swagger 文档。

这一章从头到尾只围绕一个“图书管理 API”逐步加功能，避免同一段代码反复出现。

**本章路线**

| 小节 | 你会学到 | 代码主线 |
|---|---|---|
| 5.1 | 安装、最小应用、`FastAPI()`、路由、装饰器参数 | `hello.py` |
| 5.2 | 数据模型、`Field`、路径/查询/请求体 | 图书模型与参数 |
| 5.3 | `response_model`、响应类、状态码、异常 | 返回值与错误 |
| 5.4 | `Request`、Jinja2 模板、静态文件 | 页面与资源 |
| 5.5 | 表单、文件、Header/Cookie、`Depends` | 登录、上传、数据库连接 |
| 5.6 | CORS、中间件、lifespan、async/def | 应用生命周期 |
| 5.7 | APIRouter、TestClient、自动文档 | 拆分与测试 |
| 5.8 | 完整应用、常见错误 | 一份可运行的 `main.py` |

### 6.1 第一个应用：从 hello.py 开始

#### 5.1.1 安装

```powershell
pip install fastapi "uvicorn[standard]"
```

- `fastapi`：框架本身；
- `uvicorn`：启动服务器；
- `[standard]`：带上 `uvloop`、`httptools` 等加速组件。

#### 5.1.2 最小应用逐行解释

```python
# hello.py
from fastapi import FastAPI          # 1

app = FastAPI()                      # 2

@app.get("/")                        # 3
def read_root():                     # 4
    return {"message": "Hello FastAPI"}  # 5
```

| 行 | 代码 | 含义 |
|---|---|---|
| 1 | `from fastapi import FastAPI` | 导入 FastAPI 应用类 |
| 2 | `app = FastAPI()` | 创建应用对象，后面所有路由都挂在它上面 |
| 3 | `@app.get("/")` | 注册一个 GET 路由，路径是 `/` |
| 4 | `def read_root()` | 处理函数，名字随意 |
| 5 | `return {...}` | 返回字典，FastAPI 自动转成 JSON |

启动：

```powershell
uvicorn hello:app --reload
```

| 部分 | 含义 |
|---|---|
| `hello` | 文件名 `hello.py` |
| `app` | 文件里的 `app = FastAPI()` |
| `--reload` | 改代码自动重启，仅开发用 |

访问 <http://127.0.0.1:8000/>：

```json
{"message":"Hello FastAPI"}
```

访问 <http://127.0.0.1:8000/docs> 可以直接看到自动生成的接口文档。

#### 5.1.3 `FastAPI()` 的每个参数

把 `hello.py` 里的 `app = FastAPI()` 换成：

```python
app = FastAPI(
    title="图书管理 API",
    version="1.0.0",
    description="一个教学用的接口示例",
    lifespan=lifespan,
)
```

| 参数 | 类型 | 作用 | 不写会怎样 |
|---|---|---|---|
| `title` | str | 文档标题 | 默认 "FastAPI" |
| `version` | str | 版本号 | 默认 "0.1.0" |
| `description` | str | 文档描述，支持 Markdown | 空 |
| `lifespan` | 函数 | 启动/关闭钩子 | 不执行自定义逻辑 |
| `docs_url` | str/None | Swagger 地址 | `/docs` |
| `redoc_url` | str/None | ReDoc 地址 | `/redoc` |
| `openapi_url` | str/None | OpenAPI JSON 地址 | `/openapi.json` |
| `debug` | bool | 调试模式 | False |
| `root_path` | str | 反向代理子路径 | "" |

生产环境可以关闭文档：

```python
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
```

#### 5.1.4 HTTP 方法与路由

| 装饰器 | 方法 | 用途 | 典型场景 |
|---|---|---|---|
| `@app.get` | GET | 查询 | 列表、详情 |
| `@app.post` | POST | 新建/提交 | 创建图书 |
| `@app.put` | PUT | 整体更新 | 替换整条记录 |
| `@app.patch` | PATCH | 部分更新 | 只改价格 |
| `@app.delete` | DELETE | 删除 | 删除图书 |

一个最小的查询路由：

```python
@app.get("/books")
def list_books():
    return [{"id": 1, "title": "Python 入门"}]
```

`@app.get("/books")` 的意思是：当浏览器请求 `GET /books` 时，调用 `list_books()`。

#### 5.1.5 路由装饰器的每个参数

```python
@app.get(
    "/books",
    tags=["图书"],
    summary="图书列表",
    description="返回所有图书",
    response_model=list[BookOut],
    status_code=200,
    include_in_schema=True,
)
def list_books():
    ...
```

| 参数 | 作用 | 示例 |
|---|---|---|
| `path` | 路径（也可第一个位置参数） | `"/books"` |
| `response_model` | 响应结构 | `list[BookOut]` |
| `status_code` | 默认状态码 | `201` |
| `tags` | 文档分组 | `["图书"]` |
| `summary` | 文档一句话 | `"图书列表"` |
| `description` | 文档详细说明 | 支持 Markdown |
| `responses` | 额外响应说明 | `{404: {"description": "不存在"}}` |
| `deprecated` | 标记废弃 | `True` |
| `operation_id` | 自定义操作 ID | `"list_books"` |
| `include_in_schema` | 是否进文档 | `False` |
| `dependencies` | 路由级依赖 | `[Depends(verify_token)]` |

#### 5.1.6 常用 import 速查

| 代码 | 含义 | 用在哪 |
|---|---|---|
| `from fastapi import FastAPI` | 应用类 | 创建 app |
| `from fastapi import Depends` | 依赖注入 | 数据库连接、登录校验 |
| `from fastapi import HTTPException` | 主动抛 HTTP 错误 | 404、401 |
| `from fastapi import Path, Query, Body` | 参数校验 | 路径/查询/请求体 |
| `from fastapi import Header, Cookie, Form, File, UploadFile` | 其他参数来源 | 请求头、Cookie、表单、文件 |
| `from fastapi import Request` | 请求对象 | 取客户端 IP、请求头 |
| `from fastapi import status` | 状态码常量 | `status.HTTP_201_CREATED` |
| `from fastapi.responses import JSONResponse` | 自定义 JSON 响应 | 异常处理器 |
| `from fastapi.middleware.cors import CORSMiddleware` | 跨域中间件 | 前后端分离 |
| `from pydantic import BaseModel, Field` | 数据模型与校验 | 请求体/响应体 |

### 6.2 参数与请求体：把图书 API 写完整

#### 5.2.1 数据模型：先定义“书长什么样”

```python
from pydantic import BaseModel, Field

class BookIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=100, description="书名")
    price: float = Field(..., gt=0, le=9999, description="价格")
    tags: list[str] = Field(default_factory=list, max_length=5)

class BookOut(BookIn):
    id: int
```

| 代码 | 含义 |
|---|---|
| `class BookIn(BaseModel)` | 定义输入模型，继承 Pydantic 的 BaseModel |
| `title: str` | 字段名 title，类型字符串；类型不对自动 422 |
| `Field(...)` | `...` 表示必填，没有默认值 |
| `min_length=1` | 最短 1 个字符 |
| `max_length=100` | 最长 100 个字符 |
| `description="书名"` | 显示在接口文档里的说明 |
| `price: float` | 价格必须是数字 |
| `gt=0` | 必须大于 0（不包含 0） |
| `le=9999` | 必须小于等于 9999 |
| `tags: list[str]` | 字符串列表 |
| `default_factory=list` | 不传时默认空列表；不要写 `default=[]`，否则所有请求共享同一个列表 |
| `max_length=5` | 列表最多 5 个元素 |
| `class BookOut(BookIn)` | 输出模型复用输入字段，再加 id |

`Field` 常用参数：

| 参数 | 作用 |
|---|---|
| `...` | 必填 |
| `default` | 默认值 |
| `ge` / `gt` / `le` / `lt` | 数值范围 |
| `min_length` / `max_length` | 字符串/列表长度 |
| `pattern` | 正则约束 |
| `description` | 文档说明 |
| `alias` | 别名 |
| `default_factory` | 默认值工厂（list/dict） |

嵌套模型：

```python
class Author(BaseModel):
    name: str

class BookIn(BaseModel):
    title: str
    author: Author
```

```json
{"title": "Python", "author": {"name": "张三"}}
```

自定义校验：

```python
from pydantic import field_validator

class BookIn(BaseModel):
    title: str
    price: float

    @field_validator("price")
    @classmethod
    def price_must_be_positive(cls, value: float) -> float:
        if value < 0:
            raise ValueError("价格不能为负")
        return value
```

#### 5.2.2 路径参数：URL 里的变量

```python
from fastapi import Path

@app.get("/books/{book_id}")
def get_book(book_id: int = Path(ge=1, description="图书 ID")):
    return {"book_id": book_id}
```

| 代码 | 含义 |
|---|---|
| `{book_id}` | 路径占位符 |
| `book_id` | 函数参数名必须和占位符一致 |
| `int` | 自动转整数，传 `abc` 返回 422 |
| `Path(ge=1)` | 必须 ≥ 1 |
| `description` | 文档说明 |

请求：

```text
GET /books/3
```

`Path` 常用参数和 `Query` 类似：`ge/gt/le/lt`、`min_length/max_length`、`pattern`、`description`。

#### 5.2.3 查询参数：URL 问号后面的值

```python
from fastapi import Query

@app.get("/books")
def list_books(
    keyword: str | None = Query(default=None, max_length=50, description="按书名搜索"),
    limit: int = Query(default=20, ge=1, le=100),
):
    return {"keyword": keyword, "limit": limit}
```

| 代码 | 含义 |
|---|---|
| `keyword: str | None` | 类型是字符串或 None |
| `Query(default=None)` | 不传就是 None，不是必填 |
| `max_length=50` | 最长 50 字符 |
| `limit: int` | 必须是整数 |
| `default=20` | 默认 20 |
| `ge=1` / `le=100` | 范围 1~100 |

请求：

```text
GET /books?keyword=Python&limit=10
```

`Query` 常用参数：

| 参数 | 作用 |
|---|---|
| `default` | 默认值；`...` 表示必填 |
| `alias` | URL 里的别名，如 `q` |
| `title` / `description` | 文档显示 |
| `ge` / `gt` / `le` / `lt` | 数值范围 |
| `min_length` / `max_length` | 字符串长度 |
| `pattern` | 正则约束 |
| `deprecated` | 标记废弃 |
| `include_in_schema` | 是否进文档 |

#### 5.2.4 请求体：POST 进来的 JSON

```python
@app.post("/books", response_model=BookOut, status_code=201)
def create_book(book: BookIn):
    return {"id": 1, **book.model_dump()}
```

| 代码 | 含义 |
|---|---|
| `book: BookIn` | 请求体按 BookIn 解析 |
| `response_model=BookOut` | 返回值按 BookOut 输出 |
| `status_code=201` | 创建成功返回 201 |
| `book.model_dump()` | 把模型转成字典 |

请求：

```json
POST /books
Content-Type: application/json

{"title": "Python", "price": 59.9, "tags": ["编程"]}
```

响应：

```json
{"id": 1, "title": "Python", "price": 59.9, "tags": ["编程"]}
```

#### 5.2.5 FastAPI 怎么判断参数来源

| 参数长什么样 | 来源 | 例子 |
|---|---|---|
| 名字出现在路径 `{}` 里 | 路径参数 | `/books/{book_id}` |
| 基础类型（str/int/float/bool）且不在路径里 | 查询参数 | `?page=1` |
| Pydantic 模型 | 请求体 | JSON body |
| `Body(...)` | 请求体 | 单个值也可以放 body |
| `Header(...)` | 请求头 | `Authorization` |
| `Cookie(...)` | Cookie | `session` |
| `Form(...)` | 表单 | `application/x-www-form-urlencoded` |
| `File(...)` / `UploadFile` | 文件 | `multipart/form-data` |

### 6.3 响应、异常与状态码

#### 5.3.1 `response_model` 控制输出

```python
@app.get("/books/{book_id}", response_model=BookOut)
def get_book(book_id: int):
    return {
        "id": book_id,
        "title": "Python",
        "price": 59.9,
        "secret": "不会返回",
    }
```

- `response_model` 决定文档和序列化字段；
- 多返回的字段会被过滤；
- 可以用 `response_model_exclude_unset=True` 等参数。

#### 5.3.2 响应类

```python
from fastapi.responses import (
    JSONResponse,
    HTMLResponse,
    PlainTextResponse,
    FileResponse,
    RedirectResponse,
    Response,
)

return JSONResponse({"ok": True}, status_code=201)
return HTMLResponse("<h1>Hello</h1>")
return PlainTextResponse("ok")
return FileResponse("report.pdf")
return RedirectResponse("/login")
return Response(content=png_bytes, media_type="image/png")
```

| 类 | 用途 |
|---|---|
| `JSONResponse` | 返回 JSON |
| `HTMLResponse` | 返回 HTML 字符串 |
| `PlainTextResponse` | 纯文本 |
| `FileResponse` | 返回文件 |
| `RedirectResponse` | 重定向 |
| `Response` | 自定义字节内容（图片/CSV） |

#### 5.3.3 状态码

| 码 | 含义 |
|---|---|
| 200 | 成功 |
| 201 | 已创建 |
| 204 | 成功无内容 |
| 400 | 请求错误 |
| 401 | 未登录 |
| 403 | 无权限 |
| 404 | 不存在 |
| 422 | 参数校验失败 |
| 500 | 服务器错误 |

#### 5.3.4 `HTTPException` 逐行解释

```python
from fastapi import HTTPException

raise HTTPException(status_code=404, detail="图书不存在")
```

| 参数 | 含义 |
|---|---|
| `status_code` | HTTP 状态码 |
| `detail` | 返回给前端的错误说明 |
| `headers` | 额外响应头，如 `WWW-Authenticate` |

返回：

```json
{"detail": "图书不存在"}
```

#### 5.3.5 自定义异常处理器

```python
from fastapi import Request
from fastapi.responses import JSONResponse

@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    return JSONResponse(status_code=400, content={"detail": str(exc)})
```

| 代码 | 含义 |
|---|---|
| `@app.exception_handler(ValueError)` | 捕获 ValueError |
| `request: Request` | 当前请求对象 |
| `exc: ValueError` | 抛出的异常实例 |
| `JSONResponse` | 自定义状态码 + JSON |

`HTTPException` 不需要自己注册处理器，FastAPI 已经处理。

#### 5.3.6 删除接口与 204

```python
@app.delete("/books/{book_id}", status_code=204)
def delete_book(book_id: int):
    if BOOKS.pop(book_id, None) is None:
        raise HTTPException(404, "图书不存在")
    return None
```

204 表示“成功但没有响应体”，所以函数返回 `None`，前端不要对 204 调 `response.json()`。

### 6.4 Request、模板与静态文件

#### 5.4.1 Request 对象

```python
from fastapi import Request

@app.get("/info")
def info(request: Request):
    return {
        "path": request.url.path,
        "method": request.method,
        "client": request.client.host,
        "headers": dict(request.headers),
        "query": dict(request.query_params),
    }
```

模板渲染必须把 `request` 传进去。

#### 5.4.2 Jinja2 模板

```python
from fastapi import Request
from fastapi.templating import Jinja2Templates

templates = Jinja2Templates(directory="templates")

@app.get("/")
def index(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"title": "首页", "items": ["A", "B"]},
    )
```

```html
<h1>{{ title }}</h1>
<ul>
  {% for item in items %}
    <li>{{ item }}</li>
  {% endfor %}
</ul>
```

| 语法 | 作用 |
|---|---|
| `{{ var }}` | 输出变量 |
| `{% if %}` | 条件 |
| `{% for %}` | 循环 |
| `{% extends %}` | 继承模板 |
| `{% block %}` | 占位块 |
| `{# #}` | 注释 |

#### 5.4.3 静态文件

```python
from fastapi.staticfiles import StaticFiles

app.mount("/static", StaticFiles(directory="static"), name="static")
```

之后：

- `/static/css/style.css`
- `/static/js/app.js`
- `/static/img/logo.png`

都会直接返回文件。

### 6.5 表单、Header/Cookie 与依赖注入

#### 5.5.1 表单与文件

```powershell
pip install python-multipart
```

```python
from fastapi import Form, File, UploadFile

@app.post("/login")
def login(username: str = Form(...), password: str = Form(...)):
    return {"username": username}

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    content = await file.read()
    return {"filename": file.filename, "size": len(content)}
```

表单必须用 `Form`，不能直接写普通参数；文件必须用 `File`/`UploadFile`，并且安装 `python-multipart`。

#### 5.5.2 Header / Cookie

```python
from fastapi import Header, Cookie

@app.get("/me")
def me(
    token: str | None = Header(default=None),
    session: str | None = Cookie(default=None),
):
    return {"token": token, "session": session}
```

#### 5.5.3 依赖注入：把公共逻辑抽出来

```python
from fastapi import Depends, Header, HTTPException

def get_token(token: str = Header(default="")):
    return token

def verify(token: str = Depends(get_token)):
    if token != "secret":
        raise HTTPException(status_code=401, detail="未授权")
    return True

@app.get("/admin")
def admin(ok: bool = Depends(verify)):
    return {"ok": ok}
```

`Depends(verify)` 的意思是：先执行 `verify`，把返回值传给 `ok`；如果 `verify` 抛 401，路由函数根本不会执行。

#### 5.5.4 带 `yield` 的依赖

```python
def get_db():
    db = {"connected": True}
    try:
        yield db
    finally:
        db["connected"] = False

@app.get("/data")
def data(db=Depends(get_db)):
    ...
```

| 代码 | 含义 |
|---|---|
| `def get_db()` | 一个普通函数，作为依赖 |
| `yield db` | 把 db 交给路由函数使用 |
| `finally` | 请求结束后执行清理 |

执行顺序：

```text
请求进来
  -> get_db() 执行到 yield
  -> 路由函数拿到 db
  -> 路由返回
  -> 回到 get_db() 执行 finally
```

### 6.6 中间件、CORS、lifespan 与 async

#### 5.6.1 CORS 逐行解释

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

| 参数 | 含义 | 注意 |
|---|---|---|
| `allow_origins` | 允许的前端源 | 生产写具体域名，不要随便 `*` |
| `allow_credentials` | 是否允许 Cookie | 为 True 时 origins 不能是 `*` |
| `allow_methods` | 允许的 HTTP 方法 | `["*"]` 表示全部 |
| `allow_headers` | 允许的请求头 | 带 Token 时通常 `["*"]` |
| `expose_headers` | 浏览器可读的响应头 | 需要读自定义头时设置 |
| `max_age` | 预检结果缓存秒数 | 默认 600 |

CORS 是浏览器行为：后端不配，前端浏览器会拦截响应，但用 curl/Postman 可能正常。

#### 5.6.2 自定义中间件

```python
@app.middleware("http")
async def add_process_time(request, call_next):
    response = await call_next(request)
    response.headers["X-Process-Time"] = "0.01"
    return response
```

- `call_next(request)`：把请求交给后面的路由；
- 拿到 `response` 后可以加响应头、记日志、统计耗时；
- 必须 `return response`。

#### 5.6.3 异常处理

```python
@app.exception_handler(404)
async def not_found(request, exc):
    return JSONResponse(
        {"detail": "页面不存在"},
        status_code=404,
    )
```

`HTTPException` 用于业务错误，`exception_handler` 用于统一处理某类状态码/异常。

#### 5.6.4 lifespan 逐行解释

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("应用启动")
    yield
    print("应用关闭")

app = FastAPI(lifespan=lifespan)
```

| 代码 | 含义 |
|---|---|
| `@asynccontextmanager` | 声明这是一个异步上下文管理器 |
| `async def lifespan(app)` | 参数是 FastAPI 应用实例 |
| `yield` 之前 | 启动时执行：连数据库、连 OPC、加载模型 |
| `yield` 之后 | 关闭时执行：断开连接、释放资源 |

不要把耗时连接写在模块顶层：

```python
# ❌ 模块导入时就连接，测试/多 worker 会重复连
conn = connect_db()

# ✅ 放在 lifespan 里
```

#### 5.6.5 async def 还是 def

| 写法 | 适合 | 原因 |
|---|---|---|
| `async def` | 内部用 `await` 的异步库（asyncpg、httpx、asyncua） | 不阻塞事件循环 |
| `def` | 同步库（pymysql、requests、pandas） | FastAPI 自动丢线程池，避免阻塞 |

错误示范：

```python
@app.get("/bad")
async def bad():
    time.sleep(5)          # ❌ 阻塞整个事件循环
    requests.get(...)      # ❌ 同步请求
```

正确：

```python
@app.get("/good")
def good():
    time.sleep(5)          # ✅ 在线程池里跑
```

如果必须在 `async def` 里调用阻塞函数：

```python
import asyncio

@app.get("/file")
async def file():
    content = await asyncio.to_thread(read_file)
    return {"size": len(content)}
```

### 6.7 拆分、测试与文档

#### 5.7.1 APIRouter 拆分

```python
# routers/books.py
from fastapi import APIRouter

router = APIRouter(prefix="/books", tags=["图书"])

@router.get("")
def list_books():
    ...

# main.py
from routers.books import router as books_router
app.include_router(books_router)
```

项目变大时按业务拆文件。

#### 5.7.2 测试

```python
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_list_books():
    response = client.get("/books")
    assert response.status_code == 200

def test_create_book():
    response = client.post(
        "/books",
        json={"title": "Python", "price": 59.9},
    )
    assert response.status_code in (200, 201)
```

运行：

```powershell
pytest
```

#### 5.7.3 自动文档

- <http://127.0.0.1:8000/docs>：Swagger，可直接点 “Try it out”；
- <http://127.0.0.1:8000/redoc>：ReDoc，适合阅读；
- <http://127.0.0.1:8000/openapi.json>：OpenAPI 描述。

文档里的字段说明来自：

- `Field(description=...)`；
- `Query(description=...)`；
- 路由 `summary` / `description`；
- 模型的类型注解。

### 6.8 完整应用与常见错误

#### 5.8.1 完整代码

```python
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Path, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field


class BookIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=100, description="书名")
    price: float = Field(..., gt=0, le=9999, description="价格")
    tags: list[str] = Field(default_factory=list, max_length=5)


class BookOut(BookIn):
    id: int


BOOKS: dict[int, dict] = {}
NEXT_ID = 1


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("应用启动：连接数据库/OPC 可以写在这里")
    yield
    print("应用关闭：释放连接")


app = FastAPI(
    title="图书管理 API",
    version="1.0.0",
    description="演示 FastAPI 的完整写法",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = {"connected": True}
    try:
        yield db
    finally:
        db["connected"] = False


@app.get("/books", response_model=list[BookOut], tags=["图书"])
def list_books(
    keyword: str | None = Query(default=None, max_length=50, description="按书名搜索"),
    limit: int = Query(default=20, ge=1, le=100),
):
    items = list(BOOKS.values())
    if keyword:
        items = [b for b in items if keyword in b["title"]]
    return items[:limit]


@app.get("/books/{book_id}", response_model=BookOut, tags=["图书"])
def get_book(book_id: int = Path(ge=1, description="图书 ID")):
    book = BOOKS.get(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="图书不存在")
    return book


@app.post("/books", response_model=BookOut, status_code=status.HTTP_201_CREATED, tags=["图书"])
def create_book(book: BookIn, db=Depends(get_db)):
    global NEXT_ID
    item = {"id": NEXT_ID, **book.model_dump()}
    BOOKS[NEXT_ID] = item
    NEXT_ID += 1
    return item


@app.put("/books/{book_id}", response_model=BookOut, tags=["图书"])
def update_book(book_id: int, book: BookIn):
    if book_id not in BOOKS:
        raise HTTPException(status_code=404, detail="图书不存在")
    BOOKS[book_id].update(book.model_dump())
    return BOOKS[book_id]


@app.delete("/books/{book_id}", status_code=204, tags=["图书"])
def delete_book(book_id: int):
    if BOOKS.pop(book_id, None) is None:
        raise HTTPException(status_code=404, detail="图书不存在")
    return None


@app.exception_handler(ValueError)
async def value_error_handler(request: Request, exc: ValueError):
    return JSONResponse(status_code=400, content={"detail": str(exc)})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
```

启动：

```powershell
uvicorn main:app --reload
```

打开 <http://127.0.0.1:8000/docs>，5 个接口都可以直接测试。

#### 5.8.2 常见错误

| 报错/现象 | 原因 | 解决 |
|---|---|---|
| `ModuleNotFoundError: fastapi` | 没装 | `pip install fastapi` |
| `Address already in use` | 端口占用 | 换端口或结束进程 |
| 404 | 路径/方法写错 | 看 `/docs` |
| 422 | 字段缺失/类型错/范围错 | 看 `detail[0].loc` 和 `msg` |
| 500 | 代码异常 | 看终端 traceback |
| 请求体收不到 | 没写 `Content-Type: application/json` | 前端补请求头 |
| 参数总是 None | 参数名和 URL/JSON 字段不一致 | 用 `alias` 或改名字 |
| CORS 报错 | 没配 `CORSMiddleware` | 配 `allow_origins` |
| `Form data requires python-multipart` | 用了 Form/File | `pip install python-multipart` |
| 模板找不到 | 目录不对 | `Jinja2Templates(directory=...)` |
| 静态文件 404 | mount 路径/URL 不对 | 检查 `app.mount` |
| 文档没有接口 | `include_in_schema=False` | 改回 True |

---

## 第 7 章 Streamlit 教程

Streamlit 是一个“用 Python 直接写网页”的库。不用 HTML/CSS/JS，脚本从上到下执行，浏览器里就是一个可交互的页面。

适合：数据看板、原型、内部工具、机器学习演示。


### 7.1 运行原理与文本输出


**安装与运行**

```powershell
pip install streamlit
```

```python
# app.py
import streamlit as st

st.title("Hello Streamlit")
st.write("这是一个最简单的页面")
```

```powershell
streamlit run app.py
```

浏览器自动打开 <http://localhost:8501>。


**它是怎么运行的**

```text
浏览器请求
   ↓
Streamlit 执行 app.py（从上到下）
   ↓
把 st.xxx() 变成页面元素
   ↓
用户点按钮/拖滑块
   ↓
整个脚本重新执行一遍
```

关键点：**每次交互都会重跑整个脚本**。所以：

- 不要在顶层写很慢的查库代码；
- 用 `@st.cache_data` 缓存；
- 用 `st.session_state` 保存状态。


**文本输出**

```python
import streamlit as st

st.title("一级标题")
st.header("二级标题")
st.subheader("三级标题")
st.write("可以写文本、数字、DataFrame、图表")
st.text("纯文本")
st.markdown("**加粗**、*斜体*、`代码`、[链接](https://example.com)")
st.code("print('hello')", language="python")
st.latex(r"e^{i\pi} + 1 = 0")
st.caption("灰色小字说明")
st.divider()
```


### 7.2 输入控件与布局


**输入控件**

```python
name = st.text_input("姓名", "默认值")
age = st.number_input("年龄", min_value=0, max_value=120, value=18)
score = st.slider("分数", 0, 100, 60)
volume = st.slider("范围", 0.0, 1.0, (0.2, 0.8))
ok = st.checkbox("同意协议")
gender = st.radio("性别", ["男", "女"])
city = st.selectbox("城市", ["北京", "上海", "广州"])
tags = st.multiselect("标签", ["A", "B", "C"])
date = st.date_input("日期")
time = st.time_input("时间")
color = st.color_picker("颜色", "#0f766e")
file = st.file_uploader("上传 CSV", type=["csv"])
clicked = st.button("提交")
```

| 控件 | 返回类型 |
|---|---|
| `text_input` | `str` |
| `number_input` | `int` / `float` |
| `slider` | 数字或元组 |
| `checkbox` | `bool` |
| `radio` | 选中项 |
| `selectbox` | 选中项 |
| `multiselect` | `list` |
| `date_input` | `date` |
| `file_uploader` | 文件对象或 None |
| `button` | `bool`（本回合是否点击） |


**布局**

```python
col1, col2, col3 = st.columns(3)
with col1:
    st.metric("温度", "26.5 ℃")
with col2:
    st.metric("压力", "1.20 MPa")
with col3:
    st.metric("转速", "1500 rpm")

with st.sidebar:
    st.header("控制面板")
    limit = st.slider("条数", 10, 500, 100)

tab1, tab2 = st.tabs(["图表", "数据"])
with tab1:
    st.write("图表区")
with tab2:
    st.write("数据区")

with st.expander("点击展开"):
    st.write("隐藏内容")

st.container()
st.empty()      # 占位，可后续替换
```


### 7.3 数据、图表与缓存


**显示数据**

```python
import pandas as pd

df = pd.DataFrame({
    "设备": ["温度", "压力", "转速"],
    "数值": [26.5, 1.20, 1500],
})

st.dataframe(df)                 # 可排序、可滚动
st.table(df)                     # 静态表格
st.metric("记录数", len(df))
st.json({"a": 1, "b": [1, 2]})
st.write(df)                     # 自动选择展示方式
```

下载：

```python
csv = df.to_csv(index=False).encode("utf-8-sig")
st.download_button("下载 CSV", csv, "data.csv", "text/csv")
```


**图表**

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot(df["数值"])
st.pyplot(fig)

st.line_chart(df.set_index("设备"))
st.bar_chart(df.set_index("设备"))
st.area_chart(df.set_index("设备"))
```

- `st.pyplot(fig)` 显示 matplotlib 图；
- `st.line_chart` 等是内置图表，直接吃 DataFrame；
- 也可以用 `st.image(png_bytes)` 显示后端生成的图片。


**缓存**

```python
@st.cache_data(ttl=60)
def load_data(path):
    return pd.read_csv(path)

df = load_data("data.csv")
```

| 参数 | 作用 |
|---|---|
| `ttl` | 缓存有效期（秒） |
| `show_spinner` | 是否显示加载动画 |
| `max_entries` | 最多缓存几个结果 |

清除缓存：

```python
st.cache_data.clear()
```


### 7.4 状态、表单与多页面


**session_state**

```python
if "count" not in st.session_state:
    st.session_state.count = 0

if st.button("+1"):
    st.session_state.count += 1

st.write("计数：", st.session_state.count)
```

`session_state` 在脚本重跑之间保存数据。


**表单**

```python
with st.form("my_form"):
    name = st.text_input("姓名")
    age = st.number_input("年龄", 0, 120, 18)
    submitted = st.form_submit_button("提交")

if submitted:
    st.write(f"{name}，{age} 岁")
```

表单里的控件不会每改一次就重跑，点提交才触发。


**回调**

```python
def on_click():
    st.session_state.count += 1

st.button("+1", on_click=on_click)
```


**多页面**

```text
app.py
pages/
├── 1_数据.py
├── 2_设置.py
```

`pages/` 下的文件会自动出现在侧边栏，文件名就是页面名。


### 7.5 完整例子、部署与错误


**完整例子：销售数据看板**

```python
import numpy as np
import pandas as pd
import streamlit as st

st.set_page_config(page_title="销售看板", layout="wide")
st.title("销售数据看板")

# 造一份演示数据（真实项目换成读数据库/CSV）
rng = np.random.default_rng(42)
dates = pd.date_range(end=pd.Timestamp.today(), periods=90)
df = pd.DataFrame({
    "date": dates,
    "sales": np.round(1000 + 200 * np.sin(np.arange(90) / 8)
                      + rng.normal(0, 50, 90), 2),
    "orders": rng.integers(80, 160, 90),
})

with st.sidebar:
    st.header("筛选")
    days = st.slider("最近多少天", 7, 90, 30)
    keyword = st.text_input("备注关键字", "")

view = df.tail(days)

c1, c2, c3 = st.columns(3)
c1.metric("总销售额", f"{view['sales'].sum():,.0f}")
c2.metric("平均日销售额", f"{view['sales'].mean():,.1f}")
c3.metric("总订单", f"{view['orders'].sum()}")

tab1, tab2 = st.tabs(["趋势", "明细"])

with tab1:
    st.line_chart(view.set_index("date")[["sales"]])
    st.bar_chart(view.set_index("date")[["orders"]])

with tab2:
    st.dataframe(view.iloc[::-1], use_container_width=True)

st.download_button(
    "下载 CSV",
    view.to_csv(index=False).encode("utf-8-sig"),
    "sales.csv",
    "text/csv",
)
```


**部署**

```powershell
streamlit run app.py --server.port 8501 --server.address 0.0.0.0
```

Streamlit 官方云：把代码推到 GitHub，在 share.streamlit.io 新建应用。


**常见错误**

| 现象 | 原因 | 解决 |
|---|---|---|
| 页面一直转圈 | 脚本报错 | 看终端 traceback |
| 改代码不刷新 | 没自动重跑 | 点右上角 Rerun |
| 每次都很慢 | 没缓存 | `@st.cache_data` |
| 图表不显示 | 没调用显示函数 | `st.pyplot` / `st.line_chart` |
| 端口占用 | 8501 被占 | `--server.port 8502` |
| 中文方框 | 字体 | matplotlib 配中文字体 |
| 控件值丢失 | 没用 session_state | 存到 `st.session_state` |


**Streamlit 与 FastAPI 怎么选**

| | FastAPI | Streamlit |
|---|---|---|
| 写页面 | HTML 模板 + JS | Python 函数 |
| 交互 | 自己写 | 内置控件 |
| 适合 | 正式产品、API、远程控制 | 数据看板、原型 |
| 性能 | 高 | 每次交互重跑 |
| 学习成本 | 要懂前端 | 会 Python 就行 |

实际项目可以两者都放：FastAPI 提供接口和正式页面，Streamlit 做内部数据看板。

---

---

## 第 8 章 完整项目：Final.py 网页化（动态节点 + ECharts 工作台）

前面七章都是零件，这一章把它们装成一台机器。

项目目标：把 `Final.py` 的 9 个 OPC 节点采集、MySQL 入库、数据可视化、远程写入，做成浏览器里的监控平台。

### 8.1 需求分析

先看 `Final.py` 有什么：

| 能力 | Final.py 的做法 | 网页版要做什么 |
|---|---|---|
| 连接 OPC | `connect_server()` | 后台常驻连接，掉线自动重连 |
| 读 9 个节点 | `read_all_nodes()` | 每秒采集一次 |
| 写节点 | `write_auto_type()` | 网页按钮/输入框远程写 |
| 建表入库 | `create_auto_table` / `auto_insert` | 自动建库、建表、补列 |
| 循环采集 | 菜单 6 | 后台 `collect_loop()` |
| 导出 | `export_table()` | 网页下载 CSV |
| 菜单 | 命令行 | 仪表盘 + 历史页 |

### 8.2 整体架构

```text
┌────────────────────┐
│  OPC UA 服务器      │  9 个节点
│  192.168.2.100:4840│
└─────────┬──────────┘
          │ asyncua
          ▼
┌────────────────────┐      每 1 秒      ┌────────────────────┐
│  opc_service.py    │ ───────────────▶ │  main.py           │
│  连接 / 读 / 写     │                   │  collect_loop()    │
└────────────────────┘                   └───────┬────────────┘
                                                 │
                     ┌───────────────────────────┼───────────────────────────┐
                     ▼                           ▼                           ▼
              ┌─────────────┐             ┌─────────────┐             ┌─────────────┐
              │ 内存 HISTORY │             │ db_service  │             │ chart_service│
              │ deque       │             │ MySQL 入库   │             │ matplotlib  │
              └─────────────┘             └─────────────┘             └─────────────┘
                                                 │
                                                 ▼
                                      ┌────────────────────┐
                                      │ FastAPI 页面 / API  │
                                      │ /  /history  /docs  │
                                      └─────────┬──────────┘
                                                │
                          ┌─────────────────────┼─────────────────────┐
                          ▼                     ▼                     ▼
                    仪表盘卡片             3 张趋势图             远程控制
                    JS 每秒轮询            PNG 接口               /api/write
```

分层：

| 文件 | 职责 | 依赖 |
|---|---|---|
| `config.py` | 配置、9 个节点定义 | 无 |
| `opc_service.py` | OPC 连接/读/写 | config、asyncua |
| `db_service.py` | 建表、插入、查询 | config、pymysql |
| `chart_service.py` | matplotlib 出图 | pandas、matplotlib |
| `main.py` | FastAPI、后台采集、API | 上面全部 |
| `templates/` | 页面结构 | Jinja2 |
| `static/` | CSS/JS | 浏览器 |
| `streamlit_app.py` | 另一种数据看板 | Streamlit |

### 8.3 关键设计

#### 9 个节点

| key | NodeId | 类型 | 可写 | 列名 |
|---|---|---|---|---|
| xBackward | `ns=3;s="xBackward"` | Boolean | 是 | xBackward |
| xForward | `ns=3;s="xForward"` | Boolean | 是 | xForward |
| yBackward | `ns=3;s="yBackward"` | Boolean | 是 | yBackward |
| yForward | `ns=3;s="yForward"` | Boolean | 是 | yForward |
| vx | `ns=3;s="速度"."vx"` | Double | 是 | 速度_vx |
| vy | `ns=3;s="速度"."vy"` | Double | 是 | 速度_vy |
| accel | `ns=3;s="xa xis".ActualAcceleration` | Double | 否 | xa_xis_ActualAcceleration |
| position | `ns=3;s="xa xis".ActualPosition` | Double | 否 | xa_xis_ActualPosition |
| velocity | `ns=3;s="xa xis".ActualVelocity` | Double | 否 | xa_xis_ActualVelocity |

#### 三个降级

1. **OPC 连不上** → 用 `simulate_readings()` 生成模拟值，页面不白屏；
2. **MySQL 连不上** → 只写内存 `HISTORY`，页面仍可用；
3. **图表列不存在** → 接口返回 404，前端不崩。

#### 安全

- 只允许写 `writable=True` 的 6 个节点；
- 轴节点（加速度/位置/实际速度）只读；
- 写接口返回 403 而不是静默失败。

#### 构建顺序

```text
第 1 步  config.py        定义 9 个节点、OPC/MySQL 配置
第 2 步  sim_server.py    本地仿真，保证没有现场也能开发
第 3 步  opc_service.py   连接、读、写
第 4 步  db_service.py    建库、建表、补列、插入、查询
第 5 步  chart_service.py 三张趋势图
第 6 步  main.py          FastAPI + 后台采集 + API
第 7 步  templates/       页面结构
第 8 步  style.css        页面样式
第 9 步  dashboard.js     轮询、开关、下发、刷新图表
第 10 步 streamlit_app.py 另一种数据看板
第 11 步 运行、测试、截图
```

#### 目录结构

```text
opc_web_platform/
├── config.py
├── sim_server.py
├── opc_service.py
├── db_service.py
├── chart_service.py
├── main.py
├── streamlit_app.py
├── requirements.txt
├── templates/
│   ├── base.html
│   ├── dashboard.html
│   ├── history.html
│   └── 404.html
├── static/
│   ├── css/style.css
│   └── js/dashboard.js
├── screenshots/
└── .streamlit/config.toml
```

### 8.4 第 1 步：目录与依赖

```powershell
mkdir opc_web_platform
cd opc_web_platform
mkdir templates, static\css, static\js, screenshots
```

`requirements.txt`：

```text
fastapi>=0.110
uvicorn[standard]>=0.29
jinja2>=3.1
asyncua>=2.0
pymysql>=1.1
numpy>=1.26
pandas>=2.1
matplotlib>=3.8
streamlit>=1.30
```

```powershell
pip install -r requirements.txt
```

**检查点**：`python -c "import fastapi, asyncua, pymysql, pandas, matplotlib, streamlit"` 不报错。

### 8.5 第 2 步：`config.py`（先把节点定死）

这一步做什么：把 OPC 地址、MySQL 账号、9 个节点写成一个集中配置文件。

为什么先做：后面所有模块都要用这些常量，改地址只改一处。


```python
"""项目配置：OPC 地址、MySQL 账号、要采集的 9 个节点。

这个文件只放「配置」，不放业务逻辑。
改地址、改节点、改数据库，都只需要动这里。
"""
import os
from dataclasses import dataclass


# ---------------------------------------------------------------------------
# 1. OPC UA 服务器地址
#    默认用你 Final.py 里的地址；调试时可以用环境变量覆盖：
#    PowerShell:  $env:OPC_URL="opc.tcp://127.0.0.1:4840"
# ---------------------------------------------------------------------------
OPC_URL = os.getenv("OPC_URL", "opc.tcp://192.168.2.100:4840")


# ---------------------------------------------------------------------------
# 2. MySQL 配置（和 Final.py 保持一致）
# ---------------------------------------------------------------------------
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "YOUR_DB_PASSWORD"),
    "database": os.getenv("DB_NAME", "mac_data"),
    "charset": "utf8mb4",
}

TABLE_NAME = os.getenv("DB_TABLE", "data_record_auto")

# 是否启用数据库；设为 0 时只保存在内存里（没有 MySQL 也能跑页面）
USE_DB = os.getenv("USE_DB", "1") != "0"


# ---------------------------------------------------------------------------
# 3. 节点定义
#    key      : 前端 / API 用的短名字
#    node_id  : OPC UA 的 NodeId 字符串
#    label    : 页面显示的中文名
#    unit     : 单位
#    kind     : "bool" 或 "float"
#    writable : 是否允许网页远程写入
#    column   : 存进 MySQL 的列名（必须合法、唯一）
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class NodeDef:
    key: str
    node_id: str
    label: str
    unit: str
    kind: str
    writable: bool
    column: str


NODES: list[NodeDef] = [
    NodeDef("xBackward", 'ns=3;s="xBackward"', "X 后退", "", "bool", True, "xBackward"),
    NodeDef("xForward", 'ns=3;s="xForward"', "X 前进", "", "bool", True, "xForward"),
    NodeDef("yBackward", 'ns=3;s="yBackward"', "Y 后退", "", "bool", True, "yBackward"),
    NodeDef("yForward", 'ns=3;s="yForward"', "Y 前进", "", "bool", True, "yForward"),
    NodeDef("vx", 'ns=3;s="速度"."vx"', "X 速度", "m/s", "float", True, "速度_vx"),
    NodeDef("vy", 'ns=3;s="速度"."vy"', "Y 速度", "m/s", "float", True, "速度_vy"),
    NodeDef("accel", 'ns=3;s="xa xis".ActualAcceleration', "X 加速度", "mm/s²", "float", False,
            "xa_xis_ActualAcceleration"),
    NodeDef("position", 'ns=3;s="xa xis".ActualPosition', "X 位置", "mm", "float", False,
            "xa_xis_ActualPosition"),
    NodeDef("velocity", 'ns=3;s="xa xis".ActualVelocity', "X 实际速度", "mm/s", "float", False,
            "xa_xis_ActualVelocity"),
]

# 方便按 key 查定义
NODE_MAP: dict[str, NodeDef] = {node.key: node for node in NODES}

# 数据库列 -> SQL 类型；布尔存 TINYINT(1)，数值存 DOUBLE
COLUMN_TYPES: dict[str, str] = {
    node.column: ("TINYINT(1)" if node.kind == "bool" else "DOUBLE")
    for node in NODES
}
```


`NodeDef` 的 7 个字段：

| 字段 | 作用 |
|---|---|
| `key` | 前端/API 用的短名 |
| `node_id` | OPC UA NodeId |
| `label` | 页面中文名 |
| `unit` | 单位 |
| `kind` | `bool` / `float` |
| `writable` | 是否允许网页写 |
| `column` | MySQL 列名 |

**检查点**：

```powershell
python -c "import config; print(len(config.NODES)); print(config.NODE_MAP['vx'])"
```

### 8.6 第 3 步：`sim_server.py`（没有现场设备也能跑）

这一步做什么：在本机起一个 OPC UA 仿真服务器，节点和现场一致。

为什么：现场 192.168.2.100 不一定随时能连，仿真器让你先调页面。

```python
```python
"""本地 OPC UA 仿真服务器：模拟 Final.py 里的 9 个节点。

用途：没有现场 192.168.2.100 时，用它在本机联调。
启动：
    python sim_server.py
然后在另一个终端把 OPC_URL 指向本机：
    $env:OPC_URL="opc.tcp://127.0.0.1:4840"
"""
import asyncio
import math
import time

from asyncua import Server, ua

ENDPOINT = "opc.tcp://127.0.0.1:4840"


async def simulate(speed_vx, speed_vy, accel, position, velocity):
    """每 0.5 秒根据 vx/vy 更新轴的实际值。"""
    last_vx = 1.5
    while True:
        vx = await speed_vx.read_value()
        vy = await speed_vy.read_value()
        dt = 0.5
        pos = await position.read_value() + vx * dt * 10
        acc = (vx - last_vx) / dt
        last_vx = vx

        await accel.write_value(ua.Variant(round(acc, 2), ua.VariantType.Double))
        await position.write_value(ua.Variant(round(pos, 2), ua.VariantType.Double))
        await velocity.write_value(ua.Variant(round(vx * 1000, 2), ua.VariantType.Double))
        await asyncio.sleep(dt)


async def main():
    server = Server()
    await server.init()
    server.set_endpoint(ENDPOINT)
    server.set_server_name("Local Final.py Simulator")

    await server.register_namespace("urn:dummy")      # ns=2
    idx = await server.register_namespace("urn:sim")  # ns=3
    objects = server.nodes.objects

    # 4 个布尔控制节点
    bool_nodes = {}
    for name in ("xBackward", "xForward", "yBackward", "yForward"):
        node = await objects.add_variable(
            ua.NodeId(f'"{name}"', idx), name, False, ua.VariantType.Boolean
        )
        await node.set_writable()
        bool_nodes[name] = node

    # 速度节点（可写，用于网页远程控制）
    speed_vx = await objects.add_variable(
        ua.NodeId('"速度"."vx"', idx), "vx", 1.5, ua.VariantType.Double
    )
    speed_vy = await objects.add_variable(
        ua.NodeId('"速度"."vy"', idx), "vy", 2.5, ua.VariantType.Double
    )
    await speed_vx.set_writable()
    await speed_vy.set_writable()

    # 轴的实际值（只读）
    accel = await objects.add_variable(
        ua.NodeId('"xa xis".ActualAcceleration', idx), "ActualAcceleration",
        0.0, ua.VariantType.Double,
    )
    position = await objects.add_variable(
        ua.NodeId('"xa xis".ActualPosition', idx), "ActualPosition",
        0.0, ua.VariantType.Double,
    )
    velocity = await objects.add_variable(
        ua.NodeId('"xa xis".ActualVelocity', idx), "ActualVelocity",
        1500.0, ua.VariantType.Double,
    )

    print(f"simulator ready: {ENDPOINT}, ns={idx}", flush=True)
    async with server:
        task = asyncio.create_task(simulate(speed_vx, speed_vy, accel, position, velocity))
        try:
            while True:
                await asyncio.sleep(1)
        finally:
            task.cancel()


if __name__ == "__main__":
    asyncio.run(main())
```
```

关键点：

- 先注册一个占位命名空间，再注册业务命名空间，业务就是 `ns=3`；
- `ua.NodeId('"xBackward"', 3)` 创建带引号的字符串 NodeId；
- `set_writable()` 允许网页写；
- `simulate()` 每 0.5 秒更新轴的实际值。

启动：

```powershell
python sim_server.py
```

输出：

```text
simulator ready: opc.tcp://127.0.0.1:4840, ns= 3
```

**检查点**：用 UaExpert 或另一个客户端能读到 9 个节点。

### 8.7 第 4 步：`opc_service.py`（连接、读、写）

这一步做什么：把 asyncua 的细节封装成一个类。

为什么：`main.py` 不应该关心 `Client`、`Variant`、`DataValue`，只调用 `opc.read_all()`。

```python
```python
"""OPC UA 读写封装：连接、读取 9 个节点、按类型写入、断开。

把 asyncua 的细节都关在这个文件里，main.py 只调用：
    opc.connect()
    opc.read_all()
    opc.write("xBackward", True)
"""
import asyncio
from datetime import datetime

from asyncua import Client, ua

import config


class OpcService:
    """一个最小的 OPC UA 客户端管理器。"""

    def __init__(self) -> None:
        self.client: Client | None = None
        self.connected: bool = False
        self.last_error: str = ""
        self._lock = asyncio.Lock()   # 防止同时发起多次连接

    async def connect(self) -> bool:
        """连接服务器；已连接则直接返回 True。"""
        async with self._lock:
            if self.connected and self.client is not None:
                return True
            try:
                client = Client(config.OPC_URL, timeout=5)
                await client.connect()
                self.client = client
                self.connected = True
                self.last_error = ""
                return True
            except Exception as exc:
                self.client = None
                self.connected = False
                self.last_error = f"{type(exc).__name__}: {exc}"
                return False

    async def disconnect(self) -> None:
        """断开连接，忽略断开过程中的异常。"""
        if self.client is not None:
            try:
                await self.client.disconnect()
            except Exception:
                pass
        self.client = None
        self.connected = False

    async def read_all(self) -> dict:
        """读取 config.NODES 里的所有节点。

        返回：
            {"xBackward": {"value": True, "status": "Good", "time": "..."},
             ...}
        单个节点失败不会影响其它节点。
        """
        if self.client is None or not self.connected:
            raise ConnectionError("OPC UA 未连接")

        result = {}
        now = datetime.now().strftime("%H:%M:%S")
        for node_def in config.NODES:
            item = {"value": None, "status": "Bad", "time": now}
            try:
                node = self.client.get_node(node_def.node_id)
                data_value = await node.read_data_value()
                item["value"] = data_value.Value.Value
                item["status"] = data_value.StatusCode.name
            except ua.UaStatusCodeError as exc:
                item["status"] = f"Bad({exc.code})"
            except Exception as exc:
                item["status"] = type(exc).__name__
            result[node_def.key] = item
        return result

    async def write(self, key: str, value) -> dict:
        """按节点自身类型写入一个值。

        步骤：
            1. 查配置，确认节点存在且允许写；
            2. 读节点类型（Boolean / Double / ...）；
            3. 把前端传来的值转成对应 Python 类型；
            4. 用 ua.Variant 打包写入。
        """
        node_def = config.NODE_MAP.get(key)
        if node_def is None:
            raise KeyError(f"未知节点: {key}")
        if not node_def.writable:
            raise PermissionError(f"节点不允许远程写入: {key}")
        if self.client is None or not self.connected:
            raise ConnectionError("OPC UA 未连接")

        node = self.client.get_node(node_def.node_id)
        variant_type = await node.read_data_type_as_variant_type()

        if node_def.kind == "bool":
            if isinstance(value, str):
                cast_value = value.strip().lower() in ("1", "true", "on", "yes", "是")
            else:
                cast_value = bool(value)
        else:
            cast_value = float(value)

        await node.write_value(ua.Variant(cast_value, variant_type))
        return {"key": key, "value": cast_value, "type": variant_type.name}
```
```

三个方法：

| 方法 | 作用 |
|---|---|
| `connect()` | 建立连接，失败返回 False |
| `read_all()` | 读 9 个节点，返回 `{key: {value,status,time}}` |
| `write(key, value)` | 按节点类型写入 |

读值的核心：

```python
data_value = await node.read_data_value()
value = data_value.Value.Value
status = data_value.StatusCode.name
```

写值的核心：

```python
variant_type = await node.read_data_type_as_variant_type()
await node.write_value(ua.Variant(cast_value, variant_type))
```

**检查点**：

```python
import asyncio, config
from opc_service import OpcService

async def main():
    opc = OpcService()
    print(await opc.connect())
    print(await opc.read_all())
    await opc.disconnect()

asyncio.run(main())
```

### 8.8 第 5 步：`db_service.py`（自动建库建表）

这一步做什么：把 9 个值写进 MySQL，读出来给 pandas。

为什么单独一层：SQL、连接、建表都在这里，页面不写 SQL。

```python
```python
"""MySQL 读写：建库、建表、补列、插入一行、读成 DataFrame、检查可用性。

数据库相关的 SQL 全部放在这里，页面和路由不直接写 SQL。
"""
import threading
import warnings
from datetime import datetime

import pandas as pd
import pymysql

import config

# 记录表结构是否已经确认过，避免每秒都执行 CREATE/ALTER
_schema_ready = False
_schema_lock = threading.Lock()


def get_conn(use_database: bool = True):
    """创建一个 pymysql 连接。"""
    cfg = dict(config.DB_CONFIG)
    if not use_database:
        cfg.pop("database", None)
    return pymysql.connect(**cfg)


def ensure_database() -> None:
    """数据库不存在时自动创建。"""
    conn = get_conn(use_database=False)
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{config.DB_CONFIG['database']}` "
                "DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
            )
        conn.commit()
    finally:
        conn.close()


def ensure_table() -> None:
    """按 config.COLUMN_TYPES 建表；已有表只补缺失的列。"""
    global _schema_ready
    if _schema_ready:
        return

    with _schema_lock:
        if _schema_ready:
            return
        ensure_database()
        table = config.TABLE_NAME
        col_defs = ",\n  ".join(
            f"`{name}` {sql_type} NULL" for name, sql_type in config.COLUMN_TYPES.items()
        )

        conn = get_conn()
        try:
            with conn.cursor() as cur:
                cur.execute(f"""
                    CREATE TABLE IF NOT EXISTS `{table}` (
                      `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
                      {col_defs},
                      `create_time` DATETIME(3) NOT NULL,
                      KEY `idx_create_time` (`create_time`)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                """)
                cur.execute(
                    "SELECT COLUMN_NAME FROM information_schema.COLUMNS "
                    "WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s",
                    (config.DB_CONFIG["database"], table),
                )
                existing = {row[0] for row in cur.fetchall()}
                for name, sql_type in config.COLUMN_TYPES.items():
                    if name not in existing:
                        cur.execute(
                            f"ALTER TABLE `{table}` ADD COLUMN `{name}` {sql_type} NULL"
                        )
            conn.commit()
        finally:
            conn.close()
        _schema_ready = True


def insert_snapshot(values: dict, ts: datetime) -> None:
    """把一次采集写入一行；values 的 key 是 NodeDef.key。"""
    ensure_table()
    columns = [node.column for node in config.NODES]
    params = [values.get(node.key) for node in config.NODES]
    placeholders = ", ".join(["%s"] * (len(columns) + 1))
    col_sql = ", ".join(f"`{c}`" for c in columns)

    sql = (
        f"INSERT INTO `{config.TABLE_NAME}` ({col_sql}, `create_time`) "
        f"VALUES ({placeholders})"
    )

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, [*params, ts])
        conn.commit()
    finally:
        conn.close()


def load_dataframe(limit: int = 300) -> pd.DataFrame:
    """读取最近 N 行，按时间升序返回 DataFrame。"""
    conn = get_conn()
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            df = pd.read_sql(
                f"SELECT * FROM `{config.TABLE_NAME}` ORDER BY id DESC LIMIT %s",
                conn, params=(limit,),
            )
    finally:
        conn.close()

    if df.empty:
        return df
    if "create_time" in df.columns:
        df["create_time"] = pd.to_datetime(df["create_time"])
        df = df.sort_values("create_time").reset_index(drop=True)
    return df


def is_available() -> bool:
    """快速检查数据库是否可连接。"""
    try:
        conn = get_conn()
        conn.close()
        return True
    except Exception:
        return False
```
```

关键逻辑：

1. `ensure_database()`：`CREATE DATABASE IF NOT EXISTS`；
2. `ensure_table()`：建表；已有表查 `information_schema` 后补列；
3. `insert_snapshot()`：参数化插入；
4. `load_dataframe()`：`pd.read_sql` 读最近 N 行。

为什么必须补列：你原来的表只有 6 列，新项目有 3 个轴节点，不补列插入会报 1054。

**检查点**：

```python
import db_service
db_service.ensure_table()
print(db_service.is_available())
```

### 8.9 第 6 步：`chart_service.py`（三张趋势图）

这一步做什么：把 DataFrame 的一列画成 PNG。

为什么用 PNG：浏览器 `<img src="/chart/trend.png?column=...">` 最省事，不需要前端图表库。

```python
```python
"""matplotlib 图表：把 DataFrame 的一列画成「原始值 + 滑动平均」PNG。"""
import io

import matplotlib
matplotlib.use("Agg")          # 服务器没有显示器，必须用无界面后端
import matplotlib.pyplot as plt
import pandas as pd

# 中文字体，避免图表中文变成方框
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False


def trend_png(df: pd.DataFrame, column: str, window: int = 10) -> bytes:
    """画一张趋势图，返回 PNG 的字节内容。"""
    if column not in df.columns:
        raise KeyError(f"列不存在: {column}")

    x = df["create_time"] if "create_time" in df.columns else df.index
    series = pd.to_numeric(df[column], errors="coerce")

    fig, ax = plt.subplots(figsize=(8.6, 3.2), dpi=130)
    ax.plot(x, series, color="#94a3b8", linewidth=1.0, label="原始值")
    ax.plot(x, series.rolling(window).mean(), color="#0f766e",
            linewidth=2.2, label=f"{window} 点滑动平均")
    ax.set_title(f"{column} 趋势", loc="left", fontsize=13)
    ax.set_ylabel(column)
    ax.grid(True, linestyle="--", alpha=0.35)
    ax.legend(loc="upper right", fontsize=9, frameon=False)
    fig.autofmt_xdate()
    fig.tight_layout()

    buffer = io.BytesIO()
    fig.savefig(buffer, format="png", facecolor="white", bbox_inches="tight")
    plt.close(fig)
    return buffer.getvalue()


def summary_records(df: pd.DataFrame) -> list[dict]:
    """pandas describe() -> 模板可遍历的列表。"""
    numeric = df.select_dtypes(include="number")
    if numeric.empty:
        return []
    desc = numeric.describe().T.reset_index().rename(columns={"index": "列名"})
    return desc.round(3).to_dict(orient="records")


def csv_bytes(df: pd.DataFrame) -> bytes:
    """导出 CSV（utf-8-sig 让 Excel 打开中文不乱码）。"""
    return df.to_csv(index=False).encode("utf-8-sig")
```
```

三张图分别对应：

- `xa_xis_ActualAcceleration`：X 加速度
- `xa_xis_ActualPosition`：X 位置
- `xa_xis_ActualVelocity`：X 实际速度

**检查点**：

```python
import db_service, chart_service
df = db_service.load_dataframe()
open("test.png", "wb").write(chart_service.trend_png(df, "xa_xis_ActualVelocity"))
```

### 8.10 第 7 步：`main.py`（把一切串起来）

这一步做什么：FastAPI 应用、后台采集任务、页面路由、API、图表接口、导出。

```python
```python
"""完整案例：把 Final.py 的采集平台做成网页版。

功能：
    - 后台每秒读 9 个 OPC 节点（连不上自动用模拟数据）
    - 写入 MySQL（data_record_auto），失败则只保存在内存
    - 网页实时显示数值 / 趋势图
    - 网页远程写入布尔节点和速度节点
    - 历史数据统计与 CSV 导出

启动：
    uvicorn main:app --reload
    # 本地调试（先运行 sim_server.py）：
    $env:OPC_URL="opc.tcp://127.0.0.1:4840"
"""
import asyncio
import math
import time
from collections import deque
from contextlib import asynccontextmanager, suppress
from datetime import datetime
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

import chart_service
import config
import db_service
from opc_service import OpcService

BASE_DIR = Path(__file__).resolve().parent

opc = OpcService()
HISTORY: deque[dict] = deque(maxlen=600)
LATEST: dict = {"time": "--:--:--", "source": "starting", "values": {},
                "opc": False, "db": False}
DB_OK = False

# 模拟模式下，远程写入直接改这些值
SIM_VALUES = {node.key: (False if node.kind == "bool" else 0.0) for node in config.NODES}
SIM_VALUES.update({"vx": 1.5, "vy": 2.5, "accel": 0.0, "position": 0.0, "velocity": 1500.0})


def simulate_readings() -> dict:
    """没有现场 OPC 时，用数学公式造一组数据。"""
    now = datetime.now().strftime("%H:%M:%S")
    t = time.time()

    SIM_VALUES["accel"] = round(math.sin(t / 5) * 2.5, 3)
    SIM_VALUES["position"] = round(float(SIM_VALUES["position"]) + float(SIM_VALUES["vx"]) * 0.5, 3)
    SIM_VALUES["velocity"] = round(float(SIM_VALUES["vx"]) * 1000, 3)

    values = {}
    for node in config.NODES:
        value = SIM_VALUES[node.key]
        if node.kind == "bool":
            value = bool(value)
        else:
            value = round(float(value), 3)
        values[node.key] = {"value": value, "status": "Good(模拟)", "time": now}
    return values


async def collect_loop() -> None:
    """每秒采集一次：OPC -> 内存 -> MySQL。"""
    global LATEST, DB_OK

    while True:
        started = time.time()
        source = "sim"

        if not opc.connected:
            await opc.connect()

        if opc.connected:
            try:
                values = await opc.read_all()
                source = "opc"
            except Exception:
                await opc.disconnect()
                values = simulate_readings()
        else:
            values = simulate_readings()

        now = datetime.now()
        LATEST = {
            "time": now.strftime("%H:%M:%S"),
            "source": source,
            "values": values,
            "opc": opc.connected,
            "db": DB_OK,
        }

        row = {"create_time": now}
        for node in config.NODES:
            row[node.column] = values.get(node.key, {}).get("value")
        HISTORY.appendleft(row)

        if config.USE_DB:
            try:
                flat = {node.key: row[node.column] for node in config.NODES}
                await asyncio.to_thread(db_service.insert_snapshot, flat, now)
                DB_OK = True
            except Exception:
                DB_OK = False

        elapsed = time.time() - started
        await asyncio.sleep(max(0.1, 1.0 - elapsed))


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(collect_loop())
    try:
        yield
    finally:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task
        await opc.disconnect()


app = FastAPI(
    title="OPC UA 监控平台（Final.py 网页版）",
    version="1.0.0",
    description="采集 / 可视化 / 远程控制",
    lifespan=lifespan,
)
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")

NUMERIC_NODES = [node for node in config.NODES if node.kind == "float"]
BOOL_NODES = [node for node in config.NODES if node.kind == "bool"]
WRITABLE_NUMERIC = [node for node in NUMERIC_NODES if node.writable]


def get_dataframe() -> pd.DataFrame:
    """优先用 MySQL 的数据；数据库不可用时用内存 HISTORY。"""
    if config.USE_DB and DB_OK:
        try:
            df = db_service.load_dataframe(300)
            if not df.empty:
                return df
        except Exception:
            pass

    if HISTORY:
        df = pd.DataFrame(list(HISTORY))
        if "create_time" in df.columns:
            df["create_time"] = pd.to_datetime(df["create_time"])
            df = df.sort_values("create_time").reset_index(drop=True)
        return df
    return pd.DataFrame()


@app.get("/", include_in_schema=False)
async def dashboard(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={
            "title": "监控仪表盘",
            "numeric_nodes": NUMERIC_NODES,
            "bool_nodes": BOOL_NODES,
            "writable_numeric": WRITABLE_NUMERIC,
        },
    )


@app.get("/history", include_in_schema=False)
async def history_page(request: Request):
    df = await asyncio.to_thread(get_dataframe)
    stats = chart_service.summary_records(df)
    rows, columns = [], []
    if not df.empty:
        preferred = [
            "create_time", "速度_vx", "速度_vy",
            "xa_xis_ActualPosition", "xa_xis_ActualAcceleration",
            "xa_xis_ActualVelocity",
        ]
        display_cols = [c for c in preferred if c in df.columns]
        view = df.tail(15)[display_cols].iloc[::-1].copy()
        if "create_time" in view.columns:
            view["create_time"] = view["create_time"].dt.strftime("%Y-%m-%d %H:%M:%S")
        rows = view.to_dict(orient="records")
        columns = list(view.columns)
    return templates.TemplateResponse(
        request=request,
        name="history.html",
        context={
            "title": "历史数据",
            "stats": stats,
            "rows": rows,
            "columns": columns,
            "source": "MySQL" if (config.USE_DB and DB_OK) else "内存",
            "total": len(df),
            "ts": int(time.time()),
        },
    )


@app.get("/chart/trend.png", include_in_schema=False)
async def chart_trend(
    column: str = Query(..., description="列名"),
    window: int = Query(10, ge=2, le=60),
):
    df = await asyncio.to_thread(get_dataframe)
    try:
        png = await asyncio.to_thread(chart_service.trend_png, df, column, window)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return Response(content=png, media_type="image/png",
                    headers={"Cache-Control": "no-store"})


@app.get("/data/export.csv", include_in_schema=False)
async def export_csv():
    df = await asyncio.to_thread(get_dataframe)
    data = await asyncio.to_thread(chart_service.csv_bytes, df)
    return Response(
        content=data,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="opc_history.csv"'},
    )


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------
@app.get("/api/status", summary="当前 9 个节点的值")
async def api_status():
    return {
        "time": LATEST["time"],
        "source": LATEST["source"],
        "opc": LATEST["opc"],
        "db": LATEST["db"],
        "values": LATEST["values"],
        "nodes": [
            {
                "key": node.key, "label": node.label, "unit": node.unit,
                "kind": node.kind, "writable": node.writable, "column": node.column,
            }
            for node in config.NODES
        ],
    }


@app.get("/api/history", summary="最近 N 条记录")
async def api_history(limit: int = Query(20, ge=1, le=200)):
    return list(HISTORY)[:limit]


@app.get("/api/stats", summary="pandas 统计摘要")
async def api_stats():
    df = await asyncio.to_thread(get_dataframe)
    return {"rows": len(df), "stats": chart_service.summary_records(df)}


@app.get("/api/health", summary="健康检查")
async def health():
    return {"status": "ok", "opc": opc.connected, "db": DB_OK}


class WriteIn(BaseModel):
    """远程写入的请求体。"""
    key: str = Field(..., description="节点短名，例如 xBackward / vx")
    value: bool | float | str = Field(..., description="目标值")


@app.post("/api/write", summary="远程写入节点")
async def api_write(payload: WriteIn):
    node = config.NODE_MAP.get(payload.key)
    if node is None:
        raise HTTPException(status_code=404, detail=f"未知节点: {payload.key}")
    if not node.writable:
        raise HTTPException(status_code=403, detail=f"节点只读: {payload.key}")

    if opc.connected:
        try:
            result = await opc.write(payload.key, payload.value)
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"写入失败: {exc}")
        return {"ok": True, "simulated": False, **result}

    # OPC 不在线：改模拟值，方便本地演示
    if node.kind == "bool":
        SIM_VALUES[node.key] = str(payload.value).lower() in ("1", "true", "on", "yes", "是")
    else:
        SIM_VALUES[node.key] = float(payload.value)
    return {"ok": True, "simulated": True, "key": node.key, "value": SIM_VALUES[node.key]}


@app.exception_handler(404)
async def not_found(request: Request, exc):
    if request.url.path.startswith("/api/"):
        detail = getattr(exc, "detail", "Not Found")
        return JSONResponse({"detail": detail}, status_code=404)
    return templates.TemplateResponse(
        request=request, name="404.html",
        context={"path": request.url.path}, status_code=404,
    )
```
```

`collect_loop()` 每秒做四件事：

1. 尝试连 OPC；
2. 读 9 个节点，失败就模拟；
3. 更新 `LATEST`、`HISTORY`；
4. 插入 MySQL（失败就只留内存）。

路由：

| 路由 | 作用 |
|---|---|
| `/` | 仪表盘 |
| `/history` | 历史数据 |
| `/chart/trend.png` | 趋势图 |
| `/data/export.csv` | 导出 |
| `/api/status` | 9 个值 + 状态 |
| `/api/history` | 最近记录 |
| `/api/stats` | pandas 统计 |
| `/api/write` | 远程写 |
| `/api/health` | 健康检查 |

**检查点**：

```powershell
uvicorn main:app --reload
```

访问 `/api/health`，应返回：

```json
{"status":"ok","opc":true,"db":true}
```

### 8.11 第 8 步：模板

这一步做什么：把页面结构写出来。

`templates/base.html`：

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}OPC 监控平台{% endblock %}</title>
  <link rel="stylesheet" href="/static/css/style.css">
</head>
<body>
  <nav class="nav">
    <a class="nav__brand" href="/">🏭 OPC 监控平台</a>
    <div class="nav__links">
      <a href="/">仪表盘</a>
      <a href="/history">历史数据</a>
      <a href="/docs" target="_blank" rel="noreferrer">API 文档</a>
    </div>
  </nav>

  <main class="container">
    {% block content %}{% endblock %}
  </main>

  <footer class="footer">
    Final.py 网页版 · FastAPI + asyncua + pymysql + pandas + matplotlib
  </footer>

  {% block scripts %}{% endblock %}
</body>
</html>
```

`templates/dashboard.html`：

```html
{% extends "base.html" %}

{% block title %}仪表盘 · OPC 监控平台{% endblock %}

{% block content %}
<section class="page-head">
  <div>
    <h1>产线实时监控</h1>
    <p class="muted">每秒采集 9 个节点 · 最后更新 <span id="updated">--:--:--</span></p>
  </div>
  <div class="statusbar">
    <span class="pill" id="opc-badge">OPC：--</span>
    <span class="pill" id="db-badge">MySQL：--</span>
    <span class="pill pill--muted" id="source-badge">数据源：--</span>
  </div>
</section>

<!-- 5 个数值指标：速度、加速度、位置、实际速度 -->
<section class="cards cards--five">
  {% for node in numeric_nodes %}
  <article class="card" id="card-{{ node.key }}">
    <div class="card__top">
      <span class="card__label">{{ node.label }}</span>
      <span class="badge">实时</span>
    </div>
    <p class="card__value">
      <span id="value-{{ node.key }}">--</span><small>{{ node.unit }}</small>
    </p>
    <p class="card__hint">NodeId: {{ node.node_id }}</p>
  </article>
  {% endfor %}
</section>

<!-- 4 个布尔控制节点：点击切换 -->
<section class="panel">
  <h2>远程控制（布尔节点）</h2>
  <div class="switch-grid">
    {% for node in bool_nodes %}
    <button class="switch" type="button" data-key="{{ node.key }}" data-state="false">
      <span class="switch__label">{{ node.label }}</span>
      <span class="switch__state">关</span>
    </button>
    {% endfor %}
  </div>
  <p class="muted">点击按钮会调用 <code>POST /api/write</code>；OPC 不在线时只改模拟值。</p>
</section>

<!-- 数值远程写入：速度 vx / vy -->
<section class="panel">
  <h2>远程控制（数值节点）</h2>
  <form class="form" id="write-form">
    <label for="write-key">节点</label>
    <select id="write-key">
      {% for node in writable_numeric %}
      <option value="{{ node.key }}">{{ node.label }}（{{ node.unit }}）</option>
      {% endfor %}
    </select>
    <label for="write-value">目标值</label>
    <input id="write-value" type="number" step="0.1" value="3.0">
    <button type="submit">下发</button>
    <span class="form__msg" id="write-msg"></span>
  </form>
</section>

<!-- 趋势图：X 加速度 / 位置 / 实际速度，matplotlib 动态生成 -->
<section class="panel">
  <h2>趋势图：X 加速度 / 位置 / 实际速度</h2>
  <div class="chart-grid chart-grid--three">
    <figure class="chart">
      <img class="trend-chart" data-column="xa_xis_ActualAcceleration"
           src="/chart/trend.png?column=xa_xis_ActualAcceleration&window=10"
           alt="X 加速度趋势">
      <figcaption>X 加速度 · mm/s²</figcaption>
    </figure>
    <figure class="chart">
      <img class="trend-chart" data-column="xa_xis_ActualPosition"
           src="/chart/trend.png?column=xa_xis_ActualPosition&window=10"
           alt="X 位置趋势">
      <figcaption>X 位置 · mm</figcaption>
    </figure>
    <figure class="chart">
      <img class="trend-chart" data-column="xa_xis_ActualVelocity"
           src="/chart/trend.png?column=xa_xis_ActualVelocity&window=10"
           alt="X 实际速度趋势">
      <figcaption>X 实际速度 · mm/s</figcaption>
    </figure>
  </div>
</section>

<!-- 最近记录 -->
<section class="panel">
  <h2>最近采集</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>时间</th>
          <th>X 速度</th>
          <th>Y 速度</th>
          <th>X 位置</th>
          <th>X 加速度</th>
        </tr>
      </thead>
      <tbody id="recent-body">
        <tr><td colspan="5" class="empty">等待采集…</td></tr>
      </tbody>
    </table>
  </div>
</section>
{% endblock %}

{% block scripts %}
<script src="/static/js/dashboard.js"></script>
{% endblock %}
```

`templates/history.html`：

```html
{% extends "base.html" %}

{% block title %}历史数据 · OPC 监控平台{% endblock %}

{% block content %}
<section class="page-head">
  <div>
    <h1>历史数据</h1>
    <p class="muted">
      数据源：{{ source }} · 共 {{ total }} 条 · pandas 统计 + matplotlib 趋势
    </p>
  </div>
  <a class="button" href="/data/export.csv">导出 CSV</a>
</section>

<section class="chart-grid chart-grid--three">
  <figure class="chart">
    <img src="/chart/trend.png?column=xa_xis_ActualAcceleration&window=10&t={{ ts }}"
         alt="X 加速度趋势">
    <figcaption>X 加速度 · 原始值 + 10 点滑动平均</figcaption>
  </figure>
  <figure class="chart">
    <img src="/chart/trend.png?column=xa_xis_ActualPosition&window=10&t={{ ts }}"
         alt="X 位置趋势">
    <figcaption>X 位置 · 原始值 + 10 点滑动平均</figcaption>
  </figure>
  <figure class="chart">
    <img src="/chart/trend.png?column=xa_xis_ActualVelocity&window=10&t={{ ts }}"
         alt="X 实际速度趋势">
    <figcaption>X 实际速度 · 原始值 + 10 点滑动平均</figcaption>
  </figure>
</section>

<section class="panel">
  <h2>统计摘要（pandas describe）</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>列名</th><th>count</th><th>mean</th><th>std</th><th>min</th><th>max</th></tr>
      </thead>
      <tbody>
        {% for row in stats %}
        <tr>
          <td>{{ row['列名'] }}</td>
          <td>{{ row['count'] }}</td>
          <td>{{ row['mean'] }}</td>
          <td>{{ row['std'] }}</td>
          <td>{{ row['min'] }}</td>
          <td>{{ row['max'] }}</td>
        </tr>
        {% else %}
        <tr><td colspan="6" class="empty">暂无数据</td></tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
</section>

<section class="panel">
  <h2>最近 15 条</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>{% for col in columns %}<th>{{ col }}</th>{% endfor %}</tr>
      </thead>
      <tbody>
        {% for row in rows %}
        <tr>{% for col in columns %}<td>{{ row[col] }}</td>{% endfor %}</tr>
        {% else %}
        <tr><td colspan="12" class="empty">暂无数据</td></tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
</section>
{% endblock %}
```

`templates/404.html`：

```html
{% extends "base.html" %}

{% block title %}404 · OPC 监控平台{% endblock %}

{% block content %}
<section class="panel" style="text-align:center; padding: 60px 24px;">
  <h1 style="font-size: 64px; margin: 0;">404</h1>
  <p class="muted">页面不存在：<code>{{ path }}</code></p>
  <p><a class="button" href="/">返回仪表盘</a></p>
</section>
{% endblock %}
```

模板要点：

- `{% extends "base.html" %}` 复用导航/页脚；
- `{% block content %}` 填内容；
- `{{ node.key }}` 生成 `id="value-vx"`，JS 靠它找元素；
- `{{ ts }}` 给图片加时间戳，避免缓存。

**检查点**：访问 `/` 能看到 5 张卡、4 个开关、3 张图（图可能暂时空白）。

### 8.12 第 9 步：CSS

这一步做什么：让页面好看、布局正确。

```css
/* ==========================================================================
   设备监控平台样式表
   结构：
     1. 变量与全局重置
     2. 顶部导航
     3. 页面容器 / 标题
     4. 指标卡（Grid）
     5. 面板 / 表单 / 按钮
     6. 表格
     7. 响应式
   ========================================================================== */

/* 1. 变量与全局重置 ------------------------------------------------------- */
:root {
  --bg: #f1f5f9;          /* 页面背景 */
  --surface: #ffffff;     /* 卡片背景 */
  --text: #0f172a;        /* 主文字 */
  --muted: #64748b;       /* 次要文字 */
  --border: #e2e8f0;      /* 边框 */
  --brand: #0f766e;       /* 品牌色（青绿） */
  --ok: #16a34a;          /* 正常 */
  --warn: #dc2626;        /* 告警 */
  --radius: 14px;
  --shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

/* 让 padding / border 计入宽度，布局计算更直观 */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "Segoe UI", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
  line-height: 1.6;
}

h1, h2, p {
  margin: 0;
}

code {
  padding: 2px 6px;
  border-radius: 6px;
  background: #e2e8f0;
  font-family: Consolas, monospace;
  font-size: 0.9em;
}

.muted {
  color: var(--muted);
  font-size: 14px;
}

/* 2. 顶部导航 ------------------------------------------------------------- */
.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 60px;
  padding: 0 28px;
  background: #0f172a;
  color: #e2e8f0;
}

.nav__brand {
  color: #ffffff;
  font-weight: 700;
  text-decoration: none;
  letter-spacing: 0.5px;
}

.nav__links {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
}

.nav__links a {
  color: #cbd5e1;
  font-size: 14px;
  text-decoration: none;
  padding: 4px 2px;
  border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}

/* 鼠标悬停时高亮，:hover 是最常用的伪类 */
.nav__links a:hover {
  color: #ffffff;
  border-bottom-color: #2dd4bf;
}

/* 3. 页面容器 / 标题 ------------------------------------------------------ */
.container {
  max-width: 1120px;
  margin: 28px auto 40px;
  padding: 0 24px;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.page-head h1 {
  font-size: 26px;
  letter-spacing: 0.5px;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  background: #dcfce7;
  color: #15803d;
}

.pill--alarm {
  background: #fee2e2;
  color: #b91c1c;
}

/* 4. 指标卡（Grid） ------------------------------------------------------- */
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 三列等宽 */
  gap: 18px;
}

/* 本项目有 5 个数值指标，单独给一个五列布局 */
.cards--five {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

/* 五列时卡片变窄，数字字号调小，避免 10000.000 被截断 */
.cards--five .card__value {
  font-size: 30px;
}

.cards--five .card__hint {
  font-size: 11px;
}

.card {
  position: relative;
  padding: 20px 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
}

/* 顶部彩色条：正常绿色，告警红色 */
.card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 4px;
  background: var(--ok);
}

.card[data-status="warning"]::before {
  background: var(--warn);
}

.card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card__label {
  color: var(--muted);
  font-size: 14px;
  letter-spacing: 1px;
}

.card__value {
  margin: 10px 0 4px;
  font-size: 40px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;   /* 数字等宽，跳动时不抖 */
}

.card__value small {
  margin-left: 6px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
}

.card__hint {
  color: var(--muted);
  font-size: 12px;
}

.badge {
  padding: 2px 10px;
  border-radius: 999px;
  background: #dcfce7;
  color: #15803d;
  font-size: 12px;
  font-weight: 600;
}

.card[data-status="warning"] .badge {
  background: #fee2e2;
  color: #b91c1c;
}

/* 5. 面板 / 表单 / 按钮 --------------------------------------------------- */
.panel {
  margin-top: 18px;
  padding: 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.panel h2 {
  margin-bottom: 14px;
  font-size: 17px;
}

.form {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.form label {
  font-size: 14px;
  color: var(--muted);
}

.form input {
  width: 140px;
  padding: 9px 12px;
  font-size: 15px;
  color: var(--text);
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: 9px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form input:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.15);
}

.form button,
.button {
  padding: 9px 20px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  background: var(--brand);
  border: 0;
  border-radius: 9px;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.2s, transform 0.1s;
}

.form button:hover,
.button:hover {
  background: #0d5f59;
}

.form button:active {
  transform: translateY(1px);
}

.form__msg {
  font-size: 14px;
  color: var(--ok);
}

.form__msg--error {
  color: var(--warn);
}

/* 6. 表格 ----------------------------------------------------------------- */
.table-wrap {
  overflow-x: auto;   /* 小屏幕可横向滚动，不撑破布局 */
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

th, td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

th {
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  background: #f8fafc;
}

tbody tr:hover {
  background: #f8fafc;
}

td.empty {
  padding: 26px;
  color: var(--muted);
  text-align: center;
}

/* 图表区：默认两列；加 .chart-grid--three 变三列，窄屏自动换行 */
.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 18px;
}

/* 三张图：加速度 / 位置 / 实际速度 */
.chart-grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.chart {
  margin: 0;
  padding: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.chart img {
  display: block;
  width: 100%;
  border-radius: 8px;
}

.chart figcaption {
  margin-top: 8px;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}

/* 状态徽标：OPC / MySQL / 数据源 */
.statusbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill--ok {
  background: #dcfce7;
  color: #15803d;
}

.pill--bad {
  background: #fee2e2;
  color: #b91c1c;
}

.pill--muted {
  background: #e2e8f0;
  color: #475569;
}

/* 布尔节点开关 */
.switch-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.switch:hover {
  border-color: var(--brand);
}

.switch[data-state="true"] {
  background: #dcfce7;
  border-color: #86efac;
}

.switch__state {
  color: var(--muted);
  font-weight: 700;
}

.switch[data-state="true"] .switch__state {
  color: #15803d;
}

/* 趋势图图片 */
.chart-img {
  display: block;
  width: 100%;
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 10px;
}

/* 7. 响应式：窄屏时卡片改成一列 ------------------------------------------ */
@media (max-width: 1150px) {
  .cards--five {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .chart-grid--three {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .cards {
    grid-template-columns: 1fr;
  }

  .cards--five {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chart-grid {
    grid-template-columns: 1fr;
  }

  .page-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .nav {
    height: auto;
    padding: 12px 18px;
    align-items: flex-start;
    flex-direction: column;
  }

  .container {
    padding: 0 16px;
  }
}

@media (max-width: 760px) {
  .cards--five {
    grid-template-columns: 1fr;
  }

  .switch-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 页脚 */
.footer {
  padding: 18px 0 30px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}
```

重点：

| 选择器 | 作用 |
|---|---|
| `.cards--five` | 5 张指标卡一行 |
| `.card::before` | 顶部色条 |
| `.switch[data-state="true"]` | 开关打开变绿 |
| `.chart-grid--three` | 3 张图一行 |
| `@media` | 窄屏单列 |

**检查点**：窗口缩窄，卡片自动换行，不出现横向滚动条。

### 8.13 第 10 步：JavaScript

这一步做什么：每秒轮询状态、更新卡片、处理开关和数值下发、刷新 3 张图。

```javascript
// 仪表盘前端：轮询 /api/status、控制写入、刷新图表
const $ = (selector) => document.querySelector(selector);

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail ? JSON.stringify(data.detail) : `HTTP ${response.status}`);
  }
  return data;
}

function setPill(element, ok, text) {
  element.textContent = text;
  element.className = "pill " + (ok ? "pill--ok" : "pill--bad");
}

/** 更新 5 个数值卡片和 4 个开关 */
function renderStatus(data) {
  setPill($("#opc-badge"), data.opc, data.opc ? "OPC：已连接" : "OPC：未连接");
  setPill($("#db-badge"), data.db, data.db ? "MySQL：已连接" : "MySQL：未连接");

  const sourceText = data.source === "opc" ? "现场 OPC" : "本地模拟";
  $("#source-badge").textContent = `数据源：${sourceText}`;
  $("#updated").textContent = data.time;

  data.nodes.forEach((node) => {
    const item = data.values[node.key];
    if (!item) return;

    if (node.kind === "float") {
      const el = document.getElementById(`value-${node.key}`);
      if (el) {
        const number = Number(item.value);
        el.textContent = Number.isFinite(number) ? number.toFixed(3) : "--";
      }
    } else {
      const button = document.querySelector(`.switch[data-key="${node.key}"]`);
      if (button) {
        const on = Boolean(item.value);
        button.dataset.state = on ? "true" : "false";
        button.querySelector(".switch__state").textContent = on ? "开" : "关";
      }
    }
  });
}

async function loadStatus() {
  try {
    renderStatus(await fetchJSON("/api/status"));
  } catch (error) {
    console.error("加载状态失败:", error);
    $("#updated").textContent = "连接失败";
  }
}

/** 把后端返回的 ISO 时间（2026-10-31T21:11:02.704552）变成好看的样子 */
function formatTime(value) {
  if (!value) return "";
  return String(value).replace("T", " ").slice(0, 19);
}

/** 最近采集表格 */
async function loadRecent() {
  try {
    const rows = await fetchJSON("/api/history?limit=8");
    const tbody = $("#recent-body");
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty">等待采集…</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map((row) => `
      <tr>
        <td>${formatTime(row.create_time)}</td>
        <td>${row["速度_vx"] ?? ""}</td>
        <td>${row["速度_vy"] ?? ""}</td>
        <td>${row["xa_xis_ActualPosition"] ?? ""}</td>
        <td>${row["xa_xis_ActualAcceleration"] ?? ""}</td>
      </tr>
    `).join("");
  } catch (error) {
    console.error("加载历史失败:", error);
  }
}

/** 远程写入：布尔或数值 */
async function writeNode(key, value) {
  const message = $("#write-msg");
  message.textContent = "下发中…";
  message.classList.remove("form__msg--error");
  try {
    const result = await fetchJSON("/api/write", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    message.textContent = result.simulated
      ? `已写入模拟值：${key} = ${result.value}`
      : `已写入设备：${key} = ${result.value}（${result.type}）`;
    await loadStatus();
  } catch (error) {
    message.textContent = `写入失败：${error.message}`;
    message.classList.add("form__msg--error");
  }
}

// 4 个布尔开关
document.querySelectorAll(".switch").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;
    const next = button.dataset.state !== "true";   // 当前是关 -> 写 true
    writeNode(key, next);
  });
});

// 数值写入表单
$("#write-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const key = $("#write-key").value;
  const value = Number($("#write-value").value);
  writeNode(key, value);
});

// 3 张图每 3 秒刷新一次（加时间戳避免浏览器缓存）
setInterval(() => {
  document.querySelectorAll(".trend-chart").forEach((img) => {
    const column = img.dataset.column;
    img.src = `/chart/trend.png?column=${encodeURIComponent(column)}&window=10&t=${Date.now()}`;
  });
}, 3000);

loadStatus();
loadRecent();
setInterval(loadStatus, 1000);
setInterval(loadRecent, 5000);
```

流程：

```text
loadStatus()  -> /api/status -> 更新 5 张卡 + 4 个开关 + 状态徽标
loadRecent()  -> /api/history -> 更新最近表格
setInterval(loadStatus, 1000)
setInterval(loadRecent, 5000)
setInterval(刷新 3 张图, 3000)
点击开关 -> POST /api/write
提交数值 -> POST /api/write
```

**检查点**：F12 → Network，能看到每秒一次 `/api/status`。

### 8.14 第 11 步：Streamlit 版

这一步做什么：用另一种方式快速做一个数据看板，对比 FastAPI。

```python
"""Streamlit 入门示例：读取 MySQL 里的 OPC 数据并展示。

运行：
    streamlit run streamlit_app.py --server.port 8501

Streamlit 的特点：
    脚本从上到下执行；每次交互（点按钮、拖滑块）都会重新跑一遍脚本。
    所以数据读取用 @st.cache_data 缓存，避免每次刷新都查库。
"""
import numpy as np
import pandas as pd
import streamlit as st

import chart_service
import config
import db_service

# 页面配置：标题、图标、布局宽度
st.set_page_config(page_title="OPC 数据看板", page_icon="📈", layout="wide")

st.title("📈 OPC UA 数据看板（Streamlit 版）")
st.caption("数据来自 MySQL 的 data_record_auto；连不上时自动使用演示数据。")


def demo_dataframe(rows: int = 300) -> pd.DataFrame:
    """没有数据库时，用 numpy 造一份和采集表同结构的数据。"""
    rng = np.random.default_rng(42)
    t = np.arange(rows)
    return pd.DataFrame({
        "create_time": pd.date_range(end=pd.Timestamp.now().floor("s"), periods=rows, freq="s"),
        "xBackward": (np.sin(t / 17) > 0).astype(int),
        "xForward": (np.sin(t / 17 + np.pi) > 0).astype(int),
        "yBackward": (np.cos(t / 23) > 0).astype(int),
        "yForward": (np.cos(t / 23 + np.pi) > 0).astype(int),
        "速度_vx": np.round(3 + 0.6 * np.sin(t / 18) + rng.normal(0, 0.03, rows), 3),
        "速度_vy": np.round(2.5 + 0.4 * np.cos(t / 21) + rng.normal(0, 0.03, rows), 3),
        "xa_xis_ActualAcceleration": np.round(2 * np.sin(t / 8) + rng.normal(0, 0.1, rows), 3),
        "xa_xis_ActualPosition": np.round(1000 + 8 * t + 40 * np.sin(t / 10), 3),
        "xa_xis_ActualVelocity": np.round(3000 + 500 * np.sin(t / 9), 3),
    })


@st.cache_data(ttl=5, show_spinner=False)
def load_data(limit: int = 500) -> tuple[pd.DataFrame, str]:
    """优先读 MySQL；失败时返回演示数据。ttl=5 表示 5 秒内重复调用不再查库。"""
    try:
        df = db_service.load_dataframe(limit)
        if not df.empty:
            return df, "MySQL"
    except Exception:
        pass
    return demo_dataframe(limit), "演示数据"


# 侧边栏：控件
with st.sidebar:
    st.header("控制面板")
    limit = st.slider("读取最近多少条", min_value=50, max_value=500, value=200, step=50)
    window = st.slider("滑动平均窗口", min_value=3, max_value=30, value=10, step=1)
    if st.button("刷新数据", use_container_width=True):
        st.cache_data.clear()
        st.rerun()
    st.divider()
    st.write("OPC 地址：", config.OPC_URL)
    st.write("数据表：", config.TABLE_NAME)
    st.write("提示：先运行 `python sim_server.py` 和 `uvicorn main:app`，数据才会持续增长。")

df, source = load_data(limit)
df = df.tail(limit).reset_index(drop=True)

st.info(f"数据源：{source} · 共 {len(df)} 行 · 时间范围 {df['create_time'].min()} ~ {df['create_time'].max()}")

# 顶部 4 个指标卡
latest = df.iloc[-1]
c1, c2, c3, c4 = st.columns(4)
c1.metric("X 速度", f"{latest['速度_vx']:.2f} m/s")
c2.metric("Y 速度", f"{latest['速度_vy']:.2f} m/s")
c3.metric("X 位置", f"{latest['xa_xis_ActualPosition']:.1f} mm")
c4.metric("X 实际速度", f"{latest['xa_xis_ActualVelocity']:.1f} mm/s")

tab_chart, tab_table, tab_stats = st.tabs(["趋势图", "数据表", "统计"])

with tab_chart:
    st.subheader("X 加速度 / 位置 / 实际速度")
    col1, col2, col3 = st.columns(3)
    with col1:
        st.image(chart_service.trend_png(df, "xa_xis_ActualAcceleration", window),
                 caption="X 加速度", use_container_width=True)
    with col2:
        st.image(chart_service.trend_png(df, "xa_xis_ActualPosition", window),
                 caption="X 位置", use_container_width=True)
    with col3:
        st.image(chart_service.trend_png(df, "xa_xis_ActualVelocity", window),
                 caption="X 实际速度", use_container_width=True)

with tab_table:
    st.subheader("最近数据")
    st.dataframe(df.iloc[::-1], use_container_width=True, height=420)

with tab_stats:
    st.subheader("pandas describe()")
    st.dataframe(df.describe().round(3), use_container_width=True)

# 下载按钮
st.download_button(
    label="下载 CSV",
    data=df.to_csv(index=False).encode("utf-8-sig"),
    file_name="opc_history.csv",
    mime="text/csv",
)
```

运行：

```powershell
$env:DB_NAME="mac_data"
streamlit run streamlit_app.py --server.port 8501
```

**检查点**：<http://127.0.0.1:8501/> 能看到 4 个指标、3 张图、数据表。

### 8.15 第 12 步：运行与验证

#### 启动

```powershell
# 终端 1
python sim_server.py

# 终端 2
$env:OPC_URL="opc.tcp://127.0.0.1:4840"
$env:DB_NAME="mac_data"
uvicorn main:app --reload

# 终端 3（可选）
streamlit run streamlit_app.py --server.port 8501
```

#### 页面

| URL | 内容 |
|---|---|
| `/` | 仪表盘 |
| `/history` | 历史数据 |
| `/docs` | 接口文档 |
| `localhost:8501` | Streamlit 看板 |

#### 截图

仪表盘（5 张卡 + 4 个开关 + 3 张趋势图）：

<img src="opc_web_platform/screenshots/dashboard.png" width="900" alt="仪表盘">

历史页（pandas 统计 + 3 张图 + 表格）：

<img src="opc_web_platform/screenshots/history.png" width="900" alt="历史数据">

Streamlit 看板：

<img src="opc_web_platform/screenshots/streamlit.png" width="900" alt="Streamlit">

#### 实测结果

```text
/api/health -> {"status":"ok","opc":true,"db":true}

POST /api/write {"key":"xBackward","value":true}
-> 200 {"ok":true,"simulated":false,"key":"xBackward","value":true,"type":"Boolean"}

POST /api/write {"key":"vx","value":3.6}
-> 200 {"ok":true,"simulated":false,"key":"vx","value":3.6,"type":"Double"}

POST /api/write {"key":"accel","value":1.0}
-> 403 {"detail":"节点只读: accel"}

POST /api/write {"key":"nope","value":1}
-> 404 {"detail":"未知节点: nope"}
```

数据库自动补到 12 列，已写入数据。

### 8.16 还能怎么扩展

| 方向 | 做法 |
|---|---|
| 断线重连 | `Client(auto_reconnect=True)` + 退避 |
| 批量入库 | 缓冲 N 条 `executemany` |
| 实时推送 | WebSocket 替代轮询 |
| 告警 | 阈值判断 + 邮件/微信 |
| 登录 | OAuth2 + JWT |
| 多设备 | 设备表 + 页面切换 |
| 部署 | Docker + Nginx + HTTPS |

---

### 8.17 升级目标：从“固定 9 节点”到“动态工作台”

前面 8.1~8.16 是最小可用版：节点写死在 `config.py`，图表固定 3 张，导出固定全部列。

升级版保留原仪表盘，同时新增 `/studio`，实现四件事：

| 需求 | 旧版 | 新版 |
|---|---|---|
| 节点 | 固定 9 个 | 浏览 OPC 地址空间，勾选添加 |
| 删除节点 | 改代码 | 页面点 × 删除 |
| 图表 | 固定 3 张 | 按节点添加 / 删除 |
| 导出 | 固定全部列 | 勾选需要的列 |
| 绘图 | matplotlib PNG | 每张图单独切换 matplotlib / ECharts |

升级版新增文件：

```text
opc_web_platform/
├── studio_service.py     动态节点状态 + 内存采集 + CSV
├── studio_routes.py      /api/studio/* 接口
├── templates/studio.html 工作台页面
├── static/css/studio.css 工作台样式
├── static/js/studio.js   节点/图表/导出交互
├── static/js/echarts.min.js
└── data/studio_state.json 选中的节点和图表（自动生成）
```

页面效果：

<img src="opc_web_platform/screenshots/studio.png" width="920" alt="动态节点工作台">

左侧是监测节点，中间是图表，右侧是导出字段。顶部是独立的应用栏，不会因为切换图表而重新加载页面。

> 动态工作台的 HISTORY 只保存在内存里，不写 MySQL；原来的 `/` 仪表盘仍然按 8.10 的逻辑写 `data_record_auto`。这样动态节点不会破坏固定表结构，也方便没有数据库时演示。

### 8.18 第 13 步：浏览全部可用节点

#### 目标

从 OPC 的 `Objects` 节点开始，递归向下找所有 `Variable`，只保留：

- `Boolean` → 布尔节点；
- 整数 / 浮点 → 数值节点。

对象节点（`Object`）继续入队，其它类型跳过。

#### 后端框架：`opc_service.browse_available()`

```python
async def browse_available(self, max_nodes: int = 300) -> list[dict]:
    """浏览 OPC 地址空间，返回 Boolean / 数值变量。"""
    if not self.connected:
        await self.connect()
    if self.client is None or not self.connected:
        raise ConnectionError("OPC UA 未连接")

    found = []                 # 最终结果
    seen = set()               # 防止循环引用
    queue = [(self.client.get_objects_node(), "Objects")]

    while queue and len(found) < max_nodes:
        node, path = queue.pop(0)          # 广度优先，一层层往下
        children = await node.get_children()

        for child in children:
            node_id = child.nodeid.to_string()
            if node_id in seen:
                continue
            seen.add(node_id)

            node_class = await child.read_node_class()
            browse_name = (await child.read_browse_name()).Name

            # 1. 对象：继续往下找
            if node_class == ua.NodeClass.Object:
                queue.append((child, f"{path}/{browse_name}"))
                continue

            # 2. 只处理变量
            if node_class != ua.NodeClass.Variable:
                continue

            # 3. 读取数据类型，决定 kind
            variant_type = await child.read_data_type_as_variant_type()
            type_name = variant_type.name
            if type_name == "Boolean":
                kind = "bool"
            elif type_name in {
                "SByte", "Byte", "Int16", "UInt16", "Int32", "UInt32",
                "Int64", "UInt64", "Float", "Double",
            }:
                kind = "float"
            else:
                continue

            # 4. 读当前值，给页面预览
            data_value = await child.read_data_value()
            found.append({
                "node_id": node_id,
                "label": browse_name,
                "path": path,
                "kind": kind,
                "type": type_name,
                "value": data_value.Value.Value,
                "writable": False,       # 需要时再读 UserAccessLevel
            })

    return found
```

关键点：

- 用 `child.nodeid`，不是 `child.node_id`（asyncua 的 Node 对象属性名是 `nodeid`）；
- `node_class` 是 `ua.NodeClass.Object` / `Variable`；
- `read_data_type_as_variant_type()` 返回 `VariantType`，用 `.name` 判断；
- 一定要有 `max_nodes` 和 `seen`，否则标准诊断节点可能很多。

#### API

```python
@router.get("/available")
async def available_nodes(max_nodes: int = Query(300, ge=10, le=600)):
    try:
        nodes = await opc.browse_available(max_nodes=max_nodes)
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"无法浏览 OPC 地址空间: {exc}")
    return {"nodes": nodes, "count": len(nodes)}
```

#### 前端

点“添加”按钮后：

```text
打开 dialog
  → GET /api/studio/available
  → 渲染每行：名称 / 路径 / NodeId / 当前值 / 添加按钮
  → 用户点“添加”
  → POST /api/studio/nodes {node_id, label, kind}
  → 刷新左侧节点列表
```

### 8.19 第 14 步：动态节点状态

新增 `studio_service.py`，负责三件事：

```text
1. 读写 data/studio_state.json
2. 维护当前选中节点、图表列
3. 每秒采集选中节点，写入内存 HISTORY
```

#### 状态文件

```json
{
  "nodes": [
    {
      "key": "accel",
      "node_id": "ns=3;s=\"xa xis\".ActualAcceleration",
      "label": "X 加速度",
      "unit": "mm/s²",
      "kind": "float",
      "writable": false,
      "column": "xa_xis_ActualAcceleration"
    }
  ],
  "charts": ["accel", "position", "velocity"]
}
```

#### 添加 / 删除

```python
def add_node(self, node_id, label, kind, unit="", writable=False):
    # 1. 同一个 NodeId 不允许重复
    if any(node.node_id == node_id for node in self.nodes):
        raise ValueError("这个节点已经添加过了")

    # 2. 用 label 生成唯一 key；中文标签会落到 node / node_2
    base = re.sub(r"[^a-zA-Z0-9]+", "_", label).strip("_").lower() or "node"
    key = base
    index = 2
    while key in {node.key for node in self.nodes}:
        key = f"{base}_{index}"
        index += 1

    # 3. 动态节点统一用 dyn_ 前缀做列名，避免和固定列冲突
    node = config.NodeDef(
        key=key,
        node_id=node_id,
        label=label,
        unit=unit,
        kind="bool" if kind == "bool" else "float",
        writable=writable,
        column=f"dyn_{key}",
    )
    self.nodes.append(node)
    self.save()
    return node


def remove_node(self, key):
    # 删节点时，把它的图表一起删掉，避免出现空图
    self.nodes = [node for node in self.nodes if node.key != key]
    self.charts = [item for item in self.charts if item != key]
    self.save()
```

#### 采集循环

```python
async def collect_loop(opc):
    while True:
        if not opc.connected:
            await opc.connect()

        if opc.connected:
            values = await opc.read_nodes(state.get_nodes())
        else:
            values = _simulate()          # OPC 离线时造模拟数据

        row = {"create_time": datetime.now()}
        for node in state.get_nodes():
            row[node.column] = values.get(node.key, {}).get("value")
        HISTORY.appendleft(row)           # 新的在前

        await asyncio.sleep(1)
```

注意：

- 旧仪表盘的 `HISTORY` 和 studio 的 `HISTORY` 是两个 deque，互不影响；
- 节点变化后，下一轮采集自动使用新的 `state.get_nodes()`；
- 删除节点后，历史行里旧列还在，但前端只显示当前节点列表，不会报错。

### 8.20 第 15 步：动态 API

`studio_routes.py` 的路由：

| 方法 | 路径 | 作用 |
|---|---|---|
| GET | `/api/studio/state` | 当前节点、图表、最新值 |
| GET | `/api/studio/available` | 浏览可用节点 |
| POST | `/api/studio/nodes` | 添加节点 |
| DELETE | `/api/studio/nodes/{key}` | 删除节点 |
| GET | `/api/studio/charts` | 图表列 |
| POST | `/api/studio/charts` | 增加图表 |
| DELETE | `/api/studio/charts/{key}` | 删除图表 |
| GET | `/api/studio/history` | 最近历史 |
| GET | `/api/studio/chart.png` | matplotlib 图 |
| GET | `/api/studio/export` | 按列导出 CSV |

添加节点：

```python
class NodeIn(BaseModel):
    node_id: str = Field(..., min_length=3)
    label: str = Field(..., min_length=1, max_length=40)
    kind: str = Field(default="float", pattern="^(bool|float)$")
    unit: str = ""
    writable: bool = False


@router.post("/nodes", status_code=201)
def add_node(payload: NodeIn):
    try:
        node = studio_service.state.add_node(
            payload.node_id, payload.label, payload.kind, payload.unit, payload.writable
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))
    return studio_service._node_to_dict(node)
```

添加图表只允许数值节点：

```python
def add_chart(self, key):
    node = self.get_node(key)
    if node is None:
        raise ValueError("节点不存在")
    if node.kind != "float":
        raise ValueError("布尔节点不能画趋势图")
    if key not in self.charts:
        self.charts.append(key)
        self.save()
```

### 8.21 第 16 步：Studio 页面骨架

页面分三栏：

```text
顶部：品牌 + 面包屑 + OPC 状态 + API 文档
左栏：节点搜索、节点列表、添加节点
中栏：添加图表、图表卡片、数据预览表
右栏：导出字段复选框、导出按钮、模式说明
```

HTML 骨架：

```html
<header class="studio-header">
  <a class="brand" href="/">OPC Studio</a>
  <div class="header-status">
    <span id="source-badge">连接中</span>
  </div>
</header>

<div class="studio-layout">
  <!-- 左：节点 -->
  <aside class="node-panel">
    <button id="open-node-dialog">添加</button>
    <ul id="node-list"></ul>
  </aside>

  <!-- 中：图表 + 表格 -->
  <main class="chart-area">
    <select id="chart-select"></select>
    <button id="add-chart">添加图表</button>
    <div id="chart-grid"></div>
    <table id="data-table"></table>
  </main>

  <!-- 右：导出 -->
  <aside class="export-panel">
    <div id="export-fields"></div>
    <button id="export-btn">导出 CSV</button>
  </aside>
</div>
```

CSS 关键：

```css
.studio-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 230px;
  gap: 16px;
  max-width: 1600px;
  margin: 0 auto;
  padding: 16px;
}

/* 图表卡片固定高度，ECharts 容器才有尺寸 */
.chart-body { height: 240px; }
.echart { width: 100%; height: 240px; }
```

### 8.22 第 17 步：图表卡片与两种渲染

每张图的数据结构：

```text
chart-card
├── 标题（节点 label + 单位）
├── 模式 select：ECharts / matplotlib
├── 删除按钮
└── chart-body
    ├── img       matplotlib 用
    └── div.echart ECharts 用
```

#### 添加图表

```js
$("#add-chart").addEventListener("click", async () => {
  const key = chartSelect.value;       // 当前下拉框选中的节点
  if (!key) return;

  await request("/api/studio/charts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });

  await loadState();                   // 重新渲染图表卡片
  showToast("图表已添加");
});
```

#### 删除图表

```js
chartGrid.addEventListener("click", async (event) => {
  const button = event.target.closest(".chart-remove");
  if (!button) return;

  await request(`/api/studio/charts/${button.dataset.key}`, {
    method: "DELETE",
  });
  await loadState();
});
```

#### 切换模式

```js
chartGrid.addEventListener("change", (event) => {
  const select = event.target.closest(".chart-mode");
  if (!select) return;

  chartModes[select.dataset.key] = select.value; // "plt" / "echarts"
  updateChart(select.closest(".chart-card"));
});
```

`updateChart()` 的核心：

```js
function updateChart(card) {
  const key = card.dataset.key;
  const node = nodeMap().get(key);
  const mode = chartModes[key] || "echarts";

  if (mode === "plt") {
    // matplotlib：请求后端 PNG
    box.hidden = true;
    image.hidden = false;
    image.src = `/api/studio/chart.png?key=${key}&window=10`;
    return;
  }

  // ECharts：浏览器端 setOption
  image.hidden = true;
  box.hidden = false;

  if (!chartInstances.has(key)) {
    chartInstances.set(key, echarts.init(box));
  }

  const instance = chartInstances.get(key);
  const times = [...rows].reverse().map((row) => row.create_time);
  const values = [...rows].reverse().map((row) => row[node.column]);

  instance.setOption({
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: times },
    yAxis: { type: "value" },
    series: [{
      name: node.label,
      type: "line",
      smooth: true,
      showSymbol: false,
      data: values,
    }],
  });
}
```

后端 matplotlib：

```python
@router.get("/chart.png")
def chart_png(key: str, window: int = 10):
    png = studio_service.chart_png(key, window)
    return Response(content=png, media_type="image/png")
```

### 8.23 第 18 步：表格选列导出

导出字段是从当前节点动态生成的复选框：

```js
function renderExportFields() {
  exportFields.innerHTML = "";

  state.nodes.forEach((node) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = node.key;
    input.checked = true;             // 默认全选
    label.append(input, document.createTextNode(node.label));
    exportFields.appendChild(label);
  });
}
```

导出：

```js
$("#export-btn").addEventListener("click", () => {
  const keys = [...exportFields.querySelectorAll("input:checked")]
    .map((input) => input.value);

  if (!keys.length) {
    showToast("至少勾选一个字段");
    return;
  }

  window.location.href =
    `/api/studio/export?columns=${encodeURIComponent(keys.join(","))}`;
});
```

后端：

```python
@router.get("/export")
def export(columns: str = ""):
    keys = [item for item in columns.split(",") if item]
    data = studio_service.export_csv(keys)
    return Response(
        content=data,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="studio_export.csv"'},
    )
```

`export_csv()` 只输出：

```text
create_time + 勾选节点的列
```

并在文件头加 UTF-8 BOM（`\ufeff`），Excel 打开中文不乱码。

### 8.24 第 19 步：运行与验收

#### 启动

```powershell
cd opc_web_platform

# 终端 1：没有现场 OPC 时启动仿真
python sim_server.py

# 终端 2：启动网页
$env:OPC_URL="opc.tcp://127.0.0.1:4840"
$env:USE_DB="0"          # 先不依赖 MySQL
python -m uvicorn main:app --reload
```

打开：

```text
http://127.0.0.1:8000/studio
```

#### 验收清单

| 操作 | 预期 |
|---|---|
| 打开 `/studio` | 左侧 9 个默认节点，中间 3 张图 |
| 点“添加” | 弹出可用节点列表 |
| 选一个节点 → 添加 | 左侧出现新节点，下一轮开始采集 |
| 点节点 × | 节点和对应图表消失 |
| 添加图表 | 选择数值节点，新增一张图 |
| 切换 ECharts / matplotlib | 图表在交互图和 PNG 之间切换 |
| 勾选导出字段 | 只导出勾选列 |
| 查看表格 | 显示当前节点对应列 |
| 关闭 OPC | 自动切模拟数据，页面不白屏 |

#### 常见问题

| 现象 | 原因 |
|---|---|
| 可用节点 0 个 | OPC 未连接，或 `browse_available` 抛异常 |
| 添加节点 409 | 同一个 NodeId 已经添加过 |
| 添加图表 400 | 选了布尔节点 |
| ECharts 空白 | `echarts.min.js` 没加载，或容器高度为 0 |
| matplotlib 空白 | 数据不够 / 节点全为 null |
| 导出中文乱码 | 用 Excel 打开 CSV 时没有 BOM |

### 8.25 本章升级版文件清单

```text
opc_web_platform/
├── config.py                 固定节点定义（旧版仍可用）
├── opc_service.py            连接、读、写、browse_available
├── studio_service.py         动态节点、图表、内存历史、CSV
├── studio_routes.py          /api/studio/* 路由
├── main.py                   原仪表盘 + 挂载 studio 路由 + 双采集循环
├── templates/
│   ├── base.html             导航增加“动态工作台”
│   └── studio.html           新工作台页面
├── static/
│   ├── css/studio.css
│   ├── js/studio.js
│   └── js/echarts.min.js
├── data/studio_state.json    自动生成
└── screenshots/studio.png
```

到这里，最终项目不再只是“固定 9 个节点的演示”，而是一个可以：

```text
浏览节点 → 选择节点 → 添加图表 → 切换绘图方式 → 勾选字段导出
```

的动态工作台。


## 第 9 章 运行、测试与排错

### 9.1 项目现在放在哪里

整理后的 `PythonStudy` 结构里，项目在：

```text
C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform
```

`Note` 目录大致是：

```text
大数据实验课笔记\
├── python网页制作笔记.md
├── demo_gallery\
├── python网页制作笔记_assets\
└── opc_web_platform\        ← 启动项目时进这一层
    ├── main.py
    ├── config.py
    ├── sim_server.py
    ├── opc_service.py
    ├── db_service.py
    ├── chart_service.py
    ├── streamlit_app.py
    ├── requirements.txt
    ├── templates\
    ├── static\
    ├── screenshots\
    └── .streamlit\
```

启动前一定要 `cd` 到**能看到 `main.py` 的那一层**：

```powershell
cd "C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform"
```

不要在这些地方启动：

- `Note` 根目录；
- `static`；
- `templates`；
- `PythonStudy` 根目录。

否则会报：

```text
Could not import module "main"
```

### 9.2 第一次运行：准备环境

确认 Python：

```powershell
python --version
```

要求 Python 3.10 以上。

进入项目并创建虚拟环境：

```powershell
cd "C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform"
python -m venv .venv
```

激活虚拟环境：

```powershell
.\.venv\Scripts\Activate.ps1
```

如果提示“禁止运行脚本”：

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\.venv\Scripts\Activate.ps1
```

安装依赖：

```powershell
python -m pip install -r requirements.txt
```

检查关键包：

```powershell
python -c "import fastapi, uvicorn, asyncua, pymysql, pandas, matplotlib, streamlit; print('ok')"
```

### 9.3 启动顺序

```text
1. 启动 MySQL（如果要用数据库）
2. 启动 OPC 服务器（没有现场就启动 sim_server.py）
3. 启动 FastAPI
4. 打开浏览器
5. 可选：启动 Streamlit
```

#### 终端 1：OPC 仿真（没有现场设备时）

```powershell
cd "C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform"
$env:OPC_URL="opc.tcp://127.0.0.1:4840"
python sim_server.py
```

仿真服务地址是：

```text
opc.tcp://127.0.0.1:4840
```

如果连接真实设备，`OPC_URL` 改成现场地址，例如：

```powershell
$env:OPC_URL="opc.tcp://192.168.2.100:4840"
```

#### 终端 2：FastAPI

```powershell
cd "C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform"
$env:OPC_URL="opc.tcp://127.0.0.1:4840"
$env:DB_NAME="mac_data"
uvicorn main:app --reload
```

如果提示 `uvicorn` 不是命令：

```powershell
python -m uvicorn main:app --reload
```

启动后打开：

```text
http://127.0.0.1:8000/
```

#### 终端 3：Streamlit（可选）

```powershell
cd "C:\Users\Sued\Desktop\PythonStudy\01_学习笔记\大数据实验课笔记\opc_web_platform"
$env:DB_NAME="mac_data"
streamlit run streamlit_app.py --server.port 8501
```

打开：

```text
http://127.0.0.1:8501/
```

### 9.4 把 `opc_web_platform` 发给别人，应该放哪、怎么启动

#### 放哪里

推荐放在一个**独立、路径简单**的目录，例如：

```text
D:\opc_web_platform
```

或：

```text
C:\Users\Public\opc_web_platform
```

不要放进：

- `static`；
- `templates`；
- 某个项目的 `static/js` 里；
- 路径特别深、带很多空格或特殊符号的目录。

路径中可以有中文，但英文短路径更少出问题。

#### 目录结构不能打乱

对方解压后必须保持：

```text
opc_web_platform\
├── main.py
├── config.py
├── sim_server.py
├── requirements.txt
├── templates\
├── static\
└── 其他 .py
```

不要把 `main.py` 单独拿出来，也不要只发 `templates` 或 `static`。

#### 对方第一次启动

1. 安装 Python 3.10+。
2. 进入 `opc_web_platform`。
3. 创建虚拟环境并安装依赖。
4. 没有 OPC 现场，就先启动 `sim_server.py`。
5. 启动 FastAPI。
6. 浏览器访问 `http://127.0.0.1:8000/`。

完整命令：

```powershell
cd "D:\opc_web_platform"

python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt

$env:OPC_URL="opc.tcp://127.0.0.1:4840"
python sim_server.py
```

另开一个终端：

```powershell
cd "D:\opc_web_platform"
.\.venv\Scripts\Activate.ps1
$env:OPC_URL="opc.tcp://127.0.0.1:4840"
$env:DB_NAME="mac_data"
uvicorn main:app --reload
```

打开：

```text
http://127.0.0.1:8000/
```

#### 没有 MySQL 能不能跑

可以先跑起来看页面：

- 项目会优先读 MySQL；
- 数据库不可用时，会用内存 `HISTORY`/模拟数据兜底；
- 但数据库相关功能不完整，重启后历史数据会丢。

如果需要数据库，让对方：

1. 安装 MySQL 5.7/8.0；
2. 设置环境变量：

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="对方的密码"
$env:DB_NAME="mac_data"
$env:DB_TABLE="data_record_auto"
```

3. 确认账号有建库/建表权限；
4. 再启动 FastAPI。

不要直接把你的 `root` 密码发给别人，让对方改成自己的。

#### 发给别人时不要带什么

建议排除：

```text
.venv\
__pycache__\
*.pyc
.vscode\
.idea\
```

`.venv` 是跟电脑绑定的，对方要自己建。

#### 局域网访问

如果对方或同事要从另一台电脑打开：

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000
```

然后访问：

```text
http://运行项目的电脑IP:8000/
```

Windows 防火墙要放行 8000 端口。

### 9.5 接口自测

```python
import requests

BASE = "http://127.0.0.1:8000"

print(requests.get(BASE + "/api/health").json())
print(requests.get(BASE + "/api/status").json()["source"])
print(requests.get(BASE + "/api/history?limit=3").status_code)
print(requests.get(BASE + "/chart/trend.png",
                   params={"column": "xa_xis_ActualPosition"}).status_code)
```

正常输出：

```text
{'status': 'ok', 'opc': True, 'db': True}
opc
200
200
```

写入测试：

```python
import requests

r = requests.post("http://127.0.0.1:8000/api/write",
                  json={"key": "xBackward", "value": True})
print(r.status_code, r.json())

r = requests.post("http://127.0.0.1:8000/api/write",
                  json={"key": "accel", "value": 1.0})
print(r.status_code, r.json())
```

```text
200 {'ok': True, 'simulated': False, ...}
403 {'detail': '节点只读: accel'}
```

### 9.6 数据库检查

```sql
USE mac_data;
DESC data_record_auto;
SELECT COUNT(*) FROM data_record_auto;
SELECT id, xBackward, 速度_vx, xa_xis_ActualPosition, create_time
FROM data_record_auto ORDER BY id DESC LIMIT 3;
```

应该看到 9 个节点列 + `id` + `create_time`。

### 9.7 分层排错

#### 页面打不开

```text
浏览器显示“无法访问”
  ├─ 是否 cd 到 opc_web_platform？
  ├─ uvicorn 是否在跑？
  ├─ 端口是不是 8000？
  ├─ 防火墙？
  └─ 地址是不是 http://127.0.0.1:8000/
```

#### 页面打开但空白/样式乱

```text
F12 → Network
  ├─ style.css 404 -> 静态文件路径错
  ├─ dashboard.js 404 -> 脚本路径错
  ├─ 500 -> 后端模板异常，看终端
  └─ 200 但没数据 -> /api/status 返回什么？
```

#### 数据不动

```text
/api/status
  ├─ source = sim -> OPC 没连上，用模拟数据
  ├─ opc = false -> 检查 OPC_URL / 网线 / 端口
  ├─ values 全 None -> 节点读失败，看 status
  └─ time 不更新 -> collect_loop 卡住，看终端
```

#### 写入失败

```text
/api/write
  ├─ 403 -> 节点只读（accel/position/velocity）
  ├─ 404 -> key 写错
  ├─ 502 -> OPC 写入异常，看 detail
  └─ simulated:true -> OPC 离线，只改了模拟值
```

### 9.8 常见报错总表

| 模块 | 报错 | 原因 | 解决 |
|---|---|---|---|
| 启动 | `Could not import module "main"` | 没在项目目录 | `cd` 到 `main.py` 所在目录 |
| Python | `ModuleNotFoundError` | 包没装/解释器错 | 激活 `.venv`；`pip install -r requirements.txt` |
| FastAPI | `[WinError 10048]` | 端口占用 | 换端口/结束进程 |
| FastAPI | 404 | 路由/静态路径错 | 看 Network |
| FastAPI | 422 | 参数校验失败 | 看 `detail.loc` |
| FastAPI | 500 | 代码异常 | 看终端 traceback |
| FastAPI | `TemplateNotFound` | 模板目录/文件名错 | 检查 `templates/` |
| FastAPI | `Form data requires python-multipart` | 用了 Form | 安装 python-multipart |
| Jinja2 | `UndefinedError` | 模板变量没传 | `context` 补上 |
| JS | `Cannot read properties of null` | 元素没找到 | 检查 id/脚本位置 |
| JS | `Failed to fetch` | 后端没开/跨域 | 看 Network |
| JS | `Unexpected token '<'` | 把 HTML 当 JSON | 检查路径/404 |
| OPC | `ConnectionRefusedError` | 服务没开/端口错 | 启动服务/检查防火墙 |
| OPC | `BadNodeIdUnknown` | NodeId 错 | 对照 config |
| OPC | `BadTypeMismatch` | 写入类型错 | 用 `read_data_type_as_variant_type` |
| OPC | `BadUserAccessDenied` | 节点只读 | 服务端 `set_writable` |
| MySQL | 1045 | 账号密码错 | 改 DB_* |
| MySQL | 1049 | 库不存在 | 建库 |
| MySQL | 1146 | 表不存在 | 自动建表/改表名 |
| MySQL | 1054 | 列不存在 | 自动补列/改列名 |
| MySQL | 2013/2006 | 连接断开 | 重连/超时参数 |
| matplotlib | 中文方框 | 字体不对 | 配 `font.sans-serif` |
| matplotlib | `TclError` | 没设 Agg | `matplotlib.use("Agg")` |
| pandas | SQLAlchemy 警告 | 用了 DBAPI2 | 忽略/改 SQLAlchemy |
| Streamlit | 一直转圈 | 脚本报错 | 看终端 |
| Streamlit | 数据不更新 | 缓存 | 清缓存/`ttl` |
| Streamlit | 端口占用 | 8501 被占 | `--server.port 8502` |

### 9.9 调试顺序

```text
1. 先看终端（后端 traceback）
2. 再看浏览器 Console（JS 报错）
3. 再看 Network（请求 URL、状态码、响应）
4. 最后看数据库/OPC（数据本身）
```

不要一上来就改代码，先确定是哪一层的问题。

---

## 第 10 章 部署与扩展

### 10.1 局域网访问

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000
```

同事访问 `http://你的IP:8000/`。

Windows 防火墙放行 8000 端口：

```powershell
New-NetFirewallRule -DisplayName "OPC Web 8000" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow
```

### 10.2 生产运行

开发用 `--reload`，生产不要：

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
```

Windows 可以用 nssm 注册成服务；Linux 用 systemd：

```ini
[Unit]
Description=OPC Web
After=network.target

[Service]
WorkingDirectory=/opt/opc_web_platform
ExecStart=/usr/bin/uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

### 10.3 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name monitor.example.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 60s;
    }
}
```

HTTPS 用 Certbot：

```bash
certbot --nginx -d monitor.example.com
```

### 10.4 配置外置

不要把密码写进代码：

```powershell
$env:OPC_URL="opc.tcp://192.168.2.100:4840"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="opc"
$env:DB_PASSWORD="******"
$env:DB_NAME="mac_data"
$env:DB_TABLE="data_record_auto"
```

生产建议用 `.env` + `python-dotenv`，或配置中心。

### 10.5 安全

| 风险 | 措施 |
|---|---|
| 谁都能点“X 前进” | 加登录、角色权限 |
| 密码硬编码 | 环境变量/密钥管理 |
| SQL 注入 | 参数化查询，不拼 SQL |
| XSS | 前端不直接渲染用户输入 |
| 接口裸奔 | Token/JWT、限流 |
| 生产暴露 `/docs` | 关闭或加认证 |
| 数据库权限过大 | 只给业务库增删改查 |

最小权限 SQL：

```sql
CREATE USER 'opc_web'@'%' IDENTIFIED BY '强密码';
GRANT SELECT, INSERT, UPDATE ON mac_data.* TO 'opc_web'@'%';
FLUSH PRIVILEGES;
```

写接口还应加操作日志：

```text
谁、什么时间、写了哪个节点、旧值、新值、结果
```

### 10.6 性能

| 问题 | 优化 |
|---|---|
| 每秒查库 | 内存缓存 + 批量写 |
| 每次请求都建连接 | 连接池 |
| 图表每次重画 | 缓存 1~2 秒 |
| 页面卡 | 静态文件 CDN/压缩 |
| 采集阻塞 Web | 采集与 Web 分进程/队列 |
| 数据量大 | 按时间分区/时序数据库 |

### 10.7 上线检查清单

- [ ] OPC 地址、MySQL 账号用环境变量
- [ ] 关闭 `--reload`
- [ ] 写接口有权限控制
- [ ] 数据库有备份
- [ ] 日志能定位问题
- [ ] 端口/防火墙已放行
- [ ] 页面在手机/大屏都正常
- [ ] 断线重连测试过
- [ ] 磁盘空间足够
- [ ] 有重启脚本/服务守护

---

### 10.8 uvicorn 启动参数逐个解释

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2 --proxy-headers
```

| 参数 | 作用 | 什么时候用 |
|---|---|---|
| `main:app` | `main.py` 里的 `app` 对象 | 固定写法 |
| `--host 0.0.0.0` | 监听所有网卡 | 局域网/服务器访问 |
| `--port 8000` | 端口 | 被占用就换 |
| `--workers 2` | 2 个进程 | 多核、生产 |
| `--reload` | 改代码自动重启 | **只在开发用** |
| `--reload-dir src` | 只监视 src | 减少无谓重启 |
| `--proxy-headers` | 信任代理的 `X-Forwarded-*` | 放在 Nginx 后面 |
| `--forwarded-allow-ips` | 允许哪些代理 IP | 生产安全 |
| `--log-level info` | 日志级别 | debug/info/warning/error |
| `--access-log` | 打印访问日志 | 排查请求 |
| `--no-access-log` | 关闭访问日志 | 高并发减少 IO |
| `--timeout-keep-alive 5` | 长连接超时 | 默认 5 秒 |
| `--ssl-keyfile` | HTTPS 私钥 | 不用 Nginx 时 |
| `--ssl-certfile` | HTTPS 证书 | 不用 Nginx 时 |
| `--env-file .env` | 加载环境变量 | 配置外置 |
| `--app-dir src` | 把 src 加入模块路径 | 代码在子目录 |
| `--factory` | app 是工厂函数 | `create_app()` |
| `--root-path /api` | 反向代理子路径 | 挂在子路径下 |

开发：

```powershell
uvicorn main:app --reload
```

生产：

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2 --proxy-headers
```

`--workers` 不是越大越好：

```text
workers ≈ CPU 核数 × 1~2
```

如果应用里用了内存缓存（比如 `HISTORY`、`LATEST`），多 worker 会各自维护一份，页面数据可能不一致。这种项目要么用单 worker，要么把缓存放到 Redis。

#### 9.8.1 `--reload` 为什么不能上生产

`--reload` 会额外启动一个监视进程，不断扫描文件：

- 占 CPU/内存；
- 改文件就重启，请求会中断；
- 权限/文件句柄问题；
- 多 worker 下行为混乱。

生产用 systemd/docker 的自动重启，不用 `--reload`。

### 10.9 Nginx 配置逐行解释

```nginx
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;
    sendfile      on;
    keepalive_timeout 65;
    gzip on;

    upstream opc_web {
        server 127.0.0.1:8000;
    }

    server {
        listen 80;
        server_name monitor.example.com;

        client_max_body_size 10m;

        location / {
            proxy_pass http://opc_web;

            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;

            proxy_http_version 1.1;
            proxy_read_timeout 60s;
        }

        location /static/ {
            alias /opt/opc_web_platform/static/;
            expires 7d;
        }
    }
}
```

| 指令 | 含义 |
|---|---|
| `worker_processes auto` | 按 CPU 核数开 worker |
| `worker_connections 1024` | 每个 worker 最大连接数 |
| `include mime.types` | 根据扩展名设置 Content-Type |
| `sendfile on` | 零拷贝发送静态文件 |
| `keepalive_timeout 65` | 长连接保持 65 秒 |
| `gzip on` | 压缩文本响应 |
| `upstream opc_web` | 定义后端地址池 |
| `server 127.0.0.1:8000` | 真实 uvicorn 地址 |
| `listen 80` | 监听 80 端口 |
| `server_name` | 域名 |
| `client_max_body_size 10m` | 允许上传最大 10MB |
| `location /` | 所有路径 |
| `proxy_pass` | 转发到后端 |
| `Host $host` | 保留原始域名 |
| `X-Real-IP` | 真实客户端 IP |
| `X-Forwarded-For` | 代理链 IP |
| `X-Forwarded-Proto` | 原始协议 http/https |
| `proxy_http_version 1.1` | 支持长连接/WebSocket |
| `proxy_read_timeout 60s` | 后端 60 秒没响应就断开 |
| `location /static/` | 静态文件交给 Nginx |
| `alias` | 把 URL 映射到磁盘目录 |
| `expires 7d` | 浏览器缓存 7 天 |

为什么静态文件交给 Nginx：

- Nginx 发静态文件比 Python 快；
- 不占用 uvicorn worker；
- 可以加缓存头、压缩。

注意 `alias` 结尾的 `/`：

```nginx
location /static/ {
    alias /opt/opc_web_platform/static/;
}
```

`location` 和 `alias` 都要以 `/` 结尾，否则路径拼接会错。

#### 9.9.1 负载均衡

```nginx
upstream opc_web {
    server 127.0.0.1:8000 weight=3;
    server 127.0.0.1:8001 weight=1;
    server 127.0.0.1:8002 backup;
}
```

| 参数 | 含义 |
|---|---|
| `weight=3` | 权重，3 倍流量 |
| `backup` | 备用机，主节点全挂才用 |
| `max_fails=3` | 失败 3 次标记不可用 |
| `fail_timeout=30s` | 30 秒后重试 |

默认策略是轮询；还有 `ip_hash`（同一 IP 固定后端）、`least_conn`（最少连接）。

#### 9.9.2 WebSocket

如果项目有 WebSocket：

```nginx
location /ws/ {
    proxy_pass http://opc_web;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
}
```

没有这两行，WebSocket 会握手失败。

### 10.10 systemd 服务逐行解释

```ini
[Unit]
Description=OPC Web Platform
After=network.target

[Service]
Type=simple
User=opc
Group=opc
WorkingDirectory=/opt/opc_web_platform
EnvironmentFile=/opt/opc_web_platform/.env
ExecStart=/opt/opc_web_platform/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --workers 2
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

| 指令 | 含义 |
|---|---|
| `Description` | 服务描述 |
| `After=network.target` | 等网络就绪再启动 |
| `Type=simple` | 主进程就是服务进程 |
| `User/Group` | 用哪个用户运行（不要用 root） |
| `WorkingDirectory` | 工作目录，相对路径的基准 |
| `EnvironmentFile` | 加载 `.env` 环境变量 |
| `ExecStart` | 启动命令，必须用绝对路径 |
| `Restart=always` | 挂了自动重启 |
| `RestartSec=3` | 3 秒后重试 |
| `StandardOutput=journal` | 日志进 journald |
| `WantedBy=multi-user.target` | 开机启动 |

常用命令：

```bash
sudo systemctl daemon-reload
sudo systemctl enable opc-web
sudo systemctl start opc-web
sudo systemctl status opc-web
sudo journalctl -u opc-web -f
sudo systemctl restart opc-web
```

`ExecStart` 里不要写 `source .venv/bin/activate`：

```ini
# ❌ systemd 不认 shell 的 source
ExecStart=source .venv/bin/activate && uvicorn ...

# ✅ 直接用虚拟环境里的可执行文件
ExecStart=/opt/opc_web_platform/.venv/bin/uvicorn main:app ...
```

### 10.11 HTTPS 与证书

最简单：Certbot 自动改 Nginx。

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d monitor.example.com
```

它会：

1. 申请 Let's Encrypt 证书；
2. 自动改 `listen 443 ssl`；
3. 自动加 80 → 443 跳转；
4. 自动续期。

手动配置核心：

```nginx
server {
    listen 443 ssl;
    server_name monitor.example.com;

    ssl_certificate     /etc/letsencrypt/live/monitor.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/monitor.example.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://opc_web;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name monitor.example.com;
    return 301 https://$host$request_uri;
}
```

| 指令 | 作用 |
|---|---|
| `ssl_certificate` | 证书链 |
| `ssl_certificate_key` | 私钥 |
| `ssl_protocols` | 只允许 TLS 1.2/1.3 |
| `return 301` | 永久跳转到 HTTPS |

续期测试：

```bash
sudo certbot renew --dry-run
```

### 10.12 Docker 部署逐行解释

`Dockerfile`：

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

| 指令 | 含义 |
|---|---|
| `FROM` | 基础镜像 |
| `WORKDIR` | 容器内工作目录 |
| `COPY requirements.txt .` | 先只复制依赖文件 |
| `RUN pip install` | 安装依赖，利用 Docker 层缓存 |
| `COPY . .` | 复制项目代码 |
| `EXPOSE 8000` | 声明端口（只是文档） |
| `CMD` | 默认启动命令，JSON 数组形式 |

为什么先复制 `requirements.txt`：

- 代码改动不会让依赖层缓存失效；
- 构建更快。

`.dockerignore`：

```text
.venv
__pycache__
*.pyc
.git
screenshots
*.log
```

`docker-compose.yml`：

```yaml
services:
  web:
    build: .
    ports:
      - "8000:8000"
    env_file:
      - .env
    restart: unless-stopped
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  mysql_data:
```

| 配置 | 含义 |
|---|---|
| `build: .` | 用当前目录 Dockerfile |
| `ports` | 宿主机端口:容器端口 |
| `env_file` | 加载 `.env` |
| `restart: unless-stopped` | 挂了自动重启 |
| `depends_on` | 启动顺序（不保证服务就绪） |
| `volumes` | 数据持久化，删容器不丢库 |

容器里连 MySQL，`DB_HOST` 要写服务名 `db`，不是 `localhost`。

### 10.13 日志、监控与备份

应用日志：

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("opc")

logger.info("采集启动")
logger.warning("OPC 连接失败，使用模拟数据")
logger.error("写数据库失败", exc_info=True)
```

| 级别 | 用途 |
|---|---|
| DEBUG | 调试细节 |
| INFO | 正常关键事件 |
| WARNING | 可恢复异常 |
| ERROR | 请求失败/异常 |
| CRITICAL | 服务不可用 |

查看日志：

```bash
sudo journalctl -u opc-web -f
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

日志里不要打印：

- 密码、Token；
- 完整身份证/手机号；
- 大段二进制。

备份 MySQL：

```bash
mysqldump -u root -p mac_data > backup_$(date +%F).sql
```

恢复：

```bash
mysql -u root -p mac_data < backup_2026-11-10.sql
```

定时备份（crontab）：

```cron
0 2 * * * /usr/bin/mysqldump -u root -p'密码' mac_data > /backup/mac_data_$(date +\%F).sql
```

生产建议：

- 每天备份；
- 备份放到另一台机器/对象存储；
- 定期做恢复演练。

### 10.14 发布流程与回滚

推荐流程：

```text
1. 本地测试
2. 备份数据库
3. 拉取新代码
4. 安装依赖
5. 跑迁移/建表
6. 重启服务
7. 健康检查
8. 观察日志
9. 出问题回滚
```

健康检查：

```bash
curl -f http://127.0.0.1:8000/api/health
```

返回非 0 就报警。

回滚：

```bash
git checkout <上一个版本>
pip install -r requirements.txt
sudo systemctl restart opc-web
```

数据库迁移要**兼容旧版本**：

- 先加列，不删列；
- 先双写，再切读；
- 确认无误再删旧列。

### 10.15 上线检查清单（详细版）

- [ ] `OPC_URL`、`DB_*` 全部走环境变量
- [ ] `.env` 不在 Git 里
- [ ] 生产关闭 `--reload`
- [ ] `--workers` 与缓存策略匹配
- [ ] Nginx 配了 `X-Forwarded-*`
- [ ] 静态文件由 Nginx 直接发
- [ ] HTTPS 证书有效、自动续期
- [ ] 防火墙只开 80/443
- [ ] MySQL 只允许内网/本机
- [ ] 写接口有登录/权限/日志
- [ ] `/docs` 关闭或加认证
- [ ] 数据库每天备份
- [ ] 日志能定位请求
- [ ] 健康检查可访问
- [ ] 断线重连测试过
- [ ] 磁盘空间监控
- [ ] 服务开机自启
- [ ] 回滚步骤演练过

---

## 附录 A. 常用对照表

### A.1 HTML 常用标签

| 标签 | 作用 |
|---|---|
| `h1`~`h6` | 标题 |
| `p` | 段落 |
| `a` | 链接 |
| `img` | 图片 |
| `ul`/`ol`/`li` | 列表 |
| `table`/`tr`/`th`/`td` | 表格 |
| `form`/`input`/`button` | 表单 |
| `div`/`span` | 容器 |
| `header`/`nav`/`main`/`footer` | 语义布局 |
| `section`/`article` | 内容区块 |

### A.2 CSS 常用属性

| 属性 | 作用 |
|---|---|
| `color` / `background` | 颜色 |
| `font-size` / `font-weight` | 字体 |
| `margin` / `padding` | 间距 |
| `border` / `border-radius` | 边框/圆角 |
| `display` | 布局方式 |
| `position` | 定位 |
| `flex` / `grid` | 布局 |
| `width` / `height` | 尺寸 |
| `box-shadow` | 阴影 |
| `transition` | 过渡 |
| `@media` | 响应式 |

### A.3 JS 常用方法

| 方法 | 作用 |
|---|---|
| `querySelector` | 找元素 |
| `textContent` | 改文本 |
| `classList.add` | 加 class |
| `addEventListener` | 绑事件 |
| `fetch` | 请求 |
| `JSON.parse/stringify` | JSON |
| `map/filter/reduce` | 数组处理 |
| `setInterval` | 定时 |
| `localStorage` | 本地存储 |

### A.4 FastAPI 常用

| 写法 | 作用 |
|---|---|
| `@app.get/post` | 路由 |
| `Query/Path/Body` | 参数 |
| `BaseModel/Field` | 请求体校验 |
| `HTTPException` | 错误 |
| `Depends` | 依赖注入 |
| `StaticFiles` | 静态文件 |
| `Jinja2Templates` | 模板 |
| `lifespan` | 启动/关闭 |
| `TestClient` | 测试 |

### A.5 Streamlit 常用

| 写法 | 作用 |
|---|---|
| `st.title/write` | 输出 |
| `st.text_input` 等 | 输入 |
| `st.columns/sidebar/tabs` | 布局 |
| `st.dataframe` | 表格 |
| `st.pyplot/line_chart` | 图表 |
| `st.cache_data` | 缓存 |
| `st.session_state` | 状态 |
| `st.download_button` | 下载 |

---

## 附录 B. 项目文件清单

| 文件 | 说明 |
|---|---|
| `opc_web_platform/config.py` | OPC/MySQL 配置、9 个节点 |
| `opc_web_platform/sim_server.py` | 本地 OPC 仿真 |
| `opc_web_platform/opc_service.py` | OPC 连接/读/写 |
| `opc_web_platform/db_service.py` | MySQL 建表/插入/查询 |
| `opc_web_platform/chart_service.py` | matplotlib 出图 |
| `opc_web_platform/main.py` | FastAPI 入口 |
| `opc_web_platform/streamlit_app.py` | Streamlit 看板 |
| `opc_web_platform/templates/*.html` | 页面模板 |
| `opc_web_platform/static/css/style.css` | 样式 |
| `opc_web_platform/static/js/dashboard.js` | 前端交互 |
| `opc_web_platform/screenshots/*.png` | 页面截图 |
| `opc_web_platform/requirements.txt` | 依赖 |

启动：

```powershell
cd opc_web_platform
pip install -r requirements.txt

python sim_server.py

$env:OPC_URL="opc.tcp://127.0.0.1:4840"
uvicorn main:app --reload
```

打开 <http://127.0.0.1:8000/>。

---

## 结语

学习顺序建议：

```text
HTML → CSS → JavaScript → JSON → FastAPI → 项目
```

不要一上来就写项目。先把每一章的独立例子跑通，知道每个标签/属性/方法干什么，再去看项目，就会觉得只是“把零件装起来”。

项目里真正难的不是代码，而是：

1. 现场 NodeId 要对；
2. OPC 连不上要有降级；
3. 数据库结构要能自动补；
4. 写操作要有权限和日志。

这四点做好，页面只是展示层。
