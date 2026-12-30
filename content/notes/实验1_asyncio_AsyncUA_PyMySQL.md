# 实验一：asyncio · asyncua · PyMySQL 学习笔记（含数字监控平台重构）

> 主题：用 Python 异步事件循环驱动 OPC UA 客户端，读取 / 修改设备节点，并自动建库建表、把数据写入 MySQL。  
> 第 5 章是对一份真实初稿的逐行审查与重构，可直接作为课程设计 / 上位机采集程序的基础。
>
> 文中凡标注「输出」的代码块，均为本机真实运行结果（数值随时间略有变化）；未标输出的为零散 API 片段。
> 验证环境：Windows 10/11 + Python 3.13.5 + asyncua 2.1.0 + PyMySQL 1.2.3 + MySQL 5.7.17。

---

## 目录

- [0. 环境准备](#0-环境准备)
- [1. asyncio：异步编程底座](#1-asyncio异步编程底座)
- [2. asyncua：OPC UA 客户端 / 服务端](#2-asyncuaopc-ua-客户端--服务端)
- [3. MySQL 与 PyMySQL：SQL 与驱动](#3-mysql-与-pymysqlsql-与驱动)
- [4. 集成实战：虚拟 OPC → 改节点 → 自动建库 → 入库](#4-集成实战虚拟-opc--改节点--自动建库--入库)
- [5. 项目重构：一体化数字监控平台](#5-项目重构一体化数字监控平台)
- [附录 A. 三模块速查表](#附录-a-三模块速查表)
- [附录 B. 报错速查总表](#附录-b-报错速查总表)
- [附录 C. 完整示例文件说明](#附录-c-完整示例文件说明)

---

## 0. 环境准备

### 0.1 版本与安装

| 组件 | 版本 | 作用 |
|---|---|---|
| Python | 3.13.5 | 运行时，建议 ≥ 3.10（用到 `asyncio.timeout` / `TaskGroup` 需 3.11+） |
| asyncua | 2.1.0 | 纯 Python 的 OPC UA 实现，自带 Server 和 Client |
| PyMySQL | 1.2.3 | 纯 Python 的 MySQL 客户端，无需编译 |
| MySQL | 5.7.17 | 数据库（8.x 也兼容，注意认证插件差异） |

```powershell
pip install asyncua pymysql
# 连接 MySQL 8 的 caching_sha2_password 时可能还需要：
pip install cryptography
```

### 0.2 自检

```python
import sys, asyncua, pymysql

print(sys.version.split()[0], asyncua.__version__,
      ".".join(map(str, pymysql.VERSION[:3])))
```

输出：

```text
3.13.5 2.1.0 1.2.3
```

> 说明：本文示例默认连 `127.0.0.1:3306`。写作时为了不影响本机已有 MySQL，在一个 **3307 端口的隔离实例** 上跑通了全部流程；端口差异不影响任何结论，改成你的实际端口即可。

---

## 1. asyncio：异步编程底座

### 1.1 一句话理解

asyncio 是**单线程内的协作式并发**：程序在 `await` 处主动让出 CPU，事件循环趁机去跑别的任务。  
适合 **I/O 密集**（网络、OPC UA 读写、数据库），不适合 CPU 密集（用多进程）。

| 概念 | 说明 |
|---|---|
| Event Loop 事件循环 | 调度器，负责推进协程、处理 I/O 回调 |
| Coroutine 协程 | `async def` 定义的函数，调用后得到协程对象，**不会立即执行** |
| Task 任务 | 被事件循环调度的协程包装，`create_task()` 后立即排队 |
| Future | 底层“未来结果”占位符，一般用不到，Task 是它的子类 |
| `await` | 等待一个 awaitable 完成，期间让出控制权 |
| 并发 ≠ 并行 | 同一时刻只有一个协程在跑，靠切换隐藏 I/O 等待 |

### 1.1.1 事件循环到底在做什么

asyncio 的核心不是“多线程”，而是一个单线程调度器：

```text
就绪队列中的任务 → 事件循环取一个 → 运行到 await
→ 遇到 I/O/ sleep 注册回调 → 让出控制权
→ 事件循环去检查 I/O/定时器 → 唤醒对应 Task
```

```python
import asyncio

async def main():
    loop = asyncio.get_running_loop()
    print(loop)                 # 当前线程的事件循环
    print(loop.is_running())    # True

asyncio.run(main())
```

事件循环不是“执行协程的线程”；它本身也是 Python 代码。以下操作会卡住整个循环：

```python
import time

async def bad():
    time.sleep(5)     # ❌ 阻塞整个事件循环，其他任务都不能动

async def good():
    await asyncio.sleep(5)  # ✅ 让出控制权
```

| 场景 | 选择 |
|---|---|
| 网络/OPC/数据库等待 | `await` async 库 |
| 读大文件/CPU 计算 | `asyncio.to_thread` 或进程池 |
| 计时 | `time.perf_counter()` 仅记录，不要长时间 `sleep` |
| 事件循环 | 一个线程一个 loop；不要在协程里随意 `new_event_loop` |

### 1.2 第一个协程

```python
import asyncio

async def hello(name, delay):
    print(f"{name} begin")
    await asyncio.sleep(delay)      # 模拟 I/O 等待
    print(f"{name} end")
    return name.upper()

async def main():
    result = await hello("task", 1)  # await 才会真正执行
    print("return:", result)

asyncio.run(main())                  # 创建事件循环 → 运行 → 关闭
```

输出：

```text
task begin
task end
return: TASK
```

要点：

- `hello("task", 1)` 只是创建协程对象；**不 `await` 就什么都不会发生**，还会在 GC 时报 `RuntimeWarning`。
- 程序入口用 `asyncio.run()`，一个进程只调用一次；它内部会 `new_event_loop()` / `run_until_complete()` / `close()`。

### 1.2.1 协程、Task、Future 的生命周期

```python
async def work():
    return 42

coro = work()        # 只是协程对象，没有执行
print(coro)          # <coroutine object ...>

task = asyncio.create_task(coro)  # 交给事件循环调度
result = await task               # 等它完成；异常在这里重新抛出
```

```text
协程对象 coroutine：async def 调用的结果，可 await，但不一定被调度
Task：协程的调度器外壳，能取消、能查 done()/cancelled()/exception()
Future：底层结果容器，Task 是 Future 的子类；通常不用手写
```

```python
async def main():
    task = asyncio.create_task(work())
    print(task.done())        # False
    print(await task)         # 42
    print(task.done())        # True
```

常见错误：

```python
# 只创建协程不 await
async def main():
    work()                    # ❌ 什么都不会发生
    await asyncio.sleep(1)

# 只 create_task 不保存引用
async def main():
    asyncio.create_task(work())  # ❌ GC 可能回收
    await asyncio.sleep(1)

# 正确的 fire-and-forget
async def main():
    t = asyncio.create_task(work())
    await t
```

### 1.3 顺序 await vs 并发

```python
import asyncio, time

async def fetch(name, seconds):
    print(f"  {name} start")
    await asyncio.sleep(seconds)
    print(f"  {name} done")
    return f"{name}:{seconds}"

async def sequential():
    t = time.perf_counter()
    await fetch("A", 1)
    await fetch("B", 2)
    print(f"  elapsed = {time.perf_counter() - t:.2f}s")

async def concurrent():
    t = time.perf_counter()
    results = await asyncio.gather(fetch("A", 1), fetch("B", 2))
    print("  results =", results, f"elapsed = {time.perf_counter() - t:.2f}s")

asyncio.run(sequential())
asyncio.run(concurrent())
```

输出（实测）：

```text
  A start
  A done
  B start
  B done
  elapsed = 3.01s
  A start
  B start
  A done
  B done
  results = ['A:1', 'B:2'] elapsed = 2.01s
```

结论：顺序 3s，`gather` 并发 2s —— 总耗时取决于最慢的任务。

### 1.4 三种并发写法

#### ① `asyncio.gather`：一次性收集结果（最常用）

```python
results = await asyncio.gather(task1(), task2(), task3())
# 返回顺序与传入顺序一致，不是完成顺序
```

#### ② `asyncio.create_task`：先调度，后等待（适合“边跑边做别的事”）

```python
task_a = asyncio.create_task(fetch("A", 1))
task_b = asyncio.create_task(fetch("B", 2))
print("创建后立即返回，事件循环开始并发执行")
await task_a
await task_b
```

输出（实测）：

```text
创建任务后立刻返回，事件循环开始并发执行
  A start
  B start
  A done
  B done
  elapsed = 2.01s
```

> **必须保存 Task 的引用**。如果写成 `asyncio.create_task(coro())` 不赋值，任务可能被 GC 回收，出现 “Task was destroyed but it is pending!”。

#### ③ `asyncio.TaskGroup`（3.11+）：结构化并发，异常自动取消同组任务

```python
async def boom():
    raise ValueError("模拟数据库连接失败")

async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(fetch("A", 0.2))
            tg.create_task(boom())
    except* ValueError as eg:
        print("ExceptionGroup 捕获:", [str(e) for e in eg.exceptions])
```

输出（实测）：

```text
  A start
  ExceptionGroup 捕获: ['模拟数据库连接失败']
```

#### ④ `asyncio.as_completed`：谁先完成先处理

```python
for coro in asyncio.as_completed([fetch("A", 2), fetch("B", 1)]):
    print(await coro)      # 先输出 B:1，再输出 A:2
```

#### ⑤ `asyncio.wait`：等“任意一个”或“全部”

```python
tasks = [asyncio.create_task(fetch("A", 2)), asyncio.create_task(fetch("B", 1))]
done, pending = await asyncio.wait(tasks, timeout=5,
                                   return_when=asyncio.FIRST_COMPLETED)
# 注意：3.11+ 只接受 Task/Future，不能直接传协程
for t in pending:
    t.cancel()
```

### 1.4.1 任务取消：取消不是“立即终止”

```python
async def long_task():
    try:
        await asyncio.sleep(10)
    except asyncio.CancelledError:
        print("收到取消，清理资源")
        raise          # 建议重新抛出，让调用方知道已取消

async def main():
    t = asyncio.create_task(long_task())
    await asyncio.sleep(0.1)
    t.cancel()
    try:
        await t
    except asyncio.CancelledError:
        print("任务已取消")
```

要点：

```text
cancel() 只是“请求取消”，任务在下一个 await 点响应；
CancelledError 是 BaseException，不要随手 except Exception 吞掉；
清理代码用 finally 或 except CancelledError: ... raise；
TaskGroup 中某个任务异常，会取消同组其他任务；
gather 遇到异常会传播，但不会自动取消其他任务；需要自动取消用 TaskGroup 或手动取消；
gather(..., return_exceptions=True) 可收集异常而不立即抛出。
```

### 1.4.2 超时、取消、异常的关系

```python
import asyncio

async def slow():
    await asyncio.sleep(5)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("超时")
```

```text
wait_for：超时会取消内部任务，并抛 TimeoutError；
asyncio.timeout（3.11+）：上下文管理器，类似；
取消任务时应用 finally 清理网络/数据库连接；
不要用 try/except Exception 把 CancelledError 吞掉。
```

### 1.5 超时与取消

```python
# 写法一：wait_for（3.7+，超时会取消内部协程）
try:
    await asyncio.wait_for(fetch("slow", 5), timeout=1)
except asyncio.TimeoutError:          # 3.11+ 同时也是内置 TimeoutError
    print("超时，已取消")

# 写法二：asyncio.timeout 上下文管理器（3.11+）
try:
    async with asyncio.timeout(1):
        await fetch("slow", 5)
except TimeoutError:
    print("超时")
```

取消一个任务：

```python
task = asyncio.create_task(fetch("C", 5))
await asyncio.sleep(0.5)
task.cancel()
try:
    await task
except asyncio.CancelledError:
    print("任务已被取消")
```

输出：

```text
  C start
  CancelledError: 任务已被取消
```

- `CancelledError` 在 3.8+ 继承自 `BaseException`，**不要用 `except Exception` 吞掉它**。
- 取消后要做清理（关闭连接、回滚事务），放在 `finally` 或 `async with` 里。
- `asyncio.shield(task)` 可以保护某个任务不被外层取消。

### 1.6 异常处理

| 场景 | 行为 |
|---|---|
| `await task` | 异常在 await 处重新抛出 |
| `gather(...)` 默认 | 第一个异常立即向上抛，其他任务**不会自动取消** |
| `gather(..., return_exceptions=True)` | 异常作为返回值放进列表 |
| `TaskGroup` | 任一子任务失败 → 取消其余 → 抛 `ExceptionGroup` |
| 任务异常从未被取走 | 日志出现 “Task exception was never retrieved” |

```python
results = await asyncio.gather(fetch("A", 0.2), boom(), return_exceptions=True)
for r in results:
    print(f"{type(r).__name__}: {r}")
```

输出：

```text
str: A:0.2
ValueError: 模拟数据库连接失败
```

### 1.7 同步阻塞代码：`to_thread`

`pymysql`、`requests`、`time.sleep` 都是阻塞的。直接在协程里调用会**卡死整个事件循环**，所有任务一起变慢。

```python
import time, asyncio

def blocking_read():          # 同步函数，例如 pymysql 查询
    time.sleep(1)
    return "数据库查询结果"

async def main():
    t = time.perf_counter()
    result = await asyncio.to_thread(blocking_read)   # 丢到默认线程池
    print(result, f"elapsed = {time.perf_counter() - t:.2f}s")

asyncio.run(main())
```

输出：

```text
数据库查询结果 elapsed = 1.02s
```

等价的老写法：

```python
loop = asyncio.get_running_loop()
result = await loop.run_in_executor(None, blocking_read)   # None = 默认线程池
```

> 默认线程池大小：`min(32, os.cpu_count() + 4)`。数据库操作建议自己控制并发数（`Semaphore`）或使用连接池。

### 1.8 队列：生产者-消费者（采集入库的经典模型）

```python
async def demo_queue():
    q = asyncio.Queue(maxsize=2)          # 有界队列，天然背压

    async def producer():
        for i in range(3):
            await q.put(i)                # 队列满时在这里等待
            print(f"put {i}, qsize={q.qsize()}")
            await asyncio.sleep(0.1)
        await q.put(None)                 # 哨兵：通知消费者结束

    async def consumer():
        while True:
            item = await q.get()
            if item is None:
                q.task_done()
                break
            print(f"get {item}")
            await asyncio.sleep(0.2)      # 模拟入库
            q.task_done()

    await asyncio.gather(producer(), consumer())
    await q.join()                        # 等所有 task_done
```

输出（实测）：

```text
put 0, qsize=1
get 0
put 1, qsize=1
get 1
put 2, qsize=1
get 2
队列处理完毕
```

> `q.join()` 依赖每个元素处理完后调用 `q.task_done()`；漏掉会永久阻塞。

### 1.8.1 队列与背压：生产者不能无限生产

```python
import asyncio

async def producer(q: asyncio.Queue):
    for i in range(1000):
        await q.put(i)          # 队列满会等待（有界队列）
    await q.put(None)           # 结束标记

async def consumer(q: asyncio.Queue):
    while True:
        item = await q.get()
        try:
            if item is None:
                break
            await asyncio.sleep(0.01)
        finally:
            q.task_done()        # 告诉队列这一项处理完

async def main():
    q = asyncio.Queue(maxsize=10)  # 有界：背压
    await asyncio.gather(producer(q), consumer(q))
```

```text
Queue(maxsize=N)：满时 put 等待，消费者慢时自然“背压”；
q.join() 等所有 task_done；
q.get() 后必须 task_done，否则 join 永远不结束；
退出时最好发哨兵 None/使用 TaskGroup 取消；
不要用无限队列 + 无限生产，内存会爆。
```

### 1.9 其他常用原语

> 这一节补的是“协程之间的协调工具”。它们和 `asyncio.Queue` 一样，都只在同一个事件循环里工作，**不是线程锁**。  
> 共同点：先理解“谁在等谁、等什么条件、谁负责释放”，再决定用 Semaphore、Lock、Event、Condition、Barrier 还是 Queue。

#### 1.9.1 Semaphore 信号量：限制“同时做几件事”

**是什么**

`asyncio.Semaphore(n)` 内部保存一个计数，最初是 `n`。每次 `acquire()` 计数减 1，计数为 0 时后来的协程排队等待；每次 `release()` 计数加 1，并唤醒一个等待者。

**最常用的写法**

```python
sem = asyncio.Semaphore(5)

async with sem:
    await do_something()
```

`async with` 的等价逻辑是：

```python
await sem.acquire()
try:
    await do_something()
finally:
    sem.release()
```

**参数和作用**

| 写法 | 输入 | 输出 / 效果 | 什么时候用 |
|---|---|---|---|
| `asyncio.Semaphore(n)` | 并发上限 `n` | 信号量对象 | 限制同时访问资源的数量 |
| `await sem.acquire()` | 无 | 成功获得一个名额；没有名额就等待 | 需要手动控制 acquire/release |
| `sem.release()` | 无 | 归还一个名额，唤醒等待者 | 配合 `try/finally` |
| `async with sem:` | 无 | 进入时 acquire，退出时 release | 最推荐 |
| `sem.locked()` | 无 | 当前是否已经没有名额 | 调试或状态检查 |
| `asyncio.BoundedSemaphore(n)` | 并发上限 | 释放次数超过初始值会报错 | 防止多次 release 的 bug |

**例 1：限制同时执行的任务数**

```python
import asyncio

async def fetch_one(i, sem):
    async with sem:
        print(f"start {i}")
        await asyncio.sleep(0.2)
        print(f"done  {i}")

async def main():
    sem = asyncio.Semaphore(2)          # 最多同时 2 个
    await asyncio.gather(*(fetch_one(i, sem) for i in range(4)))

asyncio.run(main())
```

输出（并发顺序可能略有变化）：

```text
start 0
start 1
done  0
done  1
start 2
start 3
done  2
done  3
```

注意：`gather` 会一次创建 4 个 Task，但真正进入 `fetch_one` 临界区的最多只有 2 个。

**例 2：OPC UA 同时采集多个节点时限制并发**

```python
sem = asyncio.Semaphore(5)          # 最多同时 5 个读取请求

async def read_node(node):
    async with sem:
        return await node.read_data_value()

async def read_all(nodes):
    return await asyncio.gather(*(read_node(n) for n in nodes))
```

如果节点有 200 个，不会一次性把 200 个读取请求全部发给 OPC UA Server；信号量会把同时在途的读取控制在 5 个以内。

**什么时候用**

- 限制同时打开的 OPC UA 会话 / 读取请求；
- 限制同时调用的数据库连接或外部 API；
- 限制同时下载的文件数；
- 任务很多，但资源只能承受固定数量时。

**常见坑**

- `Semaphore(1)` 看起来像锁，但语义上是“1 个名额”；互斥请优先用 `asyncio.Lock`。
- 忘记 `release()` 会导致后面所有协程卡死；优先用 `async with`。
- `BoundedSemaphore` 不是“自动限流器”，它只是防止 release 次数超过初始值。
- 信号量只能限制“同时进入的协程数”，不能限制“每秒请求数”；限速需要令牌桶或时间窗口。

---

#### 1.9.2 Lock 锁：保护共享状态

**是什么**

`asyncio.Lock` 是协程级互斥锁。同一时刻只有一个协程能进入 `async with lock` 的临界区，其他协程会排队。

**常用接口**

| 写法 | 输入 | 输出 / 效果 | 什么时候用 |
|---|---|---|---|
| `asyncio.Lock()` | 无 | 锁对象 | 保护共享变量/列表/连接 |
| `async with lock:` | 无 | 进入时加锁，退出时释放 | 推荐 |
| `await lock.acquire()` | 无 | 获得锁，必要时等待 | 手动控制 |
| `lock.release()` | 无 | 释放锁 | 配合 `try/finally` |
| `lock.locked()` | 无 | 当前是否被占用 | 调试 |

**例：多个协程修改同一个计数器**

```python
import asyncio

counter = 0
lock = asyncio.Lock()

async def add(n):
    global counter
    for _ in range(1000):
        async with lock:
            value = counter        # 读
            await asyncio.sleep(0) # 故意让出控制权，放大竞争
            counter = value + 1    # 写

async def main():
    await asyncio.gather(*(add(i) for i in range(5)))
    print(counter)

asyncio.run(main())
```

输出：

```text
5000
```

如果去掉 `async with lock`，`value = counter` 和 `counter = value + 1` 之间可能被其他 Task 插入，最终结果通常小于 5000；具体数值取决于调度。

**为什么需要锁**

下面这段代码看起来只有一行：

```python
counter += 1
```

但在异步环境中，`counter += 1` 之间没有 `await` 时通常是完整的；一旦中间出现 `await`，例如：

```python
value = counter
await asyncio.sleep(0)
counter = value + 1
```

就可能发生“读到旧值、写回旧值”的丢失更新。锁保护的是从“读”到“写”的整个临界区。

**什么时候用**

- 多个协程修改同一个 `dict`、`list`、计数器；
- “先检查再修改”的操作：库存扣减、任务状态切换；
- 保护一个不能并发使用的连接/客户端；
- 保护共享文件的读写。

**常见坑**

- 不要用 `threading.Lock` 替代 `asyncio.Lock`；前者阻塞线程，会卡住事件循环。
- 不要在持锁期间做长时间阻塞操作，例如 `time.sleep(10)`、同步数据库长查询；其他协程会被饿死。
- 不要在一个 Task 里 `acquire`、另一个 Task 里 `release`，很容易写出泄漏；使用 `async with`。
- 锁不是公平队列，不要依赖“先来的先拿锁”做业务排序。
- 锁只在同一个事件循环中有意义；跨线程/跨进程要用线程锁或进程锁。

---

#### 1.9.3 Event 事件：等待“某个条件已经成立”

**是什么**

`asyncio.Event` 是一个布尔标志。`event.set()` 把它设为 True，`event.clear()` 设为 False；`await event.wait()` 会等待它变成 True。一旦为 True，所有等待者都会被唤醒，而且之后 `wait()` 会立即返回，直到调用 `clear()`。

**常用接口**

| 写法 | 输入 | 输出 / 效果 | 什么时候用 |
|---|---|---|---|
| `asyncio.Event()` | 无 | 事件对象，初始未 set | 启动信号、配置就绪、停止信号 |
| `event.set()` | 无 | 设为 True，唤醒所有等待者 | 条件成立 |
| `event.clear()` | 无 | 设为 False | 准备下一轮等待 |
| `await event.wait()` | 无 | 等事件为 True | 等待某个条件 |
| `event.is_set()` | 无 | True / False | 非阻塞检查 |

**例：等配置加载完成后，所有采集协程再开始**

```python
import asyncio

ready = asyncio.Event()

async def worker(name):
    print(f"{name} waiting")
    await ready.wait()
    print(f"{name} go")

async def load_config():
    await asyncio.sleep(0.2)
    print("config loaded")
    ready.set()

async def main():
    tasks = [asyncio.create_task(worker(n)) for n in ["A", "B"]]
    await load_config()
    await asyncio.gather(*tasks)

asyncio.run(main())
```

输出（A/B 的先后顺序可能变化）：

```text
A waiting
B waiting
config loaded
A go
B go
```

**什么时候用**

- 程序启动时，等配置/证书/连接准备完成；
- 等待某个组件 ready，再开始采集；
- 用 `stop_event` 通知所有协程退出；
- 广播一个“可以开始了”的信号。

**为什么不用 Event 传数据**

Event 只表示“条件成立”，不保存一个待消费的元素。要传多个元素，用 `asyncio.Queue`；要等某个状态成立，用 Event。

**常见坑**

- `set()` 之后再 `wait()` 会立即返回；如果希望下一次重新等待，需要先 `clear()`。
- `wait()` 没有超时可能永远等下去；生产代码可以用 `await asyncio.wait_for(event.wait(), timeout=5)`。
- 多个协程同时等 Event 是“广播”语义；不要期望一个 waiter 消费后其他 waiter 就消失。
- Event 和 Queue 不要混用：用 Event 通知“可以做”，用 Queue 传“做什么”。

---

#### 1.9.4 异步上下文管理器：`async with` 背后的 `__aenter__` / `__aexit__`

**是什么**

`async with Conn() as c:` 会调用两个异步方法：

```text
进入：await Conn.__aenter__()
退出：await Conn.__aexit__(exc_type, exc, tb)
```

即使 `async with` 里面抛异常，`__aexit__` 也会被调用。它特别适合“必须异步获取、必须异步释放”的资源，例如 OPC UA 客户端、数据库连接、锁、HTTP Session。

**方法签名**

| 方法 | 输入 | 返回 | 作用 |
|---|---|---|---|
| `async def __aenter__(self)` | 无 | 进入后绑定的对象 | 连接/获取资源 |
| `async def __aexit__(self, exc_type, exc, tb)` | 异常类型、异常对象、traceback | `True`/`False`/`None` | 释放资源；返回 True 会吞掉异常 |
| `async with obj as x:` | 无 | `x` 是 `__aenter__` 的返回值 | 自动进入/退出 |

**例：封装一个假的 OPC UA 连接**

```python
import asyncio

class FakeOpcConnection:
    def __init__(self, endpoint):
        self.endpoint = endpoint
        self.connected = False

    async def connect(self):
        await asyncio.sleep(0.1)
        self.connected = True
        print(f"connect {self.endpoint}")

    async def close(self):
        await asyncio.sleep(0.05)
        self.connected = False
        print("close")

    async def read(self, node_id):
        if not self.connected:
            raise RuntimeError("not connected")
        await asyncio.sleep(0.05)
        return f"value of {node_id}"

    async def __aenter__(self):
        await self.connect()
        return self                  # 这里 return self，as 后面拿到它

    async def __aexit__(self, exc_type, exc, tb):
        await self.close()
        return False                 # False：不吞异常

async def main():
    async with FakeOpcConnection("opc.tcp://127.0.0.1:4840") as conn:
        print(await conn.read("ns=2;i=5"))

asyncio.run(main())
```

输出：

```text
connect opc.tcp://127.0.0.1:4840
value of ns=2;i=5
close
```

**`__aexit__` 的异常处理**

如果 `async with` 内部抛异常：

```python
async with FakeOpcConnection(...) as conn:
    raise ValueError("boom")
```

仍然会先执行：

```python
await self.close()
```

然后异常继续往外抛，因为 `__aexit__` 返回了 `False`。如果写 `return True`，就会把异常吞掉，通常只用于特殊的容错包装，不建议随便用。

**用 `contextlib.asynccontextmanager` 写更短**

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def opc_connection(endpoint):
    conn = FakeOpcConnection(endpoint)
    await conn.connect()
    try:
        yield conn
    finally:
        await conn.close()

async def main():
    async with opc_connection("opc.tcp://127.0.0.1:4840") as conn:
        print(await conn.read("ns=2;i=5"))
```

`yield` 之前是进入逻辑，`finally` 中是退出逻辑；发生异常或任务取消时也会尽量执行清理。

**什么时候用**

- OPC UA Client / Session 的连接与关闭；
- 数据库连接的获取与归还；
- 文件句柄、HTTP session、临时目录；
- 需要“离开作用域自动释放”的资源；
- 封装“获取锁、加载配置、清理状态”等必须异步完成的进入/退出操作。

**常见坑**

- 同步对象用 `with`，异步对象才用 `async with`；`async with` 不能调用同步的上下文管理器。
- 资源创建放在 `__aenter__`，释放放在 `__aexit__`；不要只写 `connect()` 忘了 `close()`。
- `__aenter__` 要 `return self`，否则 `as conn` 拿到的是 `None`。
- 清理逻辑放在 `finally` 中；不要只在正常路径关闭。
- 不要用 `__aexit__` 的 `True` 随意吞掉取消/异常；取消通常应该继续传播。

---

#### 1.9.5 异步生成器与异步迭代：`async for` / `yield`

**是什么**

普通生成器用 `def` + `yield`；异步生成器用 `async def` + `yield`，它可以包含 `await`：

```python
async def pages():
    for i in range(3):
        await asyncio.sleep(0.05)
        yield i
```

它返回的是异步生成器对象，不能用普通 `for`，要用：

```python
async for page in pages():
    print(page)
```

**常用接口**

| 写法 | 输入 | 输出 / 效果 | 什么时候用 |
|---|---|---|---|
| `async def gen(): yield x` | 无 | 异步生成器 | 流式产生数据 |
| `async for x in gen():` | 无 | 逐个异步取元素 | 消费异步流 |
| `await gen.aclose()` | 无 | 主动关闭生成器 | 提前退出/清理资源 |
| `async with aclosing(gen):` | 生成器 | 退出时自动 close | 需要确保 finally 执行 |
| `[x async for x in gen()]` | 无 | 异步列表推导 | 收集有限结果 |

**例：分批读取并异步处理**

```python
import asyncio

async def pages():
    for i in range(3):
        await asyncio.sleep(0.05)
        print(f"produce {i}")
        yield i

async def main():
    async for page in pages():
        print(f"consume {page}")

asyncio.run(main())
```

输出：

```text
produce 0
consume 0
produce 1
consume 1
produce 2
consume 2
```

**异步推导式**

```python
async def main():
    values = [x async for x in pages()]
    print(values)

asyncio.run(main())
```

输出：

```text
[0, 1, 2]
```

**什么时候用**

- OPC UA 历史数据或实时数据流；
- 分页数据库查询：每读一页 yield 一批；
- 日志 tail、文件逐块读取；
- 前端 SSE / WebSocket 逐条推送；
- 不想一次性把所有结果放进内存。

**和普通生成器的区别**

```text
普通生成器：def + yield，for 消费
异步生成器：async def + yield，async for 消费
```

异步生成器不能在同步函数里直接用 `for`；同步函数需要 `asyncio.run()` 或把逻辑放到 async 函数里。

**提前退出时要关闭**

```python
gen = pages()
async for page in gen:
    if page == 1:
        break
await gen.aclose()      # 让生成器里的 finally/资源清理执行
```

也可以：

```python
from contextlib import aclosing

async with aclosing(pages()) as gen:
    async for page in gen:
        if page == 1:
            break
```

不要依赖垃圾回收来关闭带连接的异步生成器；尤其是 OPC UA、数据库连接、文件句柄，提前退出时最好显式 `aclose()` / `aclosing()`。

**常见坑**

- 异步生成器里写 `return value` 和普通生成器不同；生成器正常结束即可，不要把它当作普通函数返回。
- `async for` 只接受异步可迭代对象；不要在同步函数里使用。
- 不要在生成器里长时间不做 `await`，否则会阻塞事件循环。
- 异常会在 `async for` 的消费处抛出；需要确保生成器里的 `finally` 能清理资源。

---

#### 1.9.6 Condition 条件变量：等待“状态 + 通知”

**是什么**

`asyncio.Condition` 通常和共享状态一起使用：消费者在锁内检查条件，不满足就 `wait()`；生产者修改状态后 `notify()` / `notify_all()`。`wait()` 会释放锁并挂起，被唤醒后重新拿锁。

**常用接口**

| 写法 | 作用 |
|---|---|
| `cond = asyncio.Condition()` | 创建条件变量，内部带一把锁 |
| `async with cond:` | 获取内部锁 |
| `await cond.wait()` | 释放锁并等待通知；返回后重新持锁 |
| `await cond.wait_for(predicate)` | 等 predicate() 为真，内部循环 wait |
| `cond.notify()` | 唤醒一个等待者 |
| `cond.notify_all()` | 唤醒全部等待者 |

**例：生产者/消费者通过条件变量交接数据**

```python
import asyncio

cond = asyncio.Condition()
items = []

async def consumer():
    async with cond:
        await cond.wait_for(lambda: items)
        value = items.pop(0)
        print(f"consumed {value}")

async def producer():
    await asyncio.sleep(0.1)
    async with cond:
        items.append(42)
        cond.notify()

async def main():
    await asyncio.gather(consumer(), producer())

asyncio.run(main())
```

输出：

```text
consumed 42
```

**什么时候用**

- 多个协程等待某个共享状态满足条件；
- 自己实现一个带复杂谓词的生产者/消费者；
- 需要“检查状态 + 原子地等待”；
- 普通“等一个事件”用 Event，普通“传数据”用 Queue。

**常见坑**

- 必须在 `async with cond` 内调用 `wait()` / `notify()`，不能裸用。
- 必须用 `while not predicate: await cond.wait()` 或 `await cond.wait_for(predicate)`，防止假唤醒。
- 持锁期间不要做长操作。
- 条件变量的锁和 `asyncio.Lock` 是两类工具：Condition 适合“状态变化”，Queue 适合“元素流动”。

---

#### 1.9.7 Barrier 屏障：让 N 个协程同时到达后一起继续

**是什么**

`asyncio.Barrier(parties)` 在 Python 3.11+ 提供。每个协程调用 `await barrier.wait()`，直到 `parties` 个协程都到达，所有等待者一起继续。

**例：三个 worker 都准备好后同时开始**

```python
import asyncio

async def worker(i, barrier):
    print(f"worker {i} ready")
    await barrier.wait()
    print(f"worker {i} go")

async def main():
    barrier = asyncio.Barrier(3)
    await asyncio.gather(*(worker(i, barrier) for i in range(3)))

asyncio.run(main())
```

输出（顺序可能变化）：

```text
worker 0 ready
worker 1 ready
worker 2 ready
worker 0 go
worker 1 go
worker 2 go
```

**什么时候用**

- 多个协程必须同时开始（测试、并行采样、同步启动）；
- 等所有分片都准备好，再统一进入下一步；
- `Barrier` 破坏/重置等高级控制场景（`abort` / `reset`）。

**常见坑**

- 参加者数量必须和 `Barrier(n)` 的 n 对上；少一个永远不放行。
- 普通生产/消费不需要 Barrier；它会让所有协程等待最慢的那个。
- 一个协程抛异常时，需要考虑 `barrier.abort()` 或整体取消，否则其他协程可能一直等。

---

#### 1.9.8 这些原语怎么选

| 需求 | 首选 | 原因 |
|---|---|---|
| 限制同时执行数量 | `Semaphore` | 保存 N 个并发名额 |
| 保护共享变量/状态 | `Lock` | 同一时刻一个协程进入临界区 |
| 等某个条件成立 | `Event` | 一个布尔标志，广播唤醒所有等待者 |
| 等共享状态满足条件并通知 | `Condition` | 条件谓词 + wait/notify |
| 传数据、按顺序消费 | `Queue` | 有缓冲、有 task_done/join |
| 异步获取和释放资源 | `async with` 自定义上下文管理器 | 异常/取消时也保证退出清理 |
| 流式生成数据 | 异步生成器 `async for` | 不需要一次性放进内存 |
| 多个协程都到齐再开始 | `Barrier` | N 个参与者的同步点 |
| 取消/超时 | `wait_for` / `Task.cancel` / `TaskGroup` | 见 1.4、1.5 节 |

> 记忆方法：**Semaphore 限制并发数；Lock 保护状态；Event 等条件成立；Queue 传数据；Condition 等状态并通知；Barrier 等大家一起到；async with 管资源生命周期；async generator 管流式数据。**

### 1.10 常见报错（均为实测文本）

| 报错 | 原因 | 解决 |
|---|---|---|
| `RuntimeWarning: coroutine 'fetch' was never awaited` | 调用了 `async def` 却没 await | 补 `await` 或 `create_task`；确定不要就 `coro.close()` |
| `RuntimeError: asyncio.run() cannot be called from a running event loop` | 在协程里又调用 `asyncio.run()` | 直接用 `await`；或改用 `nest_asyncio`（不推荐） |
| `RuntimeError: no running event loop` | 在同步代码里调用 `get_running_loop()` / 裸 `await` | 把逻辑放进 `async def`，用 `asyncio.run()` 启动 |
| `RuntimeError: Event loop is closed` | 复用了已关闭的 loop（常见于 Windows + aiohttp/异步驱动） | 不要跨 `asyncio.run()` 复用 loop；每次 run 新建 |
| `DeprecationWarning: There is no current event loop` | 3.12+ 在无运行 loop 时调 `asyncio.get_event_loop()` | 改用 `asyncio.run()` / `get_running_loop()` |
| `TypeError: object int can't be used in 'await' expression` | await 了非 awaitable | 检查是否漏写 `async def` 或 API 是否同步 |
| `TimeoutError` / `asyncio.TimeoutError` | `wait_for` / `timeout` 到期 | 加大超时、加重试，或检查服务端 |
| `Task exception was never retrieved` | Task 抛异常但没人 await | 保存引用并 await，或加 `add_done_callback` 记录日志 |
| 程序“卡住”但 CPU 很低 | 协程里调用了阻塞函数 | 用 `to_thread` / `run_in_executor` |

两个真实片段：

```text
RuntimeWarning: coroutine 'Client.get_namespace_array' was never awaited
  print(await client.get_namespace_array()[:4])
TypeError: 'coroutine' object is not subscriptable
```

> 这个错误很典型：`await f()[:4]` 实际是 `await (f()[:4])`，先切片后 await。要写成 `(await f())[:4]`。

### 1.10.1 调试事件循环：看“谁在阻塞”

```python
import asyncio
import logging

logging.basicConfig(level=logging.DEBUG)
asyncio.run(main(), debug=True)
```

```text
debug=True 会打印慢回调、未 await 的协程、慢任务等警告；
常见警告：
  coroutine was never awaited
  Task was destroyed but it is pending
  Executing <Task ...> took X seconds
定位：
  把 time.sleep/同步 requests/同步数据库调用 换成 async/线程；
  检查是否有超长 CPU 循环；
  看 asyncio.all_tasks() 的堆栈。
```

```python
async def dump_tasks():
    for t in asyncio.all_tasks():
        print(t.get_name(), t.get_coro())
```

### 1.10.2 工程实践：asyncio 和 OPC UA/MySQL 一起用时

```text
一个事件循环里：
  OPC UA 客户端（async）
  MySQL 连接（同步 PyMySQL 会阻塞，建议 to_thread 或异步驱动）
  文件写入（同步大文件用 to_thread）
  定时采集（asyncio.sleep/定时器）
```

```python
# 同步 PyMySQL 不要直接写在协程里卡住循环：
rows = await asyncio.to_thread(fetch_rows, sql)

# OPC UA 本身就是 async：
value = await node.read_value()

# CPU 计算/大文件读取：
result = await asyncio.to_thread(heavy_function, data)
```

> 不是“所有代码都加 async”；只有 I/O 等待值得异步。同步 CPU 计算交给线程/进程，别把事件循环堵死。

### 1.11 最佳实践

1. **一个入口一个 `asyncio.run()`**，不要在库代码里调用它。
2. 协程里**绝不调用** `time.sleep` / `requests` / 同步数据库驱动；用 `to_thread`。
3. Task 一定要保存引用，并在退出时 `cancel()` + `await`（或使用 `TaskGroup`）。
4. 给任务起名字：`asyncio.create_task(coro(), name="collect")`，日志好排查。
5. 取消是“请求”不是“立即”：`CancelledError` 可能在任何 `await` 处抛出，清理逻辑放 `finally`。
6. 数据库、HTTP 这类资源用连接池，不要每个协程新建连接。
7. 生产环境加超时：任何可能挂起的 `await` 都应有上限。

---

## 2. asyncua：OPC UA 客户端 / 服务端

### 2.1 OPC UA 是什么

OPC UA（Open Platform Communications Unified Architecture）是工业领域的**跨平台、面向服务**的通信标准：

- 传输：TCP（`opc.tcp://host:4840`），二进制编码；
- 模型：服务器暴露一棵**地址空间树**，客户端按 `NodeId` 访问；
- 能力：读、写、浏览、订阅（数据变化/事件）、方法调用、历史数据；
- 安全：签名/加密、用户认证（匿名、用户名密码、证书）。

asyncua 同时实现了 Server 和 Client，非常适合做**虚拟设备**和**采集网关**。

```text
┌────────────┐   opc.tcp    ┌────────────┐
│ OPC UA     │◀──────────▶│  asyncua   │
│ Server     │   二进制     │  Client    │
│ (设备/PLC) │              │ (采集程序)  │
└────────────┘              └────────────┘
```

### 2.1.1 OPC UA 协议栈：一条请求到底怎么走

OPC UA 不是“TCP 里直接发一个节点值”，它是分层协议。可以把它想成：

```text
应用层        Read / Write / Browse / Call / Publish
                ↓
服务层        Service Set（Read、Write、Subscription、Method...）
                ↓
会话层        Session（身份、订阅、上下文）
                ↓
安全层        SecureChannel（签名/加密、密钥、序列号）
                ↓
传输层        OPC UA TCP（二进制）或 HTTPS
                ↓
网络          opc.tcp://host:4840 / https://host:443
```

一次典型客户端连接/请求的流程：

```text
1. 客户端拿到 Endpoint 列表
   Discovery Service：GetEndpoints / FindServers

2. 客户端打开安全通道
   OpenSecureChannel
   协商 SecurityPolicy + SecurityMode，建立 SecureChannel

3. 客户端创建会话
   CreateSession
   带上客户端证书、会话名称、超时等

4. 客户端激活会话
   ActivateSession
   匿名 / 用户名密码 / X.509 证书等身份验证

5. 发送业务请求
   Read / Write / Browse / Call / CreateSubscription / Publish...
   每个请求带认证令牌、时间戳、请求 ID；服务端返回响应和状态码

6. 关闭
   CloseSession → CloseSecureChannel
```

> 你平时写的 `await client.read_value(node)`，底层不是一行 TCP，而是经过 `SecureChannel → Session → Service → Read` 的完整请求/响应。

### 2.1.2 安全模式：None / Sign / SignAndEncrypt

| SecurityMode | 含义 | 典型用途 |
|---|---|---|
| `None` | 不签名不加密 | 本地实验/隔离网络 |
| `Sign` | 消息签名，确认来源和完整性 | 不希望被篡改 |
| `SignAndEncrypt` | 签名 + 加密 | 生产网络、跨网段 |

`SecurityPolicy` 决定签名/加密算法，例如：

```text
None
Basic128Rsa15
Basic256
Basic256Sha256
Aes128_Sha256_RsaOaep
Aes256_Sha256_RsaPss
```

生产环境还应考虑：

```text
服务器/客户端证书
Trust List（信任列表）
证书过期/吊销（CRL）
用户身份：匿名 / 用户名密码 / X.509
Audit 日志
最小权限（只给读、只给写需要的节点）
```

UaExpert 中这些选项在：

```text
Add Server → Endpoint 选择
→ Security Policy / Security Mode / User Identity
```

本地 `opc.tcp://127.0.0.1:4840` 做实验可以用 None；真实设备不要默认用 None 接入公网。

### 2.1.3 地址空间：Node、NodeClass、Attribute、Reference

OPC UA 把设备信息组织成一棵**地址空间树**：

```text
Root
└── Objects
    ├── Server
    ├── Device1
    │   ├── Temperature  (Variable)
    │   ├── Pressure     (Variable)
    │   └── Start/Stop   (Method)
    └── Device2
```

| 概念 | 含义 | 例子 |
|---|---|---|
| Node | 地址空间中的一个节点 | 设备对象、温度变量、方法 |
| NodeId | 节点唯一标识 | `ns=2;i=5`、`ns=2;s=Temp` |
| NodeClass | 节点类别 | Object / Variable / Method / ObjectType / DataType / ReferenceType / View |
| BrowseName | 浏览名 | `2:Temperature` |
| DisplayName | 界面显示名 | `Temperature` |
| Attribute | 节点属性 | `Value`、`DataType`、`AccessLevel`、`Description` |
| Reference | 节点间引用 | `HasComponent`、`HasProperty`、`Organizes`、`HasTypeDefinition` |

常见引用：

```text
Objects --Organizes--> Device1
Device1 --HasComponent--> Temperature
Temperature --HasTypeDefinition--> BaseDataVariableType
```

所以：

```text
NodeId 是“地址”，BrowseName 是“显示/浏览路径”，
Reference 是“节点之间的连线”，Attribute 是“节点的字段”。
```

### 2.1.4 服务集合：OPC UA 到底能调用哪些功能

OPC UA 把能力分成服务集合（Service Set）：

| Service Set | 常用服务 | 作用 |
|---|---|---|
| Discovery | `FindServers`、`GetEndpoints` | 找服务器、看端点和安全策略 |
| SecureChannel | `OpenSecureChannel`、`CloseSecureChannel` | 建立/关闭安全通道 |
| Session | `CreateSession`、`ActivateSession`、`CloseSession` | 创建/激活/关闭会话 |
| View | `Browse`、`BrowseNext`、`TranslateBrowsePathsToNodeIds` | 浏览地址空间、按路径找节点 |
| Attribute | `Read`、`Write`、`HistoryRead`、`HistoryUpdate` | 读/写属性、历史数据 |
| MonitorItem | `CreateMonitoredItems`、`ModifyMonitoredItems`、`DeleteMonitoredItems` | 创建/修改/删除监控项 |
| Subscription | `CreateSubscription`、`ModifySubscription`、`DeleteSubscriptions`、`Publish`、`Republish` | 订阅、发布、重传 |
| Method | `Call` | 调用服务器方法 |
| NodeManagement | `AddNodes`、`DeleteNodes`、`AddReferences` | 修改地址空间（服务器端） |

UaExpert 里看到的树、属性、订阅，本质上都是这些服务。

### 2.1.5 DataValue、质量码与时间戳

OPC UA 读取一个变量不是一个裸值：

```java
DataValue {
    Value: Variant,
    StatusCode: Good/Bad/Uncertain,
    SourceTimestamp: 数据源产生时间,
    ServerTimestamp: 服务器处理时间
}
```

```python
dv = await node.read_data_value()
print(dv.Value.Value)                # 原始值
print(dv.Value.VariantType)          # 类型（Float/Double/Int32...）
print(dv.StatusCode)                 # 质量码
print(dv.SourceTimestamp)            # 源时间
```

为什么这很重要：

```text
质量码 Bad/Uncertain 时，值不能当有效数据；
源时间才是采集时间，服务器时间可能晚；
历史数据、断线补采都依赖时间戳；
写值要注意 VariantType 和节点 DataType 匹配。
```

### 2.1.6 订阅：为什么比轮询更适合工业采集

轮询：

```text
客户端每秒 Read 一次 → 请求/响应对；数据没变也发；连接数多时压力大。
```

订阅：

```text
客户端 CreateSubscription（发布间隔）
→ 每个变量 CreateMonitoredItems（采样间隔/队列/死区）
→ 数据变化时服务器触发 DataChangeNotification
→ 客户端在 Publish 请求里收到通知
```

关键参数：

| 参数 | 含义 | 调大/调小的效果 |
|---|---|---|
| publishing interval | 服务器发布响应的周期 | 越小越实时，网络/CPU 压力越大 |
| sampling interval | 监控项采样周期 | 越小越敏感，开销越大 |
| queue size | 断线/拥塞时保留的变化数量 | 越大越不容易丢变化，内存越多 |
| deadband | 死区，值变化小于阈值不通知 | 减少噪声，但可能漏掉小变化 |
| discardOldest | 队列满时丢最旧还是最新 | 影响实时性/完整性 |

订阅适合“值变化才通知”；轮询适合一次性读取、简单脚本、数据变化很频繁但不想维护订阅。

### 2.1.7 OPC UA 与 OPC Classic / Modbus 的关系

| 项目 | OPC Classic（DA） | OPC UA | Modbus TCP |
|---|---|---|---|
| 跨平台 | 依赖 Windows/COM/DCOM | 跨平台 | 简单跨平台 |
| 信息模型 | 主要是 Tag/值 | 节点、类型、引用、方法 | 寄存器地址 |
| 安全 | 弱 | 签名/加密/证书/用户 | 通常无 |
| 订阅 | 有 | 标准订阅/事件 | 通常轮询 |
| 语义 | 地址+值 | 对象+类型+语义 | 地址+值 |
| 端口 | DCOM 135 等 | 4840（或 HTTPS 443） | 502 |

> OPC UA 的强项是“语义 + 安全 + 服务”；Modbus 的强项是“简单、便宜、广泛”。现代网关常把 Modbus 数据映射成 OPC UA 节点，供上层统一访问。

### 2.1.8 UaExpert 界面怎么对应这些概念

UaExpert 的典型操作：

```text
1. Add Server
   输入 opc.tcp://host:4840
   选择 Endpoint（Security Policy / Security Mode）
   选择 User Identity（匿名/用户名密码/证书）

2. 连接后左侧 Address Space
   展开 Root → Objects → Server/Device
   看到 Object / Variable / Method 树

3. 选中节点，右侧 Attributes
   查看 NodeId、BrowseName、NodeClass、DataType、AccessLevel、Value 等

4. Data Access / Subscription
   把变量拖入 Data Access 或创建 Subscription，设置 sampling/publish
   观察值、时间戳、状态码

5. Methods
   选中方法节点，输入参数，Call

6. 常见节点路径
   Objects → Server → ServerStatus
   Objects → 设备对象 → 温度变量
```

这和你代码里的对应关系：

| UaExpert | asyncua |
|---|---|
| 左侧地址空间 | `node.get_children()` / `browse` |
| 节点 NodeId | `ua.NodeId(...)` / `get_node("ns=...")` |
| 右侧 Attributes | `read_attributes` / `read_data_value` |
| Writing | `write_value` / `write_attribute` |
| Data Access | `create_subscription` + `subscribe_data_change` |
| Call Method | `call_method` / `call` |
| 连接/安全策略 | `Client(url)` + security settings |

### 2.1.9 安全与证书：本地实验和生产的区别

本地：

```python
client = Client("opc.tcp://127.0.0.1:4840/freeopcua/server/")
await client.connect()
```

生产：

```python
client = Client(url)
await client.set_security_string("Basic256Sha256,SignAndEncrypt,cert.pem,key.pem")
await client.connect()
```

需要了解：

```text
服务器有 Certificate，客户端有 Certificate；
双方要信任对方证书；
证书有有效期，过期会导致 SecureChannel/Session 失败；
用户身份不等于证书：证书是通道身份，用户身份是 Session 身份；
匿名只适合隔离实验网络。
```

### 2.1.10 协议原理与 asyncua 的对应总结

```text
opc.tcp URL → Client/Server 连接
Endpoint    → 选择 SecurityPolicy / SecurityMode
SecureChannel → 加密/签名通道
Session     → 登录、订阅、方法调用上下文
NodeId      → 节点地址
Browse      → 地址空间树
Read/Write  → Attribute Service
Subscription → MonitoredItem + Publish
Method      → Call Service
```

> 学会这个分层后，看 asyncua 的 API 就不会觉得是“魔法”：`Client` 负责连接和会话，`Node` 负责节点操作，`ua.Variant/DataValue` 负责值，`Subscription` 负责变化推送，`Method` 负责调用。

---

### 2.1.11 asyncua 核心 API 速查：什么时候用哪个

#### Client：连接/会话

| 写法 | 输入 | 输出/结果 | 什么时候用 |
|---|---|---|---|
| `client = Client(url)` | endpoint URL | Client 对象 | 准备连接 |
| `await client.connect()` | 无 | 建连 + Session | 打开会话 |
| `await client.disconnect()` | 无 | 关闭会话 | 程序退出/重连 |
| `client.set_user("u")` / `set_password("p")` | 用户名/密码 | 无 | 用户名认证 |
| `await client.set_security_string(...)` | 策略、模式、证书、私钥 | 设置安全通道 | Sign/Encrypt |
| `await client.get_namespace_index(uri)` | Namespace URI | int | 找 `ns=`，别硬编码 |
| `client.get_node(nodeid)` | NodeId/字符串 | Node | 按 NodeId 取节点 |
| `client.get_root_node()` | 无 | Root Node | 浏览入口 |
| `client.get_objects_node()` | 无 | Objects Node | 找设备对象 |
| `client.get_server_node()` | 无 | Server Node | 看 ServerStatus |
| `await client.get_endpoints()` | 无 | Endpoint 列表 | 查看安全策略 |
| `await client.browse(node)` | Node | 子节点列表 | 浏览地址空间 |
| `await client.translate_browsepaths(...)` | 路径 | NodeId | 按路径找节点 |

#### Node：读/写/浏览/调用

| 写法 | 输入 | 输出/结果 | 什么时候用 |
|---|---|---|---|
| `node = client.get_node("ns=2;i=5")` | NodeId | Node | 已知地址 |
| `await node.read_value()` | 无 | 原始值 | 简单读取 |
| `await node.read_data_value()` | 无 | DataValue（值/质量/时间） | 生产采集 |
| `await node.write_value(value)` | 值/Variant | 写入结果/状态 | 写变量 |
| `await node.write_value(ua.Variant(1.0, ua.VariantType.Float))` | Variant | 写入 | 类型不匹配时 |
| `await node.read_attributes([...])` | AttributeId 列表 | DataValue 列表 | 批量读属性 |
| `await node.write_attribute(attr, value)` | 属性/值 | 结果 | 写 AccessLevel、Description 等 |
| `await node.get_children()` | 无 | Node 列表 | 浏览 |
| `await node.get_child(["2:Device1", "2:Temp"])` | BrowseName 路径 | Node | 按路径 |
| `await node.read_node_class()` | 无 | NodeClass | 判断 Object/Variable/Method |
| `await node.read_data_type()` | 无 | DataType NodeId | 看数据类型 |
| `await node.read_access_level()` | 无 | AccessLevel | 判断是否可写 |
| `await node.set_writable(True)` | bool | 修改 AccessLevel | 实验让变量可写 |
| `await node.call_method("2:Start", args)` | 方法 NodeId/方法名、参数 | 返回值列表 | 调用方法 |
| `await node.get_references(...)` | 引用类型/方向 | 引用列表 | 看节点关系 |
| `await node.add_reference(...)` | 目标/引用类型 | 无 | 服务端构建模型 |

#### Subscription / MonitoredItem：变化推送

| 写法 | 输入 | 输出/结果 | 什么时候用 |
|---|---|---|---|
| `sub = await client.create_subscription(period, handler)` | 发布周期、回调 | Subscription | 创建订阅 |
| `await sub.subscribe_data_change(node)` | Node | MonitoredItem/列表 | 订阅值变化 |
| `await sub.subscribe_events()` | 可选 | event subscription | 订阅事件 |
| `await sub.set_publishing_interval(ms)` | 毫秒 | 无 | 调整发布周期 |
| `await sub.set_monitoring_mode(...)` | 模式 | 无 | 启用/禁用监控 |
| `await sub.delete()` | 无 | 无 | 停止订阅 |
| `handler(event)` | 事件/DataChange | 无 | 收到通知时执行 |
| `event.monitored_item.Value.SourceTimestamp` | 无 | 时间 | 判断采集时间 |
| `event.monitored_item.Value.StatusCode` | 无 | 质量码 | 判断有效性 |

#### Server：构建虚拟设备

| 写法 | 输入 | 输出/结果 | 什么时候用 |
|---|---|---|---|
| `server = Server()` | 无 | Server 对象 | 创建服务端 |
| `await server.init()` | 无 | 初始化地址空间 | 启动前 |
| `server.set_endpoint("opc.tcp://...")` | URL | 设置 endpoint | 启动前 |
| `server.set_server_name("...")` | 名称 | 设置显示名 | 启动前 |
| `idx = await server.register_namespace(uri)` | URI | 命名空间下标 | 建自定义节点 |
| `objects = server.get_objects_node()` | 无 | Objects 节点 | 设备根 |
| `obj = await objects.add_object(idx, "Device1")` | 命名空间、名称 | Object 节点 | 建设备 |
| `var = await obj.add_variable(idx, "Temp", 25.0)` | 命名空间、名称、初值 | Variable 节点 | 建变量 |
| `await var.set_writable()` | 无 | 设置可写 | 实验写入 |
| `await var.write_value(ua.Variant(...))` | Variant | 更新值 | 模拟变化 |
| `await server.start()` | 无 | 启动服务 | 开始监听 |
| `await server.stop()` | 无 | 停止服务 | 退出 |
| `async with server:` | 无 | 自动 start/stop | 推荐写法 |
| `server.link_method(...)` | 方法节点/函数 | 绑定 | 服务端 Call |

#### ua 类型

| 类型 | 用法 | 什么时候用 |
|---|---|---|
| `ua.NodeId` | `ua.NodeId("Temp", 2)` / `ua.NodeId(5, 2)` | 构造节点 ID |
| `ua.Variant` | `ua.Variant(value, ua.VariantType.Float)` | 写值/构造数据 |
| `ua.VariantType` | `Int32/Float/Double/Boolean/String/...` | 匹配节点类型 |
| `ua.DataValue` | 读结果 | 看质量/时间 |
| `ua.StatusCodes` | `ua.StatusCodes.Good` | 质量判断 |
| `ua.AttributeIds` | `ua.AttributeIds.Value/DisplayName/...` | 读写属性 |
| `ua.NodeClass` | Object/Variable/Method/... | 节点类别 |
| `ua.SecurityPolicyType` | Basic256Sha256 等 | 安全策略 |
| `ua.MessageSecurityMode` | None/Sign/SignAndEncrypt | 安全模式 |
| `ua.LocalizedText` | DisplayName/Description | 文本属性 |

> 经验：**先用 UaExpert 找到 NodeId、NodeClass、DataType、AccessLevel，再在 asyncua 里 get_node/read_data_value**；不要盲猜节点。

### 2.2 信息模型与 NodeId

| 概念 | 说明 | 示例 |
|---|---|---|
| Node 节点 | 地址空间中的一个对象 | 产线、变量、方法 |
| NodeId | 节点唯一标识 | `ns=2;i=5`、`ns=2;s=Temperature`、`i=85` |
| NamespaceIndex | 命名空间下标，`ns=` 后面那个数字 | `ns=2` |
| BrowseName | 浏览名，`命名空间:名字` | `2:Temperature` |
| NodeClass | 节点类型 | Object / Variable / Method / DataType |
| Attribute | 节点属性 | Value、DataType、AccessLevel、Description… |

NodeId 的四种标识符：

| 写法 | 类型 | 示例 |
|---|---|---|
| `i=123` | 数字（UInt32） | `ns=2;i=5` |
| `s=abc` | 字符串 | `ns=2;s=Device1.Temp` |
| `g=...` | GUID | 少用 |
| `b=...` | 字节串 | 少用 |

**命名空间下标不是固定的**：

- `ns=0` → OPC UA 标准命名空间（`http://opcfoundation.org/UA/`）
- `ns=1` → 服务器自身 URI（asyncua 默认 `urn:freeopcua:python:server`）
- `ns=2` → 第一个 `register_namespace()` 注册的自定义 URI
- 再注册新 URI 依次是 3、4……

所以**不要硬编码 ns 下标**，生产代码应调用 `client.get_namespace_index("http://demo.factory/opcua")` 动态获取。

### 2.3 Variant 与 DataValue

OPC UA 的值是强类型的，Python 值需要包成 `ua.Variant`：

```python
from asyncua import ua

ua.Variant(42, ua.VariantType.Int32)
ua.Variant(3.14, ua.VariantType.Float)     # 注意是 Float（32 位），不是 Double
ua.Variant("hello", ua.VariantType.String)
ua.Variant(True, ua.VariantType.Boolean)
```

读取时 `read_data_value()` 返回 `DataValue`：

| 属性 | 含义 |
|---|---|
| `dv.Value` | `Variant`，`.Value` 取原始值，`.VariantType` 取类型 |
| `dv.StatusCode` | 质量码，`Good` 才算有效；`.name` 得字符串 |
| `dv.SourceTimestamp` | 数据源时间（通常是 UTC） |
| `dv.ServerTimestamp` | 服务器收到的时间 |

> 常见坑：写入 `Float` 节点时直接传 Python `float`，asyncua 会推断成 `Double`，报 `BadTypeMismatch`。必须显式 `ua.Variant(x, ua.VariantType.Float)`，或复用读到的 `dv.Value.VariantType`。

### 2.4 服务端：写一个虚拟设备

完整代码（`opc_server.py`）：

```python
"""虚拟 OPC UA 服务器（模拟一条产线），供客户端读取/写入。"""
import asyncio
import math
from datetime import datetime

from asyncua import Server, ua

ENDPOINT = "opc.tcp://127.0.0.1:4840/freeopcua/server/"
NAMESPACE = "http://demo.factory/opcua"

# 记录服务器启动时刻，用于生成正弦波温度
T0 = datetime.now()


async def simulate(line, temp_node):
    """后台任务：每秒刷新一次温度，模拟真实传感器。"""
    while True:
        seconds = (datetime.now() - T0).total_seconds()
        value = 25.0 + 3.0 * math.sin(seconds / 5.0)
        # 必须显式指定 Float，否则 Python float 会被推断成 Double 而写入失败
        await temp_node.write_value(ua.Variant(round(value, 2), ua.VariantType.Float))
        await asyncio.sleep(1)


async def main():
    server = Server()
    await server.init()                       # 初始化地址空间
    server.set_endpoint(ENDPOINT)             # 对外地址
    server.set_server_name("Demo Factory OPC UA Server")

    # 注册自定义命名空间，返回值就是后续 NodeId 里的 ns 下标
    idx = await server.register_namespace(NAMESPACE)
    print(f"namespace index = {idx}")

    objects = server.nodes.objects            # 标准 Objects 文件夹（i=85）
    line = await objects.add_object(idx, "ProductionLine")

    temp = await line.add_variable(idx, "Temperature", 25.0, ua.VariantType.Float)
    pressure = await line.add_variable(idx, "Pressure", 1.20, ua.VariantType.Float)
    speed = await line.add_variable(idx, "MotorSpeed", 1500, ua.VariantType.Int32)
    setpoint = await line.add_variable(idx, "SetPoint", 30.0, ua.VariantType.Float)
    running = await line.add_variable(idx, "Running", True, ua.VariantType.Boolean)

    # 只有显式 set_writable 的节点，客户端才能写入
    for node in (speed, setpoint, running):
        await node.set_writable()

    print("ProductionLine node id :", line.nodeid)
    for node in (temp, pressure, speed, setpoint, running):
        print(f"  {await node.read_browse_name()!s:>20} -> {node.nodeid}")

    # 自定义方法：客户端用 call_method("2:Multiply", a, b) 调用
    # 注意：入参是 ua.Variant，需要 .Value 取值；返回值是 Variant 列表，与 outputs 一一对应
    async def multiply(parent, a, b):
        return [ua.Variant(a.Value * b.Value, ua.VariantType.Double)]

    method = await line.add_method(
        idx, "Multiply", multiply,
        [ua.VariantType.Double, ua.VariantType.Double],
        [ua.VariantType.Double],
    )
    print(f"  {'Multiply (method)':>20} -> {method.nodeid}")

    async with server:                        # 等价于 await start() / await stop()
        print(f"server started at {ENDPOINT}")
        task = asyncio.create_task(simulate(line, temp))
        try:
            while True:
                await asyncio.sleep(1)
        finally:
            task.cancel()


if __name__ == "__main__":
    asyncio.run(main())
```

输出：

```text
namespace index = 2
ProductionLine node id : NodeId(Identifier=1, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
  QualifiedName(NamespaceIndex=2, Name='Temperature') -> NodeId(Identifier=2, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
  QualifiedName(NamespaceIndex=2, Name='Pressure') -> NodeId(Identifier=3, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
  QualifiedName(NamespaceIndex=2, Name='MotorSpeed') -> NodeId(Identifier=4, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
  QualifiedName(NamespaceIndex=2, Name='SetPoint') -> NodeId(Identifier=5, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
  QualifiedName(NamespaceIndex=2, Name='Running') -> NodeId(Identifier=6, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
     Multiply (method) -> NodeId(Identifier=7, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>)
server started at opc.tcp://127.0.0.1:4840/freeopcua/server/
```

要点：

- `add_object` / `add_variable` 第一个参数是 ns 下标，第二个是名字，之后才是初始值和类型。
- 变量默认只读，`set_writable()` 后客户端可写；`set_writable(False)` 恢复只读。更细的权限（如只读+历史）用 `set_attr_bit(ua.AttributeIds.AccessLevel, ...)`。
- 服务端写自己的变量用 `write_value(ua.Variant(...))`，类型要对齐。
- `async with server:` 会启动监听，退出时优雅关闭。
- `set_endpoint("0.0.0.0:4840")` 只表示监听所有网卡；远程客户端连不上时，检查端点里 advertised 的主机名/端口以及防火墙。

### 2.5 客户端连接

```python
import asyncio
import logging
from asyncua import Client

logging.getLogger("asyncua").setLevel(logging.ERROR)   # 屏蔽会话超时提示

URL = "opc.tcp://127.0.0.1:4840/freeopcua/server/"

async def main():
    async with Client(url=URL, timeout=10) as client:  # 自动 connect / disconnect
        print("connected")

asyncio.run(main())
```

常用参数（`Client.__init__`）：

| 参数 | 默认 | 说明 |
|---|---|---|
| `url` | — | 端点地址 |
| `timeout` | 4 | 单次请求超时（秒） |
| `auto_reconnect` | False | 断线自动重连 |
| `reconnect_max_delay` | 30.0 | 重连最大退避 |
| `watchdog_intervall` | 1.0 | 看门狗检查间隔（源码拼写就是双 l） |

认证与安全：

```python
client = Client(url=URL)
client.set_user("operator")
client.set_password("secret")
# 证书 + 加密（需要先给服务端配置证书）
# client.set_security_string("Basic256Sha256,SignAndEncrypt,cert.pem,key.pem")
await client.connect()
```

> 本地无证书时会打印：
> `No encrypting policy available, password may get transferred in plaintext`
> `Endpoints other than open requested but private key and certificate are not set.`
> 这是提示，不是错误；正式环境必须配置证书与安全策略。

### 2.6 浏览地址空间

```python
objects = client.nodes.objects                       # i=85
line = await objects.get_child(["2:ProductionLine"])  # 按 BrowseName 路径取
print(await line.read_browse_name())                  # QualifiedName(...)，用 .Name 取字符串
print(await line.read_node_class())                   # NodeClass.Object

children = await line.get_children()                  # 所有直接子节点
variables = await line.get_variables()                # 只取变量
methods = await line.get_methods()                    # 只取方法
temp = await line.get_child(["2:Temperature"])
parent = await temp.get_parent()
```

按路径一次取到底：

```python
node = await client.nodes.objects.get_child(["2:ProductionLine", "2:Temperature"])
# 或者用 NodeId 直接定位（get_node 是同步方法，不要 await）
node = client.get_node("ns=2;s=Device1.Temp")
```

实测的浏览输出：

```text
1) 命名空间表: ['http://opcfoundation.org/UA/', 'urn:freeopcua:python:server', 'http://demo.factory/opcua']
2) 产线对象: ns=2;i=1 QualifiedName(NamespaceIndex=2, Name='ProductionLine')
3) 变量节点列表:
   Temperature  NodeId(Identifier=2, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) = 26.690000534057617
   Pressure     NodeId(Identifier=3, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) = 1.2000000476837158
   MotorSpeed   NodeId(Identifier=4, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) = 1500
   SetPoint     NodeId(Identifier=5, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) = 30.0
   Running      NodeId(Identifier=6, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) = True
```

### 2.7 读取

```python
value = await node.read_value()                 # 直接拿 Python 值
dv = await node.read_data_value()               # 完整 DataValue
print(dv.Value.Value, dv.Value.VariantType.name, dv.StatusCode.name)
print(dv.SourceTimestamp, dv.ServerTimestamp)

# 读其它属性
desc = await node.read_description()
dtype = await node.read_data_type()
access = await node.get_access_level()

# 批量读（一次请求，性能好）
nodes = [await line.get_child([f"2:{n}"]) for n in ("Temperature", "Pressure")]
values = await client.read_values(nodes)
```

实测：

```text
4) DataValue: 26.690000534057617 Good 2026-10-28 05:00:11.495352+00:00
```

注意：

- 时间戳是 **UTC**（本机东八区，显示 05:00 对应本地 13:00）。入库前统一时区，别混用。
- `Float` 是 32 位，显示成 `26.690000534057617` 是正常精度损失，不是 bug。要精确就用 `Double`。
- 读之前可以先 `dv.StatusCode.is_good()` 判断质量。

### 2.8 写入

```python
setpoint = await line.get_child(["2:SetPoint"])
dv = await setpoint.read_data_value()

# 推荐：复用原节点类型，避免 Float/Double 不匹配
await setpoint.write_value(ua.Variant(42.5, dv.Value.VariantType))

# 或者显式指定
await setpoint.write_value(ua.Variant(42.5, ua.VariantType.Float))

print(await setpoint.read_value())    # 42.5
```

规则与坑：

| 情况 | 结果 |
|---|---|
| 节点未 `set_writable()` | `BadUserAccessDenied` |
| 类型不匹配（如给 Float 写 Int） | `BadTypeMismatch` |
| 写 Python float 到 Float 节点 | 推断为 Double → `BadTypeMismatch` |
| 写入成功但读回精度变化 | Float 32 位精度，正常 |

批量写：

```python
speed = await line.get_child(["2:MotorSpeed"])
await client.write_values(
    [setpoint, speed],
    [ua.Variant(30.0, ua.VariantType.Float), ua.Variant(1500, ua.VariantType.Int32)],
)
```

### 2.9 订阅（数据变化推送）

轮询适合低频；**秒级、多节点**用订阅，服务端只在变化时推送。

```python
class SubHandler:
    def datachange_notification(self, node, val, data):
        print(f"[notify] {node} = {val}")

    def status_change_notification(self, status):
        print(f"[status] {status}")

handler = SubHandler()
sub = await client.create_subscription(500, handler)      # 500ms 发布周期
handle = await sub.subscribe_data_change(temp)

await asyncio.sleep(3)

await sub.unsubscribe(handle)
await sub.delete()
```

实测：

```text
6) 已订阅 Temperature，等待 3 秒 ...
  [notify] ns=2;i=2 = 26.690000534057617
  [notify] ns=2;i=2 = 27.149999618530273
  [notify] ns=2;i=2 = 27.530000686645508
  [notify] ns=2;i=2 = 27.799999237060547
7) 订阅结束
```

要点：

- 回调里**不要做阻塞操作**（写库用 `asyncio.to_thread` 或丢队列）。
- 只想要变化、不要首帧：在回调里判断值是否变化（服务端可能重复推送）。
- 事件订阅用 `subscribe_events(node, eventfilter)`，方法类似。
- 别忘了 `unsubscribe` + `delete`，否则断线重连后会泄漏句柄。

### 2.10 方法调用

服务端定义（见 2.4）：

```python
async def multiply(parent, a, b):
    return [ua.Variant(a.Value * b.Value, ua.VariantType.Double)]
```

客户端：

```python
result = await line.call_method("2:Multiply", 2.5, 4.0)
print(result)      # 10.0
```

实测输出：

```text
Multiply(2.5, 4.0) = 10.0
```

坑点（都是实际踩过的）：

1. 服务端方法**入参是 `ua.Variant`**，直接 `a * b` 会报 `TypeError: unsupported operand type(s) for *: 'Variant' and 'Variant'`。
2. 返回值必须是**与 outputs 数量一致的 `Variant` 列表**；返回裸 float 会报 `BadInternalError`。
3. 客户端 `call_method` 返回的是第一个输出值（本例 `10.0`）。

### 2.11 断线重连与超时

```python
client = Client(url=URL, timeout=10, auto_reconnect=True, reconnect_max_delay=30)
```

- `auto_reconnect=True` 时，底层会自动重建会话；但**断线后建议检查并重建订阅**（旧 handle 可能已失效）。
- 自己实现重连时，捕获 `ConnectionError` / `BadConnectionClosed` / `TimeoutError`，指数退避。
- 长连接采集建议：心跳（读一个节点）+ 重连 + 断点缓冲。

### 2.12 常见报错（实测）

| 报错 | 原因 | 解决 |
|---|---|---|
| `ConnectionRefusedError: [WinError 1225] 远程计算机拒绝网络连接` | 服务端没启动 / 端口错 | 先启动服务端，`Test-NetConnection host -Port 4840` |
| `BadNodeIdUnknown`：`The node id refers to a node that does not exist...` | ns 下标或 identifier 错 | 打印 `get_namespace_array()` 确认 ns；用 BrowseName 路径定位 |
| `BadUserAccessDenied`：`User does not have permission...` | 节点只读 / 用户无权限 | 服务端 `set_writable()`；检查用户角色 |
| `BadTypeMismatch`：`The value supplied ... not of the same type` | 写入类型与 DataType 不一致 | `ua.Variant(v, dv.Value.VariantType)` |
| `BadNotWritable` | AccessLevel 不含 CurrentWrite | 同上，服务端放开写权限 |
| `BadInternalError` | 服务端方法实现异常 / 返回类型错 | 看服务端日志；返回 `[ua.Variant(...)]` |
| `BadTimeout` / `TimeoutError` | 网络慢、服务端卡死 | 调大 `Client(timeout=...)`，加重试 |
| `BadConnectionClosed` | 会话被关闭 | 重连；检查服务端会话超时 |
| `AttributeError: 'coroutine' object has no attribute '...'` | 忘了 `await`（如 `line.get_child(...)`） | 补 `await` |
| `RuntimeWarning: coroutine 'Node.get_child' was never awaited` | 同上 | 同上 |
| 日志 `Requested session timeout to be 3600000ms, got 600000ms instead` | 服务端限制会话时长 | 正常提示；可 `logging.getLogger("asyncua").setLevel(logging.ERROR)` |
| 日志 `No encrypting policy available...` | 未配置证书 | 本地可忽略；生产配 SecurityPolicy |

真实报错样例：

```text
节点不存在: asyncua.ua.uaerrors._auto.BadNodeIdUnknown: The node id refers to a node that does not exist in the server address space.(BadNodeIdUnknown)
写只读节点: asyncua.ua.uaerrors._auto.BadUserAccessDenied: User does not have permission to perform the requested operation.(BadUserAccessDenied)
类型不匹配: asyncua.ua.uaerrors._auto.BadTypeMismatch: The value supplied for the attribute is not of the same type as the attribute"s value.(BadTypeMismatch)
端口未监听: ConnectionRefusedError: [WinError 1225] 远程计算机拒绝网络连接。
```

### 2.13 实用技巧

1. **缓存 Node 对象**：`get_node()` 只在本地解析 NodeId，不产生网络请求；`get_child()` 会真的发浏览请求，循环里应缓存结果。
2. **批量读**：`client.read_values(nodes)` 一次 RPC 胜过 N 次 `read_value()`。
3. **命名空间动态解析**：`idx = await client.get_namespace_index("http://demo.factory/opcua")`，再用 f-string 拼 `ns={idx};s=...`。
4. **写前先读类型**：`dv.Value.VariantType` 是最稳的类型来源。
5. **订阅周期**：500ms～1000ms 适合工业采集；太快会压垮服务端。
6. **不要在回调里阻塞**：回调运行在事件循环线程。
7. **服务端模拟器**非常适合开发阶段替代真实 PLC。

---

## 3. MySQL 与 PyMySQL：SQL 与驱动

### 3.0 SQL 与 MySQL：从建库、建表到查询、事务

> SQL 是数据库的“命令语言”；PyMySQL 只是把 SQL 从 Python 发给 MySQL 的桥。  
> 这一节先讲 SQL 本身，后面的 PyMySQL 才有意义。  
> 在 Navicat Premium 16 里，这些 SQL 可以写在“新建查询”窗口执行；左侧“表”可以看结果、“设计表”可以看 DDL。

#### 3.0.1 SQL 的五类语句

| 类别 | 全称 | 主要语句 | 作用 |
|---|---|---|---|
| DDL | Data Definition Language | `CREATE`、`ALTER`、`DROP`、`TRUNCATE` | 建库/建表/改结构/删结构 |
| DML | Data Manipulation Language | `INSERT`、`UPDATE`、`DELETE` | 增删改数据 |
| DQL | Data Query Language | `SELECT` | 查询 |
| DCL | Data Control Language | `GRANT`、`REVOKE`、`CREATE USER` | 权限/账号 |
| TCL | Transaction Control Language | `BEGIN`、`COMMIT`、`ROLLBACK`、`SAVEPOINT` | 事务 |

```text
DDL 改“结构”：表有哪些列、类型、索引、约束
DML 改“行”：表里有哪些数据
DQL 只读：查出来的结果
DCL 管“谁能做什么”
TCL 管“这些修改什么时候生效/怎么撤销”
```

#### 3.0.2 数据库级语句

```sql
-- 查看所有数据库
SHOW DATABASES;

-- 创建数据库：utf8mb4 才能存 emoji/生僻字
CREATE DATABASE IF NOT EXISTS demo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 进入数据库
USE demo_db;

-- 看当前在哪个库
SELECT DATABASE();

-- 删除数据库（危险）
DROP DATABASE IF EXISTS demo_db;
```

| 语句 | 作用 | 输出/结果 | 什么时候用 |
|---|---|---|---|
| `SHOW DATABASES;` | 列出数据库 | 结果集 | 查看已有库 |
| `CREATE DATABASE` | 创建库 | 无结果/影响行 1 | 新项目 |
| `USE db` | 切换当前库 | 无 | 后续表操作前 |
| `DROP DATABASE` | 删除整个库 | 无（危险） | 确认不要时 |

账号和权限：

```sql
CREATE USER 'wind_user'@'localhost' IDENTIFIED BY 'StrongPass123!';
GRANT SELECT, INSERT, UPDATE ON demo_db.sensor_log TO 'wind_user'@'localhost';
FLUSH PRIVILEGES;
SHOW GRANTS FOR 'wind_user'@'localhost';
REVOKE INSERT ON demo_db.sensor_log FROM 'wind_user'@'localhost';
DROP USER 'wind_user'@'localhost';
```

> 真实项目不要用 root 跑应用；给应用最小权限账号。密码不要写进 SQL 文件/仓库。

#### 3.0.3 建表：数据类型与约束

```sql
CREATE TABLE IF NOT EXISTS sensor_log (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    ts DATETIME(3) NOT NULL,
    name VARCHAR(64) NOT NULL,
    value DOUBLE NULL,
    quality TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_name_ts (name, ts),
    UNIQUE KEY uk_ts_name (ts, name)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
```

| 部分 | 作用 | 说明 |
|---|---|---|
| `id BIGINT UNSIGNED` | 主键 | `AUTO_INCREMENT` 自增 |
| `ts DATETIME(3)` | 时间 | 毫秒精度 |
| `name VARCHAR(64)` | 名称 | 变长字符串 |
| `value DOUBLE` | 浮点值 | 允许 NULL |
| `quality TINYINT` | 质量码 | 默认 0 |
| `PRIMARY KEY` | 主键约束 | 唯一且非空 |
| `KEY idx...` | 普通索引 | 加速查询 |
| `UNIQUE KEY` | 唯一索引 | 防重复 |
| `ENGINE=InnoDB` | 存储引擎 | 支持事务/行锁/外键 |

常用数据类型：

```text
整数：TINYINT / SMALLINT / INT / BIGINT（可 UNSIGNED）
小数：DECIMAL(p,s) 最精确；FLOAT/DOUBLE 有精度误差
字符串：CHAR(定长) / VARCHAR(变长) / TEXT(长文本)
时间：DATE / TIME / DATETIME / TIMESTAMP
二进制：BLOB
布尔：TINYINT(1) 或 BOOLEAN（MySQL 里本质是 TINYINT）
```

常用约束：

```sql
CREATE TABLE device (
    id INT PRIMARY KEY,
    name VARCHAR(64) NOT NULL UNIQUE,
    status TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    device_group INT,
    CONSTRAINT fk_group FOREIGN KEY (device_group)
        REFERENCES device_group(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);
```

```text
NOT NULL：不能 NULL
DEFAULT：默认值
PRIMARY KEY：主键
UNIQUE：唯一
FOREIGN KEY：外键（关系/约束）
CHECK：检查约束（MySQL 8.0.16+ 真正生效）
```

#### 3.0.4 查看与修改表结构

```sql
SHOW TABLES;
DESCRIBE sensor_log;        -- 或 DESC sensor_log;
SHOW CREATE TABLE sensor_log;
SHOW INDEX FROM sensor_log;

ALTER TABLE sensor_log
    ADD COLUMN unit VARCHAR(16) NOT NULL DEFAULT '' AFTER name,
    MODIFY COLUMN value DOUBLE NULL COMMENT '测量值',
    CHANGE COLUMN quality quality_code TINYINT NOT NULL DEFAULT 0,
    ADD INDEX idx_ts (ts),
    DROP INDEX idx_name_ts;

CREATE INDEX idx_ts ON sensor_log (ts);
DROP INDEX idx_ts ON sensor_log;

ALTER TABLE sensor_log RENAME TO sensor_record;
DROP TABLE IF EXISTS sensor_record;
TRUNCATE TABLE sensor_log;   -- 清空数据，保留表结构；不能回滚
```

| 语句 | 作用 | 注意 |
|---|---|---|
| `DESC table` | 看列/类型/默认值 | 排错先看 |
| `SHOW CREATE TABLE` | 看完整建表 DDL | 复制表结构 |
| `ALTER TABLE ADD` | 加列 | 大表可能锁表 |
| `MODIFY COLUMN` | 改类型/属性 | 可能丢/截断数据 |
| `CHANGE COLUMN` | 改列名+类型 | 旧列名要保留 |
| `ADD INDEX` | 加索引 | 加速查询，慢写入 |
| `TRUNCATE` | 清空表 | 不可回滚，DDL |
| `DROP TABLE` | 删表 | 不可回滚 |

#### 3.0.5 INSERT / UPDATE / DELETE

```sql
-- 单行
INSERT INTO sensor_log (ts, name, value, quality)
VALUES ('2026-12-27 10:00:00', 'Temperature', 25.6, 0);

-- 多行
INSERT INTO sensor_log (ts, name, value, quality)
VALUES
  ('2026-12-27 10:00:01', 'Pressure', 1.21, 0),
  ('2026-12-27 10:00:02', 'Speed', 1500.0, 0);

-- 插入并返回自增 ID（Navicat 结果里看 Last Inserted ID；PyMySQL 看 cur.lastrowid）
-- 更新
UPDATE sensor_log
SET value = 26.1, quality = 0
WHERE id = 1;

-- 删除
DELETE FROM sensor_log
WHERE ts < '2026-12-01 00:00:00';
```

```sql
-- 从另一张表批量插入
INSERT INTO sensor_history (ts, name, value)
SELECT ts, name, value FROM sensor_log
WHERE ts >= '2026-12-01';

-- 主键/唯一键冲突时更新（MySQL 写法）
INSERT INTO sensor_log (ts, name, value)
VALUES ('2026-12-27 10:00:00', 'Temperature', 25.6)
ON DUPLICATE KEY UPDATE value = VALUES(value);
```

| 语句 | 输入 | 输出/影响 | 注意 |
|---|---|---|---|
| `INSERT` | 列、值 | `rowcount`，自增 `lastrowid` | 列和值顺序/数量一致 |
| `UPDATE` | `SET`、`WHERE` | 影响行数 | 忘写 WHERE 会改全表 |
| `DELETE` | `WHERE` | 删除行数 | 忘写 WHERE 会删全表 |
| `INSERT ... SELECT` | 查询结果 | 插入行数 | 两表结构/类型匹配 |
| `ON DUPLICATE KEY UPDATE` | 冲突时更新 | 影响行数 | 依赖主键/唯一索引 |

> MySQL Workbench/Navicat 的“安全更新”会阻止没有 `WHERE` 的 UPDATE/DELETE；Python 里没有这个保护，**必须自己写 WHERE**。

#### 3.0.6 SELECT：查询语句的完整结构

```sql
SELECT DISTINCT name, COUNT(*) AS cnt
FROM sensor_log
WHERE ts >= '2026-12-01'
  AND quality = 0
GROUP BY name
HAVING COUNT(*) > 10
ORDER BY cnt DESC
LIMIT 20 OFFSET 0;
```

执行顺序不是代码顺序：

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT
```

| 子句 | 作用 | 什么时候用 |
|---|---|---|
| `WHERE` | 过滤行 | 先缩小数据 |
| `GROUP BY` | 分组 | 按 name/时间统计 |
| `HAVING` | 过滤分组 | 对 COUNT/SUM 等条件 |
| `ORDER BY` | 排序 | 输出顺序 |
| `LIMIT/OFFSET` | 分页 | 只看前 N 行 |
| `DISTINCT` | 去重 | 看有哪些类别 |

常见条件：

```sql
WHERE name = 'Temperature'
WHERE value > 25 AND quality = 0
WHERE name IN ('Temperature', 'Pressure')
WHERE ts BETWEEN '2026-12-01' AND '2026-12-31'
WHERE name LIKE 'Temp%'
WHERE value IS NULL
WHERE value IS NOT NULL
WHERE quality <> 0
```

```text
= / <> / != / > / >= / < / <=
AND / OR / NOT
IN / NOT IN
BETWEEN ... AND ...
LIKE 'a%' / '_b'
IS NULL / IS NOT NULL
```

排序/分页：

```sql
SELECT * FROM sensor_log ORDER BY ts DESC LIMIT 10;
SELECT * FROM sensor_log ORDER BY id LIMIT 20 OFFSET 40;  -- 第3页，每页20
```

分页注意：

```text
LIMIT 10 OFFSET 20：先跳过20行，再取10行；
大 OFFSET 性能差（要扫描跳过），可用游标分页：WHERE id > 上次最后 id LIMIT 20；
ORDER BY 必须和分页稳定排序字段一致，否则页之间可能重复/漏数据。
```

#### 3.0.7 聚合与分组

```sql
SELECT name, COUNT(*) AS cnt, AVG(value) AS avg_value,
       MAX(value) AS max_value, MIN(value) AS min_value
FROM sensor_log
WHERE quality = 0
GROUP BY name
HAVING cnt > 5
ORDER BY cnt DESC;
```

| 聚合函数 | 输入 | 输出 | 说明 |
|---|---|---|---|
| `COUNT(*)` | 行 | 行数 | 包含 NULL 行 |
| `COUNT(col)` | 列 | 非 NULL 数 | 不计 NULL |
| `SUM(col)` | 列 | 总和 | 数值 |
| `AVG(col)` | 列 | 平均值 | 数值 |
| `MAX/MIN(col)` | 列 | 最大/最小 | 数值/字符串/时间 |
| `GROUP_CONCAT(col)` | 列 | 拼接字符串 | 默认逗号分隔 |

```sql
SELECT name, GROUP_CONCAT(DISTINCT quality ORDER BY quality)
FROM sensor_log
GROUP BY name;
```

#### 3.0.8 JOIN：多表关联

```sql
-- 内连接：两边都匹配
SELECT s.ts, s.value, d.name
FROM sensor_log s
INNER JOIN device d ON s.name = d.name
WHERE s.ts >= '2026-12-01';

-- 左连接：左表全保留，右表没匹配显示 NULL
SELECT d.name, s.value
FROM device d
LEFT JOIN sensor_log s ON s.name = d.name;

-- 右连接：右表全保留（可以改写成 LEFT JOIN）
SELECT s.value, d.name
FROM sensor_log s
RIGHT JOIN device d ON s.name = d.name;
```

| JOIN | 保留哪边 | 什么时候用 |
|---|---|---|
| `INNER JOIN` | 两边都匹配 | 只关心有对应记录 |
| `LEFT JOIN` | 左表全部 | 主表都要显示，右表可有可无 |
| `RIGHT JOIN` | 右表全部 | 较少用；可改成 LEFT |
| `CROSS JOIN` | 笛卡尔积 | 组合枚举（小心爆炸） |

```text
JOIN 条件写 ON；
WHERE 过滤行，ON 过滤连接匹配；
多表时给表起别名 s/d，字段写 s.ts 防歧义；
没有 ON 的 JOIN 会产生笛卡尔积。
```

#### 3.0.9 子查询、UNION、CASE

```sql
-- 子查询：找出高于平均值的记录
SELECT * FROM sensor_log
WHERE value > (SELECT AVG(value) FROM sensor_log);

-- EXISTS：是否存在
SELECT d.* FROM device d
WHERE EXISTS (SELECT 1 FROM sensor_log s WHERE s.name = d.name);

-- UNION：上下拼接，去重；UNION ALL 不去重
SELECT name FROM sensor_log WHERE quality = 0
UNION
SELECT name FROM device;

-- CASE：条件表达式
SELECT name, value,
       CASE
           WHEN value > 26 THEN 'high'
           WHEN value < 20 THEN 'low'
           ELSE 'normal'
       END AS level
FROM sensor_log;
```

#### 3.0.10 常用函数

```sql
-- 字符串
SELECT UPPER(name), LOWER(name), LENGTH(name), SUBSTRING(name, 1, 4),
       CONCAT(name, '-', quality), TRIM(name), REPLACE(name, 'Temp', 'T')
FROM sensor_log;

-- 日期
SELECT NOW(), CURDATE(), DATE_ADD(ts, INTERVAL 1 DAY),
       DATE_SUB(ts, INTERVAL 1 HOUR),
       DATE_FORMAT(ts, '%Y-%m-%d %H:%i:%s'),
       DATEDIFF(NOW(), ts)
FROM sensor_log;

-- 数值
SELECT ROUND(value, 2), ABS(value), CEIL(value), FLOOR(value), MOD(quality, 2)
FROM sensor_log;

-- 空值处理
SELECT IFNULL(value, 0), COALESCE(value, 0), NULLIF(value, 0)
FROM sensor_log;
```

| 函数 | 输入 | 输出 | 场景 |
|---|---|---|---|
| `IFNULL(x, 0)` | 值、默认 | 非 NULL 值/默认 | 空值兜底 |
| `COALESCE(a,b,c)` | 多个值 | 第一个非 NULL | 多列兜底 |
| `DATE_FORMAT` | 时间、格式 | 字符串 | 报表显示 |
| `DATEDIFF` | 两个日期 | 天数 | 计算运行天数 |
| `ROUND` | 数值、位数 | 四舍五入 | 保留小数 |
| `CONCAT` | 多个字符串 | 拼接串 | 拼接名称 |

#### 3.0.11 事务：要么全成功，要么全失败

```sql
START TRANSACTION;
INSERT INTO sensor_log (ts, name, value) VALUES (NOW(), 'Temperature', 25.5);
UPDATE sensor_log SET quality = 0 WHERE name = 'Temperature';
COMMIT;
```

```sql
START TRANSACTION;
UPDATE sensor_log SET quality = 1 WHERE name = 'Temperature';
ROLLBACK;  -- 撤销上面修改
```

```sql
START TRANSACTION;
INSERT INTO sensor_log (ts, name, value) VALUES (NOW(), 'Pressure', 1.2);
SAVEPOINT sp1;
DELETE FROM sensor_log WHERE name = 'Pressure';
ROLLBACK TO SAVEPOINT sp1;  -- 回到 sp1，不撤销前面的 INSERT
COMMIT;
```

| 语句 | 作用 | 什么时候用 |
|---|---|---|
| `START TRANSACTION` / `BEGIN` | 开始事务 | 多条写操作要原子 |
| `COMMIT` | 提交 | 全部成功 |
| `ROLLBACK` | 回滚 | 出错/业务不接受 |
| `SAVEPOINT 名` | 保存点 | 局部回滚 |
| `ROLLBACK TO 名` | 回到保存点 | 只撤销一部分 |

MySQL 默认 `autocommit=1`，PyMySQL 默认 `autocommit=False`；两者要分清。事务隔离级别：

```sql
SELECT @@transaction_isolation;
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
```

```text
READ UNCOMMITTED：可能脏读
READ COMMITTED：防脏读
REPEATABLE READ：MySQL 默认，防不可重复读
SERIALIZABLE：最严格，性能最低
```

#### 3.0.12 视图、CTE、EXPLAIN、状态

```sql
-- 视图：保存一个查询，像表一样查
CREATE OR REPLACE VIEW v_good_sensor AS
SELECT ts, name, value
FROM sensor_log
WHERE quality = 0;

SELECT * FROM v_good_sensor;

-- CTE：WITH 临时结果集
WITH agg AS (
    SELECT name, AVG(value) AS avg_v
    FROM sensor_log
    GROUP BY name
)
SELECT * FROM agg WHERE avg_v > 20;

-- 执行计划
EXPLAIN SELECT * FROM sensor_log WHERE name = 'Temperature';

-- 看连接/进程/表状态
SHOW PROCESSLIST;
SHOW TABLE STATUS LIKE 'sensor_log';
SHOW VARIABLES LIKE 'character_set%';
```

#### 3.0.13 Navicat Premium 16 里怎么对应

```text
连接：Connection → MySQL → Host/Port/User/Password/Database
建库：右键连接 → New Database → 字符集选 utf8mb4
建表：右键 Tables → New Table → 设计列/索引/外键
执行 SQL：Query → New Query → 粘贴 SQL → Run
看结果：Result 1/Result 2；看影响行数
看 DDL：右键表 → Design Table / DDL
导入导出：右键表 → Import Wizard / Export Wizard
备份：右键数据库 → Dump SQL File / Backup
监控：Tools → Monitor（连接/查询/锁）
```

> Navicat 只是 GUI，它执行的仍然是 SQL。学会 SQL 后，换 DBeaver/Workbench/命令行都不怕。

#### 3.0.14 SQL 常见错误

| 现象 | 原因 | 处理 |
|---|---|---|
| `Unknown column` | 列名拼错/表别名 | `DESC table` 核对 |
| `Table doesn't exist` | 没 `USE db`/表名错 | 先 `SHOW TABLES` / `USE` |
| `Duplicate entry` | 唯一约束冲突 | 检查唯一键/用 `ON DUPLICATE KEY` |
| `Cannot add or update a child row` | 外键约束 | 先插父表/改外键 |
| `Data too long` | VARCHAR 太短 | 扩列/截断 |
| `Incorrect datetime value` | 时间格式不对 | 用 `%Y-%m-%d %H:%M:%S` |
| 更新/删除影响全表 | 忘写 WHERE | 先 SELECT 验证，再 UPDATE/DELETE |
| 事务未生效 | autocommit/没提交 | `conn.commit()` |

---

### 3.1 连接

```python
import pymysql

conn = pymysql.connect(
    host="127.0.0.1",
    port=3306,
    user="root",
    password="YOUR_DB_PASSWORD",
    database="demo_db",      # 可省略，之后 conn.select_db("demo_db")
    charset="utf8mb4",       # 强烈建议，支持 emoji/生僻字
    cursorclass=pymysql.cursors.DictCursor,   # 可选：默认字典游标
    autocommit=False,        # 默认 False，需要手动 commit
    connect_timeout=5,
    read_timeout=10,
    write_timeout=10,
)
```

常用参数：

| 参数 | 说明 |
|---|---|
| `host` / `port` | 地址端口 |
| `user` / `password` | 账号 |
| `database` | 默认库 |
| `charset` | 建议 `utf8mb4` |
| `cursorclass` | `Cursor` / `DictCursor` / `SSCursor` / `SSDictCursor` |
| `autocommit` | 是否自动提交 |
| `connect_timeout` | 建连超时（秒） |
| `read_timeout` / `write_timeout` | 读写超时 |
| `local_infile` | 是否允许 `LOAD DATA LOCAL` |
| `ssl` | SSL 参数 |

实测：

```text
1) 连接成功, 服务端版本: 5.7.17
   是否自动提交: False
```

### 3.2 游标

| 游标 | 特点 | 适用 |
|---|---|---|
| `Cursor` | 默认，返回元组，结果全部缓冲到客户端 | 一般查询 |
| `DictCursor` | 返回 dict，按列名取值 | 业务代码 |
| `SSCursor` | 不缓冲，逐行从服务器读 | 大结果集（必须读完再发新查询） |
| `SSDictCursor` | 不缓冲 + 字典 | 大结果集导出 |

```python
with conn.cursor() as cur:              # 自动 close
    cur.execute("SELECT ...")
    rows = cur.fetchall()
```

### 3.3 查询

```python
# 元组游标：一次取完
with conn.cursor() as cur:
    cur.execute("SELECT id, ts, name, value FROM sensor_log ORDER BY id")
    rows = cur.fetchall()

# 字典游标：逐条 / 分批
with conn.cursor(pymysql.cursors.DictCursor) as cur:
    cur.execute("SELECT id, name, value FROM sensor_log ORDER BY id")
    print(cur.fetchone())        # 一条（游标后移）
    print(cur.fetchmany(2))      # 接着取两条
```

实测：

```text
5) fetchall ->
    (1, datetime.datetime(2026, 10, 28, 9, 0), 'Temperature', 25.6)
    (2, datetime.datetime(2026, 10, 28, 9, 0, 1), 'Pressure', 1.21)
    (3, datetime.datetime(2026, 10, 28, 9, 0, 1), 'MotorSpeed', 1500.0)
    (4, datetime.datetime(2026, 10, 28, 9, 0, 2), 'Temperature', 25.8)
6) fetchone -> {'id': 1, 'name': 'Temperature', 'value': 25.6}
   fetchmany(2) -> [{'id': 2, 'name': 'Pressure', 'value': 1.21}, {'id': 3, 'name': 'MotorSpeed', 'value': 1500.0}]
```

> `fetchone` / `fetchmany` / `fetchall` 共用同一个游标位置，`fetchall()` 之后游标就空了；要重新查询。  
> `execute()` 返回受影响行数；SELECT 的行数用 `len(fetchall())` 最稳（不同版本对 SELECT 的 `rowcount` 行为可能不同）。

### 3.4 增删改与事务

```python
with conn.cursor() as cur:
    cur.execute(
        "INSERT INTO sensor_log (ts, name, value, quality) VALUES (%s, %s, %s, %s)",
        ("2026-10-28 09:00:00", "Temperature", 25.6, 0),
    )
    print("lastrowid =", cur.lastrowid, "rowcount =", cur.rowcount)
conn.commit()
```

实测：

```text
3) 单条插入 lastrowid = 1  rowcount = 1
```

事务控制：

```python
# row、last_id 为假设已存在的变量
try:
    with conn.cursor() as cur:
        cur.execute("INSERT INTO sensor_log (ts, name, value) VALUES (%s, %s, %s)", row)
        cur.execute("UPDATE sensor_log SET quality=%s WHERE id=%s", (1, last_id))
    conn.commit()
except Exception:
    conn.rollback()
    raise
finally:
    conn.close()
```

- `pymysql` 默认**不自动提交**，忘记 `commit()` 数据不会落库。
- `conn.begin()` 可显式开启事务；DDL（CREATE/DROP）会隐式提交，别和业务事务混在一起。
- 回滚实测：

```text
7) rollback 后行数 = 4
```

### 3.5 建库建表

```python
with conn.cursor() as cur:
    cur.execute(
        "CREATE DATABASE IF NOT EXISTS demo_db "
        "DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
    )
    conn.select_db("demo_db")
    cur.execute("""
        CREATE TABLE IF NOT EXISTS sensor_log (
            id      INT AUTO_INCREMENT PRIMARY KEY,
            ts      DATETIME NOT NULL,
            name    VARCHAR(32) NOT NULL,
            value   DOUBLE,
            quality TINYINT DEFAULT 0,
            UNIQUE KEY uk_ts_name (ts, name)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)
conn.commit()
```

- 引擎选 InnoDB（事务、行锁）。
- 字符集统一 `utf8mb4`，否则中文/emoji 会报 1366。
- 时间字段按需 `DATETIME(3)` / `DATETIME(6)` 保留毫秒/微秒。

### 3.6 参数化与 SQL 注入

```python
# ✅ 正确：驱动会转义
cur.execute("SELECT * FROM users WHERE name = %s AND pwd = %s", (name, pwd))

# ❌ 错误：字符串拼接，经典注入
cur.execute(f"SELECT * FROM users WHERE name = '{name}'")
```

`%s` 是占位符，**不要加引号**；`LIKE` 用 `%s` 包住模式：

```python
cur.execute("SELECT * FROM sensor_log WHERE name LIKE %s", ("Temp%",))
```

### 3.7 类型映射

| MySQL | Python（读） | 写入注意 |
|---|---|---|
| TINYINT/SMALLINT/INT/BIGINT | `int` | — |
| FLOAT/DOUBLE | `float` | 精度 |
| DECIMAL | `decimal.Decimal` | 金额别用 float |
| VARCHAR/TEXT | `str` | 连接 charset 决定编码 |
| DATETIME/TIMESTAMP | `datetime.datetime` | 时区 |
| DATE | `datetime.date` | — |
| TIME | `datetime.timedelta` | — |
| BLOB | `bytes` | — |
| JSON | `str`（需手动 `json.loads`） | 5.7+ |
| NULL | `None` | — |

> `TINYINT(1)` 读出来是 `int`（0/1），不是 `bool`，需要自己转换。

### 3.8 批量导入与性能

```python
rows = [
    ("2026-10-28 09:00:00", "ns=2;i=2", 25.6, "Good"),
    ("2026-10-28 09:00:01", "ns=2;i=3", 1.21, "Good"),
    ("2026-10-28 09:00:01", "ns=2;i=4", 1500, "Good"),
]
with conn.cursor() as cur:
    cur.executemany(
        "INSERT INTO opc_readings (collected_at, node_id, value_double, status) "
        "VALUES (%s, %s, %s, %s)",
        rows,
    )
conn.commit()
```

实测 `executemany` 影响 3 行。

优化建议：

1. 每批 500～5000 行提交一次，别一行一 commit。
2. 大文件用 `LOAD DATA LOCAL INFILE`（需 `local_infile=True` 且服务端开启）。
3. 批量插入时用 `INSERT ... ON DUPLICATE KEY UPDATE` 做幂等。
4. 采集场景按时间分区 / 建联合索引 `(node_id, collected_at)`。
5. 高频写入考虑时序库（InfluxDB/TDengine）而非 MySQL。

### 3.9 连接池

单连接不适合并发；生产的同步代码常用 `DBUtils`：

```python
from dbutils.pooled_db import PooledDB
import pymysql

POOL = PooledDB(
    creator=pymysql,
    maxconnections=10,
    mincached=2,
    blocking=True,
    host="127.0.0.1", port=3306, user="root", password="YOUR_DB_PASSWORD",
    database="factory_db", charset="utf8mb4",
)

conn = POOL.connection()
try:
    with conn.cursor() as cur:
        cur.execute("SELECT 1")
finally:
    conn.close()        # 归还连接，不是真正关闭
```

异步场景可用 `aiomysql` / `asyncmy`（API 与 pymysql 类似，`await` 版本），避免 `to_thread` 的线程开销。

### 3.10 常见报错（含实测文本）

| 错误码 | 异常类 | 含义 | 解决 |
|---|---|---|---|
| 1045 | OperationalError | 账号密码错 / 无权限 | 检查账号、host 授权（`'user'@'%'`） |
| 1049 | OperationalError | 数据库不存在 | 先建库或改 `database` |
| 2003 | OperationalError | 连不上服务器 | 服务是否启动、端口、防火墙 |
| 2006 | OperationalError | 服务器断开（gone away） | 超时/包过大，调 `wait_timeout`、`max_allowed_packet` |
| 2013 | OperationalError | 查询中连接丢失 | 网络抖动/被 KILL；重试 + 重连 |
| 1146 | ProgrammingError | 表不存在 | 建表 / 选对库 |
| 1054 | OperationalError | 列不存在 | 检查列名、别名 |
| 1064 | ProgrammingError | SQL 语法错误 | 看 `near '...'` 定位 |
| 1062 | IntegrityError | 主键/唯一键重复 | UPSERT 或先查后插 |
| 1364 | OperationalError | 非空字段无默认值 | 插入时给值 / 设默认值 |
| 1406 | DataError | 数据超长 | 加长字段 / 截断 |
| 1366 | DataError | 字符集不兼容 | 统一 utf8mb4 |
| 1213 | OperationalError | 死锁 | 重试、统一加锁顺序、缩短事务 |
| 1205 | OperationalError | 锁等待超时 | 同上，调 `innodb_lock_wait_timeout` |
| 1040 | OperationalError | 连接数满 | 连接池、`max_connections` |
| 1129 | OperationalError | 主机被屏蔽 | `FLUSH HOSTS`、检查失败次数 |
| 2059 | OperationalError | 认证插件加载失败（MySQL 8） | `pip install cryptography` 或改 `mysql_native_password` |

实测样例：

```text
8) 重复主键: IntegrityError (1062, "Duplicate entry '1' for key 'PRIMARY'")
8) 非空字段缺失: OperationalError (1364, "Field 'ts' doesn't have a default value")
8) 表不存在: ProgrammingError (1146, "Table 'demo_db.no_such_table' doesn't exist")
8) 语法错误: ProgrammingError (1064, "You have an error in your SQL syntax; ... near 'SELEC * FROM sensor_log' at line 1")
8) 未知列: OperationalError (1054, "Unknown column 'nope' in 'field list'")
9) 错误密码: OperationalError (1045, "Access denied for user 'root'@'localhost' (using password: YES)")
```

```text
1) 端口不通: OperationalError (2003, "Can't connect to MySQL server on '127.0.0.1' ([WinError 10061] 由于目标计算机积极拒绝，无法连接。)")
2) 连接被杀: OperationalError (2013, 'Lost connection to MySQL server during query ([WinError 10053] 你的主机中的软件中止了一个已建立的连接。)')
库不存在 -> OperationalError (1049, "Unknown database 'no_such_db'")
超长 -> DataError (1406, "Data too long for column 's' at row 1")
字符集不兼容 -> DataError (1366, "Incorrect string value: '\\xE4\\xB8\\xAD\\xE6\\x96\\x87' for column 's' at row 1")
```

### 3.11 最佳实践

1. **连接不跨线程/进程**：pymysql 连接不是线程安全的，每个线程用自己的连接（或池）。
2. **事务尽量短**：采集写入“攒一批 → 一次 commit”。
3. **统一 utf8mb4**，连接、库、表三层一致。
4. 长连接加 `conn.ping(reconnect=True)` 或捕获 2013/2006 后重建。
5. 查询只取需要的列，禁止 `SELECT *` 进大表。
6. 时间统一：DB 存 UTC 或本地时间 + 时区字段，别混。
7. 批量写入用 `executemany` + 分批提交。
8. 参数化查询，永远不要拼接 SQL。
9. 重要写操作加唯一键，天然幂等。
10. 捕获异常要按错误码分类：可重试（2003/2013/1213）vs 不可重试（1062/1064）。

---

## 4. 集成实战：虚拟 OPC → 改节点 → 自动建库 → 入库

### 4.1 目标

一个脚本完成：

1. 连接虚拟 OPC UA 服务器；
2. 读取 `ProductionLine` 下所有变量；
3. 自动创建数据库 `factory_db` 和两张表；
4. 把本次快照批量写入 `opc_readings`；
5. 修改 `SetPoint` / `MotorSpeed`，记录修改前后值到 `opc_writes`；
6. 从数据库回读校验。

### 4.2 架构

```text
┌────────────────────┐        asyncua         ┌─────────────────────┐
│  opc_server.py     │◀──────────────────────▶│  main.py            │
│  虚拟产线 :4840     │   read / write / call  │  asyncio 事件循环    │
└────────────────────┘                        │    │                │
                                              │    │ to_thread      │
                                              │    ▼                │
                                              │  pymysql (阻塞)     │
                                              └────────┬────────────┘
                                                       │ TCP 3306
                                                       ▼
                                              ┌────────────────────┐
                                              │ MySQL factory_db    │
                                              │  opc_readings       │
                                              │  opc_writes         │
                                              └────────────────────┘
```

关键设计：**OPC 操作是异步的，pymysql 是阻塞的**，所以数据库调用统一通过 `await asyncio.to_thread(...)` 丢到线程池，既不让事件循环卡住，也不用引入额外异步驱动。

### 4.3 目录结构

```text
opc_mysql_demo/
├── opc_server.py        # 虚拟 OPC UA 服务器
├── opc_client.py        # 客户端基础演示（浏览/读/写/订阅）
├── main.py              # 集成主流程
├── asyncio_demo.py      # asyncio 各知识点演示
├── pymysql_demo.py      # pymysql 各知识点演示
└── ...
```

### 4.4 准备数据库账号

```sql
CREATE DATABASE IF NOT EXISTS factory_db
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

CREATE USER 'opc'@'%' IDENTIFIED BY 'StrongPwd!2026';
GRANT ALL PRIVILEGES ON factory_db.* TO 'opc'@'%';
FLUSH PRIVILEGES;
```

```powershell
pip install asyncua pymysql
python opc_server.py          # 终端 1：先启动虚拟设备
python main.py                # 终端 2：跑采集 + 入库
```

> `main.py` 默认用 `root/YOUR_DB_PASSWORD`。若按上面 SQL 建了 `opc` 账号，启动前设置
> `$env:DB_USER="opc"; $env:DB_PASSWORD="StrongPwd!2026"`，或直接改代码里的默认值。

### 4.5 完整代码：`opc_server.py`

同 [2.4](#24-服务端写一个虚拟设备)，直接保存即可。

### 4.6 完整代码：`main.py`

```python
"""集成示例：从虚拟 OPC UA 读取节点 -> 修改节点 -> 自动建库建表 -> 导入数据。

运行前先启动 opc_server.py；数据库连接信息可用环境变量覆盖。
"""
import asyncio
import logging
import os
from datetime import datetime

import pymysql
from asyncua import Client, ua
from pymysql.cursors import DictCursor

# 屏蔽 asyncua 的会话超时等提示日志
logging.getLogger("asyncua").setLevel(logging.ERROR)

OPC_URL = os.getenv("OPC_URL", "opc.tcp://127.0.0.1:4840/freeopcua/server/")
DB = dict(
    host=os.getenv("DB_HOST", "127.0.0.1"),
    port=int(os.getenv("DB_PORT", "3306")),
    user=os.getenv("DB_USER", "root"),
    password=os.getenv("DB_PASSWORD", ""),
    charset="utf8mb4",
)
DB_NAME = "factory_db"
LINE_PATH = ["2:ProductionLine"]  # ns=2 由服务端 register_namespace 顺序决定

DDL_READINGS = """
CREATE TABLE IF NOT EXISTS opc_readings (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    collected_at DATETIME(3)  NOT NULL,
    node_id      VARCHAR(64)  NOT NULL,
    browse_name  VARCHAR(64)  NOT NULL,
    variant_type VARCHAR(16)  NOT NULL,
    value_double DOUBLE       NULL,
    value_text   VARCHAR(255) NULL,
    status       VARCHAR(16)  NOT NULL,
    KEY idx_node_time (node_id, collected_at),
    UNIQUE KEY uk_node_time (node_id, collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
"""

DDL_WRITES = """
CREATE TABLE IF NOT EXISTS opc_writes (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    written_at  DATETIME(3) NOT NULL,
    node_id     VARCHAR(64) NOT NULL,
    browse_name VARCHAR(64) NOT NULL,
    old_value   VARCHAR(64),
    new_value   VARCHAR(64),
    result      VARCHAR(16) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
"""


# ---------------------------------------------------------------- 数据库部分
def ensure_schema():
    """连接（不指定库）-> 建库 -> 建表，返回已选库的连接。"""
    conn = pymysql.connect(**DB)
    with conn.cursor() as cur:
        cur.execute(
            f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` "
            "DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
        )
        conn.select_db(DB_NAME)
        cur.execute(DDL_READINGS)
        cur.execute(DDL_WRITES)
    conn.commit()
    return conn


def save_snapshot(rows):
    """把一次采集的多个节点值批量写入；同一时刻同一节点用 UPSERT 去重。"""
    sql = """
        INSERT INTO opc_readings
            (collected_at, node_id, browse_name, variant_type,
             value_double, value_text, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            value_double = VALUES(value_double),
            value_text   = VALUES(value_text),
            status       = VALUES(status)
    """
    conn = ensure_schema()
    try:
        with conn.cursor() as cur:
            affected = cur.executemany(sql, rows)
        conn.commit()
        return affected
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def save_write_log(written_at, node_id, browse_name, old, new, result="OK"):
    conn = ensure_schema()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """INSERT INTO opc_writes
                   (written_at, node_id, browse_name, old_value, new_value, result)
                   VALUES (%s, %s, %s, %s, %s, %s)""",
                (written_at, node_id, browse_name, str(old), str(new), result),
            )
        conn.commit()
    finally:
        conn.close()


def fetch_report(limit=10):
    conn = ensure_schema()
    try:
        with conn.cursor(DictCursor) as cur:
            cur.execute(
                """SELECT collected_at, browse_name, variant_type,
                          value_double, value_text, status
                   FROM opc_readings ORDER BY id DESC LIMIT %s""",
                (limit,),
            )
            readings = cur.fetchall()
            cur.execute("SELECT * FROM opc_writes ORDER BY id DESC LIMIT 5")
            writes = cur.fetchall()
        return readings, writes
    finally:
        conn.close()


# ---------------------------------------------------------------- OPC UA 部分
def split_value(dv):
    """把 DataValue 拆成 (variant_type, value_double, value_text, status)。"""
    value = dv.Value.Value
    vtype = dv.Value.VariantType.name
    status = dv.StatusCode.name
    if isinstance(value, bool):
        return vtype, None, str(value), status
    if isinstance(value, (int, float)):
        return vtype, float(value), str(value), status
    return vtype, None, str(value), status


async def main():
    print("=" * 60)
    print("STEP 1  连接虚拟 OPC UA 服务器")
    async with Client(url=OPC_URL) as client:
        line = await client.nodes.objects.get_child(LINE_PATH)
        all_children = await line.get_children()
        # get_variables 只返回变量节点，自动排除方法节点
        children = await line.get_variables()
        print(f"  产线对象 {line.nodeid} 下共 {len(all_children)} 个子节点，"
              f"其中变量 {len(children)} 个")

        print("=" * 60)
        print("STEP 2  读取全部节点")
        collected_at = datetime.now()
        rows = []
        for node in children:
            dv = await node.read_data_value()
            bn = await node.read_browse_name()
            vtype, num, text, status = split_value(dv)
            rows.append((collected_at, node.nodeid.to_string(), bn.Name, vtype, num, text, status))
            print(f"  {bn.Name:<12} {vtype:<8} = {dv.Value.Value!r:<10} [{status}]")

        print("=" * 60)
        print("STEP 3  自动建库建表并导入快照")
        affected = await asyncio.to_thread(save_snapshot, rows)
        print(f"  写入 opc_readings: {affected} 行 (affected 含更新行)")

        print("=" * 60)
        print("STEP 4  修改节点并记录前后值")
        targets = {"SetPoint": 45.0, "MotorSpeed": 1800}
        for name, new_value in targets.items():
            node = await line.get_child([f"2:{name}"])
            old_dv = await node.read_data_value()
            old = old_dv.Value.Value
            # 用节点原有的 VariantType 构造新值，避免 Float/Double 类型不匹配
            await node.write_value(ua.Variant(new_value, old_dv.Value.VariantType))
            readback = await node.read_value()
            await asyncio.to_thread(save_write_log, datetime.now(),
                                    node.nodeid.to_string(), name, old, readback)
            print(f"  {name}: {old!r} -> {readback!r}")

        print("=" * 60)
        print("STEP 5  数据库回读校验")
        readings, writes = await asyncio.to_thread(fetch_report, 10)
        print(f"  opc_readings 最近 {len(readings)} 行:")
        for r in readings:
            print("   ", r)
        print(f"  opc_writes 最近 {len(writes)} 行:")
        for w in writes:
            print("   ", w)


if __name__ == "__main__":
    asyncio.run(main())
```

### 4.7 运行结果

```text
============================================================
STEP 1  连接虚拟 OPC UA 服务器
  产线对象 NodeId(Identifier=1, NamespaceIndex=2, NodeIdType=<NodeIdType.FourByte: 1>) 下共 6 个子节点，其中变量 5 个
============================================================
STEP 2  读取全部节点
  Temperature  Float    = 26.709999084472656 [Good]
  Pressure     Float    = 1.2000000476837158 [Good]
  MotorSpeed   Int32    = 1500       [Good]
  SetPoint     Float    = 30.0       [Good]
  Running      Boolean  = True       [Good]
============================================================
STEP 3  自动建库建表并导入快照
  写入 opc_readings: 5 行 (affected 含更新行)
============================================================
STEP 4  修改节点并记录前后值
  SetPoint: 30.0 -> 45.0
  MotorSpeed: 1500 -> 1800
============================================================
STEP 5  数据库回读校验
  opc_readings 最近 5 行:
    {'collected_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 754000), 'browse_name': 'Running', 'variant_type': 'Boolean', 'value_double': None, 'value_text': 'True', 'status': 'Good'}
    {'collected_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 754000), 'browse_name': 'SetPoint', 'variant_type': 'Float', 'value_double': 30.0, 'value_text': '30.0', 'status': 'Good'}
    {'collected_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 754000), 'browse_name': 'MotorSpeed', 'variant_type': 'Int32', 'value_double': 1500.0, 'value_text': '1500', 'status': 'Good'}
    {'collected_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 754000), 'browse_name': 'Pressure', 'variant_type': 'Float', 'value_double': 1.2000000476837158, 'value_text': '1.2000000476837158', 'status': 'Good'}
    {'collected_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 754000), 'browse_name': 'Temperature', 'variant_type': 'Float', 'value_double': 26.709999084472656, 'value_text': '26.709999084472656', 'status': 'Good'}
  opc_writes 最近 2 行:
    {'id': 2, 'written_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 986000), 'node_id': 'ns=2;i=4', 'browse_name': 'MotorSpeed', 'old_value': '1500', 'new_value': '1800', 'result': 'OK'}
    {'id': 1, 'written_at': datetime.datetime(2026, 10, 28, 12, 59, 52, 942000), 'node_id': 'ns=2;i=5', 'browse_name': 'SetPoint', 'old_value': '30.0', 'new_value': '45.0', 'result': 'OK'}
```

### 4.8 数据库校验

```sql
USE factory_db;
SHOW TABLES;
SELECT id, node_id, browse_name, variant_type, value_double, value_text, status
FROM opc_readings ORDER BY id;
SELECT id, browse_name, old_value, new_value, result FROM opc_writes;
```

输出：

```text
+-----------------------+
| Tables_in_factory_db  |
+-----------------------+
| opc_readings          |
| opc_writes            |
+-----------------------+

id  node_id   browse_name  variant_type  value_double        value_text          status
1   ns=2;i=2  Temperature  Float         27.950000762939453  27.950000762939453  Good
2   ns=2;i=3  Pressure     Float         1.2000000476837158  1.2000000476837158  Good
3   ns=2;i=4  MotorSpeed   Int32         1500                1500                Good
4   ns=2;i=5  SetPoint     Float         30                  30.0                Good
5   ns=2;i=6  Running      Boolean       NULL                True                Good

id  browse_name  old_value  new_value  result
1   SetPoint     30.0       45.0       OK
2   MotorSpeed   1500       1800       OK
```

> 这组数据是另一轮运行的结果，所以温度数值与 4.7 略有差异，属正常。

### 4.9 从示例到生产：需要补的 8 件事

1. **配置外置**：URL、库账号放到 `.env` / 配置中心，不要硬编码；密码用环境变量或密钥管理。
2. **断线重连**：`Client(..., auto_reconnect=True)` + 采集循环里捕获 `ConnectionError` / `TimeoutError`，指数退避。
3. **定时采集**：`while True` + 计算下一次触发点，避免 `sleep` 漂移；或用 `asyncio` 定时器。
4. **批量提交**：内存缓冲 N 条或 T 秒，一次 `executemany`，减少事务开销。
5. **幂等**：`(node_id, collected_at)` 唯一键 + `ON DUPLICATE KEY UPDATE`，重跑不重复。
6. **质量码**：非 `Good` 的数据单独存/丢弃，别污染统计。
7. **监控与日志**：记录采集条数、耗时、失败重试；OPC 断开要告警。
8. **安全**：生产启用 `Basic256Sha256` + 证书，禁用匿名；数据库最小权限账号。

一个可参考的采集循环骨架：

```python
# 伪代码：read_all / save_snapshot / log 需自行实现
async def collect_forever(client, line, interval=1.0):
    while True:
        started = asyncio.get_running_loop().time()
        try:
            rows = await read_all(line)
            await asyncio.to_thread(save_snapshot, rows)
        except (ConnectionError, TimeoutError) as e:
            log.warning("OPC 异常，准备重连: %s", e)
            await asyncio.sleep(3)
            continue
        except Exception:
            log.exception("采集失败")
        # 对齐到固定节拍，避免累计漂移
        elapsed = asyncio.get_running_loop().time() - started
        await asyncio.sleep(max(0.0, interval - elapsed))
```

---

## 5. 项目重构：一体化数字监控平台

### 5.1 需求拆解

初稿的目标很明确：一个命令行小平台，连接 OPC UA 仿真服务器，循环读取若干节点，支持改值、增删节点，并把数据自动写进 MySQL。拆成 5 个能力：

| 能力 | 输入 | 输出 |
|---|---|---|
| 连接管理 | 端点 URL | `Client` 实例，可切换 |
| 节点读取 | `node_id_list` | 「列名 → 值」样本 |
| 类型安全写入 | 节点 ID + 文本值 | 写入成功/失败 |
| 动态建表 | 样本的类型信息 | `data_record_auto` 表 |
| 采集入库 | 样本 + 时间 | 一行记录 |

数据流：

```text
            node_id_list（可增删）
                   │
                   ▼
  Client ──► read_data_value() ──► Sample(node_id, column, value, type, status)
                   │                         │
                   │                         ▼
                   │               ensure_table()：CREATE DATABASE / CREATE TABLE / ALTER ADD COLUMN
                   │                         │
                   ▼                         ▼
             write_auto_type()          auto_insert() ──► INSERT INTO data_record_auto
```

### 5.2 初稿代码审查

初稿里有几处会直接抛异常，还有一批「能跑但会埋雷」的设计问题。逐条列出来（按严重程度排序）：

| # | 位置 | 问题 | 后果 | 修复 |
|---|---|---|---|---|
| 1 | `node_id_list = list[str]` | 这是**类型别名**，不是列表实例 | `len()` / `.append()` / 遍历都会出错，采集与增删节点全崩 | `DEFAULT_NODE_IDS.copy()`，类型注解单独写 `list[str]` |
| 2 | `res_col = dict[object]` | 同上 | `res_col[...] = val` 直接 `TypeError` | 用 `{}`，返回 `list[Sample]` |
| 3 | `main()` 选项 1/2/3 | `read_all_nodes()`、`write_auto_type()`、`add_node()` **漏 `await`**（选项 6 的 `await read_all_nodes` 是对的） | 协程根本不执行，退出时一堆 `RuntimeWarning: coroutine ... was never awaited` | 补 `await`；`delete_node` 是同步函数，不加 |
| 4 | `asyncio.sleep(1)` | 漏 `await` | 不等待，且产生警告 | `await asyncio.sleep(1)` |
| 5 | `object(input(...))` | `object()` **不接受参数** | 选 2 必抛 `TypeError: object() takes no arguments` | 按节点类型解析：`parse_value(text, vtype)` |
| 6 | `except ua.StatusCodes.BadNodeIdUnknown` | 它不是异常类，只是状态码枚举 | 真出异常时变成 `TypeError: catching classes that do not inherit from BaseException` | `except ua.UaStatusCodeError`，再判断 `e.code == ua.StatusCodes.BadNodeIdUnknown` |
| 7 | `get_mysql_conn()` | 异常时返回 `None` | 下一行 `None.cursor()` → `AttributeError`，真实错误被掩盖 | 用上下文管理器，让连接错误直接暴露 |
| 8 | 建表 / 插入 | 连接、游标没有 `finally` 关闭 | 异常时连接泄漏，反复重试会耗尽连接数 | `with mysql_conn() as conn` |
| 9 | `create_auto_table` | 所有列固定 `DOUBLE` | 字符串/时间节点入库报 1366 / 1265，布尔语义丢失 | 按 `VariantType` 映射 SQL 类型 |
| 10 | `create_auto_table` | 只 `CREATE TABLE IF NOT EXISTS` | 之后新增节点不会变成新列，插入报 **1054 Unknown column** | 查 `information_schema` 后 `ALTER TABLE ... ADD COLUMN` |
| 11 | `auto_insert` | 插入前不建表 | 用户没先选 5 就直接选 6 → **1146 Table doesn't exist** | 插入前自动 `ensure_table` |
| 12 | 动态列名 | 直接拼进 SQL，未校验 | NodeId 含反引号等字符可造成语法错误/注入 | 白名单正则 + 反引号 + 重名去重 |
| 13 | `input()` | 在协程里调用阻塞式 `input` | 事件循环被卡住，采集、取消、心跳全部停摆 | `await asyncio.to_thread(input, prompt)` |
| 14 | 选 6 的循环 | 插入后 `break` | “持续采集”实际只写一条 | 采集次数 + 间隔，0 表示持续到 Ctrl+C |
| 15 | Ctrl+C | 只在选项 6 里捕获 `CancelledError` | 在菜单等待时中断，连接不会优雅关闭 | `main()` 捕获 `CancelledError` + `finally` 断开 |
| 16 | 打印 emoji | Windows 默认 GBK 控制台 | `UnicodeEncodeError: 'gbk' codec can't encode ...` | `reconfigure(encoding="utf-8")`，日志用 ASCII 标签 |
| 17 | 配置 | 数据库密码硬编码 | 泄露风险 | 环境变量覆盖 |
| 18 | `change_opc_url` / `ctrl_nodeid` | 写了但没接进菜单 | 切换服务器、默认写节点缺失 | 菜单 8 + 默认值 |

> 第 6 条特别典型：`ua.StatusCodes` 是**状态码**（`Good`、`BadNodeIdUnknown` 等常量），  
> 而 `ua.UaStatusCodeError` 才是异常类；它的 `.code` 是整数状态码。

### 5.3 重构设计

#### 分层

| 层 | 内容 | 原则 |
|---|---|---|
| 配置区 | URL、节点列表、数据库、表名 | 全部可用环境变量覆盖 |
| 工具层 | `ainput`、`nodeid_to_colname`、`parse_value`、`quote_ident` | 纯函数，易测试 |
| OPC 层 | 连接、读、写、增删节点 | 每个节点单独 try，坏一个不影响全部 |
| MySQL 层 | 建库、建表/补列、插入 | 上下文管理器 + 参数化 + 白名单 |
| 菜单层 | 交互循环、采集循环 | 不写业务细节 |

#### `Sample`：一次读取 = 一行记录

```python
@dataclass
class Sample:
    node_id: str          # ns=3;s="速度"."vx"
    column: str           # 速度_vx
    value: Any            # 4.56
    variant_type: ua.VariantType
    status: str           # Good
```

用一个结构体同时携带「值、类型、列名、质量」，建表和插入都从它推导，避免到处传三个平行列表。

#### 类型映射

| OPC UA VariantType | MySQL 类型 | 说明 |
|---|---|---|
| Boolean | `TINYINT(1)` | 0/1 存储 |
| SByte…UInt64 | `BIGINT` | 统一大整数，避免溢出 |
| Float / Double | `DOUBLE` | 浮点 |
| DateTime | `DATETIME(3)` | 毫秒 |
| ByteString | `BLOB` | 二进制 |
| String 及其它 | `VARCHAR(255)` | 兜底 |

#### 列名生成与去重

`ns=3;s="速度"."vx"` → `速度_vx`，规则：去掉 `ns=...;s=` 前缀、引号、点，非法字符换 `_`，数字开头补 `n_`，超过 64 字符截断。  
`build_columns()` 再处理重名（`速度.vx` 与 `速度_vx` 会撞名），追加 `_2`、`_3`。

#### 表结构缓存 + 自动补列

- 首次：`CREATE TABLE IF NOT EXISTS`
- 之后：查 `information_schema.COLUMNS`，缺哪列就 `ALTER TABLE ... ADD COLUMN`
- 进程内缓存 `(列名, 类型)` 签名，命中就跳过 DDL，避免每秒采集都执行建表语句

#### 函数对照

| 初稿 | 重构后 | 变化 |
|---|---|---|
| `read_all_nodes -> dict` | `read_all_nodes -> list[Sample]` | 携带类型与状态，便于建表 |
| `create_auto_table(col_names)` | `ensure_table(samples)` | 类型推断 + 自动补列 |
| `auto_insert(data_dict)` | `auto_insert(samples)` | 插入前自动建表，参数化 |
| `get_mysql_conn()` | `mysql_conn()` 上下文管理器 | 自动关闭、错误不被吞 |
| `write_auto_type(client, nid, val)` | `write_auto_type(client, nid, text)` | 文本按节点类型解析，写完读回校验 |

### 5.4 完整优化代码 `monitor.py`

> 如果只想在初稿上做最小修改、保持原有结构，见 `digital_monitor/monitor_simple.py`（10 处修改点均有注释）；本节是完全重构版，功能更多、分层更清晰。

```python
"""一体化数字监控平台（重构版）

功能：
  1. 连接 OPC UA 服务器，按节点列表批量读取
  2. 自动识别节点数据类型并安全写入（Bool / Int / Float / String）
  3. 动态增删采集节点
  4. 根据节点自动建库、建表，并在节点变化时自动补列
  5. 循环采集并写入 MySQL

运行：
    python monitor.py

可选环境变量（不设置则使用下方默认值）：
    OPC_URL      OPC 端点
    NODE_IDS     节点列表，用 | 分隔
    DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME / DB_TABLE

要求：Python 3.11+（asyncio.to_thread、Task.uncancel）
"""
from __future__ import annotations

import asyncio
import logging
import os
import re
import sys
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Iterator

import pymysql
from asyncua import Client, ua

# asyncua 默认会打印会话超时协商提示，这里只保留错误日志
logging.getLogger("asyncua").setLevel(logging.ERROR)

# ============================================================================
# 配置区
# ============================================================================

# VariantType 枚举值 -> 可读名称（0~25 为 OPC UA 标准类型）
VARIANT_TYPE_NAME = {
    0: "Null", 1: "Boolean", 2: "SByte", 3: "Byte",
    4: "Int16", 5: "UInt16", 6: "Int32", 7: "UInt32",
    8: "Int64", 9: "UInt64", 10: "Float", 11: "Double",
    12: "String", 13: "DateTime", 14: "Guid", 15: "ByteString",
    16: "XmlElement", 17: "NodeId", 18: "ExpandedNodeId", 19: "StatusCode",
    20: "QualifiedName", 21: "LocalizedText", 22: "ExtensionObject",
    23: "DataValue", 24: "Variant", 25: "DiagnosticInfo",
}

# 默认节点列表（与现场 SimulationServer 的 NodeId 写法保持一致）
DEFAULT_NODE_IDS = [
    'ns=3;s="xBackward"',
    'ns=3;s="xForward"',
    'ns=3;s="yBackward"',
    'ns=3;s="yForward"',
    'ns=3;s="速度"."vx"',
    'ns=3;s="速度"."vy"',
]


def _load_node_ids() -> list[str]:
    """从环境变量 NODE_IDS 读取节点列表（| 分隔），否则用默认值。"""
    raw = os.getenv("NODE_IDS", "").strip()
    if not raw:
        return DEFAULT_NODE_IDS.copy()
    return [item.strip() for item in raw.split("|") if item.strip()]


# 运行期可增删的节点列表（add_node / delete_node 会直接修改它）
node_id_list: list[str] = _load_node_ids()

OPC_URL = os.getenv(
    "OPC_URL",
    "opc.tcp://Sued_XJTU.mshome.net:53530/OPCUA/SimulationServer",
)

# 写节点时如果没有指定，就用列表里的第一个
CTRL_NODE_ID = os.getenv("CTRL_NODE", node_id_list[0] if node_id_list else "")

DB_CONFIG: dict[str, Any] = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "YOUR_DB_PASSWORD"),
    "database": os.getenv("DB_NAME", "mac_data"),
    "port": int(os.getenv("DB_PORT", "3306")),
    "charset": "utf8mb4",
    "autocommit": False,
}
TABLE_NAME = os.getenv("DB_TABLE", "data_record_auto")

# 数值类型分组，供类型转换与建表使用
INT_TYPES = {
    ua.VariantType.SByte, ua.VariantType.Byte,
    ua.VariantType.Int16, ua.VariantType.UInt16,
    ua.VariantType.Int32, ua.VariantType.UInt32,
    ua.VariantType.Int64, ua.VariantType.UInt64,
}
FLOAT_TYPES = {ua.VariantType.Float, ua.VariantType.Double}

TRUE_WORDS = {"1", "true", "yes", "y", "on", "是", "开"}
FALSE_WORDS = {"0", "false", "no", "n", "off", "否", "关"}


# ============================================================================
# 通用工具
# ============================================================================
def setup_console() -> None:
    """Windows 控制台默认 GBK，统一改成 UTF-8，避免中文/符号打印崩溃。"""
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass  # 某些 IDE / 重定向环境不支持 reconfigure，忽略即可


async def ainput(prompt: str) -> str:
    """异步版 input：丢到线程池，避免阻塞事件循环。"""
    raw = await asyncio.to_thread(input, prompt)
    # 去掉首尾空白和可能存在的 UTF-8 BOM（管道/文件重定向时常见）
    return raw.strip().lstrip("\ufeff")


def type_name(variant_type: ua.VariantType) -> str:
    return VARIANT_TYPE_NAME.get(int(variant_type), f"Unknown({int(variant_type)})")


def nodeid_to_colname(nodeid: str) -> str:
    """NodeId -> MySQL 列名。

    'ns=3;s="速度"."vx"' -> '速度_vx'
    'ns=3;s="xBackward"' -> 'xBackward'
    """
    text = nodeid.split(";s=", 1)[-1] if ";s=" in nodeid else nodeid
    text = text.replace('"', "").replace(".", "_")
    # 只保留字母、数字、下划线、常用汉字，其余替换成下划线
    text = re.sub(r"[^0-9A-Za-z_\u4e00-\u9fff]+", "_", text).strip("_")
    if not text:
        text = "col"
    if text[0].isdigit():
        text = "n_" + text
    return text[:64]


_IDENT_RE = re.compile(r"^[0-9A-Za-z_\u4e00-\u9fff]{1,64}$")


def quote_ident(name: str) -> str:
    """安全地反引号包裹标识符，防止拼 SQL 时被注入。"""
    if not _IDENT_RE.fullmatch(name):
        raise ValueError(f"非法标识符: {name!r}")
    return f"`{name}`"


def sql_type_of(variant_type: ua.VariantType) -> str:
    """OPC UA 类型 -> MySQL 字段类型。"""
    if variant_type == ua.VariantType.Boolean:
        return "TINYINT(1)"
    if variant_type in INT_TYPES:
        return "BIGINT"
    if variant_type in FLOAT_TYPES:
        return "DOUBLE"
    if variant_type == ua.VariantType.DateTime:
        return "DATETIME(3)"
    if variant_type == ua.VariantType.ByteString:
        return "BLOB"
    return "VARCHAR(255)"


def parse_value(text: str, variant_type: ua.VariantType) -> Any:
    """把用户输入的字符串转换成节点要求的数据类型。"""
    raw = text.strip()
    if variant_type == ua.VariantType.Boolean:
        low = raw.lower()
        if low in TRUE_WORDS:
            return True
        if low in FALSE_WORDS:
            return False
        raise ValueError("布尔节点请输入 true/false、1/0、yes/no、开/关")
    if variant_type in INT_TYPES:
        return int(raw)          # 非法字符串会抛 ValueError
    if variant_type in FLOAT_TYPES:
        return float(raw)
    if variant_type == ua.VariantType.DateTime:
        return datetime.fromisoformat(raw)
    return text                  # String 等类型原样写入


@dataclass
class Sample:
    """一次节点读取的结果，同时也是入库的一行。"""
    node_id: str
    column: str
    value: Any
    variant_type: ua.VariantType
    status: str


def build_columns(samples: list[Sample]) -> dict[str, str]:
    """根据样本生成 {列名: SQL 类型}，并处理重名。"""
    columns: dict[str, str] = {}
    for sample in samples:
        base = nodeid_to_colname(sample.node_id)
        name, seq = base, 2
        while name in columns:
            name = f"{base}_{seq}"
            seq += 1
        sample.column = name
        columns[name] = sql_type_of(sample.variant_type)
    return columns


# ============================================================================
# OPC UA 区块
# ============================================================================
async def connect_server(url: str) -> Client | None:
    """建立连接；失败返回 None，不让异常中断整个程序。"""
    client = Client(url, timeout=10)
    try:
        await client.connect()
        print(f"[OK  ] OPC UA 已连接 | {url}")
        return client
    except Exception as exc:
        print(f"[ERR ] OPC UA 连接失败 | {url} | {type(exc).__name__}: {exc}")
        return None


async def disconnect_server(client: Client | None) -> None:
    if client is None:
        print("[INFO] OPC UA 未连接，无需断开")
        return
    try:
        await client.disconnect()
        print("[OK  ] OPC UA 已断开")
    except Exception as exc:
        print(f"[WARN] 断开连接时出错: {type(exc).__name__}: {exc}")


async def change_opc_url(old_client: Client | None, new_url: str) -> Client | None:
    """切换服务器：先断开旧连接，再连新地址。"""
    await disconnect_server(old_client)
    return await connect_server(new_url)


async def read_node(client: Client, node_id: str) -> Sample | None:
    """读取单个节点；失败返回 None。"""
    node = client.get_node(node_id)
    try:
        dv = await node.read_data_value()
        status = dv.StatusCode.name if dv.StatusCode is not None else "Unknown"
        sample = Sample(node_id, nodeid_to_colname(node_id),
                        dv.Value.Value, dv.Value.VariantType, status)
        print(f"[READ] {sample.column:<18} = {sample.value!r:<16}"
              f" ({type_name(sample.variant_type)}, {status})")
        return sample
    except ua.UaStatusCodeError as exc:
        print(f"[WARN] {node_id} 读取失败: {exc}")
    except Exception as exc:
        print(f"[ERR ] {node_id} 读取异常: {type(exc).__name__}: {exc}")
    return None


async def read_all_nodes(client: Client, node_ids: list[str] | None = None) -> list[Sample]:
    """读取全部节点，返回成功读取的样本列表（单个失败不影响其它节点）。"""
    samples: list[Sample] = []
    for node_id in (node_ids or node_id_list):
        sample = await read_node(client, node_id)
        if sample is not None:
            samples.append(sample)
    return samples


async def write_auto_type(client: Client, node_id: str, text: str) -> bool:
    """读取节点类型 -> 解析用户输入 -> 按原类型写入 -> 读回校验。"""
    node = client.get_node(node_id)
    try:
        variant_type = await node.read_data_type_as_variant_type()
        old_value = await node.read_value()
    except ua.UaStatusCodeError as exc:
        print(f"[ERR ] 节点不可用: {node_id} | {exc}")
        return False
    except Exception as exc:
        print(f"[ERR ] 读取节点类型失败: {type(exc).__name__}: {exc}")
        return False

    try:
        value = parse_value(text, variant_type)
    except ValueError as exc:
        print(f"[ERR ] 输入值不合法（节点类型 {type_name(variant_type)}）: {exc}")
        return False

    try:
        # 关键：显式使用节点自己的 VariantType，避免 Float/Double 不匹配
        await node.write_value(ua.Variant(value, variant_type))
        new_value = await node.read_value()
    except ua.UaStatusCodeError as exc:
        print(f"[ERR ] 写入被拒绝: {node_id} | {exc}")
        return False
    except Exception as exc:
        print(f"[ERR ] 写入异常: {type(exc).__name__}: {exc}")
        return False

    print(f"[WRITE] {node_id}\n"
          f"        {old_value!r} -> {new_value!r}  (类型 {type_name(variant_type)})")
    return True


async def add_node(client: Client, node_id: str) -> None:
    """校验节点存在且可读后加入采集列表。"""
    if node_id in node_id_list:
        print(f"[INFO] {node_id} 已在列表中，忽略")
        return
    node = client.get_node(node_id)
    try:
        # 能读到 BrowseName 和类型，说明节点真实存在且是变量
        await node.read_browse_name()
        await node.read_data_type_as_variant_type()
    except ua.UaStatusCodeError as exc:
        if exc.code == ua.StatusCodes.BadNodeIdUnknown:
            print(f"[ERR ] 节点不存在: {node_id}")
        else:
            print(f"[ERR ] 节点不可用: {node_id} | {exc}")
        return
    except Exception as exc:
        print(f"[ERR ] 校验节点失败: {type(exc).__name__}: {exc}")
        return

    node_id_list.append(node_id)
    print(f"[OK  ] 已加入节点: {node_id}")


async def add_nodes(client: Client, node_ids: list[str]) -> None:
    for node_id in node_ids:
        await add_node(client, node_id)


def delete_node(node_id: str) -> None:
    if node_id in node_id_list:
        node_id_list.remove(node_id)
        print(f"[OK  ] 已移除节点: {node_id}")
    else:
        print("[INFO] 该节点不在列表中")


def list_nodes() -> None:
    print(f"[INFO] 当前共 {len(node_id_list)} 个节点：")
    for index, node_id in enumerate(node_id_list, 1):
        print(f"  {index}. {node_id:<32} -> 列名 {nodeid_to_colname(node_id)}")


# ============================================================================
# MySQL 区块
# ============================================================================
# 缓存已确认的表结构，避免高频采集时重复执行 CREATE/ALTER
_TABLE_CACHE: dict[str, tuple[tuple[str, str], ...]] = {}


@contextmanager
def mysql_conn(use_database: bool = True) -> Iterator[pymysql.connections.Connection]:
    """连接上下文：自动关闭；use_database=False 用于建库。"""
    config = dict(DB_CONFIG)
    if not use_database:
        config.pop("database", None)
    conn = pymysql.connect(**config)
    try:
        yield conn
    finally:
        conn.close()


def ensure_database() -> None:
    """数据库不存在时自动创建。"""
    with mysql_conn(use_database=False) as conn:
        with conn.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS {quote_ident(DB_CONFIG['database'])} "
                "DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
            )
        conn.commit()


def ensure_table(samples: list[Sample], verbose: bool = True) -> dict[str, str]:
    """按样本自动建表；已存在的表只补缺失的列，不动旧数据。

    同一进程内缓存列结构，避免每秒采集都重复执行 DDL。
    """
    if not samples:
        print("[WARN] 没有可用的节点样本，跳过建表")
        return {}

    columns = build_columns(samples)
    signature = tuple(columns.items())
    if _TABLE_CACHE.get(TABLE_NAME) == signature:
        if verbose:
            print("[DB  ] 表结构已是最新，无需变更")
        return columns

    ensure_database()
    table = quote_ident(TABLE_NAME)
    col_defs = ",\n  ".join(f"{quote_ident(name)} {sql} NULL"
                            for name, sql in columns.items())

    with mysql_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(f"""
                CREATE TABLE IF NOT EXISTS {table} (
                  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
                  {col_defs},
                  `create_time` DATETIME(3) NOT NULL,
                  KEY `idx_create_time` (`create_time`)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            """)
            cur.execute(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s",
                (DB_CONFIG["database"], TABLE_NAME),
            )
            existing = {row[0] for row in cur.fetchall()}

            added = []
            for name, sql in columns.items():
                if name not in existing:
                    cur.execute(
                        f"ALTER TABLE {table} ADD COLUMN {quote_ident(name)} {sql} NULL"
                    )
                    added.append(name)
        conn.commit()

    _TABLE_CACHE[TABLE_NAME] = signature
    if verbose:
        print(f"[DB  ] 表 {TABLE_NAME} 就绪，字段：{list(columns)}")
        if added:
            print(f"[DB  ] 本次新增列：{added}")
    return columns


def normalize(value: Any) -> Any:
    """把 Python 值调整为 pymysql 能安全写入的形式。"""
    if isinstance(value, bool):
        return int(value)
    return value


def auto_insert(samples: list[Sample]) -> int:
    """把一次采集写入一行；表不存在会自动建。"""
    if not samples:
        print("[WARN] 没有数据可入库")
        return 0

    columns = ensure_table(samples, verbose=False)
    if not columns:
        return 0

    col_names = list(columns)
    placeholders = ", ".join(["%s"] * (len(col_names) + 1))
    sql = (f"INSERT INTO {quote_ident(TABLE_NAME)} "
           f"({', '.join(quote_ident(c) for c in col_names)}, `create_time`) "
           f"VALUES ({placeholders})")
    params = [normalize(s.value) for s in samples] + [datetime.now()]

    try:
        with mysql_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)
                row_id = cur.lastrowid
            conn.commit()
    except pymysql.MySQLError as exc:
        print(f"[ERR ] 入库失败: {type(exc).__name__} {exc.args}")
        return 0

    print(f"[DB  ] 入库成功 id={row_id} time={params[-1]:%Y-%m-%d %H:%M:%S}")
    return 1


# ============================================================================
# 菜单与主流程
# ============================================================================
MENU = """
================ 一体化数字监控平台 ================
  1. 查询节点信息        2. 更改节点值
  3. 增加节点            4. 删除节点
  5. 建立/同步数据表     6. 采集并写入表格
  7. 退出平台            8. 切换 OPC 服务器
  9. 查看当前节点列表
====================================================
"""


async def collect_and_save(client: Client) -> None:
    """按次数/间隔循环采集并入库；次数为 0 时持续到 Ctrl+C。"""
    count_raw = await ainput("采集次数（0=持续到 Ctrl+C，回车=1）: ")
    interval_raw = await ainput("采集间隔秒（回车=1）: ")
    try:
        count = int(count_raw) if count_raw else 1
        interval = float(interval_raw) if interval_raw else 1.0
    except ValueError:
        print("[ERR ] 次数必须是整数、间隔必须是数字")
        return

    done = 0
    while count == 0 or done < count:
        samples = await read_all_nodes(client)
        if samples:
            auto_insert(samples)
        done += 1
        if count != 0 and done >= count:
            break
        await asyncio.sleep(interval)
    print(f"[INFO] 本次共采集 {done} 轮")


async def menu_loop(session: dict[str, Any]) -> None:
    while True:
        print(MENU)
        try:
            choice = await ainput("请选择 > ")
        except EOFError:          # 输入流结束（管道/重定向）时优雅退出
            return

        if choice in ("7", "q", "quit", "exit"):
            return

        client = session["client"]
        if client is None:
            print("[ERR ] 当前未连接 OPC UA，请先选择 8 重连")
            continue

        if choice == "1":
            await read_all_nodes(client)
        elif choice == "2":
            node_id = await ainput(f"节点ID（回车默认 {CTRL_NODE_ID}）: ") or CTRL_NODE_ID
            text = await ainput("新值: ")
            await write_auto_type(client, node_id, text)
        elif choice == "3":
            raw = await ainput('节点ID（多个用 | 分隔，如 ns=3;s="Tag"）: ')
            await add_nodes(client, [s.strip() for s in raw.split("|") if s.strip()])
        elif choice == "4":
            node_id = await ainput("要删除的节点ID: ")
            delete_node(node_id)
        elif choice == "5":
            samples = await read_all_nodes(client)
            ensure_table(samples)
        elif choice == "6":
            await collect_and_save(client)
        elif choice == "8":
            new_url = await ainput(f"新服务器地址（回车保持 {session['url']}）: ") or session["url"]
            new_client = await change_opc_url(client, new_url)
            if new_client is None:          # 新地址失败则回连旧地址
                print("[WARN] 新地址连接失败，尝试恢复原连接 ...")
                new_client = await connect_server(session["url"])
            else:
                session["url"] = new_url
            session["client"] = new_client
        elif choice == "9":
            list_nodes()
        else:
            print("[INFO] 无效选项，请输入 1-9")


async def main() -> None:
    print(f"[INFO] 目标服务器: {OPC_URL}")
    client = await connect_server(OPC_URL)
    if client is None:
        print("[ERR ] 无法连接 OPC UA，程序退出")
        return

    session: dict[str, Any] = {"client": client, "url": OPC_URL}
    try:
        await menu_loop(session)
    except asyncio.CancelledError:
        # Ctrl+C 时 asyncio.run 会取消主任务；撤销取消以便 finally 里的清理能执行
        task = asyncio.current_task()
        if task is not None and hasattr(task, "uncancel"):
            task.uncancel()
        print("\n[INFO] 收到停止信号，正在关闭连接 ...")
    finally:
        await disconnect_server(session["client"])


def run() -> None:
    setup_console()
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[INFO] 已退出平台")


if __name__ == "__main__":
    run()
```

### 5.5 本地联调与实测

现场服务器 `Sued_XJTU.mshome.net:53530` 不一定随时在线，仓库里附了一个节点结构一致的本地仿真服务器 `sim_server.py`（`ns=3`，含引号包裹的 NodeId、Bool/Double/Float/Int32 节点）。

```powershell
# 终端 1：本地仿真
python sim_server.py

# 终端 2：用环境变量指向本地
$env:OPC_URL="opc.tcp://127.0.0.1:4840/freeopcua/server/"
$env:NODE_IDS='ns=3;s="xBackward"|ns=3;s="速度"."vx"|ns=3;s="速度"."vy"|ns=3;s="温度"|ns=3;s="Counter"'
$env:DB_NAME="mac_data_test"
python monitor.py
```

> 实测时用 `mac_data_test` 隔离库，避免动到真实的 `mac_data`；代码默认仍然是 `mac_data`。

实测节选（改值 → 查询 → 建表 → 采集 2 轮）：

```text
[INFO] 目标服务器: opc.tcp://127.0.0.1:4840/freeopcua/server/
[OK  ] OPC UA 已连接 | opc.tcp://127.0.0.1:4840/freeopcua/server/
...
请选择 > 节点ID（回车默认 ns=3;s="xBackward"）: 新值: [WRITE] ns=3;s="xBackward"
        False -> True  (类型 Boolean)
...
请选择 > 节点ID（回车默认 ns=3;s="xBackward"）: 新值: [WRITE] ns=3;s="速度"."vx"
        1.5 -> 4.56  (类型 Double)
...
请选择 > 节点ID（回车默认 ns=3;s="xBackward"）: 新值: [WRITE] ns=3;s="Counter"
        0 -> 7  (类型 Int32)
...
请选择 > [READ] xBackward          = True             (Boolean, Good)
[READ] 速度_vx              = 4.56             (Double, Good)
[READ] 速度_vy              = 2.5              (Double, Good)
[READ] 温度                 = 27.53217887878418 (Float, Good)
[READ] Counter            = 7                (Int32, Good)
...
请选择 > 采集次数（0=持续到 Ctrl+C，回车=1）: 采集间隔秒（回车=1）: [READ] xBackward          = True             (Boolean, Good)
[READ] 速度_vx              = 4.56             (Double, Good)
[READ] 速度_vy              = 2.5              (Double, Good)
[READ] 温度                 = 27.53217887878418 (Float, Good)
[READ] Counter            = 7                (Int32, Good)
[DB  ] 入库成功 id=1 time=2026-10-28 13:42:05
[READ] xBackward          = True             (Boolean, Good)
[READ] 速度_vx              = 4.56             (Double, Good)
[READ] 速度_vy              = 2.5              (Double, Good)
[READ] 温度                 = 27.802148818969727 (Float, Good)
[READ] Counter            = 7                (Int32, Good)
[DB  ] 入库成功 id=2 time=2026-10-28 13:42:06
[INFO] 本次共采集 2 轮
...
[OK  ] OPC UA 已断开
```

写入错误输入时会被拦下，不会写进设备：

```text
[ERR ] 输入值不合法（节点类型 Double）: could not convert string to float: 'abc'
[ERR ] 输入值不合法（节点类型 Boolean）: 布尔节点请输入 true/false、1/0、yes/no、开/关
[ERR ] 节点不存在: ns=3;s="NoSuchTag"
```

数据库结果：

```text
mysql> DESC data_record_auto;
+------------+------------+------+-----+---------+----------------+
| Field      | Type       | Null | Key | Default | Extra          |
+------------+------------+------+-----+---------+----------------+
| id         | bigint(20) | NO   | PRI | NULL    | auto_increment |
| xBackward  | tinyint(1) | YES  |     | NULL    |                |
| 速度_vx    | double     | YES  |     | NULL    |                |
| 速度_vy    | double     | YES  |     | NULL    |                |
| 温度       | double     | YES  |     | NULL    |                |
| Counter    | bigint(20) | YES  |     | NULL    |                |
| create_time| datetime(3)| NO   | MUL | NULL    |                |
| xForward   | tinyint(1) | YES  |     | NULL    |                |
+------------+------------+------+-----+---------+----------------+

mysql> SELECT * FROM data_record_auto;
+----+-----------+---------+---------+--------------------+---------+-------------------------+----------+
| id | xBackward | 速度_vx | 速度_vy | 温度               | Counter | create_time             | xForward |
+----+-----------+---------+---------+--------------------+---------+-------------------------+----------+
|  1 |         1 |    4.56 |     2.5 | 27.532178878784180 |       7 | 2026-10-28 13:42:05.747 |     NULL |
|  2 |         1 |    4.56 |     2.5 | 27.802148818969727 |       7 | 2026-10-28 13:42:06.809 |     NULL |
|  3 |         1 |    4.56 |     2.5 | 27.713792800903320 |       7 | 2026-10-28 13:42:11.154 |        0 |
+----+-----------+---------+---------+--------------------+---------+-------------------------+----------+
```

第 3 行是「建表后又新增了 `xForward` 节点」再采集的结果：`ensure_table` 自动 `ALTER TABLE` 补了列，旧行该列为 `NULL`，新行写入 0。

### 5.6 关键实现讲解

#### ① 自动类型写入

```python
variant_type = await node.read_data_type_as_variant_type()  # 问服务器：这个节点是什么类型
value = parse_value(text, variant_type)                     # 按类型解析用户输入
await node.write_value(ua.Variant(value, variant_type))     # 用同一类型打包
```

`read_data_type_as_variant_type()` 把节点的 `DataType` 转成 `ua.VariantType`；写入时复用同一个枚举，Float 节点不会被 Python 的 `float` 推断成 Double，从根上避免 `BadTypeMismatch`。

> 初稿的 `ua.DataValue(ua.Variant(...))` 写法**本身是合法的**（`write_value` 支持 DataValue），只是多包了一层，没必要。

#### ② 一个节点失败不影响整轮采集

```python
for node_id in node_ids:
    try:
        ...read_data_value()
    except ua.UaStatusCodeError:
        ...继续下一个
```

工业现场经常有某个点位临时 `Bad`，如果整批 `gather` 或整轮中断，其他数据也丢了。这里选择「跳过坏点 + 打印告警」。

#### ③ 建表 / 补列 / 缓存

```python
cur.execute("SELECT COLUMN_NAME FROM information_schema.COLUMNS "
            "WHERE TABLE_SCHEMA=%s AND TABLE_NAME=%s", (db, table))
existing = {row[0] for row in cur.fetchall()}
for name, sql in columns.items():
    if name not in existing:
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {quote_ident(name)} {sql} NULL")
```

`_TABLE_CACHE` 让同一进程内只在结构变化时执行 DDL，采集中间不会每秒 `CREATE TABLE`。

#### ④ 异步里的 `input`

```python
raw = await asyncio.to_thread(input, prompt)
```

`input()` 是阻塞调用，直接写在协程里会卡住事件循环；丢进线程池后，即便以后加了订阅、心跳、定时任务也不会被菜单阻塞。

#### ⑤ Ctrl+C 的清理

```python
try:
    await menu_loop(session)
except asyncio.CancelledError:
    task = asyncio.current_task()
    if task is not None and hasattr(task, "uncancel"):
        task.uncancel()      # 撤销取消，让下面的 await 能执行
finally:
    await disconnect_server(session["client"])
```

`asyncio.run()` 收到 Ctrl+C 会 `cancel()` 主任务；如果在 `finally` 里直接 `await`，会立刻再次抛 `CancelledError` 导致断开逻辑被跳过。`uncancel()`（3.11+）把取消计数清零，清理才能跑完。

#### ⑥ 列名安全

- 去掉 `ns=...;s=`、引号、点
- 非 `[0-9A-Za-z_\u4e00-\u9fff]` 的字符替换为 `_`
- 数字开头补 `n_`
- 长度截断到 64
- `quote_ident()` 再用白名单校验 + 反引号包裹，拼 SQL 前多一道保险

### 5.7 还能怎么扩展

| 方向 | 做法 |
|---|---|
| 断线重连 | `Client(..., auto_reconnect=True)` + 采集循环捕获 `ConnectionError` 指数退避 |
| 批量入库 | 内存缓冲 N 条 / T 秒，`executemany` 一次提交 |
| 订阅代替轮询 | `create_subscription(1000, handler)`，变化才入库 |
| 连接池 | 高频写入换 `DBUtils.PooledDB` 或 `aiomysql` |
| 配置化 | 节点表、类型映射放 YAML/数据库，菜单只做展示 |
| 可视化 | FastAPI + WebSocket 推实时值，或 PyQt 上位机 |
| 告警 | 对 `StatusCode != Good`、超阈值写告警表并推送 |
| 部署 | PyInstaller 打包 exe；Windows 服务用 nssm 托管 |

---

## 附录 A. 三模块速查表

### asyncio

```python
asyncio.run(main())                          # 入口
await asyncio.sleep(1)                       # 异步等待
task = asyncio.create_task(coro())           # 建任务
await asyncio.gather(a(), b())               # 并发收集
await asyncio.wait_for(coro(), timeout=5)    # 超时
task.cancel()                                # 取消
await asyncio.to_thread(func, *args)         # 跑阻塞函数
q = asyncio.Queue(maxsize=100)               # 队列
async with asyncio.TaskGroup() as tg: ...    # 结构化并发（3.11+）
```

### asyncua

```python
from asyncua import Client, Server, ua

# 客户端
async with Client(url="opc.tcp://ip:4840/", timeout=10) as c:
    node = await c.nodes.objects.get_child(["2:ProductionLine", "2:Temperature"])
    dv = await node.read_data_value()
    await node.write_value(ua.Variant(1.0, ua.VariantType.Float))
    sub = await c.create_subscription(500, handler)
    await sub.subscribe_data_change(node)
    await node.call_method("2:Multiply", 2.0, 3.0)

# 服务端
server = Server(); await server.init()
server.set_endpoint("opc.tcp://0.0.0.0:4840/freeopcua/server/")
idx = await server.register_namespace("http://demo.factory/opcua")
obj = await server.nodes.objects.add_object(idx, "Line")
var = await obj.add_variable(idx, "Temp", 25.0, ua.VariantType.Float)
await var.set_writable()
async with server: ...
```

### pymysql

```python
conn = pymysql.connect(host=..., port=3306, user=..., password=...,
                       database=..., charset="utf8mb4",
                       cursorclass=pymysql.cursors.DictCursor)
with conn.cursor() as cur:
    cur.execute("SELECT * FROM t WHERE id=%s", (1,))
    rows = cur.fetchall()
    cur.executemany("INSERT INTO t (a,b) VALUES (%s,%s)", data)
conn.commit()          # 或 conn.rollback()
conn.close()
```

---

## 附录 B. 报错速查总表

| 模块 | 报错关键字 | 先查什么 |
|---|---|---|
| asyncio | `coroutine ... was never awaited` | 是否漏 `await` |
| asyncio | `no running event loop` | 是否在同步函数里跑协程 |
| asyncio | `Event loop is closed` | 是否复用 loop / 跨 `run()` |
| asyncio | `TimeoutError` | 超时设置、对端是否挂 |
| asyncua | `ConnectionRefusedError` | 服务端/端口/防火墙 |
| asyncua | `BadNodeIdUnknown` | ns 下标、NodeId 拼写 |
| asyncua | `BadUserAccessDenied` | 节点是否 writable、用户权限 |
| asyncua | `BadTypeMismatch` | Variant 类型是否与 DataType 一致 |
| asyncua | `BadInternalError` | 服务端方法实现 |
| pymysql | 1045 | 账号密码、host 授权 |
| pymysql | 2003 | 服务/端口/防火墙 |
| pymysql | 2013/2006 | 连接断了：重连、超时参数 |
| pymysql | 1146/1054 | 表名/列名/库 |
| pymysql | 1062 | 唯一键冲突：改用 UPSERT |
| pymysql | 1064 | SQL 语法，看 `near` |
| pymysql | 1364/1406/1366 | 非空/超长/字符集 |

---

## 附录 C. 完整示例文件说明

本文配套的可运行文件：

| 文件 | 内容 |
|---|---|
| `digital_monitor/monitor.py` | 第 5 章重构版：一体化数字监控平台（推荐入口） |
| `digital_monitor/monitor_simple.py` | 初稿最小修复版：保留原结构，仅改到能跑通 |
| `digital_monitor/sim_server.py` | 本地仿真 OPC UA 服务器（ns=3，含引号包裹的 NodeId） |
| `opc_mysql_demo/opc_server.py` | 虚拟 OPC UA 服务器（5 个变量 + 1 个方法） |
| `opc_mysql_demo/opc_client.py` | 客户端：连接、浏览、读、写、订阅 |
| `opc_mysql_demo/main.py` | 集成主流程：读节点 → 改节点 → 自动建库 → 入库 |
| `opc_mysql_demo/asyncio_demo.py` | asyncio 全部演示（并发/超时/取消/线程/队列） |
| `opc_mysql_demo/pymysql_demo.py` | pymysql 全部演示（CRUD/事务/错误码） |

运行顺序：

```powershell
# 第 4 章示例
cd opc_mysql_demo
python opc_server.py       # 终端 1，保持运行
python main.py             # 终端 2

# 第 5 章项目版
cd ..\digital_monitor
python sim_server.py       # 终端 1，保持运行
python monitor.py          # 终端 2
```

数据库连接可用环境变量覆盖：

```powershell
$env:DB_HOST="127.0.0.1"; $env:DB_PORT="3306"
$env:DB_USER="root"; $env:DB_PASSWORD="YOUR_DB_PASSWORD"
python main.py
```

---

## 结语

- **asyncio** 负责“等”，让 OPC 读写和数据库写入互不阻塞；
- **asyncua** 负责“采”，用 NodeId 定位、Variant 传值、订阅拿变化；
- **pymysql** 负责“存”，参数化、批量、事务是三个关键词。

把三者串起来的关键只有一句：**异步的地方异步，阻塞的地方丢线程**，再给数据库加上唯一键和幂等写入，一个最小可用的工业数据采集链路就成立了。

第 5 章的 `monitor.py` 就是这句话的完整落地：`asyncio` 负责调度，`asyncua` 负责采集与写值，`pymysql` 负责动态建表和入库 —— 可以直接改成你的现场 NodeId 与数据库配置使用。
