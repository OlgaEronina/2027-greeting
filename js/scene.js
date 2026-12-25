/* Сцена пиксельной открытки «С наступающим 2027!» — веб-версия build/scene.html.
   Файл собирается скриптом build/make-web-scene.py, руками не править.
   PixelScene.mount(root) → { renderFrame(t), ready: Promise, W, H, T_FINAL } */
(function (global) {
  'use strict';

  const SCENE_CSS = `
#stage #bg, #stage #skyStars, #stage #snow, #stage #puffs, #stage #sparks, #stage #glints { position: absolute; left: 0; top: 0; }
  #stage #skyStars, #stage #snow, #stage #puffs, #stage #sparks, #stage #glints { pointer-events: none; }

  /* ---------- ёлка ---------- */
  #treeGlow {
    position: absolute; left: 40px; top: 380px; width: 1000px; height: 1100px;
    background: radial-gradient(closest-side, rgba(255,214,130,0.55) 0%, rgba(255,190,110,0.20) 42%, rgba(120,110,255,0) 74%);
    mix-blend-mode: screen; opacity: 0; pointer-events: none;
  }
  #treeShadow {
    position: absolute; left: 285px; top: 1418px; width: 510px; height: 62px;
    background: radial-gradient(closest-side, rgba(48,50,140,0.50) 0%, rgba(48,50,140,0.26) 52%, rgba(48,50,140,0) 100%);
    filter: blur(7px); pointer-events: none;
  }
  #tree { position: absolute; left: 157.34px; top: 580px; width: 780.16px; height: 975.2px; }
  #tree img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
  #treeDim { filter: brightness(0.56) saturate(0.72); }
  .tLayer { opacity: 0; will-change: opacity; }
  #lyWarm { filter: drop-shadow(0 0 9px rgba(255,224,130,0.95)) drop-shadow(0 0 22px rgba(255,196,90,0.55)); }
  #lyRed  { filter: drop-shadow(0 0 10px rgba(255,120,120,0.9)) drop-shadow(0 0 24px rgba(255,90,100,0.45)); }
  #lyBlue { filter: drop-shadow(0 0 10px rgba(130,180,255,0.9)) drop-shadow(0 0 24px rgba(100,150,255,0.45)); }
  #lyStar { filter: drop-shadow(0 0 14px rgba(255,225,140,1)) drop-shadow(0 0 38px rgba(255,200,90,0.75)) drop-shadow(0 0 70px rgba(255,190,80,0.45)); }

  /* ---------- логотип Art Gorka на ёлке — новогодний шар-игрушка (пиксель-арт) ---------- */
  #brand {
    --u: 10px;
    position: absolute; left: 326px; top: 900px; width: calc(40 * var(--u)); height: calc(43 * var(--u));
    filter: drop-shadow(0 8px 12px rgba(6,8,36,0.55)) drop-shadow(0 0 18px rgba(255,210,110,0.34));
  }
  #brand .shape { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  #brand .lock {
    position: absolute; left: calc(3.25 * var(--u)); right: calc(3.25 * var(--u)); top: calc(20 * var(--u)); height: calc(13 * var(--u));
    display: flex; align-items: center; justify-content: center; gap: calc(1.25 * var(--u)); line-height: 1;
  }
  #brand .em { width: calc(9.25 * var(--u)); height: calc(9.25 * var(--u)); flex: none; display: block; }
  #brand .t { display: flex; flex-direction: column; gap: calc(0.875 * var(--u)); }
  #brand b { font-weight: 400; font-size: calc(3.875 * var(--u)); color: #FFF7D6; letter-spacing: 0; }
  #brand i { font-style: normal; font-weight: 400; font-size: calc(1.625 * var(--u)); color: #FFD86B; letter-spacing: calc(0.1875 * var(--u)); }
  #rays {
    position: absolute; left: 0; top: 0; opacity: 0; mix-blend-mode: screen; pointer-events: none;
    transform-origin: 50% 50%;
  }

  /* ---------- овечки ---------- */
  .sh {
    position: absolute; left: 0; top: 0; width: 230px; height: 46px;
    margin-left: -115px; margin-top: -23px;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(32,34,112,0.62) 0%, rgba(32,34,112,0.34) 48%, rgba(32,34,112,0) 100%);
    filter: blur(5px); opacity: 0; will-change: transform, opacity;
  }
  .sheep {
    position: absolute; left: 0; top: 0; width: 240px; height: 200px;
    transform-origin: 50% 80%; will-change: transform; opacity: 0;
  }
  .sheep .sprite {
    display: block; width: 240px; height: 200px; image-rendering: pixelated;
    filter: drop-shadow(0 9px 10px rgba(20,22,80,0.28));
  }
  .puff { position: absolute; left: 0; top: 0; opacity: 0; }

  /* ---------- искры / блики ---------- */
  .glint { position: absolute; left: 0; top: 0; opacity: 0; will-change: transform, opacity; }
  .glint svg, .spark svg { display: block; width: 100%; height: 100%; }
  .spark { position: absolute; left: 0; top: 0; opacity: 0; will-change: transform, opacity; }
  .skystar { position: absolute; left: 0; top: 0; }
  .skystar svg { display: block; width: 100%; height: 100%; }
  .flake { position: absolute; left: 0; top: 0; will-change: transform; }

  /* ---------- заголовок ---------- */
  #titles { position: absolute; left: 0; top: 0; width: 1080px; text-align: center; }
  #t1 {
    position: absolute; left: 0; top: 146px; width: 1080px;
    font-weight: 400; font-size: 72px; line-height: 86px; letter-spacing: 0;
    color: #F7F4FF; white-space: nowrap;
    text-shadow: 0 5px 0 #1C2066, 0 10px 0 rgba(8,10,44,0.45), 0 0 26px rgba(170,160,255,0.45);
  }
  #t2 {
    position: absolute; left: 0; top: 258px; width: 1080px;
    font-weight: 400; font-size: 240px; line-height: 252px; letter-spacing: 0;
    white-space: nowrap;
  }
  #t2 .ch {
    background: linear-gradient(180deg, #FFF7CE 0%, #FFE585 38%, #FFC250 72%, #FF9F4A 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    padding: 0 2px; margin: 0 -2px;
  }
  .ch { display: inline-block; opacity: 0; will-change: transform, opacity; }
  #tag {
    position: absolute; left: 0; top: 1722px; width: 1080px;
    font-weight: 400; font-size: 32px; line-height: 46px; letter-spacing: 0;
    color: #232877; text-shadow: 0 3px 0 rgba(255,255,255,0.55);
  }
  #tag .tl { opacity: 0; will-change: transform, opacity; white-space: nowrap; }

  /* ---------- облачко ---------- */
  #bubble {
    position: absolute; left: 0; top: 0; opacity: 0; will-change: transform, opacity;
    transform-origin: 30% 100%;
  }
  #bubble .box {
    position: absolute; left: 0; top: 0; padding: 10px 20px 12px;
    background: #FFFDF6; color: #1A1E63;
    border: 5px solid #1A1E63; border-radius: 6px;
    font-weight: 400; font-size: 34px; line-height: 42px; white-space: nowrap;
    box-shadow: 5px 5px 0 rgba(12,14,54,0.45);
  }
  #bubble .tail { position: absolute; }

  #starFlash {
    position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; opacity: 0;
    background: radial-gradient(circle at var(--sx, 530px) var(--sy, 684px), rgba(255,240,200,0.62) 0%, rgba(255,225,160,0.22) 24%, rgba(255,225,160,0) 55%);
    mix-blend-mode: screen; pointer-events: none;
  }
  `;

  const SCENE_HTML = `
<svg id="bg" width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1500" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#080B2C"/>
        <stop offset="0.28" stop-color="#141954"/>
        <stop offset="0.56" stop-color="#282D8C"/>
        <stop offset="0.82" stop-color="#4C52CA"/>
        <stop offset="1" stop-color="#696FE5"/>
      </linearGradient>
      <linearGradient id="snowGrad" x1="0" y1="1440" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#E3E0FA"/>
        <stop offset="0.35" stop-color="#D7D4F6"/>
        <stop offset="0.72" stop-color="#E6E4FB"/>
        <stop offset="1" stop-color="#D2CFF4"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1080" height="1920" fill="url(#sky)"/>
  </svg>
  <div id="skyStars"></div>
  <div id="treeGlow"></div>
  <div id="treeShadow"></div>
  <div id="tree">
    <img id="treeDim" src="assets/tree-clean.png" alt="">
    <img id="lyWarm" class="tLayer" src="assets/tree-warm.png" alt="">
    <img id="lyRed"  class="tLayer" src="assets/tree-red.png" alt="">
    <img id="lyBlue" class="tLayer" src="assets/tree-blue.png" alt="">
    <img id="lyStar" class="tLayer" src="assets/tree-star.png" alt="">
  </div>
  <div id="brand" aria-hidden="true">
    <svg viewBox="0 0 40 43" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><g fill="#EFE0AE"><rect x="19" y="0" width="1" height="1"/><rect x="19" y="1" width="1" height="1"/><rect x="19" y="2" width="1" height="1"/><rect x="19" y="3" width="1" height="1"/><rect x="20" y="0" width="1" height="1"/><rect x="20" y="1" width="1" height="1"/><rect x="20" y="2" width="1" height="1"/><rect x="20" y="3" width="1" height="1"/></g><g fill="#FFD86B"><rect x="4" y="25" width="1" height="1"/><rect x="4" y="26" width="1" height="1"/><rect x="4" y="27" width="1" height="1"/><rect x="5" y="24" width="1" height="1"/><rect x="5" y="25" width="1" height="1"/><rect x="5" y="26" width="1" height="1"/><rect x="5" y="27" width="1" height="1"/><rect x="5" y="28" width="1" height="1"/><rect x="5" y="29" width="1" height="1"/><rect x="5" y="30" width="1" height="1"/><rect x="5" y="31" width="1" height="1"/><rect x="6" y="24" width="1" height="1"/><rect x="6" y="28" width="1" height="1"/><rect x="6" y="29" width="1" height="1"/><rect x="6" y="30" width="1" height="1"/><rect x="6" y="31" width="1" height="1"/><rect x="6" y="32" width="1" height="1"/><rect x="6" y="33" width="1" height="1"/><rect x="7" y="32" width="1" height="1"/><rect x="7" y="33" width="1" height="1"/><rect x="7" y="34" width="1" height="1"/><rect x="7" y="35" width="1" height="1"/><rect x="8" y="34" width="1" height="1"/><rect x="8" y="35" width="1" height="1"/><rect x="8" y="36" width="1" height="1"/><rect x="9" y="35" width="1" height="1"/><rect x="9" y="36" width="1" height="1"/><rect x="9" y="37" width="1" height="1"/><rect x="10" y="36" width="1" height="1"/><rect x="10" y="37" width="1" height="1"/><rect x="10" y="38" width="1" height="1"/><rect x="11" y="37" width="1" height="1"/><rect x="11" y="38" width="1" height="1"/><rect x="11" y="39" width="1" height="1"/><rect x="12" y="38" width="1" height="1"/><rect x="12" y="39" width="1" height="1"/><rect x="13" y="38" width="1" height="1"/><rect x="13" y="39" width="1" height="1"/><rect x="13" y="40" width="1" height="1"/><rect x="14" y="39" width="1" height="1"/><rect x="14" y="40" width="1" height="1"/><rect x="15" y="10" width="1" height="1"/><rect x="16" y="9" width="1" height="1"/><rect x="16" y="10" width="1" height="1"/><rect x="17" y="9" width="1" height="1"/><rect x="17" y="10" width="1" height="1"/><rect x="18" y="4" width="1" height="1"/><rect x="18" y="5" width="1" height="1"/><rect x="18" y="6" width="1" height="1"/><rect x="18" y="7" width="1" height="1"/><rect x="18" y="9" width="1" height="1"/><rect x="18" y="10" width="1" height="1"/><rect x="19" y="4" width="1" height="1"/><rect x="19" y="10" width="1" height="1"/><rect x="20" y="4" width="1" height="1"/><rect x="21" y="4" width="1" height="1"/><rect x="22" y="4" width="1" height="1"/><rect x="22" y="5" width="1" height="1"/><rect x="22" y="6" width="1" height="1"/><rect x="22" y="7" width="1" height="1"/><rect x="22" y="8" width="1" height="1"/><rect x="22" y="9" width="1" height="1"/><rect x="23" y="9" width="1" height="1"/><rect x="30" y="16" width="1" height="1"/><rect x="30" y="17" width="1" height="1"/><rect x="31" y="16" width="1" height="1"/><rect x="31" y="17" width="1" height="1"/><rect x="31" y="18" width="1" height="1"/><rect x="32" y="17" width="1" height="1"/><rect x="32" y="18" width="1" height="1"/><rect x="32" y="19" width="1" height="1"/><rect x="32" y="20" width="1" height="1"/><rect x="33" y="19" width="1" height="1"/><rect x="33" y="20" width="1" height="1"/><rect x="33" y="21" width="1" height="1"/><rect x="33" y="22" width="1" height="1"/><rect x="33" y="23" width="1" height="1"/><rect x="33" y="24" width="1" height="1"/><rect x="33" y="28" width="1" height="1"/><rect x="33" y="29" width="1" height="1"/><rect x="33" y="30" width="1" height="1"/><rect x="34" y="21" width="1" height="1"/><rect x="34" y="22" width="1" height="1"/><rect x="34" y="23" width="1" height="1"/><rect x="34" y="24" width="1" height="1"/><rect x="34" y="25" width="1" height="1"/><rect x="34" y="26" width="1" height="1"/><rect x="34" y="27" width="1" height="1"/><rect x="34" y="28" width="1" height="1"/><rect x="34" y="29" width="1" height="1"/><rect x="34" y="30" width="1" height="1"/><rect x="34" y="31" width="1" height="1"/><rect x="35" y="25" width="1" height="1"/><rect x="35" y="26" width="1" height="1"/><rect x="35" y="27" width="1" height="1"/></g><g fill="#FFF0B4"><rect x="18" y="8" width="1" height="1"/><rect x="19" y="8" width="1" height="1"/><rect x="20" y="8" width="1" height="1"/><rect x="21" y="8" width="1" height="1"/></g><g fill="#E8B54A"><rect x="19" y="9" width="1" height="1"/><rect x="20" y="9" width="1" height="1"/><rect x="21" y="9" width="1" height="1"/></g><g fill="#D9A63E"><rect x="15" y="39" width="1" height="1"/><rect x="15" y="40" width="1" height="1"/><rect x="16" y="40" width="1" height="1"/><rect x="16" y="41" width="1" height="1"/><rect x="17" y="40" width="1" height="1"/><rect x="17" y="41" width="1" height="1"/><rect x="18" y="40" width="1" height="1"/><rect x="18" y="41" width="1" height="1"/><rect x="19" y="40" width="1" height="1"/><rect x="19" y="41" width="1" height="1"/><rect x="20" y="10" width="1" height="1"/><rect x="20" y="40" width="1" height="1"/><rect x="20" y="41" width="1" height="1"/><rect x="21" y="10" width="1" height="1"/><rect x="21" y="40" width="1" height="1"/><rect x="21" y="41" width="1" height="1"/><rect x="22" y="10" width="1" height="1"/><rect x="22" y="40" width="1" height="1"/><rect x="22" y="41" width="1" height="1"/><rect x="23" y="10" width="1" height="1"/><rect x="23" y="40" width="1" height="1"/><rect x="23" y="41" width="1" height="1"/><rect x="24" y="10" width="1" height="1"/><rect x="24" y="39" width="1" height="1"/><rect x="24" y="40" width="1" height="1"/><rect x="25" y="39" width="1" height="1"/><rect x="25" y="40" width="1" height="1"/><rect x="26" y="38" width="1" height="1"/><rect x="26" y="39" width="1" height="1"/><rect x="26" y="40" width="1" height="1"/><rect x="27" y="38" width="1" height="1"/><rect x="27" y="39" width="1" height="1"/><rect x="28" y="37" width="1" height="1"/><rect x="28" y="38" width="1" height="1"/><rect x="28" y="39" width="1" height="1"/><rect x="29" y="36" width="1" height="1"/><rect x="29" y="37" width="1" height="1"/><rect x="29" y="38" width="1" height="1"/><rect x="30" y="35" width="1" height="1"/><rect x="30" y="36" width="1" height="1"/><rect x="30" y="37" width="1" height="1"/><rect x="31" y="34" width="1" height="1"/><rect x="31" y="35" width="1" height="1"/><rect x="31" y="36" width="1" height="1"/><rect x="32" y="32" width="1" height="1"/><rect x="32" y="33" width="1" height="1"/><rect x="32" y="34" width="1" height="1"/><rect x="32" y="35" width="1" height="1"/><rect x="33" y="31" width="1" height="1"/><rect x="33" y="32" width="1" height="1"/><rect x="33" y="33" width="1" height="1"/></g><g fill="#FFE58F"><rect x="5" y="21" width="1" height="1"/><rect x="5" y="22" width="1" height="1"/><rect x="5" y="23" width="1" height="1"/><rect x="6" y="19" width="1" height="1"/><rect x="6" y="20" width="1" height="1"/><rect x="6" y="21" width="1" height="1"/><rect x="6" y="22" width="1" height="1"/><rect x="6" y="23" width="1" height="1"/><rect x="7" y="17" width="1" height="1"/><rect x="7" y="18" width="1" height="1"/><rect x="7" y="19" width="1" height="1"/><rect x="7" y="20" width="1" height="1"/><rect x="8" y="16" width="1" height="1"/><rect x="8" y="17" width="1" height="1"/><rect x="8" y="18" width="1" height="1"/><rect x="9" y="15" width="1" height="1"/><rect x="9" y="16" width="1" height="1"/><rect x="9" y="17" width="1" height="1"/><rect x="10" y="14" width="1" height="1"/><rect x="10" y="15" width="1" height="1"/><rect x="10" y="16" width="1" height="1"/><rect x="11" y="13" width="1" height="1"/><rect x="11" y="14" width="1" height="1"/><rect x="11" y="15" width="1" height="1"/><rect x="12" y="13" width="1" height="1"/><rect x="12" y="14" width="1" height="1"/><rect x="13" y="12" width="1" height="1"/><rect x="13" y="13" width="1" height="1"/><rect x="13" y="14" width="1" height="1"/><rect x="14" y="12" width="1" height="1"/><rect x="14" y="13" width="1" height="1"/><rect x="15" y="12" width="1" height="1"/><rect x="15" y="13" width="1" height="1"/><rect x="16" y="11" width="1" height="1"/><rect x="16" y="12" width="1" height="1"/><rect x="17" y="11" width="1" height="1"/><rect x="17" y="12" width="1" height="1"/><rect x="18" y="11" width="1" height="1"/><rect x="18" y="12" width="1" height="1"/><rect x="19" y="11" width="1" height="1"/><rect x="19" y="12" width="1" height="1"/><rect x="20" y="11" width="1" height="1"/><rect x="20" y="12" width="1" height="1"/><rect x="21" y="11" width="1" height="1"/><rect x="21" y="12" width="1" height="1"/><rect x="22" y="11" width="1" height="1"/><rect x="22" y="12" width="1" height="1"/><rect x="23" y="11" width="1" height="1"/><rect x="23" y="12" width="1" height="1"/><rect x="24" y="12" width="1" height="1"/><rect x="24" y="13" width="1" height="1"/><rect x="25" y="12" width="1" height="1"/><rect x="25" y="13" width="1" height="1"/><rect x="26" y="12" width="1" height="1"/><rect x="26" y="13" width="1" height="1"/><rect x="26" y="14" width="1" height="1"/><rect x="27" y="13" width="1" height="1"/><rect x="27" y="14" width="1" height="1"/><rect x="28" y="13" width="1" height="1"/><rect x="28" y="14" width="1" height="1"/><rect x="28" y="15" width="1" height="1"/><rect x="29" y="14" width="1" height="1"/><rect x="29" y="15" width="1" height="1"/><rect x="29" y="16" width="1" height="1"/><rect x="30" y="15" width="1" height="1"/></g><g fill="#141954"><rect x="6" y="25" width="1" height="1"/><rect x="6" y="26" width="1" height="1"/><rect x="6" y="27" width="1" height="1"/><rect x="7" y="21" width="1" height="1"/><rect x="7" y="22" width="1" height="1"/><rect x="7" y="23" width="1" height="1"/><rect x="7" y="24" width="1" height="1"/><rect x="7" y="25" width="1" height="1"/><rect x="7" y="26" width="1" height="1"/><rect x="7" y="27" width="1" height="1"/><rect x="7" y="28" width="1" height="1"/><rect x="7" y="29" width="1" height="1"/><rect x="7" y="30" width="1" height="1"/><rect x="7" y="31" width="1" height="1"/><rect x="8" y="19" width="1" height="1"/><rect x="8" y="20" width="1" height="1"/><rect x="8" y="21" width="1" height="1"/><rect x="8" y="22" width="1" height="1"/><rect x="8" y="23" width="1" height="1"/><rect x="8" y="24" width="1" height="1"/><rect x="8" y="25" width="1" height="1"/><rect x="8" y="26" width="1" height="1"/><rect x="8" y="27" width="1" height="1"/><rect x="8" y="28" width="1" height="1"/><rect x="8" y="29" width="1" height="1"/><rect x="8" y="30" width="1" height="1"/><rect x="8" y="31" width="1" height="1"/><rect x="8" y="32" width="1" height="1"/><rect x="8" y="33" width="1" height="1"/><rect x="9" y="18" width="1" height="1"/><rect x="9" y="21" width="1" height="1"/><rect x="9" y="22" width="1" height="1"/><rect x="9" y="23" width="1" height="1"/><rect x="9" y="24" width="1" height="1"/><rect x="9" y="25" width="1" height="1"/><rect x="9" y="26" width="1" height="1"/><rect x="9" y="27" width="1" height="1"/><rect x="9" y="28" width="1" height="1"/><rect x="9" y="29" width="1" height="1"/><rect x="9" y="30" width="1" height="1"/><rect x="9" y="31" width="1" height="1"/><rect x="9" y="32" width="1" height="1"/><rect x="9" y="33" width="1" height="1"/><rect x="9" y="34" width="1" height="1"/><rect x="10" y="17" width="1" height="1"/><rect x="10" y="21" width="1" height="1"/><rect x="10" y="22" width="1" height="1"/><rect x="10" y="23" width="1" height="1"/><rect x="10" y="24" width="1" height="1"/><rect x="10" y="25" width="1" height="1"/><rect x="10" y="26" width="1" height="1"/><rect x="10" y="27" width="1" height="1"/><rect x="10" y="28" width="1" height="1"/><rect x="10" y="29" width="1" height="1"/><rect x="10" y="30" width="1" height="1"/><rect x="10" y="31" width="1" height="1"/><rect x="10" y="32" width="1" height="1"/><rect x="10" y="33" width="1" height="1"/><rect x="10" y="34" width="1" height="1"/><rect x="10" y="35" width="1" height="1"/><rect x="11" y="16" width="1" height="1"/><rect x="11" y="20" width="1" height="1"/><rect x="11" y="21" width="1" height="1"/><rect x="11" y="22" width="1" height="1"/><rect x="11" y="23" width="1" height="1"/><rect x="11" y="24" width="1" height="1"/><rect x="11" y="25" width="1" height="1"/><rect x="11" y="26" width="1" height="1"/><rect x="11" y="27" width="1" height="1"/><rect x="11" y="28" width="1" height="1"/><rect x="11" y="29" width="1" height="1"/><rect x="11" y="30" width="1" height="1"/><rect x="11" y="31" width="1" height="1"/><rect x="11" y="32" width="1" height="1"/><rect x="11" y="33" width="1" height="1"/><rect x="11" y="34" width="1" height="1"/><rect x="11" y="35" width="1" height="1"/><rect x="11" y="36" width="1" height="1"/><rect x="12" y="15" width="1" height="1"/><rect x="12" y="19" width="1" height="1"/><rect x="12" y="20" width="1" height="1"/><rect x="12" y="21" width="1" height="1"/><rect x="12" y="22" width="1" height="1"/><rect x="12" y="23" width="1" height="1"/><rect x="12" y="24" width="1" height="1"/><rect x="12" y="25" width="1" height="1"/><rect x="12" y="26" width="1" height="1"/><rect x="12" y="27" width="1" height="1"/><rect x="12" y="28" width="1" height="1"/><rect x="12" y="29" width="1" height="1"/><rect x="12" y="30" width="1" height="1"/><rect x="12" y="31" width="1" height="1"/><rect x="12" y="32" width="1" height="1"/><rect x="12" y="33" width="1" height="1"/><rect x="12" y="34" width="1" height="1"/><rect x="12" y="35" width="1" height="1"/><rect x="12" y="36" width="1" height="1"/><rect x="12" y="37" width="1" height="1"/><rect x="13" y="15" width="1" height="1"/><rect x="13" y="18" width="1" height="1"/><rect x="13" y="19" width="1" height="1"/><rect x="13" y="20" width="1" height="1"/><rect x="13" y="21" width="1" height="1"/><rect x="13" y="22" width="1" height="1"/><rect x="13" y="23" width="1" height="1"/><rect x="13" y="24" width="1" height="1"/><rect x="13" y="25" width="1" height="1"/><rect x="13" y="26" width="1" height="1"/><rect x="13" y="27" width="1" height="1"/><rect x="13" y="28" width="1" height="1"/><rect x="13" y="29" width="1" height="1"/><rect x="13" y="30" width="1" height="1"/><rect x="13" y="31" width="1" height="1"/><rect x="13" y="32" width="1" height="1"/><rect x="13" y="33" width="1" height="1"/><rect x="13" y="34" width="1" height="1"/><rect x="13" y="35" width="1" height="1"/><rect x="13" y="36" width="1" height="1"/><rect x="13" y="37" width="1" height="1"/><rect x="14" y="14" width="1" height="1"/><rect x="14" y="17" width="1" height="1"/><rect x="14" y="18" width="1" height="1"/><rect x="14" y="19" width="1" height="1"/><rect x="14" y="20" width="1" height="1"/><rect x="14" y="21" width="1" height="1"/><rect x="14" y="22" width="1" height="1"/><rect x="14" y="23" width="1" height="1"/><rect x="14" y="24" width="1" height="1"/><rect x="14" y="25" width="1" height="1"/><rect x="14" y="26" width="1" height="1"/><rect x="14" y="27" width="1" height="1"/><rect x="14" y="28" width="1" height="1"/><rect x="14" y="29" width="1" height="1"/><rect x="14" y="30" width="1" height="1"/><rect x="14" y="31" width="1" height="1"/><rect x="14" y="32" width="1" height="1"/><rect x="14" y="33" width="1" height="1"/><rect x="14" y="34" width="1" height="1"/><rect x="14" y="35" width="1" height="1"/><rect x="14" y="36" width="1" height="1"/><rect x="14" y="37" width="1" height="1"/><rect x="14" y="38" width="1" height="1"/><rect x="15" y="14" width="1" height="1"/><rect x="15" y="17" width="1" height="1"/><rect x="15" y="18" width="1" height="1"/><rect x="15" y="19" width="1" height="1"/><rect x="15" y="20" width="1" height="1"/><rect x="15" y="21" width="1" height="1"/><rect x="15" y="22" width="1" height="1"/><rect x="15" y="23" width="1" height="1"/><rect x="15" y="24" width="1" height="1"/><rect x="15" y="25" width="1" height="1"/><rect x="15" y="26" width="1" height="1"/><rect x="15" y="27" width="1" height="1"/><rect x="15" y="28" width="1" height="1"/><rect x="15" y="29" width="1" height="1"/><rect x="15" y="30" width="1" height="1"/><rect x="15" y="31" width="1" height="1"/><rect x="15" y="32" width="1" height="1"/><rect x="15" y="33" width="1" height="1"/><rect x="15" y="34" width="1" height="1"/><rect x="15" y="35" width="1" height="1"/><rect x="15" y="36" width="1" height="1"/><rect x="15" y="37" width="1" height="1"/><rect x="15" y="38" width="1" height="1"/><rect x="16" y="13" width="1" height="1"/><rect x="16" y="14" width="1" height="1"/><rect x="16" y="15" width="1" height="1"/><rect x="16" y="16" width="1" height="1"/><rect x="16" y="17" width="1" height="1"/><rect x="16" y="18" width="1" height="1"/><rect x="16" y="19" width="1" height="1"/><rect x="16" y="20" width="1" height="1"/><rect x="16" y="21" width="1" height="1"/><rect x="16" y="22" width="1" height="1"/><rect x="16" y="23" width="1" height="1"/><rect x="16" y="24" width="1" height="1"/><rect x="16" y="25" width="1" height="1"/><rect x="16" y="26" width="1" height="1"/><rect x="16" y="27" width="1" height="1"/><rect x="16" y="28" width="1" height="1"/><rect x="16" y="29" width="1" height="1"/><rect x="16" y="30" width="1" height="1"/><rect x="16" y="31" width="1" height="1"/><rect x="16" y="32" width="1" height="1"/><rect x="16" y="33" width="1" height="1"/><rect x="16" y="34" width="1" height="1"/><rect x="16" y="35" width="1" height="1"/><rect x="16" y="36" width="1" height="1"/><rect x="16" y="37" width="1" height="1"/><rect x="16" y="38" width="1" height="1"/><rect x="16" y="39" width="1" height="1"/><rect x="17" y="13" width="1" height="1"/><rect x="17" y="14" width="1" height="1"/><rect x="17" y="15" width="1" height="1"/><rect x="17" y="16" width="1" height="1"/><rect x="17" y="17" width="1" height="1"/><rect x="17" y="18" width="1" height="1"/><rect x="17" y="19" width="1" height="1"/><rect x="17" y="20" width="1" height="1"/><rect x="17" y="21" width="1" height="1"/><rect x="17" y="22" width="1" height="1"/><rect x="17" y="23" width="1" height="1"/><rect x="17" y="24" width="1" height="1"/><rect x="17" y="25" width="1" height="1"/><rect x="17" y="26" width="1" height="1"/><rect x="17" y="27" width="1" height="1"/><rect x="17" y="28" width="1" height="1"/><rect x="17" y="29" width="1" height="1"/><rect x="17" y="30" width="1" height="1"/><rect x="17" y="31" width="1" height="1"/><rect x="17" y="32" width="1" height="1"/><rect x="17" y="33" width="1" height="1"/><rect x="17" y="34" width="1" height="1"/><rect x="17" y="35" width="1" height="1"/><rect x="17" y="36" width="1" height="1"/><rect x="17" y="37" width="1" height="1"/><rect x="17" y="38" width="1" height="1"/><rect x="17" y="39" width="1" height="1"/><rect x="18" y="13" width="1" height="1"/><rect x="18" y="14" width="1" height="1"/><rect x="18" y="15" width="1" height="1"/><rect x="18" y="16" width="1" height="1"/><rect x="18" y="17" width="1" height="1"/><rect x="18" y="18" width="1" height="1"/><rect x="18" y="19" width="1" height="1"/><rect x="18" y="20" width="1" height="1"/><rect x="18" y="21" width="1" height="1"/><rect x="18" y="22" width="1" height="1"/><rect x="18" y="23" width="1" height="1"/><rect x="18" y="24" width="1" height="1"/><rect x="18" y="25" width="1" height="1"/><rect x="18" y="26" width="1" height="1"/><rect x="18" y="27" width="1" height="1"/><rect x="18" y="28" width="1" height="1"/><rect x="18" y="29" width="1" height="1"/><rect x="18" y="30" width="1" height="1"/><rect x="18" y="31" width="1" height="1"/><rect x="18" y="32" width="1" height="1"/><rect x="18" y="33" width="1" height="1"/><rect x="18" y="34" width="1" height="1"/><rect x="18" y="35" width="1" height="1"/><rect x="18" y="36" width="1" height="1"/><rect x="18" y="37" width="1" height="1"/><rect x="18" y="38" width="1" height="1"/><rect x="18" y="39" width="1" height="1"/><rect x="19" y="13" width="1" height="1"/><rect x="19" y="14" width="1" height="1"/><rect x="19" y="15" width="1" height="1"/><rect x="19" y="16" width="1" height="1"/><rect x="19" y="17" width="1" height="1"/><rect x="19" y="18" width="1" height="1"/><rect x="19" y="19" width="1" height="1"/><rect x="19" y="20" width="1" height="1"/><rect x="19" y="21" width="1" height="1"/><rect x="19" y="22" width="1" height="1"/><rect x="19" y="23" width="1" height="1"/><rect x="19" y="24" width="1" height="1"/><rect x="19" y="25" width="1" height="1"/><rect x="19" y="26" width="1" height="1"/><rect x="19" y="27" width="1" height="1"/><rect x="19" y="28" width="1" height="1"/><rect x="19" y="29" width="1" height="1"/><rect x="19" y="30" width="1" height="1"/><rect x="19" y="31" width="1" height="1"/><rect x="19" y="32" width="1" height="1"/><rect x="19" y="33" width="1" height="1"/><rect x="19" y="34" width="1" height="1"/><rect x="19" y="35" width="1" height="1"/><rect x="19" y="36" width="1" height="1"/><rect x="19" y="37" width="1" height="1"/><rect x="19" y="38" width="1" height="1"/><rect x="19" y="39" width="1" height="1"/><rect x="20" y="13" width="1" height="1"/><rect x="20" y="14" width="1" height="1"/><rect x="20" y="15" width="1" height="1"/><rect x="20" y="16" width="1" height="1"/><rect x="20" y="17" width="1" height="1"/><rect x="20" y="18" width="1" height="1"/><rect x="20" y="19" width="1" height="1"/><rect x="20" y="20" width="1" height="1"/><rect x="20" y="21" width="1" height="1"/><rect x="20" y="22" width="1" height="1"/><rect x="20" y="23" width="1" height="1"/><rect x="20" y="24" width="1" height="1"/><rect x="20" y="25" width="1" height="1"/><rect x="20" y="26" width="1" height="1"/><rect x="20" y="27" width="1" height="1"/><rect x="20" y="28" width="1" height="1"/><rect x="20" y="29" width="1" height="1"/><rect x="20" y="30" width="1" height="1"/><rect x="20" y="31" width="1" height="1"/><rect x="20" y="32" width="1" height="1"/><rect x="20" y="33" width="1" height="1"/><rect x="20" y="34" width="1" height="1"/><rect x="20" y="35" width="1" height="1"/><rect x="20" y="36" width="1" height="1"/><rect x="20" y="37" width="1" height="1"/><rect x="20" y="38" width="1" height="1"/><rect x="20" y="39" width="1" height="1"/><rect x="21" y="13" width="1" height="1"/><rect x="21" y="14" width="1" height="1"/><rect x="21" y="15" width="1" height="1"/><rect x="21" y="16" width="1" height="1"/><rect x="21" y="17" width="1" height="1"/><rect x="21" y="18" width="1" height="1"/><rect x="21" y="19" width="1" height="1"/><rect x="21" y="20" width="1" height="1"/><rect x="21" y="21" width="1" height="1"/><rect x="21" y="22" width="1" height="1"/><rect x="21" y="23" width="1" height="1"/><rect x="21" y="24" width="1" height="1"/><rect x="21" y="25" width="1" height="1"/><rect x="21" y="26" width="1" height="1"/><rect x="21" y="27" width="1" height="1"/><rect x="21" y="28" width="1" height="1"/><rect x="21" y="29" width="1" height="1"/><rect x="21" y="30" width="1" height="1"/><rect x="21" y="31" width="1" height="1"/><rect x="21" y="32" width="1" height="1"/><rect x="21" y="33" width="1" height="1"/><rect x="21" y="34" width="1" height="1"/><rect x="21" y="35" width="1" height="1"/><rect x="21" y="36" width="1" height="1"/><rect x="21" y="37" width="1" height="1"/><rect x="21" y="38" width="1" height="1"/><rect x="21" y="39" width="1" height="1"/><rect x="22" y="13" width="1" height="1"/><rect x="22" y="14" width="1" height="1"/><rect x="22" y="15" width="1" height="1"/><rect x="22" y="16" width="1" height="1"/><rect x="22" y="17" width="1" height="1"/><rect x="22" y="18" width="1" height="1"/><rect x="22" y="19" width="1" height="1"/><rect x="22" y="20" width="1" height="1"/><rect x="22" y="21" width="1" height="1"/><rect x="22" y="22" width="1" height="1"/><rect x="22" y="23" width="1" height="1"/><rect x="22" y="24" width="1" height="1"/><rect x="22" y="25" width="1" height="1"/><rect x="22" y="26" width="1" height="1"/><rect x="22" y="27" width="1" height="1"/><rect x="22" y="28" width="1" height="1"/><rect x="22" y="29" width="1" height="1"/><rect x="22" y="30" width="1" height="1"/><rect x="22" y="31" width="1" height="1"/><rect x="22" y="32" width="1" height="1"/><rect x="22" y="33" width="1" height="1"/><rect x="22" y="34" width="1" height="1"/><rect x="22" y="35" width="1" height="1"/><rect x="22" y="36" width="1" height="1"/><rect x="22" y="37" width="1" height="1"/><rect x="23" y="13" width="1" height="1"/><rect x="23" y="14" width="1" height="1"/><rect x="23" y="15" width="1" height="1"/><rect x="23" y="16" width="1" height="1"/><rect x="23" y="17" width="1" height="1"/><rect x="23" y="18" width="1" height="1"/><rect x="23" y="19" width="1" height="1"/><rect x="23" y="20" width="1" height="1"/><rect x="23" y="21" width="1" height="1"/><rect x="23" y="22" width="1" height="1"/><rect x="23" y="23" width="1" height="1"/><rect x="23" y="24" width="1" height="1"/><rect x="23" y="25" width="1" height="1"/><rect x="23" y="26" width="1" height="1"/><rect x="23" y="27" width="1" height="1"/><rect x="23" y="28" width="1" height="1"/><rect x="23" y="29" width="1" height="1"/><rect x="23" y="30" width="1" height="1"/><rect x="23" y="31" width="1" height="1"/><rect x="23" y="32" width="1" height="1"/><rect x="23" y="33" width="1" height="1"/><rect x="23" y="34" width="1" height="1"/><rect x="23" y="35" width="1" height="1"/><rect x="23" y="36" width="1" height="1"/><rect x="23" y="37" width="1" height="1"/><rect x="23" y="39" width="1" height="1"/><rect x="24" y="14" width="1" height="1"/><rect x="24" y="15" width="1" height="1"/><rect x="24" y="16" width="1" height="1"/><rect x="24" y="17" width="1" height="1"/><rect x="24" y="18" width="1" height="1"/><rect x="24" y="19" width="1" height="1"/><rect x="24" y="20" width="1" height="1"/><rect x="24" y="21" width="1" height="1"/><rect x="24" y="22" width="1" height="1"/><rect x="24" y="23" width="1" height="1"/><rect x="24" y="24" width="1" height="1"/><rect x="24" y="25" width="1" height="1"/><rect x="24" y="26" width="1" height="1"/><rect x="24" y="27" width="1" height="1"/><rect x="24" y="28" width="1" height="1"/><rect x="24" y="29" width="1" height="1"/><rect x="24" y="30" width="1" height="1"/><rect x="24" y="31" width="1" height="1"/><rect x="24" y="32" width="1" height="1"/><rect x="24" y="33" width="1" height="1"/><rect x="24" y="34" width="1" height="1"/><rect x="24" y="35" width="1" height="1"/><rect x="24" y="36" width="1" height="1"/><rect x="25" y="14" width="1" height="1"/><rect x="25" y="15" width="1" height="1"/><rect x="25" y="16" width="1" height="1"/><rect x="25" y="17" width="1" height="1"/><rect x="25" y="18" width="1" height="1"/><rect x="25" y="19" width="1" height="1"/><rect x="25" y="20" width="1" height="1"/><rect x="25" y="21" width="1" height="1"/><rect x="25" y="22" width="1" height="1"/><rect x="25" y="23" width="1" height="1"/><rect x="25" y="24" width="1" height="1"/><rect x="25" y="25" width="1" height="1"/><rect x="25" y="26" width="1" height="1"/><rect x="25" y="27" width="1" height="1"/><rect x="25" y="28" width="1" height="1"/><rect x="25" y="29" width="1" height="1"/><rect x="25" y="30" width="1" height="1"/><rect x="25" y="31" width="1" height="1"/><rect x="25" y="32" width="1" height="1"/><rect x="25" y="33" width="1" height="1"/><rect x="25" y="34" width="1" height="1"/><rect x="25" y="35" width="1" height="1"/><rect x="25" y="36" width="1" height="1"/><rect x="26" y="15" width="1" height="1"/><rect x="26" y="16" width="1" height="1"/><rect x="26" y="17" width="1" height="1"/><rect x="26" y="18" width="1" height="1"/><rect x="26" y="19" width="1" height="1"/><rect x="26" y="20" width="1" height="1"/><rect x="26" y="21" width="1" height="1"/><rect x="26" y="22" width="1" height="1"/><rect x="26" y="23" width="1" height="1"/><rect x="26" y="24" width="1" height="1"/><rect x="26" y="25" width="1" height="1"/><rect x="26" y="26" width="1" height="1"/><rect x="26" y="27" width="1" height="1"/><rect x="26" y="28" width="1" height="1"/><rect x="26" y="29" width="1" height="1"/><rect x="26" y="30" width="1" height="1"/><rect x="26" y="31" width="1" height="1"/><rect x="26" y="32" width="1" height="1"/><rect x="26" y="33" width="1" height="1"/><rect x="26" y="34" width="1" height="1"/><rect x="26" y="35" width="1" height="1"/><rect x="27" y="15" width="1" height="1"/><rect x="27" y="16" width="1" height="1"/><rect x="27" y="17" width="1" height="1"/><rect x="27" y="18" width="1" height="1"/><rect x="27" y="19" width="1" height="1"/><rect x="27" y="20" width="1" height="1"/><rect x="27" y="21" width="1" height="1"/><rect x="27" y="22" width="1" height="1"/><rect x="27" y="23" width="1" height="1"/><rect x="27" y="24" width="1" height="1"/><rect x="27" y="25" width="1" height="1"/><rect x="27" y="26" width="1" height="1"/><rect x="27" y="27" width="1" height="1"/><rect x="27" y="28" width="1" height="1"/><rect x="27" y="29" width="1" height="1"/><rect x="27" y="30" width="1" height="1"/><rect x="27" y="31" width="1" height="1"/><rect x="27" y="32" width="1" height="1"/><rect x="27" y="33" width="1" height="1"/><rect x="27" y="34" width="1" height="1"/><rect x="27" y="37" width="1" height="1"/><rect x="28" y="16" width="1" height="1"/><rect x="28" y="17" width="1" height="1"/><rect x="28" y="18" width="1" height="1"/><rect x="28" y="19" width="1" height="1"/><rect x="28" y="20" width="1" height="1"/><rect x="28" y="21" width="1" height="1"/><rect x="28" y="22" width="1" height="1"/><rect x="28" y="23" width="1" height="1"/><rect x="28" y="24" width="1" height="1"/><rect x="28" y="25" width="1" height="1"/><rect x="28" y="26" width="1" height="1"/><rect x="28" y="27" width="1" height="1"/><rect x="28" y="28" width="1" height="1"/><rect x="28" y="29" width="1" height="1"/><rect x="28" y="30" width="1" height="1"/><rect x="28" y="31" width="1" height="1"/><rect x="28" y="32" width="1" height="1"/><rect x="28" y="33" width="1" height="1"/><rect x="28" y="34" width="1" height="1"/><rect x="28" y="35" width="1" height="1"/><rect x="29" y="17" width="1" height="1"/><rect x="29" y="18" width="1" height="1"/><rect x="29" y="19" width="1" height="1"/><rect x="29" y="20" width="1" height="1"/><rect x="29" y="21" width="1" height="1"/><rect x="29" y="22" width="1" height="1"/><rect x="29" y="23" width="1" height="1"/><rect x="29" y="24" width="1" height="1"/><rect x="29" y="25" width="1" height="1"/><rect x="29" y="26" width="1" height="1"/><rect x="29" y="27" width="1" height="1"/><rect x="29" y="28" width="1" height="1"/><rect x="29" y="29" width="1" height="1"/><rect x="29" y="30" width="1" height="1"/><rect x="29" y="31" width="1" height="1"/><rect x="29" y="32" width="1" height="1"/><rect x="29" y="33" width="1" height="1"/><rect x="29" y="34" width="1" height="1"/><rect x="29" y="35" width="1" height="1"/><rect x="30" y="18" width="1" height="1"/><rect x="30" y="19" width="1" height="1"/><rect x="30" y="20" width="1" height="1"/><rect x="30" y="21" width="1" height="1"/><rect x="30" y="22" width="1" height="1"/><rect x="30" y="23" width="1" height="1"/><rect x="30" y="24" width="1" height="1"/><rect x="30" y="25" width="1" height="1"/><rect x="30" y="26" width="1" height="1"/><rect x="30" y="27" width="1" height="1"/><rect x="30" y="28" width="1" height="1"/><rect x="30" y="29" width="1" height="1"/><rect x="30" y="30" width="1" height="1"/><rect x="30" y="31" width="1" height="1"/><rect x="30" y="32" width="1" height="1"/><rect x="30" y="33" width="1" height="1"/><rect x="30" y="34" width="1" height="1"/><rect x="31" y="19" width="1" height="1"/><rect x="31" y="20" width="1" height="1"/><rect x="31" y="21" width="1" height="1"/><rect x="31" y="22" width="1" height="1"/><rect x="31" y="23" width="1" height="1"/><rect x="31" y="24" width="1" height="1"/><rect x="31" y="25" width="1" height="1"/><rect x="31" y="26" width="1" height="1"/><rect x="31" y="27" width="1" height="1"/><rect x="31" y="28" width="1" height="1"/><rect x="31" y="29" width="1" height="1"/><rect x="31" y="30" width="1" height="1"/><rect x="31" y="31" width="1" height="1"/><rect x="31" y="32" width="1" height="1"/><rect x="31" y="33" width="1" height="1"/><rect x="32" y="21" width="1" height="1"/><rect x="32" y="22" width="1" height="1"/><rect x="32" y="23" width="1" height="1"/><rect x="32" y="24" width="1" height="1"/><rect x="32" y="25" width="1" height="1"/><rect x="32" y="26" width="1" height="1"/><rect x="32" y="27" width="1" height="1"/><rect x="32" y="28" width="1" height="1"/><rect x="32" y="29" width="1" height="1"/><rect x="32" y="30" width="1" height="1"/><rect x="32" y="31" width="1" height="1"/><rect x="33" y="25" width="1" height="1"/><rect x="33" y="26" width="1" height="1"/><rect x="33" y="27" width="1" height="1"/></g><g fill="#FFF7D6"><rect x="9" y="19" width="1" height="1"/><rect x="9" y="20" width="1" height="1"/><rect x="10" y="18" width="1" height="1"/><rect x="10" y="19" width="1" height="1"/><rect x="10" y="20" width="1" height="1"/><rect x="11" y="17" width="1" height="1"/><rect x="11" y="18" width="1" height="1"/><rect x="11" y="19" width="1" height="1"/><rect x="12" y="16" width="1" height="1"/><rect x="12" y="17" width="1" height="1"/><rect x="12" y="18" width="1" height="1"/><rect x="13" y="16" width="1" height="1"/><rect x="13" y="17" width="1" height="1"/><rect x="14" y="15" width="1" height="1"/><rect x="14" y="16" width="1" height="1"/><rect x="15" y="15" width="1" height="1"/><rect x="15" y="16" width="1" height="1"/></g><g fill="#2A3180"><rect x="22" y="38" width="1" height="1"/><rect x="22" y="39" width="1" height="1"/><rect x="23" y="38" width="1" height="1"/><rect x="24" y="37" width="1" height="1"/><rect x="24" y="38" width="1" height="1"/><rect x="25" y="37" width="1" height="1"/><rect x="25" y="38" width="1" height="1"/><rect x="26" y="36" width="1" height="1"/><rect x="26" y="37" width="1" height="1"/><rect x="27" y="35" width="1" height="1"/><rect x="27" y="36" width="1" height="1"/><rect x="28" y="36" width="1" height="1"/></g></svg>
    <div class="lock"><svg class="em" viewBox="0 0 24 24" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><g fill="#FFF7D6"><rect x="10" y="0" width="4" height="1"/><rect x="6" y="1" width="3" height="1"/><rect x="15" y="1" width="3" height="1"/><rect x="4" y="2" width="3" height="1"/><rect x="17" y="2" width="3" height="1"/><rect x="3" y="3" width="2" height="1"/><rect x="19" y="3" width="2" height="1"/><rect x="2" y="4" width="2" height="1"/><rect x="20" y="4" width="2" height="1"/><rect x="1" y="5" width="2" height="1"/><rect x="21" y="5" width="2" height="1"/><rect x="1" y="6" width="1" height="1"/><rect x="22" y="6" width="1" height="1"/><rect x="0" y="7" width="2" height="1"/><rect x="8" y="7" width="1" height="1"/><rect x="22" y="7" width="2" height="1"/><rect x="0" y="8" width="1" height="1"/><rect x="7" y="8" width="3" height="1"/><rect x="23" y="8" width="1" height="1"/><rect x="0" y="9" width="1" height="1"/><rect x="7" y="9" width="3" height="1"/><rect x="13" y="9" width="3" height="1"/><rect x="23" y="9" width="1" height="1"/><rect x="0" y="10" width="1" height="1"/><rect x="13" y="10" width="5" height="1"/><rect x="23" y="10" width="1" height="1"/><rect x="0" y="11" width="1" height="1"/><rect x="12" y="11" width="7" height="1"/><rect x="23" y="11" width="1" height="1"/><rect x="0" y="12" width="1" height="1"/><rect x="11" y="12" width="9" height="1"/><rect x="23" y="12" width="1" height="1"/><rect x="0" y="13" width="1" height="1"/><rect x="10" y="13" width="11" height="1"/><rect x="23" y="13" width="1" height="1"/><rect x="0" y="14" width="1" height="1"/><rect x="5" y="14" width="2" height="1"/><rect x="9" y="14" width="13" height="1"/><rect x="23" y="14" width="1" height="1"/><rect x="1" y="15" width="1" height="1"/><rect x="5" y="15" width="18" height="1"/><rect x="1" y="16" width="2" height="1"/><rect x="4" y="16" width="19" height="1"/><rect x="2" y="17" width="21" height="1"/><rect x="2" y="18" width="20" height="1"/><rect x="3" y="19" width="18" height="1"/><rect x="4" y="20" width="16" height="1"/><rect x="5" y="21" width="14" height="1"/><rect x="6" y="22" width="12" height="1"/><rect x="9" y="23" width="6" height="1"/></g></svg><div class="t"><b>ART</b><i>GORKA</i></div></div>
  </div>
  <svg id="rays" width="340" height="340" viewBox="-170 -170 340 340" xmlns="http://www.w3.org/2000/svg">
    <g fill="#FFF1B8">
      <rect x="-5" y="-160" width="10" height="320"/>
      <rect x="-160" y="-5" width="320" height="10"/>
      <rect x="-3.5" y="-88" width="7" height="176" transform="rotate(45)"/>
      <rect x="-88" y="-3.5" width="176" height="7" transform="rotate(45)"/>
    </g>
  </svg>
  <div id="shadows"></div>
  <div id="puffs"></div>
  <div id="sheepLayer"></div>
  <div id="glints"></div>
  <div id="sparks"></div>
  <div id="bubble">
    <div class="box">Бе-е-е!</div>
    <svg class="tail" width="48" height="38" viewBox="0 0 12 9" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
      <path fill="#1A1E63" d="M0 0h9v1H8v1H7v1H6v1H5v1H4v1H3v1H2v1H0z"/>
      <path fill="#FFFDF6" d="M1 0h6v1H6v1H5v1H4v1H3v1H2v1H1z"/>
    </svg>
  </div>
  <div id="titles">
    <div id="t1"></div>
    <div id="t2"></div>
    <div id="tag"><div class="tl" id="tag1"></div><div class="tl" id="tag2"></div><div class="tl" id="tag3"></div></div>
  </div>
  <div id="snow"></div>
  <div id="starFlash"></div>
  `;

  function mount(root) {
    if (!document.getElementById('pixel-scene-css')) {
      const st = document.createElement('style');
      st.id = 'pixel-scene-css';
      st.textContent = SCENE_CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = SCENE_HTML;
      // ============================================================ константы
      const W = 1080, H = 1920;
      const T_END = 11.0;
      const T_DA = 3.15;                 // финальный «та-да»: звезда, вспышка, заголовок
      const T_IDLE = 4.6;                // начало спокойного «дыхания» овечек
      const HERO_HOP0 = 5.15, HERO_HOP_PERIOD = 2.5; // подскоки чёрной овечки в финале
      const TREE = { left: 157.34, top: 580, w: 780.16, h: 975.2, nw: 736, nh: 920, scale: 1.06 };
      const STAR = { x: TREE.left + 352 * TREE.scale, y: TREE.top + 108 * TREE.scale };
      const SW = 240, SH = 200, BASE_Y = 1712;

      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
      const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
      const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; x = clamp(x, 0, 1); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
      function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      const PLUS = '<path d="M-2.4 -9.5 H2.4 V-2.4 H9.5 V2.4 H2.4 V9.5 H-2.4 V2.4 H-9.5 V-2.4 H-2.4 Z"/>';

      // ============================================================ фон: звёзды, холмы, снег
      const bg = document.getElementById('bg');
      const NS = 'http://www.w3.org/2000/svg';
      function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
      function stepPath(step, yFn, baseY) {
        let d = 'M ' + (-step) + ' ' + baseY;
        for (let x = -step; x <= W + step; x += step) d += ' L ' + x + ' ' + Math.round(yFn(x) / 2) * 2;
        d += ' L ' + (W + step) + ' ' + baseY + ' Z';
        return d;
      }
      function bandPath(step, yFn, thick) {
        let d = '';
        for (let x = -step; x <= W + step; x += step) {
          const y = Math.round(yFn(x) / 2) * 2;
          d += (d ? ' L ' : 'M ') + x + ' ' + y;
        }
        for (let x = W + step; x >= -step; x -= step) {
          const y = Math.round(yFn(x) / 2) * 2;
          d += ' L ' + x + ' ' + (y + thick);
        }
        return d + ' Z';
      }
      const yFar = (x) => 1330 + 46 * Math.sin(x / 150 + 1.1) + 24 * Math.sin(x / 61 + 0.4);
      const yMid = (x) => 1420 + 26 * Math.sin(x / 215 + 2.3) + 12 * Math.sin(x / 83 + 1.2);
      const ySnow = (x) => 1470 + 16 * Math.sin(x / 270 + 0.5) + 7 * Math.sin(x / 97 + 0.9);
      el('path', { d: stepPath(36, yFar, 1600), fill: '#343A9F' }, bg);
      el('path', { d: bandPath(36, yFar, 12), fill: '#8E92F2' }, bg);
      el('path', { d: stepPath(24, yMid, 1700), fill: '#575CD2' }, bg);
      el('path', { d: bandPath(24, yMid, 8), fill: '#9EA2F6' }, bg);
      el('path', { d: stepPath(24, ySnow, 1920), fill: 'url(#snowGrad)' }, bg);
      el('path', { d: bandPath(24, ySnow, 10), fill: '#FBFaff' }, bg);
      // мягкие «снежные» тени-дюны на переднем плане (ступенчатые полосы)
      function drift(y0, amp, phase, fill, op) {
        const f = (x) => y0 + amp * Math.sin(x / 180 + phase) + 6 * Math.sin(x / 67 + phase * 2);
        el('path', { d: stepPath(24, f, 1920), fill: fill, opacity: op }, bg);
      }
      drift(1806, 14, 0.7, '#CFCCF4', 0.55);
      drift(1856, 10, 2.4, '#C7C4F0', 0.5);

      // звёзды на небе
      const skyEl = document.getElementById('skyStars');
      const SKYSTARS = [];
      {
        const r = rng(1234);
        for (let i = 0; i < 86; i++) {
          const plus = i < 16;
          const x = 16 + r() * (W - 32);
          const y = 26 + Math.pow(r(), 1.25) * 1130;
          const size = plus ? 16 + r() * 14 : 3 + r() * 4;
          const col = plus ? (r() < 0.45 ? '#FFE9A8' : '#FFFFFF') : (r() < 0.22 ? '#C8CCFF' : (r() < 0.2 ? '#FFE9A8' : '#FFFFFF'));
          const d = document.createElement('div');
          d.className = 'skystar';
          d.style.width = size + 'px'; d.style.height = size + 'px';
          if (plus) {
            d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="' + col + '">' + PLUS + '</svg>';
          } else {
            d.style.background = col;
          }
          skyEl.appendChild(d);
          SKYSTARS.push({ el: d, x, y, plus, size, w: 0.7 + r() * 1.7, ph: r() * 6.28, base: 0.35 + r() * 0.45, delay: r() * 0.5 });
        }
      }

      // ============================================================ ёлка
      const treeDim = document.getElementById('treeDim');
      const lyWarm = document.getElementById('lyWarm'), lyRed = document.getElementById('lyRed'),
            lyBlue = document.getElementById('lyBlue'), lyStar = document.getElementById('lyStar');
      const treeGlow = document.getElementById('treeGlow');
      const brandEl = document.getElementById('brand');
      const rays = document.getElementById('rays');
      rays.style.left = (STAR.x - 170) + 'px'; rays.style.top = (STAR.y - 170) + 'px';
      const starFlash = document.getElementById('starFlash');
      starFlash.style.setProperty('--sx', STAR.x + 'px');
      starFlash.style.setProperty('--sy', STAR.y + 'px');

      // ============================================================ овечки
      // DOM-порядок = z-порядок (герой — чёрная овечка — сверху)
      const SHEEP = [
        { id: 0, slot: 140, start: -170, dir:  1, ts: 0.50, hops: [0.46, 0.46, 0.46], hs: [80, 88, 94],   sprite: 'sheep-white.svg', light: 'warm', phase: 0.4 },
        { id: 1, slot: 388, start: -170, dir:  1, ts: 0.95, hops: [0.46, 0.46, 0.46], hs: [96, 108, 104], sprite: 'sheep-white.svg', light: 'red',  phase: 1.8 },
        { id: 3, slot: 880, start: 1250, dir: -1, ts: 1.05, hops: [0.46, 0.46, 0.46], hs: [86, 94, 90],   sprite: 'sheep-white.svg', light: 'blue', phase: 3.0 },
        { id: 2, slot: 634, start: 1250, dir: -1, ts: 1.58, hops: [0.44, 0.44, 0.56], hs: [102, 112, 134], sprite: 'sheep-black.svg', light: 'star', hero: true, phase: 4.3 }
      ];
      const LAND = {};
      SHEEP.forEach((sh) => { sh.total = sh.hops.reduce((a, b) => a + b, 0); sh.end = sh.ts + sh.total; sh.hopMax = Math.max.apply(null, sh.hs); LAND[sh.light] = sh.end; });

      const shadowEl = document.getElementById('shadows'), sheepEl = document.getElementById('sheepLayer');
      SHEEP.forEach((sh) => {
        const s = document.createElement('div'); s.className = 'sh'; shadowEl.appendChild(s); sh.shNode = s;
        const d = document.createElement('div'); d.className = 'sheep';
        const img = document.createElement('img'); img.className = 'sprite'; img.src = 'assets/' + sh.sprite; img.alt = '';
        img.style.transform = 'scaleX(' + (sh.dir > 0 ? -1 : 1) + ')';
        d.appendChild(img); sheepEl.appendChild(d); sh.node = d;
      });

      function sheepPose(sh, t) {
        const st = { vis: false, x: sh.slot, y: 0, rot: 0, sx: 1, sy: 1, hopH: 0 };
        if (t < sh.ts) return st;
        st.vis = true;
        if (t < sh.end) {
          const tt = t - sh.ts, N = sh.hops.length;
          let cum = 0, k = 0, u = 0;
          for (k = 0; k < N; k++) { if (tt < cum + sh.hops[k] || k === N - 1) { u = clamp((tt - cum) / sh.hops[k], 0, 1); break; } cum += sh.hops[k]; }
          const pRaw = clamp(tt / sh.total, 0, 1);
          const p = 0.82 * pRaw + 0.18 * smooth(0, 1, pRaw);
          st.x = sh.start + (sh.slot - sh.start) * p;
          const h = 4 * sh.hs[k] * u * (1 - u);
          st.hopH = h; st.y = -h;
          st.rot = -sh.dir * 7.5 * Math.sin(2 * Math.PI * u);
          const s = Math.sin(Math.PI * u);
          st.sy = 1 + 0.055 * s; st.sx = 1 - 0.035 * s;
          // приземление после предыдущих прыжков (короткий сквош в начале следующего)
          if (k > 0) {
            const tau = tt - cum;
            const q = 0.11 * Math.exp(-11 * tau) * Math.cos(17 * tau);
            st.sy -= q; st.sx += q * 0.8;
          }
        } else {
          const tau = t - sh.end;
          let q = 0.17 * Math.exp(-8.5 * tau) * Math.cos(17 * tau);
          const env = smooth(T_IDLE, T_IDLE + 0.7, t);
          const w = 2 * Math.PI * 0.42 * (t - T_IDLE) + sh.phase;
          let y = 3.2 * env * Math.sin(w);
          st.sy += 0.010 * env * Math.sin(w + 0.6);
          st.rot += 0.9 * env * Math.sin(w - 0.4);
          if (sh.hero && t >= HERO_HOP0) {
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
          }
          st.y = y; st.sy -= q; st.sx += q * 0.78;
        }
        return st;
      }

      // ============================================================ снежные «пуфы» при приземлении
      const puffsEl = document.getElementById('puffs');
      const PUFFS = [];
      {
        const r = rng(4242);
        SHEEP.forEach((sh) => {
          let cum = 0;
          for (let k = 0; k < sh.hops.length; k++) {
            cum += sh.hops[k];
            const final = (k === sh.hops.length - 1);
            const p = 0.82 * (cum / sh.total) + 0.18 * smooth(0, 1, cum / sh.total);
            const x = sh.start + (sh.slot - sh.start) * p;
            const n = final ? 10 : 4;
            for (let j = 0; j < n; j++) {
              const dir = (j % 2 ? 1 : -1);
              const item = {
                t0: sh.ts + cum - 0.015, x: x + (r() - 0.5) * 90, y: BASE_Y - 2,
                vx: dir * (final ? 30 + r() * 150 : 20 + r() * 60), vy: -(final ? 60 + r() * 160 : 40 + r() * 70),
                size: final ? 9 + Math.round(r() * 12) : 7 + Math.round(r() * 6),
                life: final ? 0.58 + r() * 0.12 : 0.4 + r() * 0.08,
                col: r() < 0.5 ? '#FFFFFF' : (r() < 0.5 ? '#EFEDFF' : '#DBD9F8')
              };
              const d = document.createElement('div'); d.className = 'puff';
              d.style.width = item.size + 'px'; d.style.height = item.size + 'px'; d.style.background = item.col;
              puffsEl.appendChild(d); item.el = d; PUFFS.push(item);
            }
          }
        });
      }

      // ============================================================ блики на ёлке
      const LAYERS = {
        star: [[352, 108]],
        warm: [[306, 250], [386, 246], [374, 258], [340, 268], [282, 292], [334, 302], [390, 308], [490, 384], [214, 418], [462, 406], [368, 424], [444, 418], [242, 442], [416, 442], [316, 458], [394, 452], [374, 498], [168, 534], [184, 546], [202, 556], [264, 608], [184, 586], [548, 630], [480, 642], [352, 648], [518, 654], [410, 666], [450, 660], [150, 688], [496, 688], [340, 684], [398, 694]],
        red: [[414, 384], [300, 414], [456, 476], [358, 544], [420, 574], [506, 586], [380, 632], [254, 734]],
        blue: [[356, 204], [300, 276], [416, 332], [252, 388], [300, 528], [184, 656], [552, 688], [410, 718], [546, 754]]
      };
      const glintsEl = document.getElementById('glints');
      const GLINTS = [];
      {
        const r = rng(777);
        function addGlint(arr, type, col, sMin, sMax, tOff) {
          arr.forEach((p) => {
            const x = TREE.left + p[0] * TREE.scale, y = TREE.top + p[1] * TREE.scale;
            const size = sMin + r() * (sMax - sMin);
            const d = document.createElement('div'); d.className = 'glint';
            d.style.width = size + 'px'; d.style.height = size + 'px';
            d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="' + col + '">' + PLUS + '</svg>';
            glintsEl.appendChild(d);
            GLINTS.push({ el: d, x, y, size, period: 1.5 + r() * 1.7, ph: r() * 6.28, start: T_DA + (tOff || 0) + r() * 0.7, maxA: 0.8 + r() * 0.2 });
          });
        }
        addGlint(LAYERS.warm, 'warm', '#FFF7C8', 16, 30, 0.05);
        addGlint(LAYERS.red,  'red',  '#FFE4E4', 22, 36, 0.10);
        addGlint(LAYERS.blue, 'blue', '#DCEBFF', 20, 34, 0.12);
        // крупные звёздочки-блёстки у верхушки
        [[STAR.x - 86, STAR.y - 58, 34], [STAR.x + 96, STAR.y - 24, 28], [STAR.x + 58, STAR.y + 76, 22], [STAR.x - 112, STAR.y + 52, 20]].forEach((q, i) => {
          const d = document.createElement('div'); d.className = 'glint';
          d.style.width = q[2] + 'px'; d.style.height = q[2] + 'px';
          d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="#FFF3C4">' + PLUS + '</svg>';
          glintsEl.appendChild(d);
          GLINTS.push({ el: d, x: q[0], y: q[1], size: q[2], period: 1.3 + i * 0.33, ph: i * 1.7, start: T_DA, maxA: 1 });
        });
      }

      // ============================================================ салют из искр в момент «та-да»
      const sparksEl = document.getElementById('sparks');
      const SPARKS = [];
      {
        const r = rng(2027);
        const cols = ['#FFE27A', '#FFFFFF', '#FFC2C7', '#9BC4FF', '#FFD08A', '#FFFFFF'];
        for (let i = 0; i < 42; i++) {
          const ang = (i / 42) * Math.PI * 2 + (r() - 0.5) * 0.35;
          const sp = 190 + r() * 520;
          const plus = r() < 0.62;
          const size = plus ? 18 + r() * 22 : 7 + Math.round(r() * 7);
          const d = document.createElement('div'); d.className = 'spark';
          d.style.width = size + 'px'; d.style.height = size + 'px';
          if (plus) d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="' + cols[i % cols.length] + '">' + PLUS + '</svg>';
          else d.style.background = cols[i % cols.length];
          sparksEl.appendChild(d);
          SPARKS.push({
            el: d, w: size, h: size, plus, x: STAR.x + Math.cos(ang) * 6, y: STAR.y + Math.sin(ang) * 6,
            vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 70,
            t0: T_DA + (i % 6) * 0.018 + r() * 0.05, life: 1.15 + r() * 0.95, rot0: r() * 360, vr: (r() - 0.5) * 220
          });
        }
        // немного искр у основания ёлки (когда зажигаются гирлянды)
        ['warm', 'red', 'blue'].forEach((k) => {
          for (let i = 0; i < 6; i++) {
            const plus = true, size = 14 + r() * 12;
            const d = document.createElement('div'); d.className = 'spark';
            d.style.width = size + 'px'; d.style.height = size + 'px';
            d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="' + (k === 'warm' ? '#FFE9A8' : (k === 'red' ? '#FFC2C7' : '#BCD8FF')) + '">' + PLUS + '</svg>';
            sparksEl.appendChild(d);
            const bx = TREE.left + (170 + r() * 400) * TREE.scale, by = TREE.top + (250 + r() * 260) * TREE.scale;
            const ang = -Math.PI / 2 + (r() - 0.5) * 2.0;
            SPARKS.push({ el: d, w: size, h: size, plus, x: bx, y: by, vx: Math.cos(ang) * (70 + r() * 110), vy: Math.sin(ang) * (70 + r() * 110), t0: LAND[k] + 0.05 + r() * 0.12, life: 0.6 + r() * 0.35, rot0: r() * 360, vr: (r() - 0.5) * 120 });
          }
        });
      }

      // ============================================================ облачко «Бе-е-е!»
      const bubbleEl = document.getElementById('bubble');
      const BUB = { left: 470, top: 1414, start: 4.90 };
      bubbleEl.querySelector('.box').style.cssText += 'left:0;top:0;';
      bubbleEl.querySelector('.tail').style.cssText = 'left:36px;top:58px;';

      // ============================================================ заголовок
      function fillSpans(id, text, cls) {
        const host = document.getElementById(id);
        const spans = [];
        for (const ch of text) {
          if (ch === ' ') { host.appendChild(document.createTextNode('\u00A0')); continue; }
          const s = document.createElement('span');
          s.className = 'ch' + (cls ? ' ' + cls : '');
          s.textContent = ch;
          host.appendChild(s); spans.push(s);
        }
        return spans;
      }
      const T1_START = 3.30, T1_STAG = 0.030, T1_DUR = 0.34;
      const T2_START = 3.80, T2_STAG = 0.105, T2_DUR = 0.46;
      const TAG_STARTS = [4.38, 4.56, 4.74];
      const t1Spans = fillSpans('t1', 'С НАСТУПАЮЩИМ');
      const t2Spans = fillSpans('t2', '2027');
      const t2El = document.getElementById('t2');
      document.getElementById('tag1').textContent = 'Пусть новый год будет';
      document.getElementById('tag2').textContent = 'мягким и тёплым,';
      document.getElementById('tag3').textContent = 'как овечья шерсть';

      // ============================================================ снег
      const snowEl = document.getElementById('snow');
      const FLAKES = [];
      {
        const r = rng(909);
        for (let i = 0; i < 88; i++) {
          const layer = i < 38 ? 0 : (i < 68 ? 1 : 2); // 0 дальний, 1 средний, 2 крупный
          const plus = layer === 2 ? r() < 0.45 : (layer === 1 ? r() < 0.16 : false);
          const size = layer === 0 ? 4 + r() * 3 : (layer === 1 ? 7 + r() * 4 : (plus ? 18 + r() * 10 : 10 + r() * 5));
          const d = document.createElement('div'); d.className = 'flake';
          d.style.width = size + 'px'; d.style.height = size + 'px';
          const col = r() < 0.3 ? '#D9DBFF' : '#FFFFFF';
          if (plus) d.innerHTML = '<svg viewBox="-10 -10 20 20" xmlns="' + NS + '" fill="' + col + '">' + PLUS + '</svg>';
          else d.style.background = col;
          d.style.opacity = layer === 0 ? 0.55 : (layer === 1 ? 0.8 : 0.92);
          snowEl.appendChild(d);
          FLAKES.push({
            el: d, x0: r() * (W + 80) - 40, y0: r() * (H + 80), size,
            speed: layer === 0 ? 36 + r() * 34 : (layer === 1 ? 86 + r() * 46 : 140 + r() * 70),
            sway: layer === 0 ? 10 + r() * 14 : (layer === 1 ? 16 + r() * 18 : 22 + r() * 20),
            sw: 0.5 + r() * 0.8, ph: r() * 6.28
          });
        }
      }

      // ============================================================ кадр
      function renderFrame(t) {
        // --- небо: звёзды
        for (let i = 0; i < SKYSTARS.length; i++) {
          const s = SKYSTARS[i];
          const k = smooth(s.delay, s.delay + 0.9, t);
          const tw = 0.5 + 0.5 * Math.sin(2 * Math.PI * s.w * t + s.ph);
          const a = k * (s.base + (1 - s.base) * tw * tw);
          if (s.plus) {
            const sc = 0.82 + 0.22 * tw;
            s.el.style.opacity = a.toFixed(3);
            s.el.style.transform = 'translate(' + (s.x - s.size / 2).toFixed(1) + 'px,' + (s.y - s.size / 2).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
          } else {
            s.el.style.opacity = a.toFixed(3);
            s.el.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px)';
          }
        }

        // --- ёлка: свет по слоям
        const aWarm = smooth(LAND.warm, LAND.warm + 0.38, t);
        const aRed  = smooth(LAND.red,  LAND.red + 0.34, t);
        const aBlue = smooth(LAND.blue, LAND.blue + 0.34, t);
        const aStar = smooth(T_DA, T_DA + 0.22, t);
        lyWarm.style.opacity = aWarm.toFixed(3);
        lyRed.style.opacity  = aRed.toFixed(3);
        lyBlue.style.opacity = aBlue.toFixed(3);
        lyStar.style.opacity = aStar.toFixed(3);

        // ёлка «оживает»: к финалу чуть ярче и насыщеннее
        const full = smooth(T_DA, T_DA + 0.5, t);
        const dimB = 0.60 + 0.06 * full, dimS = 0.72 + 0.16 * full;
        treeDim.style.filter = 'brightness(' + (dimB + 0.03 * full * Math.sin(t * 2.1)).toFixed(3) + ') saturate(' + dimS.toFixed(3) + ')';

        // тёплое свечение вокруг ёлки + лучи от звезды
        const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.5 * t - 1.1);
        treeGlow.style.opacity = (full * (0.62 + 0.22 * pulse)).toFixed(3);
        const starPulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.62 * (t - T_DA));
        rays.style.opacity = (aStar * (0.42 + 0.30 * starPulse)).toFixed(3);
        // логотип на ёлке: мягко светится, когда ёлка зажглась
        if (brandEl) {
          const bg = 10 + 32 * full + 10 * pulse;
          brandEl.style.filter = 'drop-shadow(0 8px 12px rgba(6,8,36,0.55)) drop-shadow(0 0 ' + bg.toFixed(1) + 'px rgba(255,210,110,' + (0.24 + 0.34 * full + 0.06 * pulse).toFixed(3) + '))';
        }
        const rs = (0.84 + 0.09 * starPulse + 0.24 * (1 - smooth(T_DA, T_DA + 0.45, t)) * (t >= T_DA ? 1 : 0));
        rays.style.transform = 'scale(' + rs.toFixed(3) + ')';
        // вспышка в момент зажжения звезды
        let fl = 0;
        if (t >= T_DA) { const u = (t - T_DA) / 0.55; if (u < 1) fl = Math.pow(1 - u, 2.2) * 0.95; }
        if (t >= LAND.warm && t < LAND.warm + 0.28) { const u = (t - LAND.warm) / 0.28; fl = Math.max(fl, Math.pow(1 - u, 2) * 0.10); }
        if (t >= LAND.red && t < LAND.red + 0.28) { const u = (t - LAND.red) / 0.28; fl = Math.max(fl, Math.pow(1 - u, 2) * 0.10); }
        if (t >= LAND.blue && t < LAND.blue + 0.28) { const u = (t - LAND.blue) / 0.28; fl = Math.max(fl, Math.pow(1 - u, 2) * 0.10); }
        starFlash.style.opacity = fl.toFixed(3);

        // --- овечки
        for (let i = 0; i < SHEEP.length; i++) {
          const sh = SHEEP[i];
          const st = sheepPose(sh, t);
          if (!st.vis) { sh.node.style.opacity = '0'; sh.shNode.style.opacity = '0'; continue; }
          sh.node.style.opacity = '1';
          sh.node.style.transform = 'translate(' + (st.x - SW / 2).toFixed(2) + 'px,' + (BASE_Y - SH + st.y).toFixed(2) + 'px) rotate(' + st.rot.toFixed(3) + 'deg) scale(' + st.sx.toFixed(4) + ',' + st.sy.toFixed(4) + ')';
          let shA = 0.55, shS = 1;
          if (t < sh.end) {
            const r = clamp(st.hopH / sh.hopMax, 0, 1);
            shA = 0.55 * (1 - 0.55 * r); shS = 1 - 0.34 * r;
          }
          if (Math.abs(st.hopH) > 0 && t >= sh.end) {
            // подскок героя в финале
            const r = clamp(st.hopH / 36, 0, 1);
            shA = 0.55 * (1 - 0.45 * r); shS = 1 - 0.26 * r;
          }
          // плавное появление тени при первом появлении
          const ap = smooth(sh.ts - 0.05, sh.ts + 0.12, t);
          sh.shNode.style.opacity = (shA * ap).toFixed(3);
          sh.shNode.style.transform = 'translate(' + st.x.toFixed(2) + 'px,' + (BASE_Y + 6) + 'px) scale(' + shS.toFixed(4) + ')';
        }

        // --- пуфы снега
        for (let i = 0; i < PUFFS.length; i++) {
          const p = PUFFS[i];
          const tau = t - p.t0;
          if (tau < 0 || tau > p.life) { p.el.style.opacity = '0'; continue; }
          const x = p.x + p.vx * tau, y = p.y + p.vy * tau + 0.5 * 560 * tau * tau;
          const a = Math.pow(1 - tau / p.life, 1.3);
          p.el.style.opacity = (a * 0.95).toFixed(3);
          p.el.style.transform = 'translate(' + (x - p.size / 2).toFixed(1) + 'px,' + (y - p.size / 2).toFixed(1) + 'px) scale(' + (0.6 + 0.5 * (1 - a)).toFixed(3) + ')';
        }

        // --- мерцающие блики на ёлке
        for (let i = 0; i < GLINTS.length; i++) {
          const g = GLINTS[i];
          if (t < g.start) { g.el.style.opacity = '0'; continue; }
          const gate = smooth(g.start, g.start + 0.25, t);
          const s = Math.sin(2 * Math.PI * ((t - g.start) / g.period) + g.ph);
          const val = Math.pow(Math.max(0, s), 5);
          g.el.style.opacity = (val * gate * g.maxA).toFixed(3);
          const sc = 0.35 + 0.75 * val;
          g.el.style.transform = 'translate(' + (g.x - g.size / 2).toFixed(1) + 'px,' + (g.y - g.size / 2).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
        }

        // --- салют из искр
        for (let i = 0; i < SPARKS.length; i++) {
          const p = SPARKS[i];
          const tau = t - p.t0;
          if (tau < 0 || tau > p.life) { p.el.style.opacity = '0'; continue; }
          const k = (1 - Math.exp(-1.7 * tau)) / 1.7;
          const x = p.x + p.vx * k, y = p.y + p.vy * k + 130 * tau * tau;
          const a = smooth(0, 0.07, tau) * (1 - smooth(p.life * 0.5, p.life, tau));
          const pop = easeOutBack(clamp(tau / 0.2, 0, 1));
          const sc = pop * (0.55 + 0.45 * (1 - smooth(p.life * 0.55, p.life, tau)));
          p.el.style.opacity = a.toFixed(3);
          if (p.plus) p.el.style.transform = 'translate(' + (x - p.w / 2).toFixed(1) + 'px,' + (y - p.h / 2).toFixed(1) + 'px) rotate(' + (p.rot0 + p.vr * tau).toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
          else p.el.style.transform = 'translate(' + (x - p.w / 2).toFixed(1) + 'px,' + (y - p.h / 2).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
        }

        // --- облачко
        {
          const p = clamp((t - BUB.start) / 0.30, 0, 1);
          if (p <= 0) { bubbleEl.style.opacity = '0'; }
          else {
            const sc = easeOutBack(p);
            const wob = 2.4 * Math.sin((t - BUB.start) * 3.4) * Math.exp(-(t - BUB.start) * 1.2);
            bubbleEl.style.opacity = Math.min(1, p * 5).toFixed(3);
            bubbleEl.style.transform = 'translate(' + BUB.left + 'px,' + BUB.top + 'px) rotate(' + wob.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
          }
        }

        // --- заголовок
        for (let i = 0; i < t1Spans.length; i++) {
          const p = (t - (T1_START + i * T1_STAG)) / T1_DUR;
          const s = t1Spans[i];
          if (p <= 0) { s.style.opacity = '0'; continue; }
          const e = easeOutBack(clamp(p, 0, 1));
          s.style.opacity = Math.min(1, p * 5).toFixed(3);
          s.style.transform = 'translateY(' + ((1 - clamp(p, 0, 1)) * 26).toFixed(2) + 'px) scale(' + (0.45 + 0.55 * e).toFixed(4) + ')';
        }
        for (let i = 0; i < t2Spans.length; i++) {
          const p = (t - (T2_START + i * T2_STAG)) / T2_DUR;
          const s = t2Spans[i];
          if (p <= 0) { s.style.opacity = '0'; continue; }
          const e = easeOutBack(clamp(p, 0, 1));
          s.style.opacity = Math.min(1, p * 6).toFixed(3);
          s.style.transform = 'translateY(' + ((1 - easeOutCubic(p)) * 40).toFixed(2) + 'px) scale(' + (0.3 + 0.7 * e).toFixed(4) + ')';
        }
        const glowPulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.5 * t - 0.8);
        t2El.style.filter = 'drop-shadow(0 7px 0 #1A1E63) drop-shadow(0 15px 0 rgba(8,10,44,0.55)) drop-shadow(0 0 ' + (26 + 12 * glowPulse).toFixed(1) + 'px rgba(255,205,100,' + (0.42 + 0.18 * glowPulse).toFixed(3) + '))';
        [['tag1', TAG_STARTS[0]], ['tag2', TAG_STARTS[1]], ['tag3', TAG_STARTS[2]]].forEach(([id, st]) => {
          const e = document.getElementById(id);
          const p = clamp((t - st) / 0.55, 0, 1);
          e.style.opacity = smooth(0, 1, p).toFixed(3);
          e.style.transform = 'translateY(' + ((1 - easeOutCubic(p)) * 22).toFixed(2) + 'px)';
        });

        // --- снег
        const TT = H + 90;
        for (let i = 0; i < FLAKES.length; i++) {
          const f = FLAKES[i];
          const y = ((f.y0 + f.speed * t) % TT) - 45;
          const x = ((f.x0 + Math.sin(f.sw * 2 * Math.PI * 0.5 * t + f.ph) * f.sway + 0.25 * t * (f.speed / 120) * 14) % (W + 80) + (W + 80)) % (W + 80) - 40;
          f.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        }

      }

      // первый кадр и готовность (шрифты + картинки)
      renderFrame(0);
      const imgs = Array.from(root.querySelectorAll('img'));
      const waitImgs = Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('img failed: ' + im.src)); })));
      const ready = Promise.all([document.fonts.ready, waitImgs]).then(() => { renderFrame(0); return true; });

      return { renderFrame, ready, W, H, T_FINAL: 8.3 };

  }

  global.PixelScene = { mount };
})(window);
