"""把数组归一化到 0~1；被 numpy_demo.py 导入，演示多文件配合。"""

import numpy as np


def normalize(values):
    values = np.asarray(values, dtype=float)
    low, high = values.min(), values.max()
    if high == low:
        return np.zeros_like(values)
    return (values - low) / (high - low)
