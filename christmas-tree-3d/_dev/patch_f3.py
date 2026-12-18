# -*- coding: utf-8 -*-
"""F3：修正"等待交互"提示导致按钮位移、点击落空的问题——改用绝对定位气泡。"""
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent

# ---------- scene.js：setPending 不再改文案 ----------
p = root / "src" / "scene.js"
s = p.read_text(encoding="utf-8")
old = """  function setPending(on) {
    autostartPending = on;
    if (playerEl) playerEl.classList.toggle('is-armed', on);
    if (plTitle) plTitle.textContent = on ? '轻触页面即播放' : trackLabel(TRACKS[trackIdx]);
    if (plBtn && on) plBtn.setAttribute('aria-label', '轻触页面即播放音乐');
  }"""
new = """  function setPending(on) {
    autostartPending = on;
    // 只切 class：一旦改动文字会让播放器宽度变化，按钮在 mousedown/up 之间位移，点击会打空
    if (playerEl) playerEl.classList.toggle('is-armed', on);
    if (plBtn) plBtn.setAttribute('aria-label', on ? '轻触页面即播放音乐' : (isPlaying ? '暂停音乐' : '播放音乐'));
  }"""
assert old in s
s = s.replace(old, new, 1)
p.write_text(s, encoding="utf-8")

# ---------- template.html：气泡 + 样式 ----------
t = root / "src" / "template.html"
h = t.read_text(encoding="utf-8")

old_html = """      <div class="player" id="player">
        <button class="pl-btn" id="plBtn" type="button" aria-label="播放音乐">"""
new_html = """      <div class="player" id="player">
        <span class="pl-hint" id="plHint">轻触页面即可播放</span>
        <button class="pl-btn" id="plBtn" type="button" aria-label="播放音乐">"""
assert old_html in h
h = h.replace(old_html, new_html, 1)

old_css = """  .player {
    pointer-events: auto;
    flex: none;"""
new_css = """  .player {
    pointer-events: auto;
    position: relative;
    flex: none;"""
assert old_css in h
h = h.replace(old_css, new_css, 1)

old_hint_css = """  .pl-btn {
    appearance: none;"""
new_hint_css = """  /* 等待首次交互的提示气泡：绝对定位，不参与布局，避免按钮位移 */
  .pl-hint {
    position: absolute;
    right: 4px;
    bottom: calc(100% + 10px);
    padding: 5px 10px;
    border-radius: 999px;
    background: var(--panel);
    border: 1px solid var(--panel-line);
    color: rgba(236, 244, 255, 0.9);
    font-size: 11px;
    letter-spacing: 0.06em;
    white-space: nowrap;
    opacity: 0;
    transform: translateY(4px);
    transition: opacity 0.4s ease, transform 0.4s ease;
    pointer-events: none;
  }
  .player.is-armed .pl-hint {
    opacity: 1;
    transform: translateY(0);
    animation: hintFloat 2.4s ease-in-out infinite;
  }
  @keyframes hintFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-3px); }
  }

  .pl-btn {
    appearance: none;"""
assert old_hint_css in h
h = h.replace(old_hint_css, new_hint_css, 1)
t.write_text(h, encoding="utf-8")
print("F3 ok")
