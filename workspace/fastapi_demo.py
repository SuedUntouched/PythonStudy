"""FastAPI 最小示例：保存后可在终端用 uvicorn 启动。

本地代码沙盒不会启动 Web 服务，避免端口占用；
可以把这段代码复制到项目里，运行：
    uvicorn fastapi_demo:app --reload
"""

from fastapi import FastAPI

app = FastAPI(title="Study API")


@app.get("/")
def index():
    return {"message": "Hello FastAPI", "ok": True}


@app.get("/api/status")
def status():
    return {"opc": True, "db": False, "values": {"vx": 1.5, "vy": 2.5}}
