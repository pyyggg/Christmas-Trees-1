# -*- coding: utf-8 -*-
"""E4：README 回退为四套主题（移除赛博朋克）。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "README.md"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


rep("## 五套主题", "## 四套主题")

rep("""| **赛博朋克** | 近黑紫夜 + 霓虹 | 每层裙边青 / 品红**霓虹描边**、叶面**电路走线**、六道激光束、霓虹网格地面、黑盒粉带礼盒 | 青 / 紫 / 品红数据流 |
""", "")

rep("**五套可切换主题**（经典 / 中国风 / 动画风 / 水晶 / 赛博朋克）在配色、装饰、光影、粒子和界面风格上全面差异化，并内置可配置的圣诞音乐播放器。",
    "**四套可切换主题**（经典 / 中国风 / 动画风 / 水晶）在配色、装饰、光影、粒子和界面风格上全面差异化，并内置可配置的圣诞音乐播放器。")

rep("""![水晶](preview/theme-crystal.png)
![赛博朋克](preview/theme-cyberpunk.png)
![移动端](preview/mobile.png)""",
    """![水晶](preview/theme-crystal.png)
![移动端](preview/mobile.png)""")

rep("  defaultTheme: 'classic',          // classic | chinese | cartoon | crystal | cyberpunk",
    "  defaultTheme: 'classic',          // classic | chinese | cartoon | crystal")

rep("- **程序化贴图**：电路走线、云纹水波、竖向光束全部用 Canvas 2D 现场绘制（不引外部图片）。纹理槽位常驻，换主题只替换贴图对象，不触发着色器重编译。",
    "- **程序化贴图**：云纹水波（map）、描金纹样（emissiveMap）、祥云云朵全部用 Canvas 2D 现场绘制（不引外部图片）。纹理槽位常驻，换主题只替换贴图对象，不触发着色器重编译。")

rep("- **描边光**：赛博朋克与中国风复用同一个\"取层裙边顶点连成闭合线\"的生成器——前者青 / 品红增益 2.6 做霓虹，后者金色增益 2.8 做金边。",
    "- **描边光**：中国风的\"金边\"来自一个\"取层裙边顶点连成闭合线\"的生成器，线材质颜色乘以增益 2.8 才越过泛光阈值真正发光。")

rep("""| 桌面 1440×900 | 五套主题逐个切换、快速连切 6 次、播放 / 暂停、音量滑杆、切主题不断音、在线链接失效回退 | 15 |
| 移动 390×844（触摸模拟） | 上述全部 + 无横向溢出、5 枚胶囊完整在视口内且触控高度 36px、播放器不越界不与标题重叠、触摸切主题 / 播放 / 暂停、触摸拖动音量条 | 27 |""",
    """| 桌面 1440×900 | 四套主题逐个切换、快速连切 6 次、播放 / 暂停、音量滑杆、切主题不断音、在线链接失效回退 | 14 |
| 移动 390×844（触摸模拟） | 上述全部 + 无横向溢出、4 枚胶囊完整在视口内且触控高度 36px、播放器不越界不与标题重叠、触摸切主题 / 播放 / 暂停、触摸拖动音量条 | 26 |""")

p.write_text(s, encoding="utf-8")
print("E4 ok")
