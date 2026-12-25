#!/usr/bin/env python3
"""Готовит ассеты для открытки «2027 — овечки и ёлка» из исходников Figma.

Вход:  assets/source/sheep-sheet.png (нода 2086:241), assets/source/tree.png (нода 2086:244)
Выход: assets/sheep-white.svg, assets/sheep-black.svg,
       assets/tree-clean.png, assets/tree-star.png, assets/tree-warm.png,
       assets/tree-red.png, assets/tree-blue.png, assets/tree-layers.json

Нужны pillow и numpy: pip install pillow numpy
Запуск: python3 build/extract-assets.py   (из папки проекта)
"""
import json, os, colorsys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'source')
OUT = os.path.join(ROOT, 'assets')

# ---------------------------------------------------------------- овечки
# Канонический спрайт 12×10 из листа (нижний ряд, белая овечка, лицом влево):
# W — шерсть, # — морда/ноги. Вектор: тёмные «Т»-образные морда+уши, 4 ноги.
WHITE = [
    '..WWWWWWWW..',
    'WWWWWWWWWWW.',
    'W####WWWWWWW',
    'WW##WWWWWWWW',
    'WW##WWWWWWWW',
    'WWWWWWWWWWWW',
    '.WWWWWWWWWW.',
    '..WWWWWWWW..',
    '..#.#..#.#..',
    '..#.#..#.#..',
]
# Чёрная овечка из листа — тот же силуэт и та же ориентация (лицом влево):
# b — тёмная шерсть, W — белая морда, n — ноги (чуть темнее шерсти)
BLACK = []
for i, row in enumerate(WHITE):
    r = row.replace('W', 'b').replace('#', 'W')
    if i >= 8:
        r = r.replace('W', 'n')
    BLACK.append(r)

PAL_WHITE = {'W': '#FDFBFF', '#': '#26333C', 'n': '#1A242B'}
PAL_BLACK = {'b': '#27343E', 'W': '#FBF8FF', 'n': '#141D24'}

def runs_row(row):
    out, c = [], 0
    while c < len(row):
        ch = row[c]
        if ch == '.':
            c += 1
            continue
        e = c
        while e < len(row) and row[e] == ch:
            e += 1
        out.append((c, e, ch))
        c = e
    return out

def sheep_svg(rows, pal):
    rects = []
    for y, row in enumerate(rows):
        for c0, c1, ch in runs_row(row):
            rects.append(f'<rect x="{c0}" y="{y}" width="{c1-c0}" height="1" fill="{pal[ch]}"/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 10" width="288" height="240" '
            'shape-rendering="crispEdges">\n  ' + '\n  '.join(rects) + '\n</svg>\n')

open(os.path.join(OUT, 'sheep-white.svg'), 'w').write(sheep_svg(WHITE, PAL_WHITE))
open(os.path.join(OUT, 'sheep-black.svg'), 'w').write(sheep_svg(BLACK, PAL_BLACK))

# ---------------------------------------------------------------- ёлка
im = Image.open(os.path.join(SRC, 'tree.png')).convert('RGB')
a = np.asarray(im).astype(int)
H, W = a.shape[:2]
mx, mn = a.max(axis=2), a.min(axis=2)
nearw = (mn > 205) & ((mx - mn) < 20)
bg = np.zeros((H, W), bool)
q = deque()
for x in range(W):
    for y in (0, H - 1):
        if nearw[y, x] and not bg[y, x]:
            bg[y, x] = 1; q.append((y, x))
for y in range(H):
    for x in (0, W - 1):
        if nearw[y, x] and not bg[y, x]:
            bg[y, x] = 1; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and nearw[ny, nx] and not bg[ny, nx]:
            bg[ny, nx] = 1; q.append((ny, nx))

# убираем белый ореол по краю: эрозия маски на 2 px
mask_img = Image.fromarray(((~bg) * 255).astype('uint8'), 'L')
clean = np.asarray(mask_img.filter(ImageFilter.MinFilter(5))) > 128

# классификация пикселей по HSV (считаем заранее — нужно и для удаления сиреневой тени)
rgb = a.astype(float) / 255.0
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
cmax = rgb.max(axis=2); cmin = rgb.min(axis=2); d = cmax - cmin
h = np.zeros((H, W))
m = d > 1e-6
rm = m & (cmax == r); gm = m & (cmax == g) & ~rm; bm = m & (cmax == b) & ~rm & ~gm
h[rm] = ((g[rm] - b[rm]) / d[rm]) % 6
h[gm] = (b[gm] - r[gm]) / d[gm] + 2
h[bm] = (r[bm] - g[bm]) / d[bm] + 4
h = (h * 60) % 360
s = np.where(cmax > 0, d / np.maximum(cmax, 1e-6), 0)
v = cmax

yy = np.arange(H)[:, None]
# сиреневое пятно-тень под ёлкой из исходника убираем — в сцене своя тень на снегу
shadow = (yy > 780) & (h > 278) & (h < 335) & (s > 0.08) & (v > 0.6)
clean = clean & ~shadow
rgba = np.dstack([a, np.where(clean, 255, 0)]).astype('uint8')
Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, 'tree-clean.png'))

warm_col = ((h > 20) & (h < 68)) & (s > 0.16) & (v > 0.58)
red_col = ((h < 16) | (h > 340)) & (s > 0.45) & (v > 0.5)
blue_col = (h > 195) & (h < 240) & (s > 0.3) & (v > 0.5)

star = clean & (yy < 170) & warm_col
warm = clean & (yy >= 170) & warm_col & ~red_col
red = clean & (yy >= 170) & red_col
blue = clean & (yy >= 170) & blue_col

def save_layer(mask, name, erode=2):
    mk = np.asarray(Image.fromarray((mask * 255).astype('uint8'), 'L').filter(ImageFilter.MinFilter(2 * erode + 1))) > 128
    out = np.dstack([a, np.where(mk, 255, 0)]).astype('uint8')
    Image.fromarray(out, 'RGBA').save(os.path.join(OUT, name))

save_layer(star, 'tree-star.png', 1)
save_layer(warm, 'tree-warm.png', 1)
save_layer(red, 'tree-red.png', 1)
save_layer(blue, 'tree-blue.png', 1)

# центры скоплений украшений (для мерцающих бликов)
def blobs(mask, min_area=60):
    small = mask[::4, ::4]
    hh, ww = small.shape
    seen = np.zeros_like(small, bool)
    res = []
    for y in range(hh):
        for x in range(ww):
            if small[y, x] and not seen[y, x]:
                dq = deque([(y, x)]); seen[y, x] = 1; pts = []
                while dq:
                    cy, cx = dq.popleft(); pts.append((cy, cx))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < hh and 0 <= nx < ww and small[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = 1; dq.append((ny, nx))
                if len(pts) * 16 >= min_area:
                    ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
                    res.append({'x': round((min(xs) + max(xs)) / 2 * 4 + 2), 'y': round((min(ys) + max(ys)) / 2 * 4 + 2), 'a': len(pts) * 16})
    return res

layers = {
    'size': [W, H],
    'alphaBBox': [int(np.where(clean.any(axis=0))[0].min()), int(np.where(clean.any(axis=1))[0].min()),
                  int(np.where(clean.any(axis=0))[0].max()), int(np.where(clean.any(axis=1))[0].max())],
    'star': blobs(star, 40),
    'warm': blobs(warm, 60),
    'red': blobs(red, 80),
    'blue': blobs(blue, 80),
}
json.dump(layers, open(os.path.join(OUT, 'tree-layers.json'), 'w'), ensure_ascii=False, indent=1)
print('done:', {k: (len(v) if isinstance(v, list) else v) for k, v in layers.items()})
print('alphaBBox', layers['alphaBBox'])
