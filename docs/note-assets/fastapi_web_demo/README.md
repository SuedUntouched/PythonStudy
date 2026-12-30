# 设备监控平台（FastAPI 教学项目）

配套笔记：`../python网页制作笔记.md`

## 快速开始

```powershell
pip install -r requirements.txt
uvicorn main:app --reload
```

打开 <http://127.0.0.1:8000/>。

不需要 MySQL，默认使用 numpy 生成的演示数据。

## 页面

| URL | 内容 |
|---|---|
| `/` | 实时仪表盘（JS 轮询） |
| `/data` | pandas 统计 + matplotlib 趋势图 |
| `/basics/html` | HTML 教学页 |
| `/basics/css` | CSS 教学页 |
| `/basics/js` | JavaScript 教学页 |
| `/docs` | Swagger 接口文档 |

## 接真实 MySQL

```powershell
$env:DATA_SOURCE="mysql"
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="你的密码"
$env:DB_NAME="mac_data"
$env:DB_TABLE="data_record_auto"
uvicorn main:app --reload
```

读取失败会自动退回演示数据。

## 文件

- `main.py`：FastAPI 入口，页面 / API / 图表 / 导出
- `data_source.py`：numpy 造数、pandas 读库与统计、matplotlib 出图
- `templates/`：Jinja2 模板
- `static/`：CSS、JS、HTML 教学页
- `screenshots/`：页面截图

## 依赖

见 `requirements.txt`。matplotlib 使用 `Agg` 后端，服务器无显示器也能出图。
