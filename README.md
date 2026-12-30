# PythonStudy 综合化学习站

> **本网站由 AI 制作**，内容、笔记与项目代码由 Sued 整理。

PythonStudy 是一个把 Python、数据分析、机器学习、Web、Git、asyncio、OPC UA、MySQL 与大数据实验放在一起的学习网站。

[![在线网站](https://img.shields.io/badge/在线网站-GitHub%20Pages-2dd4bf)](https://sueduntouched.github.io/PythonStudy/)
[![GitHub](https://img.shields.io/badge/GitHub-SuedUntouched%2FPythonStudy-181717?logo=github)](https://github.com/SuedUntouched/PythonStudy)
[![Release](https://img.shields.io/github/v/release/SuedUntouched/PythonStudy?label=release&color=2dd4bf)](https://github.com/SuedUntouched/PythonStudy/releases)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?logo=fastapi)](https://fastapi.tiangolo.com/)

![PythonStudy 首页](screenshots/home.png)

## 下载与在线访问

最新版本下载：

```text
https://github.com/SuedUntouched/PythonStudy/releases/latest
```

在线访问：

```text
https://sueduntouched.github.io/PythonStudy/
```

Release 会提供：

```text
PythonStudy-Website-v*.zip       网站源码 + 笔记 + 静态站点快照
PythonStudy-Offline-v*.html      单文件离线笔记
```

GitHub 自动生成的 Source code 压缩包也可以直接下载。

GitHub Pages 托管的是静态快照：

- 笔记、知识图谱、学习进度、Git 工作流、asyncio / OPC UA 步进器、算法实验室、数据结构实验室、请求旅程等前端页面可以直接浏览；
- 代码运行、文件读写和 FastAPI 接口需要在本机启动 Python 服务；
- 完整功能请按下方“本地启动”运行。

## 学习账号

- 右上角可以登录 / 创建本地学习档案；
- 学习进度按用户名分别保存在当前浏览器，不同账号互不影响；
- 密码只做本地哈希，账号不是服务器账号，不能跨设备同步；
- 清除浏览器数据会清空本地账号和进度；
- GitHub Pages 是静态站点，没有后端用户数据库；需要跨设备同步时可以再接入服务器数据库。

## 主要功能

| 模块 | 内容 |
|---|---|
| 知识图谱 | Python、NumPy、pandas、Matplotlib、机器学习、深度学习、OPC UA、MySQL、Git、asyncio |
| 全部笔记 | 13 篇完整 Markdown 笔记，支持图片、公式、代码块、目录和代码沙盒 |
| Web 综合实验室 | HTML / CSS / JavaScript / Promise / Fetch / ECharts / JSON / FastAPI |
| 算法实验室 | 统计、回归、KNN、贝叶斯、决策树、K-means、感知机、BP、CNN、RNN |
| 数据结构实验室 | 数组、链表、栈、队列、树、图、Dijkstra、Prim、Kruskal、DP |
| Git 工作流 | 工作区、暂存区、本地仓库、远程仓库、HEAD、分支、上游分支；完整流程与多人冲突两个步进器 |
| asyncio / OPC UA | 分 Task 的 asyncio 步进器、OPC UA 协议栈、9 步 OPC UA 请求流程 |
| 学习进度 | 7 个大能力维度、35 个小模块、能力雷达图、普通学生 / 行业大师基线 |
| 代码沙盒 | 语法高亮、自动补全、变量/函数识别、自动缩进、自动闭合括号、撤销/重做 |
| 请求链路 | fetch → Request → FastAPI → Response → DOM 的 9 步请求旅程与动手任务 |

## 本地启动

环境：

```text
Python 3.10+
Windows / macOS / Linux
```

安装依赖：

```bash
pip install -r requirements.txt
```

启动：

```bash
python app.py
```

打开：

```text
http://127.0.0.1:8765/
```

Windows 也可以双击：

```text
启动学习网站.bat
```

## 页面

```text
/                     首页、知识图谱、全部笔记、案例
/note/{slug}          渲染 Markdown 笔记
/weblab               Web 综合模拟实验室
/algolab              算法可视化实验室
/dslab                数据结构实验室
/gitlab               Git 工作流与两个步进器
/asynclab             asyncio / OPC UA 步进器
/progress             学习进度与能力雷达
/request-journey      请求旅程
/request-task         请求动手任务
/editor               完整代码沙盒
/sandbox              笔记内代码沙盒
```

## 目录结构

```text
app.py                  FastAPI 入口
catalog.py              笔记、案例、知识图谱与进度数据
mathrender.py           LaTeX / MathML 预渲染
templates/              Jinja2 页面模板
static/                 CSS / JavaScript / ECharts
content/notes/          Markdown 笔记与图片资源
content/cases/          案例图片资源
screenshots/            页面截图
workspace/              代码沙盒示例文件
docs/                   GitHub Pages 静态站点
build_offline.py        生成单文件离线笔记
freeze_site.py          生成 GitHub Pages 静态快照
requirements.txt        Python 依赖
启动学习网站.bat          Windows 启动脚本
```

## 技术栈

```text
FastAPI
Jinja2
Markdown
Pygments
MathML / latex2mathml
Vanilla JavaScript
ECharts
NumPy / pandas / Matplotlib / scikit-learn / PyTorch
asyncio / asyncua
MySQL / PyMySQL
Git / GitHub
```

## 老师虚拟实验平台

老师提供的虚拟实验平台仅作为外部访问链接保留：

```text
http://39.107.27.192:8080/
```

该平台由老师维护，本仓库不包含其源码，也不进行二次开发；仅保留个人访问入口。

## 仓库说明

- 本仓库只包含 PythonStudy 网站相关源码、笔记资源和静态站点快照；
- 不包含个人课程原始数据、视频、安装包、Torch wheel 缓存、构建产物、归档副本或秘钥文件；
- 笔记中的数据库密码示例已改为环境变量或占位符，请不要把真实密码提交到公开仓库；
- GitHub Pages 站点位于 `docs/`，由 `freeze_site.py` 构建。

## 许可

本项目用于个人学习与课程实验。老师虚拟实验平台的内容与版权归老师所有。

---

**本网站由 AI 制作，内容与代码由 Sued 整理。**
