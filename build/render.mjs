// Покадровый рендер scene.html через headless Chrome (CDP, без внешних зависимостей)
// Запуск: node render.mjs --fps=30 --dur=11.0 --out=frames [--file=scene.html]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)=(.*)$/);
  return m ? [m[1], m[2]] : [a.replace(/^--/, ''), '1'];
}));

const W = Number(args.width || 1080);
const H = Number(args.height || 1920);
const FPS = Number(args.fps || 30);
const DUR = Number(args.dur || 11.0);
const OUT = resolve(args.out || resolve(__dirname, 'frames'));
const PORT = Number(args.port || 9333);
const CHROME = args.chrome || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SCENE_FILE = args.file || 'scene.html';
const sceneUrl = pathToFileURL(resolve(__dirname, SCENE_FILE)).href + '?v=' + Date.now();

mkdirSync(OUT, { recursive: true });

const profile = resolve(tmpdir(), 'chrome-pixel2027-profile-' + Date.now());
const chrome = spawn(CHROME, [
  '--headless=new',
  '--remote-debugging-port=' + PORT,
  '--user-data-dir=' + profile,
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=' + W + ',' + H,
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--allow-file-access-from-files',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let chromeErr = '';
chrome.stderr.on('data', (d) => { chromeErr += d.toString(); });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitForDebugger() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch (e) {}
    await sleep(150);
  }
  throw new Error('Chrome debugger not ready: ' + chromeErr.slice(-500));
}

let ws, nextId = 1;
const pending = new Map();
const events = [];
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, { res, rej, method }));
}
function waitEvent(method, timeout = 30000) {
  return new Promise((res, rej) => {
    const t0 = Date.now();
    const iv = setInterval(() => {
      const idx = events.findIndex((e) => e.method === method);
      if (idx >= 0) { clearInterval(iv); res(events.splice(idx, 1)[0].params); }
      else if (Date.now() - t0 > timeout) { clearInterval(iv); rej(new Error('event timeout ' + method)); }
    }, 20);
  });
}

try {
  const page = await waitForDebugger();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) p.rej(new Error(p.method + ': ' + JSON.stringify(msg.error)));
      else p.res(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const loaded = waitEvent('Page.loadEventFired', 20000);
  await send('Page.navigate', { url: sceneUrl });
  await loaded;

  // дождаться загрузки ассетов
  for (let i = 0; i < 100; i++) {
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify({ready: window.sceneReady, err: window.sceneError || null, cfg: window.CONFIG})', returnByValue: true });
    const v = JSON.parse(r.result.value);
    if (v.err) throw new Error('scene error: ' + v.err);
    if (v.ready) break;
    await sleep(100);
  }

  let frames = [];
  if (args.times) {
    frames = args.times.split(',').map((s, i) => ({ t: Number(s), name: `t_${String(s).replace('.', '_')}.png` }));
  } else {
    const n = Math.round(FPS * DUR);
    for (let f = 0; f < n; f++) frames.push({ t: f / FPS, name: `f_${String(f).padStart(4, '0')}.png` });
    if (args.skipExisting) {
      // (не используется)
    }
  }

  const t0 = Date.now();
  let done = 0;
  for (const fr of frames) {
    const r = await send('Runtime.evaluate', {
      expression: `new Promise((res) => { renderFrame(${fr.t}); requestAnimationFrame(() => requestAnimationFrame(() => res(1))); })`,
      awaitPromise: true,
      returnByValue: true,
    });
    const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    writeFileSync(resolve(OUT, fr.name), Buffer.from(shot.data, 'base64'));
    done++;
    if (done % 30 === 0 || done === frames.length) {
      const el = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`frames ${done}/${frames.length}  ${el}s  (${(el / done * 1000).toFixed(0)} ms/frame)`);
    }
  }
  console.log('OK', OUT);
} finally {
  try { ws && ws.close(); } catch (e) {}
  try { chrome.kill('SIGKILL'); } catch (e) {}
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch (e) {}
}
