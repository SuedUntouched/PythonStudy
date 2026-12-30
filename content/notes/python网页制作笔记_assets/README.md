# 笔记示例资源

这个目录是 `python网页制作笔记.md` 里 HTML/媒体示例用到的占位文件。

## 怎么用

把 `images/` 和 `media/` 文件夹复制到你的 HTML 文件旁边：

```text
你的练习目录/
├── 图片示例.html
├── images/
│   ├── logo.png
│   ├── chart.png
│   ├── big.jpg
│   ├── mid.jpg
│   ├── small.jpg
│   ├── cover.jpg
│   ├── bg.png
│   └── a.png
└── media/
    ├── bell.wav
    └── sub.vtt
```

然后代码里用**相对路径**：

```html
<img src="images/chart.png" alt="温度趋势图">
```

## 文件说明

| 文件 | 用途 |
|---|---|
| `images/logo.png` | 普通图片示例 |
| `images/chart.png` | 图文组合、趋势图示例 |
| `images/big.jpg` / `mid.jpg` / `small.jpg` | `picture` 响应式图片 |
| `images/cover.jpg` | 视频封面 |
| `images/bg.png` | CSS 背景图 |
| `images/a.png` | 最小 `<img>` 示例 |
| `media/bell.wav` | 1 秒提示音 |
| `media/sub.vtt` | 字幕示例 |
| `图片示例.html` | 直接双击查看效果 |
| `图片示例预览.png` | 页面预览截图 |

## 注意

- `media/demo.mp4` 没有附带，`<video>` 里的 `src` 需要你自己放一个 mp4；没有视频时，`poster` 封面仍会显示。
- 如果把图片放到 FastAPI 项目里，应该放 `static/img/`，代码写 `/static/img/chart.png`。
- 本地双击打开 HTML 时不要用 `/images/...`（开头带斜杠），它会指向磁盘根目录。
