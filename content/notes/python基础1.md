# Python 基础1：标准库、项目工程化与进阶写法

> 这份笔记不是第 2 章原文的摘抄，而是按三个问题重新组织：
>
> 1. **标准库**：常见模块解决什么问题，函数输入/输出是什么，什么时候用，怎么用；
> 2. **项目工程化**：`pyproject.toml`、JSON/YAML、Git、GitHub、`.gitignore`、VS Code、Python 项目目录与生成物；
> 3. **进阶写法**：结合 `06_风电运维课程作业`，讲清楚解耦、复用、装饰器、类型提示、泛型、接口/Protocol、依赖注入、测试。
>
> 原《第2章 Python数据处理三板斧》的 2.2、2.3 已删除，内容由本笔记替代。

---

# 第1章 Python 常用的标准库

## 1.1 先建立地图：标准库不是“要全学”，而是“要会找”

标准库（standard library）是 Python 安装后自带的模块，不需要 `pip install`。它的价值不是“很多 API”，而是：

```text
读文件、写文件、找文件 → 需要 pathlib / os / glob / shutil
处理日期时间、计时     → 需要 datetime / time
文本清洗、格式校验     → 需要 re
计数、分组、缓存       → 需要 collections / itertools / functools
命令行参数、程序退出   → 需要 sys / argparse
记录运行过程           → 需要 logging
调用外部命令           → 需要 subprocess
临时文件、目录清理     → 需要 tempfile
```

这一章只讲最常用、最容易在工程里反复用到的部分。JSON、YAML 放在第 2 章“项目配置”里，`typing`、`dataclasses`、`contextlib` 放在第 3 章“进阶”，避免重复。

### 1.1.1 学标准库的判断顺序

```text
1. 这件事 Python 标准库有没有现成工具？
2. 是“路径/文件”问题，还是“时间/文本/命令行/日志”问题？
3. 有没有比手写字符串拼接更安全的对象式写法？
4. 是否需要第三方库（如 yaml、pandas）？
```

### 1.1.2 常用标准库选型表

| 需求 | 首选 | 什么时候用 | 不要用什么 |
|---|---|---|---|
| 路径拼接、找文件、建目录 | `pathlib` | 任何现代 Python 项目 | 手写 `"C:\\..." + name` |
| 环境变量、进程信息 | `os` | 读配置、CPU 核数 | 拿 `os.path` 写所有路径 |
| 日期、时间差、耗时 | `datetime`、`time` | 日志、文件名、计时 | 用字符串比较时间 |
| 正则匹配/替换 | `re` | 文本模式提取、校验 | 用大量 `if` 和 `split` 硬切 |
| 计数、分组、双端队列 | `collections` | 统计、BFS、滑动窗口 | 每次手写 `if key not in d` |
| 组合/排列/拼接迭代器 | `itertools` | 枚举组合、流式处理 | 先全部转成 list |
| 固定参数/缓存/装饰器 | `functools` | 复用函数、缓存、`wraps` | 复制粘贴函数 |
| 日志 | `logging` | 正式脚本、长期运行 | 到处 `print` |
| 命令行参数 | `argparse` | 脚本需要 `--help` | 直接读 `sys.argv` |
| 调外部命令 | `subprocess` | 调 Git、Python、外部工具 | 用 `os.system` 拼接命令 |
| 复制/移动目录 | `shutil` | 备份、清理、复制输出 | 手写递归复制 |

---

## 1.2 `pathlib`：把路径当对象，而不是字符串

### 为什么用

路径拼接最容易出三种问题：

```text
1. Windows 反斜杠和 Linux 正斜杠混用；
2. 手写字符串时漏掉分隔符；
3. 相对路径依赖“当前工作目录”，换个终端运行就找不到文件。
```

`pathlib` 用 `Path` 对象解决这些问题：`/` 负责拼接，`.parent` 取上级，`.exists()` 判存在，`.read_text()` 读写文件。

### 输入/输出

| 写法 | 输入 | 输出 | 何时用 |
|---|---|---|---|
| `Path("data/raw")` | 路径字符串 | `Path` 对象 | 表示文件或目录 |
| `p / "file.csv"` | 两个路径 | 新 `Path` | 拼路径 |
| `p.name` | 无 | 最后一段名称 `str` | 取文件名 |
| `p.stem` / `p.suffix` | 无 | 无后缀名/后缀 `str` | 换后缀、判断类型 |
| `p.parent` / `p.parents` | 无 | 上级路径/父路径序列 | 找项目根 |
| `p.exists()` | 无 | `bool` | 判断路径是否存在 |
| `p.mkdir(parents=True, exist_ok=True)` | 无（`p` 是目录） | `None`，创建目录 | 程序启动建输出目录 |
| `p.iterdir()` | 无 | 迭代器，产生直接子项 | 遍历一层 |
| `p.glob("*.csv")` | 通配符 | 迭代器，产生 `Path` | 找文件 |
| `p.read_text(encoding="utf-8")` | 无 | `str` | 读小文本 |
| `p.write_text(s, encoding="utf-8")` | 字符串 | 写入字符数 | 写小文本 |
| `p.resolve()` | 无 | 绝对 `Path` | 定位项目根 |

### 例子：风电项目的路径模块

```python
from pathlib import Path

# 这个文件在 06_风电运维课程作业/scripts/paths.py
# parents[0] 是 scripts，parents[1] 是项目根
ROOT = Path(__file__).resolve().parents[1]

DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
INTERIM_DIR = DATA_DIR / "interim"
PROCESSED_DIR = DATA_DIR / "processed"
OUTPUT_DIR = ROOT / "output"
IMAGE_DIR = OUTPUT_DIR / "image"
LOG_DIR = OUTPUT_DIR / "logs"

def ensure_dirs(*dirs: Path) -> None:
    for d in dirs:
        d.mkdir(parents=True, exist_ok=True)

ensure_dirs(INTERIM_DIR, PROCESSED_DIR, IMAGE_DIR, LOG_DIR)
```

### 为什么这样写

```text
不依赖“用户从哪个目录运行 python main.py”；
项目根由文件位置推导，换终端也能找到；
输出目录可以重复创建，exist_ok=True 不报错；
路径对象比字符串更容易读。
```

### 常见坑

```python
# 不要用当前工作目录猜项目根：
Path("data/raw")                 # 取决于你在哪运行

# 要这样：
Path(__file__).resolve().parents[1] / "data" / "raw"

# 读写文本要显式写编码：
p.read_text(encoding="utf-8")
p.write_text(text, encoding="utf-8")
```

---

### 1.2 进阶：项目里常见的路径操作

`pathlib` 进阶：项目里常见的路径操作

```python
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = root / "data"

# 相对路径：把绝对路径变成相对某根目录
try:
    rel = data.relative_to(root)
except ValueError:
    ...

# 找所有层级下的 csv
for p in data.rglob("*.csv"):
    print(p)

# 批量改后缀
for p in data.glob("*.txt"):
    p.with_suffix(".csv")

# 文件信息
st = p.stat()
print(st.st_size, st.st_mtime)

# 安全删除（不存在不报错）
p.unlink(missing_ok=True)
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `p.relative_to(root)` | 根路径 | 相对 `Path` | 日志中打印相对路径 |
| `p.is_relative_to(root)` | 根路径 | `bool` | 安全检查/判断归属 |
| `p.rglob("*.csv")` | 模式 | 迭代器 | 递归找文件 |
| `p.unlink(missing_ok=True)` | 无 | `None` | 删除文件 |
| `p.rmdir()` | 无 | `None` | 删除空目录 |
| `p.rename(target)` | 新路径 | 新 `Path` | 重命名/移动 |
| `p.with_name("a.csv")` | 新名称 | 新 `Path` | 改文件名 |
| `p.open("r", encoding="utf-8")` | 模式/编码 | 文件对象 | 大文件逐行读 |
| `p.stat()` | 无 | `os.stat_result` | 大小/时间 |

> 读大文件用 `with p.open(...) as f:` 逐行处理；`read_text` 适合小文件。

## 1.3 `os` 与 `sys`：进程环境和解释器信息

`pathlib` 负责“路径对象”，`os` 更偏向“操作系统接口/进程环境”，`sys` 负责“Python 解释器本身”。

### `os` 常用函数

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `os.getenv("KEY")` | 环境变量名 | 字符串或 `None` | 读配置、API key |
| `os.getenv("KEY", "default")` | 名称、默认值 | 字符串 | 缺省配置 |
| `os.cpu_count()` | 无 | `int` 或 `None` | 并行/日志 |
| `os.name` | 无 | `"nt"` / `"posix"` | 判断系统 |
| `os.getcwd()` | 无 | 当前工作目录字符串 | 调试路径问题 |
| `os.chdir(path)` | 路径字符串 | `None` | 慎用，会改变整个进程状态 |

### `sys` 常用属性

| 写法 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `sys.version` | 无 | Python 版本字符串 | 排查版本 |
| `sys.platform` | 无 | 平台字符串（`win32`/`linux`） | 条件处理 |
| `sys.argv` | 无 | 参数列表，`argv[0]` 是脚本名 | 简单脚本 |
| `sys.path` | 无 | 模块搜索路径列表 | 排查 import |
| `sys.exit(0)` | 退出码 | 不返回 | 命令行退出 |

### 例子

```python
import os
import sys

api_key = os.getenv("WIND_API_KEY")
if api_key is None:
    print("缺少环境变量 WIND_API_KEY", file=sys.stderr)
    sys.exit(1)

print("Python:", sys.version.split()[0])
print("CPU:", os.cpu_count())
```

### 什么时候用 `argparse` 而不是 `sys.argv`

```text
脚本只有 1-2 个位置参数：sys.argv 可以；
需要 --help、--flag、默认值、类型转换：argparse 更清楚；
正式项目：argparse（或 Click/Typer 等第三方库）。
```

### 常见坑

```python
os.environ["KEY"]        # 不存在会 KeyError
os.getenv("KEY")         # 不存在返回 None
os.chdir(...)            # 尽量不要在库函数里调用
```

---

### 1.3 进阶：进程、环境与解释器

`os` / `sys` 进阶

```python
import os
import sys
from pathlib import Path

print(sys.executable)      # 当前 Python 解释器路径
print(sys.path[:3])        # 模块搜索路径
print(sys.platform)        # win32 / linux
print(os.getpid())         # 当前进程号
print(os.getenv("USERNAME"))
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `sys.executable` | 无 | 当前 Python 路径 | 在脚本里启动同一个 Python |
| `sys.path` | 无 | 模块搜索路径 | 排查 import |
| `os.walk(root)` | 根目录 | `(dirpath, dirnames, filenames)` | 递归遍历目录 |
| `os.getpid()` | 无 | 进程号 | 临时文件/日志/调试 |
| `os.environ.copy()` | 无 | 环境变量字典 | 给子进程改环境 |
| `os.stat(path)` | 路径 | 文件状态 | 大小/时间/权限 |

注意：

```text
os.walk 是旧式遍历；新代码优先 pathlib.rglob；
修改 os.environ 会影响当前进程；不要随便在库函数里改全局环境；
sys.path.insert(0, ...) 会污染 import 搜索顺序。
```

## 1.4 `datetime`、`time`：日期、时间差、耗时

### 为什么用

```text
字符串 "2024-01-02" 不能直接比较大小和加减；
日志需要统一时间戳；
实验需要记录开始/结束耗时；
文件命名需要避免覆盖。
```

### 常用 API

| 函数/属性 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `datetime.now()` | 无 | 当前本地 `datetime` | 日志、文件名 |
| `date.today()` | 无 | 今天 `date` | 按天统计 |
| `datetime.strptime(s, fmt)` | 字符串、格式 | `datetime` | 解析时间 |
| `dt.strftime(fmt)` | 格式 | 字符串 | 输出时间 |
| `timedelta(days=1, hours=2)` | 数量 | 时间差对象 | 日期加减 |
| `dt1 - dt2` | 两个时间 | `timedelta` | 计算间隔 |
| `time.perf_counter()` | 无 | 高精度秒数 | 测耗时 |
| `time.sleep(1)` | 秒数 | `None` | 等待/重试 |

### 例子：时间戳和耗时

```python
from datetime import datetime, timedelta
import time

start = time.perf_counter()
begin = datetime.now()

text = "2026-12-25 21:30:00"
parsed = datetime.strptime(text, "%Y-%m-%d %H:%M:%S")
print(parsed + timedelta(hours=8))

file_time = begin.strftime("%Y%m%d_%H%M%S")
print(f"run_{file_time}.log")
print(f"elapsed={time.perf_counter() - start:.3f}s")
```

### 常见坑

```text
strftime 的格式符区分大小写：%Y 年、%m 月、%d 日、%H 时、%M 分、%S 秒；
时间字符串比较只适合 ISO 格式，不要比较 "2024/1/2" 和 "2024/12/1"；
跨时区项目要用 timezone-aware datetime；
time.time() 是系统时间，测短耗时优先 perf_counter()。
```

---

### 1.4 进阶：ISO、时区、时间戳

`datetime` 进阶：ISO、时区、时间戳

```python
from datetime import datetime, timezone, timedelta

now = datetime.now()
print(now.isoformat())              # 2026-12-26T15:30:00
dt = datetime.fromisoformat("2026-12-26T15:30:00")
print(dt.timestamp())               # Unix 时间戳

aware = datetime.now(timezone.utc)
print(aware.isoformat())
print(aware + timedelta(hours=8))

print(datetime.combine(dt.date(), dt.time()))
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `datetime.fromisoformat(s)` | ISO 字符串 | `datetime` | 解析接口/日志 |
| `dt.isoformat()` | 无 | ISO 字符串 | 保存/传输 |
| `dt.timestamp()` | 无 | 浮点 Unix 时间 | 跨语言/跨系统 |
| `datetime.fromtimestamp(t)` | 时间戳 | `datetime` | 反解 |
| `datetime.now(timezone.utc)` | 无 | 带时区时间 | 云服务/日志 |
| `datetime.combine(d, t)` | 日期、时间 | `datetime` | 合并字段 |

## 1.5 `re`：正则表达式

### 什么时候用

```text
从日志/文件名里提取固定模式；
批量替换；
校验输入格式；
比 split + if 更复杂的文本规则。
```

### 常用函数

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `re.findall(pattern, text)` | 正则、字符串 | 匹配字符串列表 | 找所有 |
| `re.search(pattern, text)` | 正则、字符串 | `Match` 或 `None` | 找第一个 |
| `re.match(...)` | 同上 | 从头匹配的 `Match` | 从开头判断 |
| `re.sub(pattern, repl, text)` | 正则、替换、字符串 | 新字符串 | 批量替换 |
| `re.compile(pattern)` | 正则 | `Pattern` 对象 | 多次复用 |
| `m.group(1)` | 匹配对象 | 分组内容 | 提取字段 |

### 例子：解析文件名

```python
import re

name = "华电_020_发电机_20200414150816.txt"
m = re.search(r"_(\d{3})_.*?_(\d{14})\.txt$", name)
if m:
    print(m.group(1))   # 020
    print(m.group(2))   # 20200414150816
```

### 常用规则

```text
.        任意字符（默认不匹配换行）
\d       数字
\w       字母/数字/下划线
\s       空白
*        0 次或多次
+        1 次或多次
?        0 次或 1 次
{3}      正好 3 次
[abc]    其中任一
[^abc]   不在其中
^ / $    开头/结尾
( )      分组
```

### 常见坑

```python
r"\d+"   # 用原始字符串，避免反斜杠被 Python 转义
re.search(r"\d+", "abc123")  # group() 要判 None
re.findall(r"(\d+)-(\d+)", s) # findall 有分组时返回元组列表
```

---

### 1.5 进阶：分组、finditer、flags

`re` 进阶：分组、finditer、flags

```python
import re

text = "id=12, id=34, id=56"
print(re.findall(r"id=(\d+)", text))       # ['12', '34', '56']

for m in re.finditer(r"id=(\d+)", text):
    print(m.start(), m.group(1))

# 命名分组
m = re.search(r"(?P<name>[A-Za-z]+)-(?P<num>\d+)", "wind-020")
print(m.groupdict())  # {'name': 'wind', 'num': '020'}

# 忽略大小写
re.findall(r"wind", "WIND Wind", flags=re.I)
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `re.finditer(pattern, text)` | 正则、文本 | `Match` 迭代器 | 需要位置/多个匹配 |
| `re.fullmatch(pattern, text)` | 同上 | `Match`/`None` | 整串校验 |
| `re.compile(pattern, flags)` | 正则、标志 | `Pattern` | 循环复用 |
| `m.groupdict()` | 无 | 命名分组字典 | 解析结构化字段 |
| `re.sub(..., ...)` | 正则、替换、文本 | 新字符串 | 清洗 |
| `re.escape(s)` | 字符串 | 转义字符串 | 用户输入当普通文本 |

注意：

```text
复杂正则可读性差，优先 str.split/startswith/endswith；
避免嵌套量词导致的灾难性回溯；
用户输入要做 re.escape；
跨行匹配用 re.S，忽略大小写 re.I，多行 ^/$ 用 re.M。
```

## 1.6 `collections`、`itertools`、`functools`：处理数据的三个工具箱

### 1.6.1 `collections`

| 类 | 输入 | 输出/行为 | 场景 |
|---|---|---|---|
| `Counter(iterable)` | 可迭代对象 | 计数映射 | 词频/类别统计 |
| `defaultdict(list)` | 工厂函数 | 缺键自动创建 | 分组 |
| `deque(iterable)` | 可迭代对象 | 双端队列 | BFS/滑动窗口 |
| `namedtuple("Point", "x y")` | 名称、字段 | 有字段名的元组类 | 轻量记录 |

```python
from collections import Counter, defaultdict, deque

words = ["a", "b", "a", "c"]
print(Counter(words))                  # Counter({'a': 2, ...})

groups = defaultdict(list)
for name, score in [("A", 1), ("B", 2), ("A", 3)]:
    groups[name].append(score)
print(groups)

q = deque([1, 2, 3])
q.appendleft(0)   # 左边入队
q.pop()           # 右边出队
```

### 1.6.2 `itertools`

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `chain(a, b)` | 多个可迭代对象 | 迭代器 | 拼接 |
| `combinations(xs, r)` | 序列、长度 | 元组迭代器 | 组合 |
| `permutations(xs, r)` | 序列、长度 | 元组迭代器 | 排列 |
| `product(a, b)` | 多个序列 | 笛卡尔积迭代器 | 网格搜索 |
| `groupby(xs, key)` | 序列、键函数 | 分组迭代器 | 已排序分组 |

```python
from itertools import combinations, chain

print(list(combinations([1, 2, 3], 2)))
print(list(chain([1, 2], ["a", "b"])))
```

### 1.6.3 `functools`

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `partial(f, *args)` | 函数、固定参数 | 新函数 | 固定配置 |
| `lru_cache(maxsize=None)` | 装饰器 | 缓存包装函数 | 重复计算 |
| `wraps(f)` | 原函数 | 保元信息的装饰器 | 写装饰器 |
| `reduce(f, xs)` | 函数、序列 | 单个结果 | 累计 |

```python
from functools import partial, lru_cache

def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))  # 25

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```

### 常见坑

```text
defaultdict 会修改原字典，遍历时不要一边改一边遍历；
itertools 很多接口返回迭代器，只能消费一次；
lru_cache 的参数必须可哈希；
groupby 前要先按同一个 key 排序，否则同一组会被拆开。
```

---

### 1.6.4 collections 进阶

`collections` 进阶

```python
from collections import Counter, defaultdict, deque, namedtuple, ChainMap

c = Counter("abracadabra")
print(c.most_common(3))
c.subtract("aaaa")
print(c)

q = deque([1, 2, 3], maxlen=3)
q.appendleft(0)   # 自动挤掉最右
print(q)

Point = namedtuple("Point", "x y")
p = Point(1, 2)
print(p._asdict())
```

| 类/方法 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `Counter(xs)` | 可迭代对象 | 计数映射 | 分类统计 |
| `c.most_common(n)` | n | 前 n 个 `(key,count)` | 高频统计 |
| `c.subtract(xs)` | 可迭代对象 | 修改自身 | 扣减计数 |
| `defaultdict(factory)` | 工厂函数 | 缺键自动创建 | 分组 |
| `deque(maxlen=n)` | 最大长度 | 双端队列 | 滑动窗口 |
| `ChainMap(d1, d2)` | 多个字典 | 合并视图 | 配置覆盖 |



### 1.6.5 itertools 进阶

`itertools` 进阶

```python
import itertools as it

print(list(it.islice(range(100), 5)))          # 只取前5
print(list(it.accumulate([1, 2, 3])))          # [1,3,6]
print(list(it.product([0, 1], repeat=2)))      # 笛卡尔积
print(list(it.zip_longest([1, 2], [10], fillvalue=0)))
```

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `islice(iterable, stop)` | 可迭代对象、索引 | 迭代器 | 分页/取前 n |
| `accumulate(xs)` | 序列 | 累积值迭代器 | 累计和/累计最大 |
| `product(a, b)` | 多个序列 | 笛卡尔积迭代器 | 网格搜索 |
| `groupby(xs, key)` | 序列、键函数 | 分组迭代器 | 排序后分组 |
| `zip_longest(a, b)` | 多个序列 | 最长配对 | 长度不齐 |
| `tee(xs, n)` | 序列、份数 | n 个独立迭代器 | 多次消费 |



### 1.6.6 functools 进阶

`functools` 进阶

```python
from functools import cache, cached_property, total_ordering, cmp_to_key

@cache
def f(x):
    return x * x

class Game:
    @cached_property
    def expensive(self):
        return sum(range(100000))
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `@cache` | 函数 | 缓存函数 | 无参数上限缓存 |
| `@lru_cache(maxsize=128)` | 上限 | 缓存函数 | 限制缓存大小 |
| `@cached_property` | 方法 | 首次计算后缓存 | 昂贵属性 |
| `@total_ordering` | 定义 `__eq__`/`__lt__` | 补齐比较运算 | 自定义排序 |
| `cmp_to_key(cmp)` | 比较函数 | key 函数 | 旧式比较器 |
| `partial(f, *args)` | 函数、固定参数 | 新函数 | 固定配置 |

## 1.7 `logging`：正式程序不要到处 `print`

### 为什么用

```text
print 只能写屏幕，不能分级；
print 没法同时写文件；
print 没法记录时间/模块/异常堆栈；
logging 可以定义 logger、handler、formatter、level。
```

### 常用 API

| 写法 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `logging.getLogger("wind")` | logger 名 | `Logger` | 给模块建 logger |
| `log.setLevel(logging.INFO)` | 级别 | `None` | 控制输出级别 |
| `log.info("x=%s", x)` | 格式串、参数 | `None`（写日志） | 记录信息 |
| `log.warning(...)` | 同上 | `None` | 警告 |
| `log.exception(...)` | 同上 | `None` | 在 except 里记录堆栈 |
| `logging.FileHandler(path)` | 文件路径 | handler | 写文件 |
| `logging.StreamHandler()` | 无 | handler | 写控制台 |
| `logging.Formatter(fmt)` | 格式 | formatter | 定义日志格式 |

### 例子

```python
import logging

log = logging.getLogger("wind")
log.setLevel(logging.INFO)

fmt = logging.Formatter("%(asctime)s | %(levelname)s | %(message)s")
sh = logging.StreamHandler()
sh.setFormatter(fmt)
log.addHandler(sh)

log.info("开始处理 %s", "features.csv")
log.warning("跳过空文件 %s", "empty.txt")
```

### 常见坑

```text
模块里用 logging.getLogger(__name__)，不要每个文件重复配置 handler；
不要在一个 logger 上多次 addHandler 导致重复输出；
运行失败时 log.exception() 比 log.error 更适合保留堆栈；
不要在日志里打印密码、Token、身份证。
```

---

### 1.7 进阶：logger 树与 handler

`logging` 进阶：logger 树与 handler

```python
import logging

log = logging.getLogger("wind.cleaning")
log.setLevel(logging.DEBUG)
log.propagate = False       # 防止和根 logger 重复输出

fmt = logging.Formatter("%(asctime)s %(name)s %(levelname)s %(message)s")

console = logging.StreamHandler()
console.setFormatter(fmt)
file_handler = logging.FileHandler("run.log", encoding="utf-8")
file_handler.setFormatter(fmt)

log.addHandler(console)
log.addHandler(file_handler)
log.info("start")
```

| 配置 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `getLogger("wind.io")` | 名称 | 子 logger | 按模块分日志 |
| `setLevel` | 级别 | 修改 logger 级别 | 调试/生产 |
| `propagate` | bool | 是否向父 logger 传递 | 防止重复 |
| `addHandler` | handler | 添加输出目标 | 控制台+文件 |
| `FileHandler` | 路径/编码 | 文件 handler | 保留日志 |

## 1.8 `argparse`：把脚本变成命令行工具

### 为什么用

```text
手写 sys.argv 难处理默认值、类型、选项顺序；
argparse 自动生成 --help；
参数错误会给出清晰错误信息；
适合 main.py 的可配置脚本。
```

### 常用 API

| 写法 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `ArgumentParser(description=...)` | 描述 | parser | 创建解析器 |
| `add_argument("--seed", type=int, default=42)` | 选项/类型/默认 | `Action` | 定义参数 |
| `add_argument("--use-cache", action="store_true")` | 开关 | `bool` | 布尔开关 |
| `add_argument("files", nargs="+")` | 位置参数 | 列表 | 多个文件 |
| `parser.parse_args(argv)` | argv（可省略） | `Namespace` | 解析 |
| `parser.print_help()` | 无 | 打印帮助 | 手动帮助 |

### 例子

```python
import argparse
from pathlib import Path

def parse_args(argv=None):
    p = argparse.ArgumentParser(description="风电运维流程")
    p.add_argument("--raw-dir", type=Path, default=Path("data/raw"))
    p.add_argument("--seed", type=int, default=42)
    p.add_argument("--no-plot", action="store_true")
    return p.parse_args(argv)

if __name__ == "__main__":
    args = parse_args()
    print(args.raw_dir, args.seed, args.no_plot)
```

```powershell
python main.py --help
python main.py --seed 7 --no-plot
```

### 常见坑

```text
--train-p 这类参数名称要和 README 一致；
type=Path 可以把字符串直接转 Path；
default 不要写成可变对象（list/dict）；
测试时可以传 main(["--seed", "7"])，不要依赖真实命令行。
```

---

### 1.8 进阶：choices/nargs/action

`argparse` 进阶

```python
import argparse

p = argparse.ArgumentParser(prog="wind-ops")
p.add_argument("--seed", type=int, default=42)
p.add_argument("--mode", choices=["train", "eval"], default="train")
p.add_argument("--tag", action="append", default=[])
p.add_argument("--verbose", action="count", default=0)
p.add_argument("files", nargs="*")

args = p.parse_args()
if args.seed < 0:
    p.error("--seed 不能为负")
```

| 写法 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `type=int` | 字符串 | int | 类型转换 |
| `choices=[...]` | 限定值 | 校验 | 模式选择 |
| `nargs="*"` | 0 个或多个 | 列表 | 多文件 |
| `action="append"` | 可重复选项 | 列表 | 多个 tag |
| `action="count"` | 重复开关 | 次数 | `-v -vv` |
| `p.error(msg)` | 消息 | 退出并打印帮助 | 自定义校验 |

## 1.9 `subprocess`、`shutil`、`tempfile`、`glob`：系统协作

### 1.9.1 `subprocess`：调用外部命令

```python
import subprocess

result = subprocess.run(
    ["python", "--version"],
    capture_output=True,
    text=True,
)
print(result.returncode)
print(result.stdout)
print(result.stderr)
```

| 参数 | 输入 | 输出 | 说明 |
|---|---|---|---|
| `args` | 命令列表 | — | 推荐列表，不拼 shell 字符串 |
| `capture_output=True` | — | 捕获 stdout/stderr | 需要读结果时 |
| `text=True` | — | 返回 str 而不是 bytes | 文本命令 |
| `check=True` | — | 非 0 退出码抛异常 | 失败要中断时 |

### 1.9.2 `shutil`

```python
import shutil
from pathlib import Path

shutil.copy2("a.csv", "b.csv")              # 复制文件并保留元数据
shutil.copytree("data", "data_backup")      # 复制目录
shutil.move("old", "new")                   # 移动/重命名
```

### 1.9.3 `tempfile`

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as d:
    p = Path(d) / "test.txt"
    p.write_text("hello", encoding="utf-8")
    print(p.read_text(encoding="utf-8"))
```

适合测试、临时导出；离开 with 自动清理。

### 1.9.4 `glob`

```python
from pathlib import Path

for p in Path("data").glob("*.csv"):
    print(p)

for p in Path("data").rglob("*.txt"):
    print(p)
```

### 什么时候用

```text
subprocess：调 Git、Python、ffmpeg、外部 CLI；
shutil：备份目录、复制输出、清理；
tempfile：测试、临时导出；
glob：找文件；现代项目更常用 pathlib.glob/rglob。
```

---

### 1.9.5 subprocess 进阶

`subprocess` 进阶

```python
import subprocess
import os

result = subprocess.run(
    ["python", "-m", "pytest", "-q"],
    cwd=".",
    capture_output=True,
    text=True,
    timeout=60,
    check=False,
)
print(result.returncode)
print(result.stdout[-2000:])
```

| 参数 | 作用 | 注意 |
|---|---|---|
| `cwd` | 子进程工作目录 | 不要依赖父进程 cwd |
| `env` | 子进程环境变量 | 可传 `os.environ.copy()` 后改 |
| `timeout` | 超时 | 超时抛 `TimeoutExpired` |
| `check=True` | 非 0 抛异常 | 需要失败即中断时 |
| `capture_output=True` | 捕获输出 | 输出可能很大，注意内存 |
| `shell=False` | 列表传参 | 不要拼用户输入到 shell |



### 1.9.6 shutil / tempfile / glob 进阶

`shutil` / `tempfile` / `glob` 进阶

```python
import shutil
import tempfile
from pathlib import Path

print(shutil.which("git"))
print(shutil.disk_usage(Path.cwd()))

# 打包目录
shutil.make_archive("backup", "zip", "data")

# 解压
shutil.unpack_archive("backup.zip", "restore")

# 临时目录
with tempfile.TemporaryDirectory(prefix="wind_") as d:
    print(d)
```

```python
# 递归找：glob ** 需要 recursive=True
from glob import glob
for p in glob("data/**/*.csv", recursive=True):
    print(p)
```

| API | 输入 | 输出 | 场景 |
|---|---|---|---|
| `shutil.which(cmd)` | 命令名 | 可执行路径/None | 检查工具 |
| `shutil.disk_usage(path)` | 路径 | 总/用/余 | 磁盘检查 |
| `make_archive(base, fmt, root)` | 名称/格式/目录 | 压缩包路径 | 备份 |
| `unpack_archive(file, dest)` | 文件/目标 | 解压 | 恢复 |
| `TemporaryDirectory` | 前缀 | 上下文管理器 | 测试/临时文件 |
| `glob("**/*.csv", recursive=True)` | 模式 | 路径列表 | 递归查找 |

## 1.10 这一章怎么选、怎么记

```text
路径问题 → pathlib
环境和解释器 → os / sys
时间 → datetime / time
文本模式 → re
计数/分组/迭代 → collections / itertools / functools
日志 → logging
命令行 → argparse
调外部程序 → subprocess
备份/临时目录 → shutil / tempfile
```

> 你不需要背完所有函数。常用的是这 30 个左右：`Path`、`exists`、`mkdir`、`glob`、`read_text`、`write_text`、`getenv`、`datetime.now`、`strptime`、`strftime`、`timedelta`、`perf_counter`、`findall`、`search`、`sub`、`Counter`、`defaultdict`、`deque`、`chain`、`combinations`、`partial`、`lru_cache`、`getLogger`、`Formatter`、`ArgumentParser`、`add_argument`、`parse_args`、`subprocess.run`、`TemporaryDirectory`。

---

---

---

### 1.10.1 标准库进阶原则

标准库进阶原则

```text
能用对象就用对象（Path 代替字符串路径）；
能显式就不依赖全局（cwd、environ、全局变量）；
能流式就不要一次性读入（生成器、iterdir、rglob）；
能检查边界就检查（None、空、类型、超时）；
能复用就封装（logger、parser、配置对象）。
```

---

# 第2章 从脚本到项目：配置、版本与协作

> 会写 `python main.py` 只是“能运行”。  
> 一个可维护的项目还要回答：
>
> ```text
> 依赖怎么装？
> 配置放哪里？
> 哪些文件不该提交？
> 代码历史怎么保存？
> 怎么和 GitHub 同步？
> 别人拿到项目怎么运行？
> ```

## 2.1 一个 Python 项目到底有什么

### 2.1.1 推荐结构

```text
my-project/
├── pyproject.toml          # 项目元数据、依赖、工具配置
├── README.md               # 安装/运行/数据说明
├── .gitignore              # 不提交生成物/数据/密钥
├── .venv/                  # 虚拟环境（不提交）
├── src/
│   └── my_pkg/
│       ├── __init__.py     # 包标记/公开接口
│       ├── __main__.py     # python -m my_pkg 入口
│       ├── paths.py        # 路径
│       ├── io.py           # 读写
│       └── pipeline.py     # 业务
├── tests/
│   └── test_xxx.py
├── data/                   # 数据（通常不提交）
└── output/                 # 结果/日志/图片（不提交）
```

### 2.1.2 源码、生成物、数据不是一回事

| 类型 | 例子 | 是否进 Git | 备注 |
|---|---|---|---|
| 源代码 | `.py`、`pyproject.toml`、`README` | 是 | 需要版本管理 |
| 包标记 | `__init__.py`、`__main__.py` | 是 | 不是缓存 |
| Python 缓存 | `__pycache__/`、`*.pyc` | 否 | 运行自动生成 |
| 测试/类型缓存 | `.pytest_cache/`、`.mypy_cache/`、`.ruff_cache/` | 否 | 自动生成 |
| 虚拟环境 | `.venv/` | 否 | 每台机器重建 |
| 打包产物 | `build/`、`dist/`、`*.egg-info/` | 否 | 构建生成 |
| 数据 | `data/raw/`、`data/processed/` | 一般否 | 大文件、课程数据 |
| 运行结果 | `output/`、`backup/`、`*.log` | 否 | 可重新生成 |
| 密钥 | `.env`、`*.key`、`secrets.yaml` | 严禁 | 只放环境变量/密钥管理 |
| 编辑器配置 | `.vscode/settings.json` | 可选 | 不含密钥可提交 |
| CI 配置 | `.github/workflows/*.yml` | 是 | 自动化测试/构建 |

### 2.1.3 `python file.py`、`python -m`、`import`

```text
python main.py
读取脚本文件并执行；sys.path[0] 是 main.py 所在目录。

python -m scripts.modulename
把模块当作“可执行模块”；会执行包内相对导入更自然。

import scripts.paths
导入模块，不自动执行 __main__ 以外的顶层逻辑。
```

`if __name__ == "__main__":` 的作用：

```python
def main() -> int:
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
```

```text
直接运行文件：__name__ == "__main__"；
被其他模块 import：__name__ == "模块名"，不执行 main。
```

---

## 2.2 虚拟环境与依赖

### 2.2.1 为什么需要 `.venv`

```text
不同项目需要不同版本的 pandas；
全局 pip install 会污染所有项目；
项目 A 的“能跑”不应依赖项目 B 的版本。
```

### 2.2.2 创建和激活

```powershell
cd C:\Users\Sued\Desktop\PythonStudy\06_风电运维课程作业
python -m venv .venv
.\.venv\Scripts\Activate.ps1

python -m pip install -U pip
python -m pip list
```

退出：

```powershell
deactivate
```

### 2.2.3 requirements.txt 与 pyproject.toml

```text
requirements.txt：简单，列出 pip 包；适合部署/旧项目；
pyproject.toml：标准项目配置；可包含元数据、依赖、构建、工具配置；
lock 文件（uv.lock/poetry.lock）：锁定精确版本，保证复现。
```

不要三套版本各自维护。现代项目建议：

```text
pyproject.toml 作为主配置；
需要部署时用 pip install -e . 或导出 lock；
要求严格复现时提交 lock。
```

---

## 2.3 `pyproject.toml`：从最小到高级

### 2.3.1 最小版本

```toml
[project]
name = "wind-ops"
version = "0.1.0"
description = "风电运维课程作业"
requires-python = ">=3.10"
dependencies = ["numpy", "pandas", "scikit-learn"]

[build-system]
requires = ["setuptools>=68", "wheel"]
build-backend = "setuptools.build_meta"
```

### 2.3.2 字段解释

| 字段 | 作用 | 怎么填 |
|---|---|---|
| `name` | 项目名 | 小写、连字符，如 `wind-ops` |
| `version` | 版本 | `0.1.0`、`1.0.0` |
| `description` | 简介 | 一句话 |
| `requires-python` | Python 版本限制 | `>=3.10` |
| `dependencies` | 运行依赖 | 包名+可选版本范围 |
| `[build-system]` | 打包后端 | setuptools/hatchling/poetry |

依赖版本：

```toml
dependencies = [
    "numpy>=1.26,<3",       # 常见：允许小版本更新
    "pandas>=2.2",
    "scikit-learn==1.5.2",  # 精确锁定（实验复现时）
]
```

### 2.3.3 可选依赖

```toml
[project.optional-dependencies]
dev = ["pytest>=8", "ruff>=0.6", "mypy>=1.11"]
ml = ["scipy>=1.13", "scikit-learn>=1.5"]
docs = ["mkdocs>=1.6"]
```

```powershell
python -m pip install -e ".[dev]"
python -m pip install -e ".[dev,ml]"
```

### 2.3.4 命令行入口

```toml
[project.scripts]
wind-ops = "scripts.main:main"
```

安装后：

```powershell
wind-ops --help
```

入口函数：

```python
def main(argv: list[str] | None = None) -> int:
    ...
    return 0
```

### 2.3.5 包发现

平铺布局：

```toml
[tool.setuptools]
packages = ["scripts"]
py-modules = ["main"]
```

`src` 布局：

```toml
[tool.setuptools.packages.find]
where = ["src"]

[tool.setuptools]
package-dir = {"" = "src"}
```

常见错误：`pip install -e .` 后 import 不到包，通常是 `packages`/`where` 没写对，或工作目录不在项目根。

### 2.3.6 工具配置

```toml
[tool.ruff]
line-length = 100
target-version = "py310"

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-q"

[tool.mypy]
python_version = "3.10"
strict = true
```

### 2.3.7 构建后端

```toml
# setuptools
[build-system]
requires = ["setuptools>=68", "wheel"]
build-backend = "setuptools.build_meta"

# hatchling
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

# poetry
[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"

[tool.poetry]
name = "wind-ops"
version = "0.1.0"
description = "..."
authors = ["Your Name <Sued@example.com>"]
```

### 2.3.8 安装与验证

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -U pip
python -m pip install -e ".[dev]"
python -m pip list
python -c "import scripts; print(scripts.__file__)"
```

### 2.3.9 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| `pip install -e .` 失败 | 构建/包发现配置错 | 看 `pyproject.toml`，先最小配置 |
| import 旧代码 | 解释器不在 .venv | 右下角/终端确认解释器 |
| `requires-python` 不匹配 | Python 太旧 | 升 Python 或改要求 |
| 依赖冲突 | 版本范围打架 | 建干净 venv，逐步安装定位 |
| 打包漏文件 | 包路径/`packages` 没配 | 检查 `packages.find` |

---

## 2.4 JSON、YAML 与 Pydantic：配置、校验与序列化

### 2.4.1 什么时候用哪个

| 场景 | 首选 | 原因 |
|---|---|---|
| 接口、前后端数据 | JSON | 标准、严格、浏览器原生 |
| 项目配置、CI、Docker | YAML | 可注释、可读性好 |
| Python 项目元数据 | TOML | `pyproject.toml` 标准 |
| 密钥 | `.env`/环境变量 | 不进 Git |
| 表格数据 | CSV/Parquet/Excel | 有列结构 |

### 2.4.2 JSON 最小示例

`config.json`：

```json
{
  "seed": 42,
  "paths": {
    "raw": "data/raw",
    "processed": "data/processed"
  },
  "train": {
    "test_ratio": 0.3,
    "features": ["rms", "kurtosis"]
  }
}
```

```python
import json
from pathlib import Path

cfg = json.loads(Path("config.json").read_text(encoding="utf-8"))
print(cfg["train"]["test_ratio"])

Path("out.json").write_text(
    json.dumps(cfg, ensure_ascii=False, indent=2),
    encoding="utf-8",
)
```

JSON 限制：

```text
键和字符串只能用双引号；
不能写注释；
不能有尾随逗号；
布尔值 true/false，空值 null。
```

### 2.4.3 JSON 进阶：JSON Lines

```python
import json

with open("events.jsonl", "w", encoding="utf-8") as f:
    for row in rows:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")

with open("events.jsonl", encoding="utf-8") as f:
    for line in f:
        row = json.loads(line)
```

适合追加写的大日志；每行一个对象，不要把所有行合成一个巨大数组。

### 2.4.4 YAML 最小示例

`config.yaml`：

```yaml
# YAML 支持注释
project: wind-ops
seed: 42

paths:
  raw: data/raw
  processed: data/processed

train:
  test_ratio: 0.3
  features:
    - rms
    - kurtosis
```

```python
import yaml
from pathlib import Path

cfg = yaml.safe_load(Path("config.yaml").read_text(encoding="utf-8"))
print(cfg["paths"]["raw"])

Path("out.yaml").write_text(
    yaml.safe_dump(cfg, allow_unicode=True, sort_keys=False),
    encoding="utf-8",
)
```

YAML 特点：

```text
用缩进表示层级；
支持注释、多行文本、锚点/别名；
可读性好，但规则比 JSON 宽松，容易误解析；
必须用 safe_load，不要 yaml.load。
```

### 2.4.5 YAML 进阶

```yaml
title: 风电实验

# 多行文本
description: |
  这是多行文本。
  换行会保留。

# 锚点：定义默认值
defaults: &defaults
  seed: 42
  test_ratio: 0.3

experiment_a:
  <<: *defaults
  name: baseline

experiment_b:
  <<: *defaults
  name: ablation

# 字符串加引号，避免 yes/no 被当布尔
mode: "yes"
```

### 2.4.6 配置对象化

```python
from dataclasses import dataclass
from pathlib import Path
import yaml

@dataclass(frozen=True)
class TrainConfig:
    test_ratio: float
    seed: int

@dataclass(frozen=True)
class AppConfig:
    raw_dir: Path
    processed_dir: Path
    train: TrainConfig

def load_config(path: str = "config.yaml") -> AppConfig:
    raw = yaml.safe_load(Path(path).read_text(encoding="utf-8"))
    return AppConfig(
        raw_dir=Path(raw["paths"]["raw"]),
        processed_dir=Path(raw["paths"]["processed"]),
        train=TrainConfig(raw["train"]["test_ratio"], raw["seed"]),
    )
```

这样业务代码不需要到处 `cfg["paths"]["raw"]`，字段名写错也更容易定位。

### 2.4.7 常见坑

```text
YAML 缩进不要用 Tab；
yes/no/on/off 在 YAML 里可能变成布尔；
JSON 没有注释，YAML 有注释；
配置文件不要存密码/Token，放 .env；
配置值读进来后要检查缺失/类型，不要假设一定存在。
```

---

### 2.4.8 Pydantic：把配置/数据校验成类型明确的对象

> 标准库的 `dataclass` 负责“存数据”；Pydantic 的 `BaseModel` 负责“读进来时校验 + 转出去时序列化”。  
> 它不是标准库，需要 `pip install pydantic`；适合配置、接口输入、实验参数、外部 JSON/YAML。

#### 1. 最小模型

```python
from pydantic import BaseModel

class TrainConfig(BaseModel):
    seed: int = 42
    test_ratio: float = 0.3
    features: list[str] = []

cfg = TrainConfig(seed="7", test_ratio="0.25")
print(cfg.seed)         # 7，自动转 int
print(cfg.test_ratio)   # 0.25，自动转 float
```

#### 2. 校验失败会抛错

```python
try:
    TrainConfig(test_ratio=2.0)
except Exception as exc:
    print(exc)
```

Pydantic 会抛出 `ValidationError`，错误信息包含字段名、输入值、失败原因。

#### 3. 字段约束

```python
from pydantic import BaseModel, Field

class TrainConfig(BaseModel):
    seed: int = Field(42, ge=0)
    test_ratio: float = Field(0.3, gt=0, lt=1)
    features: list[str] = Field(default_factory=list)
    epochs: int = Field(100, ge=1, le=10000)
```

常用约束：

| 参数 | 含义 |
|---|---|
| `ge` | 大于等于 |
| `gt` | 大于 |
| `le` / `lt` | 小于等于 / 小于 |
| `min_length` / `max_length` | 字符串/列表长度 |
| `pattern` | 正则 |
| `default_factory` | 可变默认值工厂 |

#### 4. 嵌套模型

```python
class Paths(BaseModel):
    raw: str
    processed: str

class AppConfig(BaseModel):
    project: str
    seed: int = 42
    paths: Paths
    train: TrainConfig
```

从 JSON/YAML 读取：

```python
import json
from pathlib import Path
from pydantic import ValidationError

try:
    data = json.loads(Path("config.json").read_text(encoding="utf-8"))
    cfg = AppConfig.model_validate(data)
except ValidationError as exc:
    print(exc)
```

#### 5. 序列化

```python
print(cfg.model_dump())
print(cfg.model_dump_json(indent=2))

# 只导出部分字段
print(cfg.model_dump(include={"seed", "paths"}))
```

#### 6. 自定义校验

```python
from pydantic import BaseModel, field_validator, model_validator

class TrainConfig(BaseModel):
    test_ratio: float
    train_ratio: float

    @field_validator("test_ratio")
    @classmethod
    def check_test_ratio(cls, v: float) -> float:
        if not 0 < v < 1:
            raise ValueError("test_ratio 必须在 (0,1)")
        return v

    @model_validator(mode="after")
    def check_sum(self):
        if abs(self.train_ratio + self.test_ratio - 1) > 1e-6:
            raise ValueError("train_ratio + test_ratio 必须等于 1")
        return self
```

#### 7. 配置字典/设置

```python
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    wind_api_key: str
    seed: int = 42

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
```

> `pydantic-settings` 是单独包：`pip install pydantic-settings`。  
> 密钥放 `.env`，`.env` 不进 Git。

#### 8. 与 dataclass 的区别

| 场景 | dataclass | Pydantic BaseModel |
|---|---|---|
| 内部简单数据结构 | 更轻、标准库 | 也可以，但没必要 |
| 外部 JSON/YAML 输入校验 | 需要自己写检查 | 自动校验、类型转换 |
| 自动序列化 | 手动 `asdict` | `model_dump/model_dump_json` |
| 错误信息 | 自己抛/断言 | 结构化 `ValidationError` |
| 性能 | 更轻 | 有一定开销 |

#### 9. 什么时候用

```text
外部配置文件、接口请求/响应、实验参数、数据行校验；
需要“读进来就必须可信”的边界；
需要用 JSON Schema 给前端/文档时。
```

不要：

```text
不要在模型里做耗时业务；
不要把 Pydantic 当成 ORM；
不要把所有内部函数参数都包成模型。
```

---

## 2.5 Git：安装、命令、输出、状态与排错

> Git 不是“上传代码的工具”，它是**本地版本数据库**。GitHub 只是远程仓库。  
> 先记住四个区域：

```text
工作区 Working Tree    你正在编辑的文件
  ↓ git add
暂存区 Index/Staging   下一次提交要包含的快照
  ↓ git commit
本地仓库 .git          完整历史
  ↓ git push
远程仓库 GitHub        origin/main
```

同一份文件可能出现三种状态：

```text
工作区改了，但没 add           → git status 显示 modified（未暂存）
add 了，但没 commit            → git status 显示 Changes to be committed
commit 了                      → 本地仓库有记录；push 才到 GitHub
```

### 2.5.1 安装与第一次配置

```powershell
git --version
# 期望输出：git version 2.4x.x.windows.1
```

```powershell
git config --global user.name "SuedUntouched"
git config --global user.email "Sued@example.com"
git config --global init.defaultBranch main
git config --global core.quotepath false
```

逐行解释：

| 命令 | 做什么 | 什么时候用 | 可能输出/验证 |
|---|---|---|---|
| `git --version` | 看 Git 是否安装 | 安装后第一次 | `git version ...` |
| `git config --global user.name` | 配置提交作者名 | 第一次使用 Git | 无输出 |
| `git config --global user.email` | 配置提交邮箱 | 第一次使用 Git | 无输出；会显示在 GitHub 提交里 |
| `git config --global init.defaultBranch main` | 新仓库默认分支叫 main | 第一次使用 Git | 无输出 |
| `git config --global core.quotepath false` | 中文路径正常显示 | Windows/中文项目 | 无输出 |

查看配置：

```powershell
git config --list --show-origin
# 输出示例：
# file:C:/Users/Sued/.gitconfig  user.name=SuedUntouched
# file:C:/Users/Sued/.gitconfig  user.email=Sued@example.com
```

> 如果提交时报 `Author identity unknown`，就是这两项没配。

### 2.5.2 初始化仓库

```powershell
cd C:\Users\Sued\Desktop\PythonStudy\06_风电运维课程作业
git init
# 输出示例：
# Initialized empty Git repository in C:/.../06_风电运维课程作业/.git/
```

```powershell
git status
# 输出示例：
# On branch main
# No commits yet
# Untracked files:
#   (use "git add <file>..." to include in what will be committed)
#         main.py
#         scripts/
#         pyproject.toml
```

| 命令 | 作用 | 什么时候用 |
|---|---|---|
| `git init` | 在当前目录创建 `.git` | 新项目第一次 |
| `git status` | 看哪些文件被改/暂存/未跟踪 | 每次提交前 |
| `git status -s` | 简短格式 | 看状态更快 |

`git status -s` 的状态码：

```text
??   未跟踪（新文件）
A    已暂存的新文件
M    已修改
MM   已暂存又修改
D    已删除
R    重命名
```

### 2.5.3 查看差异

```powershell
git diff
# 输出 diff --git a/main.py b/main.py ...
# 显示“工作区相对暂存区”的修改
```

```powershell
git diff --staged
# 显示“暂存区相对最近提交”的修改
```

```powershell
git diff --stat
# 输出：main.py | 12 +++++-----
# 只统计改了哪些文件、多少行
```

| 命令 | 对比对象 | 什么时候用 |
|---|---|---|
| `git diff` | 工作区 vs 暂存区 | add 前看改了什么 |
| `git diff --staged` | 暂存区 vs HEAD | commit 前确认要提交什么 |
| `git diff HEAD` | 工作区 vs 最近提交 | 看所有未提交变化 |
| `git diff --stat` | 摘要 | 快速看文件数量 |

### 2.5.4 添加与提交

```powershell
git add main.py
# 无输出；把 main.py 放入暂存区
```

```powershell
git add .
# 把当前目录所有变化放入暂存区
```

```powershell
git status
# 输出示例：
# Changes to be committed:
#   modified: main.py
#   new file: scripts/paths.py
```

```powershell
git commit -m "feat: 初始化风电运维项目"
# 输出示例：
# [main (root-commit) a1b2c3d] feat: 初始化风电运维项目
#  3 files changed, 120 insertions(+)
```

| 命令 | 作用 | 注意 |
|---|---|---|
| `git add 文件` | 暂存指定文件 | 最精确 |
| `git add .` | 暂存当前目录全部 | 先看 `.gitignore` 和 `git status` |
| `git add -p` | 交互式选择片段 | 一次提交只放相关改动 |
| `git commit -m "..."` | 提交暂存区 | `-m` 是提交信息 |
| `git commit` | 打开编辑器写多行提交信息 | 需要配置默认编辑器 |
| `git commit --amend` | 修改最近一次提交 | 还没 push 时常用；已共享则慎用 |

提交信息：

```text
feat: 新功能
fix: 修复 bug
docs: 文档
refactor: 重构（不改变功能）
test: 测试
chore: 构建/依赖/杂项
```

### 2.5.5 看历史

```powershell
git log
# 输出：commit 哈希、Author、Date、提交信息
```

```powershell
git log --oneline --graph --decorate --all
# 输出示例：
# * a1b2c3d (HEAD -> main, origin/main) feat: 初始化
# * 9f8e7d6 docs: 补 README
```

| 命令 | 作用 |
|---|---|
| `git log --oneline` | 一行一个提交 |
| `git log --graph` | 分支图 |
| `git log -p` | 每次提交的 diff |
| `git log --stat` | 每次提交的文件统计 |
| `git show HEAD` | 看最近一次提交内容 |
| `git show <hash>` | 看某次提交 |
| `git shortlog -sn` | 按作者统计提交数 |

### 2.5.6 撤销与恢复

```powershell
git restore main.py
# 丢弃工作区修改，恢复成暂存区/HEAD 的版本（危险，先确认）
```

```powershell
git restore --staged main.py
# 取消暂存，但保留工作区修改
```

```powershell
git reset --soft HEAD~1
# 撤销最近一次提交，修改留在暂存区
```

```powershell
git reset --mixed HEAD~1
# 撤销最近一次提交和暂存，修改留在工作区
```

```powershell
git reset --hard HEAD~1
# 撤销提交并丢弃工作区修改（非常危险）
```

```powershell
git revert <hash>
# 生成一个新提交，反向抵消某次提交；适合已 push 的历史
```

```powershell
git reflog
# 输出 HEAD 的移动历史；误 reset 后找回提交
```

原则：

```text
还没 commit：git restore；
已 commit 但没 push：reset --soft/mixed；
已 push：优先 revert，不要强推共享分支；
任何 --hard 之前先 git status / git stash。
```

### 2.5.7 分支

```powershell
git branch
# 输出：* main
# 当前分支前有 *
```

```powershell
git switch -c feature/cleaning
# 输出：Switched to a new branch 'feature/cleaning'
```

```powershell
git switch main
# 切回 main
```

```powershell
git branch -a
# 本地+远程分支列表
```

```powershell
git merge feature/cleaning
# 把 feature/cleaning 合并进当前分支
```

| 命令 | 作用 | 什么时候用 |
|---|---|---|
| `git branch` | 看本地分支 | 查看当前分支 |
| `git branch -a` | 看本地+远程 | 拉取后看分支 |
| `git switch -c 名` | 创建并切换 | 新功能/修复 |
| `git switch 名` | 切换 | 切换现有分支 |
| `git merge 名` | 合并分支 | 功能完成 |
| `git branch -d 名` | 删除已合并分支 | 合并后清理 |
| `git branch -D 名` | 强制删除 | 确认不要时 |

### 2.5.8 远程与推送

```powershell
git remote -v
# 输出：origin  https://github.com/... (fetch)
#       origin  https://github.com/... (push)
```

```powershell
git remote add origin https://github.com/<用户名>/wind-ops.git
# 添加远程；已存在会报 remote origin already exists
```

```powershell
git remote set-url origin https://github.com/<用户名>/wind-ops.git
# 修改远程地址
```

```powershell
git branch -M main
# 把当前分支改名为 main
```

```powershell
git push -u origin main
# 输出示例：
# Enumerating objects...
# Branch 'main' set up to track remote branch 'main' from 'origin'.
```

| 命令 | 作用 | 输出/错误 |
|---|---|---|
| `git remote -v` | 看远程地址 | 没有则无输出 |
| `git remote add` | 添加远程 | 已有同名会报错 |
| `git remote set-url` | 换地址 | 切换 HTTPS/SSH |
| `git fetch origin` | 拉取远程信息，不合并 | 更新 `origin/*` |
| `git pull` | fetch + merge | 可能冲突 |
| `git pull --rebase` | fetch + rebase | 线性历史 |
| `git push` | 推送本地提交 | 可能认证失败/被拒绝 |

### 2.5.9 冲突

```powershell
git pull --rebase origin main
# 输出示例：
# CONFLICT (content): Merge conflict in scripts/cleaning.py
# Automatic merge failed; fix conflicts and then commit the result.
```

文件里会出现：

```text
<<<<<<< HEAD
你的版本
=======
远程版本
>>>>>>> origin/main
```

处理：

```powershell
# 1. 手动编辑文件，删除冲突标记，保留最终内容
git add scripts/cleaning.py
git commit -m "fix: 解决合并冲突"
# rebase 场景：
git rebase --continue
# 想放弃这次 rebase：
git rebase --abort
```

| 命令 | 作用 |
|---|---|
| `git status` | 看哪些文件冲突 |
| `git add 文件` | 标记冲突已解决 |
| `git commit` | 完成 merge 冲突提交 |
| `git rebase --continue` | 继续 rebase |
| `git rebase --abort` | 放弃 rebase |
| `git merge --abort` | 放弃 merge |

### 2.5.10 stash、tag、cherry-pick

```powershell
git stash push -m "临时保存"
# 把当前修改收起来
```

```powershell
git stash list
# 输出：stash@{0}: On main: 临时保存
```

```powershell
git stash pop
# 恢复最近的 stash 并删除它
```

```powershell
git tag v0.1.0
git tag
# 输出：v0.1.0
```

```powershell
git cherry-pick <hash>
# 把指定提交复制到当前分支
```

### 2.5.11 常见错误与输出

| 命令/现象 | 可能原因 | 处理 |
|---|---|---|
| `fatal: not a git repository` | 当前目录没有 `.git` | `git init` 或进入项目根 |
| `Author identity unknown` | 没配姓名/邮箱 | `git config --global user.name/email` |
| `remote origin already exists` | 已添加远程 | `git remote set-url origin ...` |
| `Everything up-to-date` | 没有新提交 | 先 `git status`，再 commit |
| `rejected ... non-fast-forward` | 远程有本地没有的提交 | `git pull --rebase origin main` 后 push |
| `Authentication failed` | 密码/Token 错/过期 | 用 PAT 或 SSH |
| `src refspec main does not match` | 没有 main 分支/没提交 | `git commit`，`git branch -M main` |
| `CONFLICT` | 两边改同一处 | 手动解决 + add + commit/rebase --continue |
| `detached HEAD` | 直接 checkout 了 commit/tag | `git switch main`；要保留改动再建分支 |
| `Your branch is behind` | 远程更新了 | `git pull` |

### 2.5.12 推荐日常流程

```powershell
git status                     # 先看当前状态
git diff                       # 看改了什么
git add 相关文件               # 暂存
git commit -m "feat: ..."      # 本地提交
git pull --rebase origin main  # 先同步远程
git push                       # 推送
```

```text
不要一上来 git add .；
先看清 .gitignore；
提交信息要说明“做了什么”；
一个提交只解决一件事；
大改动拆多个小提交；
不确定时先 stash 或建分支。
```

---

## 2.6 `.gitignore`：不提交什么

### 2.6.1 Python 模板

```gitignore
# Python 缓存
__pycache__/
*.py[cod]
.pytest_cache/
.mypy_cache/
.ruff_cache/
.coverage
htmlcov/

# 虚拟环境
.venv/
venv/

# 构建
build/
dist/
*.egg-info/

# 数据/结果
data/raw/
data/interim/
data/processed/
output/
backup/
*.log

# 大模型文件
*.pt
*.pth
*.ckpt
*.npy
*.npz
*.pkl
*.joblib

# 密钥
.env
*.key
*.pem
secrets.yaml

# 编辑器
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea/
.DS_Store
Thumbs.db
```

### 2.6.2 语法

```gitignore
*.log
!important.log
build/
data/**
**/__pycache__/
```

### 2.6.3 已经提交过的文件

```powershell
git rm --cached output/logs/run.log
git rm -r --cached output/
git commit -m "chore: 移除生成物"
```

`--cached` 只从 Git 删除，本地文件保留。

### 2.6.4 验证

```powershell
git check-ignore -v output/logs/run.log
```

---

## 2.7 VS Code 基础与当前环境

### 2.7.1 打开项目

```text
文件 → 打开文件夹 → 选择项目根目录
```

终端：

```powershell
code C:\Users\Sued\Desktop\PythonStudy\06_风电运维课程作业
```

### 2.7.2 常用快捷键

| 快捷键 | 作用 |
|---|---|
| `Ctrl+P` | 按文件名打开 |
| `Ctrl+Shift+P` | 命令面板 |
| `Ctrl+Shift+F` | 全局搜索 |
| `Ctrl+Shift+E` | 资源管理器 |
| `Ctrl+Shift+G` | Git |
| `Ctrl+`` ` | 终端 |
| `Ctrl+Shift+X` | 扩展 |
| `Shift+Alt+F` | 格式化 |
| `F5` / `Ctrl+F5` | 调试 / 运行 |
| `F12` | 跳转定义 |
| `Ctrl+Shift+P` → Reload Window | 重载窗口 |

### 2.7.3 你当前已装的 Python 扩展

```text
ms-python.python
ms-python.vscode-pylance
ms-python.debugpy
ms-python.vscode-python-envs
ms-toolsai.jupyter
charliermarsh.ruff
tamasfe.even-better-toml
```

可选：

```text
YAML 配置编辑：redhat.vscode-yaml
GitHub Pull Requests：GitHub Pull Requests
```

### 2.7.4 Python 解释器

```text
右下角 Python 版本 → 选择解释器
优先选 .venv\Scripts\python.exe
```

常见问题：

```text
Pylance 找不到包 → 解释器选错
终端能跑、VS Code 不能跑 → 两个环境不同
模块 import 失败 → 工作目录/包安装/解释器
```

### 2.7.5 调试

`launch.json`：

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Python: main.py",
      "type": "debugpy",
      "request": "launch",
      "program": "${workspaceFolder}/main.py",
      "args": ["--no-plot"],
      "console": "integratedTerminal",
      "cwd": "${workspaceFolder}"
    }
  ]
}
```

F5 后看：

```text
变量、监视、调用栈、断点
```

### 2.7.6 Git 面板

```text
Ctrl+Shift+G
暂存更改 → 提交信息 → 提交
推送/拉取
```

> VS Code 只是 Git 的图形前端；命令行 `git status` 永远是最可靠的基本功。

---

## 2.8 GitHub：从注册到协作

### 2.8.1 注册

```text
https://github.com → Sign up
邮箱：Sued@example.com
用户名、密码、邮箱验证
Settings → Password and authentication → 开启 2FA
```

> 不要使用别人/脚本替你登录；验证码和 2FA 应该自己操作。

### 2.8.2 创建仓库

```text
右上角 + → New repository
Repository name: wind-ops
Description: 风电运维课程作业
Visibility: Private（作业建议）
不要勾选 README/.gitignore（本地已有项目时）
Create repository
```

### 2.8.3 本地项目第一次推送

```powershell
cd C:\Users\Sued\Desktop\PythonStudy\06_风电运维课程作业

git init
git add .
git status
git commit -m "feat: 风电运维课程作业初版"

git branch -M main
git remote add origin https://github.com/<用户名>/wind-ops.git
git push -u origin main
```

### 2.8.4 HTTPS Token 与 SSH

HTTPS 认证：

```text
GitHub → Settings → Developer settings
→ Personal access tokens → fine-grained token
→ 只给 repo 必要权限
```

SSH（推荐长期）：

```powershell
ssh-keygen -t ed25519 -C "Sued@example.com"
type $env:USERPROFILE\.ssh\id_ed25519.pub
```

把 `.pub` 内容添加到：

```text
GitHub → Settings → SSH and GPG keys → New SSH key
```

测试：

```powershell
ssh -T git@github.com
git remote set-url origin git@github.com:<用户名>/wind-ops.git
```

私钥 `id_ed25519` 绝对不能上传或发给别人。

### 2.8.5 日常命令

```powershell
git status
git diff
git add .
git commit -m "fix: 修复清洗阈值"
git pull --rebase origin main
git push
```

### 2.8.6 Pull Request

```powershell
git switch -c feature/clean
# 修改
git add .
git commit -m "feat: 增加清洗阈值"
git push -u origin feature/clean
```

GitHub 页面：

```text
Compare & pull request
→ 写标题/说明
→ Create pull request
→ 检查、合并、删除分支
```

### 2.8.7 Issues、Actions、Releases

```text
Issues：记录 bug/任务/问题；
Actions：自动测试/构建（Python workflow 可先做 pytest）；
Releases：打版本/tag，附说明和文件；
README：安装、运行、数据、目录结构。
```

### 2.8.8 常见错误

| 错误 | 原因 | 处理 |
|---|---|---|
| `remote origin already exists` | 远程已配置 | `git remote set-url origin ...` |
| `non-fast-forward` | 远程有新提交 | `git pull --rebase origin main` |
| `Authentication failed` | 用了密码/Token 失效 | 用 Token 或 SSH |
| `src refspec main does not match` | 本地没提交/分支不对 | `git commit`，`git branch -M main` |
| 文件超过 100MB | GitHub 单文件限制 | Git LFS 或不要提交数据 |
| 误提交密钥 | 已泄露 | 立即作废/换 key，再清理历史 |

---

### 2.8.9 GitHub 界面逐块详解（按你截图里的页面）

> 你截图的是：
>
> 1. 仓库 `SuedUntouched/wind-ops` 的 `output/config` 目录；
> 2. 个人账号的 `Settings → Public profile` 页面。
>
> 下面按截图从上到下、从左到右讲。看懂这一节，再看其他仓库/设置页就不会迷路。

#### 2.8.9.1 仓库页面：顶部导航条有什么

![GitHub 仓库 Code 页面](assets/github_repo_code.png)

页面顶部从左到右：

```text
GitHub 图标 → 全局导航
SuedUntouched / wind-ops → 当前仓库（owner/repo）
Search or jump to → 全局搜索
通知/创建(+)/头像 → 新建仓库/Issue、查看通知、账号菜单
```

仓库名称下面是一排 **Repo tabs**：

| 标签 | 作用 | 什么时候点 |
|---|---|---|
| `Code` | 看代码/文件/README/克隆地址 | 90% 时间 |
| `Issues` | 记录 bug、任务、讨论 | 发现问题/待办 |
| `Pull requests` | 合并分支/审查代码 | 改完功能要合并 |
| `Agents` | GitHub 的自动化/AI 相关入口（新版 UI） | 需要时再研究 |
| `Actions` | 自动测试/构建/部署 | 配置 CI/CD |
| `Projects` | 看板/任务管理 | 项目规划 |
| `Security and quality` | 安全扫描、依赖告警 | 公开项目/团队 |
| `Insights` | 提交、贡献者、流量统计 | 看项目活跃度 |
| `Settings` | 仓库设置（仅 owner/管理员可见） | 改仓库名、权限、Pages、Secrets |

> 个人仓库一般都有 `Settings`；别人仓库通常没有或只有只读。

#### 2.8.9.2 仓库页面：左侧 Files 树

截图左侧：

```text
Files
main（当前分支）
Go to file  → 按文件名快速跳转
data/
output/
  config/
  image/
  ...
```

- `main` 是当前分支；点开可以切换分支/tag。
- `Go to file` 等价于快速搜索仓库内文件名。
- 左侧目录树只是浏览；点目录会进入该目录页面。
- 截图里 `output/config` 已被提交进 Git，里面有：
  - `ablation_main.csv`
  - `ablation_sub.csv`
  - `backtest.csv`
  - `thresholds.csv`

**这是一个需要纠正的点**：`output/` 是运行结果，通常应该写进 `.gitignore`，不要提交。你当前仓库把它提交了，后面应：

```powershell
git rm -r --cached output/
# 确认 .gitignore 有 output/
git commit -m "chore: 移除运行输出"
```

> 不是让你立刻删；先理解“代码仓库”与“运行结果”是两类东西。

#### 2.8.9.3 仓库页面：中间文件列表

截图中间上方：

```text
wind-ops / output / config / 
Add file ▾     ...（更多）
```

解释：

| 控件 | 作用 |
|---|---|
| 面包屑 `wind-ops / output / config` | 当前目录；点前面层级返回 |
| `Add file` | 新建文件/上传文件（直接网页编辑） |
| `...` | 更多操作（如删除目录中的文件） |
| 文件表 `Name` | 文件名，点击进入文件 |
| `Last commit message` | 最近一次修改的提交信息 |
| `Last commit date` | 最近修改时间 |

文件列表上方的提交信息条：

```text
SuedUntouched  初版：风电运维课程作业（数据清洗/特征/工况转换/故障诊断/寿命预测）
eaf757a · 18 hours ago · History
```

- 左边是提交者；
- 中间是 commit message；
- `eaf757a` 是提交哈希（短 hash）；
- `History` 可以看这个文件/目录的历史版本。

#### 2.8.9.4 仓库页面：右侧/下方常见区域

截图没完全显示，但仓库 `Code` 页通常还有：

```text
About：项目简介、网站、Topics、License
Releases：版本发布
Packages：包
Contributors：贡献者
Languages：语言占比
Clone：HTTPS / SSH / GitHub CLI / Download ZIP
```

`Code` 按钮里：

```text
Clone → HTTPS / SSH / GitHub CLI
Download ZIP
Open with GitHub Desktop
```

第一次用可以先用 HTTPS + Token；长期用推荐 SSH。

#### 2.8.9.5 个人 Settings 页面：左侧菜单

![GitHub 个人设置](assets/github_profile_settings.png)

左侧菜单按组：

| 组 | 菜单项 | 作用 |
|---|---|---|
| 个人信息 | `Public profile` | 昵称、头像、简介、公开邮箱 |
| | `Account` | 账号信息、改用户名、删除账号等 |
| | `Appearance` | 主题、布局 |
| | `Accessibility` | 无障碍 |
| | `Notifications` | 邮件/网页通知 |
| 访问 | `Billing and licensing` | 账单/许可证 |
| | `Emails` | 邮箱列表、验证、主邮箱 |
| | `Password and authentication` | 密码、2FA |
| | `Sessions` | 已登录设备 |
| | `SSH and GPG keys` | SSH 公钥、GPG 签名 |
| | `Credentials` | 安全凭证 |
| | `Organizations` | 组织 |
| | `Enterprises` | 企业 |
| | `Moderation` | 屏蔽/举报 |
| 代码/自动化 | `Repositories` | 默认仓库行为 |
| | `Planning` | Projects 等 |
| | `Codespaces` | 云端开发环境 |
| | `Packages` | 包 |
| | `Copilot` | Copilot 设置 |
| | `Pages` | GitHub Pages |
| 安全 | `Code security` | 代码安全 |
| 集成 | `Applications` | OAuth/应用授权 |
| | `Scheduled reminders` | 定时提醒 |
| 归档 | `Security log`、`Sponsorship log` | 安全/赞助记录 |
| 开发 | `Developer settings` | Token、OAuth Apps、GitHub Apps |

> 常用三个：`Emails`、`SSH and GPG keys`、`Password and authentication`。

#### 2.8.9.6 Public profile 页面字段

![GitHub Public profile 字段](assets/github_profile_fields.png)

截图里字段：

| 字段 | 作用 | 建议 |
|---|---|---|
| `Name` | 显示名 | 可填中文名或英文名；不是用户名 |
| `Public email` | 公开邮箱 | 不想暴露 QQ 邮箱就选不公开 |
| `Bio` | 简介 | 写“Python / 数据分析 / 风电运维”等 |
| `Pronouns` | 代词 | 可选 |
| `URL` | 个人网站 | 可选 |
| `Social accounts` | 社交链接 | 可选 |
| `Company` | 公司/学校 | 可填学校/组织 |
| `Location` | 地区 | 可选 |
| `Display current local time` | 公开时区 | 可选 |
| `Update profile` | 保存 | 修改后必须点 |

> 用户名（`SuedUntouched`）是账号唯一标识；`Name` 只是展示名。  
> `Public email` 可在 `Settings → Emails` 里管理验证邮箱。

#### 2.8.9.7 Repository Settings 页面（截图没展开，但你会用到）

仓库页 `Settings` 里常见：

| 区域 | 内容 | 用途 |
|---|---|---|
| General | 仓库名、描述、默认分支、删除仓库 | 改仓库基本信息 |
| Access / Collaborators | 成员/团队权限 | 多人协作 |
| Branches / Tags | 分支保护、默认分支 | 保护 main |
| Actions / Runners | Actions 权限、runner | CI |
| Webhooks / Environments | 外部通知/环境 | 自动部署 |
| Pages | GitHub Pages 站点 | 做静态网站 |
| Secrets and variables | Actions 密钥/变量 | 不把 Token 写进代码 |
| Security | 安全扫描、依赖告警 | 公开项目 |

#### 2.8.9.8 仓库页面常用操作路径

```text
看代码：
仓库 → Code → 点文件 / Go to file

改文件：
文件 → 铅笔编辑 → Commit changes（网页直接提交）

上传文件：
Add file → Upload files → 拖拽/选择 → Commit

下载整个项目：
Code → Download ZIP
（只用来看代码；开发推荐 git clone）

查看历史：
文件/目录 → History → 点某次 commit

创建 Issue：
Issues → New issue → 标题/描述 → Submit

创建 PR：
Pull requests → New pull request → 选 base/compare → Create

看 Actions：
Actions → 选 workflow → 看日志/重跑

看仓库设置：
Settings → General / Branches / Pages / Secrets ...
```

#### 2.8.9.9 你截图里这个仓库的状态

```text
owner：SuedUntouched
repo：wind-ops
branch：main
当前目录：output/config
已提交的内容：CSV 运行结果
最近提交：初版：风电运维课程作业...
```

需要做的清理：

```text
1. output/ 属于生成物，应该从 Git 移除并加入 .gitignore；
2. data/raw、backup/ 也应检查是否被提交；
3. 保留 README、pyproject.toml、scripts/、main.py 等源代码；
4. commit message 使用 feat/fix/chore 前缀；
5. 如果以后公开仓库，检查是否有隐私/密钥。
```

---

#### 2.8.9.10 GitHub 主页/顶栏再补充

登录后首页：

```text
左侧：Top repositories / Recent activity / Explore
中间：Feed / 推荐仓库 / 动态
右上：+ 新建仓库/Issue/PR，通知，头像
```

顶栏 `+`：

```text
New repository
Import repository
New codespace
New gist
New organization
New project
```

`Pull requests` 图标：

```text
看别人发给你的 PR、你参与的 PR、待审查
```

`Issues` 图标：

```text
看分配给你的 issue、提及你的 issue
```

> 初学阶段不用每个页面都点；先把 **Code、Issues、Pull requests、Settings** 四个用熟。

---

## 2.9 用风电项目做一次检查

当前项目：

```text
06_风电运维课程作业/
├── main.py
├── pyproject.toml
├── scripts/
├── data/
├── output/
├── backup/
├── .gitignore
└── README.md
```

建议逐项检查：

```text
[ ] python main.py --help 正常
[ ] pyproject.toml 的 requires-python 与当前 Python 一致
[ ] .venv 不进 Git
[ ] data/raw、output、backup 不进 Git
[ ] .env/Token 不进 Git
[ ] README 有安装、运行、数据放置
[ ] 提交信息写清楚
[ ] 有 1-2 个最小测试
```

当前 `pyproject.toml` 是最小可用版：

```toml
[project]
name = "wind-ops"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = [...]
```

可以逐步升级：

```toml
[project.optional-dependencies]
dev = ["pytest", "ruff", "mypy"]

[project.scripts]
wind-ops = "main:main"

[tool.ruff]
line-length = 100

[tool.pytest.ini_options]
testpaths = ["tests"]
```

不要一次大改；先保证能运行，再逐项补。

---

---

---

# 第3章 Python 进阶：从“能跑”到“好改、能复用、可验证”

> 你现在的水平：会模块、包、函数、类、dict、argparse、logging、pandas/numpy，能让 06 风电项目完整跑通。  
> 下一步不是学更多语法，而是解决这几个问题：
>
> ```text
> 函数之间靠大字典通信 → 输入输出不明确
> 一个函数做太多事 → 难复用、难测试
> 每个模块都传 log/backup_dir → 参数膨胀
> 换一个数据源/模型 → 到处改
> 写完只能“跑一遍看看” → 无法验证
> ```

## 3.1 先看 06 项目：好在哪里，哪里会变复杂

### 3.1.1 已经不错的地方

```text
main.py 只做入口/参数/日志
scripts/ 按职责拆分
paths.py 统一路径
argparse 有 --help
logging 记录过程
pyproject.toml 管理依赖
```

### 3.1.2 将来容易出问题的地方

```python
ctx = {}
ctx.update(io.run(args.raw_dir, log))
ctx.update(cleaning.run(ctx["metas"], log, ...))
ctx.update(features.run(ctx["metas"], ctx["mask"], ctx["Re"], log, ...))
```

```text
1. key 是字符串，拼错要到运行期才报错；
2. 函数需要哪些 key 不可见；
3. 改一步的输出会影响后面所有模块；
4. 函数参数越来越多；
5. 单独测试一个步骤要构造巨大字典；
6. 换算法/数据源只能改函数内部。
```

这一章的原则：

```text
先让输入输出显式，再谈抽象；
先让函数可测试，再谈设计模式；
不要为了“高级”而新增一堆类。
```

---

## 3.2 函数是一等公民：回调、闭包、策略

### 3.2.1 把函数传进去

```python
def apply_twice(fn, x):
    return fn(fn(x))

def inc(n):
    return n + 1

print(apply_twice(inc, 3))  # 5
```

### 3.2.2 用字典替代长 if/elif

```python
def rms(x):
    ...
def kurt(x):
    ...

METRICS = {"rms": rms, "kurt": kurt}

def calc(x, name):
    try:
        fn = METRICS[name]
    except KeyError as exc:
        raise ValueError(f"未知指标：{name}") from exc
    return fn(x)
```

新增指标只需新增函数 + 注册，不用改 `calc`。这就是最朴素的“策略模式”。

### 3.2.3 闭包

```python
def make_adder(n):
    def add(x):
        return x + n
    return add

add5 = make_adder(5)
print(add5(3))  # 8
```

闭包用于：固定配置、计数器、回调、装饰器。

---

## 3.3 装饰器：抽出日志、计时、重试、缓存

> 装饰器 = 接收函数、返回新函数的高阶函数。  
> 它适合“每个函数都要做一遍”的横切逻辑。

### 3.3.1 函数装饰器

```python
import time
from functools import wraps

def timer(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__}: {time.perf_counter() - start:.3f}s")
        return result
    return wrapper

@timer
def train():
    ...
```

### 3.3.2 带参装饰器

```python
def retry(times=3, delay=0.5):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            last = None
            for i in range(times):
                try:
                    return fn(*args, **kwargs)
                except Exception as exc:
                    last = exc
                    if i < times - 1:
                        time.sleep(delay)
            raise last
        return wrapper
    return decorator

@retry(times=3, delay=1.0)
def read_data():
    ...
```

### 3.3.3 日志装饰器

```python
def log_call(log):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            log.info("开始 %s", fn.__name__)
            try:
                return fn(*args, **kwargs)
            except Exception:
                log.exception("失败 %s", fn.__name__)
                raise
        return wrapper
    return decorator
```

### 3.3.4 直接套到风电流程

```python
@timer
def run_cleaning(metas, log, **kwargs):
    ...
```

优点：

```text
函数本身只保留业务；
计时/日志/重试只写一次；
所有步骤统一处理。
```

注意：

```text
用 @wraps 保留 __name__/__doc__；
wrapper 必须 return 原函数结果；
不要用装饰器偷偷改参数语义；
缓存不要无限增长。
```

---

## 3.4 类型提示：把“约定”写出来

```python
def add(a: int, b: int) -> int:
    return a + b

def read(path: str) -> str:
    ...

def find(path: str) -> str | None:
    ...
```

常用类型：

```python
list[int]
dict[str, int]
tuple[int, str]
set[str]
Callable[[int], int]
Literal["fast", "accurate"]
Any
```

注意：

```text
类型提示默认不是运行时强制；
Pylance/mypy/pyright 帮你在编辑器里发现错误；
外部数据仍要运行时检查；
不要为了“完美类型”写大量 Any 或复杂泛型。
```

---

## 3.5 泛型：类似 C# 的 `List<T>`

```python
from typing import TypeVar

T = TypeVar("T")

def first(items: list[T]) -> T:
    if not items:
        raise ValueError("empty")
    return items[0]
```

泛型类：

```python
from typing import Generic, TypeVar

T = TypeVar("T")

class Stack(Generic[T]):
    def __init__(self) -> None:
        self._data: list[T] = []

    def push(self, x: T) -> None:
        self._data.append(x)

    def pop(self) -> T:
        return self._data.pop()
```

和 C# 的区别：

```text
C#：泛型约束、运行时/编译期类型具体；
Python：类型提示主要服务静态分析；运行时通常仍是 list/object；
Python 更常用 Protocol 表达“接口”，用 TypeVar 表达“同一个类型贯穿”。
```

---

## 3.6 接口：ABC、Protocol、依赖注入

### 3.6.1 ABC 抽象基类

```python
from abc import ABC, abstractmethod

class DataSource(ABC):
    @abstractmethod
    def load(self) -> list[dict]:
        ...

class CsvSource(DataSource):
    def __init__(self, path: str):
        self.path = path

    def load(self) -> list[dict]:
        ...
```

### 3.6.2 Protocol：结构化接口

```python
from typing import Protocol

class Source(Protocol):
    def load(self) -> list[dict]:
        ...

def run(source: Source, log) -> None:
    rows = source.load()
    ...
```

`Protocol` 不要求继承，只看“有没有 `load()`”。这更像 C# interface 的契约感，但 Python 是结构化类型。

### 3.6.3 依赖注入

不要写死：

```python
def run_pipeline(args, log):
    source = CsvSource("data/raw")
    ...
```

传进去：

```python
def run_pipeline(source: Source, args, log):
    rows = source.load()
    ...
```

调用方决定：

```python
run_pipeline(CsvSource("data/raw"), args, log)
```

好处：

```text
测试可以传 FakeSource；
换数据源不用改 pipeline；
函数依赖在签名里可见。
```

### 3.6.4 接口不要滥用

```text
只有一个实现、未来不确定 → 先别抽象；
有 2-3 个实现/测试替身 → 值得抽象；
抽象的目标是隔离变化，不是“像 Java/C#”。
```

---

## 3.7 组合优于继承

```python
class HttpClient:
    def get(self, url: str) -> str:
        ...

class Downloader:
    def __init__(self, client: HttpClient):
        self.client = client

    def download(self, url: str) -> str:
        return self.client.get(url)
```

这里 `Downloader` 有一个 `HttpClient`，而不是继承它。  
好处：职责单一、容易替换、避免多层继承。

---

## 3.8 dataclass：把 ctx 变小

```python
from dataclasses import dataclass, field

@dataclass
class RunConfig:
    seed: int = 42
    test_ratio: float = 0.3
    tags: list[str] = field(default_factory=list)
```

风电项目可以逐步这样改：

```python
@dataclass
class PipelineContext:
    metas: list
    mask: object | None = None
    features: object | None = None
```

```python
def clean(ctx: PipelineContext, log, **kwargs) -> PipelineContext:
    ...
    ctx.mask = mask
    return ctx
```

先替代“大字典”的 key，不要一次重写全部模块。

---

## 3.9 上下文管理器与生成器

### 3.9.1 上下文管理器

```python
from contextlib import contextmanager
import time

@contextmanager
def timed(name: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{name}: {time.perf_counter() - start:.3f}s")

with timed("load"):
    load_data()
```

### 3.9.2 生成器

```python
def iter_files(root):
    for p in root.rglob("*.csv"):
        yield p
```

适合大目录、逐行文件、流式处理，不会一次读入全部内存。

---

## 3.10 异常、日志、测试

### 3.10.1 自定义异常

```python
class DataFormatError(ValueError):
    pass
```

### 3.10.2 只捕获具体异常

```python
try:
    data = load(path)
except FileNotFoundError:
    log.error("不存在：%s", path)
    raise
except DataFormatError as exc:
    log.error("格式错误：%s", exc)
    raise
```

不要 `except Exception: pass`。

### 3.10.3 pytest

```python
# tests/test_features.py

def test_extract_shape():
    ...
```

```powershell
python -m pytest -q
```

测试替身：

```python
class FakeSource:
    def load(self):
        return [{"x": 1}]
```

测试要看结果，不要只断言“没报错”。

---

## 3.11 从 06 项目开始的最小重构路线

```text
第1步：把大字典 ctx 改成 dataclass
第2步：每个 run() 只返回明确字段
第3步：给数据源/模型加 Protocol
第4步：用装饰器统一日志+计时
第5步：给 cleaning/features 写 3-5 个 pytest
```

旧：

```python
ctx = {}
ctx.update(io.run(args.raw_dir, log))
ctx.update(cleaning.run(ctx["metas"], log, ...))
```

新：

```python
@dataclass
class PipelineContext:
    metas: list
    mask: object | None = None

ctx = PipelineContext(metas=...)
ctx = clean(ctx, log, ...)
```

重点是**降低隐式依赖**，不是堆设计模式。

---

## 3.12 进阶练习

```text
[ ] 写一个 @wraps 计时装饰器
[ ] 写一个 retry 装饰器
[ ] 用 dataclass 替换一个 dict 配置
[ ] 用 Protocol 定义 Source 并写 FakeSource
[ ] 用 TypeVar 写一个泛型函数
[ ] 用 ABC 定义抽象基类
[ ] 写一个 @contextmanager 计时工具
[ ] 用 pytest 写 3 个测试
[ ] 用 ruff 检查 import/未使用变量
[ ] 用 Git 分支完成一次小重构
```

> 本章核心：**显式输入输出、可替换实现、可验证结果**。  
> 这三个词比“装饰器/泛型/接口”本身更重要。
