#!/usr/bin/env python3
"""Собирает web/js/scene.js (веб-версию сцены) из build/scene.html.

Отличия веб-версии от рендер-сцены:
  • без @font-face, html/body/#stage и #fade — их задаёт сама страница;
  • без плавного затемнения в конце: сцена бесконечно зацикливается, а фейд
    между итерациями рисует app.js поверх сцены;
  • чёрная овечка подпрыгивает бесконечно каждые 2.5 с (в видео — 2 раза);
  • размеры искр закэшированы, чтобы не читать offsetWidth каждый кадр;
  • наружу отдаётся PixelScene.mount(root) → { renderFrame, ready, W, H, T_FINAL }.

Запуск: python3 build/make-web-scene.py  (из папки проекта)
"""
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'scene.html')
OUT = os.path.join(PROJECT, 'web', 'js', 'scene.js')

src = open(SRC, encoding='utf-8').read()
style = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
body = re.search(r'<div id="stage">(.*?)</div>\s*<script>', src, re.S).group(1)
js = re.search(r'<script>(.*?)</script>', src, re.S).group(1).strip()
assert '`' not in body and '`' not in js and '${' not in js, 'шаблонная строка сломает упаковку'

# ---------------------------------------------------------------- CSS
css = style
css = re.sub(r'@font-face\s*\{[^}]*\}\s*', '', css)
css = re.sub(r'html, body \{[^}]*\}\s*', '', css)
css = re.sub(r'#stage \{[^}]*\}\s*', '', css)
css = re.sub(r'#fade \{[^}]*\}\s*', '', css)
css = css.replace(
    '#bg, #skyStars, #snow, #puffs, #sparks, #glints { position: absolute; left: 0; top: 0; }',
    '#stage #bg, #stage #skyStars, #stage #snow, #stage #puffs, #stage #sparks, #stage #glints { position: absolute; left: 0; top: 0; }')
css = css.replace(
    '#skyStars, #snow, #puffs, #sparks, #glints { pointer-events: none; }',
    '#stage #skyStars, #stage #snow, #stage #puffs, #stage #sparks, #stage #glints { pointer-events: none; }')
css = css.strip()

# ---------------------------------------------------------------- HTML
body = body.strip()
body = body.replace('\n  <div id="fade"></div>', '')
assert 'id="fade"' not in body
body = body.replace('../assets/', 'assets/')

# ---------------------------------------------------------------- JS
assert js.startswith('(function () {') and js.endswith('})();')
js = js[len('(function () {'):-len('})();')].strip('\n')
js = js.replace('../assets/', 'assets/')

# фейд — забота страницы
js = js.replace("  const FADE_IN = 0.50, FADE_OUT0 = 10.42, FADE_OUT1 = 10.95;\n", "")
js = js.replace("  const fadeEl = document.getElementById('fade');\n", "")
old_fade = """    // --- затемнение/плавный вход и выход (для бесшовного цикла GIF)
    const fo = Math.max(1 - smooth(0, FADE_IN, t), smooth(FADE_OUT0, FADE_OUT1, t));
    fadeEl.style.opacity = clamp(fo, 0, 1).toFixed(3);
"""
assert old_fade in js
js = js.replace(old_fade, "")
assert 'FADE_' not in js and 'fadeEl' not in js

# герой подпрыгивает бесконечно
old_hero = """      if (sh.hero) {
        // чёрная овечка радостно подпрыгивает в финале (два раза за «удержание»)
        [5.15, 7.65].forEach((ht) => {
          const u = (t - ht) / 0.40;
          if (u > 0 && u < 1) {
            const hh = 4 * 34 * u * (1 - u);
            y -= hh; st.hopH = hh; st.rot += -sh.dir * 6 * Math.sin(2 * Math.PI * u);
            st.sy += 0.05 * Math.sin(Math.PI * u); st.sx -= 0.03 * Math.sin(Math.PI * u);
          }
          const tb = t - (ht + 0.40);
          if (tb > 0) q += 0.13 * Math.exp(-9 * tb) * Math.cos(17 * tb);
        });
      }"""
new_hero = """      if (sh.hero && t >= HERO_HOP0) {
        // чёрная овечка радостно подпрыгивает в финале — и дальше каждые 2.5 с, пока открытка на экране
        let hi = Math.max(0, Math.floor((t - HERO_HOP0) / HERO_HOP_PERIOD) - 1);
        for (; ; hi++) {
          const ht = HERO_HOP0 + hi * HERO_HOP_PERIOD;
          if (ht > t) break;
          const u = (t - ht) / 0.40;
          if (u > 0 && u < 1) {
            const hh = 4 * 34 * u * (1 - u);
            y -= hh; st.hopH = hh; st.rot += -sh.dir * 6 * Math.sin(2 * Math.PI * u);
            st.sy += 0.05 * Math.sin(Math.PI * u); st.sx -= 0.03 * Math.sin(Math.PI * u);
          }
          const tb = t - (ht + 0.40);
          if (tb > 0 && tb < 2.0) q += 0.13 * Math.exp(-9 * tb) * Math.cos(17 * tb);
        }
      }"""
assert old_hero in js
js = js.replace(old_hero, new_hero)
js = js.replace("  const T_IDLE = 4.6;                // начало спокойного «дыхания» овечек",
                "  const T_IDLE = 4.6;                // начало спокойного «дыхания» овечек\n"
                "  const HERO_HOP0 = 5.15, HERO_HOP_PERIOD = 2.5; // подскоки чёрной овечки в финале")

# кэш размеров искр
js = js.replace("el: d, plus, x: STAR.x + Math.cos(ang) * 6", "el: d, w: size, h: size, plus, x: STAR.x + Math.cos(ang) * 6")
js = js.replace("SPARKS.push({ el: d, plus, x: bx, y: by,", "SPARKS.push({ el: d, w: size, h: size, plus, x: bx, y: by,")
assert 'offsetWidth' in js and 'offsetHeight' in js
js = js.replace("p.el.offsetWidth", "p.w").replace("p.el.offsetHeight", "p.h")
assert 'offsetWidth' not in js and 'offsetHeight' not in js

# концовка
old_end = """  window.renderFrame = renderFrame;
  window.CONFIG = { W, H, T_END, FPS: 30 };

  // готовность: шрифты + картинки
  renderFrame(0);
  const imgs = Array.from(document.images);
  const waitImgs = Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('img failed: ' + im.src)); })));
  window.sceneReady = false;
  Promise.all([document.fonts.ready, waitImgs]).then(() => { window.sceneReady = true; }).catch((e) => { window.sceneError = String(e); });"""
assert old_end in js, js[-600:]
new_end = """  // первый кадр и готовность (шрифты + картинки)
  renderFrame(0);
  const imgs = Array.from(root.querySelectorAll('img'));
  const waitImgs = Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('img failed: ' + im.src)); })));
  const ready = Promise.all([document.fonts.ready, waitImgs]).then(() => { renderFrame(0); return true; });

  return { renderFrame, ready, W, H, T_FINAL: 8.3 };
"""
js = js.replace(old_end, new_end)

# ---------------------------------------------------------------- сборка
indented_js = '\n'.join(('    ' + line if line.strip() else line) for line in js.split('\n'))
out = """/* Сцена пиксельной открытки «С наступающим 2027!» — веб-версия build/scene.html.
   Файл собирается скриптом build/make-web-scene.py, руками не править.
   PixelScene.mount(root) → { renderFrame(t), ready: Promise, W, H, T_FINAL } */
(function (global) {
  'use strict';

  const SCENE_CSS = `
""" + css + """
  `;

  const SCENE_HTML = `
""" + body + """
  `;

  function mount(root) {
    if (!document.getElementById('pixel-scene-css')) {
      const st = document.createElement('style');
      st.id = 'pixel-scene-css';
      st.textContent = SCENE_CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = SCENE_HTML;
""" + indented_js + """
  }

  global.PixelScene = { mount };
})(window);
"""
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(out)
print('scene.js written:', len(out), 'bytes,', out.count('\n'), 'lines')
