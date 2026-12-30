"""数据层：用 numpy / pandas 造数或读 MySQL，用 matplotlib 生成趋势图。

两种数据源（环境变量 DATA_SOURCE 控制）：
    demo  默认，numpy 生成一段仿真的速度数据，不依赖数据库；
    mysql 读取 MySQL 的 mac_data.data_record_auto（你之前的采集表）。

这样项目既能“开箱即跑”，也能直接接上你的真实数据。
"""
import io
import os
import warnings

import matplotlib
matplotlib.use("Agg")          # 服务器没有显示器，必须用无界面后端
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import pymysql

# 中文字体：Windows 自带微软雅黑 / 黑体；没有则退回 DejaVu Sans
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False   # 负号正常显示

DATA_SOURCE = os.getenv("DATA_SOURCE", "demo")
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "YOUR_DB_PASSWORD"),
    "database": os.getenv("DB_NAME", "mac_data"),
    "charset": "utf8mb4",
}
TABLE = os.getenv("DB_TABLE", "data_record_auto")

# 重点展示的列：存在就用，不存在就自动取前两个数值列
PREFERRED_KEYS = ["速度_vx", "速度_vy"]


def make_demo_frame(rows: int = 240) -> pd.DataFrame:
    """用 numpy 生成一段“像真实采集”的数据。

    速度 = 基准值 + 正弦波动 + 少量噪声；
    四个方向信号用正弦的正负模拟开关量。
    """
    rng = np.random.default_rng(42)
    t = np.arange(rows)
    end = pd.Timestamp.now().floor("s")
    df = pd.DataFrame({
        "create_time": pd.date_range(end=end, periods=rows, freq="s"),
        "xBackward": (np.sin(t / 17) > 0).astype(int),
        "xForward": (np.sin(t / 17 + np.pi) > 0).astype(int),
        "yBackward": (np.cos(t / 23) > 0).astype(int),
        "yForward": (np.cos(t / 23 + np.pi) > 0).astype(int),
        "速度_vx": np.round(1.5 + 0.45 * np.sin(t / 16)
                            + rng.normal(0, 0.03, rows), 3),
        "速度_vy": np.round(2.5 + 0.35 * np.cos(t / 21)
                            + rng.normal(0, 0.03, rows), 3),
    })
    return df


def load_mysql(limit: int = 300) -> pd.DataFrame:
    """从 MySQL 读取最近的采集记录，返回按时间升序的 DataFrame。"""
    safe_table = TABLE.replace("`", "``")
    conn = pymysql.connect(**DB_CONFIG)
    try:
        # pandas 对非 SQLAlchemy 的 DBAPI2 连接会发 UserWarning，这里忽略即可
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            df = pd.read_sql(
                f"SELECT * FROM `{safe_table}` ORDER BY id DESC LIMIT %s",
                conn, params=(limit,),
            )
    finally:
        conn.close()

    if "create_time" in df.columns:
        df["create_time"] = pd.to_datetime(df["create_time"])
        df = df.sort_values("create_time").reset_index(drop=True)
    return df


def load_dataframe(limit: int = 300) -> pd.DataFrame:
    """统一入口：mysql 模式失败时自动退回演示数据，保证页面可用。"""
    if DATA_SOURCE.lower() == "mysql":
        try:
            return load_mysql(limit)
        except Exception as exc:      # 数据库没启动 / 表不存在
            print(f"[data] MySQL 读取失败，改用演示数据: {exc}")
    return make_demo_frame(limit)


def key_columns(df: pd.DataFrame) -> list[str]:
    """选出用于卡片和趋势图的数值列。"""
    numeric = list(df.select_dtypes(include="number").columns)
    keys = [c for c in PREFERRED_KEYS if c in numeric]
    for col in numeric:
        if len(keys) >= 2:
            break
        if col not in keys:
            keys.append(col)
    return keys[:3]


def latest_values(df: pd.DataFrame, columns: list[str]) -> dict:
    """取最后一行的值，转成普通 float，方便 JSON / 模板使用。"""
    if df.empty:
        return {c: None for c in columns}
    row = df.iloc[-1]
    return {c: float(row[c]) for c in columns}


def summary_records(df: pd.DataFrame) -> list[dict]:
    """pandas describe() 转成前端友好的记录列表。"""
    numeric = df.select_dtypes(include="number")
    if numeric.empty:
        return []
    desc = numeric.describe().T.reset_index().rename(columns={"index": "列名"})
    desc = desc.round(3)
    return desc.to_dict(orient="records")


def tail_records(df: pd.DataFrame, limit: int = 12) -> tuple[list[dict], list[str]]:
    """取最近 N 行，时间转字符串，返回 (记录, 列名)。"""
    if df.empty:
        return [], []
    view = df.tail(limit).iloc[::-1].copy()
    if "create_time" in view.columns:
        view["create_time"] = view["create_time"].dt.strftime("%Y-%m-%d %H:%M:%S")
    return view.to_dict(orient="records"), list(view.columns)


def trend_png(df: pd.DataFrame, column: str, window: int = 10) -> bytes:
    """画一张趋势图：原始折线 + N 点滑动平均，返回 PNG 字节。"""
    if column not in df.columns:
        numeric = df.select_dtypes(include="number").columns
        column = numeric[0] if len(numeric) else df.columns[-1]

    x = df["create_time"] if "create_time" in df.columns else df.index
    series = pd.to_numeric(df[column], errors="coerce")

    fig, ax = plt.subplots(figsize=(8.4, 3.2), dpi=130)
    ax.plot(x, series, color="#94a3b8", linewidth=1.0,
            label="原始值", alpha=0.85)
    ax.plot(x, series.rolling(window).mean(), color="#0f766e",
            linewidth=2.2, label=f"{window} 点滑动平均")
    ax.set_title(f"{column} 趋势", fontsize=13, loc="left")
    ax.set_ylabel(column)
    ax.grid(True, linestyle="--", alpha=0.35)
    ax.legend(loc="upper right", fontsize=9, frameon=False)
    fig.autofmt_xdate()
    fig.tight_layout()

    buffer = io.BytesIO()
    fig.savefig(buffer, format="png", facecolor="white", bbox_inches="tight")
    plt.close(fig)
    return buffer.getvalue()


def export_csv(df: pd.DataFrame) -> bytes:
    """导出 CSV：utf-8-sig 让 Excel 打开中文不乱码。"""
    return df.to_csv(index=False).encode("utf-8-sig")
