"""FastAPI 设备监控平台示例（教学用）

启动：
    cd fastapi_web_demo
    uvicorn main:app --reload

页面：
    http://127.0.0.1:8000/            仪表盘
    http://127.0.0.1:8000/basics/html  HTML 基础示例
    http://127.0.0.1:8000/basics/css   CSS 基础示例
    http://127.0.0.1:8000/basics/js    JavaScript 基础示例
    http://127.0.0.1:8000/docs         自动生成的接口文档
"""
import asyncio
import math
from collections import deque
from contextlib import asynccontextmanager, suppress
from datetime import datetime
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

import data_source as ds

BASE_DIR = Path(__file__).resolve().parent

# ---------------------------------------------------------------------------
# 模拟数据：真实项目里这里换成 asyncua 读 OPC、pymysql 读数据库
# ---------------------------------------------------------------------------
STATE = {
    "temperature": 26.0,
    "pressure": 1.20,
    "speed": 1500,
    "setpoint": 30.0,
    "updated": "--:--:--",
}

# 最近 30 条历史记录，deque 满了会自动挤掉最旧的一条
HISTORY: deque[dict] = deque(maxlen=30)


def build_devices() -> list[dict]:
    """把 STATE 组装成前端需要的设备列表，并计算状态。"""
    temp, pressure, speed = STATE["temperature"], STATE["pressure"], STATE["speed"]
    devices = [
        {"key": "temperature", "name": "温度", "value": temp, "unit": "℃",
         "status": "warning" if temp > 29.5 else "normal"},
        {"key": "pressure", "name": "压力", "value": pressure, "unit": "MPa",
         "status": "warning" if pressure > 1.24 else "normal"},
        {"key": "speed", "name": "转速", "value": speed, "unit": "rpm",
         "status": "warning" if speed > 1540 or speed < 1460 else "normal"},
    ]
    return devices


def snapshot() -> dict:
    """当前时刻的完整快照。"""
    devices = build_devices()
    return {
        "time": STATE["updated"],
        "devices": devices,
        "setpoint": STATE["setpoint"],
        "alarm": any(d["status"] != "normal" for d in devices),
    }


async def simulate() -> None:
    """后台任务：每秒更新一次模拟数据，并追加一条历史记录。"""
    tick = 0
    while True:
        STATE["temperature"] = round(26 + 3 * math.sin(tick / 8), 1)
        STATE["pressure"] = round(1.20 + 0.05 * math.sin(tick / 6 + 1), 3)
        STATE["speed"] = 1500 + int(20 * math.sin(tick / 5))
        STATE["updated"] = datetime.now().strftime("%H:%M:%S")
        HISTORY.appendleft({
            "time": STATE["updated"],
            "temperature": STATE["temperature"],
            "pressure": STATE["pressure"],
            "speed": STATE["speed"],
        })
        tick += 1
        await asyncio.sleep(1)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用启动时开启模拟任务，关闭时取消它。"""
    task = asyncio.create_task(simulate())
    try:
        yield
    finally:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task


app = FastAPI(
    title="设备监控平台",
    version="1.0.0",
    description="HTML / CSS / JavaScript + FastAPI 教学示例",
    lifespan=lifespan,
)

# 静态文件：/static/css/style.css、/static/js/dashboard.js 等
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")


# ---------------------------------------------------------------------------
# 页面路由
# ---------------------------------------------------------------------------
@app.get("/", include_in_schema=False)
async def dashboard(request: Request):
    """仪表盘页面：Jinja2 渲染，数据由前端 JS 轮询接口获取。"""
    return templates.TemplateResponse(
        request=request, name="index.html", context={"title": "设备监控平台"}
    )


@app.get("/basics/html", include_in_schema=False)
async def basics_html():
    return FileResponse(BASE_DIR / "static" / "basics" / "html_demo.html")


@app.get("/basics/css", include_in_schema=False)
async def basics_css():
    return FileResponse(BASE_DIR / "static" / "basics" / "css_demo.html")


@app.get("/basics/js", include_in_schema=False)
async def basics_js():
    return FileResponse(BASE_DIR / "static" / "basics" / "js_demo.html")


@app.get("/data", include_in_schema=False)
async def data_page(request: Request):
    """数据可视化页：pandas 统计 + matplotlib 趋势图。

    pandas / matplotlib 都是阻塞操作，放到线程池里执行，避免卡住事件循环。
    """
    df = await asyncio.to_thread(ds.load_dataframe)
    keys = ds.key_columns(df)
    context = {
        "title": "数据可视化",
        "keys": keys,
        "latest": ds.latest_values(df, keys),
        "stats": ds.summary_records(df),
        "rows": [],
        "columns": [],
        "source": "MySQL" if ds.DATA_SOURCE.lower() == "mysql" else "演示数据",
        "rows_count": len(df),
        "ts": int(datetime.now().timestamp()),
    }
    context["rows"], context["columns"] = ds.tail_records(df, 12)
    return templates.TemplateResponse(request=request, name="data.html", context=context)


@app.get("/chart/trend.png", include_in_schema=False)
async def chart_trend(
    column: str = Query(..., description="要画图的列名"),
    window: int = Query(10, ge=2, le=60, description="滑动平均窗口"),
):
    """动态生成趋势图；前端用 <img src="/chart/trend.png?column=..."> 引用。"""
    df = await asyncio.to_thread(ds.load_dataframe)
    png = await asyncio.to_thread(ds.trend_png, df, column, window)
    return Response(
        content=png,
        media_type="image/png",
        headers={"Cache-Control": "no-store"},
    )


@app.get("/data/export.csv", include_in_schema=False)
async def export_csv():
    """用 pandas 把当前数据导出成 CSV。"""
    df = await asyncio.to_thread(ds.load_dataframe)
    data = await asyncio.to_thread(ds.export_csv, df)
    return Response(
        content=data,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="monitor_data.csv"'},
    )


@app.exception_handler(404)
async def not_found(request: Request, exc):
    """自定义 404：页面返回 HTML，/api/* 仍然返回 JSON。"""
    if request.url.path.startswith("/api/"):
        detail = getattr(exc, "detail", "Not Found")
        return JSONResponse({"detail": detail}, status_code=404)
    return templates.TemplateResponse(
        request=request, name="404.html",
        context={"path": request.url.path}, status_code=404,
    )


# ---------------------------------------------------------------------------
# 接口：查询
# ---------------------------------------------------------------------------
@app.get("/api/status", summary="当前设备状态")
async def api_status():
    return snapshot()


@app.get("/api/history", summary="历史数据")
async def api_history(limit: int = Query(10, ge=1, le=30, description="返回条数")):
    return list(HISTORY)[:limit]


@app.get("/api/device/{key}", summary="按 key 查询单个设备")
async def api_device(key: str):
    for device in build_devices():
        if device["key"] == key:
            return device
    # 主动抛 404，FastAPI 会返回 {"detail": "..."}
    raise HTTPException(status_code=404, detail=f"设备不存在: {key}")


def get_app_info() -> dict:
    """依赖注入示例：被 Depends() 调用的普通函数。"""
    return {"name": "设备监控平台", "version": "1.0.0", "author": "demo"}


@app.get("/api/info", summary="依赖注入示例")
async def api_info(info: dict = Depends(get_app_info)):
    return info


@app.get("/api/health", summary="健康检查")
async def health():
    return {"status": "ok"}


@app.get("/api/data/summary", summary="pandas 数据统计")
async def api_data_summary():
    """给前端/第三方调用准备的统计接口：行数、最新值、describe 摘要。"""
    df = await asyncio.to_thread(ds.load_dataframe)
    keys = ds.key_columns(df)
    return {
        "source": ds.DATA_SOURCE,
        "rows": len(df),
        "keys": keys,
        "latest": ds.latest_values(df, keys),
        "summary": ds.summary_records(df),
    }


# ---------------------------------------------------------------------------
# 接口：写入
# ---------------------------------------------------------------------------
class SetpointIn(BaseModel):
    """请求体模型：value 必须是 0~100 的数字，否则 FastAPI 自动返回 422。"""
    value: float = Field(..., ge=0, le=100, description="目标设定值")


@app.post("/api/setpoint", summary="下发设定值")
async def set_setpoint(payload: SetpointIn):
    STATE["setpoint"] = payload.value
    return {
        "ok": True,
        "setpoint": payload.value,
        "message": f"设定值已更新为 {payload.value}",
    }
