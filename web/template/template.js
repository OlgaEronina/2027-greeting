/* Шаблон поздравления «Арт горка» · 2027
   - подставляет имя из адреса: index.html?name=Алексей (если параметра нет — остаётся {name});
   - запускает видео-открытку и показывает кнопку «играть», если автозапуск не сработал;
   - уважает prefers-reduced-motion: без автозапуска, открытка стоит на финальном кадре. */
(function () {
  'use strict';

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
