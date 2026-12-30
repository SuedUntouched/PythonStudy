"""matplotlib：画一条正弦曲线并保存到 output/plot.png。"""

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pathlib import Path

x = np.linspace(0, 2 * np.pi, 200)
y = np.sin(x)

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.plot(x, y, color="#0f766e", linewidth=2, label="sin(x)")
ax.fill_between(x, y, alpha=0.12, color="#2dd4bf")
ax.set_title("A simple sine wave")
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.grid(alpha=0.25)
ax.legend()
fig.tight_layout()

out = Path("output")
out.mkdir(exist_ok=True)
fig.savefig(out / "plot.png", dpi=150)
print("saved:", out / "plot.png")
