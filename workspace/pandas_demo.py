"""pandas：DataFrame、groupby、缺失值、排序。"""

import pandas as pd

rows = [
    {"station": "A", "speed": 1.5, "temperature": 24.2},
    {"station": "A", "speed": 2.0, "temperature": 24.8},
    {"station": "B", "speed": 3.1, "temperature": None},
    {"station": "B", "speed": 3.6, "temperature": 26.1},
]

df = pd.DataFrame(rows)
print(df)
print("\nshape:", df.shape)
print("\ndescribe:\n", df.describe())

print("\n按站点求平均:\n", df.groupby("station")[["speed", "temperature"]].mean())
print("\n缺失值填充:\n", df.fillna({"temperature": df["temperature"].mean()}))
print("\n按速度排序:\n", df.sort_values("speed", ascending=False))
