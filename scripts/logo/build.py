"""Builds the site logos from logo.jpg (dark red lettering on white).

The site is black, so the white background becomes transparent and the lettering
turns white. The icon and the gold divider keep their colours.

    python3 scripts/logo/build.py

Writes src/assets/images/logo.webp, public/favicon.png and public/apple-touch-icon.png.
The pixel ranges below fit the current logo.jpg; a new file may need them adjusted.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
ICON = (28, 362)  # x range of the icon
DIVIDER = (375, 400)  # x range of the gold rule
TEXT_FROM = 400
CROP = (20, 45, 1274, 370)  # drops the grey line along the bottom edge
TEXT_COLOR = (250, 250, 250)


def convex_hull(points):
    points = sorted(set(points))
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lower, upper = [], []
    for p in points:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    for p in reversed(points):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def ramp(value, solid):
    """0 at white (255), 1 at the ink's channel value, clipped."""
    a = (255 - value) / (255 - solid)
    return 0 if a < 0.08 else min(1.0, a)


def main():
    source = Image.open(HERE / 'logo.jpg').convert('RGB')
    w, h = source.size
    px = source.load()
    out = Image.new('RGBA', (w, h))
    op = out.load()

    # Icon: everything inside its rounded square stays, including the white stream.
    edge = [(x, y) for x in range(*ICON) for y in range(h) if max(px[x, y]) - min(px[x, y]) > 40]
    scale = 4
    mask = Image.new('L', (w * scale, h * scale))
    ImageDraw.Draw(mask).polygon([(x * scale, y * scale) for x, y in convex_hull(edge)], fill=255)
    mask = mask.filter(ImageFilter.MinFilter(scale * 2 + 1)).resize((w, h), Image.LANCZOS)
    icon_alpha = mask.load()

    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if ICON[0] <= x < ICON[1]:
                op[x, y] = (r, g, b, icon_alpha[x, y])
            elif DIVIDER[0] <= x < DIVIDER[1]:
                op[x, y] = (243, 196, 64, round(255 * ramp(b, 64)))
            elif x >= TEXT_FROM:
                op[x, y] = (*TEXT_COLOR, round(255 * ramp(g, 48)))

    logo = out.crop(CROP)
    logo.resize((round(logo.width * 160 / logo.height), 160), Image.LANCZOS).save(
        ROOT / 'src/assets/images/logo.webp', quality=90, method=6)

    icon = out.crop((ICON[0] - 2, 49, ICON[1] + 2, 364))
    side = max(icon.size)
    square = Image.new('RGBA', (side, side))
    square.paste(icon, ((side - icon.width) // 2, (side - icon.height) // 2))
    (ROOT / 'public').mkdir(exist_ok=True)
    square.resize((64, 64), Image.LANCZOS).save(ROOT / 'public/favicon.png', optimize=True)
    touch = Image.new('RGBA', (180, 180), (8, 8, 10, 255))
    touch.alpha_composite(square.resize((150, 150), Image.LANCZOS), (15, 15))
    touch.convert('RGB').save(ROOT / 'public/apple-touch-icon.png', optimize=True)


if __name__ == '__main__':
    main()
