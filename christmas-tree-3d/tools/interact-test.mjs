// 交互回归测试：主题切换 + 音乐播放/暂停/音量/坏链接回退 + 移动端触点与布局。
// 用法:
//   node tools/interact-test.mjs <url>           桌面鼠标
//   node tools/interact-test.mjs <url> --mobile  移动端触摸（390x844）
import fs from 'node:fs';

const url = process.argv[2];
const MOBILE = process.argv.includes('--mobile');
const W = MOBILE ? 390 : 1440;
const H = MOBILE ? 844 : 900;

async function openPage(preloadScript) {
  const target = await (await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const errors = [];
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('ERROR: ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((res) => {
    const mid = ++id;
    pending.set(mid, (m) => res(m.result ?? m));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: MOBILE ? 2 : 1, mobile: MOBILE });
  if (MOBILE) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
  }
  if (preloadScript) await send('Page.addScriptToEvaluateOnNewDocument', { source: preloadScript });
  await send('Page.reload');
  await sleep(3600);
  return { send, sleep, evaluate, errors, close: () => ws.close() };
}

// 真正用鼠标/触摸事件点击，才能通过浏览器的用户手势校验
async function clickAt(page, sel, ratioX = 0.5) {
  const box = await page.evaluate(`(function(){var el=document.querySelector(${JSON.stringify(sel)});if(!el)return null;var r=el.getBoundingClientRect();return JSON.stringify({x:r.x,y:r.y,w:r.width,h:r.height});})()`);
  if (!box) throw new Error('element not found: ' + sel);
  const r = JSON.parse(box);
  const x = r.x + r.w * ratioX;
  const y = r.y + r.h / 2;

  if (MOBILE) {
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 6, radiusY: 6, force: 1 }] });
    await page.sleep(70);
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await page.sleep(60);
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
}

const report = [];
function ok(name, pass, detail = '') {
  report.push((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}

/* ---------------- 1. 主题切换 ---------------- */
{
  const page = await openPage();
  const initial = await page.evaluate('window.ChristmasTree.theme');
  ok('默认主题加载', initial === 'classic', String(initial));

  for (const t of ['chinese', 'cartoon', 'crystal', 'classic']) {
    await clickAt(page, `[data-theme="${t}"]`);
    await page.sleep(700);
    const state = JSON.parse(await page.evaluate(`JSON.stringify({
      theme: window.ChristmasTree.theme,
      attr: document.body.getAttribute('data-theme'),
      pressed: Array.from(document.querySelectorAll('.theme-picker button')).filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.theme),
      title: document.getElementById('wmTitle').textContent
    })`));
    ok('切换到 ' + t, state.theme === t && state.attr === t && state.pressed.length === 1 && state.pressed[0] === t,
      state.theme + ' / ' + state.title);
  }

  for (let i = 0; i < 6; i++) await clickAt(page, `[data-theme="${['chinese', 'crystal', 'cartoon', 'classic'][i % 4]}"]`);
  await page.sleep(1200);
  ok('快速连续切换无异常', page.errors.length === 0, page.errors.slice(0, 2).join(' | '));
  page.close();
}

/* ---------------- 2. 音乐播放（内置合成） ---------------- */
{
  const page = await openPage();
  const before = JSON.parse(await page.evaluate(`JSON.stringify({playing: window.ChristmasTree.playing, cls: document.getElementById('player').className})`));
  ok('初始为暂停状态', before.playing === false && !before.cls.includes('is-playing'));

  await clickAt(page, '#plBtn');
  await page.sleep(900);
  const playing = JSON.parse(await page.evaluate(`JSON.stringify({
    playing: window.ChristmasTree.playing,
    cls: document.getElementById('player').className
  })`));
  ok('点击后进入播放状态', playing.playing === true && playing.cls.includes('is-playing'), playing.cls);

  await page.evaluate(`(function(){var v=document.getElementById('vol');v.value='80';v.dispatchEvent(new Event('input',{bubbles:true}));return 1;})()`);
  await page.sleep(200);
  const vol = await page.evaluate('window.ChristmasTree.volume');
  ok('音量滑杆生效', Math.abs(vol - 0.8) < 0.02, String(vol));

  await clickAt(page, '[data-theme="crystal"]');
  await page.sleep(900);
  ok('切换主题时保持播放', (await page.evaluate('window.ChristmasTree.playing')) === true);

  await clickAt(page, '#plBtn');
  await page.sleep(400);
  const paused = JSON.parse(await page.evaluate(`JSON.stringify({playing: window.ChristmasTree.playing, cls: document.getElementById('player').className})`));
  ok('再次点击暂停', paused.playing === false && !paused.cls.includes('is-playing'));
  ok('播放流程无控制台报错', page.errors.length === 0, page.errors.slice(0, 2).join(' | '));
  page.close();
}

/* ---------------- 2.5 自动播放 / 首次交互起播 ---------------- */
{
  const page = await openPage();
  const s1 = JSON.parse(await page.evaluate(`JSON.stringify({
    playing: window.ChristmasTree.playing,
    armed: document.getElementById('player').classList.contains('is-armed'),
    title: document.getElementById('plTitle').textContent
  })`));
  ok('进页面即尝试自动播放', s1.playing === true || s1.armed === true,
    'playing=' + s1.playing + ' armed=' + s1.armed);

  if (!s1.playing) {
    // 在画布上点一下（不碰播放按钮），音乐应自动开始
    await clickAt(page, '#scene');
    await page.sleep(1000);
    const s2 = JSON.parse(await page.evaluate(`JSON.stringify({
      playing: window.ChristmasTree.playing,
      armed: document.getElementById('player').classList.contains('is-armed')
    })`));
    ok('首次交互即自动起播（无需点播放键）', s2.playing === true && s2.armed === false,
      'playing=' + s2.playing + ' armed=' + s2.armed);
  }

  const nowPlaying = await page.evaluate('window.ChristmasTree.playing');
  if (nowPlaying) {
    await clickAt(page, '#plBtn');
    await page.sleep(700);
    ok('手动暂停后不会被手势逻辑重新起播',
      (await page.evaluate('window.ChristmasTree.playing')) === false);
  }
  ok('自动播放流程无报错', page.errors.length === 0, page.errors.slice(0, 2).join(' | '));
  page.close();
}

/* ---------------- 3. 在线链接失效时回退 ---------------- */
{
  const page = await openPage(`window.CHRISTMAS_CONFIG = { music: { tracks: [{ title: '坏链接测试', url: 'http://127.0.0.1:59999/nope.mp3' }] } };`);
  await clickAt(page, '#plBtn');
  await page.sleep(2200);
  const state = JSON.parse(await page.evaluate(`JSON.stringify({
    playing: window.ChristmasTree.playing,
    title: document.getElementById('plTitle').textContent
  })`));
  ok('在线链接失败后回退内置旋律', state.playing === true && state.title.indexOf('内置') >= 0, state.title);
  ok('回退过程无报错', page.errors.filter((e) => !/nope\.mp3|ERR_CONNECTION|Failed to load/i.test(e)).length === 0, page.errors.slice(0, 2).join(' | '));
  page.close();
}

/* ---------------- 4. 移动端：布局与触点 ---------------- */
if (MOBILE) {
  const page = await openPage();

  const layout = JSON.parse(await page.evaluate(`JSON.stringify((function(){
    var de = document.documentElement;
    var pills = Array.from(document.querySelectorAll('.theme-picker button')).map(function(b){
      var r = b.getBoundingClientRect();
      return { t: b.dataset.theme, x: Math.round(r.x), r: Math.round(r.right), y: Math.round(r.y), h: Math.round(r.height) };
    });
    var pl = document.getElementById('player').getBoundingClientRect();
    var wm = document.querySelector('.wordmark').getBoundingClientRect();
    return {
      scrollW: de.scrollWidth, clientW: de.clientWidth,
      pills: pills,
      player: { x: Math.round(pl.x), r: Math.round(pl.right), y: Math.round(pl.y), b: Math.round(pl.bottom), w: Math.round(pl.width), h: Math.round(pl.height) },
      wordmark: { x: Math.round(wm.x), r: Math.round(wm.right), y: Math.round(wm.y), b: Math.round(wm.bottom) },
      vw: innerWidth, vh: innerHeight
    };
  })())`));

  ok('无横向溢出', layout.scrollW <= layout.clientW + 1, layout.scrollW + ' / ' + layout.clientW);
  ok('四枚主题胶囊全部在视口内',
    layout.pills.length === 4 && layout.pills.every((p) => p.x >= 0 && p.r <= layout.vw),
    layout.pills.map((p) => p.t + ':' + p.x + '-' + p.r).join(' '));
  ok('胶囊触控高度 ≥ 34px', layout.pills.every((p) => p.h >= 34), layout.pills.map((p) => p.h).join(','));
  ok('播放器完整在视口内',
    layout.player.x >= 0 && layout.player.r <= layout.vw && layout.player.b <= layout.vh,
    JSON.stringify(layout.player));
  ok('播放器与标题不重叠',
    layout.player.x >= layout.wordmark.r - 1 || layout.player.y >= layout.wordmark.b - 1,
    'player.x=' + layout.player.x + ' wordmark.right=' + layout.wordmark.r);

  // 触摸切主题
  await clickAt(page, '[data-theme="chinese"]');
  await page.sleep(800);
  ok('触摸切换主题', (await page.evaluate('window.ChristmasTree.theme')) === 'chinese');

  // 触摸播放：先确保是暂停态（上面切主题的触摸可能已经把音乐带起来了）
  await page.evaluate('window.ChristmasTree.pause()');
  await page.sleep(300);
  ok('可切换到暂停态', (await page.evaluate('window.ChristmasTree.playing')) === false);
  await clickAt(page, '#plBtn');
  await page.sleep(800);
  ok('触摸播放', (await page.evaluate('window.ChristmasTree.playing')) === true);

  // 触摸音量条 ~30% 位置
  await clickAt(page, '#vol', 0.3);
  await page.sleep(300);
  const v = await page.evaluate('window.ChristmasTree.volume');
  ok('触摸拖动音量条生效', v > 0.1 && v < 0.6, String(v));

  // 触摸暂停
  await clickAt(page, '#plBtn');
  await page.sleep(400);
  ok('触摸暂停', (await page.evaluate('window.ChristmasTree.playing')) === false);
  ok('移动端无控制台报错', page.errors.length === 0, page.errors.slice(0, 2).join(' | '));

  page.close();
}

console.log(report.join('\n'));
fs.writeFileSync(MOBILE ? '_dev/report-mobile.txt' : '_dev/report-desktop.txt', report.join('\n'));
process.exit(report.some((r) => r.startsWith('FAIL')) ? 1 : 0);
