// 调试：点击播放键后，紧接着读取状态（在按钮 click 之后注册的监听里取样）
import fs from 'node:fs';

const url = process.argv[2];
const target = await (await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const logs = [];
await new Promise((r) => ws.addEventListener('open', r));
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(m.params.exceptionDetails.text || m.params.exceptionDetails.exception?.description));
});
const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, (m) => res(m.result ?? m)); ws.send(JSON.stringify({ id: mid, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.CHRISTMAS_CONFIG = { music: { tracks: [{ title: '坏链接测试', url: 'http://127.0.0.1:59999/nope.mp3' }] } };`
});
await send('Page.reload');
await sleep(3000);

await ev(`(function(){
  window.__dbg = [];
  document.getElementById('plBtn').addEventListener('click', function(){
    window.__dbg.push({ where:'after-handler', playing: window.ChristmasTree.playing, title: document.getElementById('plTitle').textContent });
  });
  window.addEventListener('unhandledrejection', function(e){ window.__dbg.push({ where:'rejection', reason: String(e.reason && (e.reason.name + ': ' + e.reason.message)) }); });
  return 1;
})()`);

const box = JSON.parse(await ev(`(function(){var r=document.getElementById('plBtn').getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});})()`));
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
await sleep(60);
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
await sleep(1500);

console.log('dbg:', await ev('JSON.stringify(window.__dbg)'));
console.log('final:', await ev(`JSON.stringify({ playing: window.ChristmasTree.playing, title: document.getElementById('plTitle').textContent })`));
console.log('exceptions:', logs);
ws.close();
process.exit(0);
