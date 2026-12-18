// 统计页面 rAF 帧率，粗略评估性能。
import fs from 'node:fs';

const url = process.argv[2];
const target = await (await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
await new Promise((r) => ws.addEventListener('open', r));
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const mid = ++id;
  pending.set(mid, (m) => res(m.result ?? m));
  ws.send(JSON.stringify({ id: mid, method, params }));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await send('Runtime.enable');
await sleep(2500);
const r = await send('Runtime.evaluate', {
  awaitPromise: true,
  returnByValue: true,
  expression: `new Promise((res) => {
    let n = 0; const t0 = performance.now();
    function tick() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(tick); else res({ fps: +(n / ((performance.now() - t0) / 1000)).toFixed(1) }); }
    requestAnimationFrame(tick);
  })`
});
console.log('fps sample:', JSON.stringify(r.result?.value));
ws.close();
process.exit(0);
