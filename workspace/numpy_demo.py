"""NumPy：shape、切片、广播、where、聚合。"""

import numpy as np
from helpers import normalize

a = np.array([[1, 2, 3], [4, 5, 6]])
print("a =\n", a)
print("shape:", a.shape, "dtype:", a.dtype)

print("\n第一行:", a[0])
print("第一列:", a[:, 0])
print("布尔索引 (a > 3):", a[a > 3])

b = np.array([10, 20, 30])
print("\n广播 a + b =\n", a + b)

print("\n按列求和:", a.sum(axis=0))
print("按行求和:", a.sum(axis=1))
print("归一化:", np.round(normalize(a.ravel()), 3))


print("\nwhere(a > 3, a, 0) =\n", np.where(a > 3, a, 0))
