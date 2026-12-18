# -*- coding: utf-8 -*-
"""F2：自动播放的界面提示 + 可配置开关 + 回归用例。"""
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent

# ---------- 1. CSS：等待交互时的呼吸提示 ----------
tpl = root / "src" / "template.html"
s = tpl.read_text(encoding="utf-8")
old_css = "  .pl-btn:hover { transform: scale(1.06); }"
new_css = """  .pl-btn:hover { transform: scale(1.06); }

  /* 等待首次交互时，播放键轻微呼吸，提示"可以开始了" */
  .player.is-armed .pl-btn {
    animation: armPulse 1.8s ease-in-out infinite;
  }
  @keyframes armPulse {
    0%, 100% { transform: scale(1); box-shadow: 0 0 18px -6px var(--accent); }
    50% { transform: scale(1.12); box-shadow: 0 0 26px 1px var(--accent); }
  }"""
assert old_css in s
s = s.replace(old_css, new_css, 1)

# ---------- 2. 配置：autoplay 开关 ----------
old_cfg = """  music: {
    volume: 0.45,                   // 0 ~ 1"""
new_cfg = """  music: {
    autoplay: true,                 // 进页面即尝试播放；被浏览器拦截则等第一次交互
    volume: 0.45,                   // 0 ~ 1"""
assert old_cfg in s
s = s.replace(old_cfg, new_cfg, 1)
tpl.write_text(s, encoding="utf-8")

# ---------- 3. 回归用例 ----------
t = root / "tools" / "interact-test.mjs"
ts = t.read_text(encoding="utf-8")
anchor = "/* ---------------- 3. 在线链接失效时回退 ---------------- */"
block = """/* ---------------- 2.5 自动播放 / 首次交互起播 ---------------- */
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

""" + anchor
assert anchor in ts
ts = ts.replace(anchor, block, 1)
t.write_text(ts, encoding="utf-8")
print("F2 ok")
