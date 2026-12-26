#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Готовит пиксельные ассеты для тёплого варианта открытки (scene-warm.html).

Выход: assets/warm/sheep-hat.svg, sheep-antlers.svg, cane.svg
Запуск: python3 build/make-warm-assets.py   (из папки проекта)

Сетка спрайта овечки — 14 × 15 клеток по 20 px (280 × 300): тело 12 × 10
в позиции (1, 5), сверху 5 рядов под колпак Санты или оленьи рога с ободком.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'warm')
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- овечки
# Канонический спрайт 12 × 10 (лицом влево): W — шерсть, F — морда.
WHITE = [
    '..WWWWWWWW..',
    'WWWWWWWWWWW.',
    'WFFFFWWWWWWW',
    'WWFFWWWWWWWW',
    'WWFFWWWWWWWW',
    'WWWWWWWWWWWW',
    '.WWWWWWWWWW.',
    '..WWWWWWWW..',
    '..#.#..#.#..',
    '..#.#..#.#..',
]
WHITE = [r.replace('#', 'F') for r in WHITE]
BLACK = [r.replace('W', 'b').replace('F', 'W') for r in WHITE]
for i in range(8, 10):
    BLACK[i] = BLACK[i].replace('W', 'n')

PAL_W = {'W': '#FFF9F0', 'F': '#3A2A26', 'H': '#FF6B4E', 'R': '#E0432F', 'D': '#AE2420', 'S': '#FFF8EC', 's': '#ECD3BC'}
PAL_B = {'b': '#2E3A44', 'W': '#FBF8F3', 'n': '#1B242C', 'H': '#FF6B4E', 'R': '#E0432F', 'D': '#AE2420', 'G': '#8CAE44', 'g': '#5F7D2B'}

# Колпак Санты (овечка смотрит влево, помпон свисает слева): rows 0..4
HAT = [
    '..............',
    '...HRD........',
    'SSHRRDD.......',
    'SSRRRRRRRRDD..',
    'SSWWWWWWWWWS..',
]
# Оленьи рога (зелёные, как в референсе) + красный ободок: rows 0..4
ANTLERS = [
    '....G.....g...',
    '.G..G..g..g...',
    '.G.GG.Gg.gGg..',
    '.GGGGg.gGGGg..',
    '.HHRRRRRRRRDD.',
]

# Карамельная трость 6 × 14 клеток по 20 px (120 × 280)
CANE = [
    '.RRRR.',
    'RWWWWR',
    'RW..WD',
    'WR..RW',
    'RW..WR',
    'WR..RW',
    'RW....',
    'WR....',
    'RW....',
    'WR....',
    'RW....',
    'WR....',
    'RW....',
    'WR....',
]
PAL_C = {'R': '#E0432F', 'W': '#FFF8EC', 'D': '#AE2420'}


def blank(w, h):
    return [['.'] * w for _ in range(h)]


def paste(grid, rows, x0, y0):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == '.':
                continue
            if 0 <= y0 + j < len(grid) and 0 <= x0 + i < len(grid[0]):
                grid[y0 + j][x0 + i] = ch


def to_svg(grid, pal, cell=20):
    h, w = len(grid), len(grid[0])
    out = []
    for y, row in enumerate(grid):
        x = 0
        while x < w:
            ch = row[x]
            if ch == '.':
                x += 1
                continue
            e = x
            while e < w and row[e] == ch:
                e += 1
            out.append(f'<rect x="{x}" y="{y}" width="{e-x}" height="1" fill="{pal[ch]}"/>')
            x = e
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*cell}" height="{h*cell}" '
            'shape-rendering="crispEdges">\n  ' + '\n  '.join(out) + '\n</svg>\n')


def sheep(body, body_pal, acc):
    g = blank(14, 15)
    paste(g, body, 1, 5)
    paste(g, acc, 0, 0)
    return to_svg(g, body_pal)


open(os.path.join(OUT, 'sheep-hat.svg'), 'w', encoding='utf-8').write(sheep(WHITE, PAL_W, HAT))
open(os.path.join(OUT, 'sheep-antlers.svg'), 'w', encoding='utf-8').write(sheep(BLACK, PAL_B, ANTLERS))
open(os.path.join(OUT, 'cane.svg'), 'w', encoding='utf-8').write(to_svg(CANE, PAL_C))
print('warm assets:', sorted(os.listdir(OUT)))
