// 用 Chrome DevTools Protocol 截取页面，用于验证 3D 场景渲染效果。
// 用法: node tools/shoot.mjs <url> <out.png> [w] [h] [mobile:0|1] [waitMs] [--click] [--theme=chinese]
import fs from 'node:fs';

const [, , url, out, w = '1440', h = '900', mobile = '0', wait = '3500'] = process.argv;
const click = process.argv.includes('--click');
const themeArg = process.argv.find((a) => a.startsWith('--theme='));
const theme = themeArg ? themeArg.split('=')[1] : null;
const clipArg = process.argv.find((a) => a.startsWith('--clip='));
const clip = clipArg ? clipArg.split('=')[1].split(',').map(Number) : null;

const target = await (await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const errors = [];

await new Promise((r) => ws.addEventListener('open', r));

ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    errors.push('EXCEPTION: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    errors.push(msg.params.type.toUpperCase() + ': ' + msg.params.args.map((a) => a.value ?? a.description).join(' '));
  }
});

function send(method, params = {}) {
  return new Promise((res) => {
    const mid = ++id;
    pending.set(mid, (m) => res(m.result ?? m));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: +w, height: +h, deviceScaleFactor: 1, mobile: mobile === '1'
});

await sleep(+wait);

if (theme) {
  await send('Runtime.evaluate', {
    expression: `(function(){var b=document.querySelector('[data-theme="${theme}"]'); if(b) b.click(); return !!b;})()`,
    returnByValue: true
  });
  await sleep(1600);
}

if (click) {
  const cx = +w / 2, cy = +h / 2;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: 1 });
  await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx, y: cy, button: 'left', clickCount: 1 });
  await sleep(500);
}

const shotParams = { format: 'png' };
if (clip) shotParams.clip = { x: clip[0], y: clip[1], width: clip[2], height: clip[3], scale: clip[4] || 2 };
const shot = await send('Page.captureScreenshot', shotParams);
fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));

const info = await send('Runtime.evaluate', {
  expression: `JSON.stringify({
    theme: document.body.getAttribute('data-theme'),
    title: (document.getElementById('wmTitle')||{}).textContent,
    pressed: Array.from(document.querySelectorAll('.theme-picker button')).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.theme),
    size: [innerWidth, innerHeight]
  })`,
  returnByValue: true
});

console.log('saved', out);
console.log('info', info.result?.value);
console.log('errors', errors.length ? errors.slice(0, 4) : 'none');
ws.close();
process.exit(0);
