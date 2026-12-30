# 第2章 Python数据处理三板斧 · 完整学习笔记

> 说明：原 2.2（标准库）和 2.3（项目管理）已拆分并扩写为 [python基础1.md](python基础1.md)。本笔记保留 2.1、2.4、2.5，章节编号沿用原稿。

> 涵盖：Python 编程基础 / NumPy / Pandas / Matplotlib / Seaborn
> 笔记保留所有原始注释与代码，附带详细讲解与完整运行结果
> 按 Python 基础 → NumPy → Pandas → Matplotlib / Seaborn 顺序展开

---

## 0 本章知识地图

| 层级 | 工具 | 核心定位 | 本章覆盖 |
|---|---|---|---|
| 编程基础 | Python | 变量、容器、判断、循环、函数、模块、文件 | 语法、数据类型、控制流、函数、文件读写 |
| 工程基础 | 标准库 | 路径、时间、配置、数据对象、拷贝 | 已拆分到 [python基础1.md](python基础1.md) 第 1 章 |
| 项目管理 | Git / GitHub | 目录结构、包、入口、依赖、版本 | 已拆分到 [python基础1.md](python基础1.md) 第 2 章 |
| 数值计算基础 | NumPy | 多维数组运算与数学函数 | array运算、索引切片、形状操作、统计方法、数组类型 |
| 数据表处理 | Pandas | 结构化表格数据的分析与清洗 | Series/DataFrame、数据查看、统计、索引、分组、文件读写、清洗 |
| 数据可视化 | Matplotlib + Seaborn | 图表绘制与统计图形 | 面向对象绘图、子图布局、样式定制、Seaborn统计图 |

关系：Python 是语法底座；NumPy 是 Pandas 的底层依赖；Pandas 提供高层数据表抽象；Matplotlib / Seaborn 负责将数据转化为图形。标准库与项目管理已单独拆分到 python基础1.md。

---

# 2.1 Python 编程基础

> 对应 PPT：2.1 引言与环境、2.2 Python 语言基础、2.3 判断/循环/函数、模块与文件。
> 这一节放在 NumPy 之前：先会写 Python，再谈数据处理。

## 2.1.1 为什么用 Python 处理数据

Python 1991 年发布，特点是：

```text
语法接近自然语言
生态丰富
不需要自己“造轮子”
可以专注问题本身，而不是语言细节
```

数据科学中常用的 Python 工具：

```text
NumPy      数值数组
pandas     表格数据处理
SciPy      科学计算
Matplotlib 绘图
scikit-learn 机器学习
PyTorch    深度学习
```

Anaconda 把常用包和 Jupyter 集成在一起，适合初学者。

### Jupyter Notebook

特点：

```text
基于浏览器
代码、文字、输出放在同一个 .ipynb 文件
适合边写边看结果
适合小规模分析和可视化
```

注意：

```text
大程序、大数据集容易让浏览器卡顿
大型项目更推荐 PyCharm / VS Code
```

常用操作：

```text
Shift + Enter  运行当前单元格并跳到下一个
Ctrl + Enter   运行当前单元格
Esc + A/B      上方/下方插入单元格
```

## 2.1.2 变量、数字与运算符

变量是“给内存中的对象起名字”：

```python
a = 10
b = 3.14
name = "Python"
flag = True
```

常见类型：

| 类型 | 例子 | 说明 |
|---|---|---|
| `int` | `10` | 整数 |
| `float` | `3.14` | 浮点数 |
| `str` | `"abc"` | 字符串 |
| `bool` | `True/False` | 布尔 |
| `list` | `[1,2,3]` | 列表 |
| `tuple` | `(1,2,3)` | 元组 |
| `dict` | `{"a":1}` | 字典 |
| `set` | `{1,2,3}` | 集合 |

运算符：

```python
a + b      # 加
a - b      # 减
a * b      # 乘
a / b      # 除，结果是 float
a // b     # 整除
a % b      # 取余
a ** b     # 幂
```

原地计算：

```python
b = b + 2
b += 2      # 等价写法
```

`print`：

```python
print(a)
print("a =", a)
print(f"a = {a}")   # f-string，推荐
```

## 2.1.3 字符串与切片

字符串用单引号、双引号或三引号：

```python
s1 = 'hello'
s2 = "hello"
s3 = """第一行
第二行"""
```

### 字符串的不可变性

字符串一旦创建就不能原地修改：

```python
s = "abc"
s[0] = "A"          # TypeError
s2 = "A" + s[1:]    # 只能生成新字符串
```

所有 `s.xxx()` 方法都返回**新字符串**，不会改变原来的 `s`。

### 常用字符串方法速查

#### （1）大小写与清洗

| 方法 | 用法 | 作用 | 参数/返回值 |
|---|---|---|---|
| `lower()` | `"AbC".lower()` | 全部转小写 | 返回新字符串 |
| `upper()` | `"AbC".upper()` | 全部转大写 | 返回新字符串 |
| `capitalize()` | `"hello world".capitalize()` | 首字母大写，其余小写 | 返回新字符串 |
| `title()` | `"hello world".title()` | 每个单词首字母大写 | 返回新字符串 |
| `swapcase()` | `"AbC".swapcase()` | 大小写互换 | 返回新字符串 |
| `casefold()` | `"Straße".casefold()` | 更彻底的大小写折叠 | 适合忽略大小写比较 |
| `strip()` | `"  a  ".strip()` | 去掉两端空白 | 返回新字符串 |
| `strip(chars)` | `"xxabcxx".strip("x")` | 去掉两端指定字符 | `chars` 是字符集合，不是子串 |
| `lstrip()` | `"  a".lstrip()` | 去掉左端空白 | 返回新字符串 |
| `rstrip()` | `"a  ".rstrip()` | 去掉右端空白 | 返回新字符串 |

```python
s = "  Hello World  "
s.strip()          # 'Hello World'
s.strip().lower()  # 'hello world'
"xxabcxx".strip("x")  # 'abc'
```

#### （2）查找、计数与判断

| 方法 | 用法 | 作用 | 返回值/注意 |
|---|---|---|---|
| `find(sub)` | `s.find("world")` | 查找子串第一次出现 | 找不到返回 `-1` |
| `find(sub, start, end)` | `s.find("o", 5)` | 在切片范围查找 | 返回下标 |
| `rfind(sub)` | `s.rfind("o")` | 从右往左找 | 找不到返回 `-1` |
| `index(sub)` | `s.index("world")` | 查找子串 | 找不到抛 `ValueError` |
| `rindex(sub)` | `s.rindex("o")` | 从右往左找 | 找不到抛 `ValueError` |
| `count(sub)` | `s.count("o")` | 统计子串出现次数 | 返回 `int` |
| `startswith(prefix)` | `s.startswith("hello")` | 是否以某前缀开头 | 返回 `bool` |
| `endswith(suffix)` | `s.endswith("world")` | 是否以某后缀结尾 | 返回 `bool` |
| `in` | `"world" in s` | 是否包含子串 | 返回 `bool` |
| `isalpha()` | `"abc".isalpha()` | 是否全是字母 | 返回 `bool` |
| `isdigit()` | `"123".isdigit()` | 是否全是数字 | 返回 `bool` |
| `isalnum()` | `"abc123".isalnum()` | 是否字母或数字 | 返回 `bool` |
| `isspace()` | `" \t".isspace()` | 是否全是空白 | 返回 `bool` |
| `islower()` | `"abc".islower()` | 是否全小写 | 返回 `bool` |
| `isupper()` | `"ABC".isupper()` | 是否全大写 | 返回 `bool` |
| `isnumeric()` | `"一二三".isnumeric()` | 是否是数字字符 | 比 `isdigit` 范围更宽 |
| `isdecimal()` | `"123".isdecimal()` | 是否是十进制数字 | 适合数字校验 |

```python
s = "hello world"
s.find("o")       # 4
s.rfind("o")      # 7
s.find("z")       # -1
s.count("o")      # 2
s.startswith("he")  # True
"abc123".isalnum()  # True
```

#### （3）替换、拆分与连接

| 方法 | 用法 | 作用 | 参数/返回值 |
|---|---|---|---|
| `replace(old, new)` | `s.replace("world", "python")` | 替换全部匹配 | 返回新字符串 |
| `replace(old, new, count)` | `s.replace("o", "0", 1)` | 只替换前 `count` 个 | `count` 可选 |
| `split(sep)` | `s.split(" ")` | 按分隔符切分 | 返回 `list` |
| `split(sep, maxsplit)` | `s.split(" ", 1)` | 最多切 `maxsplit` 次 | 结果最多 `maxsplit+1` 段 |
| `rsplit(sep, maxsplit)` | `s.rsplit(" ", 1)` | 从右往左切 | 适合取最后一段 |
| `splitlines()` | `"a\nb".splitlines()` | 按行切分 | 返回 `list` |
| `partition(sep)` | `s.partition(" ")` | 切成 `(前, 分隔符, 后)` | 返回三元组 |
| `rpartition(sep)` | `s.rpartition(" ")` | 从右往左切 | 返回三元组 |
| `join(iterable)` | `" ".join(["a", "b"])` | 用字符串连接序列 | 元素必须是字符串 |
| `removeprefix(prefix)` | `"test_a".removeprefix("test_")` | 去掉前缀 | 3.9+ |
| `removesuffix(suffix)` | `"a.csv".removesuffix(".csv")` | 去掉后缀 | 3.9+ |

```python
s = "a,b,c"
s.split(",")             # ['a', 'b', 'c']
s.split(",", 1)          # ['a', 'b,c']
s.rsplit(",", 1)         # ['a,b', 'c']
",".join(["x", "y"])     # 'x,y'
"k=v".partition("=")     # ('k', '=', 'v')
```

注意：

- `split()` 不写参数时按任意空白切分，并自动去掉连续空白；
- `join` 只能连接字符串，数字要先 `str(x)`；
- `partition` 找不到分隔符时返回 `(原串, "", "")`。

#### （4）对齐、填充与格式化

| 方法/语法 | 用法 | 作用 |
|---|---|---|
| `center(width, fillchar)` | `"hi".center(6, "-")` | 居中，两侧填充 |
| `ljust(width, fillchar)` | `"hi".ljust(6, "-")` | 左对齐 |
| `rjust(width, fillchar)` | `"hi".rjust(6, "-")` | 右对齐 |
| `zfill(width)` | `"42".zfill(5)` | 左侧补 0 到指定宽度 |
| `f"{x:.2f}"` | `f"{3.14159:.2f}"` | 保留两位小数 |
| `f"{x:>10}"` | `f"{'a':>10}"` | 右对齐，宽度 10 |
| `f"{x:<10}"` | `f"{'a':<10}"` | 左对齐 |
| `f"{x:^10}"` | `f"{'a':^10}"` | 居中 |
| `f"{x:,}"` | `f"{1234567:,}"` | 千分位 |
| `f"{x:.2%}"` | `f"{0.9234:.2%}"` | 百分比，保留两位 |
| `f"{x:08.2f}"` | `f"{3.14:08.2f}"` | 总宽 8，补 0，两位小数 |

```python
name = "wt"
acc = 0.9234
print(f"{name}: {acc:.2%}")     # wt: 92.34%
print(f"{42:05d}")              # 00042
print(f"{1234567:,}")           # 1,234,567
```

旧写法也要能看懂：

```python
"%s: %.2f" % ("svm", 0.92)
"{}: {:.2f}".format("svm", 0.92)
```

新代码优先 f-string。

#### （5）编码与解码

| 方法 | 用法 | 作用 |
|---|---|---|
| `encode(encoding, errors)` | `"中文".encode("utf-8")` | `str` → `bytes` |
| `decode(encoding, errors)` | `b.decode("utf-8")` | `bytes` → `str` |

```python
b = "中文".encode("utf-8")
print(b)                    # b'\xe4\xb8\xad\xe6\x96\x87'
print(b.decode("utf-8"))    # 中文
```

文件读写时优先在 `open(..., encoding="utf-8")` 指定编码，不要依赖系统默认编码。

#### （6）字符映射（选学）

```python
table = str.maketrans("abc", "123")
"abc".translate(table)   # '123'
```

适合简单字符替换；复杂规则用 `re.sub`。

索引从 0 开始：

```text
h e l l o   w o r l d
0 1 2 3 4 5 6 7 8 9 10
```

```python
s[0]    # h
s[4]    # o
s[-1]   # d
s[-2]   # l
```

切片：

```python
s[0:5]      # hello，包含 0，不包含 5
s[:5]       # 从头到 4
s[6:]       # world
s[::2]      # 每隔一个取
s[::-1]     # 反转
```

规则：

```text
[lower:upper:step]
包含 lower，不包含 upper
step 为负时，从后往前
```

## 2.1.4 列表、元组、字典、集合

### 列表 list

```python
a = [1, 2, 3]
b = ["a", 1, True, [4, 5]]
len(a)      # 3
a[0]        # 1
a[-1]       # 3
a[0:2]      # [1,2]
```

修改：

```python
a[0] = 100
a[1:3] = [20, 30, 40]
```

### 列表常用方法

| 方法 | 用法 | 作用 | 参数/返回值 |
|---|---|---|---|
| `append(x)` | `a.append(4)` | 末尾添加一个元素 | 原地修改，返回 `None` |
| `extend(iterable)` | `a.extend([4, 5])` | 把序列元素逐个加入 | 原地修改 |
| `insert(i, x)` | `a.insert(1, 9)` | 在下标 `i` 前插入 | 原地修改 |
| `remove(x)` | `a.remove(2)` | 删除第一个值为 `x` 的元素 | 找不到抛 `ValueError` |
| `pop()` | `a.pop()` | 删除并返回末尾元素 | 空列表抛 `IndexError` |
| `pop(i)` | `a.pop(0)` | 删除并返回下标 `i` 元素 | `i` 可为负 |
| `clear()` | `a.clear()` | 清空列表 | 原地修改 |
| `count(x)` | `a.count(1)` | 统计 `x` 出现次数 | 返回 `int` |
| `index(x)` | `a.index(2)` | 查找 `x` 第一次出现 | 找不到抛 `ValueError` |
| `index(x, start, end)` | `a.index(2, 1, 4)` | 在切片范围查找 | 返回下标 |
| `sort()` | `a.sort()` | 原地升序排序 | 返回 `None` |
| `sort(reverse=True)` | `a.sort(reverse=True)` | 原地降序 | 返回 `None` |
| `sort(key=...)` | `a.sort(key=abs)` | 按指定函数排序 | 返回 `None` |
| `reverse()` | `a.reverse()` | 原地反转 | 返回 `None` |
| `copy()` | `b = a.copy()` | 浅拷贝 | 返回新列表 |

```python
a = [3, 1, 2]
a.sort()                 # [1, 2, 3]
a.sort(reverse=True)     # [3, 2, 1]
a.sort(key=lambda x: -x) # 按相反数排序，效果同降序

a = [1, 2, 3]
a.append([4, 5])   # [1, 2, 3, [4, 5]]，一个元素
a = [1, 2, 3]
a.extend([4, 5])   # [1, 2, 3, 4, 5]，两个元素
```

`append` 与 `extend` 的区别：

```text
append(x)：把 x 当成一个整体放进去
extend(seq)：把 seq 里的元素逐个放进去
```

`sort` 与 `sorted` 的区别：

```python
a = [3, 1, 2]
b = sorted(a)      # 返回新列表，a 不变
a.sort()           # 原地排序，返回 None
```

### 列表相关的内置函数

| 函数 | 用法 | 作用 | 返回值 |
|---|---|---|---|
| `len(seq)` | `len(a)` | 元素个数 | `int` |
| `sum(seq)` | `sum(a)` | 求和 | 数值 |
| `min(seq)` | `min(a)` | 最小值 | 元素 |
| `max(seq)` | `max(a)` | 最大值 | 元素 |
| `sorted(seq)` | `sorted(a)` | 返回排序后的新列表 | `list` |
| `sorted(seq, key=..., reverse=...)` | `sorted(a, key=abs)` | 自定义排序 | `list` |
| `reversed(seq)` | `list(reversed(a))` | 反向迭代器 | 迭代器 |
| `enumerate(seq, start=0)` | `list(enumerate(a))` | 同时拿下标和值 | 迭代器 |
| `zip(a, b)` | `list(zip(a, b))` | 并行配对 | 迭代器，长度取最短 |
| `map(func, seq)` | `list(map(str, a))` | 对每个元素应用函数 | 迭代器 |
| `filter(func, seq)` | `list(filter(bool, a))` | 保留函数为真的元素 | 迭代器 |
| `any(seq)` | `any(a)` | 是否有真值 | `bool` |
| `all(seq)` | `all(a)` | 是否全为真 | `bool` |

```python
a = [3, 1, 2]
sum(a)                 # 6
sorted(a)              # [1, 2, 3]
list(reversed(a))      # [2, 1, 3]
list(enumerate(a))     # [(0, 3), (1, 1), (2, 2)]
list(zip(a, ["x", "y", "z"]))  # [(3, 'x'), (1, 'y'), (2, 'z')]
list(map(str, a))      # ['3', '1', '2']
list(filter(lambda x: x > 1, a))  # [3, 2]
any([0, "", None])     # False
all([1, "a", True])    # True
```

注意：

- `map` / `filter` / `zip` / `reversed` 返回的是**迭代器**，只能遍历一次；需要列表时用 `list(...)`；
- `zip` 以最短序列为准，长度不一致会截断；
- `sorted` 的 `key` 接收函数，`reverse` 接收 `bool`；
- 列表推导式见 2.1.7，不要和 `map/filter` 混着背，按可读性选择。

### 列表的浅拷贝

```python
a = [1, 2, 3]
b = a          # b 和 a 是同一个列表
c = a.copy()   # 浅拷贝，外层新列表
d = a[:]       # 也是浅拷贝
```

如果列表里还有嵌套列表，浅拷贝的内层仍然共享；需要完全独立时用 `copy.deepcopy`（见 2.2.8）。

列表可以嵌套：

```python
matrix = [[1,2,3], [4,5,6]]
matrix[1][2]   # 6
```

### 元组 tuple

```python
t = (1, 2, 3)
t[0]      # 1
t[1:]     # (2,3)
```

特点：

```text
有序
不可变
可以作为字典的键
```

### 字典 dict

```python
d = {"name": "张三", "age": 20}
d["name"]           # 张三
d["city"] = "西安"   # 新增
d["age"] = 21        # 修改
"name" in d          # True
```

方法：

```python
d.keys()
d.values()
d.items()
d.get("name")
d.get("not_exist", "默认值")
d.update({"age": 22})
d.pop("city")
```

注意：

```text
字典的键必须是不可变类型
常用 int / str / tuple 做键
浮点数做键可能因精度问题出错
字典不保证按插入顺序（新版本保留插入顺序，但不要依赖下标）
```

### 集合 set

```python
s = {1, 2, 3}
s.add(4)
s.remove(1)
s & {3,4}    # 交集
s | {3,4}    # 并集
```

用途：

```text
去重
成员判断
集合运算
```

## 2.1.5 赋值机制：变量不是盒子

Python 变量是“指向对象的引用”：

```python
x = [1, 2, 3]
y = x
y.append(4)
print(x)   # [1,2,3,4]
```

因为 `x` 和 `y` 指向同一个列表。

判断是否是同一个对象：

```python
id(x)
x is y
```

复制：

```python
y = x.copy()      # 浅拷贝
import copy
z = copy.deepcopy(x)  # 深拷贝
```

区别：

```text
=      绑定同一个对象
copy() 新列表，但内部嵌套对象仍共享
deepcopy 递归复制
```

## 2.1.6 判断语句

```python
x = 10

if x > 0:
    print("正数")
elif x == 0:
    print("零")
else:
    print("负数")
```

注意：

```text
if / elif / else 后面有冒号
代码块靠缩进
elif 可以没有或多个
else 最多一个
```

组合条件：

```python
if x > 0 and x < 100:
    ...

if x < 0 or x > 100:
    ...

if not flag:
    ...
```

闰年判断：

```python
year = 2024
if (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:
    print("闰年")
else:
    print("平年")
```

## 2.1.7 循环

### while

```python
i = 0
total = 0
while i < 100:
    total += i
    i += 1
print(total)
```

### for / range

```python
for i in range(5):
    print(i)       # 0 1 2 3 4

for i in range(1, 6):
    print(i)       # 1 2 3 4 5

for i in range(1, 10, 2):
    print(i)       # 1 3 5 7 9
```

### break / continue

```python
for i in range(10):
    if i == 5:
        break      # 跳出整个循环
    print(i)

for i in range(10):
    if i % 2 == 0:
        continue   # 跳过本次，继续下一次
    print(i)
```

### 循环 else

```python
for i in range(5):
    if i == 3:
        break
else:
    print("循环正常结束")
```

注意：

```text
break 结束循环时，else 不执行
循环自然结束，else 执行
```

### 列表推导式

```python
squares = [x*x for x in range(1, 11)]
even = [x for x in range(20) if x % 2 == 0]
```

等价于：

```python
squares = []
for x in range(1, 11):
    squares.append(x*x)
```

## 2.1.8 函数

```python
def add(a, b):
    return a + b

print(add(1, 2))
```

规则：

```text
def 定义函数
参数用逗号隔开
函数体缩进
return 返回结果
没有 return 时返回 None
```

默认参数：

```python
def greet(name, greeting="你好"):
    return f"{greeting}，{name}"

greet("张三")
greet("张三", "Hello")
```

关键字参数：

```python
def area(width, height):
    return width * height

area(width=3, height=4)
```

不定参数：

```python
def total(*args):
    return sum(args)

def show(**kwargs):
    for k, v in kwargs.items():
        print(k, v)
```

区别：

```text
*args   位置参数打包成 tuple
**kwargs 关键字参数打包成 dict
```

lambda：

```python
f = lambda x: x + 1
print(f(2))   # 3
```

适合简单的一行函数，不适合复杂逻辑。

## 2.1.9 模块、包与导入

一个 `.py` 文件就是一个模块：

```python
# ex1.py
PI = 3.14

def add(a, b):
    return a + b
```

导入：

```python
import ex1
print(ex1.PI)
print(ex1.add(1, 2))

from ex1 import add, PI
print(add(1, 2))

import ex1 as m
print(m.PI)
```

包的目录：

```text
foo/
├── __init__.py
├── bar.py
└── baz.py
```

```python
from foo.bar import func
```

`__init__.py` 表示目录是一个包。

`__name__`：

```python
if __name__ == "__main__":
    test()
```

作用：

```text
直接运行文件时执行 test()
被 import 时不执行 test()
```

搜索路径：

```python
import sys
print(sys.path)
sys.path.append("D:/my_python")
```

常见标准库：

```text
os、sys、math、random
csv、json、pickle
gzip、zipfile
datetime、collections
```

## 2.1.10 文件读写

### 读文件

```python
f = open("data.txt", "r", encoding="utf-8")
text = f.read()
f.close()
```

逐行：

```python
with open("data.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

`readlines`：

```python
with open("data.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
```

### 写文件

```python
with open("out.txt", "w", encoding="utf-8") as f:
    f.write("hello\n")
    f.write("world\n")
```

模式：

| 模式 | 含义 |
|---|---|
| `"r"` | 读，文件不存在报错 |
| `"w"` | 写，覆盖已有内容 |
| `"a"` | 追加 |
| `"r+"` | 读写 |
| `"b"` | 二进制，如 `"rb"` |

推荐 `with open(...) as f`：

```text
自动关闭文件
异常时也能关闭
```

## 2.1.11 本章练习

1. 输入一个年份，判断是不是闰年。
2. 求 1 到 100 的偶数和。
3. 求 1! + 2! + ... + 20!。
4. 用列表推导式生成 1~20 中所有能被 3 整除的数的平方。
5. 用函数封装“求三个数最大值”。
6. 写一个函数，接收任意多个数，返回平均值和大于平均值的数。
7. 读取 `data.txt`，统计行数。
8. 把列表写入文件，每行一个元素。

## 2.1.12 Python 基础速查

```text
变量：名字指向对象
数字：int / float
字符串：索引、切片、拼接
列表：可变、有序
元组：不可变、有序
字典：键值对
集合：去重、集合运算
判断：if / elif / else + 缩进
循环：while / for / range / break / continue
函数：def / return / 默认参数 / *args / **kwargs / lambda
模块：import / from ... import
文件：open / with / read / write
```

---

# 2.4 NumPy 基础

> NumPy（Numerical Python）是 Python 科学计算的核心基础库。它提供了高性能的多维数组对象 `ndarray`，以及丰富的数学运算函数。几乎所有 Python 数据分析工具（Pandas、Scikit-learn、SciPy）都构建在 NumPy 之上。

```python
import numpy as np
```

## 2.4.1 array 运算

Python 原生列表 `list` 不支持直接进行数学运算。转换为 NumPy 的 `array`（即 `ndarray` 对象）后，就可以对整个数组进行逐元素的加减乘除和幂运算——这称为**向量化操作（vectorization）**，性能远超 Python 的 for 循环。

```python
a = [1, 2, 3]
a = np.array(a)       # 将 list 转为 ndarray
b = np.array([3, 4, 5])
print(a)              # [1 2 3]
print(a + b)          # 逐元素加法
print(a * b)          # 逐元素乘法
print(a ** b)         # 逐元素幂运算
```

**运行结果：**
```
a: [1 2 3]
a+b: [4 6 8]
a*b: [ 3  8 15]
a**b: [  1  16 243]
```

【讲解】`a + 1` 不会报错但也不会修改 `a`（需要赋值回去）。NumPy 的 `+`、`*`、`**` 全部是逐元素操作，不是矩阵乘法（矩阵乘法用 `@` 或 `np.dot`）。这是 NumPy 与 MATLAB 的重要区别之一。

## 2.4.2 size 函数

`size` 属性返回数组中元素的总个数。

```python
print(a.size)         # 查看元素数目（属性）
print(np.size(a))     # 或者用函数形式
```

**运行结果：**
```
a.size: 3
np.size(a): 3
```

【讲解】两种写法等价：`a.size` 是 ndarray 的属性，`np.size(a)` 是函数形式。属性形式更常用。

## 2.4.3 检索与切片

### 一维索引与切片

```python
a = np.array([0, 1, 2, 3])
print(a[2])           # 索引：取第3个元素（0-based）
print(a[1:-2])        # 切片：前有后没有，-1 为最后一个
```

**运行结果：**
```
a[2]: 2
a[1:-2]: [1]
```

【讲解】切片语法 `a[start:end]` 遵循「前含后不含」原则，即包含 `start` 位置的元素，不包含 `end` 位置的元素。负数索引从末尾倒着数：`-1` 是最后一个，`-2` 是倒数第二个。`a[1:-2]` 取的是索引 1 到倒数第 2 个（不含），这里 `a = [0,1,2,3]`，`-2` 指向 `2`，所以取的是 `[1]`。

### 多维数组索引

```python
a = np.array([[0,1,2,3,4,5],[10,11,12,13,14,15],
              [20,21,22,23,24,25],[30,31,32,33,34,35],
              [40,41,42,43,44,45],[50,51,52,53,54,55]])
print(a[1, 3])        # 第2行第4列 → 13
print(a[4:, 4:])      # 从第5行开始、从第5列开始的子矩阵
```

**运行结果：**
```
a[1,3]: 13
a[4:,4:]:
[[44 45]
 [54 55]]
```

【讲解】多维数组用逗号分隔各维度的索引。`a[4:, 4:]` 中：第一个 `4:` 表示从索引 4（第5行）到最后一行，第二个 `4:` 表示从索引 4（第5列）到最后一列。同时注意注释中的重点：**切片返回的是原数组的视图（view），修改切片会影响原数组**，这与 Python 列表的行为截然不同。

### 花式索引（Fancy Indexing）

```python
a = np.arange(0, 80, 10)   # 等价于 array([0,10,20,30,40,50,60,70])
indices = [1, 2, -3]       # 直接用下标列表指定
mask = np.array([0,1,1,0,0,1,0,0], dtype=bool)  # 布尔掩码
print(a[indices])           # [10 20 50]
print(a[mask])              # [10 20 50]
```

**运行结果：**
```
a[indices]: [10 20 50]
a[mask]: [10 20 50]
```

【讲解】`arange(start, stop, step)` 生成等差数组，语法与 `range` 相同但返回 ndarray（注意：`stop` 不含）。花式索引有两种形式：(1) 直接指定位置列表；(2) 用布尔数组做掩码筛选。**关键区别**：花式索引返回的是原数组的**复制（copy）**，不是视图，修改它不会影响原数组。这与切片截然不同。

### 二维花式索引

```python
a = np.array([[0,1,2,3,4,5],[10,11,12,13,14,15],
              [20,21,22,23,24,25],[30,31,32,33,34,35],
              [40,41,42,43,44,45],[50,51,52,53,54,55]])
print(a[(0,1,2,3,4), (1,2,3,4,5)])   # 行和列一一对应取点
print(a[3:, (0,2,5)])                # 行切片+列花式索引
mask = np.array([0,1,1,0,0,1], dtype=bool)
print(a[mask, 2])                     # 布尔行索引 + 固定列
```

**运行结果：**
```
a[(0,1,2,3,4),(1,2,3,4,5)]: [ 1 12 23 34 45]
a[3:,(0,2,5)]:
[[30 32 35]
 [40 42 45]
 [50 52 55]]
a[mask,2]: [12 22 52]
```

【讲解】`a[(行元组), (列元组)]` 是「一一配对」：依次取 (0,1)、(1,2)、(2,3)...即矩阵的对角线上方元素。`a[3:, (0,2,5)]` 混合了切片（行）和花式索引（列），结果是行 3~5 与列 0、2、5 的交集。

### where() 语句

```python
a = np.array([0, 12, 5, 20])
print(np.where(a))          # 返回所有非0元素的索引
print(a > 10)               # 布尔比较
print(np.where(a > 10))     # 返回大于10的索引位置
```

**运行结果：**
```
np.where(a): (array([1, 2, 3]),)
a>10: [False  True False  True]
np.where(a>10): (array([1, 3]),)
```

【讲解】`np.where(condition)` 返回满足条件的索引元组（一维时是单元素元组）。`a > 10` 直接返回布尔数组。`np.where` 本质上就是生成花式索引所需的掩码。

## 2.4.4 shape 函数与形状操作

```python
c = np.array([1, 2, 3, 4])
print(c.shape)            # (4,) → 一维数组，4个元素
c.shape = 2, 2            # 直接修改形状：变为2行2列
print(c + c)
```

**运行结果：**
```
c.shape: (4,)
c+c:
[[2 4]
 [6 8]]
```

【讲解】`shape` 是一个元组，表示数组在每个维度上的大小。直接给 `shape` 属性赋值会原地改变数组形状（不改变数据），前提是新形状的总元素数必须与原数组相同。也可以用 `c.reshape(2, 2)` 创建新数组而不改变原数组。

## 2.4.5 max / min / mean / std 与归一化

```python
np.random.seed(42)
m = np.random.randn(2, 3)  # 生成 2行×3列 的标准正态分布随机数
print(m)
print(m.mean())             # 所有元素的均值
print(np.mean(m))           # 等价写法
print(m.max(), m.min())     # 最大值和最小值
m_norm = (m - m.min()) / (m.max() - m.min())   # Min-Max 归一化
```

**运行结果：**
```
m:
[[ 0.49671415 -0.1382643   0.64768854]
 [ 1.52302986 -0.23415337 -0.23413696]]
m.mean(): 0.3434796524460415
np.mean(m): 0.3434796524460415
m.max(): 1.5230298564080254 m.min(): -0.23415337472333597
m_norm:
[[4.15931313e-01 5.45697636e-02 5.01849720e-01]
 [1.00000000e+00 0.00000000e+00 9.34323403e-06]]
```

【讲解】`randn(x, y)` 生成 x 行 y 列、服从 N(0,1) 标准正态分布的随机数。`mean()`、`max()`、`min()` 默认对全部元素操作；也可以指定 `axis` 参数按行或按列计算（如 `m.mean(axis=0)` 对每一列求均值）。

Min-Max 归一化公式：`x_norm = (x - min) / (max - min)`，将数据线性映射到 [0, 1] 区间。这是数据预处理中最常用的归一化方法之一。

## 2.4.6 NumPy 数组类型与转换

```python
a = np.array([0, 1.0, 2, 3])
print(a.dtype)   # float64 — 只要列表中有浮点数，全部转为浮点
```

**运行结果：**
```
a.dtype: float64
```

【讲解】NumPy 会自动推断数据类型：混合整数和浮点数时，统一转为浮点（避免精度损失）。默认浮点是 `float64`（双精度），整数是 `int64`。

```python
a = np.array([0, 1.0, 2, 3], dtype=np.float32)  # 指定为单精度
print(a.dtype)   # float32

a = np.array([1, 1.2, 'hello', [10, 20, 30]], dtype=object)  # object类型，可存任意Python对象
print(a * 2)
```

**运行结果：**
```
a.dtype: float32
a*2: [2 2.4 'hellohello' list([10, 20, 30, 10, 20, 30])]
```

【讲解】`dtype=object` 时数组退化为 Python 对象的容器，不再有向量化加速——元素操作走 Python 层面。注意 `'hello' * 2` = `'hellohello'`（字符串重复），列表 `* 2` 也是重复拼接，这不是数值运算。

### asarray 与 astype 的区别

```python
# asarray：尽量不复制，返回原数组本身（如果类型匹配）
a = np.array([1.5, -3])
print(np.asarray(a, dtype=np.uint8))  # 截断小数 → [1 253]
print(a)                               # 原数组不变

a = np.array([1.5, -3], dtype=np.float32)
print(np.asarray(a, dtype=np.float64))  # 类型不同 → 返回新数组
b = np.asarray(a, np.float32)
print(a is b)  # True — 类型相同，asarray 返回原数组本身

# astype：始终返回新数组的一份复制
a = np.array([1.5, -3], dtype=np.float32)
b = a.astype(np.float32)
print(a is b)  # False — 即使类型相同也返回新副本
```

**运行结果：**
```
np.asarray(a,dtype=np.uint8): [  1 253]
a: [ 1.5 -3. ]
np.asarray(a,dtype=np.float64): [ 1.5 -3. ]
a is b: True
[ 1.5 -3. ]
[ 1.5 -3. ]
a is b: False
```

【讲解】

| 方法 | 是否复制 | 适用场景 |
|---|---|---|
| `np.asarray()` | 类型匹配时不复制，返回原数组引用 | 希望节省内存，知道可能不需要类型转换 |
| `a.astype()` | 始终复制，返回新数组 | 确保得到独立副本，无论类型是否相同 |

**记忆要点**：asarray — "as-is"，尽可能保持原样；astype — "copy"，一定是复制。负数转为无符号整数（uint8）时会发生回绕：`-3` 的二进制补码解释为 uint8 就是 253。

## 2.4.7 NumPy 进阶：axis、广播、拼接、排序、统计

### axis 到底怎么数

```python
a = np.array([[1, 2, 3],
              [4, 5, 6]])

print(a.sum())          # 21
print(a.sum(axis=0))    # [5 7 9]   沿行方向压扁 → 每列的和
print(a.sum(axis=1))    # [6 15]    沿列方向压扁 → 每行的和
```

记忆：

```text
axis=0：跨行计算，结果长度 = 列数
axis=1：跨列计算，结果长度 = 行数
```

### 广播 broadcasting

```python
a = np.array([[1, 2, 3],
              [4, 5, 6]])

print(a + 10)                 # 标量广播
print(a + np.array([10, 20, 30]))  # 形状 (3,) → 广播到每一行
print(a + np.array([[10], [20]]))  # 形状 (2,1) → 广播到每一列
```

广播规则：

```text
从右往左比较维度
维度相等，或其中一个为 1，或其中一个缺失 → 可以广播
否则报错
```

例：

```text
(2,3) + (3,)   → (2,3)
(2,3) + (2,1)  → (2,3)
(2,3) + (2,)   → 报错（2 和 3 不能对齐）
```

### 拼接与堆叠

```python
a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6]])

print(np.concatenate([a, b], axis=0))  # 竖直拼，形状 (3,2)
print(np.concatenate([a, a], axis=1))  # 水平拼，形状 (2,4)

print(np.vstack([a, b]))               # 竖直堆叠
print(np.hstack([a, a]))               # 水平堆叠
print(np.stack([a, a], axis=0).shape)  # (2,2,2)：新增一个维度
```

区别：

| 函数 | 作用 |
|---|---|
| `concatenate` | 沿已有维度拼接 |
| `vstack` / `hstack` | 竖直/水平堆叠 |
| `stack` | 新增一个维度 |
| `split` | 切分数组 |

### 排序、索引、去重

```python
x = np.array([3, 1, 2, 5, 4])

print(np.sort(x))                 # [1 2 3 4 5]
print(np.argsort(x))              # 排序后的原索引
print(np.unique([1, 2, 2, 3]))    # [1 2 3]

idx = np.argsort(x)[::-1]         # 降序索引
print(x[idx])
```

### 统计与缺失值

```python
x = np.array([1.0, 2.0, np.nan, 4.0])

print(np.mean(x))          # nan
print(np.nanmean(x))       # 2.3333
print(np.nanstd(x))        # 标准差，忽略 NaN
print(np.percentile(x[~np.isnan(x)], [25, 50, 75]))
print(np.clip(x, 0, 3))    # 限制到 [0,3]，NaN 仍是 NaN
```

| 函数 | 含义 |
|---|---|
| `np.mean/std/var` | 均值/标准差/方差 |
| `np.nanmean/nanstd` | 忽略 NaN |
| `np.percentile` | 分位数 |
| `np.clip` | 截断到区间 |
| `np.isnan` | 缺失值掩码 |

### 网格与随机数

```python
xx, yy = np.meshgrid(np.linspace(-1, 1, 5),
                     np.linspace(-2, 2, 3))
print(xx.shape, yy.shape)   # (3,5) (3,5)

rng = np.random.default_rng(42)  # 推荐的新式随机数生成器
print(rng.normal(size=(2, 3)))
print(rng.integers(0, 10, size=5))
```

> 旧代码常用 `np.random.seed(42)`；新项目更推荐 `np.random.default_rng(42)`，它不会污染全局随机状态。

### 视图与复制

```python
a = np.arange(6)
b = a[1:4]       # 切片是视图
b[0] = 99
print(a)         # a 也被修改

c = a[1:4].copy()  # 显式复制
c[0] = -1
print(a)           # a 不变
```

这是 NumPy 最容易出错的地方之一：**切片返回视图，赋值会改原数组**。

---

# 2.5 Pandas 基础

> Pandas 是 Python 数据分析的核心库，基于 NumPy 构建，提供了两大核心数据结构：
> - **Series**：一维带标签数组
> - **DataFrame**：二维表格（类比 Excel 工作表或 SQL 表）
>
> Pandas 将「数据整理→分析→输出」的整个流程统一在简洁的 API 下。

```python
import pandas as pd
import numpy as np
```

## 2.5.1 数据类型

### Series（一维结构）

```python
s = pd.Series([1, 3, 5, np.nan, 6, 8])
print(s)
```

**运行结果：**
```
0    1.0
1    3.0
2    5.0
3    NaN
4    6.0
5    8.0
dtype: float64
```

【讲解】`np.nan`（Not a Number）在 Pandas 中代表缺失值。Series 默认自动生成数字索引（0, 1, 2...），所有元素统一为同一类型（这里因为有 NaN，int 自动提升为 float64）。

从字典创建 Series：

```python
d = {'a': 1, 'b': 2, 'c': 3}
ser = pd.Series(data=d, index=['a', 'b', 'c'])  # index与字典key匹配 → 正常取值
print(ser)

ser = pd.Series(data=d, index=['x', 'y', 'z'])  # 没有对应索引 → 全部为NaN
print(ser)
```

**运行结果：**
```
a    1
b    2
c    3
dtype: int64

x   NaN
y   NaN
z   NaN
dtype: float64
```

【讲解】从字典创建 Series 时，会从字典中查找 `index` 中指定的键。键存在则用对应 value，不存在则填入 NaN。这正是 Pandas 数据对齐（data alignment）机制的基础。

### DataFrame（二维结构）

```python
datas = pd.date_range('20220106', periods=6)   # 生成6天的时间序列
df = pd.DataFrame(np.random.randn(6, 4),
                  index=datas,
                  columns=list('ABCD'))
print(df)
```

**运行结果：**
```
                   A         B         C         D
2022-01-06  0.496714 -0.138264  0.647689  1.523030
2022-01-07 -0.234153 -0.234137  1.579213  0.767435
2022-01-08 -0.469474  0.542560 -0.463418 -0.465730
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
2022-01-10 -1.012831  0.314247 -0.908024 -1.412304
2022-01-11  1.465649 -0.225776  0.067528 -1.424748
```

从字典创建 DataFrame——每列可以是不同类型：

```python
df2 = pd.DataFrame({
    'A': 1.,
    'B': pd.Timestamp('20210106'),
    'C': pd.Series(1, index=list(range(4)), dtype='float32'),
    'D': np.array([3] * 4, dtype='int32'),
    'E': pd.Categorical(["test1", "train1", "test2", "train2"]),
    'F': 'apple'
})
print(df2)
print(df2.dtypes)
```

**运行结果：**
```
     A          B    C  D       E      F
0  1.0 2021-01-06  1.0  3   test1  apple
1  1.0 2021-01-06  1.0  3  train1  apple
2  1.0 2021-01-06  1.0  3   test2  apple
3  1.0 2021-01-06  1.0  3  train2  apple

df2.dtypes:
A          float64
B    datetime64[s]
C          float32
D            int32
E         category
F           object
dtype: object
```

【讲解】DataFrame 的「每一列」实际上是一个 Series，所有列共用同一个行索引。列的数据类型可以不同——这是 DataFrame 与 NumPy 二维数组的根本区别。标量值（如 `1.`、`'apple'`）会被自动广播（broadcast）到所有行。

## 2.5.2 查看数据

```python
print(df.head())          # 默认前5行
print(df.tail(3))         # 最后3行
print(df.index)           # 行标签
print(df.columns)         # 列标签
print(df.values)          # 纯 NumPy 数组（新代码更推荐 df.to_numpy()）
print(df.shape)           # (行数, 列数)
```

**运行结果：**
```
df.head():
                   A         B         C         D
2022-01-06  0.496714 -0.138264  0.647689  1.523030
2022-01-07 -0.234153 -0.234137  1.579213  0.767435
2022-01-08 -0.469474  0.542560 -0.463418 -0.465730
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
2022-01-10 -1.012831  0.314247 -0.908024 -1.412304

df.shape: (6, 4)
```

## 2.5.3 统计数据

```python
print(df.describe())     # 快速统计摘要
```

**运行结果：**
```
              A         B         C         D
count  6.000000  6.000000  6.000000  6.000000
mean   0.081311 -0.275775 -0.133655 -0.262434
std    0.861950  0.862828  1.168366  1.187681
min   -1.012831 -1.913280 -1.724918 -1.424748
25%   -0.410644 -0.232047 -0.796872 -1.199800
50%    0.003904 -0.182020 -0.197945 -0.514009
75%    0.433026  0.201119  0.502648  0.459144
max    1.465649  0.542560  1.579213  1.523030
```

【讲解】`describe()` 一键输出：计数（count）、均值（mean）、标准差（std）、最小值/最大值、四分位数（25%/50%/75%）。默认只统计数值列。

```python
print(df.T)                                     # 转置（不修改原表）
print(df.sort_index(ascending=False))            # 按行标签降序排列
print(df.sort_index(axis=1, ascending=False))    # 按列标签降序排列
print(df.sort_values(by='B'))                    # 按B列数值排序
print(df.mean())                                 # 每列的均值
```

**sort_index 运行结果（降序）：**
```
                   A         B         C         D
2022-01-11  1.465649 -0.225776  0.067528 -1.424748
2022-01-10 -1.012831  0.314247 -0.908024 -1.412304
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
2022-01-08 -0.469474  0.542560 -0.463418 -0.465730
2022-01-07 -0.234153 -0.234137  1.579213  0.767435
2022-01-06  0.496714 -0.138264  0.647689  1.523030
```

**sort_values(by='B') 运行结果：**
```
                   A         B         C         D
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
2022-01-07 -0.234153 -0.234137  1.579213  0.767435
2022-01-11  1.465649 -0.225776  0.067528 -1.424748
2022-01-06  0.496714 -0.138264  0.647689  1.523030
2022-01-10 -1.012831  0.314247 -0.908024 -1.412304
2022-01-08 -0.469474  0.542560 -0.463418 -0.465730
```

## 2.5.4 索引与切片

Pandas 支持多种索引方式。虽然兼容 Python/NumPy 的 `[]` 语法，但官方推荐 `.loc` 和 `.iloc`。

| 方法 | 含义 | 选择依据 |
|---|---|---|
| `df["A"]` / `df.A` | 取单列 | 列名 |
| `df[0:3]` | 行切片 | 整数位置 |
| `df["20220107":"20220109"]` | 行标签切片 | 标签（含末尾！） |
| `df.loc[行标签, 列标签]` | 基于**标签** | label-based |
| `df.iloc[行位置, 列位置]` | 基于**整数位置** | integer-based |
| `df[布尔条件]` | 条件筛选 | True/False |

```python
print(df["A"])                         # 单列
print(df[0:3])                         # 整数行切片
print(df["20220107":"20220109"])       # 标签行切片 → 注意！末尾包含
```

**标签切片运行结果（注意末尾 2022-01-09 也被包含）：**
```
                   A         B         C         D
2022-01-07 -0.234153 -0.234137  1.579213  0.767435
2022-01-08 -0.469474  0.542560 -0.463418 -0.465730
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
```

【讲解】**重要区别**：Pandas 的标签切片 `df["20220107":"20220109"]` 会**包含末尾标签**（闭区间），这与 Python 普通切片「前含后不含」不同。这是因为标签不是连续的整数，用左闭右开会造成困惑。

---

**`.loc` 标签索引：**

```python
print(df.loc[datas[0]])                              # 单行，返回 Series
print(df.loc['20220107':'20220108', ['A', 'B']])     # 多行多列
```

**运行结果：**
```
df.loc[datas[0]]:
A    0.496714
B   -0.138264
C    0.647689
D    1.523030
Name: 2022-01-06 00:00:00, dtype: float64

df.loc['20220107':'20220108',['A','B']]:
                   A         B
2022-01-07 -0.234153 -0.234137
2022-01-08 -0.469474  0.542560
```

---

**`.iloc` 位置索引：**

```python
print(df.iloc[3])              # 第4行（从0计数）
print(df.iloc[3:5, 0:2])      # 第4~5行，第1~2列
```

**运行结果：**
```
df.iloc[3]:
A    0.241962
B   -1.913280
C   -1.724918
D   -0.562288
Name: 2022-01-09 00:00:00, dtype: float64

df.iloc[3:5,0:2]:
                   A         B
2022-01-09  0.241962 -1.913280
2022-01-10 -1.012831  0.314247
```

---

**布尔型索引：**

```python
print(df[df.A > 0])       # 筛选A列>0的所有行
print(df[df > 0])         # df中>0的保留，其余变为NaN
```

**运行结果：**
```
df[df.A>0]:
                   A         B         C         D
2022-01-06  0.496714 -0.138264  0.647689  1.523030
2022-01-09  0.241962 -1.913280 -1.724918 -0.562288
2022-01-11  1.465649 -0.225776  0.067528 -1.424748

df[df>0]:
                   A         B         C         D
2022-01-06  0.496714       NaN  0.647689  1.523030
2022-01-07       NaN       NaN  1.579213  0.767435
2022-01-08       NaN  0.542560       NaN       NaN
2022-01-09  0.241962       NaN       NaN       NaN
2022-01-10       NaN  0.314247       NaN       NaN
2022-01-11  1.465649       NaN  0.067528       NaN
```

## 2.5.5 数据处理

### 设定值

```python
df.loc[:, 'D'] = np.array([5] * len(df))   # 将D列全部设为5
```

### 广播运算

```python
s1 = pd.Series([1, 2, 3, 4, 5, 6], index=pd.date_range('20220106', periods=6))
print(df.sub(s1, axis='index'))   # DataFrame每一列减去s1
```

**运行结果：**
```
                   A         B         C    D
2022-01-06 -0.503286 -1.138264 -0.352311  4.0
2022-01-07 -2.234153 -2.234137 -0.420787  3.0
2022-01-08 -3.469474 -2.457440 -3.463418  2.0
2022-01-09 -3.758038 -5.913280 -5.724918  1.0
2022-01-10 -6.012831 -4.685753 -5.908024  0.0
2022-01-11 -4.534351 -6.225776 -5.932472 -1.0
```

【讲解】`axis='index'` 表示沿行方向对齐——即 Series 的索引与 DataFrame 的行索引匹配，对每一列做减法。这就是 Pandas 的广播机制：维度不匹配时自动将 Series 扩散到 DataFrame 的每一列。

### apply 操作

```python
print(df.apply(lambda x: x.max() - x.min()))   # 每列的最大最小值差（极差）
```

**运行结果：**
```
A    2.478480
B    2.455840
C    3.304131
D    0.000000
dtype: float64
```

【讲解】`apply()` 默认对每一列（axis=0）应用函数。也可以对每一行操作：`df.apply(func, axis=1)`。这是 Pandas 最灵活的数据变换方式之一。

### concat 拼接

```python
print(pd.concat([df[:2], df[4:6]]))   # 纵向拼接第1~2行和第5~6行
```

**运行结果：**
```
                   A         B         C    D
2022-01-06  0.496714 -0.138264  0.647689  5.0
2022-01-07 -0.234153 -0.234137  1.579213  5.0
2022-01-10 -1.012831  0.314247 -0.908024  5.0
2022-01-11  1.465649 -0.225776  0.067528  5.0
```

### groupby 分组聚合

```python
df2 = pd.DataFrame({
    'A': ['foo', 'bar', 'foo', 'bar', 'foo', 'bar', 'foo', 'foo'],
    'B': ['one', 'one', 'two', 'three', 'two', 'two', 'one', 'three'],
    'C': np.random.randn(8),
    'D': np.random.randn(8)
})
print(df2.groupby('A').sum())           # 按A列分类求和
print(df2.groupby(['A', 'B']).sum())    # 按A、B两列分类求和
```

**运行结果：**
```
df2.groupby('A').sum():
                     B         C         D
A
bar        onethreetwo  0.194927 -4.238225
foo  onetwotwoonethree -1.045443 -0.113414

df2.groupby(['A','B']).sum():
                  C         D
A   B
bar one    0.110923 -1.057711
    three  0.375698 -1.220844
    two   -0.291694 -1.959670
foo one   -1.146089 -1.341683
    three  1.852278  0.196861
    two   -1.751632  1.031409
```

【讲解】这是数据分析中最核心的操作之一：**Split-Apply-Combine**（分裂-应用-合并）模式。先用分组键将数据拆成多个子组，对每组应用聚合函数，再将结果合并。`.sum()` 可以用 `.mean()`、`.count()`、`.std()` 等替代。

## 2.5.6 文件读写

```python
# CSV
df.to_csv('foo.csv')
tmp = pd.read_csv('foo.csv').head()

# Excel
df.to_excel('foo.xlsx', sheet_name='Sheet1')
tmp = pd.read_excel('foo.xlsx', 'Sheet1', index_col=None, na_values=['NA']).head()
```

**CSV 读取结果：**
```
   Unnamed: 0         A         B         C    D
0  2022-01-06  0.496714 -0.138264  0.647689  5.0
1  2022-01-07 -0.234153 -0.234137  1.579213  5.0
...
```

【讲解】`to_csv` 默认会保存行索引（生成了 `Unnamed: 0` 列）。如果不需要，可以传 `index=False`。`na_values` 参数可以在读取时将特定字符串识别为 NaN。

## 2.5.7 练习：风电SCADA数据案例

以下练习使用 `FJ020.xlsx` 文件（风电场SCADA监控数据），涵盖以下步骤：

| 步骤 | 内容 | Pandas 方法 |
|---|---|---|
| 1 | 读入数据 | `read_excel()` |
| 2 | 查看前10行 | `head(10)` |
| 3 | 查看行列标签 | `index` / `columns` |
| 4 | 统计列数 | `len(columns)` |
| 5 | 查看时间间隔 | 直接打印时间列 |
| 6 | 计算油温均值 | 选列后 `.mean()` |
| 7 | 描述统计 | `.describe()` |
| 8 | 选取+计算方差 | `.loc` + `.var()` |
| 9 | 条件筛选 | 布尔索引 |

```python
data = pd.read_excel('FJ020.xlsx', na_values=['NA'])
print(data.head(10))
print(data.index)
print(data.columns)
print(len(data.columns))                    # 列数
print(data['日期'])                          # 时间序列
print(data['机组齿轮箱油温'].mean())           # 均值
print(data[['机组有功功率', '机组发电机转速']].describe())
x = data.loc['34':'44', '错风角']
print(x, x.dropna(), x.var())
print(data[data.机组风速 > 2])                # 筛选
```

## 2.5.8 数据清洗与预处理

以下以 `qunar_freetrip.csv`（去哪儿自由行数据）为例。

```python
df = pd.read_csv('qunar_freetrip.csv', index_col=0)
```

### 数据探索

```python
print(df.shape)        # (行, 列)
print(df.info())       # 每列的数据类型和缺失情况
print(df.describe())   # 仅数值列的统计摘要
```

【讲解】拿到数据后的标准三件套：`shape` 看规模，`info()` 看类型和缺失，`describe()` 看分布。

### 列名清洗

```python
col = df.columns
df.columns = [x.strip() for x in col]   # 去除列名前后空格
```

【讲解】原始数据中列名可能带空格（如 `' 价格 '`），用列表推导式批量 strip。

### 重复值处理

```python
print(df.duplicated().sum())              # 统计重复行数
df.drop_duplicates(inplace=True)          # 原地删除重复行
df.index = range(df.shape[0])             # 重置索引为0,1,2...
```

【讲解】
- `duplicated()` 返回布尔 Series，True 表示该行与之前的某行完全重复（第一行不标记为重复）
- `drop_duplicates(inplace=True)` 原地删除重复行
- 删除后索引可能不连续，`range(df.shape[0])` 生成 0~N-1 的连续索引

### 异常值处理（3σ准则）

```python
# 价格异常：超过3倍标准差
sta = df['价格'] - df['价格'].mean() / df['价格'].std()
print(df[sta.abs() > 3])

# 逻辑异常：节省金额大于价格本身
print(df[df.节省 > df.价格])

# 合并并删除
delindex = pd.concat([df[df.节省 > df.价格], df[sta.abs() > 3]]).index
df.drop(delindex, inplace=True)
```

【讲解】异常值检测的两类思路：
1. **统计方法**：3σ准则——偏离均值超过3倍标准差的数据点，在正态分布假设下概率约 0.27%
2. **逻辑规则**：业务层面不可能的值（节省 > 价格 = 倒贴钱）

删除时先收集所有异常行的索引，再一次性 drop。

### 缺失值处理

| 方法 | 作用 |
|---|---|
| `df.isnull()` | 查看是否为缺失值 |
| `df.notnull()` | 查看是否不是缺失值 |
| `df.dropna()` | 删除含缺失值的行/列 |
| `df.fillna(value)` | 用指定值填充缺失值 |

## 2.5.9 Pandas 进阶：loc、iloc、groupby、merge、pivot

### loc 与 iloc：最容易混的一对

```python
df = pd.DataFrame({
    "name": ["A", "B", "C", "D"],
    "score": [80, 92, 75, 88],
    "class": ["一班", "一班", "二班", "二班"],
}, index=["a", "b", "c", "d"])

print(df.loc["b"])              # 按“标签”取行
print(df.loc["b", "score"])     # 行标签 + 列名

print(df.iloc[1])               # 按“位置”取行
print(df.iloc[1, 1])            # 第 2 行第 2 列
```

| 方法 | 依据 | 区间 |
|---|---|---|
| `loc` | 行/列**标签** | 左闭右闭 |
| `iloc` | 行/列**整数位置** | 左闭右开 |

### 布尔索引与 query

```python
print(df[df["score"] >= 85])
print(df.query("score >= 85 and class == '一班'"))
```

`query` 的优点是表达式像 SQL，适合长条件；列名有空格时用反引号包起来。

### 新增/修改列：assign 与 loc

```python
df["pass"] = df["score"] >= 80
df["level"] = df["score"].apply(lambda x: "高" if x >= 85 else "中")

df2 = df.assign(score2=df["score"] * 1.1)
```

`assign` 返回新表，不修改原表；`df["新列"] = ...` 会修改原表。

### 排序与排名

```python
print(df.sort_values("score", ascending=False))
print(df.sort_values(["class", "score"], ascending=[True, False]))
print(df["score"].rank(ascending=False))
```

### groupby：分组聚合

```python
print(df.groupby("class")["score"].mean())
print(df.groupby("class").agg(
    count=("score", "size"),
    mean=("score", "mean"),
    max=("score", "max"),
))
```

| 聚合函数 | 含义 |
|---|---|
| `size` | 行数 |
| `count` | 非空数量 |
| `mean/sum/min/max` | 均值/求和/最小/最大 |
| `median/std/var` | 中位数/标准差/方差 |
| `nunique` | 去重数量 |

### merge：表连接

```python
left = pd.DataFrame({"id": [1, 2, 3], "name": ["A", "B", "C"]})
right = pd.DataFrame({"id": [2, 3, 4], "score": [90, 85, 70]})

print(left.merge(right, on="id", how="inner"))
print(left.merge(right, on="id", how="left"))
print(left.merge(right, on="id", how="outer"))
```

| `how` | 含义 |
|---|---|
| `inner` | 两边都有的键 |
| `left` | 保留左表全部键 |
| `right` | 保留右表全部键 |
| `outer` | 两边全部键 |

### pivot_table：透视表

```python
print(df.pivot_table(
    index="class",
    values="score",
    aggfunc=["mean", "max"],
))
```

`pivot_table` 相当于 Excel 透视表：行分组、列分组、值聚合。

### crosstab：交叉频数

```python
print(pd.crosstab(df["class"], df["pass"]))
```

### 字符串与时间

```python
s = pd.Series(["  Apple ", "banana", "Cherry"])
print(s.str.strip().str.lower())
print(s.str.contains("a", case=False))

dates = pd.to_datetime(["2026-01-01", "2026-02-15"])
print(dates.dt.year)
print(dates.dt.month)
print(dates.dt.day_name())
```

### 查看内存与类型

```python
print(df.info())
print(df.memory_usage(deep=True))
print(df.dtypes)
```

大数据表优先把重复字符串转成 `category`，能显著省内存：

```python
df["class"] = df["class"].astype("category")
```

### 常见错误

| 错误 | 原因 | 修正 |
|---|---|---|
| `SettingWithCopyWarning` | 链式赋值 | 用 `.loc` 或 `.copy()` |
| `KeyError` | 列名有空格/拼写不一致 | 先 `print(df.columns)` |
| `FutureWarning: append` | `append` 已删除 | 用 `pd.concat` |
| `loc` 切片不包含右端 | `loc` 是标签闭区间 | 要位置切片用 `iloc` |
| `groupby` 后列消失 | 分组列变成索引 | `reset_index()` 或 `as_index=False` |

```python
# 错误写法
# df[df["score"] > 80]["level"] = "高"

# 正确写法
df.loc[df["score"] > 80, "level"] = "高"
```

---

# 2.6 Matplotlib 与 Seaborn 基础

> Matplotlib 是 Python 最核心的绘图库，Seaborn 是基于 Matplotlib 的统计可视化封装。前者灵活强大，后者美观简洁，二者配合使用。

```python
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import pandas as pd

# 解决中文字体与负号显示问题
plt.rcParams['font.sans-serif'] = ['SimHei']
plt.rcParams['axes.unicode_minus'] = False
```

## 2.6.1 Matplotlib 图像的四层结构

一个完整的 Matplotlib 图像包含以下四个层级：

| 层级 | 名称 | 角色 |
|---|---|---|
| 1 | **Figure** | 顶层容器，容纳所有绘图元素（相当于画布） |
| 2 | **Axes** | 核心层级，容纳坐标系、图线、标签等，一个 Figure 可以包含多个 Axes（子图） |
| 3 | **Axis** | 坐标轴层级，处理刻度、网格、轴标签 |
| 4 | **Tick** | 刻度层级，处理刻度线和刻度标签 |

```python
fig, ax = plt.subplots()
ax.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.show()
```

![简单折线图](images/matplotlib/mat_01_simple_line.png)

## 2.6.2 两种绘图接口

Matplotlib 提供两种编程风格：

### 方式一：OO 模式（面向对象，推荐）

显式创建 Figure 和 Axes 对象，在 Axes 上调用方法。适合复杂图表。

```python
x = np.linspace(0, 2, 100)
fig, ax = plt.subplots()           # 显式创建
ax.plot(x, x, label='linear')      # y=x
ax.plot(x, x**2, label='quadratic')# y=x²
ax.plot(x, x**3, label='cubic')    # y=x³
ax.set_xlabel('x label')
ax.set_ylabel('y label')
ax.set_title('Simple Plot')
ax.legend()                        # 必须调用！否则label不显示
plt.show()
```

![OO模式绘图](images/matplotlib/mat_02_oo_style.png)

### 方式二：pyplot 函数式（快速绘图）

依赖 `plt` 全局状态，自动管理 Figure 和 Axes。

```python
plt.plot(x, x, label='linear')
plt.plot(x, x**2, label='quadratic')
plt.plot(x, x**3, label='cubic')
plt.xlabel('x label')
plt.ylabel('y label')
plt.title("Simple Plot")
plt.legend(loc=2)   # 2 = upper left；可读性更好的写法是 loc="upper left"
plt.show()
```

![pyplot模式](images/matplotlib/mat_03_pyplot_style.png)

【讲解】两种方式效果完全相同。OO 模式在需要精细控制多子图时更清晰；pyplot 适合快速探索。建议从一开始就养成 OO 模式习惯。

## 2.6.3 子图上的常用方法

Axes 对象上定义了丰富的绘图函数：

| 函数 | 图形类型 |
|---|---|
| `plot()` | 折线图 / 点线图 |
| `hist()` | 直方图 |
| `scatter()` | 散点图 |
| `bar()` / `barh()` | 柱状图 / 水平柱状图 |
| `pie()` | 饼图 |

```python
fig, ax = plt.subplots(figsize=(4, 3))
ax.grid(True)     # 显示网格线
plt.show()
```

### 对数坐标 vs 普通坐标

```python
fig, axs = plt.subplots(1, 2, figsize=(10, 4))
fig.suptitle('大标题', size=20)
for j in range(2):
    axs[j].plot(list('abcd'), [10**i for i in range(4)])
    if j == 0:
        axs[j].set_yscale('log')        # 对数Y轴
        axs[j].set_title('子标题1')
        axs[j].set_ylabel('对数坐标')
    else:
        axs[j].set_title('子标题2')
        axs[j].set_ylabel('普通坐标')
fig.tight_layout()   # 自动调整间距，防止重叠
plt.show()
```

![对数与普通坐标](images/matplotlib/mat_05_log_scale.png)

【讲解】`set_yscale('log')` 将纵轴设为对数刻度，适合展示跨数量级的数据。`tight_layout()` 自动调整子图间距，避免标签重叠。

### 箭头与文本标注

```python
fig, ax = plt.subplots()
ax.arrow(0, 0, 1, 1, head_width=0.03, head_length=0.05,
         facecolor='red', edgecolor='blue')   # 有向箭头
ax.text(x=0, y=0, s='这是一段文字', fontsize=16,
        rotation=50, rotation_mode='anchor', color='green')
ax.annotate('这是中点', xy=(0.5, 0.5), xytext=(0.8, 0.2),
            arrowprops=dict(facecolor='yellow', edgecolor='black'), fontsize=16)
plt.show()
```

![箭头与文本](images/matplotlib/mat_06_arrow_text.png)

【讲解】`arrow(x, y, dx, dy)` 从 (x,y) 向 (x+dx, y+dy) 画箭头。`annotate` 比 `text` 更强大：可以同时指定标注位置和文本位置，并用箭头连接。

### 三维图

```python
ax = plt.axes(projection='3d')
zline = np.linspace(0, 15, 1000)
xline = np.sin(zline)
yline = np.cos(zline)
ax.plot3D(xline, yline, zline)
plt.show()
```

![三维螺旋线](images/matplotlib/mat_07_3d.png)

### 直方图

```python
x1 = np.random.normal(0, 0.8, 1000)    # N(0, 0.8²)
x2 = np.random.normal(-2, 1, 1000)     # N(-2, 1²)
x3 = np.random.normal(3, 2, 1000)      # N(3, 2²)
kwargs = dict(alpha=0.3, bins=40, density=True)   # density=True → 概率密度
plt.hist(x1, **kwargs)
plt.hist(x2, **kwargs)
plt.hist(x3, **kwargs)
plt.show()
```

![直方图](images/matplotlib/mat_08_histogram.png)

【讲解】`density=True` 将频数归一化为概率密度，使不同样本量的直方图可以比较。`alpha` 设置透明度避免重叠区域看不清。

### GridSpec 非均匀子图

```python
fig = plt.figure(figsize=(10, 4))
spec = fig.add_gridspec(nrows=2, ncols=5,
                        width_ratios=[1, 2, 3, 4, 5],
                        height_ratios=[1, 3])
fig.suptitle('非均匀子图样例', size=20)
for i in range(2):
    for j in range(5):
        ax = fig.add_subplot(spec[i, j])
        ax.scatter(np.random.randn(10), np.random.randn(10))
        ax.set_title('第%d行,第%d列' % (i+1, j+1))
        if i == 1: ax.set_xlabel('横坐标')
        if j == 0: ax.set_ylabel('纵坐标')
fig.tight_layout()
plt.show()
```

![GridSpec非均匀子图](images/matplotlib/mat_09_gridspec.png)

### 跨行/跨列的子图

```python
fig = plt.figure(figsize=(10, 4))
spec = fig.add_gridspec(nrows=2, ncols=6,
                        width_ratios=[2, 2, 2.5, 1, 1.5, 2],
                        height_ratios=[1, 2])
# sub1: 第1行，列0~2
ax = fig.add_subplot(spec[0, :3])
# sub2: 第1行，列3~4
ax = fig.add_subplot(spec[0, 3:5])
# sub3: 全部行，列5
ax = fig.add_subplot(spec[:, 5])
# sub4: 第2行，列0
ax = fig.add_subplot(spec[1, 0])
# sub5: 第2行，列1~4
ax = fig.add_subplot(spec[1, 1:5])
fig.tight_layout()
plt.show()
```

![跨图子图](images/matplotlib/mat_10_spanning.png)

【讲解】`spec[i, j]` 的用法与 NumPy 二维数组索引完全一致，支持切片。`spec[0, :3]` 表示第1行、前3列合并为一个子图。

### 极坐标

```python
N = 150
r = 2 * np.random.rand(N)
theta = 2 * np.pi * np.random.rand(N)
area = 200 * r**2
colors = theta
plt.subplot(projection='polar')
plt.scatter(theta, r, c=colors, s=area, cmap='hsv', alpha=0.75)
plt.show()
```

![极坐标散点图](images/matplotlib/mat_11_polar.png)

## 2.6.4 绘图样式

### 颜色与 colormap

```python
plt.plot([1, 2, 3], [4, 5, 6], color='tomato')
plt.show()

# colormap：用数值映射颜色
x = np.random.randn(50)
y = np.random.randn(50)
plt.scatter(x, y, c=x, cmap='rainbow')  # 散点颜色由x值决定
plt.show()
```

![colormap散点图](images/matplotlib/mat_13_colormap.png)

**Colormap 常用类型：**

| 类型 | 特点 | 典型用途 | 示例 |
|---|---|---|---|
| **Sequential**（顺序） | 单一色调渐变，亮度逐渐变化 | 表示有顺序的信息（温度、密度） | `'Blues'`, `'Greens'` |
| **Diverging**（发散） | 两种色调从中间不饱和相遇 | 表示偏离中点的程度（偏差、变化率） | `'RdBu'`, `'coolwarm'` |
| **Qualitative**（定性） | 杂色，各颜色没有大小关系 | 表示不同类别 | `'Set1'`, `'Pastel1'` |
| **Miscellaneous**（杂色） | 特定场景专用 | 彩虹、海洋、地形 | `'rainbow'`, `'terrain'` |

## 2.6.5 Seaborn 基础

> Seaborn 是一个基于 Matplotlib 的统计可视化库，数据结构与 Pandas 无缝集成。它的核心优势是：用极少的代码生成美观的统计图形。

```python
import seaborn as sns
```

Seaborn 的六大核心能力：

| 序号 | 能力 |
|---|---|
| 1 | 计算多变量间关系的面向数据集接口 |
| 2 | 可视化类别变量的观测与统计 |
| 3 | 可视化单变量或多变量分布并与其子数据集比较 |
| 4 | 对多表统计图的高度抽象并简化可视化过程 |
| 5 | 提供多个内建主题渲染 Matplotlib 样式 |
| 6 | 提供调色板工具生动再现数据 |

### relplot：可视化统计关系

```python
tips = sns.load_dataset("tips")   # 内置示例数据集：餐厅小费数据
sns.relplot(x="total_bill", y="tip", data=tips)
plt.show()
```

![relplot基础](images/matplotlib/mat_14_relplot.png)

【讲解】`relplot` 是 Seaborn 的关系图入口函数，默认绘制散点图。`tips` 数据集包含餐厅账单金额、小费金额、就餐人数、性别、吸烟与否、日期等信息。

**用第三个变量着色（hue）：**

```python
sns.relplot(x="total_bill", y="tip", hue="smoker", data=tips)
plt.show()
```

![relplot hue](images/matplotlib/mat_15_relplot_hue.png)

**同时使用不同的标记样式（style）：**

```python
sns.relplot(x="total_bill", y="tip", hue="smoker", style="smoker", data=tips)
plt.show()
```

![relplot hue+style](images/matplotlib/mat_16_relplot_style.png)

**数值型 hue → 自动切换顺序调色板：**

```python
sns.relplot(x="total_bill", y="tip", hue="size", data=tips)
plt.show()
```

![relplot数值hue](images/matplotlib/mat_17_relplot_size_hue.png)

**自定义调色板：**

```python
sns.relplot(x="total_bill", y="tip", hue="size",
            palette="ch:r=-.5,l=.75", data=tips)
plt.show()
```

**用点大小表示第三个变量：**

```python
sns.relplot(x="total_bill", y="tip", size="size", data=tips)
plt.show()
```

### 线图与不确定性

```python
fmri = sns.load_dataset("fmri")   # fMRI 脑成像时间序列
sns.relplot(x="timepoint", y="signal", kind="line", data=fmri)
plt.show()
```

![FMRI线图](images/matplotlib/mat_20_fmri_line.png)

```python
# 用标准差代替置信区间
sns.relplot(x="timepoint", y="signal", kind="line", errorbar="sd", data=fmri)
plt.show()
```

【讲解】`kind="line"` 切换为线图（默认散点图）。默认的阴影区域是 95% 置信区间，`errorbar="sd"` 改为显示标准差范围。旧版 Seaborn 写作 `ci="sd"`，新版推荐 `errorbar=`。

### 分类数据可视化

**1. 分类散点图（catplot）：**

```python
# stripplot：带随机抖动的散点
sns.catplot(x="day", y="total_bill", data=tips)
plt.show()
```

![catplot stripplot](images/matplotlib/mat_22_catplot.png)

```python
# swarmplot：点不重叠的散点分布
sns.catplot(x="day", y="total_bill", kind="swarm", data=tips)
plt.show()
```

![swarmplot](images/matplotlib/mat_23_swarm.png)

```python
# 添加hue语义
sns.catplot(x="day", y="total_bill", hue="sex", kind="swarm", data=tips)
plt.show()
```

**2. 箱线图（boxplot）：**

```python
sns.catplot(x="day", y="total_bill", kind="box", data=tips)
plt.show()
```

![箱线图](images/matplotlib/mat_25_boxplot.png)

**箱线图结构说明：**

| 组成部分 | 含义 |
|---|---|
| 箱子下边 | Q1（第一四分位数） |
| 箱子中间线 | 中位数（Q2） |
| 箱子上边 | Q3（第三四分位数） |
| 下须线 | Q1 − 1.5×IQR 内最低值 |
| 上须线 | Q3 + 1.5×IQR 内最高值 |
| 箱外点 | 超出须线的异常值 |

```python
# 添加hue：不同类别并排显示
sns.catplot(x="day", y="total_bill", hue="smoker", kind="box", data=tips)
plt.show()
```

![箱线图hue](images/matplotlib/mat_26_boxplot_hue.png)

**3. 小提琴图（violinplot）：**

小提琴图 = 箱线图 + 核密度估计（KDE），同时展示分布形状和四分位数。

```python
sns.catplot(x="total_bill", y="day", hue="time", kind="violin", data=tips)
plt.show()
```

![小提琴图](images/matplotlib/mat_27_violin.png)

```python
# split=True：hue的两级各占一半
sns.catplot(x="total_bill", y="day", hue="time",
            kind="violin", split=True, data=tips)
plt.show()
```

![小提琴图split](images/matplotlib/mat_28_violin_split.png)

### 数据集分布可视化

**1. 单变量分布（displot）：**

```python
x = np.random.normal(size=100)
sns.displot(x=x, kde=True)   # 显式写 x=，避免把数组误当成 data
plt.show()
```

![单变量分布](images/matplotlib/mat_29_displot.png)

**2. 二元联合分布（jointplot）：**

```python
mean, cov = [0, 1], [(1, .5), (.5, 1)]
data = np.random.multivariate_normal(mean, cov, 200)
df = pd.DataFrame(data, columns=["x", "y"])
sns.jointplot(x="x", y="y", data=df)
plt.show()
```

![jointplot](images/matplotlib/mat_30_jointplot.png)

【讲解】`jointplot` 中间是散点图（二维联合分布），上下边缘是单变量直方图（边际分布）。

**3. 六边形图（hexbin）：**

```python
x, y = np.random.multivariate_normal(mean, cov, 1000).T
with sns.axes_style("white"):
    sns.jointplot(x=x, y=y, kind="hex", color="k")
plt.show()
```

![hexbin图](images/matplotlib/mat_31_hexbin.png)

**4. 核密度估计（KDE）：**

```python
sns.jointplot(x="x", y="y", data=df, kind="kde")
plt.show()
```

![KDE jointplot](images/matplotlib/mat_32_kde_joint.png)

【讲解】`kind="kde"` 用等高线图表示二元概率密度，特别适合展示数据密集区域。

---

## 2.6.6 Matplotlib 属性全解：Figure、Axes、Line2D

Matplotlib 的绘图对象分三层：

```text
Figure（画布）
  └── Axes（坐标系/子图）
        ├── Line2D / PathCollection / Rectangle（图形元素）
        ├── Axis（x/y 轴）
        ├── Text / Legend（文字/图例）
        └── Spine（边框）
```

画图时先想清楚：**我是在改画布、改坐标系，还是改某条线？**

### Figure：画布属性

```python
fig = plt.figure(
    figsize=(8, 5),      # 宽、高，单位英寸
    dpi=120,             # 画布分辨率
    facecolor="white",   # 画布背景色
    edgecolor="black",   # 画布边框色
    layout="constrained" # 自动布局（新版推荐）
)
```

| 参数/方法 | 含义 | 常用值 |
|---|---|---|
| `figsize=(w,h)` | 画布尺寸（英寸） | `(8,5)`、`(12,6)` |
| `dpi` | 每英寸像素数 | 屏幕 100～150，出版 300 |
| `facecolor` | 画布背景 | `"white"`、`"#f8fafc"` |
| `layout` | 自动布局 | `"constrained"`、`"tight"` |
| `fig.suptitle()` | 总标题 | 多子图时使用 |
| `fig.savefig()` | 保存 | 见 2.6.7 |
| `fig.tight_layout()` | 自动调整间距 | 旧版常用 |
| `fig.subplots_adjust()` | 手动调边距 | `left/right/bottom/top/wspace/hspace` |

### Axes：坐标系属性

```python
fig, ax = plt.subplots(figsize=(7, 4))

ax.plot([1, 2, 3], [2, 1, 4], label="line")
ax.set_title("标题", fontsize=14)
ax.set_xlabel("X 轴", fontsize=11)
ax.set_ylabel("Y 轴", fontsize=11)
ax.set_xlim(0, 4)
ax.set_ylim(0, 5)
ax.set_xticks([0, 1, 2, 3, 4])
ax.set_yticks([0, 1, 2, 3, 4, 5])
ax.grid(True, linestyle="--", alpha=0.3)
ax.legend(loc="upper left")
ax.axhline(2.5, color="red", linestyle=":", label="阈值")
ax.axvline(2, color="blue", linestyle="--")
ax.fill_between([1, 2, 3], [2, 1, 4], 2.5, alpha=0.15, color="orange")
```

| 方法 | 含义 |
|---|---|
| `set_title` | 子图标题 |
| `set_xlabel/set_ylabel` | 轴标签 |
| `set_xlim/set_ylim` | 轴范围 |
| `set_xticks/set_yticks` | 刻度位置 |
| `set_xticklabels/set_yticklabels` | 刻度文字 |
| `tick_params` | 刻度线/文字样式 |
| `grid` | 网格 |
| `legend` | 图例 |
| `axhline/axvline` | 水平/竖直参考线 |
| `fill_between` | 区间填充 |
| `annotate` | 带箭头标注 |
| `text` | 普通文字 |
| `twinx` | 双 Y 轴 |
| `set_yscale` | 线性/对数坐标 |

#### 双 Y 轴

```python
fig, ax1 = plt.subplots(figsize=(8, 4))
ax1.plot(x, y1, color="#0f766e", label="温度")
ax1.set_ylabel("温度 / ℃", color="#0f766e")
ax1.tick_params(axis="y", colors="#0f766e")

ax2 = ax1.twinx()
ax2.plot(x, y2, color="#b45309", linestyle="--", label="功率")
ax2.set_ylabel("功率 / kW", color="#b45309")
ax2.tick_params(axis="y", colors="#b45309")
```

![坐标轴、双 Y 轴与标注](images/matplotlib/mat_34_axes_props.png)

### Line2D：线条属性

```python
ax.plot(
    x, y,
    color="#0f766e",       # 颜色
    linewidth=2,           # 线宽
    linestyle="--",        # 线型
    marker="o",            # 标记
    markersize=6,          # 标记大小
    markerfacecolor="white",
    markeredgecolor="#0f766e",
    alpha=0.8,             # 透明度
    label="示例线",
    zorder=3,              # 图层顺序
)
```

| 属性 | 含义 | 示例 |
|---|---|---|
| `color` | 颜色 | `"red"`、`"#0f766e"`、`(r,g,b)` |
| `linewidth/lw` | 线宽 | `0.5`、`2` |
| `linestyle/ls` | 线型 | `"-"`、`"--"`、`"-."`、`":"` |
| `marker` | 标记 | `"o"`、`"s"`、`"^"`、`"x"` |
| `markersize/ms` | 标记大小 | `4`、`8` |
| `alpha` | 透明度 | `0~1` |
| `label` | 图例文字 | 配合 `legend()` |
| `zorder` | 图层顺序 | 越大越靠上 |

![线型、标记、颜色、线宽、透明度对比](images/matplotlib/mat_33_line_styles.png)

同一张图里不要同时用太多颜色/线型；报告图建议：

```text
主结果：实线 + 深色
对照：虚线 + 灰色
重点：高亮色 + 加粗
```

### 常用绘图函数对比

| 图 | 函数 | 适合 |
|---|---|---|
| 折线 | `plot` | 时间序列、趋势 |
| 散点 | `scatter` | 两变量关系、聚类 |
| 柱状 | `bar/barh` | 类别比较 |
| 直方 | `hist` | 分布 |
| 箱线 | `boxplot` | 分布 + 异常值 |
| 热力 | `imshow/pcolor` | 矩阵、相关系数 |
| 饼图 | `pie` | 占比（类别少时） |
| 填充 | `fill_between` | 置信区间、范围 |
| 误差棒 | `errorbar` | 均值 ± 标准差 |
| 双轴 | `twinx` | 两个量纲不同 |

### 图表选择建议

| 你想表达 | 首选 | 不推荐 |
|---|---|---|
| 随时间变化 | 折线 | 饼图 |
| 两变量关系 | 散点 | 柱状 |
| 类别对比 | 柱状/箱线 | 折线（类别无序时） |
| 分布形状 | 直方/密度 | 饼图 |
| 占比 | 堆叠柱/饼图 | 3D 饼图 |
| 相关矩阵 | 热力图 | 多张散点 |

## 2.6.7 savefig：保存图片的参数与对比

```python
fig.savefig(
    "figure.png",
    dpi=300,                 # 分辨率
    bbox_inches="tight",     # 去掉多余白边
    pad_inches=0.05,         # 边距
    transparent=False,       # 透明背景
    facecolor="white",       # 背景色
    format="png",            # png/pdf/svg/jpg
)
```

| 参数 | 含义 | 建议 |
|---|---|---|
| `dpi` | 每英寸像素 | 屏幕 150，报告 300，印刷 600 |
| `bbox_inches="tight"` | 自动裁掉白边 | 报告图常用 |
| `pad_inches` | 裁边后的留白 | 0.02～0.1 |
| `transparent` | 透明背景 | PPT 叠加时用 |
| `facecolor` | 背景色 | 论文白底 |
| `format` | 文件格式 | 位图 png/jpg；矢量 pdf/svg |

同一张图，不同 `dpi` 的文件大小（本机实测）：

```text
72 dpi  → 约 18 KB
150 dpi → 约 44 KB
300 dpi → 约 98 KB
```

![savefig DPI 与文件大小](images/matplotlib/mat_35_savefig_dpi.png)

结论：

- 报告插图用 **300 dpi PNG** 足够；
- 需要放大不失真用 **PDF/SVG**；
- 不要用截图工具截 Matplotlib 窗口，直接 `savefig`；
- `savefig` 必须在 `plt.close(fig)` 之前调用；
- 保存后检查图片是否被裁掉标题/标签。

## 2.6.8 Seaborn 参数矩阵：hue、style、size、col、row

Seaborn 的 figure-level 函数（`relplot`、`catplot`、`displot`）共享一套语义参数：

| 参数 | 含义 | 示例 |
|---|---|---|
| `data` | DataFrame | `data=tips` |
| `x/y` | 列名 | `x="total_bill"` |
| `hue` | 颜色分组 | `hue="sex"` |
| `style` | 标记/线型分组 | `style="smoker"` |
| `size` | 大小分组 | `size="size"` |
| `col/row` | 分面列/行 | `col="time"` |
| `palette` | 调色板 | `"Set2"`、`"viridis"` |
| `height/aspect` | 每个分面高度/宽高比 | `height=4, aspect=1.2` |
| `kind` | 图类型 | `"scatter"`、`"line"` |
| `errorbar` | 误差显示 | `"sd"`、`("ci",95)`、`None` |
| `facet_kws` | 分面参数 | `{"margin_titles": True}` |
| `legend` | 图例位置 | `"auto"`、`False` |

### hue / style / size 对比

```python
sns.scatterplot(data=tips, x="total_bill", y="tip")
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="sex")
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="sex", style="smoker")
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="size", size="size")
```

![Seaborn hue/style/size 对比](images/matplotlib/sns_36_param_matrix.png)

### 分面：col / row

```python
sns.relplot(
    data=tips,
    x="total_bill", y="tip",
    col="time",
    hue="sex",
    height=4, aspect=1.1,
)
```

![figure-level relplot 分面](images/matplotlib/sns_37_figure_level.png)

### 调色板

```python
sns.set_palette("Set2")          # 全局
sns.color_palette("viridis", 5)  # 取 5 个颜色
sns.scatterplot(..., palette="coolwarm")
```

| 调色板 | 适合 |
|---|---|
| `"deep"`、`"muted"` | 默认、类别少 |
| `"Set1"`、`"Set2"`、`"tab10"` | 类别区分 |
| `"viridis"`、`"plasma"` | 连续数值 |
| `"RdBu_r"`、`"coolwarm"` | 相关系数（正负） |
| `"rocket"`、`"mako"` | 连续/深浅 |

## 2.6.9 axes-level 与 figure-level 的区别

这是 Seaborn 最容易混的地方。

### axes-level：画在指定 `ax` 上

```python
fig, ax = plt.subplots(figsize=(7, 4))
sns.scatterplot(data=tips, x="total_bill", y="tip", hue="sex", ax=ax)
ax.set_title("axes-level")
```

特点：

- 接收 `ax=`；
- 只画一个坐标系；
- 可以和其他 Matplotlib 图叠加；
- 适合精细控制布局。

### figure-level：自己创建画布

```python
g = sns.relplot(
    data=tips,
    x="total_bill", y="tip",
    col="time", hue="sex",
)
g.fig.suptitle("figure-level")
g.set_axis_labels("账单", "小费")
```

特点：

- 不接收 `ax=`；
- 自动创建 Figure 和多个 Axes；
- 通过 `g.fig`、`g.axes`、`g.set_axis_labels` 控制；
- 适合分面。

![axes-level scatterplot](images/matplotlib/sns_38_axes_level.png)

### 对照表

| 函数 | 类型 | 分面 | 接收 `ax` |
|---|---|---|---|
| `sns.scatterplot` | axes-level | 否 | 是 |
| `sns.lineplot` | axes-level | 否 | 是 |
| `sns.histplot` | axes-level | 否 | 是 |
| `sns.boxplot` | axes-level | 否 | 是 |
| `sns.relplot` | figure-level | 是 | 否 |
| `sns.catplot` | figure-level | 是 | 否 |
| `sns.displot` | figure-level | 是 | 否 |

## 2.6.10 主题、上下文与样式

```python
sns.set_theme(
    style="whitegrid",     # 背景/网格
    context="notebook",    # 字号/线宽
    palette="deep",
    font="Microsoft YaHei",
)
```

| 参数 | 常用值 | 含义 |
|---|---|---|
| `style` | `"white"`、`"darkgrid"`、`"whitegrid"`、`"ticks"` | 背景与网格 |
| `context` | `"paper"`、`"notebook"`、`"talk"`、`"poster"` | 字号/线宽 |
| `palette` | `"deep"`、`"Set2"`、`"viridis"` | 颜色 |
| `font` | 字体名 | 中文字体 |

局部样式：

```python
with sns.axes_style("whitegrid"):
    sns.scatterplot(...)
```

去除边框：

```python
sns.despine()
```

## 2.6.11 本章常见错误与修复

| 现象 | 原因 | 修复 |
|---|---|---|
| 中文变成方框 | 字体不支持 | `plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei"]` |
| 负号显示为方块 | 未关闭 unicode minus | `plt.rcParams["axes.unicode_minus"] = False` |
| 图例不显示 | 没写 `label` 或没调 `legend()` | 补 `label=` + `ax.legend()` |
| 保存空白 | `plt.close` 在 `savefig` 前 | 先 `savefig` 再 `close` |
| 图片被裁 | 没用 `bbox_inches="tight"` | 加 `bbox_inches="tight"` |
| 子图重叠 | 没调布局 | `fig.tight_layout()` 或 `layout="constrained"` |
| `ci` 参数警告 | Seaborn 新版改名 | 用 `errorbar=` |
| `sns.distplot` 警告 | 已弃用 | 用 `histplot`/`displot` |
| `df.append` 报错 | Pandas 2.x 删除 | 用 `pd.concat` |
| `SettingWithCopyWarning` | 链式赋值 | 用 `.loc` 或 `.copy()` |

---

# 附录 A 本章要点速查

## NumPy 速查

| 操作 | 代码 |
|---|---|
| 创建等差数组 | `np.arange(start, stop, step)` |
| 创建正态随机数 | `np.random.randn(rows, cols)` |
| 数组形状 | `a.shape` / `a.reshape(r,c)` |
| 元素总数 | `a.size` |
| 均值/最大/最小 | `a.mean()` / `a.max()` / `a.min()` |
| 归一化 | `(a - a.min()) / (a.max() - a.min())` |
| 花式索引 | `a[[1,2,-3]]` 或 `a[mask]` |
| where筛选 | `np.where(a > 10)` |
| 类型转换 | `np.asarray()` / `a.astype()` |

## Pandas 速查

| 操作 | 代码 |
|---|---|
| 创建Series | `pd.Series([...])` |
| 创建DataFrame | `pd.DataFrame(dict)` |
| 前/后N行 | `df.head(N)` / `df.tail(N)` |
| 统计摘要 | `df.describe()` |
| 按标签索引 | `df.loc[row, col]` |
| 按位置索引 | `df.iloc[row, col]` |
| 条件筛选 | `df[df.col > val]` |
| 排序 | `df.sort_values(by='col')` |
| 分组聚合 | `df.groupby('col').sum()` |
| 应用函数 | `df.apply(func)` |
| 拼接 | `pd.concat([df1, df2])` |
| 去重 | `df.drop_duplicates()` |
| 去缺失 | `df.dropna()` |

## Matplotlib 速查

| 操作 | OO模式 | pyplot模式 |
|---|---|---|
| 创建图 | `fig, ax = plt.subplots()` | `plt.figure()` |
| 折线图 | `ax.plot(x, y)` | `plt.plot(x, y)` |
| 散点图 | `ax.scatter(x, y)` | `plt.scatter(x, y)` |
| 直方图 | `ax.hist(data)` | `plt.hist(data)` |
| 标题 | `ax.set_title('text')` | `plt.title('text')` |
| X轴标签 | `ax.set_xlabel('text')` | `plt.xlabel('text')` |
| 图例 | `ax.legend()` | `plt.legend()` |
| 显示 | `plt.show()` | `plt.show()` |

## Seaborn 速查

| 图形 | 函数 | 关键参数 |
|---|---|---|
| 关系散点图 | `sns.relplot()` | `hue`, `size`, `style`, `col` |
| 关系线图 | `sns.relplot(kind="line")` | `hue`, `errorbar` |
| 分类散点 | `sns.catplot(kind="swarm")` | `hue` |
| 箱线图 | `sns.catplot(kind="box")` | `hue` |
| 小提琴图 | `sns.catplot(kind="violin")` | `hue`, `split` |
| 单变量分布 | `sns.displot()` | `kde` |
| 联合分布 | `sns.jointplot()` | `kind` |
| 加载数据集 | `sns.load_dataset("name")` | — |

---

# 附录 B 三者协作关系

```
            ┌─────────────────────┐
            │    Matplotlib        │
            │   (底层绘图引擎)       │
            └──────────┬──────────┘
                       │ 基于
            ┌──────────▼──────────┐
            │      Seaborn         │
            │  (统计可视化封装)      │
            └──────────┬──────────┘
                       │ 数据来自
            ┌──────────▼──────────┐
            │      Pandas          │
            │  (DataFrame表格)      │
            └──────────┬──────────┘
                       │ 基于
            ┌──────────▼──────────┐
            │       NumPy          │
            │   (ndarray数组)       │
            └─────────────────────┘
```

**数据流示例：** 原始数据 → NumPy 数组运算 → Pandas DataFrame 处理 → Seaborn 统计图 → Matplotlib 精调细节 → 终稿图表

---

> 本章笔记综合了 NumPy / Pandas / Matplotlib 三个核心库的基础语法与实战案例，保留全部原始注释与代码，并附完整运行结果。学习时建议：先掌握 NumPy 的数组运算和索引机制 → 再理解 Pandas 的 DataFrame 抽象和分组聚合 → 最后用 Matplotlib/Seaborn 将结果可视化。三步环环相扣，构成 Python 数据分析的完整技术栈。
