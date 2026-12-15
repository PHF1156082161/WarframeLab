"""生成桌面版图标：深底 + 品牌菱形徽记，输出 build/icon.ico 与预览 PNG。"""
from PIL import Image, ImageDraw
import os

S = 1024
BG = (9, 14, 20, 255)
CY = (92, 230, 212, 255)
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# 圆角底板
d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.19), fill=BG)
# 细描边
d.rounded_rectangle([6, 6, S - 7, S - 7], radius=int(S * 0.18), outline=(38, 49, 61, 255), width=10)

k = S / 52.0  # 与 assets/logo.svg 的 viewBox 对齐
def P(x, y):
    return (x * k, y * k)

# 外菱形
outer = [P(26, 2), P(15.5, 20), P(26, 43), P(36.5, 20)]
d.polygon(outer, fill=CY)
# 内孔（镂空为底色）
inner = [P(26, 11.5), P(31, 20.5), P(26, 31.5), P(21, 20.5)]
d.polygon(inner, fill=BG)
# 两侧翼
for side in (-1, 1):
    pts = [P(26 + side * 15, 26), P(26 + side * 22, 33), P(26 + side * 17, 45), P(26 + side * 13, 45.5)]
    d.polygon(pts, fill=CY)

os.makedirs("build", exist_ok=True)
img.save("build/icon.png")
img.save(
    "build/icon.ico",
    sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)],
)
print("icon ok", img.size)
