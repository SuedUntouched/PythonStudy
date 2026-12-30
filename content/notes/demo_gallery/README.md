# 示例画廊（笔记截图来源）

`python网页制作笔记.md` 里所有“运行效果”截图都来自这个目录。

## 运行

```powershell
cd demo_gallery
python -m http.server 8099
```

打开：

| 页面 | 内容 |
|---|---|
| <http://127.0.0.1:8099/html_demo.html> | HTML：标题、文本、列表、表格、表单、图片、语义化 |
| <http://127.0.0.1:8099/css_demo.html> | CSS 基础：选择器、盒模型、display、Flex、Grid、定位、字体、hover |
| <http://127.0.0.1:8099/css_values.html> | CSS 属性值对比：display / text-align / overflow / border / flex / grid 等 18 组 |
| <http://127.0.0.1:8099/css_components.html> | CSS 实战组件：表格、卡片、按钮、吸顶、滚动吸附、开关、标签页、模态框等 15 个 |
| <http://127.0.0.1:8099/css_more.html> | 更多属性：object-fit / filter / z-index / list-style / aspect-ratio / clip-path |
| <http://127.0.0.1:8099/css_combo.html> | 组合案例：全屏滚动产品页（scroll-snap + 毛玻璃导航 + 卡片 hover） |
| <http://127.0.0.1:8099/js_demo.html> | JS 基础：计数、数组、DOM、事件、fetch、localStorage |
| <http://127.0.0.1:8099/js_advanced.html> | JS 进阶：字符串、数组、对象、DOM、冒泡、校验、标签页、模态框、防抖、Promise |
| <http://127.0.0.1:8099/echarts_demo.html> | ECharts 基础：折线、柱状、饼图、散点 |
| <http://127.0.0.1:8099/echarts_options.html> | ECharts 配置对比：title、tooltip、legend、坐标轴、line/bar/pie 变体 |
| <http://127.0.0.1:8099/echarts_props.html> | ECharts 属性值图集：每个属性单独对比 |
| <http://127.0.0.1:8099/json_demo.html> | JSON：parse、stringify、错误处理 |

## 截图

`screenshots/` 里每个 PNG 对应一个 `<section>`，文件名就是 section 的 id：

- `demo-*`：HTML
- `css-*`：CSS 基础
- `val-*`：CSS 属性值对比
- `comp-*`：CSS 组件
- `more-*`：更多 CSS 属性
- `combo-*`：组合案例
- `js-*`：JavaScript
- `echarts-*`：ECharts 图表与配置对比
- `json-*`：JSON

## 说明

- 页面全部用相对路径（`demo.css`、`images/...`、`data.json`）；
- `fetch` 和 `localStorage` 必须通过 HTTP 打开，直接双击 `file://` 会被浏览器限制；
- 图片来自 `../python网页制作笔记_assets/images/`，已复制到 `images/`；
- 截图外层有统一的 `.demo-block` 卡片样式，笔记里的代码块只列区块内部结构，公共样式见 `demo.css`。
