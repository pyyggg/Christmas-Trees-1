// 调试：坏链接回退路径的状态快照
import fs from 'node:fs';

const url = process.argv[2];
const target = await (await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0; const pending = new Map(); const logs = [];
await new Promise((r) => ws.addEventListener('open', r));
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
});
const send = (method, params = {}) => new Promise((res) => {
  const mid = ++id; pending.set(mid, (m) => res(m.result ?? m));
  ws.send(JSON.stringify({ id: mid, method, params }));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.CHRISTMAS_CONFIG = { music: { tracks: [{ title: '坏链接测试', url: 'http://127.0.0.1:59999/nope.mp3' }] } };`
});
await send('Page.reload');
await sleep(3500);

console.log('load 后:', await ev(`JSON.stringify({
  playing: window.ChristmasTree.playing,
  title: document.getElementById('plTitle').textContent,
  armed: document.getElementById('player').classList.contains('is-armed')
})`));

// 点播放按钮
const box = JSON.parse(await ev(`(function(){var r=document.getElementById('plBtn').getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2});})()`));
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
await sleep(60);
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
await sleep(1500);

console.log('点击后:', await ev(`JSON.stringify({
  playing: window.ChristmasTree.playing,
  title: document.getElementById('plTitle').textContent,
  armed: document.getElementById('player').classList.contains('is-armed')
})`));
console.log('直接调用 play():', await ev(`(function(){ try { window.ChristmasTree.play(); return 'ok'; } catch(e) { return 'THROW ' + e.name + ': ' + e.message; } })()`));
await sleep(1200);
console.log('调用后:', await ev(`JSON.stringify({ playing: window.ChristmasTree.playing, title: document.getElementById('plTitle').textContent })`));
console.log('控制台:', logs.slice(0, 8));
ws.close();
process.exit(0);
