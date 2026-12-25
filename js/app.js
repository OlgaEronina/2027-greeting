/* Страница открытки «С наступающим 2027!»: живая сцена, плеер, звёзды и снег. */
(function () {
  'use strict';

  // ------------------------------------------------------------ утилиты
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------ декор героя: звёзды и снег
  const PLUS_PATH = 'M-2.4 -9.5H2.4V-2.4H9.5V2.4H2.4V9.5H-2.4V2.4H-9.5V-2.4H-2.4Z';
  (function decor() {
    const sky = document.getElementById('heroSky');
    const flakes = document.getElementById('heroFlakes');
    if (!sky || !flakes) return;
    const r = rng(1234);
    const NS = 'http://www.w3.org/2000/svg';

    for (let i = 0; i < 64; i++) {
      const plus = i < 12;
      const s = document.createElement('span');
      const x = 2 + r() * 96;
      const y = 3 + Math.pow(r(), 1.2) * 80;
      if (plus) {
        const size = 16 + Math.round(r() * 14);
        s.className = 'star star--plus';
        s.style.cssText = 'left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + size + 'px;height:' + size + 'px;--d:' + (r() * 3).toFixed(2) + 's;--dur:' + (1.8 + r() * 1.8).toFixed(2) + 's';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '-10 -10 20 20');
        svg.setAttribute('aria-hidden', 'true');
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('fill', r() < 0.4 ? '#FFE9A8' : '#FFFFFF');
        p.setAttribute('d', PLUS_PATH);
        svg.appendChild(p);
        s.appendChild(svg);
      } else {
        const size = 3 + Math.floor(r() * 3);
        s.className = 'star';
        s.style.cssText = 'left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + size + 'px;height:' + size + 'px;--d:' + (r() * 4).toFixed(2) + 's;--dur:' + (1.6 + r() * 2.4).toFixed(2) + 's;background:' + (r() < 0.25 ? '#FFE9A8' : (r() < 0.3 ? '#C8CCFF' : '#FFFFFF'));
      }
      sky.appendChild(s);
    }

    for (let i = 0; i < 28; i++) {
      const f = document.createElement('span');
      const big = i >= 18;
      const size = big ? 7 + Math.floor(r() * 4) : 4 + Math.floor(r() * 3);
      f.className = 'flake';
      f.style.cssText =
        '--x:' + (r() * 100).toFixed(2) + '%;--s:' + size + 'px;--dur:' + (big ? 10 + r() * 7 : 16 + r() * 10).toFixed(2) + 's;' +
        '--delay:-' + (r() * 24).toFixed(2) + 's;--drift:' + Math.round((r() - 0.5) * 130) + 'px;--o:' + (big ? 0.85 : 0.5);
      flakes.appendChild(f);
    }
  })();

  // ------------------------------------------------------------ живая сцена
  const stageEl = document.getElementById('stage');
  const viewport = document.getElementById('sceneViewport');
  const barEl = document.getElementById('sceneBar');
  const timeEl = document.getElementById('sceneTime');
  const replayEl = document.getElementById('replay');
  const playerEl = document.querySelector('.player');
  if (!stageEl || !viewport) return;

  const DUR = 11.0, FADE_IN = 0.50, FADE_OUT0 = 10.42, FADE_OUT1 = 10.95, STATIC_T = 8.3;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let scene = null, fadeEl = null;
  let running = false, inView = true, rafId = 0, t0 = 0, lastSec = -1;

  function setProgress(t) {
    if (barEl) barEl.style.width = clamp(t / DUR * 100, 0, 100).toFixed(2) + '%';
    const sec = Math.min(10, Math.floor(t));
    if (timeEl && sec !== lastSec) { lastSec = sec; timeEl.textContent = '0:' + String(sec).padStart(2, '0'); }
  }

  function fit() {
    if (!scene) return;
    const w = viewport.clientWidth;
    if (w > 0) stageEl.style.transform = 'scale(' + (w / scene.W).toFixed(5) + ')';
  }

  function paintStatic() {
    if (!scene) return;
    scene.renderFrame(STATIC_T);
    if (fadeEl) fadeEl.style.opacity = '0';
    setProgress(STATIC_T);
  }

  function frame(now) {
    if (!running || !scene) return;
    const t = ((now - t0) / 1000) % DUR;
    if (inView) {
      scene.renderFrame(t);
      if (fadeEl) {
        const fo = Math.max(1 - smooth(0, FADE_IN, t), smooth(FADE_OUT0, FADE_OUT1, t));
        fadeEl.style.opacity = clamp(fo, 0, 1).toFixed(3);
      }
      setProgress(t);
    }
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (running || !scene) return;
    running = true;
    t0 = performance.now();
    lastSec = -1;
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  function replay() {
    if (!scene) return;
    if (reduced.matches) {
      // по клику всё равно даём посмотреть анимацию, даже если система просит меньше движения
    }
    t0 = performance.now();
    lastSec = -1;
    scene.renderFrame(0);
    if (fadeEl) fadeEl.style.opacity = '1';
    setProgress(0);
    if (!running) { running = true; rafId = requestAnimationFrame(frame); }
  }

  function fallback() {
    if (playerEl) playerEl.hidden = true;
    const img = document.createElement('img');
    img.className = 'scene-fallback';
    img.src = 'downloads/2027-greeting-poster.png';
    img.alt = 'Постер открытки: четыре овечки под ёлкой и надпись «С наступающим 2027»';
    viewport.replaceChildren(img);
  }

  function mount() {
    if (!window.PixelScene || !window.PixelScene.mount) { fallback(); return; }
    try {
      scene = window.PixelScene.mount(stageEl);
    } catch (e) {
      console.error('Не удалось собрать сцену:', e);
      fallback();
      return;
    }

    // плавное затемнение между итерациями (аналог #fade в рендер-сцене)
    fadeEl = document.createElement('div');
    fadeEl.setAttribute('aria-hidden', 'true');
    fadeEl.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;background:#060824;pointer-events:none;opacity:1;z-index:9999;';
    stageEl.appendChild(fadeEl);

    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(viewport);
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        for (const e of entries) inView = e.isIntersecting;
      }, { threshold: 0.02 }).observe(viewport);
    }

    replayEl && replayEl.addEventListener('click', replay);

    scene.ready.then(() => {
      stageEl.classList.add('is-ready');
      fit();
      if (reduced.matches) paintStatic(); else start();
    }).catch((e) => {
      console.error('Сцена не загрузилась:', e);
      fallback();
    });

    const onReducedChange = () => {
      if (reduced.matches) { stop(); paintStatic(); }
      else if (!running) start();
    };
    if (reduced.addEventListener) reduced.addEventListener('change', onReducedChange);
    else if (reduced.addListener) reduced.addListener(onReducedChange);
  }

  mount();
})();
