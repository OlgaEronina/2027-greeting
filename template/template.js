/* Шаблон поздравления «Арт горка» · 2027
   - подставляет имя из адреса: index.html?name=Алексей (если параметра нет — остаётся {name});
   - запускает видео-открытку и показывает кнопку «играть», если автозапуск не сработал;
   - уважает prefers-reduced-motion: без автозапуска, открытка стоит на финальном кадре. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- фон: звёзды и снег
  // (те же звёзды, «плюсики» и падающие снежинки, что в герое основной открытки)
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var PLUS_PATH = 'M-2.4 -9.5H2.4V-2.4H9.5V2.4H2.4V9.5H-2.4V2.4H-9.5V-2.4H-2.4Z';
  (function decor() {
    var sky = document.getElementById('bgSky');
    var flakes = document.getElementById('bgFlakes');
    if (!sky || !flakes) return;
    var r = rng(1234);
    var NS = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < 64; i++) {
      var plus = i < 12;
      var s = document.createElement('span');
      var x = 2 + r() * 96;
      var y = 3 + Math.pow(r(), 1.2) * 80;
      if (plus) {
        var size = 16 + Math.round(r() * 14);
        s.className = 'star star--plus';
        s.style.cssText = 'left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + size + 'px;height:' + size + 'px;--d:' + (r() * 3).toFixed(2) + 's;--dur:' + (1.8 + r() * 1.8).toFixed(2) + 's';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '-10 -10 20 20');
        svg.setAttribute('aria-hidden', 'true');
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('fill', r() < 0.4 ? '#FFE9A8' : '#FFFFFF');
        p.setAttribute('d', PLUS_PATH);
        svg.appendChild(p);
        s.appendChild(svg);
      } else {
        var sz = 3 + Math.floor(r() * 3);
        s.className = 'star';
        s.style.cssText = 'left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px;--d:' + (r() * 4).toFixed(2) + 's;--dur:' + (1.6 + r() * 2.4).toFixed(2) + 's;background:' + (r() < 0.25 ? '#FFE9A8' : (r() < 0.3 ? '#C8CCFF' : '#FFFFFF'));
      }
      sky.appendChild(s);
    }
    for (var j = 0; j < 26; j++) {
      var f = document.createElement('span');
      var big = j >= 16;
      var fs = big ? 7 + Math.floor(r() * 4) : 4 + Math.floor(r() * 3);
      f.className = 'flake';
      f.style.cssText =
        '--x:' + (r() * 100).toFixed(2) + '%;--s:' + fs + 'px;--dur:' + (big ? 10 + r() * 7 : 16 + r() * 10).toFixed(2) + 's;' +
        '--delay:-' + (r() * 24).toFixed(2) + 's;--drift:' + Math.round((r() - 0.5) * 130) + 'px;--o:' + (big ? 0.85 : 0.5);
      flakes.appendChild(f);
    }
  })();

  // ---------------------------------------------------------------- имя
  try {
    var params = new URLSearchParams(window.location.search);
    var name = (params.get('name') || '').trim();
    if (name) {
      var nameEl = document.querySelector('.js-name');
      if (nameEl) nameEl.textContent = name.slice(0, 48);
      document.title = name + ', с Наступающим Новым Годом! — Арт горка';
    }
  } catch (e) { /* старые браузеры — просто оставляем {name} */ }

  // ---------------------------------------------------------------- видео
  var video = document.getElementById('cardVideo');
  var playBtn = document.getElementById('cardPlay');
  if (!video) return;

  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function sync() {
    if (playBtn) playBtn.hidden = !video.paused;
  }

  function play() {
    var p = video.play();
    if (p && typeof p.catch === 'function') p.catch(sync);
  }

  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  video.addEventListener('loadeddata', sync);

  if (playBtn) {
    playBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (video.paused) play(); else video.pause();
    });
  }

  video.addEventListener('click', function () {
    if (video.paused) play(); else video.pause();
  });

  if (reduce) {
    video.removeAttribute('autoplay');
    video.pause();
    sync();
  } else {
    play();
  }
})();
