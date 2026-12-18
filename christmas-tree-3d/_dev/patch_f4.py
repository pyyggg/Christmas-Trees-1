# -*- coding: utf-8 -*-
"""F4：README 补充自动播放说明。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "README.md"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


rep("""  music: {
    volume: 0.45,""",
    """  music: {
    autoplay: true,                 // 进页面即尝试播放；被拦截则等第一次交互
    volume: 0.45,""")

rep("- 浏览器自动播放策略：必须由用户点击才开始（符合规范，也不会被静音拦截）。",
    """### 自动播放

- 进页面就尝试播放（`music.autoplay: true`）。浏览器允许时——例如用户常访问本站、已有媒体使用记录——会立刻出声。
- 被自动播放策略拦下时，**首次在页面任意位置点击 / 触摸 / 按键就会自动开始**，不需要去找播放按钮；此时播放器上方浮出「轻触页面即可播放」，播放键轻微呼吸提示。
- 手动暂停过之后不会再被手势自动唤起，尊重用户意图。
- 想彻底关掉：把 `music.autoplay` 设为 `false`。""")

p.write_text(s, encoding="utf-8")
print("F4 ok")
